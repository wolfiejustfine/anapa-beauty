import { T, Batch, pi, tau, s, c, cream, gold, texture } from './kit.js'
import { seeded, rand, pick } from './site.js'
import { quay, bayFlights, bayDeck, bayDescent } from './resort-path.js'
import { prospect, approachRoad, resortHomes } from './resort-data.js'
import { pine, seat, light, plant, passengers } from './port-park.js'
import { cape, ribbon, staircase } from './cape.js'
import { shrub } from './garden.js'
import { solid } from './life.js'
import { vehicle } from './traffic-models.js'
import { fair } from './fair.js'

const white = '#fff6df',
  teal = '#128fa6',
  blue = '#1489c9'
function segments(b, line, y, build) {
  for (let i = 1; i < line.length; i++) {
    const [x, z] = line[i - 1],
      [u, v] = line[i],
      length = Math.hypot(u - x, v - z)
    b.local(x, y, z, Math.atan2(z - v, u - x), () => build(length, i))
  }
}
function strand(scene, b, colliders) {
  // A pebble apron follows the breakwaters and lies below the timber walkway.
  const edge = [
    [232, -545],
    [241, -543],
    [267, -549],
    [302, -569],
    [313, -582],
    [320, -585],
    [328, -581],
    [345, -577],
    [353, -578],
    [351, -546],
    [230, -504],
  ]
  const apron = new T.ShapeGeometry(new T.Shape(edge.map(([x, z]) => new T.Vector2(x, -z)))).rotateX(-pi / 2)
  const pebble = texture(512, (g, n) => {
    g.fillStyle = '#cebcaa'
    g.fillRect(0, 0, n, n)
    for (let i = 0; i < 16500; i++) {
      const x = rand(0, n),
        z = rand(0, n),
        r = rand(0.3, 3.8)
      g.fillStyle = pick(['#b9aaa0', '#908180', '#d3c4b8', '#d3b99f', '#e3d3be'])
      g.beginPath()
      g.ellipse(x, z, r, r * 0.75, rand(0, 6), 0, tau)
      g.fill()
    }
  })
  pebble.repeat.set(0.238, 0.238)
  const gravel = new T.Mesh(
    apron,
    new T.MeshPhongMaterial({ map: pebble, bumpMap: pebble, bumpScale: 0.044 }),
  )
  gravel.position.y = quay - 0.029
  gravel.receiveShadow = true
  scene.add(gravel)
  staircase(b, bayFlights, false)
  for (const [path, y] of [
    [bayDeck, quay],
    [bayDescent.slice(0, 2), 0],
  ]) {
    ribbon(scene, path, 2.85, y - 0.016, '#916953')
    segments(b, path, y, (L) => {
      const n = Math.ceil(L / 0.29)
      for (let j = 0; j < n; j++)
        b.box(
          pick(['#e4b782', '#d3a66f', '#e9c293']),
          ((j + 0.5) * L) / n,
          -0.017,
          0,
          L / n - 0.012,
          0.116,
          2.66,
        )
      for (const t of [-1, 1]) b.box('#a46a41', L / 2, -0.057, 1.35 * t, L, 0.21, 0.091)
    })
  }
  for (let i = 0; i < 27; i++) {
    const x = 246 + 4.38 * i,
      z = -538 - Math.max(0, x - 266) * 0.43
    for (const d of [0, 5]) {
      if (i === 14 || i === 15 || (d && i < 6) || x > 340) continue
      b.local(x, quay, z + d, 0.39, () => {
        b.cyl(white, 0, 1.23, 0, 0.043, 2.46)
        b.cyl('#f7ab10', 0, 2.31, 0, 1.97, 0.24, 1.89, 12)
        b.cyl('#ffcd25', 0, 2.76, 0, 1.97, 0.72, 0.08, 12)
        b.ball(white, 0, 3.14, 0, 0.087)
        for (let i = 0; i < 12; i++) {
          const a = (tau * i) / 12
          b.rod('#fff2a1', [0, 3.12, 0], [1.97 * s(a), 2.406, 1.97 * c(a)], 0.015)
        }
        for (const k of [-1, 1]) {
          const u = k * 0.79
          b.box(white, u, 0.24, -0.64, 0.77, 0.13, 1.54)
          b.box(blue, u, 0.33, -0.64, 0.7, 0.084, 1.5)
          b.box(white, u, 0.49, 0.43, 0.77, 0.12, 0.91, [-0.54, 0, 0])
          b.box(blue, u, 0.559, 0.397, 0.71, 0.073, 0.93, [-0.54, 0, 0])
          for (const z of [-1.12, -0.1]) b.box(white, u, 0.077, z, 0.72, 0.19, 0.085)
        }
      })
    }
  }
  for (const [x, z] of [
    [266, -518],
    [270, -519.3],
    [320, -547],
    [324, -549],
  ]) {
    colliders.local(x, quay, z, 0.38, () => {
      colliders.box(white, 0, 1.27, 0, 2.43, 2.6, 2.3)
      b.box(teal, 0, 1.26, -1.16, 1.19, 2.2, 0.09)
      for (let i = -5; i <= 5; i++) b.box(white, i * 0.098, 1.28, -1.218, 0.023, 2.16, 0.03)
      b.cyl(blue, 0, 2.84, 0, 2.04, 0.61, 0.09, 4, pi / 4)
      b.ball(gold, 0, 3.22, 0, 0.121)
    })
  }
  for (let i = 0; i < 1740; i++) {
    const x = rand(239, 340),
      z = rand(-544, -517) - Math.max(0, x - 265) * 0.4
    const r = rand(0.026, 0.18)
    b.rock(
      pick(['#b9aaa0', '#908180', '#d3c4b8', '#d3b99f']),
      x,
      quay - 0.064,
      z,
      r,
      r * 0.65,
      r * 0.74,
      rand(0, 3),
    )
  }
}
function arcade(scene, b, posts) {
  const shape = new T.Shape()
  const r = 1.84
  shape.moveTo(-2.2, 0)
  shape.lineTo(-r, 0)
  shape.absarc(0, 0, r, pi, 0, true)
  shape.lineTo(2.2, 0)
  shape.lineTo(2.2, 2.19)
  shape.lineTo(-2.2, 2.19)
  shape.closePath()
  const vault = new T.ExtrudeGeometry(shape, {
    depth: 0.61,
    curveSegments: 18,
    bevelSegments: 2,
    bevelThickness: 0.033,
    bevelSize: 0.02,
  })
  for (const z of [-328.5, -333.1]) {
    for (let i = -3; i <= 3; i++) {
      const x = 1938 + i * 4.4
      b.add(vault, white, x, quay + 3.46, z - 0.305, 1, 1, 1)
    }
    for (let i = -3.5; i <= 3.5; i++) {
      const x = 1938 + i * 4.4
      posts.box(white, x, quay + 1.66, z, 0.72, 3.65, 0.72)
      for (const [y, w, h] of [
        [0.16, 1, 0.4],
        [0.44, 0.88, 0.15],
        [3.17, 0.82, 0.16],
        [3.34, 0.94, 0.18],
        [3.46, 1, 0.08],
      ])
        b.box('#fff3db', x, quay + y, z, w, h, w)
    }
    b.box(white, 1938, quay + 5.73, z, 31.72, 0.22, 0.93)
    b.box('#fee8bd', 1938, quay + 5.91, z, 31.82, 0.16, 1.17)
    b.box(white, 1938, quay + 6.04, z, 32, 0.14, 1.29)
  }
  for (const k of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const z = -321 + i * 6.33,
        x = 1937 + k * 9.24
      if (i % 2 === 0) light(b, x, quay, z)
      else seat(b, x, quay, z, (-k * pi) / 2)
      plant(b, x, quay, z - 1.6, 1.06)
      pine(b, x + k * 3.1, quay, z, rand(6.6, 10), i % 3 === 0)
    }
    b.box(white, 1938 + k * 15.4, quay + 5.62, -330.8, 1, 0.58, 4.6)
    for (let i = 0; i < 4; i++) {
      const x = 1937 + k * (3.92 + i * 3.98)
      b.cyl(cream, x, quay + 0.494, -324, 0.59, 0.98, 0.89, 18)
      plant(b, x, quay + 0.87, -324, 1.12)
    }
  }
  b.box('#e4b38c', 1937, quay - 0.059, -310, 18.86, 0.18, 63)
  for (let i = -9; i <= 9; i++) {
    b.box('#f5d1a4', 1937 + i, quay + 0.042, -310, 0.05, 0.016, 63)
  }
  for (let i = 0; i < 63; i++) b.box('#f5d1a4', 1937, quay + 0.044, -341 + i, 18.86, 0.017, 0.05)
}
function aquarium(scene, b, main) {
  main.cyl('#eddbb4', 3672, quay + 4.65, -2292, 24, 9.3, 24, 36, -1.09)
  b.local(3672, quay, -2292, -1.09, () => {
    for (let j = -7; j <= 7; j++) {
      const a = (j * pi) / 18
      b.local(23.96 * s(a), 0, 23.96 * c(a), a, () => {
        b.box('#236792', 0, 4.51, 0, 4.15, 7.77, 0.17)
        b.box(white, -2.066, 4.71, 0.15, 0.3, 9.52, 0.53)
        b.box(white, 0, 3.07, 0.15, 4.2, 0.15, 0.26)
        b.box(white, 0, 5.75, 0.15, 4.2, 0.15, 0.26)
        b.box(teal, 0, 8.5, 0.23, 4.2, 0.39, 0.45)
      })
    }
    b.cyl(white, 0, 9.45, 0, 25, 0.72, 25, 48)
    b.cyl('#399bc4', 0, 11.38, 0, 25, 3.31, 3.7, 48)
    for (let i = 0; i < 24; i++) {
      const a = (i * tau) / 24
      b.rod(cream, [0, 13.71, 0], [25 * s(a), 9.78, 25 * c(a)], 0.113)
    }
    b.box('#ddb48d', 0, 0.012, 33, 15.2, 0.09, 15)
    b.cyl(white, 0, 4.42, 24, 10.4, 0.46, 10.4, 36)
    b.cyl(teal, 0, 4.72, 24, 10.43, 0.16, 10.43, 36)
    for (let i = -3; i <= 3; i++) {
      const a = (i * pi) / 7
      if (i) b.cyl(white, 9.62 * s(a), 2.14, 24 + 9.62 * c(a), 0.22, 4.36)
    }
    for (const k of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const x = k * (14.2 + 4 * i)
        plant(b, x, 0, 29, 1.46)
        pine(b, x, 0, 24, rand(6, 10), i % 2 === 0)
      }
    }
  })
  const label = texture(1024, (ctx, n) => {
    ctx.fillStyle = '#175080'
    ctx.fillRect(0, 0, n, n)
    ctx.fillStyle = '#fff9e2'
    ctx.textAlign = 'center'
    ctx.font = 'bold 109px Arial'
    ctx.scale(1, 5.18)
    ctx.fillText('ДЕЛЬФИНАРИЙ', 512, 139)
  })
  const sign = new T.Mesh(new T.PlaneGeometry(19.2, 3.3), new T.MeshBasicMaterial({ map: label }))
  sign.position.set(3672 - 25.3 * s(1.09), quay + 7.86, -2292 + 25.3 * c(1.09))
  sign.rotation.y = -1.09
  scene.add(sign)
}
function avenue(scene, b, main) {
  const homes = resortHomes
    .filter(([, , p]) => p[0][0] > 2200)
    .map(([, , p]) => {
      const x = p.map((v) => v[0]),
        z = p.map((v) => v[1])
      return [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)]
    })
  ribbon(scene, prospect.slice(4), 318, quay - 0.072, '#afba70')
  for (let i = 0; i < 2200; i++) {
    const j = Math.floor(rand(4, prospect.length - 1))
    const [x, z] = prospect[j],
      [a, d] = prospect[j + 1]
    const t = rand(),
      u = x + (a - x) * t + rand(26, 202) * pick([-1, 1]),
      v = z + (d - z) * t
    if (
      Math.hypot(u - 3670, v + 2292) < 42 ||
      homes.some(([l, r, f, h]) => u > l - 1 && u < r + 1 && v > f - 1 && v < h + 1)
    )
      continue
    const H = rand(4, 11)
    b.cyl('#835338', u, quay + H * 0.28, v, 0.28, H * 0.57)
    shrub(
      b,
      pick(['#7b982c', '#5a923f', '#4e7e38', '#2e6740']),
      u,
      quay + H * 0.66,
      v,
      3.5,
      H * 0.44,
      3.5,
      rand(0, 6),
    )
  }
  ribbon(scene, prospect, 44, quay - 0.048, '#9baf58')
  for (const line of [approachRoad, prospect]) {
    ribbon(scene, line, 23.6, quay - 0.018, '#e5c4a0')
    ribbon(scene, line, 12.6, quay + 0.016, '#66616a')
    segments(b, line, quay, (L, j) => {
      for (let d = 1.6; d < L - 1; d += 7.8) b.box(cream, d, 0.044, 0, 3, 0.019, 0.156)
      for (const k of [-1, 1]) {
        b.box(cream, L / 2, 0.045, k * 5.73, L, 0.02, 0.128)
        b.box('#ddc9ae', L / 2, 0.064, k * 6.31, L + 0.17, 0.197, 0.26)
        for (let d = 4; d < L; d += 8.7) {
          if (line === prospect && j >= 49 && j <= 51 && k === 1) continue
          const h = rand(5, 11),
            z = k * rand(12.6, 14.4)
          if (j > 43 && j < 54) pine(b, d, 0.022, z, h)
          else {
            b.cyl('#905f45', d, h * 0.24, z, 0.34, h * 0.51)
            b.rock(
              pick(['#66953d', '#8aa33a', '#437532', '#375e35']),
              d,
              h * 0.63,
              z,
              3.7,
              h * 0.4,
              3.73,
              rand(0, 4),
              true,
            )
          }
          if (j > 44 && j < 54) plant(b, d, 0.02, k * 11.41, 1.13)
        }
        for (let d = 12; d < L; d += 35) light(b, d, 0, k * 7)
      }
      if (j % 8 === 1 && L > 17)
        for (let k = -6; k <= 6; k++) b.box(white, 8, 0.053, k * 0.89, 3.88, 0.034, 0.45)
    })
  }
  aquarium(scene, b, main)
  // A few cars are parked along the kerb, leaving the footpath clear.
  for (const [i, t, k, tint, kind] of [
    [48, 0.31, -1, '#ce4535', 0],
    [48, 0.78, 1, '#faf1d5', 2],
    [49, 0.72, -1, '#f1b055', 3],
    [50, 0.4, 1, '#ef4e34', 1],
    [50, 0.8, 1, '#2b8a94', 0],
    [51, 0.16, -1, '#6fc0be', 0],
    [52, 0.23, -1, '#e1af55', 1],
  ]) {
    const [x, z] = prospect[i],
      [u, v] = prospect[i + 1],
      a = Math.atan2(u - x, v - z)
    const car = vehicle(scene, solid, tint, kind).body
    car.position.set(x + (u - x) * t + 4.57 * k * c(a), quay + 0.027, z + (v - z) * t - 4.57 * k * s(a))
    car.rotation.y = a + (k === 1 ? pi : 0)
  }
  for (let i = 0; i < 75; i++) {
    const z = rand(-2320, -2110),
      x = rand(3662, 3770)
    if (z < -2252 && x < 3700) continue
    pine(b, x, quay, z, rand(5, 12), i % 4 === 0)
  }
  for (let j = 0; j < 21; j++) {
    const z = -2235 - j * 4.8,
      x = 3623 + j * 1.22
    if (j >= 6 && j <= 9) continue
    plant(b, x, quay, z, 1.26)
    if (j % 3 === 0) seat(b, x - 0.8, quay, z + 1.9, -1.33)
  }
}
export function expand(scene, staticBatch) {
  return seeded(160, () => {
    const b = new Batch(scene, 220)
    cape(scene, b)
    strand(scene, b, staticBatch)
    arcade(scene, b, staticBatch)
    avenue(scene, b, staticBatch)
    passengers(b, [
      [1548, -204, 1548, -144, 10],
      [1525, -144, 1512, -143, 4],
      [1509, -125, 1515, -117, 4],
      [1488, -117, 1477, -123, 6],
      [1933, -321, 1932, -310, 3],
      [1941, -326, 1944, -308, 5],
      [3638, -2265, 3645, -2285, 5],
      [3622, -2258, 3633, -2301, 5],
      [277, -537, 294, -546, 5],
    ])
    b.finish()
    return fair(scene, staticBatch)
  })
}
