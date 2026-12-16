import { s, c, cream, gold, iron } from './kit.js'
import { site, level, garden } from './site.js'
import { air } from './climate.js'

// Small terrier on the promenade and a tabby curled up on the warm bench.
function pet(scene, solid, cat) {
  const k = cat ? '#dd7125' : '#de8538',
    stripe = cat ? '#8f381d' : '#7d4424'
  const root = solid(scene, (b) => {
    b.ball(k, 0, 0.226, 0, 0.155, 0.166, 0.296)
    b.ball(cream, 0, 0.205, 0.157, 0.14, 0.164, 0.136)
    b.ball(k, 0, 0.175, -0.159, 0.171, 0.171, 0.17)
    for (const j of [-1, 1]) {
      b.rod(cream, [j * 0.082, 0.22, 0.163], [j * 0.092, 0.048, 0.218], 0.054, 0.035)
      b.ball(cream, j * 0.094, 0.037, 0.239, 0.05, 0.037, 0.073)
      b.ball(k, j * 0.12, 0.143, -0.115, 0.085, 0.124, 0.134)
      b.ball(cream, j * 0.13, 0.038, -0.035, 0.051, 0.035, 0.086)
    }
    b.cyl(cat ? '#209999' : '#cb3431', 0, 0.345, 0.148, 0.127, 0.046, 0.128, 22)
    b.ball(gold, 0, 0.311, 0.276, 0.029, 0.031, 0.009)
    if (cat)
      for (let i = 0; i < 4; i++)
        b.ball(stripe, 0, 0.236, -0.058 * i, 0.155, 0.163 - i * 0.009, 0.019, [0.15, 0, 0])
    if (!cat) b.ao(0, 0, 0.61, 0.77)
  })
  const head = solid(root, (b) => {
    b.ball(k, 0, 0, 0, 0.168, 0.146, 0.159)
    b.ball(cream, 0, -0.05, 0.112, 0.128, 0.084, 0.085)
    b.ball(cream, 0, 0.033, 0.136, 0.041, 0.092, 0.03)
    b.ball(cat ? '#a56251' : '#242233', 0, -0.031, 0.207, 0.037, 0.026, 0.023)
    for (const j of [-1, 1]) {
      b.rod(k, [j * 0.093, 0.071, -0.011], [j * 0.139, 0.233, -0.016], 0.073, 0.008)
      b.rod('#e89574', [j * 0.098, 0.099, 0.022], [j * 0.136, 0.215, -0.003], 0.041, 0.005)
      if (cat) {
        b.rod(iron, [j * 0.041, 0.016, 0.149], [j * 0.097, 0.022, 0.126], 0.005)
        for (let i = 0; i < 3; i++)
          b.rod(cream, [j * 0.077, -0.047, 0.17], [j * 0.205, -0.089 + i * 0.041, 0.16], 0.0021)
      } else {
        b.ball('#211927', j * 0.071, 0.02, 0.137, 0.021, 0.027, 0.018)
        b.ball(cream, j * 0.066, 0.028, 0.152, 0.006)
        b.ball('#f4ab58', j * 0.075, 0.061, 0.116, 0.032, 0.011, 0.014)
      }
    }
    if (!cat) {
      b.ball(iron, 0, -0.098, 0.159, 0.059, 0.03, 0.046)
      b.ball('#ff897c', 0, -0.124, 0.195, 0.037, 0.049, 0.015, [-0.3, 0, 0])
    }
  })
  head.position.set(0, 0.438, 0.187)
  const tail = solid(root, (b) => {
    if (cat) {
      b.curve(
        stripe,
        [
          [0, 0, 0],
          [0.15, -0.037, -0.063],
          [0.216, -0.079, 0.115],
          [0.15, -0.103, 0.314],
        ],
        0.037,
      )
      b.ball(cream, 0.15, -0.103, 0.314, 0.047)
    } else {
      b.curve(
        k,
        [
          [0, 0, 0],
          [0, 0.079, -0.144],
          [0, 0.185, -0.184],
          [0, 0.256, -0.107],
        ],
        0.048,
      )
      b.ball(cream, 0, 0.262, -0.109, 0.054, 0.052, 0.065)
    }
  })
  tail.position.set(0, 0.171, -0.238)
  return { root, head, tail }
}
export function pets(scene, solid) {
  const pup = pet(scene, solid, false),
    tabby = pet(scene, solid, true)
  const [a, z] = site.bench
  tabby.root.position.set(a - 0.017, level(z) + 0.489, z + 0.765)
  tabby.root.rotation.y = -0.83
  tabby.root.scale.set(0.76, 0.56, 0.78)
  const dog = { x: NaN, z: -12.72 }
  pup.root.position.set(garden(dog.z) - 1.51, 0, dog.z)
  pup.root.rotation.y = -1.24
  function update(t, eye, on) {
    dog.x = on ? pup.root.position.x : NaN
    pup.root.visible = on
    if (on) {
      pup.head.rotation.set(-0.087 + 0.111 * s(2 * t), 0.55 * s(1.37 * t), 0.23 * c(2.62 * t))
      pup.tail.rotation.y = 0.99 * s(t * 11)
      pup.head.position.y = 0.438 + 0.006 * s(t * 8)
    }
    tabby.root.visible = Math.abs(eye.z - z) < 72 && Math.abs(eye.x - a) < 72 && air.rain.value < 0.42
    tabby.head.position.set(0, 0.321 + 0.014 * s(t * 3), 0.19)
    tabby.head.rotation.set(0.377, -0.52, 0.194)
    tabby.tail.rotation.y = 0.094 * s(t * 2.7)
  }
  return { update, dog, pup, tabby }
}
