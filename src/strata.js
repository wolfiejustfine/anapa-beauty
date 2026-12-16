import { T, s, c, pi, col, surface, texture } from './kit.js'
import { clamp, cliff, level, shore, site, rail, seeded } from './site.js'
import { mapped } from './geography.js'
import { noise as baseNoise } from './details.js'
import { mineral } from './mineral.js'
import { outcrop, wetLimestone, reefOffset } from './breakers.js'
import { tuft, reed, sprig, velvet } from './botany.js'
import { buildBluff } from './bluff.js'
import { bottomDepth } from './sea.js'
import { crown } from './garden.js'
export function limestone() {
  let seed = 807
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const topo = texture(512, (g, n) => {
    g.fillStyle = '#fffbf6'
    g.fillRect(0, 0, n, n)
    for (let j = 0; j < 42; j++) {
      const y = rnd() * n
      g.fillStyle = 'rgba(102,61,46,' + (0.03 + rnd() * 0.18) + ')'
      g.fillRect(rnd() * n, y, n * rnd() ** 2, rnd() ** 3 * 10 + 1)
    }
    for (let i = 0; i < 98; i++) {
      let x = rnd() * n,
        y = rnd() * n,
        dir = rnd() - 0.5
      g.strokeStyle = 'rgba(70,39,34,' + (0.15 + rnd() * 0.35) + ')'
      g.lineWidth = rnd() * 1.8 + 0.65
      g.beginPath()
      g.moveTo(x, y)
      for (let k = 0; k < 6; k++) {
        x += dir * 9 + 4 * (rnd() - 0.5)
        y += rnd() * 9
        g.lineTo(x, y)
      }
      g.stroke()
    }
    for (let j = 0; j < 36500; j++) {
      g.fillStyle = j % 3 ? '#57261729' : '#ffffffae'
      g.fillRect(rnd() * n, rnd() * n, rnd() * 3.46, rnd() * 2.36)
    }
  })
  return new T.MeshPhongMaterial({
    map: topo,
    bumpMap: mineral(topo, { seed: 31, joint: 211, grain: 41, chips: 5.1 }),
    bumpScale: 0.071,
    specular: 0x100b06,
    vertexColors: true,
    side: T.DoubleSide,
    flatShading: true,
  })
}
export function strata(scene, b, tide) {
  const { pos, rgb, uv, idx, at, contact, sections, stride } = buildBluff()
  const chalk = limestone()
  const rock = wetLimestone(chalk.map)
  const shapes = [outcrop(1), outcrop(2), outcrop(5), outcrop(7, 1), outcrop(8, 1)]
  const scree = ['#bca891', '#99867a', '#cfb997', '#807575', '#d3c3a9']
  const stone = ['#a68e7c', '#dbb693', '#beab97', '#c99d73', '#ab9994']
  const leaves = ['#8f962f', '#65782c', '#ac932e', '#a6a22b', '#718634']
  let seed = 852
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const pick = (group) => group[Math.floor(rnd() * group.length)]
  // Use the same detail stream for the nearby stone palette and fragments so the
  // next street's trees keep their original seed in both layouts.
  const beds = Array.from({ length: mapped ? 26 : 15 }, () =>
    col('#dfc7ab')
      .lerp(col('#b6a49b'), baseNoise() * 0.55)
      .multiplyScalar(0.82 + 0.19 * baseNoise()),
  )
  const block = (color, x, y, z, w, h, d, angle) => {
    if (y > site.sea + 0.08 && w > 0.19) contact(x, y, z, Math.max(w, h * 0.8))
    const shape = w > 0.63 ? shapes[Math.floor(3 * rnd())] : shapes[3 + Math.floor(2 * rnd())]
    b.add(shape, color, x, y, z, w, h, d, [0.37 * (rnd() - 0.5), angle, 0.44 * (rnd() - 0.5)], rock)
  }
  // Sink a dark, rough pedestal into the submerged shelf. The wet top keeps
  // its proportions even where the seabed drops several metres between rocks.
  function reef(x, y, z, r, angle) {
    const depth = bottomDepth(shore(z) - x, z)
    const h = (depth + y - site.sea + 0.21) * 0.63
    b.add(shapes[3], '#666258', x, y - h * 0.7, z, r * 0.97, h, r * 1.03, angle, rock)
    tide.record(x, z, r)
  }
  for (let i = 0; i < (mapped ? 7490 : 4950); i++) {
    const random = i < 4950 ? baseNoise : rnd
    const z = i < 4950 ? random() * 270 - 135 : 135 + random() * 206
    const t = random() ** 0.68
    const r = 0.065 + random() ** 3.8 * (mapped ? 0.98 : 0.65)
    const base = i % 3 === 0 || t > 0.922
    if (base) {
      const x = shore(z) - random() ** 2 * 4.68
      const y = site.sea + r * (random() * 0.32 - 0.18)
      const angle = random() * pi
      if (r > 0.32) {
        reef(x, y, z, r, angle)
        block(pick(stone), x, y, z, 1.12 * r, r, 1.08 * r, angle)
      } else {
        const [X, Y] = at(z, 0.953 + 0.046 * t)
        b.rock(pick(scree), X, Y, z, r, 0.69 * r, r * 1.14, angle)
      }
    } else {
      const angle = (random() - 0.5) * 1.21
      const [x, y] = at(z, 0.75 + 0.241 * t)
      const tint = beds[i % beds.length]
      if (r < 0.24) b.rock(tint, x, y, z, r, 0.81 * r, 1.13 * r, angle)
      else block(tint, x, y, z, 0.77 * r, r * (0.5 + 0.39 * rnd()), r * (0.79 + 0.71 * rnd()), angle)
    }
  }
  // Exposed spurs and piles of broken rock underneath them.
  for (let i = 0; i < (mapped ? 220 : 115); i++) {
    const z = rnd() * (mapped ? 472 : 268) - 134
    const size = (0.75 + rnd() ** 2 * 1.65) * (mapped ? 1 : 0.58)
    const t = 0.19 + 0.64 * rnd()
    const [x, y] = at(z, t)
    const angle = (rnd() - 0.5) * 0.75
    const tint = pick(beds)
    block(tint, x, y, z, size * 0.79, Math.min(size * 1.39, level(z) - y), size * 1.12, angle)
    for (let j = 0; j < 3; j++) {
      const Z = z + (rnd() - 0.5) * size * 2.7
      const [X, Y] = at(Z, t + 0.13 * rnd())
      const r = size * (0.31 + 0.35 * rnd())
      block(tint, X, Y, Z, r, 1.52 * r, 0.89 * r, angle)
    }
    for (let k = 0; k < 8; k++) {
      const Z = z + (rnd() - 0.5) * size * 3.1
      const [X, Y] = at(Z, 0.88 + rnd() * 0.11)
      const r = size * (0.11 + 0.49 * rnd() ** 2)
      block(pick(scree), X, Y, Z, r, 0.87 * r, 1.25 * r, rnd() * pi)
    }
  }
  // Groups at the water's edge with uneven gaps between them.
  for (let i = 0; i < (mapped ? 123 : 72); i++) {
    const z = rnd() * (mapped ? 437 : 240) - 120,
      offset = 0.6 + rnd() * 5.28
    const size = 0.76 + 1.18 * rnd() ** 2
    for (let k = 0; k < 5; k++) {
      const r = k === 0 ? size : size * (0.18 + 0.54 * rnd() ** 2)
      const Z = z + (k === 0 ? 0 : (rnd() - 0.5) * size * 3.2)
      const x = shore(Z) - reefOffset(offset + (k === 0 ? 0 : (rnd() - 0.5) * size * 2), r)
      reef(x, site.sea, Z, r, i)
      block(pick(stone), x, site.sea + r * 0.14, Z, r, r * (0.73 + 0.72 * rnd()), 1.17 * r, rnd() * pi)
    }
  }
  if (mapped) {
    for (let i = 0; i < 6900; i++) {
      const z = 91 + rnd() * 254
      const [x, y] = at(z, 0.935 + 0.065 * rnd() ** 0.57)
      const r = 0.042 + 0.23 * rnd() ** 3
      b.rock(pick(scree), x, y, z, r, r * 0.68, r * 1.24, rnd() * pi)
    }
    // Low shrubs on the broad southern slope use the same foliage and distance
    // levels as the gardens above. Isolate their rotations from the town seed.
    seeded(9081, () => {
      for (let i = 0; i < 9000; i++) {
        const z = 345 + rnd() * 1525
        const t = 0.04 + 0.94 * rnd()
        const [x, y] = at(z, t)
        const green = y > site.sea * 0.56 && rnd() > 0.16
        const r = 0.43 + rnd() ** 2 * (green ? 1.67 : 2.22)
        if (x >= cliff(z) - r * 0.71) continue
        const color = pick(green ? leaves : scree),
          angle = rnd() * pi
        contact(x, y, z, r)
        if (green) {
          crown(b, x, y, z, 1.08 * r, 0.77 * r, 1.29 * r, color)
          if (r > 0.95) {
            const Z = z + 1.23 * r * c(angle * 2)
            const [X, Y] = at(Z, t + 0.017 * s(angle * 2))
            contact(X, Y, Z, r * 0.7)
            crown(b, X, Y, Z, r * 0.7, r * 0.47, r * 0.81, leaves[i % leaves.length])
          }
        } else {
          b.add(shapes[3 + (i % 2)], color, x, y, z, r * 1.12, r * 0.81, r * 1.37, [0.19, angle, 0.31], rock)
        }
      }
    })
  }
  // Low scrub catches in pockets below the lip. The roots follow the folds,
  // even where a single clump straddles two differently inclined triangles.
  for (let i = 0; i < (mapped ? 690 : 342); i++) {
    const z = rnd() * (mapped ? 470 : 268) - 134
    const t = 0.012 + 0.55 * rnd() ** 3.1
    const size = 0.31 + 0.57 * rnd()
    for (let j = 0; j < 7; j++) {
      const Z = z + (rnd() - 0.5) * size * 3
      const f = clamp(t + (rnd() - 0.5) * 0.049, 0.01, 0.56)
      const [x, y] = at(Z, f)
      const r = size * (0.41 + 0.61 * rnd())
      const color = pick(leaves)
      if (j % 2 === 0) contact(x, y, Z, r)
      b.rock(color, x, y, Z, 0.67 * r, 0.54 * r, r * 0.93, rnd() * pi, true)
      if (j % 2 === 0)
        b.add(sprig, color, x - 0.09 * r, y + 0.04 * r, Z, 0.84 * r, 0.65 * r, r * 1.17, rnd() * pi, velvet)
      for (let k = 0; k < 2; k++) {
        const a = (rnd() - 0.5) * 1.3
        b.add(
          tuft,
          k ? '#c29833' : '#d7b446',
          x - 0.37 * r,
          y + 0.2 * r,
          Z,
          0.77 * r,
          r * (1.07 + 0.66 * rnd()),
          0.85 * r,
          [a, 0, k ? 1.06 : 0.33],
          reed,
        )
      }
    }
  }
  // Each chunk shares its last row with the next. Frustum culling can now
  // skip the kilometre of cliff behind the camera without moving any vertex.
  for (let first = 0; first < sections.length - 1; first += 128) {
    const last = Math.min(first + 128, sections.length - 1)
    const begin = first * stride,
      end = (last + 1) * stride
    const width = 6 * (stride - 1)
    const faces = idx.slice(first * width, last * width).map((v) => v - begin)
    surface(
      scene,
      pos.slice(begin * 3, end * 3),
      faces,
      chalk,
      uv.slice(begin * 2, end * 2),
      rgb.slice(begin * 3, end * 3),
    )
  }
  for (let i = 0; i < 4900; i++) {
    const z = baseNoise() * 240 - 120,
      h = baseNoise() ** 2 * 0.37 + 0.045
    const x = cliff(z) + baseNoise() * Math.max(0.14, rail(z) - cliff(z) - 0.39)
    b.rock(i % 2 ? '#9caa33' : '#d7b747', x, level(z) - 0.065, z, h * 0.42, h * 0.44, h * 0.49, [
      0.28,
      baseNoise() * 3,
      0.37,
    ])
  }
}
