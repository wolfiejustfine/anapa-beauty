import { T, pi, tau, s, c, col, cream, iron, surface, texture } from './kit.js'
import { axis, cliff, rail, garden, shore, seeded, pick, rand, site } from './site.js'
import { pine, seat, light } from './port-park.js'
import { pine as umbrella, spire, flower, crown } from './garden.js'
import { globe, quayLights } from './lights.js'
import { bloom, velvet, tuft, reed } from './botany.js'
import { fountain, parkOutline, alleys, southHouses } from './south-data.js'
import { coastLink, parkPaths, southStreets } from './south-path.js'
import { streets, southHomes } from './south-town.js'
import { dryFountain } from './fountain.js'

// The walks share global paving coordinates across forks and the central square.
function pave(scene) {
  const map = texture(512, (g, n) => {
    g.fillStyle = '#857a6c'
    g.fillRect(0, 0, n, n)
    for (let j = 0; j < 32; j++)
      for (let i = -1; i < 16; i++) {
        const x = 32 * i + (j % 2) * 16,
          y = j * 16
        g.fillStyle = pick(['#c8bdae', '#b7ac9f', '#cbc2b6', '#c7b9ac', '#c3b39f', '#99989a', '#d7cdbb'])
        g.fillRect(x + 0.6, y + 0.6, 31.2, 15.2)
        g.fillStyle = '#fffade40'
        g.fillRect(x + 1, y + 1, 30, 1)
      }
  })
  const mat = new T.MeshPhongMaterial({ map, side: T.DoubleSide, shininess: 8, vertexColors: true })
  const p = [],
    uv = [],
    rgb = [],
    idx = []
  function vertex(x, z, y, k) {
    p.push(x, y, z)
    uv.push(x / 5.3, z / 5.3)
    rgb.push(k.r, k.g, k.b)
  }
  function circle(x, z, r, y, k, n = 12) {
    const first = p.length / 3
    vertex(x, z, y, k)
    for (let i = 0; i <= n; i++) {
      vertex(x + r * c((tau * i) / n), z + r * s((tau * i) / n), y, k)
      if (i) idx.push(first, first + i + 1, first + i)
    }
  }
  for (const line of [coastLink, ...parkPaths]) {
    const wide = line === coastLink || line === alleys[344080210] || line === alleys[304878580]
    const w = line === coastLink ? 3.37 : wide ? 2.91 : 1.75,
      k = col(line === coastLink ? '#ffcdaf' : '#fff9f3')
    const y = wide ? -0.004 : -0.009
    for (let i = 1; i < line.length; i++) {
      const [a, b] = line[i - 1],
        [x, z] = line[i],
        len = Math.hypot(x - a, z - b)
      const u = ((z - b) * w) / len,
        v = ((a - x) * w) / len
      const j = p.length / 3
      for (const [m, n] of [
        [a, b],
        [x, z],
      ]) {
        vertex(m - u, n - v, y, k)
        vertex(m + u, n + v, y, k)
      }
      idx.push(j, j + 2, j + 1, j + 1, j + 2, j + 3)
      if (i > 1) circle(a, b, w, y, k)
    }
  }
  circle(...fountain, 19.1, 0.003, col('#fff9ec'), 80)
  circle(...fountain, 18.4, 0.005, col('#b0a6a2'), 80)
  circle(...fountain, 17.92, 0.007, col('#f2eee4'), 80)
  surface(scene, p, idx, mat, uv, rgb)
}

function parkLamp(b, x, z, angle) {
  quayLights.push(new T.Vector3(x, 4.62, z))
  b.local(x, 0, z, angle, () => {
    b.cyl('#374346', 0, 2.52, 0, 0.094, 5.12, 0.051, 9)
    b.cyl(iron, 0, 0.236, 0, 0.143, 0.48, 0.112, 10)
    for (const j of [1, -1]) {
      const y = j > 0 ? 4.7 : 4.19
      b.rod(iron, [0, y - 0.38, 0], [j * 0.755, y, 0], 0.039)
      b.box('#384145', j * 0.83, y, 0, 0.643, 0.091, 0.188)
      b.box(cream, j * 0.88, y - 0.059, 0, 0.477, 0.051, 0.172, 0, globe)
    }
  })
}

