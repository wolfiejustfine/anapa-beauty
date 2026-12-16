import { T, Batch, pi, tau, s, c, cream, gold, iron, gloss } from './kit.js'
import { parkDetail } from './resort-gardens.js'
import { walkway } from './surfaces.js'
import { meadow } from './botany.js'
import { rand } from './site.js'
import { roundWalk, mainAlley } from './resort-data.js'
import { quay, gardenWay } from './resort-path.js'
import { light, pine, plant, seat } from './port-park.js'
import { globe } from './lights.js'

import { solid } from './life.js'
import { nearest } from './district.js'

const teal = '#158e99',
  red = '#d63343',
  orange = '#ffab35',
  blue = '#2878c6'
const candy = [red, teal, orange, blue, '#fa7154', '#86b742']
const warm = '#ffeab7'
function bulb(b, x, y, z, r = 0.077) {
  b.ball(warm, x, y, z, r, r, r, 0, globe)
}
function hub(scene, x, y, z) {
  const g = new T.Group()
  g.position.set(x, y, z)
  scene.add(g)
  return g
}
function wheel(scene) {
  // The wheel stands almost parallel to the local Z axis. The cabins rotate
  // about their suspension points in the opposite direction to the rim.
  const stand = hub(scene, 1498.16, quay, -106.24)
  stand.rotation.y = pi / 2 - 0.05
  const rim = hub(stand, 0, 21.5, 0)
  const r = 18.4,
    n = 24
  const frame = new Batch(stand)
  for (const j of [-1, 1]) {
    for (const k of [-1, 1]) {
      frame.cyl('#dad0bc', k * 7, 0.38, j * 4.4, 1.14, 0.86)
      frame.rod(teal, [k * 7, 0.65, j * 4.4], [0, 21.5, j * 2.35], 0.38, 0.26, 12)
      frame.rod(cream, [k * 6.4, 1.2, j * 4.7], [0, 21.5, j * 2.62], 0.125)
    }
    for (const h of [2, 8, 14])
      frame.rod(
        cream,
        [-7 + h / 3.08, h, j * (4.4 - 0.097 * h)],
        [7 - h / 3.08, h, j * (4.4 - 0.097 * h)],
        0.137,
      )
    frame.cyl(red, 0, 21.5, j * 2.46, 1.67, 0.43, 1.67, 40, [pi / 2, 0, 0], gloss)
    frame.cyl(orange, 0, 21.5, j * 2.73, 1.14, 0.21, 1.14, 24, [pi / 2, 0, 0])
    for (let i = 0; i < 16; i++)
      bulb(frame, 1.39 * c((i * pi) / 8), 21.5 + 1.39 * s((i * pi) / 8), j * 2.75, 0.104)
  }
  frame.cyl('#195d72', 0, 21.5, 0, 0.68, 5.6, 0.68, 20, [pi / 2, 0, 0])
  frame.box('#28636e', 0, 0.38, 0, 12.4, 0.74, 6)
  frame.box('#ffcf7e', 0, 0.81, 0, 12.5, 0.15, 6.1)
  frame.finish()
  const spin = new Batch(rim)
  for (const j of [-1, 1]) {
    for (const [radius, paint, tube] of [
      [r, cream, 0.147],
      [r - 1.6, red, 0.095],
      [7, teal, 0.109],
      [5.7, cream, 0.073],
    ]) {
      spin.hoop(paint, 0, 0, 1.29 * j, radius, radius, tube, 0, 96)
    }
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n,
        d = tau / n
      const pt = (a, r) => [c(a) * r, s(a) * r, 1.29 * j]
      spin.rod(i % 2 ? teal : cream, pt(a, 0.73), pt(a, r), 0.076, 0.054)
      for (const k of [-1, 1]) {
        spin.rod(cream, pt(a, r), pt(a + (k * d) / 2, r - 1.6), 0.061)
        spin.rod(cream, pt(a, 7), pt(a + (k * d) / 2, r - 1.6), 0.029)
      }
      for (let t = 0; t < 3; t++) bulb(spin, ...pt(a + (d * t) / 3, r - 0.4), 0.109)
      if (j === 1) spin.rod(teal, pt(a, r), [r * c(a), r * s(a), -1.29], 0.095)
    }
  }
  spin.finish()
  const cabins = []
  for (let i = 0; i < n; i++) {
    const cabin = solid(rim, (b) => {
      const col = candy[i % candy.length]
      b.cyl(col, 0, -1.72, 0, 0.86, 0.62, 1.07, 12)
      b.cyl('#274c64', 0, -1.02, 0, 1.033, 0.81, 0.97, 12)
      b.cyl(cream, 0, -1.411, 0, 1.084, 0.11, 1.084, 12)
      b.cyl(col, 0, -0.52, 0, 1.119, 0.28, 0.8, 12)
      b.cyl(warm, 0, -0.365, 0, 0.804, 0.062, 0.77)
      for (let k = 0; k < 8; k++) {
        const a = (tau * k) / 8
        b.rod(cream, [c(a) * 1.04, -1.47, s(a) * 1.04], [c(a) * 0.98, -0.6, s(a) * 0.98], 0.039)
      }
      for (const j of [-1, 1]) b.rod(iron, [0, -0.64, j * 1.04], [0, 0, j * 0.63], 0.064)
    })
    cabin.position.set(r * c((i * tau) / n), r * s((i * tau) / n), 0)
    cabins.push(cabin)
  }
  return (t) => {
    const a = t * 0.053
    rim.rotation.z = a
    for (const cab of cabins) cab.rotation.z = -a
  }
}

