import { T, V, tau, s, c, texture } from './kit.js'
import { level, rail, cliff } from './site.js'
import { air } from './climate.js'
import { time } from './kit.js'
let state = 441
const rnd = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
// Folded blades and petals have different normals and brightness on either side of the crease.
function fan(n, kind, distant = false) {
  const p = [],
    t = [],
    norm = []
  function tri(a, b, c, light) {
    const u = b.clone().sub(a).cross(c.clone().sub(a)).normalize()
    if (u.y < 0) u.negate()
    u.y += kind === 'leaf' ? 0.43 : 0.74
    u.normalize()
    for (const [v, k] of [
      [a, light * 0.55],
      [b, light],
      [c, light * 1.14],
    ]) {
      p.push(...v.toArray())
      t.push(k, k, k * (kind === 'grass' ? 0.78 : 1))
      norm.push(...u.toArray())
    }
  }
  for (let i = 0; i < n; i++) {
    const a = 2.399963 * i,
      r = rnd(),
      x = c(a),
      z = s(a),
      side = V(-z, 0, x)
    let base, mid, tip, w, l
    if (kind === 'grass') {
      const h = 0.29 + 0.75 * rnd()
      base = V(x * r * 0.62, 0, z * r * 0.62)
      mid = V(x * r * 0.84, h * 0.6, z * r * 0.84)
      tip = V(x * r * 1.23 + 0.16, h, z * r * 1.23)
      w = 0.063 + rnd() * 0.041
      l = 0.62 + rnd() * 0.7
    } else if (kind === 'flower') {
      const d = 0.55 + 0.47 * r,
        y = 1.09 - d * 0.79
      base = V(0, 0.15, 0)
      mid = V(x * d * 0.66, y + 0.05, z * d * 0.66)
      tip = V(x * d, y + 0.11, z * d)
      w = 0.285
      l = 0.72 + rnd() * 0.58
    } else {
      const h = r * 1.96 - 0.96,
        d = Math.sqrt(1 - h * h),
        u = V(x * d, h, z * d)
      base = u.clone().multiplyScalar(0.82)
      mid = u.clone().multiplyScalar(1.015)
      tip = u.clone().multiplyScalar(1.055 + 0.124 * rnd())
      tip.y += 0.09
      w = 0.076 + rnd() * 0.086
      l = 0.78 + 0.39 * h + 0.43 * rnd()
    }
    if (distant) {
      if (kind === 'grass') {
        tri(
          base.clone().addScaledVector(side, -w * 1.52),
          base.clone().addScaledVector(side, w * 1.52),
          tip,
          l,
        )
      } else {
        const a = tip.clone().addScaledVector(side, 0.36)
        const b = tip.clone().addScaledVector(side, -0.36)
        tip.y += 0.21
        tri(base, a, tip, l)
        tri(base, tip, b, l * 1.12)
      }
      continue
    }
    const left = mid.clone().addScaledVector(side, w),
      right = mid.clone().addScaledVector(side, -w)
    mid.y += w * 0.69
    tri(base, left, mid, l)
    tri(base, mid, right, l * 0.86)
    if (kind === 'flower') {
      const a = tip.clone().addScaledVector(side, w * 0.64),
        b = tip.clone().addScaledVector(side, -w * 0.64)
      tip.y += w * 0.29
      tri(mid, left, a, l)
      tri(mid, a, tip, l * 1.09)
      tri(mid, tip, b, l)
      tri(mid, b, right, l * 0.92)
    } else {
      tri(mid, left, tip, l)
      tri(right, mid, tip, l * 0.92)
    }
  }
  const g = new T.BufferGeometry()
  for (const [name, data] of [
    ['position', p],
    ['normal', norm],
    ['color', t],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(data, 3))
  return g
}
export const bloom = fan(12, 'flower'),
  sprig = fan(53, 'leaf')
export const tuft = fan(17, 'grass')
// A single lavender whorl spans only a few pixels. Five petals leave room
// for the taller, staggered flower spikes without advancing the meadow seed.
const meadowSeed = state
export const whorl = fan(5, 'flower')
const distantFlower = fan(6, 'flower', true)
const distantGrass = fan(10, 'grass', true)
export function distantPlant(g) {
  if (g === bloom || g === whorl) return distantFlower
  if (g === tuft) return distantGrass
  return null
}
state = meadowSeed
export const velvet = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
export const petals = velvet.clone()
petals.onBeforeCompile = (shader) => {
  shader.uniforms.lightLevel = air.daylight
  shader.fragmentShader =
    'uniform float lightLevel;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
  // Sunlight transmitted through thin petals, including their shaded backs.
  outgoingLight+=diffuseColor.rgb*lightLevel*(.19+.23*abs(normal.y));
  #include <opaque_fragment>`,
    )
}
export const reed = velvet.clone()
reed.onBeforeCompile = (shader) => {
  shader.uniforms.seconds = time
  shader.uniforms.wind = air.gust
  shader.vertexShader =
    'uniform float seconds,wind;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
 #include <begin_vertex>
 vec2 pos=instanceMatrix[3].xz;
 transformed.x+=position.y*position.y*wind*(.11+.074*sin(dot(pos,vec2(.73,.41))-seconds*2.7));
 `,
    )
}
export function grasses(b) {
  for (let i = 0; i < 3420; i++) {
    const z = (rnd() - 0.5) * 205,
      at = cliff(z),
      span = Math.max(0, rail(z) - at - 0.37)
    const x = at + rnd() ** 1.8 * span
    const spread = 0.15 + 0.36 * rnd(),
      h = 0.17 + 0.38 * rnd() * (0.65 + 0.35 * s(z * 0.4))
    b.add(
      tuft,
      ['#bead42', '#8f9b37', '#99a433', '#c9ab4e', '#daa947'][i % 5],
      x,
      level(z) - 0.083,
      z,
      spread,
      h,
      spread,
      rnd() * tau,
      reed,
    )
    if (i % 11 === 0) {
      for (let j = 0; j < 5; j++)
        b.add(
          bloom,
          j === 1 ? '#fff5c3' : '#ffb317',
          x + rnd() * 0.42,
          level(z) + h * 0.73 - 0.09,
          z + 0.33 * rnd(),
          0.049,
          0.057,
          0.049,
          [0.35, rnd() * tau, 0.46],
          velvet,
        )
    }
  }
}
export function meadow() {
  const m = new T.MeshLambertMaterial({ color: '#899741' })
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec2 lawn;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n lawn=position.xz;')
    shader.fragmentShader =
      'varying vec2 lawn;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
 #include <color_fragment>
 float r=sin(lawn.x*.65+sin(lawn.y*.29))*cos(lawn.y*.35+lawn.x*.19);
 float q=sin(lawn.x*4.4+lawn.y*.3)*sin(lawn.y*5.2-lawn.x*2.);
 diffuseColor.rgb*=vec3(.99+.22*r,1.+.085*r,1.-.052*r)*(.94+.092*q);
 `,
      )
  }
  return m
}