function roses(b, x, z, shade, r) {
  b.ao(x, z, r * 3.1, r * 2.9, 0.021)
  crown(b, x, r * 0.565, z, r, r * 0.74, r, '#395e26')
  for (let j = 0; j < 9; j++) {
    const a = 2.39 * j,
      q = (0.22 + (0.62 * (j % 4)) / 3) * r
    const dx = x + c(a) * q,
      dz = z + s(a) * q,
      h = r * (1.22 + rand(0, 0.41) - (0.18 * j) / 8)
    crown(b, dx, h * 0.67, dz, 0.392 * r, 0.394 * r, 0.41 * r, j % 2 ? '#57813a' : '#779239')
    b.add(bloom, shade, dx, h * 0.935, dz, 0.146, 0.144, 0.146, a, velvet)
    b.rock(shade, dx, h * 0.946, dz, 0.081, 0.084, 0.085, a, true)
    if (j % 3 === 0 && ((z > 1452 && z < 1498) || Math.hypot(x - fountain[0], z - fountain[1]) < 24))
      flower(b, dx, h * 0.91, dz, shade)
  }
}

function inside(x, z, p) {
  let hit = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i],
      [u, v] = p[j]
    if (b > z !== v > z && x < a + ((z - b) * (u - a)) / (v - b)) hit = !hit
  }
  return hit
}
function reserve() {
  // Small grid for the planting pass. No planted trunks in the road or on a path.
  const grid = new Map()
  function add(x, z, w, d, test) {
    for (let i = Math.floor((x - w) / 20); i <= Math.floor((x + w) / 20); i++)
      for (let j = Math.floor((z - d) / 20); j <= Math.floor((z + d) / 20); j++) {
        const k = i * 200 + j
        if (!grid.has(k)) grid.set(k, [])
        grid.get(k).push(test)
      }
  }
  for (const [, , p] of southHouses) {
    const X = p.map((v) => v[0]),
      Z = p.map((v) => v[1])
    const a = Math.min(...X) - 1.4,
      b = Math.min(...Z) - 1.4,
      u = Math.max(...X) + 1.4,
      v = Math.max(...Z) + 1.4
    add((a + u) / 2, (b + v) / 2, (u - a) / 2, (v - b) / 2, (x, z) => x > a && x < u && z > b && z < v)
  }
  for (const { p, width } of [
    ...southStreets,
    ...parkPaths.map((p) => ({ p, width: 5.7 })),
    { p: coastLink, width: 6.7 },
  ]) {
    for (let i = 1; i < p.length; i++) {
      const [a, b] = p[i - 1],
        [u, v] = p[i],
        d = (a - u) ** 2 + (b - v) ** 2
      const w = width / 2 + 1.12
      add((a + u) / 2, (b + v) / 2, Math.abs(a - u) / 2 + w, Math.abs(b - v) / 2 + w, (x, z) => {
        const f = Math.max(0, Math.min(1, ((x - a) * (u - a) + (z - b) * (v - b)) / d))
        return (x - a - (u - a) * f) ** 2 + (z - b - (v - b) * f) ** 2 < w * w
      })
    }
  }
  return (x, z) => !grid.get(Math.floor(x / 20) * 200 + Math.floor(z / 20))?.some((test) => test(x, z))
}

