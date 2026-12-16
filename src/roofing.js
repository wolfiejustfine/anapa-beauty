import { roofTiles } from './surfaces.js'
import { T, V, col, pi, s } from './kit.js'

// Each slope is a trapezoid ordered eave-left, eave-right, ridge-left,
// ridge-right. Both ridge points coincide at the end of a hip roof.
// Clip parallel courses at the hips instead of fanning them out from the peak.
export function tiledSlopes(panels, pitch = 0.26) {
  const pos = [],
    rgb = [],
    idx = []
  for (const [a, b, c, d, tones] of panels) {
    const along = b.clone().sub(a).normalize()
    const width = b.distanceTo(a)
    const offset = (p) => p.clone().sub(a).dot(along)
    const l = offset(c),
      r = offset(d)
    const normal = along.clone().cross(c.clone().sub(a)).normalize()
    const flip = normal.y < 0
    const length = c.clone().sub(a).cross(along).length()
    if (length < 0.01 || width < 0.01) continue
    const rows = Math.max(1, Math.round(length / 0.37))
    const count = Math.max(1, Math.round(width / pitch))
    const step = width / count
    const p = V(),
      left = V(),
      right = V()
    const tri = (i, j, k) => (flip ? idx.push(i, k, j) : idx.push(i, j, k))
    for (let j = 0; j < rows; j++) {
      const lo = j / rows,
        hi = (j + 1) / rows
      const first = Math.floor(Math.min(l * lo, l * hi) / step)
      const last = Math.ceil(Math.max(width + (r - width) * lo, width + (r - width) * hi) / step)
      for (let i = first; i < last; i++) {
        const seed = s(i * 463 + j * 138.1 + width) * 15243.47
        const local = seed - Math.floor(seed)
        const pigment = tones?.[Math.abs(i) % tones.length] ?? 1
        const value = (0.759 + 0.35 * local) * pigment
        const base = pos.length / 3
        // The narrow underside casts a shadow over the preceding tile.
        for (const [v, lip, shade] of [
          [lo, -0.006, 0.41],
          [lo, 0.026, 1.14],
          [hi, 0.004, 0.91],
        ]) {
          left.lerpVectors(a, c, v)
          right.lerpVectors(b, d, v)
          const start = l * v,
            span = width + (r - l - width) * v
          for (let k = 0; k <= 4; k++) {
            const t = span < 1e-6 ? 0 : Math.min(1, Math.max(0, ((i + k * 0.25) * step - start) / span))
            const roll = Math.max(0, s((pi * (start + span * t)) / step) ** 2)
            p.lerpVectors(left, right, t)
            pos.push(p.x, p.y + lip + 0.052 * roll, p.z)
            const f = value * shade * (0.72 + 0.405 * roll)
            rgb.push(f, f * (0.945 + 0.085 * local), f * (0.92 + 0.135 * local))
          }
        }
        for (let band = 0; band < 2; band++)
          for (let k = 0; k < 4; k++) {
            const n = base + band * 5 + k
            tri(n, n + 1, n + 5)
            tri(n + 1, n + 6, n + 5)
          }
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return geo
}
const firedClay = new T.MeshPhongMaterial({ vertexColors: true, shininess: 21, specular: 0x26170d })
export function tiles(b, panels, color, pitch) {
  const close = tiledSlopes(panels, pitch)
  const pos = [],
    uv = []
  for (const [a, b, c, d] of panels) {
    const x = b.clone().sub(a).normalize()
    const n = x.clone().cross(c.clone().sub(a)).normalize()
    const y = n.clone().cross(x)
    const points = c === d ? [a, b, c] : [a, b, c, c, b, d]
    if (n.y < 0) points.reverse()
    for (const p of points) {
      const offset = p.clone().sub(a)
      pos.push(p.x, p.y + 0.043, p.z)
      uv.push(offset.dot(x) / (12 * pitch), offset.dot(y) / (8 * 0.37))
    }
  }
  const far = new T.BufferGeometry()
  far.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  far.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  far.computeVertexNormals()
  close.userData.roof = far
  b.add(close, color, 0, 0, 0, 1, 1, 1, 0, firedClay)
}
// The same roof silhouette and caps remain when the tile relief falls
// below a few pixels. Hysteresis prevents flicker near a boundary.
export function roofDetail(scene) {
  const roofs = []
  for (const mesh of scene.children) {
    const far = mesh.geometry?.userData.roof
    if (!far) continue
    roofs.push({ mesh, far, close: mesh.geometry, center: mesh.boundingSphere.center })
  }
  return (view, q) => {
    const range = [16, 31, 46][q] * view.projectionMatrix.elements[5]
    for (const { mesh, far, close, center } of roofs) {
      const limit = range * (mesh.geometry === close ? 1.12 : 1)
      const detailed = view.isOrthographicCamera || center.distanceToSquared(view.position) < limit * limit
      mesh.geometry = detailed ? close : far
      mesh.material = detailed ? firedClay : roofTiles
    }
  }
}
export function ridge(b, a, c, tint) {
  const count = Math.ceil(a.distanceTo(c) / 0.387)
  for (let i = 0; i < count; i++) {
    const from = a.clone().lerp(c, i / count),
      to = a.clone().lerp(c, (i + 1.06) / count)
    from.y += 0.043
    to.y += 0.043
    const shade = col(tint).multiplyScalar(1.13 + 0.14 * s(i * 7.9))
    b.rod(shade, from.toArray(), to.toArray(), 0.118, 0.094, 10)
  }
}
