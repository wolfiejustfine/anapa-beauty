import { T, V, s, c, tau } from './kit.js'
import { barkMat } from './details.js'

// Reuse the same taper and bark for each order of the branching structure.
// Keep the two end rings on the parent joints even as the shaft curves.
function limb(taper, bend, sides, rings) {
  const mesh = new T.CylinderGeometry(taper, 1, 1, sides, rings)
  const p = mesh.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const f = y + 0.5,
      swell = 4 * f * (1 - f)
    const width = 1 + 0.074 * s(7 * Math.atan2(x, z) + 3 * f) + 0.084 * c(f * 15)
    p.setXYZ(i, x * width + bend * swell, y, z * width + 0.31 * s(tau * f) * swell)
  }
  mesh.computeVertexNormals()
  return mesh
}
const trunk = limb(0.82, 0.44, 12, 7),
  arm = limb(0.59, -1.33, 8, 4),
  twig = limb(0.38, 1.63, 5, 3)
const vertical = V(0, 1, 0)
export function branch(b, from, to, r, turn = 0) {
  const u = V(...from),
    v = V(...to),
    mid = u.clone().lerp(v, 0.5),
    axis = v.sub(u)
  const length = axis.length()
  if (length < 0.001) return
  const rotation = new T.Quaternion()
    .setFromUnitVectors(vertical, axis.normalize())
    .multiply(new T.Quaternion().setFromAxisAngle(vertical, turn))
  const mesh = r > 0.18 ? trunk : r > 0.074 ? arm : twig
  b.add(
    mesh,
    r > 0.1 ? '#a56b47' : '#a66a3d',
    mid.x,
    mid.y,
    mid.z,
    r,
    length + 0.38 * r,
    r,
    rotation,
    barkMat,
  )
}

// Lobed pads of pine needles and pointed, ascending fans of cypress foliage.
// Vertex pigment follows the direction of growth, with ochre on the exposed tips.
function shoot(upright, detail) {
  const g = new T.IcosahedronGeometry(1, detail)
  const p = g.attributes.position,
    rgb = []
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const a = Math.atan2(x, z)
    const ripple = s(5 * a + 2 * y) * 0.105 + c(13 * x + 17 * z + 9 * y) * 0.066
    const width = (1 + ripple) * (upright ? 0.83 - 0.39 * y : 1 - 0.09 * y)
    const height = upright ? y + 0.16 * ripple : y * (y < 0 ? 0.67 : 1.04) + 0.62 * ripple
    p.setXYZ(i, x * width + (upright ? 0.21 * y : 0), height, z * width)
    const k = 0.75 + 0.32 * y + 0.55 * ripple
    rgb.push(k * (0.98 + 0.31 * y), k, k * (0.91 - 0.31 * y))
  }
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  return g
}
export const pad = shoot(false, 1),
  spray = shoot(true, 1),
  smallSpray = shoot(true, 0)

// Short sprays branch out of the solid silhouette. The light-facing normals
// belong to the bunch, avoiding flicker from subpixel, double-sided needles.
function brush() {
  const p = [],
    n = [],
    rgb = []
  for (let i = 0; i < 36; i++) {
    const a = i * 2.39996,
      h = ((i + 0.5) / 36) * 1.52 - 0.52,
      r = Math.sqrt(1 - h * h)
    const normal = V(r * c(a), h + 0.27, r * s(a)).normalize()
    const base = V(r * c(a), h, r * s(a)).multiplyScalar(0.76)
    const side = V(-s(a), 0, c(a))
    const tip = V(r * c(a), h, r * s(a)).multiplyScalar(1.13 + 0.1 * s(i * 4.75))
    tip.y += 0.19
    for (let j = -1; j < 2; j++) {
      const end = tip.clone().addScaledVector(side, 0.138 * j)
      end.y += 0.078 * c(3 * j + i)
      const light = 0.88 + 0.39 * h + 0.17 * c(i * 2.08 + j)
      for (const [point, value] of [
        [base.clone().addScaledVector(side, 0.094 * j - 0.063), 0.56],
        [base.clone().addScaledVector(side, 0.094 * j + 0.063), 0.71],
        [end, 1.43],
      ]) {
        p.push(...point.toArray())
        n.push(...normal.toArray())
        rgb.push(light * value * (1 + 0.24 * h), light * value, light * value * 0.81)
      }
    }
  }
  const geo = new T.BufferGeometry()
  for (const [key, data] of [
    ['position', p],
    ['normal', n],
    ['color', rgb],
  ])
    geo.setAttribute(key, new T.Float32BufferAttribute(data, 3))
  return geo
}
export const brushTips = brush()
