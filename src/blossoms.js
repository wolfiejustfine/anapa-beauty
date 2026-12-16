import { T, V, s, c, tau, col } from './kit.js'
import { air } from './climate.js'
import { bendPlants, windDepth } from './breeze.js'

// The mask separates the instance tint (petals) from the colour of the
// stem, pollen and leaves. Each plant uses a single instanced draw.
function plant() {
  const p = [],
    n = [],
    rgb = [],
    mask = []
  function triangle(a, b, d, color, tinted = true, light = [0.6, 1, 1.08]) {
    const normal = b.clone().sub(a).cross(d.clone().sub(a)).normalize()
    if (normal.y < 0) normal.negate()
    normal.y += 0.68
    normal.normalize()
    for (const [i, v] of [a, b, d].entries()) {
      p.push(...v.toArray())
      n.push(...normal.toArray())
      mask.push(tinted ? 1 : 0)
      rgb.push(color.r * light[i], color.g * light[i], color.b * light[i])
    }
  }
  function geometry() {
    const g = new T.BufferGeometry()
    for (const [key, data] of [
      ['position', p],
      ['normal', n],
      ['color', rgb],
      ['pigment', mask],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(data, key === 'pigment' ? 1 : 3))
    return g
  }
  return { triangle, geometry }
}
const ivory = col('#fff6ef'),
  pollen = col('#ffbf36'),
  sage = col('#7b973d')

// A tapered lavender spike, with pairs of narrow leaves below the flowers.
// Keep the shape of the whole stalk when it drops to its distance model.
function spike(fine) {
  const { triangle, geometry } = plant()
  const at = (t) => V(0.22 * t * t, t, 0.044 * s(4 * t))
  for (let i = 0; i < 2; i++) {
    const axis = i ? V(0, 0, 0.011) : V(0.011, 0, 0)
    const a = at(0).sub(axis),
      b = at(0).add(axis)
    const top = at(0.97)
    if (!fine) triangle(a, b, top, sage, false)
    if (fine) {
      const mid = at(0.6)
      const u = mid.clone().sub(axis),
        v = mid.clone().add(axis)
      triangle(a, b, u, sage, false)
      triangle(u, v, b, sage, false)
      triangle(u, v, top, sage, false)
    }
  }
  if (fine)
    for (let j = 0; j < 7; j++) {
      const a = j * 2.39
      const base = at(0.13 + 0.062 * j),
        side = V(-s(a) * 0.024, 0, c(a) * 0.024)
      const tip = base.clone().add(V(0.092 * c(a), 0.17, 0.092 * s(a)))
      const mid = base.clone().lerp(tip, 0.58)
      mid.y += 0.027
      triangle(base, mid.clone().add(side), tip, sage, false)
      triangle(base, mid.clone().sub(side), tip, sage, false)
    }
  const rings = fine ? 8 : 4
  for (let i = 0; i < rings; i++) {
    const t = i / rings
    const y = 0.53 + 0.47 * t
    const base = at(y)
    const radius = (fine ? 0.048 : 0.057) * (1 - 0.64 * t)
    const tone = col('#c6bcf4').lerp(ivory, t)
    for (let j = 0; j < (fine ? 4 : 3); j++) {
      const a = i * 2.38 + (tau * j) / (fine ? 4 : 3)
      const tip = at(y + 0.47 / rings)
      tip.y += 0.012 * s(7 * i + 2 * j)
      tip.x += radius * c(a)
      tip.z += radius * s(a)
      const side = V(-s(a), 0, c(a)).multiplyScalar(radius * 0.68)
      const m = base.clone().lerp(tip, 0.71)
      const left = m.clone().add(side),
        right = m.clone().sub(side)
      if (fine) {
        triangle(base, left, tip, tone, true, [0.39, 1.11, 1.68])
        triangle(base, tip, right, tone, true, [0.49, 1.46, 0.91])
        triangle(left, tip, right, ivory, true, [1.12, 1.45, 0.94])
      } else {
        triangle(base, left, right, tone)
        triangle(left, at(y + 0.47 / rings), right, tone)
      }
    }
  }
  return geometry()
}

// Rounded lobes on a shallow cup of petals. Golden stamens are part of
// the same mesh so the centre follows the inclination of the flower.
function rosette(fine) {
  const { triangle, geometry } = plant()
  const count = fine ? 10 : 5
  const centre = V(0, 0.31, 0)
  for (let j = 0; j < count; j++) {
    const a = j * 2.39996,
      r = 0.94 - 0.37 * (j / count) ** 2
    const u = V(c(a), 0, s(a)),
      v = V(-s(a), 0, c(a))
    const pt = (d, h, w) =>
      u
        .clone()
        .multiplyScalar(d * r)
        .addScaledVector(v, w * r)
        .add(V(0, h, 0))
    const outer = 0.18 + 0.55 * (1 - r) + 0.08 * s(j * 7.9)
    const left = pt(0.64, outer + 0.025, 0.38),
      right = pt(0.64, outer, -0.38)
    const tip = pt(1, outer + 0.11, 0)
    if (fine) {
      const mid = pt(0.65, outer + 0.14, 0)
      triangle(centre, left, mid, ivory)
      triangle(centre, mid, right, ivory)
      for (const sign of [-1, 1]) {
        const edge = pt(0.89, outer + 0.04, sign * 0.31)
        triangle(sign < 0 ? right : left, mid, edge, ivory, true, [0.79, 1.05, 1.25])
        triangle(mid, edge, tip, ivory, true, [0.94, 1.21, 1.38])
      }
    } else {
      triangle(centre, left, tip, ivory)
      triangle(centre, tip, right, ivory)
    }
    const l = pt(0.28, 0.43, 0.16),
      q = pt(0.26, 0.44, -0.16)
    triangle(l, V(0, 0.59, 0), q, pollen, false)
  }
  return geometry()
}
// Scalloped leaves radiate from a recessed, darker centre. They share the
// existing opaque foliage underneath and are culled at flower-bed distance.
function rosetteLeaves() {
  const { triangle, geometry } = plant()
  for (let i = 0; i < 24; i++) {
    const a = 2.39996 * i
    const radius = 0.98 - 0.42 * (i / 24) ** 2
    const point = (d, y, w) => V(c(a) * d - s(a) * w, y, s(a) * d + c(a) * w)
    const h = 0.1 + 0.49 * (1 - radius) + 0.085 * c(4 * i)
    const stem = point(radius * 0.29, -0.22, 0)
    const mid = point(radius * 0.76, h, 0)
    const tone = col('#aec2a1').multiplyScalar(0.94 + 0.24 * s(i))
    const tip = point(radius, h - 0.05, 0)
    for (const dir of [-1, 1]) {
      const flank = point(radius * 0.66, h + 0.11, dir * 0.244)
      const lobe = point(radius * 0.91, h + 0.06, dir * 0.18)
      const notch = point(radius * 0.95, h - 0.018, dir * 0.088)
      triangle(stem, mid, flank, tone, true, [0.36, 0.69, 1.14])
      triangle(mid, flank, lobe, tone, true, [0.68, 1.14, 1.3])
      triangle(mid, lobe, notch, tone, true, [0.81, 1.29, 1.06])
      triangle(mid, notch, tip, tone, true, [0.78, 1.1, 1.4])
    }
  }
  return geometry()
}
export const scallops = rosetteLeaves()
export const lavender = spike(true),
  farLavender = spike(false)
export const geranium = rosette(true),
  farGeranium = rosette(false)
function pigment(shader) {
  shader.uniforms.lightLevel = air.daylight
  shader.vertexShader =
    'attribute float pigment;\n' +
    shader.vertexShader.replace(
      '#include <color_vertex>',
      `#include <color_vertex>
    vColor.xyz=color.xyz*mix(vec3(1.),instanceColor,pigment);`,
    )
  shader.fragmentShader =
    'uniform float lightLevel;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      outgoingLight+=diffuseColor.rgb*lightLevel*(.2+.22*abs(normal.y));
      #include <opaque_fragment>`,
    )
}
export const heads = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
heads.onBeforeCompile = pigment
export const stalks = heads.clone()
export const spikeFlex = 0.108
stalks.onBeforeCompile = (shader) => {
  pigment(shader)
  bendPlants(shader, spikeFlex)
}
export const stalkDepth = windDepth(spikeFlex)
