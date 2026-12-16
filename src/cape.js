import { T, pi, s, col, surface } from './kit.js'
import { rand, pick, mix } from './site.js'
import { shoreAt, rimAt, ridge, plateau, climbs, hike, onSteps, offset } from './resort-path.js'
import { driveway } from './resort-data.js'
import { escarpmentFinish, stepsMaterial } from './limestone-coast.js'
import { outcrop } from './breakers.js'
import { limestone } from './strata.js'
import { shrub } from './garden.js'
import { tuft, reed } from './botany.js'
import { pine, seat } from './port-park.js'

// A continuous ribbon with a shared edge on bends. The top winding is +Y.
export function ribbon(scene, line, width, y, color) {
  const v = [],
    idx = []
  const outer = offset(line, width / 2),
    inner = offset(line, -width / 2)
  line.forEach((_, i) => {
    for (const [x, z] of [inner[i], outer[i]]) v.push(x, typeof y === 'function' ? y(z) : y, z)
    if (i) {
      const j = i * 2
      idx.push(j - 2, j, j - 1, j - 1, j, j + 1)
    }
  })
  surface(scene, v, idx, color.isMaterial ? color : new T.MeshLambertMaterial({ color, side: T.DoubleSide }))
}

export function staircase(b, flights, metal = true) {
  const plate = stepsMaterial()
  const enamel = metal ? '#387c8a' : '#1377ae',
    steel = metal ? '#6c7379' : '#bdad96'
  for (const [j, f] of flights.entries()) {
    const { x, z, dx, dz, length: L, n, y, rise: H } = f
    const d = L / n,
      h = H / n
    b.local(x, y, z, Math.atan2(-dz, dx), () => {
      for (let i = 0; i < n; i++) {
        const a = (i + 0.5) * d,
          v = (i + 0.5) * h
        b.box(
          metal ? (i % 2 ? '#b8b8ac' : '#c6c3b4') : '#ebdabd',
          a,
          v - 0.105,
          0,
          d + 0.015,
          0.21,
          2.64,
          0,
          plate,
        )
        b.box(steel, a - Math.sign(h) * (d * 0.5 - 0.017), v + 0.004, 0, 0.033, 0.011, 2.61)
      }
      // Circular infill prevents holes on the hairpins.
      if (j) b.cyl(steel, 0, -0.139, 0, 1.31, 0.24, 1.31, 18)
      for (const side of [-1, 1]) {
        const z = side * 1.225
        for (const [off, r, color] of [
          [-0.19, 0.124, steel],
          [0.51, 0.023, enamel],
          [1.015, 0.048, enamel],
        ])
          b.rod(color, [0, off, z], [L, H + off, z], r)
        const count = Math.ceil(L / 1.82)
        for (let i = 0; i <= count; i++) {
          const u = i / count
          b.cyl(enamel, u * L, u * H + 0.41, z, 0.041, 1.2)
          b.cyl('#bcc1b1', u * L, u * H + 0.974, z, 0.058, 0.103)
          b.cyl('#294454', u * L, u * H + 0.054, z, 0.072, 0.118)
          if (metal && i % 2 === 0) b.cyl(steel, u * L, u * H - 2.65, z, 0.087, 5.1)
        }
      }
    })
  }
}