const palette = ['#ee1a45', '#ff5272', '#ffe0e4', '#fff4da', '#f15b37']
function planter(b, x, z, angle) {
  b.local(x, 0.008, z, angle, () => {
    b.ao(0, 0, 3.8, 5.6, 0.02)
    for (const [h, r, k] of [
      [0.135, 1.35, '#c39469'],
      [0.273, 1.41, '#ffe1af'],
      [0.285, 1.28, '#774725'],
    ]) {
      b.cyl(k, 0, h, 0, r, h < 0.25 ? 0.29 : 0.074, r, 28)
    }
    for (let j = 0; j < 20; j++) {
      const a = j * 2.39,
        r = 1.09 * Math.sqrt(j / 20)
      const u = c(a) * r,
        v = s(a) * r,
        y = 0.66 - 0.17 * r
      b.rock(pick(['#547822', '#648839', '#355723']), u, y - 0.08, v, 0.37, 0.31, 0.36, a, true)
      flower(b, u, y + 0.063, v, palette[j % 3], j < 6)
    }
  })
}
function gardenSquare(b, free) {
  const [x, z] = fountain
  for (let i = 0; i < 955; i++) {
    const a = rand(140, 414),
      d = rand(1486, 1802)
    if (!inside(a, d, parkOutline) || !free(a, d) || Math.hypot(a - x, d - z) < 22) continue
    pine(b, a, 0, d, rand(6.6, 13), i % 9 === 1)
  }
  for (let i = 0; i < 25; i++) {
    const theta = (i * tau) / 25,
      dx = c(theta),
      dz = s(theta)
    const a = x + 20.1 * dx,
      d = z + 20.1 * dz
    if (!free(a, d)) continue
    if (free(x + 23.4 * dx, z + 23.4 * dz)) {
      if (i % 3 === 0) umbrella(b, x + 23.4 * dx, z + 23.4 * dz, rand(7.7, 10.8))
      else pine(b, x + 23.4 * dx, 0, z + 23.4 * dz, rand(7.7, 11.8))
    }
    if (i % 4 === 0) parkLamp(b, a, d, -theta)
    if (i % 4 === 2 || i % 4 === 1) seat(b, x + 18.43 * dx, 0.012, z + 18.43 * dz, -theta)
    for (let j = -2; j <= 2; j++) {
      const u = a + dz * j * 0.61,
        v = d - dx * j * 0.61
      if (free(u, v)) roses(b, u, v, pick(['#e13254', '#ff4e75', '#ffac38', '#fff4da']), 0.64)
    }
  }
  for (const q of [-0.665, 0.84, 2.13, 3.65]) {
    const u = x + c(q) * 16.84,
      v = z + s(q) * 16.84
    planter(b, u, v, -q)
    parkLamp(b, x + c(q) * 18.77, z + s(q) * 18.77, -q)
  }
  for (let i = 0; i < 136; i++) {
    const q = i * 2.39,
      r = 21.3 + rand(0, 12)
    const u = x + c(q) * r,
      v = z + s(q) * r
    if (!free(u, v)) continue
    if (i % 7 === 1) spire(b, u, v, rand(5, 9))
    else roses(b, u, v, palette[Math.floor(i / 11) % 5], rand(0.52, 1.06))
  }
  // The central walk approaches the square from the Ivan Golubtsa side.
  for (let i = 0; i < 111; i++) {
    const a = 256 + i * 1.12,
      d = 1713.84 - 0.008 * (a - 256)
    for (const side of [-1, 1]) {
      const v = d + side * 5.2
      if (!free(a, v)) continue
      if (i % 17 === 3) parkLamp(b, a, v, -pi / 2)
      else if (i % 17 === 11) seat(b, a, 0, v, (-pi * side) / 2)
      else if (i % 17 !== 10 && i % 17 !== 12)
        roses(b, a, v, pick(['#d51a3a', '#fe5276', '#fff4dc', '#ff8d39']), rand(0.47, 0.67))
    }
  }
}

