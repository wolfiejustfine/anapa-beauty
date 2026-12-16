import { T, c, s, pi, texture, col, surface, cream, iron } from './kit.js'
import { southHouses } from './south-data.js'
import { southStreets, houseProfile } from './south-path.js'
import { asphalt, walkway } from './surfaces.js'
import { globe } from './lights.js'

// One repeat per window bay and floor. Roof, coping and facade vertices stay
// in the original street grid, even for concave and stepped footprints.
function fenestration() {
  const map = texture(256, (g) => {
    g.fillStyle = '#fffbf6'
    g.fillRect(0, 0, 256, 256)
    g.fillStyle = '#ac9789'
    g.fillRect(0, 0, 256, 4)
    g.fillStyle = '#ddcbbc'
    g.fillRect(0, 4, 256, 9)
    g.fillRect(74, 54, 136, 157)
    g.fillStyle = '#fffef1'
    g.fillRect(61, 40, 135, 166)
    g.fillStyle = '#765f56'
    g.fillRect(67, 46, 123, 154)
    const reflection = g.createLinearGradient(64, 49, 116, 202)
    reflection.addColorStop(0, '#1b3045')
    reflection.addColorStop(0.28, '#578496')
    reflection.addColorStop(1, '#213044')
    g.fillStyle = reflection
    g.fillRect(70, 50, 117, 148)
    g.fillStyle = '#fff9de5c'
    for (const x of [72, 171]) g.fillRect(x, 53, 14, 140)
    g.fillStyle = '#fffbec'
    g.fillRect(124, 48, 7, 152)
    g.fillRect(68, 85, 121, 6)
    g.fillStyle = '#766254'
    g.fillRect(57, 208, 147, 7)
    g.fillStyle = '#fff8e4'
    g.fillRect(53, 200, 150, 9)
  })
  return new T.MeshPhongMaterial({ map, vertexColors: true, side: T.DoubleSide, shininess: 9 })
}
function stream() {
  return { p: [], uv: [], rgb: [], idx: [] }
}
function face(mesh, points, indices, color) {
  const base = mesh.p.length / 3,
    rgb = col(color)
  for (const [x, y, z, u, v] of points) {
    mesh.p.push(x, y, z)
    mesh.uv.push(u, v)
    mesh.rgb.push(rgb.r, rgb.g, rgb.b)
  }
  for (const i of indices) mesh.idx.push(base + i)
}
import { resortHomes } from './resort-data.js'
import { homeBase } from './resort-path.js'
export function southHomes(scene) {
  const walls = fenestration()
  const roof = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const cells = new Map()
  const palettes = ['#eecfa5', '#fee9c6', '#ffc988', '#f4ac83', '#e2c3ad', '#fff6db', '#efe1be', '#b2d8d1']
  for (const [id, n, points] of [...southHouses, ...resortHomes]) {
    const [x, z] = points[0],
      k = Math.floor(x / 100) + ':' + Math.floor(z / 112)
    if (!cells.has(k)) cells.set(k, [stream(), stream()])
    const [wall, cap] = cells.get(k)
    const contour = points.map(([a, b]) => new T.Vector2(a, b))
    const triangles = T.ShapeUtils.triangulateShape(contour, []).flat()
    const { levels, h: height, hip, top: rise } = houseProfile(id, n, points)
    const base = homeBase(points),
      h = base + height,
      top = base + rise,
      bottom = base - (z > 1860 ? 2.8 : 0.09)
    const paint = palettes[id % palettes.length]
    const tiles = levels > 5 ? '#b4a69e' : ['#b14b33', '#b96041', '#859390', '#b87250', '#ac4c39'][id % 5]
    const quad = [0, 1, 2, 2, 1, 3]
    for (let i = 0; i < points.length; i++) {
      const [a, b] = points[i],
        [u, v] = points[(i + 1) % points.length]
      const count = Math.max(1, Math.round(Math.hypot(u - a, v - b) / 3.43))
      face(
        wall,
        [
          [a, bottom, b, 0, 0],
          [u, bottom, v, count, 0],
          [a, h, b, 0, levels],
          [u, h, v, count, levels],
        ],
        quad,
        paint,
      )
      face(
        cap,
        [
          [a, h, b, 0, 0],
          [u, h, v, 0, 0],
          [a, h + 0.28, b, 0, 0],
          [u, h + 0.28, v, 0, 0],
        ],
        quad,
        '#ffecce',
      )
    }
    if (hip) {
      const center = contour.reduce((m, p) => m.add(p), new T.Vector2()).multiplyScalar(0.25)
      for (let i = 0; i < 4; i++) {
        const [a, b] = points[i],
          [u, v] = points[(i + 1) % 4]
        face(
          cap,
          [
            [a, h + 0.28, b, 0, 0],
            [u, h + 0.28, v, 0, 0],
            [center.x, top, center.y, 0, 0],
          ],
          [0, 1, 2],
          tiles,
        )
      }
    } else
      face(
        cap,
        points.map(([a, b]) => [a, h + 0.28, b, 0, 0]),
        triangles,
        tiles,
      )
  }
  for (const pair of cells.values())
    for (const [i, m] of pair.entries()) {
      const obj = surface(scene, m.p, m.idx, i ? roof : walls, m.uv, m.rgb)
      obj.castShadow = true
    }
}

export function streets(b) {
  // Paint all junctions with a shared asphalt plane. Keep dashes and
  // street furniture out of the junctions, including staggered T junctions.
  const junctions = southStreets.flatMap((r) => [r.p[0], r.p.at(-1)])
  for (const { width, p } of southStreets) {
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [a, d] = p[i],
        L = Math.hypot(a - x, d - z)
      const theta = Math.atan2(z - d, a - x)
      b.local(x, 0, z, theta, () => {
        b.box('#ead9bf', L / 2, -0.057, 0, L + 2.7, 0.032, width + 3.45, 0, walkway)
        b.box('#736f79', L / 2, -0.046, 0, L + 0.29, 0.052, width, 0, asphalt)
        for (let t = 3; t < L - 1; t += 5.9) {
          const X = x + t * c(theta),
            Z = z - t * s(theta)
          if (junctions.some(([u, v]) => (X - u) ** 2 + (Z - v) ** 2 < 53)) continue
          if (width >= 6.8) b.box('#ffecc7', t, -0.015, 0, 2.4, 0.007, 0.111)
          if (width === 9 && t > 9 && Math.floor(t / 5.9) % 4 === 2) {
            const side = Math.floor(t / 23.6) % 2 ? 1 : -1
            const offset = side * (width * 0.5 + 0.53)
            b.cyl(iron, t, 2.84, offset, 0.092, 5.81, 0.058)
            b.rod(iron, [t, 5.31, offset], [t, 6.21, offset - side * 1.83], 0.048)
            b.box(iron, t, 6.23, offset - side * 1.94, 0.39, 0.093, 0.88)
            b.box(cream, t, 6.16, offset - side * 1.94, 0.312, 0.058, 0.76, 0, globe)
          }
        }
      })
      b.cyl('#736f79', a, -0.046, d, width / 2, 0.052, width / 2, 16, 0, asphalt)
    }
  }
  for (const [x, z, yaw] of [
    [443.45, 63, 0],
    [431.9, 1261, 0.02],
    [429.22, 1599, 0.034],
    [419.7, 1589.56, pi / 2],
    [425, 1707, 0.041],
  ]) {
    b.local(x, 0, z, yaw, () => {
      for (let q = -4; q <= 4; q++) b.box(cream, q * 0.716, -0.013, 0, 0.392, 0.009, 3.54)
    })
  }
}
