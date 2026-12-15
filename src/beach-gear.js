import { T, pi, tau, c, s, cream } from './kit.js'
import { shade } from './explore.js'
import { quayY } from './port-path.js'

// A curved fabric panel with a scalloped valance, repeated around a pole.
const canvas = new T.MeshPhongMaterial({ side: T.DoubleSide, shininess: 5, specular: 0x15100b })
function parasolPanel() {
  const positions = [],
    indices = []
  for (let i = 0; i <= 6; i++) {
    const a = ((i - 3) * tau) / 72
    const middle = c(((i - 3) * pi) / 6)
    const profile = [
      [0.008, 2.77],
      [0.6, 2.634],
      [1.27, 2.406],
      [1.885, 2.056],
      [1.886, 1.98 - 0.097 * middle],
    ]
    for (const [j, [radius, y]] of profile.entries()) {
      const r = radius * (1 - 0.027 * middle),
        n = positions.length / 3
      positions.push(r * s(a), y - 0.043 * middle * Math.min(1, r), r * c(a))
      if (i && j) indices.push(n - 6, n - 5, n - 1, n - 1, n - 5, n)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
const wedge = parasolPanel()
export function parasol(b, color) {
  b.cyl('#eadac2', 0, 1.36, 0, 0.043, 2.78)
  b.ball('#e8ac55', 0, 2.795, 0, 0.073)
  b.ao(0, 0, 4.7, 4.4, 0.026)
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6
    b.add(wedge, i % 2 ? cream : color, 0, 0, 0, 1, 1, 1, a, canvas)
    b.rod(cream, [0, 2.15, 0], [1.26 * s(a), 2.342, 1.26 * c(a)], 0.015)
  }
}
// Keep the access mat and the surveyed pier free. The first coordinate of
// each local bed points inland toward the headrest.
export const picnics = [
  [2117.3, -545.5, -0.87, '#008e9b'],
  [2128.9, -551.25, -0.78, '#ef5636'],
  [2103.4, -532.6, -0.95, '#ed9f22'],
  [2076, -515.4, -1.03, '#1d91b5'],
  [2151.1, -571.5, -0.71, '#e76545'],
  [2171.4, -592.64, -0.71, '#188b9a'],
  [2189.45, -608.32, -0.78, '#ffb127'],
]
export function picnicSpots(b) {
  for (const [x, z, yaw, color] of picnics) {
    shade.push([x, z, yaw, true])
    b.local(x, quayY, z, yaw, () => {
      parasol(b, color)
      for (const side of [-1, 1]) {
        const u = side * 0.778
        b.box(cream, -0.17, 0.019, u, 2.066, 0.034, 0.857)
        b.box(color, -0.17, 0.038, u, 1.994, 0.009, 0.809)
        for (let j = 0; j < 4; j++) b.box(cream, -0.976 + j * 0.074, 0.044, u, 0.034, 0.006, 0.804)
        b.ball(cream, 0.418, 0.095, u, 0.204, 0.085, 0.316)
        for (const j of [-1, 1]) {
          b.ball('#b16033', -1.42, 0.035, u + 0.079 * j, 0.141, 0.029, 0.063)
          b.ball(color, -1.45, 0.067, u + 0.079 * j, 0.044, 0.035, 0.064)
        }
      }
      b.box('#22859c', 0.67, 0.186, 0, 0.51, 0.34, 0.395)
      b.box(cream, 0.67, 0.372, 0, 0.54, 0.088, 0.412)
      b.hoop('#c57a30', -0.62, 0.22, 0, 0.157, 0.173, 0.018)
      for (let i = 0; i < 7; i++)
        b.cyl(
          i % 2 ? '#e4ac60' : '#b97635',
          -0.62,
          0.048 + 0.04 * i,
          0,
          0.139 + i * 0.008,
          0.047,
          0.147 + i * 0.008,
          14,
        )
      b.cyl(cream, -0.621, 0.32, 0.053, 0.041, 0.19, 0.042)
      b.cyl('#3495a9', -0.62, 0.422, 0.053, 0.036, 0.025)
    })
  }
}
