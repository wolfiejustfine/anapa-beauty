import { T, pi, c, s, gold, iron, cream } from './kit.js'
import { quay as y } from './resort-path.js'
import { rand, pick, seeded } from './site.js'
import { flower, shrub } from './garden.js'
import { globe } from './lights.js'
import { pine, light } from './port-park.js'

const brass = '#bb7731',
  azure = '#105269',
  chalk = '#fff1ca'
const roses = ['#fa354b', '#fff5c8', '#f2549a', '#ff6b2b']
const tile = new T.PlaneGeometry(1, 1).rotateX(-pi / 2)
const circle = new T.CircleGeometry(1, 96).rotateX(-pi / 2)
// Reuse the lighthouse mosaic and its relief map without a second 1536px atlas.
export function mosaic(b, stone, x, z, r, level, disc = false) {
  b.add(disc ? circle : tile, '#fff9ed', x, y + level, z, r, 1, r, 0, stone)
}
function flowerBox(b, x, h, z, length, a = 0) {
  b.local(x, h, z, a, () => {
    b.box('#b1704b', 0, 0, 0, length, 0.25, 0.42)
    b.box(cream, 0, 0.128, 0, length + 0.08, 0.065, 0.49)
    for (let i = 0; i < length / 0.33; i++) flower(b, -length / 2 + 0.17 + i * 0.33, 0.184, 0, pick(roses))
  })
}
function border(b, x, z, len, a) {
  b.local(x, y, z, a, () => {
    b.ao(0, 0, len * 1.52, 3.8, 0.062)
    b.box('#daab80', 0, 0.169, 0, len, 0.38, 1.31)
    b.box('#603533', 0, 0.362, 0, len - 0.12, 0.04, 1.12)
    const n = Math.ceil(len / 0.53)
    for (const j of [-1, 1])
      for (let i = 0; i < n; i++)
        b.box(
          pick(['#ffe2b7', '#ffd5a1', '#f6c794']),
          len * ((i + 0.5) / n - 0.5),
          0.373,
          j * 0.601,
          len / n - 0.01,
          0.125,
          0.164,
        )
    for (let i = 0; i < n; i++) {
      const u = len * ((i + 0.5) / n - 0.5)
      shrub(b, pick(['#4d7823', '#627d21', '#44761b']), u, 0.47, 0, 0.52, 0.36, 0.57, i)
      flower(b, u, 0.59, 0.28, roses[Math.floor(i / 3) % 4])
      flower(b, u, 0.62, -0.25, '#9439a3', true)
    }
  })
}
function lantern(b, x, z) {
  light(b, x, y, z)
  b.local(x, y, z, 0, () => {
    b.ao(0, 0, 1.2, 1.2, 0.068)
    b.box('#544942', 0, 0.175, 0, 0.413, 0.303, 0.413)
    for (const h of [0.43, 0.56, 0.67, 2.77, 2.94, 3.07]) {
      b.cyl(iron, 0, h, 0, h < 1 ? 0.155 : 0.108, 0.082)
      b.cyl(brass, 0, h + 0.05, 0, h < 1 ? 0.147 : 0.101, 0.022)
    }
    for (const j of [-1, 1]) {
      b.hoop(iron, j * 0.261, 3.17, 0, 0.151, 0.165, 0.027)
      b.hoop(gold, j * 0.218, 3.124, 0, 0.07, 0.07, 0.017)
      b.rod(iron, [0, 2.46, 0], [j * 0.49, 2.46, 0], 0.024)
      b.cyl('#563c31', j * 0.452, 1.994, 0, 0.146, 0.204, 0.276, 10)
      for (const v of [-1, 1]) b.rod(iron, [j * 0.452, 2.46, 0], [j * 0.452, 2.08, v * 0.246], 0.009)
      flower(b, j * 0.452, 2.064, 0, j > 0 ? roses[0] : roses[2])
    }
  })
}
function fence(b, x, z, L, a) {
  b.local(x, y, z, a, () => {
    b.box('#edc193', 0, 0.17, 0, L, 0.32, 0.29)
    for (const h of [0.35, 1.094, 1.22]) b.box('#20404a', 0, h, 0, L, 0.054, 0.064)
    const n = Math.ceil(L / 0.28)
    for (let i = 0; i <= n; i++) {
      const u = L * (i / n - 0.5)
      b.cyl(iron, u, 0.81, 0, 0.019, 0.95)
      if (i % 5 === 0 || i === n) {
        b.cyl(azure, u, 0.76, 0, 0.055, 1.16)
        b.ball(gold, u, 1.365, 0, 0.066)
      }
      if (i) b.hoop('#294051', u - L / (n * 2), 0.73, 0, L / (n * 2), 0.349, 0.018, 0, 12)
    }
  })
}
function garland(b, ax, az, bx, bz, h) {
  const L = Math.hypot(ax - bx, az - bz)
  b.local(ax, y, az, Math.atan2(az - bz, bx - ax), () => {
    const f = (t) => h - 0.102 * L * 4 * t * (1 - t)
    const n = Math.ceil(L / 0.57)
    for (let i = 0; i < n; i++) {
      const t = i / n,
        u = (i + 1) / n
      b.rod(iron, [t * L, f(t), 0], [u * L, f(u), 0], 0.014)
      if (i % 2 === 0) b.ball('#ffe9a7', t * L, f(t) - 0.069, 0, 0.07, 0.095, 0.07, 0, globe)
      else
        b.cyl(
          ['#009f9b', '#ffc42f', '#e93e45', '#fbf3dd'][(i % 7) % 4],
          t * L,
          f(t) - 0.25,
          0,
          0.012,
          0.51,
          0.254,
          3,
          pi / 2,
        )
    }
  })
}
function beds(b) {
  // Keep the main approach and both spokes of the round walk open.
  for (const x of [1527, 1516]) border(b, x, -139.84, 7.2, 0.072)
  border(b, 1524, -148.63, 9, 0.072)
  for (const [x, z] of [
    [1529, -139.17],
    [1518, -148.37],
    [1506, -131],
    [1486, -132],
  ])
    lantern(b, x, z)
  for (let i = 0; i < 14; i++) {
    const a = -1.24 + i * 0.185,
      x = 1498 + 24.57 * c(a),
      z = -106 + 24.57 * s(a)
    if (z < -123) continue
    if (i % 4 !== 0) fence(b, x, z, 4.52, -pi / 2 - a)
    if (i % 3 === 0) lantern(b, x, z)
  }
  for (let i = 0; i < 10; i++) {
    const a = (i * pi) / 5,
      x = 1498 + 9.4 * c(a),
      z = -106 + 9.4 * s(a)
    if (i % 5 !== 0) border(b, x, z, 4.96, -pi / 2 - a)
  }
  for (const [x, z] of [
    [1520, -115],
    [1505, -131],
    [1535, -117],
    [1537, -153],
    [1497, -162],
    [1483, -136],
  ]) {
    pine(b, x, y, z, rand(7.7, 11))
    for (let i = 0; i < 12; i++) {
      const u = x + rand(-2.7, 2.7),
        v = z + rand(-1.6, 1.6)
      shrub(b, i % 2 ? '#528328' : '#91a632', u, y + 0.43, v, 1.13, rand(0.63, 1.6), 0.95, i)
    }
  }
  const posts = [
    [1532, -139],
    [1532, -149.5],
    [1518, -148.9],
    [1507, -154],
  ]
  for (const [x, z] of posts) {
    b.cyl(azure, x, y + 2.94, z, 0.083, 5.87, 0.046)
    b.ball(cream, x, y + 5.98, z, 0.157, 0.157, 0.157, 0, globe)
  }
  for (let i = 1; i < posts.length; i++) garland(b, ...posts[i - 1], ...posts[i], 5.78)
}
export function parkDetail(b, stone) {
  seeded(1611, () => {
    beds(b)
    for (const [x, z, r] of [
      [1498, -106, 23.05],
      [1478, -158, 13.13],
      [1501, -140, 13.04],
    ])
      mosaic(b, stone, x, z, r, 0.052, true)
    // Two stripes of darker brick frame the cross alley.
    for (const j of [-1, 1]) b.box('#b96646', 1529, y + 0.023, -143.79 + j * 2.97, 32, 0.012, 0.22, 0.077)
  })
}
function shop(b, x, z, L, a) {
  b.local(x, y, z, a, () => {
    b.box('#784133', 0, 2.95, 0.28, L, 0.18, 1.51)
    for (let i = 0; i < 16; i++) {
      const u = L * ((i + 0.5) / 16 - 0.5),
        color = i % 2 ? '#d25539' : chalk
      b.box(color, u, 3.06, 0.64, L / 16, 0.102, 1.69, [0.315, 0, 0])
      b.box(color, u, 2.691, 1.435, L / 16, 0.241, 0.077)
      b.ball(color, u, 2.57, 1.431, L / 32, 0.117, 0.044)
    }
    for (const i of [-1, 1]) {
      b.box(azure, i * L * 0.236, 1.54, 0.084, L * 0.435, 2.53, 0.145)
      b.box('#317189', i * L * 0.236, 1.63, 0.163, L * 0.394, 2.14, 0.055)
      for (const v of [-1, 1]) b.box(chalk, i * L * 0.236 + v * L * 0.078, 1.63, 0.21, 0.045, 2.14, 0.047)
      b.box(chalk, i * L * 0.236, 2.1, 0.21, L * 0.394, 0.055, 0.047)
    }
    b.box(cream, 0, 3.91, 0.261, L, 0.19, 0.68)
    for (const h of [4.1, 4.82]) b.box(iron, 0, h, 0.558, L, 0.05, 0.058)
    for (let i = 0; i <= 24; i++) b.box(iron, L * (i / 24 - 0.5), 4.46, 0.558, 0.029, 0.74, 0.032)
    flowerBox(b, 0, 4.268, 0.748, L * 0.94)
  })
}
export function porticoDetail(b, stone) {
  seeded(1612, () => {
    // Shopfronts follow the two surveyed changes in the facade at Grebenskaya.
    shop(b, 1931.17, -316.93, 6.21, 1.145)
    shop(b, 1929.69, -300.64, 9.3, 1.542)
    for (let i = -5; i <= 5; i++) mosaic(b, stone, 1937.5, -310 + i * 5.52, 5.52, 0.052)
    for (const j of [-1, 1]) {
      for (const i of [0, 1])
        b.box(i ? '#f7d29d' : '#ac6046', 1937.5 + j * (2.88 + i * 0.174), y + 0.052, -310, 0.16, 0.017, 61)
      for (const z of [-328.5, -333.1]) {
        for (let i = -2; i <= 2; i++) {
          const x = 1938 + i * 4.12
          b.box('#f8dfad', x, y + 5.361, z + j * 0.343, 0.279, 0.49, 0.122)
          b.box(chalk, x, y + 5.556, z + j * 0.416, 0.39, 0.148, 0.166)
          for (let k = 0; k < 14; k++) {
            const a = (pi * (k + 0.5)) / 14
            b.box('#ffedc8', x + 1.895 * c(a), y + 3.46 + 1.895 * s(a), z + j * 0.329, 0.145, 0.391, 0.079, [
              0,
              0,
              a,
            ])
          }
        }
      }
      for (const z of [-310.5, -321.78]) lantern(b, 1937.5 + j * 3.47, z)
      border(b, 1937.5 + j * 3.89, -316.22, 7.34, pi / 2)
      for (let i = 0; i < 5; i++) {
        const x = 1937.5 + j * (5.2 + rand(-0.5, 0.5)),
          z = -311 - 2.36 * i
        if (j === 1 || i >= 3) pine(b, x, y, z, rand(6.6, 9.6), i % 3 === 0)
      }
    }
  })
}
export function prospectDetail(b, stone) {
  seeded(1613, () => {
    for (let i = -1; i < 9; i++) {
      const x = 3621.96 + 2.708 * i,
        z = -2244.03 - 10.69 * i
      if (i !== 2 && i !== 3) border(b, x, z, 7.8, 1.322)
      if (i % 2 === 0) lantern(b, x - 1.42, z + 4.4)
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 9; i++) {
        const x = 3627.4 + 2.47 * i,
          z = -2243 - 9.86 * i
        if (side === 1 && (i === 1 || i === 2 || i === 3)) continue
        pine(b, x + (side - 1) * 11, y, z, rand(7.3, 11.3), i % 3 === 1)
      }
    }
    b.local(3672, y, -2292, -1.09, () => {
      for (const k of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const x = k * (12 + i * 4)
          b.box('#f5d6a9', x, 0.242, 33, 3.53, 0.55, 1.06)
          flowerBox(b, x, 0.611, 33, 3.5)
        }
      }
      for (let j = -7; j <= 7; j++) {
        const a = (j * pi) / 18
        b.local(23.96 * s(a), 0, 23.96 * c(a), a, () => {
          for (let i = -1; i <= 1; i++) b.box('#b1d5cd', i * 1.033, 4.37, 0.11, 0.061, 7.4, 0.15)
          for (const h of [1.32, 4.95, 7.67]) b.box('#a0d4de', 0, h, 0.14, 4.1, 0.075, 0.09)
          b.box('#2c626f', 0, 8.94, 0.296, 4.26, 0.143, 0.53)
        })
      }
      b.cyl(cream, 0, 13.33, 0, 4.3, 0.51, 4.3, 32)
      b.cyl('#61bace', 0, 13.82, 0, 3.98, 0.61, 2.92, 32)
      b.cyl(cream, 0, 14.18, 0, 3.15, 0.187, 3.15, 32)
      b.cyl(gold, 0, 15.31, 0, 0.093, 2.43)
      b.ball(gold, 0, 16.58, 0, 0.236)
      for (let i = -10; i <= 10; i++)
        b.ball(chalk, 9.9 * s(i * 0.15), 4.49, 24 + 9.9 * c(i * 0.15), 0.14, 0.14, 0.14, 0, globe)
      for (let i = 0; i < 3; i++) b.add(tile, cream, 0, 0.095, 29 + i * 4.38, 4.38, 1, 4.38, 0, stone)
    })
  })
}
