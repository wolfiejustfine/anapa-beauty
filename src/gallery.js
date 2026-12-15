import { T, pi, cream, gold, iron, s, c } from './kit.js'
import { walnut, brass, glow, plaque, poster, planks, fabric, vase } from './decor.js'

const colors = ['#234862', '#ac392c', '#d2944d', '#387965', '#f2d69a', '#733946']
function books(b) {
  for (let j = 0; j < 3; j++) {
    const y = 0.812 + j * 0.487
    b.box(walnut, 0, y, 0, 3.98, 0.058, 0.564)
    for (let i = 0; i < 34; i++) {
      if (j === 0 && i > 10 && i < 23) continue
      const x = -1.85 + i * 0.112,
        h = 0.248 + 0.128 * s(i * 3 + j) ** 2
      const k = colors[(7 * i + j * 3) % 6]
      b.box(k, x, y + 0.04 + h * 0.5, 0.135, 0.102, h, 0.256)
      for (const pos of [0.22, 0.88]) b.box(gold, x, y + 0.04 + h * pos, 0.266, 0.091, 0.012, 0.008)
    }
  }
  b.local(-0.08, 0.88, 0.15, -0.065, () => {
    b.box('#6e2826', 0, 0.024, 0, 0.603, 0.051, 0.365)
    for (const side of [-1, 1]) {
      b.box(cream, 0.145 * side, 0.089, 0, 0.29, 0.093, 0.342, [0, 0, 0.184 * side])
      for (let j = 0; j < 9; j++)
        b.box('#936243', 0.145 * side, 0.139, -0.132 + j * 0.031, 0.215, 0.005, 0.009, [0, 0, 0.184 * side])
    }
  })
}
function fashions(b) {
  for (let j = 0; j < 2; j++) {
    b.box(walnut, 0, 0.847 + 0.755 * j, 0, 4, 0.059, 0.569)
    for (let i = 0; i < 5; i++) {
      const x = -1.54 + 0.77 * i,
        y = 0.886 + 0.755 * j
      const h = 0.126 + 0.077 * s(i + j) ** 2
      b.cyl(colors[(3 * i + j + 1) % 6], x, y + h * 0.45, 0.09, 0.239, h, 0.245, 28)
      b.cyl('#f7bc81', x, y + h, 0.09, 0.252, 0.038, 0.25, 28)
      const shade = ['#f5cb83', '#9d4844', '#ffedc9', '#273b46', '#cd9856'][(i + j * 3) % 5]
      b.local(x, y + h + 0.07, 0.11, 0.08, () => {
        b.cyl(shade, 0, 0, 0, 0.307, 0.043, 0.31, 28)
        b.cyl(shade, 0, 0.102, 0, 0.19, 0.207, 0.158, 28)
        b.cyl('#6a2636', 0, 0.063, 0, 0.194, 0.079, 0.186, 28)
        b.ball('#e56046', 0.072, 0.081, 0.166, 0.049)
      })
    }
  }
}
function cloth(b) {
  for (let j = 0; j < 2; j++) {
    const y = 0.844 + j * 0.76
    b.box(walnut, 0, y, 0, 4, 0.059, 0.613)
    for (let i = 0; i < 7; i++) {
      for (let k = 0; k < 2; k++) {
        if (k && i === 6) continue
        const x = -0.14 * k - 1.663 + 0.555 * i,
          y1 = y + 0.201 + k * 0.307
        b.rod(colors[(i + k + j * 2) % 6], [x, y1, -0.216], [x, y1, 0.245], 0.169, 0.169, 22)
        b.hoop('#ffdb95', x, y1, 0.248, 0.111, 0.111, 0.009)
        b.hoop(cream, x, y1, 0.248, 0.052, 0.052, 0.011)
      }
    }
  }
}
function shop(b, sign, k, display) {
  b.box(k, 0, 1.732, -0.36, 4.52, 3.464, 0.109)
  for (const i of [-1, 1]) {
    b.box(k, i * 2.08, 1.76, 0.123, 0.23, 3.56, 0.75)
    b.box(brass, i * 2.08, 1.76, 0.506, 0.031, 3.56, 0.047)
    b.box(cream, i * 2.08, 2.52, 0.118, 0.324, 0.158, 0.906)
  }
  b.box(k, 0, 0.377, 0.11, 4.24, 0.754, 0.67)
  for (let j = -1; j < 2; j++) {
    b.box(brass, j * 1.299, 0.374, 0.453, 1.185, 0.49, 0.032)
    b.box(k, j * 1.299, 0.375, 0.478, 1.137, 0.448, 0.041)
  }
  display(b)
  for (const h of [0.748, 2.404, 2.554, 3.23]) b.box(brass, 0, h, 0.411, 4.477, 0.059, 0.193)
  for (const i of [-1, 1]) b.box(k, i * 0.773, 1.585, 0.424, 0.058, 1.676, 0.073)
  b.box(k, 0, 2.89, 0.06, 4.41, 0.84, 0.698)
  plaque(b, sign, 0, 2.891, 0.432, 3.7, 0.568, k)
  const glass = new T.MeshPhongMaterial({
    transparent: true,
    opacity: 0.066,
    depthWrite: false,
    shininess: 85,
  })
  b.box('#c3efff', 0, 1.57, 0.396, 3.904, 1.63, 0.02, 0, glass)
  for (let j = -8; j <= 8; j++) {
    const tint = j % 2 === 0 ? '#ffe3b2' : k
    b.box(tint, j * 0.262, 3.375, 0.54, 0.263, 0.083, 0.948, [0.276, 0, 0])
    b.ball(tint, j * 0.262, 3.226, 0.995, 0.131, 0.112, 0.032)
  }
}
function arch(b, shade) {
  b.box(shade, 0, 1.49, -0.13, 4.65, 3.217, 0.46)
  for (const side of [-1, 1]) {
    b.box(cream, side * 1.79, 1.58, 0.22, 0.187, 3.15, 0.187)
    b.box('#bf9a63', side * 0.829, 1.43, 0.148, 0.115, 2.83, 0.166)
  }
  b.box(walnut, 0, 1.381, 0.172, 1.59, 2.75, 0.096)
  b.box('#234354', 0, 1.982, 0.236, 1.366, 1.213, 0.049)
  for (const i of [-1, 0, 1]) b.box(brass, i * 0.343, 1.972, 0.269, 0.032, 1.255, 0.033)
  for (const j of [1.764, 2.161, 2.611]) b.box(brass, 0, j, 0.274, 1.411, 0.033, 0.031)
  b.box(brass, 0, 0.744, 0.212, 1.326, 0.942, 0.084)
  b.box(walnut, 0, 0.744, 0.26, 1.263, 0.892, 0.053)
  b.ball(gold, 0.556, 1.182, 0.329, 0.074)
  for (const h of [2.77, 3.021]) b.box(cream, 0, h, 0.169, 2.12, 0.129, 0.451)
  for (const j of [-1, 1]) poster(b, j * 1.29, 1.82, 0.122, 0.548, 0.728)
}
export function gallery(b, light) {
  const floor = planks()
  const tile = fabric((g, n) => {
    g.fillStyle = '#775c46'
    g.fillRect(0, 0, n, n)
    for (let j = 0; j < 40; j++)
      for (let i = -1; i < 13; i++) {
        const x = ((i + (j % 2) * 0.5) * n) / 13,
          y = (j * n) / 40
        g.fillStyle = ['#d99263', '#c67a51', '#e4ad85', '#dda074', '#c38e67'][
          (i * i + 17 * j + i * j + 87) % 5
        ]
        g.fillRect(x + 1, y + 1, n / 13 - 2, n / 40 - 2)
        g.fillStyle = '#f8c298'
        g.fillRect(x + 1, y + 1, n / 13 - 2, 1.35)
      }
  }, 1024)
  b.box('#ffffff', 0, -0.077, 0, 7.36, 0.15, 15.46, 0, floor)
  b.box('#ffffff', 0, -0.029, 0, 3.98, 0.062, 15.46, 0, tile)
  for (const j of [-1, 1]) {
    b.box('#473627', j * 2.064, 0, 0, 0.16, 0.031, 15.46)
    b.box('#e2b672', j * 2.064, 0.018, 0, 0.034, 0.013, 15.46)
    b.box('#d69869', j * 3.64, 2.263, 0, 0.24, 4.53, 15.52)
    for (const z of [-4.84, 0, 4.84]) {
      b.local(j * 3.03, 0, z, (-j * pi) / 2, () => {
        if (j < 0 && z > 0) shop(b, 'К Н И Г И', '#16545a', books)
        else if (j > 0 && z === 0) shop(b, 'М А Н У Ф А К Т У Р А', '#873c32', cloth)
        else if (j < 0 && z < 0) shop(b, 'М О Д Ы', '#233e58', fashions)
        else arch(b, j > 0 ? '#dea16e' : '#8fa596')
      })
    }
    for (const z of [-7.34, -2.42, 2.42, 7.34]) {
      b.box('#ebc588', j * 2.867, 1.915, z, 0.915, 3.83, 0.405)
      for (const h of [0.212, 3.31, 3.686]) b.box(cream, j * 2.83, h, z, 1.04, 0.174, 0.47)
      b.box(iron, j * 2.21, 2.607, z, 0.556, 0.045, 0.086)
      b.cyl(brass, j * 2.084, 2.528, z, 0.182, 0.194, 0.073)
      b.cyl(cream, j * 2.084, 2.267, z, 0.113, 0.342, 0.17, 6, 0, glow)
      b.cyl(iron, j * 2.084, 2.048, z, 0.04, 0.113, 0.162, 6)
      for (let q = 0; q < 6; q++) {
        const m = c((q * pi) / 3),
          n = s((q * pi) / 3)
        b.rod(
          iron,
          [j * 2.084 + 0.125 * m, 2.083, z + 0.125 * n],
          [j * 2.084 + 0.173 * m, 2.439, z + 0.173 * n],
          0.012,
        )
      }
    }
  }
  b.box('#244551', 0, 4.118, 0, 7.41, 0.16, 15.6)
  for (let i = -3; i <= 3; i++) {
    const z = 2.415 * i
    b.box('#553323', 0, 3.997, z, 7.16, 0.258, 0.217)
    b.box(brass, 0, 3.876, z, 5.75, 0.036, 0.053)
    if (Math.abs(i) < 3) {
      b.cyl(iron, 0, 3.72, z, 0.026, 0.386)
      b.cyl('#40645e', 0, 3.51, z, 0.285, 0.221, 0.106, 20)
      b.ball(cream, 0, 3.397, z, 0.152, 0.162, 0.151, 0, glow)
    }
  }
  for (const i of [-1, 1])
    b.local(0, 0, i * 7.45, i > 0 ? pi : 0, () => {
      b.box('#37666a', 0, 2.071, 0, 7.2, 4.316, 0.15)
      for (const x of [-2, -1.69, 1.69, 2]) b.box(brass, x, 2.011, 0.092, 0.043, 4.02, 0.08)
      for (const x of [-1.4, 1.4]) vase(b, x, 0.852, 0.427)
      b.box(walnut, 0, 0.432, 0.294, 3.36, 0.849, 0.472)
      b.box(brass, 0, 0.84, 0.29, 3.54, 0.06, 0.584)
      poster(b, 0, 1.956, 0.186, 1.667, 1.925)
      plaque(b, i < 0 ? 'У Л И Ц А   А Н А П Ы' : 'В Ы Х О Д', 0, 3.384, 0.22, 3.179, 0.488)
    })
  for (const z of [-5, 0, 5]) light(0, 3.164, z, 0xffd69f, 8.35, 6.51)
  for (const [x, z] of [
    [-2.46, 4.84],
    [2.46, 0],
    [-2.46, -4.84],
  ])
    light(x, 2.24, z, 0xffcc89, 1.48, 3.42)
}
