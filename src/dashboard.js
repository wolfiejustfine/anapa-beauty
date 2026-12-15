import { T, texture, pi, gloss } from './kit.js'
import { air } from './climate.js'

// Faces sit inside separate metal bezels. The speed and rev needles turn
// in front of the painted scales and the radio glass has its own backlight.
function dial(kind) {
  return texture(512, (g) => {
    g.translate(256, 256)
    const main = kind === 1
    const base = g.createLinearGradient(0, -242, 0, 238)
    base.addColorStop(0, '#49515a')
    base.addColorStop(0.4, '#1d262e')
    base.addColorStop(1, '#10151b')
    g.fillStyle = base
    g.fillRect(-256, -256, 512, 512)
    const ivory = '#ffefc7',
      red = '#ff6235'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const span = main ? 2.36 : 1.9
    const divisions = main ? 40 : 20
    for (let i = 0; i <= divisions; i++) {
      const a = (i / divisions) * span * 2 - span
      const major = i % 5 === 0
      g.fillStyle = i > divisions * 0.88 && kind !== 2 ? red : ivory
      g.save()
      g.rotate(a)
      g.fillRect(major ? -4 : -2, -224, major ? 8 : 4, major ? 30 : 14)
      g.restore()
      if (major) {
        g.font = main ? 'bold 36px Arial' : 'bold 47px Arial'
        const text = main ? i : kind === 0 ? i / 5 : ['0', '¼', '½', '¾', 'П'][i / 5]
        g.fillText(String(text), Math.sin(a) * 161, -Math.cos(a) * 161)
      }
    }
    g.fillStyle = ivory
    g.font = main ? 'bold 27px Arial' : 'bold 32px Arial'
    g.fillText(['×1000', 'км/ч', 'БЕНЗИН'][kind], 0, 81)
    if (main) {
      g.font = 'italic bold 26px Georgia'
      g.fillText('Москвич', 0, -70)
    }
    g.fillStyle = '#d5dad3'
    g.fillRect(-48, 145, 96, 3)
    g.fillStyle = '#d14c2b'
    g.fillRect(-15, 135, 30, 21)
  })
}
function walnut() {
  return texture(512, (g, n) => {
    g.fillStyle = '#733318'
    g.fillRect(0, 0, n, n)
    for (let i = 0; i < 720; i++) {
      g.strokeStyle = i % 3 ? '#ffc67726' : '#1c080b66'
      g.lineWidth = 0.6 + 1.9 * Math.sin(i * 31) ** 2
      g.beginPath()
      for (let x = 0; x <= n; x += 4) {
        const y = (i * 132.69) % n
        g.lineTo(
          x,
          y +
            5 * Math.sin(0.014 * x + 0.06 * y) +
            3 * Math.sin(0.021 * x - 0.032 * y) +
            1.2 * Math.sin(x * 0.035 + i),
        )
      }
      g.stroke()
    }
  })
}
function radioScale() {
  return texture(512, (g) => {
    g.fillStyle = '#1f2c2d'
    g.fillRect(0, 0, 512, 512)
    g.textAlign = 'center'
    g.fillStyle = '#ffedb9'
    g.font = 'bold 136px Georgia'
    g.fillText('М А Я К', 256, 132, 142)
    g.font = 'bold 114px Arial'
    for (let i = 0; i <= 40; i++) {
      const x = 36 + i * 11
      g.fillRect(x, 179, i % 10 ? 2 : 5, i % 5 ? 46 : 96)
      if (i % 10 === 0) g.fillText(String(88 + i / 2), x + 2, 411, 58)
    }
    g.fillRect(20, 442, 472, 9)
    g.fillStyle = '#ff4d17'
    g.fillRect(317, 142, 8, 326)
  })
}
export function instruments(body, part, disc) {
  const chrome = '#dbe4df',
    dark = '#161f26'
  function plate(x, y, z, w, h, map, circle = false) {
    const material = new T.MeshBasicMaterial({ map })
    const mesh = new T.Mesh(circle ? new T.CircleGeometry(w / 2, 64) : new T.PlaneGeometry(w, h), material)
    mesh.position.set(x, y, z)
    mesh.rotation.y = pi
    body.add(mesh)
    return mesh
  }
  const wood = plate(0, 0.873, 0.418, 1.425, 0.153, walnut())
  const faces = [],
    hands = []
  const pointer = new T.MeshBasicMaterial({ color: '#ff6a30' })
  for (const [i, x] of [0.562, 0.36, 0.158].entries()) {
    const r = i === 1 ? 0.108 : 0.074,
      y = 0.913
    faces.push(plate(x, y, 0.385, 2 * (r - 0.01), 0, dial(i), true))
    part(body, x, y, 0.403, (b) => {
      disc(b, dark, 0, 0, 0.005, r + 0.003, 0.029)
      disc(b, chrome, 0, 0, -0.006, r, 0.015)
      b.hoop('#ffebc5', 0, 0, -0.018, r - 0.007, r - 0.007, 0.0037, 0, 48, gloss)
      disc(b, chrome, 0, 0, -0.032, 0.011, 0.009)
      disc(b, dark, 0, 0, -0.038, 0.007, 0.006)
    })
    hands.push(
      part(body, x, y, 0.378, (b) => {
        b.rod(0xffffff, [0, -0.015, 0], [0, r * 0.795, 0], 0.0037, 0.0017, 8, pointer)
      }),
    )
  }
  const dialGlass = plate(-0.112, 0.902, 0.382, 0.207, 0.045, radioScale())
  part(body, 0, 0, 0, (b) => {
    for (const y of [0.951, 0.794]) b.box(chrome, 0, y, 0.416, 1.447, 0.006, 0.008, 0, gloss)
    b.box(chrome, -0.112, 0.889, 0.4, 0.325, 0.112, 0.03, 0, gloss)
    b.box(dark, -0.112, 0.889, 0.388, 0.312, 0.097, 0.01)
    for (const x of [0.02, -0.244]) {
      disc(b, chrome, x, 0.893, 0.38, 0.023, 0.02)
      disc(b, '#1e1e1b', x, 0.893, 0.368, 0.019, 0.016)
      disc(b, chrome, x, 0.893, 0.358, 0.013, 0.004)
      b.box('#141e22', x, 0.902, 0.354, 0.003, 0.009, 0.004)
    }
    for (let i = -2; i <= 2; i++)
      b.box('#ffedc3', -0.112 + 0.039 * i, 0.857, 0.375, 0.033, 0.014, 0.025, 0, gloss)
    for (let i = -4; i <= 4; i++) b.box(dark, -0.454, 0.879 + i * 0.012, 0.415, 0.239, 0.005, 0.006)
  })
  return {
    dialGlass,
    update(car, on) {
      const v = Math.abs(car.speed)
      const night = air.lamps.value
      wood.material.color.setScalar(0.78 - 0.63 * night)
      for (const face of faces) face.material.color.setRGB(1, 0.96 - 0.38 * night, 0.92 - 0.64 * night)
      hands[0].rotation.z = -1.9 + (car.active ? 0.76 + v * 0.262 : 0)
      hands[1].rotation.z = -2.36 + ((v * 3.6) / 40) * 4.72
      hands[2].rotation.z = 0.88
      dialGlass.material.color.setRGB(...(on ? [1.6, 0.93, 0.35] : [0.42, 0.45, 0.37]))
    },
  }
}
