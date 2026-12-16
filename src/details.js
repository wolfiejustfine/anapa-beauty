import { T, V, texture, s, c, tau } from './kit.js'
import { mapped } from './geography.js'
let state = 1932
export const noise = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
// Materials use a separate generator so adding a detail never shifts scenery.
const wood = texture(512, (g, n) => {
  g.fillStyle = '#eddfc9'
  g.fillRect(0, 0, n, n)
  for (let i = 0; i < 1800; i++) {
    let x = noise() * n,
      y = noise() * n - 50,
      L = noise() * 138
    g.strokeStyle = i % 4 ? '#55231557' : '#fff1c8b3'
    g.lineWidth = 0.6 + noise() * 4
    g.beginPath()
    g.moveTo(x, y)
    g.bezierCurveTo(x - 11 * noise(), y + L * 0.44, x + 14 * noise(), y + L * 0.5, x + noise() * 6, y + L)
    g.stroke()
  }
})
wood.repeat.set(2, 1.5)
export const barkMat = new T.MeshPhongMaterial({
  map: wood,
  bumpMap: wood,
  bumpScale: 0.061,
  specular: 0x100b06,
})
const render = texture(256, (g, n) => {
  g.fillStyle = '#fff9f0'
  g.fillRect(0, 0, n, n)
  for (let i = 0; i < 35000; i++) {
    g.fillStyle = i % 2 ? '#ffffffbb' : '#9b795129'
    g.fillRect(noise() * n, noise() * n, 1 + noise() * 1.7, 1 + noise())
  }
})
render.repeat.set(4, 2)
export const plaster = new T.MeshPhongMaterial({
  map: render,
  bumpMap: render,
  bumpScale: 0.018,
  specular: 0x080808,
})
// Tapered sprays, shaded from their base to tip. Repeated in the same space as the canopy.
function sprays() {
  const geo = new T.BufferGeometry(),
    pts = [],
    rgb = [],
    norm = []
  for (let i = 0; i < 27; i++) {
    const a = i * 2.39996,
      h = noise() * 1.68 - 0.68,
      r = Math.sqrt(1 - h * h),
      u = V(r * c(a), h, r * s(a))
    const right = V(-s(a), 0, c(a)),
      base = u.clone().multiplyScalar(0.74),
      tip = u.clone().multiplyScalar(1.055 + noise() * 0.236)
    tip.y += 0.127
    let n = u.clone()
    n.y += 0.24
    n.normalize()
    for (let j = 0; j < 3; j++) {
      const mid = base
        .clone()
        .lerp(tip, 0.57)
        .addScaledVector(right, (j - 1) * 0.142)
      const top = tip.clone().addScaledVector(right, (j - 1) * 0.261)
      top.y += 0.086 * noise()
      const f = 0.71 + 0.34 * h + 0.32 * noise()
      for (let [p, v] of [
        [base, 0.32],
        [mid.clone().addScaledVector(right, 0.115), f],
        [top, f * 1.52],
        [base, 0.32],
        [top, f * 1.52],
        [mid.clone().addScaledVector(right, -0.115), f],
      ]) {
        pts.push(...p.toArray())
        rgb.push(v * (1 + h * 0.22), v, v * 0.79)
        norm.push(...n.toArray())
      }
    }
  }
  for (const [name, data] of [
    ['position', pts],
    ['color', rgb],
    ['normal', norm],
  ])
    geo.setAttribute(name, new T.Float32BufferAttribute(data, 3))
  return geo
}
export const needles = sprays()
export function facade(b, Y, cottage, j, i) {
  for (let side of [-1, 1]) {
    b.box('#dfbd93', side * 0.518, Y, 0.161, 0.027, 1.89, 0.056)
    b.box('#fff2d6', side * 0.566, Y + 0.904, 0.196, 0.171, 0.096, 0.159)
    b.box('#e1b992', side * 0.422, Y - 1.1, 0.121, 0.133, 0.189, 0.171, [-0.29, 0, 0])
    b.box('#fff7e2', side * 0.22, Y - 0.271, 0.13, 0.408, 0.038, 0.06)
  }
  b.box('#ffebc5', 0, Y + 1.17, 0.145, 0.131, 0.17, 0.13)
  if (j === 0 || j === 3) {
    if (cottage) {
      // Narrow folding shutters clear the quoins of the small cottage.
      for (const side of [-1, 1]) {
        const x = side * (mapped ? 0.951 : 0.764)
        b.box('#87634e', x, Y, 0.072, 0.202, 1.924, 0.081)
        b.box('#dac0a0', x, Y, 0.108, 0.174, 1.862, 0.064)
        for (let k = 0; k < 15; k++)
          b.box('#fff2d6', x, Y - 0.819 + k * 0.117, 0.147, 0.162, 0.083, 0.045, [0.28, 0, 0])
        for (let k of [-0.664, 0.664]) b.box('#794d33', x, Y + k, 0.166, 0.146, 0.039, 0.037)
      }
    } else
      for (let side of [-1, 1]) {
        b.box('#3e7577', side * 0.873, Y, 0.083, 0.392, 1.85, 0.089)
        for (let k = 0; k < 11; k++)
          b.box('#619691', side * 0.873, Y - 0.779 + k * 0.155, 0.133, 0.341, 0.11, 0.041, [0.22, 0, 0])
      }
    if (cottage || i % 2 === 0) {
      b.box('#a65735', 0, Y - 0.854, 0.24, 1.04, 0.18, 0.245)
      b.box('#ce7842', 0, Y - 0.769, 0.24, 1.11, 0.05, 0.28)
      for (let h = 0; h < 15; h++) {
        const x = (h - 7) * 0.069
        b.rock(h % 2 ? '#398334' : '#638e27', x, Y - 0.72 + noise() * 0.08, 0.277, 0.121, 0.108, 0.13)
        b.rock(
          h % 3 ? '#e82d3c' : '#ffb4a1',
          x,
          Y - 0.65 + noise() * 0.14,
          0.25 + noise() * 0.113,
          0.062,
          0.059,
          0.067,
          0,
          true,
        )
      }
    }
  }
}