function border(b, free) {
  for (let z = 1288; z < 1580; z += 0.91) {
    const x = axis(z) + 4.67
    if (!free(x, z) || Math.abs(z - 1485) < 2.7) continue
    const k = Math.round(z)
    if (k % 11 === 1 && free(x + 2.35, z)) spire(b, x + 2.35, z, rand(5.2, 9.7))
    if (k % 14 < 9) roses(b, x, z, palette[Math.floor(k / 5) % 5], rand(0.54, 0.91))
    else if (z > 1441 && z < 1496) flower(b, x - 0.8, 0, z, '#a27af4', true)
  }
  for (let z = 1299; z < 1578; z += 10.4) {
    const x = axis(z) + rand(5.95, 9.3)
    if (!free(x, z)) continue
    if (z > 1410 && z < 1500) umbrella(b, x, z, rand(7.9, 11.5))
    else pine(b, x, 0, z, rand(6, 11))
  }
  for (let z = 1398; z < 1502; z += 0.51) {
    const x = rail(z) - rand(0.48, 1.24)
    if (x < cliff(z) + 0.16) continue
    const r = rand(0.4, 0.96)
    b.add(tuft, pick(['#fad356', '#cf9732', '#97ae36']), x, 0, z, r, r, r, rand(0, tau), reed)
    if (z > 1450 && Math.round(z) % 3) flower(b, x, 0.21, z, '#ffb838')
  }
}
function coastalPark(b, free) {
  // Join the existing iron railing at the end of the lighthouse district.
  function fence(x, z, u, v) {
    const l = Math.hypot(u - x, v - z)
    b.local(x, 0, z, Math.atan2(u - x, v - z), () => {
      b.cyl(iron, 0, 0.586, 0, 0.069, 1.19, 0.062)
      b.ball('#ba8654', 0, 1.232, 0, 0.102)
      b.box('#dabda2', 0, 0.069, l * 0.5, 0.252, 0.214, l + 0.038)
      for (const h of [0.26, 0.894, 1.112]) b.box(iron, 0, h, l * 0.5, 0.083, 0.059, l + 0.023)
      for (let j = 1; j <= 6; j++) {
        const k = (l * (j - 0.5)) / 6
        b.box(iron, 0, 0.57, k, 0.031, 0.66, 0.032)
        if (j % 2) b.hoop(iron, 0, 0.59, k + l / 12, l * 0.136, 0.279, 0.019, [0, pi / 2, 0], 12)
      }
    })
  }
  for (const [a, d] of [
    [377, 1250],
    [1283, 1590],
  ]) {
    for (let z = a; z < d; z += 2) fence(rail(z), z, rail(z + 2), z + 2)
    for (let z = a + 7; z < d; z += 22) {
      if (Math.abs(z - 1484) < 6 || Math.abs(z - 1251) < 8) continue
      light(b, rail(z) + 0.13, 0, z)
      if (z > 628 && free(garden(z) + 1.25, z)) seat(b, garden(z) + 0.61, 0, z, 0)
    }
  }
  for (let i = 0; i < 3800; i++) {
    const z = rand(355, 1611),
      gap = rail(z) - cliff(z)
    if (gap < 1.46 || Math.abs(z - 1267) < 19) continue
    const x = cliff(z) + 0.34 + (gap - 0.94) * rand()
    const r = rand(0.19, 0.62)
    b.add(tuft, pick(['#d4ab42', '#9ca441', '#9db358']), x, -0.074, z, r, r, r, rand(0, tau), reed)
    if (i % 6 === 0) b.rock('#929638', x, r * 0.3, z, r * 0.72, r * 0.71, r, i, true)
    const edge = shore(z)
    b.rock(
      pick(['#b9a186', '#98765f', '#e3c9a8']),
      edge + rand(-4.3, 6.8),
      site.sea + 0.04,
      z,
      r * 2,
      r * 1.8,
      r * 2.7,
      i,
      true,
    )
  }
  for (let i = 0; i < 2440; i++) {
    const z = rand(136, 1852),
      x = rand(garden(z) + 4, 510)
    if (!free(x, z) || (z > 1470 && x < 416 && x > 135) || (z < 380 && x < 90) || Math.abs(x - axis(z)) < 5)
      continue
    if (x < 150 || i % 4 === 0) pine(b, x, 0, z, rand(5.3, 10), i % 9 === 0)
    else {
      const h = rand(5, 11)
      b.cyl('#735037', x, h * 0.31, z, 0.197, h * 0.64, 0.112)
      for (let j = 0; j < 3; j++)
        b.rock(
          pick(['#9ca83b', '#52822b', '#768c2a']),
          x + c(j * 2.1) * 1.12,
          h * (0.64 + 0.092 * j),
          z + s(j * 2.1) * 1.19,
          h * 0.281,
          h * 0.33,
          h * 0.27,
          j,
          true,
        )
      b.ao(x, z, 10, 9, 0.012)
    }
  }
}
export function growSouth(scene, b) {
  return seeded(402616, () => {
    const free = reserve()
    streets(b)
    southHomes(scene)
    pave(scene)
    coastalPark(b, free)
    gardenSquare(b, free)
    border(b, free)
    return dryFountain(scene, b)
  })
}
