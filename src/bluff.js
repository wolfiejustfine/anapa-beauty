import { col, s, c, pi } from './kit.js'
import { clamp, cliff, level, shore, site, mix } from './site.js'
import { mapped } from './geography.js'

// A stationary field in metres: increasing the mesh density doesn't move a fault.
function hash(x, y) {
  let n = Math.imul(x, 1597334677) ^ Math.imul(y, 3812015801)
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d)
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b)
  return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1
}
function field(x, y) {
  const i = Math.floor(x),
    j = Math.floor(y)
  const u = x - i,
    v = y - j
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v)
}
const unit = (t) => clamp(t, 0, 1)
const limestone = col('#e6c6a1'),
  marl = col('#999398'),
  earth = col('#ac814d')
const turf = col('#9e9d39'),
  flint = col('#a79683')

// Each section runs from the meadow to the exact waterline, then under the swell.
// The same triangles provide the attachment points for the scree and vegetation.
export function buildBluff() {
  const pos = [],
    uv = [],
    rgb = [],
    idx = [],
    sections = []
  const steps = mapped ? 76 : 40
  const stride = steps + 2
  const start = mapped ? -200 : -470,
    end = mapped ? 2170 : 470
  const near = 470,
    count = Math.round((near - start) / 0.4)
  const scale = mapped ? 1 : 0.53
  const paint = col()
  for (let k = 0, z = start; z <= end; k++) {
    sections.push(z)
    const rim = cliff(z),
      toe = shore(z),
      top = level(z) - 0.054
    const width = rim - toe
    const beach = mapped
      ? unit((z - 58) / 44) * Math.min(width * 0.52, 7.8 + 1.24 * c(z * 0.087) + 0.65 * s(z * 0.36))
      : 0
    const flat = mapped ? unit((z - 345) / 85) * unit((width - 18) / 54) : 0
    const dip = (0.96 * s(0.164 * z) + 0.35 * s(0.377 * z) + 0.48 * field(z * 0.32, 7)) * scale
    const cap = 0.54 + 0.32 * field(z * 0.42, 15)
    for (let j = 0; j < stride; j++) {
      const t = Math.min(1, j / steps)
      const wave = s(pi * t)
      const f = t + wave * (dip / (top - site.sea) + (0.12 / steps) * hash(k, j))
      const h = (top - site.sea) * f
      const y = j > steps ? site.sea - 1.42 : top - h
      // Lean the joints across the slope. The large masses split into smaller
      // planes, while the beds between them peter out under intact rock.
      const along = z + h * (0.14 + 0.21 * s(z * 0.092)) + 0.52 * field(z * 0.31, h * 0.42)
      const bed = h + dip + 0.22 * field(z * 0.63, h * 0.4)
      const block = field(along * 0.19, bed * 0.17)
      const plate = field(along * 0.52, bed * 0.25)
      const fault = unit(1 - 3.1 * Math.abs(plate + 0.16)) ** 2
      const edge = field(along * 1.13, bed * 0.64)
      const seam = unit(0.38 + 2.9 * field(z * 0.119 + 4, bed * 0.189))
      const split = seam * unit(1 - 4.7 * Math.abs(field(z * 0.08, bed * 1.13 + 3)))
      const ledge = field(along * 0.21, bed * 1.44)
      const fracture = 0.5 + 0.5 * field(along * 0.74, bed * 0.394)
      const shelf = h * 0.94 + dip * 0.64 + 0.46 * field(z * 0.19, h * 0.27) + 0.4 * fracture
      const phase = shelf - Math.floor(shelf)
      const joint = unit(phase * 5) * unit((1 - phase) * 2.5)
      const fissure = unit(0.32 + 3.1 * field(along * 0.83, bed * 0.225))
      const detail = field(z * 1.93, h * 1.93)
      const envelope = Math.max(0, 4 * f * (1 - f)) ** 0.61 * scale
      const relief =
        4.4 * block +
        1.53 * plate +
        0.65 * edge +
        0.21 * detail +
        0.69 * fault +
        0.81 * (fissure - 0.5) +
        seam * (0.62 * ledge - 0.92 * joint) +
        0.49 * split
      const slope = mix(0.56 * f ** 2.21 + 0.44 * f ** 1.4, f, flat * 0.84)
      const x =
        j === 0
          ? rim + 0.31
          : j > steps
            ? toe - 1.4
            : j === steps
              ? toe
              : rim -
                (width - beach) * slope -
                beach * f ** 39 +
                Math.min(relief * envelope, 0.07 + width * slope * 0.76)
      const v = pos.length / 3
      pos.push(x, y, z)
      // Use distance down the slope on shallow headlands where a vertical
      // projection would stretch the mineral grain into lines.
      const sheet = y - 0.25 * x + flat * 0.81 * (x - rim)
      uv.push((z + 0.19 * x + 0.12 * h) / 4.3, (sheet - 0.25 * dip + 0.11 * edge) / 4.3)
      const stain = unit(0.26 + 0.58 * field(along * 0.13 + 17, bed * 0.24) + 0.25 * plate + 0.24 * fault)
      const grass = Math.max(unit((cap - h) * 2.8), flat * unit((0.69 - f + 0.22 * block + 0.12 * ledge) * 5))
      paint
        .copy(limestone)
        .lerp(marl, stain)
        .lerp(earth, unit((cap + 0.6 - h) * 0.82))
        .lerp(turf, grass)
      paint.lerp(flint, unit((1.65 - y + site.sea) * 0.84))
      const damp = 0.7 + 0.3 * unit((y - site.sea) / 0.69)
      const shade =
        0.94 -
        0.21 * block -
        0.13 * edge +
        0.16 * detail -
        0.34 * fault -
        0.42 * split -
        0.24 * seam * (1 - joint) -
        0.12 * fissure
      paint.multiplyScalar(damp * Math.max(0.18, shade))
      rgb.push(paint.r, paint.g, paint.b)
      if (j && k) idx.push(v - stride - 1, v - stride, v, v - stride - 1, v, v - 1)
    }
    const next = k + 1
    z = next <= count ? start + next * 0.4 : near + next - count
    if (z < near) z += 0.092 * hash(next, 11)
  }
  // Estimate cavity shadow on two scales, using the actual relief on either side.
  for (let k = 2; k < sections.length - 2; k++) {
    for (let j = 2; j < steps - 1; j++) {
      const i = 3 * (k * stride + j)
      let shade = 0
      for (const d of [3, 3 * stride, 6, 6 * stride]) {
        shade += unit((2 * pos[i] - pos[i - d] - pos[i + d]) * 0.81)
      }
      const light = 1 - 0.182 * shade
      rgb[i] *= light
      rgb[i + 1] *= light
      rgb[i + 2] *= light
    }
  }
  function section(z) {
    let a = 0,
      b = sections.length - 1
    while (b - a > 1) {
      const mid = (a + b) >> 1
      if (sections[mid] < z) a = mid
      else b = mid
    }
    return a
  }
  // Interpolate on the drawn diagonal, never across the other half of a fold.
  function at(z, t) {
    const a = section(z)
    const u = unit((z - sections[a]) / (sections[a + 1] - sections[a]))
    const row = unit(t) * steps
    const j = Math.min(steps - 1, Math.floor(row)),
      v = row - j
    const p = 3 * (a * stride + j),
      q = p + 3 * (u > v ? stride : 1),
      r = p + 3 * (stride + 1)
    const coord = (d) =>
      (1 - Math.max(u, v)) * pos[p + d] + Math.abs(u - v) * pos[q + d] + Math.min(u, v) * pos[r + d]
    return [coord(0), coord(1), coord(2)]
  }
  // Bake contact under the stones and scrub. This changes vertex colours only
  // and avoids allocating one shadow decal (or a new texture) per fragment.
  function contact(x, y, z, r) {
    const range = r * 1.48 + 0.25
    for (let k = section(z - range); k < sections.length && sections[k] < z + range; k++) {
      const dz = (sections[k] - z) / range
      for (let j = 1; j <= steps; j++) {
        const i = (k * stride + j) * 3
        const dy = (pos[i + 1] - y + r * 0.38) / range
        if (dy < -1) break
        const d = dy * dy + dz * dz + ((pos[i] - x) / range) ** 2
        if (d >= 1) continue
        const f = 1 - 0.59 * (1 - d) ** 2
        rgb[i] *= f
        rgb[i + 1] *= f
        rgb[i + 2] *= f
      }
    }
  }
  return { pos, uv, rgb, idx, sections, stride, at, contact }
}
