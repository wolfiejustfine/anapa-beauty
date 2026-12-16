import { T, c, s, pi, tau, cream, texture } from './kit.js'
import { seeded, rand, pick } from './site.js'
import { quay } from './resort-path.js'
import { pine } from './port-park.js'
import { shrub } from './garden.js'

const canvas = '#fff6df',
  slat = '#ca894e'
export function planks() {
  const grain = seeded(1614, () =>
    texture(512, (g, n) => {
      g.fillStyle = '#ffefde'
      g.fillRect(0, 0, n, n)
      for (let i = 0; i < 680; i++) {
        const u = rand(0, n)
        g.strokeStyle = i % 4 ? '#84411928' : '#ffffffae'
        g.lineWidth = rand(0.3, 2.7)
        g.beginPath()
        g.moveTo(u, 0)
        g.bezierCurveTo(u + rand(-12, 10), 110, u + rand(-7, 7), 443, u, n)
        g.stroke()
      }
      for (let x of [115, 397])
        for (let z of [14, 498]) {
          g.fillStyle = '#8c5a35'
          g.beginPath()
          g.ellipse(x, z, 11, 1.9, 0, 0, tau)
          g.fill()
        }
    }),
  )
  return new T.MeshPhongMaterial({ map: grain, bumpMap: grain, bumpScale: 0.023, shininess: 15 })
}
// One stitched fabric gore, curved from the finial down to a scalloped edge.
function panel() {
  const v = [],
    idx = []
  for (let i = 0; i < 7; i++)
    for (let j = 0; j <= 8; j++) {
      const u = Math.min(1, i / 5),
        t = j / 8,
        a = ((t - 0.5) * tau) / 12
      const r = 0.057 + u * 1.912 - (i === 6 ? 0.026 : 0)
      v.push(
        r * s(a),
        3.12 -
          0.765 * u +
          0.09 * s(u * pi) +
          0.078 * s(t * pi) * u -
          (i === 6 ? 0.162 + 0.186 * s(t * pi) : 0),
        r * c(a),
      )
      const k = v.length / 3 - 1
      if (i && j) idx.push(k - 10, k - 1, k, k - 10, k, k - 9)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
function bed(b, u, tint, id) {
  b.local(u, 0, -0.52, 0, () => {
    b.ao(0, 0, 1.63, 3.8, 0.005)
    for (const j of [-1, 1]) {
      const x = j * 0.361
      b.rod(canvas, [x, 0.285, -1.02], [x, 0.285, 0.44], 0.036)
      b.rod(canvas, [x, 0.285, 0.44], [x, 0.79, 1.12], 0.036)
      for (const z of [-0.79, 0.24]) {
        b.rod(canvas, [x, 0.28, z], [x, 0.029, z + Math.sign(z) * 0.106], 0.032)
        b.cyl('#ad8062', x, 0.027, z + Math.sign(z) * 0.106, 0.039, 0.061)
      }
      b.rod(canvas, [x, 0.284, 0.35], [x, 0.599, 0.851], 0.025)
      b.box(canvas, 0, 0.276, j < 0 ? -0.92 : 0.38, 0.75, 0.059, 0.059)
    }
    b.box(tint, 0, 0.329, -0.279, 0.681, 0.083, 1.44)
    b.box(tint, 0, 0.581, 0.742, 0.681, 0.084, 0.848, [-0.631, 0, 0])
    b.ball(canvas, 0, 0.798, 0.925, 0.321, 0.089, 0.129, [-0.631, 0, 0])
    if (id % 3 === 0) {
      const color = pick(['#fd6c39', '#01bea7', '#f35470'])
      b.box(color, 0, 0.384, -0.52, 0.83, 0.035, 0.43)
      for (const j of [-1, 1]) {
        b.box(color, j * 0.404, 0.286, -0.52, 0.031, 0.216, 0.43)
        for (const z of [-0.67, -0.615, -0.424, -0.374]) b.box(canvas, 0, 0.405, z, 0.822, 0.012, 0.02)
      }
    }
  })
}

// Short beach boardwalk and open shade pergolas behind the colonnade.
export function beachWalk(b) {
  seeded(1618, () => {
    const timber = planks()
    b.local(1938.1, quay, -338, 0.055, () => {
      for (let i = 0; i < 226; i++) {
        const z = -i * 0.354
        b.box(pick(['#e4b782', '#d3a66f', '#e9c293']), 0, 0.001, z, 0.34, 0.086, 3.8, pi / 2, timber)
      }
      for (const j of [-1, 1]) {
        for (let i = 0; i < 6; i++) {
          const z = -6 - i * 6.28
          if (i % 2 === 0) pine(b, j * 8.6, 0, z, rand(6.7, 9.4), i === 2)
          else {
            b.cyl('#26657b', j * 5, 0.24, z, 0.77, 0.48, 0.96, 24)
            shrub(b, '#629024', j * 5, 0.51, z, 1.08, 0.75, 1.08, i)
          }
        }
        for (const z of [-49, -65]) {
          b.local(j * 15, 0, z, 0.259, () => {
            for (const a of [-1, 1]) {
              b.box(cream, 0, 2.77, a * 2.88, 17, 0.19, 0.15)
              for (let k = -2; k <= 2; k++) {
                b.cyl(cream, k * 4, 1.39, a * 2.88, 0.085, 2.82)
                b.cyl('#186878', k * 4, 0.26, a * 2.88, 0.146, 0.51)
              }
            }
            for (let i = 0; i < 36; i++)
              b.box(i % 2 ? cream : '#eab372', (i - 17.5) * 0.479, 2.93, 0, 0.365, 0.096, 6.65)
            for (let i = -5; i <= 5; i++) bed(b, i * 1.41, '#1196ad', i + 6)
          })
        }
      }
    })
  })
}
export function cabanas(b) {
  const gore = panel(),
    cloth = new T.MeshPhongMaterial({ side: T.DoubleSide, shininess: 6 })
  seeded(1615, () => {
    for (let i = 0; i < 20; i++) {
      const x = 249 + 4.49 * i,
        z = -549 - (x - 300) * 0.438
      for (let k of [-1, 1, -2]) {
        if (
          i === 12 ||
          i === 13 ||
          (k === -2 && (i < 8 || i % 4 === 0)) ||
          (k === 1 && (i === 6 || i === 15))
        )
          continue
        b.local(x, quay, z + 5.51 * k, 0.415, () => {
          b.cyl(slat, 0, 1.39, 0, 0.049, 2.84)
          b.cyl(canvas, 0, 0.036, 0, 0.39, 0.123, 0.33, 24)
          b.cyl('#ffc035', 0, 3.12, 0, 0.13, 0.076, 0.079, 12)
          b.ball(canvas, 0, 3.199, 0, 0.076)
          for (let j = 0; j < 12; j++) {
            const a = (j * tau) / 12
            b.add(gore, j % 2 ? '#ffb300' : i % 3 === 0 ? '#fff3c9' : '#ffdc42', 0, 0, 0, 1, 1, 1, a, cloth)
            const D = a + pi / 12
            b.rod(canvas, [0, 3.099, 0], [1.966 * s(D), 2.351, 1.966 * c(D)], 0.019)
            b.rod('#ca9058', [0, 2.271, 0], [1.173 * s(D), 2.712, 1.173 * c(D)], 0.016)
          }
          for (const j of [-1, 1]) bed(b, j * 0.861, i % 3 === 0 ? '#039795' : '#087bba', i + j + k)
          b.cyl(canvas, 0, 0.567, 0, 0.313, 0.045, 0.313, 24)
          b.cyl(slat, 0, 0.598, 0, 0.295, 0.02, 0.295, 24)
          if (i % 2 === 0) {
            b.cyl('#fa7044', 0.192, 0.695, -0.052, 0.065, 0.167, 0.081, 10)
            b.rod('#fffcdf', [0.197, 0.76, -0.04], [0.246, 0.92, -0.046], 0.009)
            b.cyl('#ffdb67', 0.173, 0.772, -0.125, 0.059, 0.012, 0.059, 10, [pi / 2, 0, 0])
          }
        })
      }
    }
    for (let j of [-1, 1])
      for (let i = 0; i < 19; i++) {
        const x = 246 + 4.4 * i,
          z = -517 - (x - 264) * 0.38
        shrub(b, j === 1 ? '#607c31' : '#97a635', x, quay + 0.4, z + j * 1.26, 2.7, 0.95, 1.63, i)
      }
    for (let i = 0; i < 49; i++) {
      const x = 240 + i * 2.39,
        z = -512 - (x - 260) * 0.39
      if (x > 312 && x < 330) continue
      if (i % 4 === 0) pine(b, x, quay, z, rand(4.6, 7.8))
      shrub(b, '#678d35', x, quay + 0.45, z, 1.93, rand(0.78, 1.64), 1.71, i)
    }
    for (const [x, z] of [
      [308, -563],
      [310, -563.89],
      [260, -543],
    ]) {
      b.local(x, quay, z, 0.397, () => {
        b.cyl(canvas, 0, 1.4, 0, 0.054, 2.86)
        b.hoop('#e85523', 0, 1.697, -0.095, 0.421, 0.421, 0.09)
        for (let i = 0; i < 4; i++) {
          const a = (i * pi) / 2
          b.cyl(cream, 0.421 * c(a), 1.697 + 0.421 * s(a), -0.095, 0.094, 0.142, 0.094, 12, [0, 0, a])
        }
        b.box('#117989', 0, 2.58, 0, 0.984, 0.282, 0.076)
      })
    }
  })
}
