import { T, pi, iron, gloss, s, c } from './kit.js'
import { walnut, brass, linen, glow, fabric, planks, poster, vase } from './decor.js'

export function guestRoom(b, light) {
  const oak = planks()
  const pillow = new T.BoxGeometry(1, 1, 1, 14, 7, 18)
  const pos = pillow.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const f = Math.pow(Math.max(0.01, (1 - 4 * x * x) * (1 - 4 * z * z)), 0.36)
    pos.setXYZ(
      i,
      x * (1 - 0.09 * y * y - 0.12 * z * z),
      y * (0.13 + 0.84 * f) + 0.018 * s(z * 32),
      z * (1 - 0.1 * y * y - 0.16 * x * x),
    )
  }
  pillow.computeVertexNormals()
  const weave = fabric((g, n) => {
    for (let j = 0; j < 8; j++) {
      const x = j * 64
      g.fillStyle = '#59465c'
      g.fillRect(x, 0, 64, n)
      for (const k of [3, 8, 46, 54]) {
        g.fillStyle = k === 8 ? '#d4a36a' : '#ffe6b7'
        g.fillRect(x + k, 0, k === 8 ? 19 : 2, n)
      }
      for (let i = 0; i < 16; i++) {
        g.save()
        g.translate(x + 37, 16 + i * 32)
        g.rotate(pi / 4)
        g.fillRect(-3, -3, 6, 6)
        g.restore()
      }
    }
  })
  const wall = '#f2d9be',
    ivory = '#fff4df'
  b.box('#ffffff', 0, -0.074, 0, 4.15, 0.146, 5.25, 0, oak)
  b.box(ivory, 0, 2.95, 0, 4.37, 0.14, 5.5)
  b.box(wall, 0, 1.46, 2.64, 4.28, 3, 0.18)
  for (const j of [-1, 1]) {
    b.box(wall, 2.09 * j, 1.46, 0, 0.18, 2.98, 5.42)
    b.box(walnut, 1.985 * j, 0.055, 0, 0.054, 0.11, 5.26)
    b.box(ivory, 1.94 * j, 2.826, 0, 0.134, 0.116, 5.3)
    b.box(wall, j * 1.735, 1.45, -2.57, 0.57, 2.91, 0.163)
    b.box(ivory, j * 1.395, 1.32, -2.56, 0.092, 2.62, 0.17)
    b.box(ivory, j * 0.877, 1.31, -2.54, 0.063, 2.55, 0.09)
    b.box(ivory, j * 1.148, 0.45, -2.52, 0.526, 0.91, 0.08)
  }
  b.box(wall, 0, 2.745, -2.57, 3.98, 0.37, 0.163)
  b.box(ivory, 0, 2.555, -2.56, 3.05, 0.11, 0.14)
  b.box(ivory, 0, 2.173, -2.56, 3, 0.052, 0.11)
  // Freestanding folds with vertical stripes follow the bent fabric.
  b.rod(brass, [-1.85, 2.71, -2.28], [1.85, 2.71, -2.28], 0.022)
  for (const j of [-1, 1]) {
    const curtain = new T.PlaneGeometry(0.96, 2.61, 80, 14)
    const pos = curtain.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i)
      pos.setXYZ(
        i,
        x * (1 - 0.117 * c(y * 1.31)) + j * 0.073 * c(y * 1.31),
        y,
        0.065 * c(x * 51 + y * 0.34) + 0.009 * s(y * 4),
      )
    }
    curtain.computeVertexNormals()
    b.add(curtain, '#ffffff', j * 1.37, 1.352, -2.262, 1, 1, 1, 0, weave)
    for (let i = 0; i < 9; i++)
      b.hoop(brass, j * (0.92 + i * 0.111), 2.69, -2.28, 0.046, 0.054, 0.006, [0, pi / 2, 0])
  }
  // A continuous curved balcony overlooking the simulated sea and tower.
  b.box('#dcba9e', 0, -0.101, -3.12, 4, 0.196, 1.26)
  for (let j = 0; j < 24; j++) {
    const point = (i) => {
      const x = (i / 12 - 1) * 2
      return [x, -4.06 + x * x * 0.105]
    }
    const [x, z] = point(j),
      [u, v] = point(j + 1)
    b.box('#b77860', (x + u) / 2, 0.4, (z + v) / 2, 0.195, 0.82, 0.162, Math.atan2(z - v, u - x))
    b.rod('#c3bdad', [x, 1.054, z], [u, 1.054, v], 0.035, 0.035, 12, gloss)
    b.rod('#ffe1b9', [x, 0.818, z], [u, 0.818, v], 0.088)
    if (j % 3 === 0) b.cyl(iron, x, 0.91, z, 0.018, 0.32)
    b.box('#d8ac8e', (x + u) / 2, -0.067, -3.52, 0.179, 0.124, Math.max(0.25, -z - 3.52) * 2)
  }
  for (const j of [-1, 1]) {
    b.box(wall, j * 2.02, 0.4, -3.14, 0.16, 0.82, 1.16)
    b.box('#b0a097', j * 2.02, 1.053, -3.14, 0.057, 0.062, 1.18, 0, gloss)
    b.box('#dfc7ab', j * 2.08, 1.415, -2.64, 0.18, 2.97, 0.31)
    b.box('#b78f7c', j * 3.59, 1.36, -2.57, 3.02, 3.14, 0.19)
  }
  // Folded linen and the runner over the foot of the joined twin beds.
  b.ao(0.89, -0.14, 4.21, 3.29)
  b.box(walnut, 1.948, 0.67, -0.15, 0.106, 1.34, 3.24)
  b.box('#ccac7b', 0.89, 0.23, -0.15, 2.02, 0.43, 1.89)
  b.box(linen, 0.89, 0.54, -0.15, 2.061, 0.234, 1.92)
  for (const side of [-1, 1]) {
    const z = -0.15 + side * 0.479
    b.add(pillow, linen, 1.589, 0.787, z, 0.594, 0.258, 0.841, [0, 0.052 * side, 0.031])
    b.box(ivory, 1.877, 0.97, -0.15 + side * 1.211, 0.057, 0.094, 0.141)
    const end = -0.15 + side * 1.282
    b.box(walnut, 1.61, 0.3, end, 0.592, 0.58, 0.505)
    b.box('#ce9260', 1.31, 0.45, end, 0.042, 0.193, 0.48)
    b.box(brass, 1.277, 0.463, end, 0.049, 0.027, 0.169)
    b.box(walnut, 1.61, 0.61, end, 0.644, 0.058, 0.54)
    b.ball(brass, 1.976, 2.086, z, 0.057, 0.154, 0.178)
    b.ball(ivory, 1.95, 2.117, z, 0.118, 0.123, 0.155, 0, glow)
    light(1.71, 2.17, z, 0xffd69c, 1.17, 2.13)
    b.local(0.347, 0.686, z, 0.07 * side, () => {
      for (let k = 0; k < 2; k++) {
        b.box(linen, 0.047 * k, 0.039 + k * 0.072, 0, 0.34, 0.072, 0.42)
        b.rod(ivory, [-0.12, 0.1, -0.19], [-0.12, 0.1, 0.19], 0.047)
        b.box('#dbc197', 0.14, 0.15, 0, 0.018, 0.01, 0.42)
      }
    })
  }
  b.box('#ffffff', 0.082, 0.666, -0.15, 0.546, 0.029, 1.94, 0, weave)
  b.box('#ffffff', -0.186, 0.363, -0.15, 0.036, 0.639, 1.94, 0, weave)
  for (const side of [-1, 1])
    b.box('#ffffff', 0.082, 0.36, -0.15 + side * 0.975, 0.54, 0.636, 0.033, 0, weave)
  // Table, two chairs and a wall-mounted television.
  b.ao(-1.65, 0, 1.75, 3.9)
  b.box(walnut, -1.7, 0.74, 0, 0.57, 0.067, 1.06)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      b.box(walnut, -1.7 + i * 0.22, 0.36, j * 0.46, 0.055, 0.72, 0.055)
      for (const k of [-1, 1])
        b.box(
          walnut,
          -1.67 + i * 0.19,
          k < 0 ? 0.46 : 0.229,
          j * (0.89 - 0.18 * k),
          0.044,
          k < 0 ? 0.925 : 0.46,
          0.045,
        )
    }
  for (const j of [-1, 1]) {
    b.box('#675475', -1.67, 0.456, 0.89 * j, 0.474, 0.083, 0.46)
    for (const h of [0.65, 0.79, 0.927]) b.box(walnut, -1.67, h, j * 1.075, 0.445, 0.07, 0.036)
  }
  b.box(iron, -1.93, 1.883, 0, 0.106, 0.64, 1.086)
  b.box('#293848', -1.867, 1.883, 0, 0.024, 0.591, 1.039, 0, gloss)
  b.cyl(linen, -1.61, 0.793, 0.172, 0.121, 0.043, 0.178, 32)
  for (let i = 0; i < 13; i++)
    b.ball(
      ['#c54431', '#d2ab37', '#98ad31'][i % 3],
      -1.61 + 0.106 * s(i * 2.4),
      0.84 + 0.03 * c(i),
      0.17 + 0.092 * c(i * 2.4),
      0.045,
    )
  vase(b, -1.71, 0.78, -0.252)
  b.box(ivory, 1.875, 2.51, -1.664, 0.237, 0.34, 0.891)
  b.box(iron, 1.753, 2.419, -1.664, 0.009, 0.038, 0.798)
  b.box('#7e7c89', 1.53, 0.31, 1.976, 0.86, 0.54, 0.78)
  b.box('#827e91', 1.861, 0.729, 1.976, 0.18, 0.77, 0.78)
  for (const side of [-1, 1]) b.box('#8f8b96', 1.53, 0.575, 1.976 + side * 0.356, 0.845, 0.285, 0.119)
  b.box(walnut, -0.405, 1.126, 2.517, 1.063, 2.25, 0.096)
  b.box('#ac7350', -0.405, 1.103, 2.46, 0.913, 2.153, 0.038)
  b.ball(brass, -0.071, 1.047, 2.387, 0.046)
  b.local(0.734, 1.68, 2.49, pi, () => poster(b, 0, 0, 0, 0.692, 0.788))
  light(-0.45, 2.52, 0.14, 0xffe6c6, 3.2, 5)
  light(-0.28, 2.08, -2.032, 0xc0e1ff, 3.4, 4.6)
}
