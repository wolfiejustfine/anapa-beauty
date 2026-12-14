import { T, s, c, pi, tau, cream, gloss, Batch, texture } from './kit.js'
import { carLights } from './lights.js'
import { air } from './climate.js'

const paint = '#ffaa16',
  chrome = '#dee6e6',
  tyre = '#29242a',
  saddle = '#a94320',
  dash = '#28343c',
  ivory = '#fff4d8'
function part(parent, x, y, z, draw) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  const b = new Batch(g)
  draw(b)
  b.finish()
  return g
}
// A tapered, rolled edge around the bodywork instead of hard box corners.
function shell(b, color, x, y, z, w, h, d) {
  const shape = new T.Shape()
  const r = Math.min(0.21, w / 3, d / 3),
    a = w / 2 - r,
    k = d / 2 - r
  shape.moveTo(-a, -d / 2)
  shape.lineTo(a, -d / 2)
  shape.quadraticCurveTo(w / 2, -d / 2, w / 2, -k)
  shape.lineTo(w / 2, k)
  shape.quadraticCurveTo(w / 2, d / 2, a, d / 2)
  shape.lineTo(-a, d / 2)
  shape.quadraticCurveTo(-w / 2, d / 2, -w / 2, k)
  shape.lineTo(-w / 2, -k)
  shape.quadraticCurveTo(-w / 2, -d / 2, -a, -d / 2)
  const geo = new T.ExtrudeGeometry(shape, {
    depth: h,
    bevelSegments: 4,
    bevelThickness: 0.053,
    bevelSize: 0.038,
    curveSegments: 5,
  }).rotateX(-pi / 2)
  b.add(geo, color, x, y, z, 1, 1, 1, 0, gloss)
}
const disc = (b, tone, x, y, z, r, h = 0.022) => b.cyl(tone, x, y, z, r, h, r, 32, [pi / 2, 0, 0], gloss)
export function roadster(scene) {
  const brake = new T.MeshBasicMaterial({ color: '#891219' })
  const marks = new T.MeshPhongMaterial({ emissive: 0xffc36e, emissiveIntensity: 0 })
  const pointer = new T.MeshPhongMaterial({ emissive: 0xff6317, emissiveIntensity: 0 })
  const body = part(scene, 0, 0, 0, (b) => {
    b.ao(0, 0, 3.1, 5.9, 0.065)
    b.ao(0, 0, 2.35, 4.78, 0.066)
    shell(b, paint, 0, 0.275, 0, 1.66, 0.419, 3.83)
    shell(b, paint, 0, 0.71, 1.24, 1.57, 0.108, 1.28)
    shell(b, paint, 0, 0.708, -1.34, 1.6, 0.088, 1.07)
    b.box(dash, 0, 0.758, -0.12, 1.49, 0.055, 1.74)
    for (const j of [-1, 1]) {
      b.box(chrome, 0, 0.36, j * 1.954, 1.47, 0.112, 0.103, 0, gloss)
      b.ball(paint, j * 0.783, 0.696, 0, 0.115, 0.149, 1.823, 0, gloss)
      b.box(chrome, j * 0.89, 0.678, 0, 0.025, 0.042, 2.89, 0, gloss)
      b.box(chrome, j * 0.894, 0.746, -0.38, 0.05, 0.04, 0.176)
      b.box(dash, j * 0.756, 0.805, -0.139, 0.061, 0.071, 1.42)
      b.rod(chrome, [j * 0.773, 0.818, 0.665], [j * 0.717, 1.44, 0.446], 0.024)
      b.rod(chrome, [j * 0.82, 0.808, 0.57], [j * 0.965, 0.926, 0.54], 0.017)
      b.ball(paint, j * 0.966, 0.945, 0.56, 0.122, 0.07, 0.058, 0, gloss)
      b.ball('#93bed3', j * 0.966, 0.942, 0.516, 0.105, 0.059, 0.02, 0, gloss)
      for (const f of [-1, 1]) {
        b.ball(paint, j * 0.698, 0.664, 1.22 * f, 0.187, 0.178, 0.625, 0, gloss)
        b.box(chrome, j * 0.546, 0.37, f * 2.016, 0.053, 0.173, 0.041)
      }
      disc(b, chrome, j * 0.576, 0.644, 1.906, 0.148, 0.066)
      b.ball(cream, j * 0.576, 0.644, 1.951, 0.117, 0.117, 0.033, 0, gloss)
      b.box(chrome, j * 0.602, 0.609, -1.947, 0.385, 0.177, 0.045)
      b.box('#ff4024', j * 0.602, 0.609, -1.982, 0.34, 0.134, 0.03, 0, brake)
      b.box('#efa322', j * 0.72, 0.609, -2, 0.052, 0.11, 0.015)
      b.box(chrome, j * 0.582, 0.24, -1.908, 0.173, 0.062, 0.141)
      b.box(saddle, j * 0.365, 0.847, -0.314, 0.613, 0.148, 0.66)
      b.box(saddle, j * 0.365, 1.009, -0.537, 0.612, 0.441, 0.149, [0.16, 0, 0])
      b.ball(saddle, j * 0.365, 1.194, -0.571, 0.299, 0.1, 0.09)
      for (let i = -3; i <= 3; i++)
        b.box('#ca6232', j * 0.365 + i * 0.068, 1.056, -0.467, 0.047, 0.298, 0.02, [0.16, 0, 0])
      b.box(cream, j * 0.176, 0.876, 1.217, 0.095, 0.012, 1.157)
      b.box(cream, j * 0.176, 0.849, -1.493, 0.095, 0.012, 0.65)
    }
    b.box(tyre, 0, 0.552, 1.968, 0.81, 0.235, 0.025)
    for (let i = -8; i <= 8; i++) b.box(chrome, i * 0.043, 0.551, 1.986, 0.013, 0.21, 0.019)
    b.box(ivory, 0, 0.514, -1.968, 0.458, 0.128, 0.018)
    b.rod(chrome, [-0.727, 1.444, 0.445], [0.727, 1.444, 0.445], 0.02)
    b.box(dash, 0, 0.878, 0.594, 1.493, 0.159, 0.289)
    b.box(saddle, 0, 0.838, 0.433, 1.44, 0.117, 0.045)
    b.box(chrome, 0, 0.898, 0.422, 1.435, 0.012, 0.012)
    for (const x of [0.157, 0.36, 0.563]) {
      let r = x === 0.36 ? 0.107 : 0.072
      disc(b, chrome, x, 0.914, 0.421, r)
      disc(b, '#172a32', x, 0.914, 0.405, r - 0.009)
      for (let i = 0; i < 13; i++) {
        const a = (i / 12) * 4.6 - 2.3
        b.box(
          ivory,
          x + r * 0.78 * s(a),
          0.914 + r * 0.78 * c(a),
          0.392,
          0.004,
          r * 0.115,
          0.006,
          [0, 0, -a],
          marks,
        )
      }
      if (x !== 0.36) b.rod('#ff7432', [x, 0.914, 0.39], [x - 0.03, 0.942, 0.39], 0.004)
    }
    b.box(dash, -0.206, 0.856, 0.404, 0.305, 0.092, 0.032)
    for (let i = -2; i <= 2; i++) b.box(chrome, -0.206, 0.854 + i * 0.014, 0.382, 0.246, 0.004, 0.009)
  })
  const plate = new T.Mesh(
    new T.PlaneGeometry(0.45, 0.115),
    new T.MeshBasicMaterial({
      map: texture(256, (ctx, n) => {
        ctx.fillStyle = ivory
        ctx.fillRect(0, 0, n, n)
        ctx.scale(1, 4)
        ctx.textAlign = 'center'
        ctx.fillStyle = dash
        ctx.font = 'bold 49px Arial'
        ctx.fillText('АНАПА', 128, 50)
      }),
    }),
  )
  plate.rotation.y = pi
  plate.position.set(0, 0.514, -1.981)
  body.add(plate)
  const windshield = new T.Mesh(
    new T.PlaneGeometry(1.48, 0.65),
    new T.MeshPhongMaterial({
      color: '#97dcea',
      specular: 0xffffff,
      shininess: 64,
      transparent: true,
      opacity: 0.085,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  windshield.position.set(0, 1.137, 0.556)
  windshield.rotation.x = -0.342
  body.add(windshield)
  const gauge = new T.Mesh(
    new T.PlaneGeometry(0.19, 0.19),
    new T.MeshBasicMaterial({
      transparent: true,
      map: texture(256, (ctx, n) => {
        ctx.translate(128, 128)
        ctx.font = 'bold 23px Arial'
        ctx.textAlign = 'center'
        ctx.fillStyle = ivory
        for (let i = 0; i < 5; i++) {
          const a = (i / 4) * 4.6 - 2.3
          ctx.fillText(String(i * 10), s(a) * 79, -c(a) * 79 + 8)
        }
        ctx.font = 'bold 19px Arial'
        ctx.fillText('км/ч', 0, 52)
      }),
    }),
  )
  gauge.rotation.y = pi
  gauge.position.set(0.36, 0.914, 0.393)
  body.add(gauge)
  const lights = carLights(body, true)
  const wheels = []
  for (const side of [-1, 1])
    for (const end of [-1, 1]) {
      const wheel = part(body, side * 0.811, 0.318, end * 1.209, (b) => {
        b.cyl(tyre, 0, 0, 0, 0.314, 0.181, 0.314, 36, [0, 0, pi / 2])
        b.hoop(cream, side * 0.091, 0, 0, 0.237, 0.237, 0.027, pi / 2, 36)
        b.cyl(chrome, side * 0.1, 0, 0, 0.176, 0.022, 0.176, 32, [0, 0, pi / 2], gloss)
        b.ball(paint, side * 0.117, 0, 0, 0.043, 0.094, 0.094)
        for (let i = 0; i < 8; i++)
          b.ball(tyre, side * 0.113, s((i * tau) / 8) * 0.127, c((i * tau) / 8) * 0.127, 0.009, 0.023, 0.023)
      })
      wheels.push({ wheel, end })
    }
  const wheel = part(body, 0.36, 0.915, 0.268, (b) => {
    b.hoop('#784122', 0, 0, 0, 0.183, 0.183, 0.016, 0, 44)
    for (const a of [-1.56, 1.56, pi]) b.rod(chrome, [0, 0, 0], [0.176 * s(a), 0.176 * c(a), 0], 0.014)
    disc(b, chrome, 0, 0, 0, 0.052, 0.046)
    disc(b, dash, 0, 0, -0.026, 0.038)
    disc(b, paint, 0, 0, -0.041, 0.019)
  })
  const needle = part(body, 0.36, 0.914, 0.387, (b) =>
    b.box('#ff6722', 0, 0.034, 0, 0.006, 0.075, 0.006, 0, pointer),
  )
  const driver = part(body, 0.36, 0, -0.169, (b) => {
    b.ball('#1178a1', 0, 1.043, 0, 0.21, 0.259, 0.157)
    b.ball('#db915b', 0, 1.31, 0.048, 0.119, 0.155, 0.132)
    b.ball('#493129', 0, 1.394, 0.021, 0.129, 0.09, 0.137)
    b.ball('#493129', 0, 1.331, -0.038, 0.121, 0.113, 0.082)
    for (const j of [-1, 1]) {
      b.ball('#12587b', j * 0.176, 1.082, 0.04, 0.08, 0.105, 0.102)
      b.rod('#d98e5a', [j * 0.196, 1.051, 0.08], [j * 0.193, 0.916, 0.223], 0.054, 0.043)
      b.rod('#d98e5a', [j * 0.193, 0.916, 0.223], [j * 0.169, 0.95, 0.435], 0.042, 0.029)
      b.ball('#df9565', j * 0.17, 0.95, 0.435, 0.047, 0.048, 0.052)
      b.ball('#202735', j * 0.053, 1.338, 0.171, 0.058, 0.039, 0.018)
    }
  })
  return (car, external) => {
    body.position.set(car.x, -0.012, car.z)
    body.rotation.y = car.yaw
    pointer.emissiveIntensity = marks.emissiveIntensity = car.active ? air.lamps.value * 0.87 : 0
    driver.visible = car.active && external
    brake.color.set(car.braking && car.active ? '#ff3e1a' : '#ab1511')
    for (const { wheel, end } of wheels) wheel.rotation.set(car.spin, end === 1 ? car.steer : 0, 0, 'YXZ')
    wheel.rotation.set(0.29, 0, car.steer * 2.5, 'XYZ')
    needle.rotation.z = -2.3 + Math.abs(car.speed) * 0.38
    lights()
  }
}
