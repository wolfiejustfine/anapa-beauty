import { T, c, s, texture } from './kit.js'
import { rand, pick, seeded, site } from './site.js'
import { shoreAt, rimAt, ridge, climbs, onSteps } from './resort-path.js'
import { shrub } from './garden.js'
import { tuft, reed, sprig, velvet, bloom, petals } from './botany.js'
import { wetLimestone, outcrop } from './breakers.js'
import { solid } from './life.js'
import { dinghy } from './regatta.js'
import { wave } from './sea.js'

const stone = ['#c9a688', '#f5d399', '#ae8666', '#968779', '#dec39e', '#ebcfad']
const foliage = ['#526c2b', '#81942c', '#a1a138', '#657525']
const geo = [outcrop(13, 1), outcrop(27, 1), outcrop(6, 2), outcrop(17, 2)]
for (const [i, g] of geo.entries()) g.userData.distant = outcrop(13 + i, 0)
function grass(b, x, y, z, r, bright) {
  b.add(
    tuft,
    pick(['#eac259', '#a5ab38', '#cf9b2b', '#75822a']),
    x,
    y - 0.071,
    z,
    r,
    r * 1.72,
    r,
    rand(0, 6),
    reed,
  )
  if (bright)
    b.add(
      bloom,
      pick(['#ffe064', '#f6a729', '#fff7cc']),
      x,
      y + r * 0.79,
      z,
      r * 0.27,
      r * 0.53,
      r * 0.27,
      rand(0, 6),
      petals,
    )
}
function thicket(b, x, y, z, r) {
  shrub(b, foliage[0], x, y, z, r * 1.12, r * 0.9, r * 1.16, 0)
  for (let j = 0; j < 4; j++) {
    const a = j * 2.39
    b.add(
      sprig,
      pick(foliage),
      x + c(a) * r * 0.58,
      y + r * 0.17,
      z + s(a) * r * 0.59,
      r * 0.51,
      r * rand(0.43, 0.69),
      r * 0.51,
      a,
      velvet,
    )
  }
}
export function escarpmentFinish(b, rock) {
  return seeded(1616, () => {
    const stoneMat = wetLimestone(rock.map)
    // Broken beds of limestone and vegetation trace the contours between gullies.
    for (let i = 0; i < 2260; i++) {
      const z = i < 1490 ? rand(4240, 4500) : rand(3970, 4720)
      const rim = rimAt(z),
        foot = shoreAt(z) + 7,
        x = foot + (rim - foot) * rand() ** 0.88
      const r = rand(0.54, 2.95)
      if (onSteps(x, z, climbs).dist < r * 2 + 2.25 || rim - x < r * 1.9 + 1.6) continue
      const y = ridge(x, z)
      if (i % 4 === 0) {
        thicket(b, x - 0.3, y, z, r * 0.64)
        continue
      }
      const color = pick(stone),
        angle = rand(-0.39, 0.39)
      for (let j = 0; j < 3; j++) {
        const k = r * rand(0.6, 1.21)
        b.add(
          geo[(i + j) % 2],
          color,
          x + 0.18 * j * r,
          y + 0.36 * j * r,
          z + rand(-0.4, 0.4) * r,
          k,
          k * rand(0.32, 0.68),
          k * 1.19,
          [angle * 0.5, angle, 0.24],
          stoneMat,
        )
      }
    }
    // Fractured shelves close to the camera. Leave the walking strip uninterrupted.
    for (let i = 0; i < 1380; i++) {
      const z = rand(4310, 4490),
        seaside = i % 3 === 0
      const x = seaside ? shoreAt(z) + rand(-8, 0.45) : shoreAt(z) + rand(7.5, 13.8)
      const y = seaside ? site.sea - 0.38 : ridge(x, z)
      const r = rand(0.19, seaside ? 1.64 : 1.88)
      if (onSteps(x, z, climbs).dist < r * 1.4 + 1.5) continue
      b.add(
        geo[2 + (i % 2)],
        pick(stone),
        x,
        y - 0.21,
        z,
        r,
        r * rand(0.48, 1.12),
        r * 1.2,
        [rand(-0.31, 0.31), rand(0, 6), 0.35],
        stoneMat,
      )
      if (!seaside && i % 7 === 1) thicket(b, x, y + 0.04, z, r * 0.75)
    }
    for (let i = 0; i < 2600; i++) {
      const z = rand(4332, 4418),
        x = shoreAt(z) + rand(0.62, 7.99)
      const r = rand(0.024, 0.135)
      b.add(geo[i % 2], pick(stone), x, -20.47, z, r, r * 0.44, r * 1.4, rand(0, 6), stoneMat)
    }
    for (let i = 0; i < 850; i++) {
      const z = rand(4270, 4490),
        x = rimAt(z) - rand(0.58, 8),
        y = ridge(x, z)
      const r = rand(0.32, 1.56)
      if (onSteps(x, z, climbs).dist < r * 1.6 + 1.5 || Math.hypot(x - 387.84, z - 4373) < 6.4) continue
      b.add(
        geo[2 + (i % 2)],
        pick(stone),
        x,
        y - 0.18,
        z,
        r,
        r * 0.71,
        r * 1.38,
        [0.13, rand(-0.66, 0.66), 0.41],
        stoneMat,
      )
      if (i % 3 === 0) thicket(b, x - 0.35, y + 0.29, z, r * 0.82)
    }
    for (let i = 0; i < 650; i++) {
      const z = rand(4415, 4452),
        x = rand(368, 409)
      if (onSteps(x, z, climbs).dist < 2.77 || Math.abs(x - 397) < 2.78) continue
      const y = ridge(x, z)
      grass(b, x, y, z, rand(0.16, 0.42), i % 4 === 0)
      if (i % 5 === 0) thicket(b, x, y + 0.04, z, rand(0.38, 0.94))
    }
    for (let i = 0; i < 520; i++) {
      const z = rand(4320, 4460),
        x = rimAt(z) + rand(-1.3, 1.04)
      const y = ridge(x, z)
      if (onSteps(x, z, climbs).dist < 3.12) continue
      for (let j = 0; j < 7; j++)
        grass(b, x + rand(-0.28, 0.28), y, z + rand(-0.43, 0.43), rand(0.105, 0.32), j % 3 === 1)
    }
    for (const f of climbs) {
      const n = Math.ceil(f.length / 0.61)
      for (const j of [-1, 1])
        for (let i = 0; i < n; i++) {
          const d = rand(1.95, 3.4) * j
          const x = f.x + (f.dx * i * f.length) / n + f.dz * d,
            z = f.z + (f.dz * i * f.length) / n - f.dx * d
          if (onSteps(x, z, climbs).dist < 1.97) continue
          const y = ridge(x, z)
          b.add(geo[2 + (i % 2)], pick(stone), x, y, z, 0.61, 0.68, 0.74, rand(0, 6), stoneMat)
          if (i % 4 === 0) thicket(b, x, y + 0.16, z, 0.49)
          grass(b, x, y + 0.19, z, 0.36, i % 2 === 0)
        }
    }
    return stoneMat
  })
}
export function stepsMaterial() {
  const plate = seeded(1617, () =>
    texture(256, (g, n) => {
      g.fillStyle = '#fffcf4'
      g.fillRect(0, 0, n, n)
      for (let j = 0; j < 58; j++) {
        g.fillStyle = '#89796a74'
        g.fillRect(0, j * 4.43, n, 1)
        for (let i = 0; i < 5; i++) {
          g.fillStyle = '#634f4554'
          g.fillRect(12 + i * 49 + (j % 2) * 18, j * 4.43, 11, 1.4)
        }
      }
      for (let i = 0; i < 6000; i++) {
        g.fillStyle = i % 2 ? '#ffffff66' : '#5b402932'
        g.fillRect(rand(0, n), rand(0, n), 2, 1.2)
      }
    }),
  )
  return new T.MeshPhongMaterial({
    map: plate,
    bumpMap: plate,
    bumpScale: 0.013,
    specular: 0x443d33,
    shininess: 27,
  })
}
export function offshore(scene) {
  const boats = [
    [162, 4402, 1.25, '#ffc752'],
    [69, 4250, 1.96, '#fa6e33'],
    [19, 4100, 2.38, '#ffb31e'],
    [242, -600, 1.26, '#ff8a2b'],
  ].map(([x, z, r, tint]) => {
    const { hull } = dinghy(scene, solid, tint)
    hull.position.set(x, site.sea, z)
    hull.scale.setScalar(r)
    return hull
  })
  return (t) =>
    boats.forEach(({ position: p, rotation: r }, i) => {
      p.y = site.sea + wave(p.x, p.z, t) - 0.036
      r.set(0.024 * s(t * 1.16 + i), 0.42 + 0.18 * s(t * 0.124 + i), 0.06 * s(t * 0.92 + 2 * i))
    })
}