const rockFaces = [outcrop(1, 1), outcrop(7, 1), outcrop(3, 1)]
const strata = ['#cda17b', '#e1bf95', '#e1caa8', '#dec19c', '#c09e86', '#efd7ae', '#e8c599', '#ead6b6']
const leaves = ['#8c9942', '#6e8333', '#4c712e', '#8d932f', '#b4a643']
function scrub(b, x, y, z, r) {
  shrub(b, pick(leaves), x, y, z, 1.24 * r, r * 0.83, r, rand(0, 6))
  shrub(b, pick(leaves), x + r * 0.48, y + r * 0.49, z - r * 0.13, 0.8 * r, 0.58 * r, r * 0.8, rand(0, 6))
}
function escarpment(scene, b, start, end, rows, n, rock, faces) {
  const v = [],
    rgb = [],
    idx = [],
    uv = []
  const extra = n > 100 ? 36 : 2
  for (let i = 0; i <= rows; i++) {
    const z = mix(start, end, i / rows),
      sea = shoreAt(z),
      rim = rimAt(z),
      top = plateau(z)
    for (let j = -4; j <= n + extra; j++) {
      let x =
        j < 0
          ? sea + 7 + [-12, -7, -4, -1.2][j + 4]
          : j <= n
            ? mix(sea + 7, rim, j / n)
            : j === n + extra
              ? 1120
              : rim + (j - n) * 0.7
      const q = z > 4340 && z < 4490 ? onSteps(x, z, climbs) : null
      let y = j < 0 ? (j === -4 ? -24 : j === -3 ? -21.54 : -20.46) : ridge(x, z)
      const outcrop = j > 0 && j < n && (!q || q.dist > 3)
      if (outcrop)
        y +=
          (rand(-0.54, 0.54) + 0.55 * s(x * 1.32 + z * 0.72) + 0.37 * s(0.48 * x - 0.33 * z)) *
          s((pi * j) / n)
      if (j === n + extra) y = top
      const vein =
        Math.floor(
          2 * s(z * 0.023) + s(x * 0.066 + z * 0.16) + y * 0.55 + 32 + 0.6 * s(0.77 * x + z * 0.28),
        ) % 8
      let color =
        j <= 0
          ? '#ada191'
          : j >= n && top - y < 0.55
            ? pick(['#c2af65', '#aea852', '#a9a54c', '#9ca04b'])
            : strata[vein]
      let k = v.length / 3,
        step = n + extra + 5
      v.push(x, y - 0.033, z)
      uv.push(z * 0.19, y * 0.165 + x * 0.09)
      rgb.push(...col(color).multiplyScalar(rand(0.82, 1.06)).toArray())
      if (i && j > -4) idx.push(k - step - 1, k - 1, k, k - step - 1, k, k - step)
      if (q && q.dist < 3.6) continue
      if ((outcrop || (j >= n && y < top - 1)) && rand() < (n > 100 ? 0.018 : 0.049)) {
        const r = rand(0.41, j > n - 6 ? 1 : 2.77)
        if (rand() < 0.21) scrub(b, x, y, z, r)
        else
          b.add(
            rockFaces[i % 3],
            color,
            x,
            y,
            z,
            r,
            r * rand(0.52, 1.4),
            r * 1.17,
            [0.18, rand(0, 5), 0.44],
            faces,
          )
      }
      if (j === -3) {
        for (let a = 0; a < 3; a++) {
          const r = rand(0.38, 1.73)
          b.add(
            rockFaces[a],
            pick(strata),
            x + rand(-4, 0.85),
            y - 0.28,
            z + rand(-1, 1),
            r,
            r * 0.83,
            r * 1.3,
            rand(0, 5),
            faces,
          )
        }
      }
    }
  }
  surface(scene, v, idx, rock, uv, rgb)
}
export function cape(scene, b) {
  const material = limestone()
  const faces = escarpmentFinish(b, material)
  for (const [a, d, n, m] of [
    [1860, 4260, 556, 40],
    [4260, 4360, 80, 40],
    [4360, 4470, 195, 247],
    [4470, 5210, 214, 40],
  ])
    escarpment(scene, b, a, d, n, m, material, faces)
  for (const [path, width] of [
    [[...hike.slice(0, -1), [397.6, 4427]], 3.8],
    [driveway, 5.5],
  ]) {
    ribbon(scene, path, width, (z) => plateau(z) + 0.034, '#c7a375')
    ribbon(scene, path, width * 0.8, (z) => plateau(z) + 0.046, '#e1c291')
  }
  for (let i = 0; i < 1490; i++) {
    const z = i < 560 ? rand(4260, 4510) : rand(1860, 4900)
    const x = rimAt(z) + (i % 3 === 0 ? rand(-1.5, 0.9) : rand(1, 90))
    if (z > 4375 && z < 4460 && onSteps(x, z, climbs).dist < 4) continue
    if (z > 4352 && z < 4378 && x < rimAt(z) + 6) continue
    if (hike.some(([a, d]) => Math.abs(x - a) < 3.5 && Math.abs(z - d) < 20)) continue
    if (x > rimAt(z) + 21 && i % 6 === 1) pine(b, x, plateau(z), z, rand(3, 6))
    else scrub(b, x, ridge(x, z), z, rand(0.3, 1.78))
  }
  for (let i = 0; i < 2600; i++) {
    const z = rand(4325, 4470),
      x = rimAt(z) + rand(0.04, 4.03)
    const y = ridge(x, z),
      r = rand(0.09, 0.4)
    if (plateau(z) - y > 0.25 || onSteps(x, z, climbs).dist < 3.51) continue
    b.add(
      tuft,
      pick(['#eac351', '#a9a534', '#c3ad35', '#a5ab38', '#ecb336']),
      x,
      y - 0.068,
      z,
      r,
      r * 1.35,
      r,
      rand(0, 6),
      reed,
    )
    if (i % 11 === 0) b.ball('#ffc12a', x, y + r * 0.91, z, 0.045)
  }
  for (let i = 0; i < 1150; i++) {
    const z = rand(4250, 4560),
      x = shoreAt(z) + rand(0.9, 7)
    const r = rand(0.032, 0.27)
    b.rock(pick(strata), x, -20.47, z, r, r * 0.49, r * 1.13, rand(0, 3))
  }
  staircase(b, climbs)
  b.local(397.01, 119, 4428.43, 0.776, () => {
    b.box('#dcc5a1', 1.8, -0.165, 0, 3.69, 0.325, 4.65)
    for (const side of [-1, 1]) {
      b.rod('#387c8a', [0, 1, 1.22 * side], [0, 1, 2.24 * side], 0.047)
      b.cyl('#387c8a', 0, 0.49, 2.24 * side, 0.043, 1.04)
    }
  })
  seat(b, 400, 119, 4428, -pi / 2)
}
