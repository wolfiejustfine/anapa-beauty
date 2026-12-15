import { T } from './kit.js'

// Bake a periodic limestone grain once. Keep the joint depth independent of
// the pigment, so red and cream pavers meet at the same level.
export function mineral(map, { seed, joint, grain, chips }) {
  const ctx = map.image.getContext('2d')
  const n = map.image.width
  const pixels = ctx.getImageData(0, 0, n, n)
  const src = pixels.data.slice()
  const height = new Uint8Array(n * n)
  const field = new Float32Array(n * n)
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let size = 16, gain = 1; size < n; size *= 2, gain *= 0.78) {
    const sample = Float32Array.from({ length: size * size }, () => random() - 0.5)
    for (let y = 0; y < n; y++) {
      const v = (y * size) / n,
        a = Math.floor(v) * size,
        b = (a + size) % sample.length,
        f = v % 1
      for (let x = 0; x < n; x++) {
        const u = (x * size) / n,
          i = Math.floor(u),
          j = (i + 1) % size,
          w = u % 1
        const top = sample[a + i] * (1 - w) + sample[a + j] * w
        const bottom = sample[b + i] * (1 - w) + sample[b + j] * w
        field[y * n + x] += gain * (top + (bottom - top) * f)
      }
    }
  }
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = y * n + x,
        l = i * 4
      const fleck = random() - 0.5
      const a = field[i],
        b = field[(i + n * 7 + 11) % field.length]
      const dx = Math.round(chips * (a + 0.28 * fleck)),
        dy = Math.round(chips * (b - 0.28 * fleck))
      const offset = 4 * (((y + dy + n) % n) * n + ((x + dx + n) % n))
      const gap = Math.min(1, Math.max(0, (joint - src[offset]) / 38))
      const relief = 0.65 * a + 0.35 * b + 0.25 * fleck
      height[i] = Math.max(0, Math.min(255, 172 - 130 * gap + relief * 65))
      const value = grain * (relief + 0.31 * fleck)
      for (let k = 0; k < 3; k++) pixels.data[l + k] = src[offset + k] + value
    }
  ctx.putImageData(pixels, 0, 0)
  map.needsUpdate = true
  const bump = new T.DataTexture(height, n, n, T.RedFormat)
  bump.wrapS = bump.wrapT = T.RepeatWrapping
  bump.generateMipmaps = true
  bump.minFilter = T.LinearMipmapLinearFilter
  bump.magFilter = T.LinearFilter
  bump.repeat.copy(map.repeat)
  bump.anisotropy = 4
  bump.flipY = true
  bump.needsUpdate = true
  return bump
}
