import { T, V, tau, s, c } from './kit.js'
import { level, rail, cliff } from './site.js'
import { air } from './climate.js'
import { bendPlants, windDepth } from './breeze.js'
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
      base = V(x * r * 0.55, 0, z * r * 0.55)
      mid = V(x * r * 0.71, h * 0.68, z * r * 0.71)
      tip = V(x * r * 1.17 + 0.086, h * (1 - 0.18 * r), z * r * 1.17)
      w = 0.033 + rnd() * 0.03
      l = 0.64 + rnd() * 0.68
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
      tip = u.clone().multiplyScalar(1.058 + 0.1 * rnd())
      tip.y += 0.09
      w = 0.065 + rnd() * 0.077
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
    if (kind === 'grass') {
      // Wider, anchored base and narrow curled tip. The crease catches light
      // along the blade instead of across a wide triangular point.
      const foot = base.clone().addScaledVector(side, -w * 1.12)
      const other = base.clone().addScaledVector(side, w * 1.12)
      mid.y += w * 0.68
      tri(foot, left, other, l * 0.74)
      tri(other, left, right, l * 0.83)
      tri(left, mid, tip, l * 1.19)
      tri(mid, right, tip, l)
      tri(mid, right, left, l * 0.96)
      continue
    }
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
export const grassFlex = 0.34
reed.onBeforeCompile = (shader) => bendPlants(shader, grassFlex)
export const reedDepth = windDepth(grassFlex)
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
          j === 1 ? bloom : whorl,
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
// Smoothly interpolate a tile of random values at three scales. Broad
// patches of dry grass remain visible as the fine texture fades with distance.
export function meadow() {
  let seed = 3394
  const pixels = Uint8Array.from({ length: 128 * 128 }, () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed >>> 24
  })
  const grain = new T.DataTexture(pixels, 128, 128, T.RedFormat)
  grain.magFilter = T.LinearFilter
  grain.minFilter = T.LinearMipmapLinearFilter
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  grain.generateMipmaps = true
  grain.needsUpdate = true
  const m = new T.MeshLambertMaterial({ color: '#899741' })
  m.onBeforeCompile = (shader) => {
    shader.uniforms.pasture = { value: grain }
    shader.vertexShader =
      'varying vec2 lawn;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n lawn=position.xz;')
    shader.fragmentShader =
      'varying vec2 lawn; uniform sampler2D pasture;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec2 uv=mat2(.73,.68,-.68,.73)*lawn;
      float wide=texture2D(pasture,uv*.0015).r-.5;
      float patchiness=texture2D(pasture,lawn*.0069+wide*.013).r-.5;
      float blade=texture2D(pasture,uv*vec2(.31,.17)).r-.5;
      diffuseColor.rgb*=vec3(1.+.42*wide,1.+.16*wide,1.-.25*wide)*(.97+.23*patchiness+.31*blade);
      `,
      )
  }
  return m
}
