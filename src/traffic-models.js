import { T, V, pi, s, c, cream, iron } from './kit.js'

const chrome = '#dfded8',
  tyre = '#242332',
  glass = '#244359',
  leather = '#965234'
export const styles = ['седан', 'универсал', 'купе', 'микроавтобус']

// Sections in body space. Preserve the existing traffic footprint, wheelbase
// and light positions so these cars share the street and collision model.
function panel(b, tint, sections) {
  const positions = [],
    indices = []
  for (const [y, w, back, front, r] of sections) {
    const start = positions.length / 3
    const corners = [
      [w, front - r],
      [w - r, front],
      [-w + r, front],
      [-w, front - r],
      [-w, back + r],
      [-w + r, back],
      [w - r, back],
      [w, back + r],
    ]
    for (const [x, z] of corners) positions.push(x, y, z)
    if (start)
      for (let k = 0; k < 8; k++) {
        const a = start + k,
          d = start + ((k + 1) % 8)
        indices.push(a - 8, a, d, d, d - 8, a - 8)
      }
  }
  const last = positions.length / 3 - 8
  for (let k = 1; k < 7; k++) indices.push(last, last + k + 1, last + k)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setIndex(indices)
  const surface = g.toNonIndexed()
  surface.computeVertexNormals()
  b.add(surface, tint, 0, 0, 0, 1, 1, 1)
}
function luggage(b, h, k) {
  for (const side of [-1, 1]) {
    b.box(chrome, side * 0.54, h + 0.051, -0.32, 0.04, 0.083, 1.66)
    b.box(iron, 0, h + 0.094, side * 0.66 - 0.32, 1.29, 0.047, 0.05)
  }
  for (let i = 0; i < 2; i++) {
    const z = -0.63 + i * 0.68
    b.box(i ? k : leather, 0, h + 0.239, z, 1.06, 0.244, 0.628)
    b.box('#dfa95c', 0, h + 0.263, z, 1.071, 0.018, 0.634)
    for (const x of [-0.354, 0.354]) b.box('#59382e', x, h + 0.24, z, 0.038, 0.257, 0.638)
    b.box(chrome, -0.538, h + 0.198, z, 0.037, 0.039, 0.14)
  }
}
function coach(b, k, kind) {
  const van = kind === 3,
    coupe = kind === 2,
    wagon = kind === 1
  const cap = van || kind === 0 ? cream : k
  const height = van ? 1.986 : coupe ? 1.285 : wagon ? 1.564 : 1.425
  const belt = van ? 1.09 : coupe ? 0.813 : 0.906
  const back = van ? -1.814 : wagon ? -1.782 : coupe ? -1.54 : -1.254
  const front = van ? 1.792 : coupe ? 1.025 : 1.112
  const rearRoof = back + (van ? 0.043 : wagon ? 0.162 : coupe ? 0.84 : 0.347)
  const noseRoof = front - (van ? 0.165 : coupe ? 0.539 : 0.45)
  const shoulder = van ? 0.817 : 0.783,
    top = van ? 0.767 : 0.683
  b.ao(0, 0, 2.77, 5.51, 0.039)
  panel(b, k, [
    [0.267, 0.731, -1.69, 1.695, 0.19],
    [0.405, 0.842, -1.826, 1.837, 0.115],
    [belt - 0.088, 0.856, -1.838, 1.856, 0.134],
    [belt, 0.81, van ? -1.83 : -1.756, van ? 1.812 : 1.713, 0.146],
  ])
  panel(b, glass, [
    [belt - 0.012, shoulder, back, front, 0.12],
    [height - 0.072, top, rearRoof, noseRoof, 0.108],
  ])
  panel(b, cap, [
    [height - 0.097, top + 0.036, rearRoof - 0.047, noseRoof + 0.043, 0.106],
    [height - 0.029, top + 0.013, rearRoof - 0.032, noseRoof + 0.018, 0.136],
    [height, top - 0.058, rearRoof + 0.044, noseRoof - 0.056, 0.128],
  ])
  for (const j of [-1, 1]) {
    const stripe = van ? cream : chrome
    b.box(stripe, j * 0.852, belt - 0.126, 0, 0.026, van ? 0.092 : 0.032, 3.407)
    b.box(chrome, j * 0.845, 0.349, 0, 0.025, 0.048, 2.04)
    b.rod(
      stripe,
      [j * shoulder, belt, back + 0.118],
      [j * top, height - 0.06, rearRoof + 0.103],
      van ? 0.069 : 0.054,
    )
    b.rod(stripe, [j * shoulder, belt, front - 0.118], [j * top, height - 0.06, noseRoof - 0.103], 0.046)
    b.rod(chrome, [j * shoulder, belt, back + 0.105], [j * shoulder, belt, front - 0.112], 0.023)
    for (const z of van ? [-0.935, -0.096, 0.759] : wagon ? [-1.065, -0.123] : [coupe ? -0.52 : -0.117]) {
      b.rod(van ? cream : iron, [j * shoulder, belt, z], [j * top, height - 0.067, z], van ? 0.046 : 0.039)
    }
    for (const z of van ? [-0.76, 0.94] : coupe ? [-0.329] : [-0.81, 0.129]) {
      b.box(chrome, j * 0.86, belt - 0.202, z, 0.032, 0.04, 0.163)
      b.box('#413e44', j * 0.856, belt - 0.22, z, 0.021, 0.012, 0.136)
    }
    const slope = (noseRoof - front) / (height - 0.072 - belt)
    const zGlass = (y) => front + slope * (y - belt) + 0.024
    const bottom = belt + 0.035
    const tip = bottom + 0.12
    b.rod(iron, [j * 0.39, bottom, zGlass(bottom)], [j * 0.21, tip, zGlass(tip)], 0.012)
    b.rod(
      iron,
      [j * 0.11, tip - 0.02, zGlass(tip - 0.02)],
      [j * 0.58, tip + 0.052, zGlass(tip + 0.052)],
      0.013,
    )
    const mirror = front - 0.281
    b.rod(chrome, [j * 0.762, belt, mirror], [j * 0.868, belt + 0.109, mirror], 0.018)
    b.ball(k, j * 0.858, belt + 0.13, mirror, 0.075, 0.05, 0.077)
    b.box(chrome, 0, 0.359, j * 1.854, 1.566, 0.113, 0.113)
    b.box(tyre, 0, 0.351, j * 1.909, 1.481, 0.024, 0.014)
    b.box('#fff2cd', 0, 0.47, j * 1.853, 0.498, 0.128, 0.045)
    for (let i = 0; i < 6; i++) b.box(iron, (i - 2.5) * 0.064, 0.47, j * 1.878, 0.03, 0.067, 0.007)
    if (van || kind === 0) {
      b.cyl(chrome, 0.564 * j, 0.634, 1.85, 0.151, 0.041, 0.151, 16, [pi / 2, 0, 0])
      b.cyl('#fff7cf', 0.564 * j, 0.634, 1.875, 0.12, 0.034, 0.12, 16, [pi / 2, 0, 0])
    } else {
      b.box(chrome, 0.564 * j, 0.634, 1.852, 0.36, 0.176, 0.05)
      b.box('#ffeac1', 0.564 * j, 0.634, 1.882, 0.308, 0.124, 0.021)
    }
    b.box('#ffab39', 0.564 * j, 0.479, 1.846, 0.19, 0.055, 0.042)
    b.box(chrome, j * 0.585, 0.631, -1.842, 0.31, 0.204, 0.039)
    b.box('#bc1e25', j * 0.592, 0.607, -1.867, 0.274, 0.124, 0.029)
    b.box('#ffaa40', j * 0.592, 0.695, -1.867, 0.274, 0.053, 0.03)
  }
  b.box(iron, 0, 0.655, 1.868, 0.639, 0.216, 0.026)
  for (let i = 0; i < 4; i++) b.box(chrome, 0, 0.578 + 0.052 * i, 1.889, 0.644, 0.016, 0.018)
  if (van) {
    b.box(cream, 0, 1.501, 1.72, 0.045, 0.844, 0.048, [-0.198, 0, 0])
    b.box(cream, 0, 0.971, 1.835, 1.449, 0.061, 0.049)
    b.ball('#e8b044', 0, 0.865, 1.861, 0.076, 0.076, 0.025)
    for (const x of [-0.34, 0.34]) {
      b.ball(x < 0 ? '#fb7936' : '#40bcca', x, height + 0.105, -0.034, 0.302, 0.073, 1.719)
      b.ball(cream, x, height + 0.123, -0.034, 0.046, 0.066, 1.69)
      b.box(cream, x, height + 0.197, -1.319, 0.024, 0.207, 0.222, [0.31, 0, 0])
    }
    for (const z of [-0.74, 0.65]) b.box(iron, 0, height + 0.05, z, 1.395, 0.067, 0.085)
  } else if (wagon) luggage(b, height, '#edbb56')
  else if (coupe)
    for (const x of [-0.19, 0.19]) {
      b.box(cream, x, height + 0.001, (rearRoof + noseRoof) * 0.5, 0.105, 0.006, noseRoof - rearRoof - 0.132)
      b.box(cream, x, belt + 0.002, 1.383, 0.105, 0.006, 0.632)
    }
}
export function vehicle(scene, solid, tint, kind) {
  const body = solid(scene, (b) => coach(b, tint, kind))
  body.name = styles[kind]
  const axle = solid(body, (b) => {
    for (const j of [-1, 1]) {
      const disc = (color, x, r, length) => b.cyl(color, x * j, 0, 0, r, length, r, 20, [0, 0, pi / 2])
      disc(tyre, 0.78, 0.322, 0.209)
      disc(cream, 0.887, 0.234, 0.012)
      disc(iron, 0.894, 0.199, 0.012)
      disc(chrome, 0.902, 0.153, 0.015)
      for (let i = 0; i < 6; i++) {
        const a = (i * pi) / 3
        b.box(chrome, j * 0.904, 0.158 * s(a), 0.158 * c(a), 0.012, 0.035, 0.067, [-a, 0, 0])
      }
      disc('#a8957b', 0.919, 0.078, 0.034)
    }
  })
  const rear = axle.clone()
  body.add(rear)
  axle.position.set(0, 0.333, 1.183)
  rear.position.set(0, 0.333, -1.183)
  // The moving meshes use a shared vertex-colour material. Grade the glass
  // from the dark dash to the reflection of the sky at the top of each pane.
  const { position, color } = body.children.find((o) => o.material.vertexColors).geometry.attributes
  const blue = new T.Color(glass),
    sky = new T.Color('#8ac7df'),
    tintAt = new T.Color()
  let lo = Infinity,
    hi = -Infinity
  const windowVertex = (i) =>
    Math.abs(color.getX(i) - blue.r) + Math.abs(color.getY(i) - blue.g) + Math.abs(color.getZ(i) - blue.b) <
    0.00001
  for (let i = 0; i < position.count; i++)
    if (windowVertex(i)) {
      lo = Math.min(lo, position.getY(i))
      hi = Math.max(hi, position.getY(i))
    }
  for (let i = 0; i < position.count; i++)
    if (windowVertex(i)) {
      tintAt.copy(blue).lerp(sky, (0.68 * (position.getY(i) - lo)) / (hi - lo))
      color.setXYZ(i, tintAt.r, tintAt.g, tintAt.b)
    }
  const previous = V()
  let started = false
  function roll() {
    const distance = previous.distanceTo(body.position)
    if (started && distance < 4)
      axle.rotation.x = rear.rotation.x = (axle.rotation.x + distance / 0.322) % (pi * 2)
    previous.copy(body.position)
    started = true
  }
  return { body, roll, axle }
}
