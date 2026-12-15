import { T, texture, pi, cream, gold, iron, s, c } from './kit.js'

export const walnut = '#663827',
  brass = '#bf8840',
  linen = '#fff9ea',
  ink = '#153845'
export const glow = new T.MeshBasicMaterial({ color: '#fff1bb' })
export function fabric(paint, n = 512) {
  return new T.MeshPhongMaterial({ map: texture(n, paint), shininess: 6 })
}
export function planks() {
  return fabric((g, n) => {
    for (let j = 0; j < 20; j++) {
      g.fillStyle = ['#ddaf81', '#d0a47b', '#d4a579', '#e3b98e'][j % 4]
      g.fillRect(0, (j * n) / 20, n, n / 20 + 1)
      for (let i = 0; i < 97; i++) {
        g.fillStyle = i % 2 ? '#76442c14' : '#fff2ba2b'
        g.fillRect((i * 73 + j * 97) % n, (j * n) / 20 + ((i * 0.817) % (n / 20)), 10 + 51 * s(i) ** 2, 0.66)
      }
      g.fillStyle = '#6537219c'
      g.fillRect(0, (j * n) / 20, n, 1.3)
      g.fillRect((j * 321) % n, (j * n) / 20, 1.4, n / 20)
    }
  }, 1024)
}
export function plaque(b, text, x, y, z, w, h, bg = ink) {
  const map = fabric((g, n) => {
    g.fillStyle = bg
    g.fillRect(0, 0, n, n)
    g.strokeStyle = '#e3b971'
    g.scale(1, w / h)
    const H = (n * h) / w
    for (const pad of [3, 6]) g.strokeRect(pad, pad, n - 2 * pad, H - 2 * pad)
    g.font = 'bold ' + Math.min(H * 0.59, 720 / text.length) + 'px Georgia'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = '#ffecc2'
    g.fillText(text, n / 2, H * 0.54, n - 32)
  })
  b.box(brass, x, y, z, w + 0.055, h + 0.05, 0.067)
  b.box('#ffffff', x, y, z + 0.04, w, h, 0.027, 0, map)
}
export function poster(b, x, y, z, w, h) {
  const map = fabric((g, n) => {
    g.fillStyle = '#fae9c6'
    g.fillRect(0, 0, n, n)
    g.fillStyle = '#70b9bc'
    g.fillRect(24, 22, 464, 369)
    g.fillStyle = '#ffe09e'
    g.beginPath()
    g.arc(184, 161, 99, 0, 2 * pi)
    g.fill()
    for (let j = 0; j < 4; j++) {
      g.fillStyle = ['#276380', '#357e8f', '#459a99', '#134052'][j]
      g.beginPath()
      g.moveTo(24, 390)
      for (let a = 24; a <= 488; a++) g.lineTo(a, 249 + j * 34 + 8 * s(0.03 * a + j))
      g.lineTo(488, 390)
      g.fill()
    }
    for (let i = 0; i < 7; i++) {
      g.fillStyle = i % 2 ? '#243643' : '#fff5d8'
      g.fillRect(298 + i * 3, 290 - i * 28, 102 - i * 6, 28)
    }
    g.fillStyle = '#263a42'
    g.fillRect(296, 106, 108, 14)
    g.fillRect(316, 72, 68, 34)
    g.fillRect(304, 63, 92, 9)
    g.fillStyle = '#ee6643'
    g.fillRect(326, 76, 48, 30)
    g.beginPath()
    g.moveTo(25, 405)
    g.lineTo(25, 377)
    g.lineTo(322, 283)
    g.lineTo(488, 260)
    g.lineTo(488, 405)
    g.fill()
    g.fillStyle = '#143745'
    g.font = 'bold 72px Georgia'
    g.textAlign = 'center'
    g.fillText('А Н А П А', 256, 481)
  })
  b.box(walnut, x, y, z, w + 0.12, h + 0.12, 0.078)
  b.box(gold, x, y, z + 0.042, w + 0.055, h + 0.055, 0.017)
  b.box('#ffffff', x, y, z + 0.06, w, h, 0.02, 0, map)
}
export function vase(b, x, y, z) {
  b.local(x, y, z, 0, () => {
    b.cyl('#356d74', 0, 0.12, 0, 0.088, 0.24, 0.067, 20)
    b.cyl(brass, 0, 0.24, 0, 0.071, 0.016)
    for (let j = 0; j < 8; j++) {
      const a = j * 2.39,
        u = 0.117 * c(a),
        v = 0.117 * s(a),
        t = 0.39 + 0.044 * c(j)
      b.rod('#495a23', [0, 0.18, 0], [u, t, v], 0.005)
      b.ball('#4a6c38', u * 0.84, t - 0.06, v * 0.84, 0.034, 0.078, 0.018, [0.46, a, 0.47])
      for (let k = 0; k < 6; k++)
        b.ball(
          j % 3 ? '#fa6b62' : cream,
          u + 0.028 * c(k * 1.047),
          t,
          v + 0.028 * s(k * 1.047),
          0.03,
          0.026,
          0.032,
        )
      b.ball('#ffc258', u, t + 0.024, v, 0.02)
    }
  })
}