function carousel(scene, x, z) {
  const root = hub(scene, x, quay, z),
    b = new Batch(root)
  for (const [r, h, y, k] of [
    [7.7, 0.3, 0.16, teal],
    [7.54, 0.19, 0.41, orange],
    [7.38, 0.13, 0.53, '#ebad75'],
    [2.26, 4, 2.52, red],
    [7.8, 0.46, 4.52, cream],
  ]) {
    b.cyl(k, 0, y, 0, r, h, r, 48)
  }
  const horses = []
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24
    const roof = new T.CylinderGeometry(0.37, 7.92, 2.91, 3, 1, false, a, tau / 24 + 0.002)
    b.add(roof, i % 2 ? cream : red, 0, 6.11, 0, 1, 1, 1)
    b.local(0, 0, 0, a, () => {
      b.ball(i % 2 ? teal : red, 0, 4.31, 7.65, 1.016, 0.53, 0.26)
      bulb(b, 0, 4.17, 7.96, 0.122)
      b.cyl(gold, 0, 2.46, i % 2 ? 4 : 6, 0.052, 4.12)
      b.cyl(cream, 0, 2.43, 2.24, 0.104, 3.98)
    })
    const joint = hub(root, 0, 0, 0)
    joint.rotation.y = a
    const horse = solid(joint, (b) => {
      const coat = i % 3 ? '#fff5d9' : '#b06037'
      b.ball(coat, 0, 0, 0, 0.8, 0.39, 0.293)
      b.ball(coat, 0.6, 0.43, 0, 0.25, 0.68, 0.226, [0, 0, -0.3])
      b.ball(coat, 0.92, 0.78, 0, 0.421, 0.21, 0.206, [0, 0, -0.29])
      b.ball('#643b34', 0.451, 0.58, 0, 0.158, 0.54, 0.24, [0, 0, -0.3])
      b.ball('#643b34', -0.78, -0.16, 0, 0.18, 0.5, 0.136, [0, 0, -0.35])
      b.ball(candy[i % 6], -0.06, 0.267, 0, 0.434, 0.184, 0.314)
      for (const j of [-1, 1]) {
        b.ball(iron, 0.9, 0.863, j * 0.183, 0.04)
        b.rod(coat, [0.75, 0.86, j * 0.11], [0.71, 1.16, j * 0.14], 0.09, 0.025)
        for (const k of [-1, 1]) {
          b.rod(coat, [k * 0.51, -0.08, j * 0.164], [k * 0.89, -0.64, j * 0.233], 0.109, 0.064)
          b.ball(iron, k * 0.89, -0.65, j * 0.233, 0.098)
        }
      }
    })
    horse.position.z = i % 2 ? 4 : 6
    horses.push(horse)
  }
  b.cyl(gold, 0, 7.96, 0, 0.09, 1.18)
  b.ball(gold, 0, 8.52, 0, 0.27)
  b.finish()
  return (t) => {
    root.rotation.y = t * 0.27
    horses.forEach((h, i) => (h.position.y = 1.86 + 0.25 * s(2 * t + i)))
  }
}
export function fair(scene, staticBatch, stone) {
  const b = new Batch(scene)
  for (let i = 0; i < 120; i++) {
    const x = rand(1559, 1650),
      z = rand(-183, -14)
    const h = rand(4, 12)
    b.cyl('#795443', x, quay + h * 0.28, z, 0.28, h * 0.57)
    b.rock(i % 2 ? '#7b9635' : '#598635', x, quay + h * 0.71, z, 3.75, h * 0.4, 3.75, rand(0, 6), true)
  }
  const lawn = new T.Mesh(
    new T.PlaneGeometry(151, 173).rotateX(-pi / 2).translate(1476, quay - 0.021, -114),
    meadow(),
  )
  lawn.receiveShadow = true
  scene.add(lawn)
  for (const line of [
    mainAlley,
    roundWalk,
    gardenWay,
    [[1410.7, -111.93], [1475.15, -131.75], roundWalk[0]],
    [roundWalk[13], [1440.59, -21.12]],
  ]) {
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [u, v] = line[i]
      b.box(
        '#edc6a0',
        (x + u) / 2,
        quay - 0.036,
        (z + v) / 2,
        Math.hypot(u - x, v - z) + 0.35,
        0.105,
        line === mainAlley ? 10 : 6.8,
        Math.atan2(z - v, u - x),
        walkway,
      )
    }
  }
  for (const [x, z, r] of [
    [1498, -106, 24],
    [1478, -158, 14],
    [1501, -140, 14],
  ]) {
    b.cyl('#f7d8ac', x, quay, z, r, 0.07, r, 72)
    b.hoop('#bd7757', x, quay + 0.043, z, r - 0.95, r - 0.95, 0.169, [pi / 2, 0, 0], 72)
  }
  parkDetail(b, stone)
  const spin = wheel(scene),
    music = carousel(scene, 1478, -158)
  staticBatch.box('#2b6466', 1498.16, quay + 0.29, -106.24, 5.97, 0.66, 12.3, -0.05)
  staticBatch.cyl('#ad6038', 1478, quay + 0.295, -158, 7.24, 0.61, 7.24, 48)
  for (let i = 0; i < 8; i++) {
    const x = 1518.3 + i * 2.35,
      z = -138.61 - i * 0.07
    if (i % 3 !== 0) plant(b, x, quay, z, 1.12)
  }
  for (let i = 0; i < 11; i++) {
    const x = 1502 + i * 2.36,
      z = -130 - i * 0.28
    plant(b, x, quay, z, 0.93)
  }
  for (const [x, z] of [
    [1525, -149.5],
    [1517, -149],
    [1510, -155],
  ]) {
    seat(b, x, quay, z, 0)
    plant(b, x + 1.6, quay, z, 1)
  }
  // The ornamental landscaping and concessions are an interpretation of the park.
  for (let i = 0; i < 245; i++) {
    const x = rand(1405, 1540),
      z = rand(-198, -36)
    if (
      Math.hypot(x - 1498, z + 106) < 24 ||
      Math.hypot(x - 1478, z + 158) < 15 ||
      Math.hypot(x - 1501, z + 140) < 16 ||
      (x > 1498 && x < 1540 && z > -149 && z < -104) ||
      nearest(x, z, gardenWay).dist < 6 ||
      Math.abs(x - 1444 + (z + 30) * 0.5) < 5
    )
      continue
    pine(b, x, quay, z, rand(6, 14), i % 4 === 0)
  }
  for (let i = 0; i < 9; i++) {
    const a = pi * (0.1 + (0.85 * i) / 8)
    const x = 1498 + 22 * c(a),
      z = -106 + 22 * s(a)
    if (i % 2) light(b, x, quay, z)
    else seat(b, x, quay, z, -a)
    plant(b, x + 1.8, quay, z, 0.91)
  }
  for (const j of [-1, 1])
    for (let i = 0; i < 8; i++) {
      const x = 1546 + 5.45 * j,
        z = -214 + i * 11
      if (Math.abs(z + 145) < 6) continue
      light(b, x, quay, z)
      plant(b, x, quay, z + 1.8, 0.79)
    }
  for (const [x, z, a] of [
    [1521, -87, 0.83],
    [1527, -101, 1.41],
    [1524, -79, 1.89],
    [1459, -123, 0.5],
    [1464, -134, 0.71],
  ]) {
    staticBatch.local(x, quay, z, a, () => {
      const b = staticBatch
      b.box('#4fa6a1', 0, 1.6, 0, 5.4, 3.2, 3.52)
      b.box('#21475b', 0, 1.83, 1.8, 4.92, 1.52, 0.087)
      b.box(cream, 0, 1.12, 2, 5.4, 0.095, 0.8)
      for (let i = -5; i <= 5; i++)
        b.box(i % 2 ? cream : red, i * 0.52, 3.13, 2, 0.52, 0.21, 1.8, [0.34, 0, 0])
      b.cyl('#e25c48', 0, 3.79, 0, 3.92, 1.46, 0.74, 4, pi / 4)
    })
  }
  b.finish()
  return (t, p) => {
    if (Math.hypot(p.x - 1498, p.z + 106) < 740) {
      spin(t)
      music(t)
    }
  }
}
