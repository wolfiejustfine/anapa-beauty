import { T, s, c, pi, tau, cream, gloss, Batch, texture } from './kit.js'
import { carLights } from './lights.js'
import { air } from './climate.js'

const paint = '#f48819',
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
function shell(b, color, x, y, z, w, h, d, material = gloss, radius = 0.21) {
  const shape = new T.Shape()
  const r = Math.min(radius, w / 3, d / 3),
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
  b.add(geo, color, x, y, z, 1, 1, 1, 0, material)
}
const disc = (b, tone, x, y, z, r, h = 0.022) => b.cyl(tone, x, y, z, r, h, r, 32, [pi / 2, 0, 0], gloss)
// The vehicle faces local +Z. Form the wheel arches in the sill profile.
const axle = 1.2
function sidePanel(b, j, metal) {
  const shape = new T.Shape()
  shape.moveTo(-2.01, 0.31)
  for (const z of [-axle, axle]) {
    shape.lineTo(z - 0.37, 0.31)
    shape.absellipse(z, 0.31, 0.37, 0.359, pi, 0, true)
    const arch = []
    for (let i = 0; i <= 18; i++) {
      const a = (i * pi) / 18
      arch.push([j * 0.798, 0.31 + 0.36 * s(a), z + 0.372 * c(a)])
    }
    b.curve(chrome, arch, 0.009, metal, 22)
  }
  shape.lineTo(2.01, 0.31)
  shape.lineTo(2.01, 0.765)
  shape.lineTo(-2.01, 0.765)
  shape.closePath()
  const flank = new T.ExtrudeGeometry(shape, {
    depth: 0.157,
    bevelSize: 0.014,
    bevelThickness: 0.012,
    bevelSegments: 3,
    curveSegments: 12,
  })
  flank.rotateY(-pi / 2)
  b.add(flank, paint, j === 1 ? 0.79 : -0.633, 0, 0, 1, 1, 1, 0, metal)
}

function face(b, points, color, material) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3))
  g.setIndex(points.length === 3 ? [0, 1, 2] : [0, 1, 2, 2, 3, 0])
  g.computeVertexNormals()
  b.add(g, color, 0, 0, 0, 1, 1, 1, 0, material)
}
function enamel() {
  const mat = gloss.clone()
  mat.side = T.DoubleSide
  mat.shininess = 86
  mat.specular.setHex(0x484035)
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.night = air.night
    shader.fragmentShader =
      'uniform float night;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   vec3 refl=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float glancing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
   float glint=smoothstep(.04,.18,refl.y)*(1.-smoothstep(.18,.48,refl.y));
   outgoingLight+=mix(vec3(.24,.17,.08),vec3(.62,.85,1.),smoothstep(-.05,.08,refl.y))*
      (.018+.17*glint+.23*pow(glancing,3.))*mix(vec3(1.),.25+diffuseColor.rgb,.79)*(1.-.94*night);
   #include <opaque_fragment>`,
      )
  }
  return mat
}
function sedan(b, brake, glass, metal) {
  // Tucked chassis, stepped bonnet and boot, continuous belt and a raised drip rail.
  shell(b, dash, 0, 0.285, 0, 1.18, 0.413, 3.95)
  shell(b, paint, 0, 0.703, 0, 1.527, 0.083, 3.99, metal, 0.095)
  shell(b, paint, 0, 0.767, 1.368, 1.405, 0.046, 1.215, metal, 0.08)
  for (let i = -16; i <= 16; i++) b.box(dash, i * 0.026, 0.868, 0.917, 0.009, 0.007, 0.084)
  for (const x of [-0.49, 0.49]) b.rod(paint, [x, 0.865, 0.961], [x, 0.863, 1.935], 0.012, 0.006, 8, metal)
  shell(b, paint, 0, 0.777, -1.61, 1.429, 0.043, 0.735, metal, 0.08)
  shell(b, ivory, 0, 1.418, -0.216, 1.215, 0.003, 1.065, metal, 0.127)

  b.box(dash, 0, 0.817, -0.136, 1.42, 0.041, 1.76)
  b.box(saddle, 0, 0.945, -0.893, 1.33, 0.202, 0.143, [0.2, 0, 0])
  b.box('#512a1e', 0, 0.91, -1.073, 1.32, 0.031, 0.322)
  const trim = (a, d, r = 0.013, t = chrome) => b.rod(t, a, d, r, r, 10, metal)
  for (const j of [-1, 1]) {
    sidePanel(b, j, metal)
    // Radiused coach line, door reveals, chrome handles and rocker strip.
    b.box(chrome, j * 0.809, 0.73, 0, 0.017, 0.024, 3.985, 0, metal)
    b.box('#44281e', j * 0.81, 0.711, 0, 0.015, 0.008, 3.98)
    b.box(chrome, j * 0.81, 0.316, 0, 0.022, 0.035, 1.66, 0, metal)
    for (const z of [-0.965, -0.165, 0.765]) {
      const stop = z < -0.8 ? 0.584 : 0.34
      trim([j * 0.806, 0.804, z], [j * 0.806, stop, z], 0.005, '#5e391e')
      if (z < -0.8) trim([j * 0.806, stop, z], [j * 0.806, 0.34, -0.81], 0.005, '#5e391e')
    }
    for (const z of [-0.777, 0.004]) {
      b.box('#603618', j * 0.816, 0.676, z, 0.01, 0.045, 0.155)
      b.box(chrome, j * 0.828, 0.69, z, 0.03, 0.032, 0.162, 0, metal)
    }
    const A = [j * 0.739, 0.852, 0.794],
      B = [j * 0.61, 1.38, 0.339],
      C = [j * 0.61, 1.38, -0.742],
      D = [j * 0.739, 0.852, -1.232]
    const E = [j * 0.62, 1.356, -0.557],
      F = [j * 0.731, 0.861, -0.943]
    face(b, [A, B, E, F], 0xffffff, glass)
    face(b, [D, C, E, F], ivory, metal)
    trim(A, B, 0.029, ivory)
    trim(C, D, 0.037, ivory)
    trim(B, C, 0.037, ivory)
    trim(E, F, 0.025, ivory)
    trim(A, D, 0.026, chrome)
    trim([j * 0.632, 1.387, 0.352], [j * 0.632, 1.387, -0.751], 0.014)
    for (const z of [-0.155, 0.392]) {
      const top = [j * 0.626, z > 0 ? 1.307 : 1.349, z],
        base = [j * 0.753, 0.864, z]
      trim(base, top, z > 0 ? 0.011 : 0.029, dash)
      trim([base[0] + j * 0.021, base[1], z], [top[0] + j * 0.021, top[1], z], 0.011)
    }
    trim([j * 0.73, 0.854, 0.582], [j * 0.896, 0.965, 0.57], 0.016)
    b.ball(chrome, j * 0.893, 0.99, 0.57, 0.093, 0.074, 0.038, 0, metal)
    b.ball('#89b2c4', j * 0.893, 0.99, 0.545, 0.084, 0.063, 0.016, 0, gloss)
    b.box('#60311b', j * 0.672, 0.854, 1.4, 0.009, 0.012, 1.18)
    trim([j * 0.704, 0.841, -1.244], [j * 0.722, 0.841, -1.98], 0.015)
    b.box(saddle, j * 0.36, 0.857, -0.269, 0.6, 0.111, 0.52)
    b.box(saddle, j * 0.36, 1.011, -0.405, 0.588, 0.37, 0.105, [0.16, 0, 0])
    for (let i = -3; i <= 3; i++)
      b.box('#bc6335', j * 0.36 + i * 0.068, 1.03, -0.35, 0.043, 0.28, 0.013, [0.16, 0, 0])
    // A narrow fin and a separate amber triangular indicator above each lamp.
    const fin = j * 0.757
    b.box(paint, fin, 0.817, -1.581, 0.069, 0.153, 0.855, 0, metal)
    trim([fin, 0.888, -1.165], [fin, 0.914, -2.015], 0.013)
    face(
      b,
      [
        [j * 0.55, 0.76, -2.035],
        [j * 0.785, 0.76, -2.035],
        [j * 0.785, 0.91, -2.035],
      ],
      chrome,
      metal,
    )
    face(
      b,
      [
        [j * 0.592, 0.772, -2.039],
        [j * 0.772, 0.772, -2.039],
        [j * 0.772, 0.885, -2.039],
      ],
      '#ff8714',
      metal,
    )
    b.box(chrome, j * 0.559, 0.645, -2.032, 0.446, 0.173, 0.077, 0, metal)
    b.box('#5d121a', j * 0.559, 0.645, -2.076, 0.416, 0.148, 0.019)
    b.box('#ffffff', j * 0.59, 0.645, -2.091, 0.331, 0.122, 0.021, 0, brake)
    b.box('#fff2d6', j * 0.39, 0.645, -2.091, 0.052, 0.122, 0.018, 0, metal)
    for (let i = 0; i < 7; i++) b.box('#931d18', j * (0.448 + i * 0.046), 0.644, -2.104, 0.006, 0.117, 0.006)
    b.box(chrome, j * 0.584, 0.699, 2.035, 0.388, 0.238, 0.084, 0, metal)
    b.box(dash, j * 0.584, 0.699, 2.081, 0.343, 0.193, 0.018)
    b.box('#fff2cb', j * 0.584, 0.699, 2.096, 0.308, 0.162, 0.024, 0, metal)
    for (let i = -6; i <= 6; i++)
      b.box('#c6d6d4', j * 0.584 + i * 0.022, 0.699, 2.111, 0.004, 0.152, 0.007, 0, metal)
    b.box(chrome, j * 0.584, 0.538, 2.036, 0.231, 0.072, 0.089, 0, metal)
    b.box('#ff8c17', j * 0.584, 0.538, 2.086, 0.199, 0.051, 0.016, 0, metal)
    b.box(chrome, 0, 0.398, j * 2.047, 1.641, 0.107, 0.116, 0, metal)
    for (const k of [-1, 1]) {
      b.box(chrome, k * 0.796, 0.398, j * 1.94, 0.062, 0.105, 0.25, 0, metal)
      b.box(chrome, k * 0.424, 0.392, j * 2.109, 0.064, 0.186, 0.06, 0, metal)
      b.box(tyre, k * 0.424, 0.392, j * 2.143, 0.047, 0.165, 0.025)
    }
  }
  for (const [z, t] of [
    [0.794, 0.339],
    [-1.232, -0.742],
  ]) {
    const points = [
      [-0.739, 0.852, z],
      [0.739, 0.852, z],
      [0.61, 1.38, t],
      [-0.61, 1.38, t],
    ]
    face(b, points, 0xffffff, glass)
    for (let i = 0; i < 4; i++) trim(points[i], points[(i + 1) % 4], 0.015)
  }
  for (const x of [-0.55, 0.09]) {
    trim([x, 0.88, 0.79], [x + 0.28, 0.904, 0.76], 0.007, dash)
    trim([x + 0.065, 0.904, 0.76], [x + 0.494, 0.93, 0.738], 0.009, dash)
  }
  b.box(chrome, 0, 0.677, 2.039, 0.822, 0.297, 0.083, 0, metal)
  b.box(tyre, 0, 0.675, 2.086, 0.793, 0.269, 0.017)
  for (let i = -4; i <= 4; i++) b.box(chrome, 0, 0.675 + i * 0.029, 2.101, 0.79, 0.011, 0.014, 0, metal)
  for (let i = -3; i <= 3; i++) b.box(chrome, i * 0.11, 0.675, 2.097, 0.007, 0.261, 0.008, 0, metal)
  b.box(chrome, 0, 0.69, 2.121, 0.097, 0.154, 0.019, 0, metal)
  b.box('#bf171e', 0, 0.69, 2.134, 0.078, 0.136, 0.01, 0, metal)
  for (let j = -1; j <= 1; j++) b.box(ivory, j * 0.022, 0.689, 2.141, 0.01, j ? 0.052 : 0.088, 0.008)
  b.box(chrome, 0, 0.508, -2.034, 1.45, 0.021, 0.027, 0, metal)
  b.box(chrome, 0, 0.739, -2.043, 0.161, 0.032, 0.038, 0, metal)
  disc(b, chrome, 0, 0.698, -2.054, 0.019)
  disc(b, dash, 0.532, 0.245, -2.022, 0.037, 0.19)
}
export function moskvich(scene, mirrorTexture) {
  const brake = new T.MeshBasicMaterial({ color: '#891219' })
  const marks = new T.MeshPhongMaterial({ emissive: 0xffc36e, emissiveIntensity: 0 })
  const pointer = new T.MeshPhongMaterial({ emissive: 0xff6317, emissiveIntensity: 0 })
  const body = part(scene, 0, 0, 0, (b) => {
    b.ao(0, 0, 3.1, 5.9, 0.065)
    b.ao(0, 0, 2.35, 4.78, 0.066)
    const glass = new T.MeshPhongMaterial({
      color: '#498299',
      specular: 0xffffff,
      shininess: 54,
      transparent: true,
      opacity: 0.27,
      depthWrite: false,
      side: T.DoubleSide,
    })
    sedan(b, brake, glass, enamel())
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
  body.name = 'Москвич-412'
  const housing = part(body, 0, 0, 0, (b) => {
    b.rod(dash, [0, 1.39, 0.34], [0, 1.337, 0.396], 0.009)
    b.box(dash, 0, 1.31, 0.382, 0.222, 0.079, 0.04)
    b.box('#8eaab7', 0, 1.31, 0.365, 0.192, 0.057, 0.009, 0, gloss)
  })
  const mirror = new T.Mesh(
    new T.PlaneGeometry(0.193, 0.057),
    new T.MeshBasicMaterial({ map: mirrorTexture }),
  )
  mirror.rotation.y = pi
  mirror.position.set(0.007, 1.31, 0.359)
  housing.add(mirror)
  const plate = new T.Mesh(
    new T.PlaneGeometry(0.45, 0.115),
    new T.MeshBasicMaterial({
      map: texture(256, (ctx, n) => {
        ctx.fillStyle = '#172328'
        ctx.fillRect(0, 0, n, n)
        ctx.scale(1, 4)
        ctx.textAlign = 'center'
        ctx.fillStyle = ivory
        ctx.font = 'bold 43px Arial'
        ctx.fillText('41-20 АНА', 128, 48)
      }),
    }),
  )
  plate.rotation.y = pi
  plate.position.set(0, 0.603, -2.066)
  body.add(plate)
  const front = plate.clone()
  front.rotation.y = 0
  front.position.set(0, 0.397, 2.117)
  body.add(front)
  const script = new T.Mesh(
    new T.PlaneGeometry(0.526, 0.089),
    new T.MeshBasicMaterial({
      transparent: true,
      map: texture(512, (ctx, n) => {
        ctx.scale(1, 5.75)
        ctx.textAlign = 'center'
        ctx.font = 'italic bold 75px Georgia'
        ctx.fillStyle = '#653217'
        ctx.fillText('Москвич 412', 256, 74)
        ctx.fillStyle = ivory
        ctx.fillText('Москвич 412', 256, 68)
      }),
    }),
  )
  script.position.set(0, 0.794, -2.05)
  script.rotation.y = pi
  body.add(script)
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
      const wheel = part(body, side * 0.703, 0.318, end * axle, (b) => {
        b.cyl(tyre, 0, 0, 0, 0.314, 0.181, 0.314, 36, [0, 0, pi / 2])
        b.hoop(cream, side * 0.091, 0, 0, 0.227, 0.227, 0.017, pi / 2, 36)
        b.cyl(chrome, side * 0.1, 0, 0, 0.176, 0.022, 0.176, 32, [0, 0, pi / 2], gloss)
        b.ball(chrome, side * 0.116, 0, 0, 0.042, 0.119, 0.119, 0, gloss)
        b.hoop(ivory, side * 0.115, 0, 0, 0.151, 0.151, 0.013, pi / 2, 36)
        b.ball('#8b2514', side * 0.157, 0, 0, 0.006, 0.029, 0.029)
        for (let i = 0; i < 8; i++)
          b.ball(tyre, side * 0.113, s((i * tau) / 8) * 0.127, c((i * tau) / 8) * 0.127, 0.009, 0.023, 0.023)
      })
      wheels.push({ wheel, end })
    }
  const wheel = part(body, 0.36, 0.874, 0.272, (b) => {
    b.hoop('#532d1c', 0, 0, 0, 0.183, 0.183, 0.012, 0, 44)
    for (const a of [-1.56, 1.56, pi]) b.rod(chrome, [0, 0, 0], [0.176 * s(a), 0.176 * c(a), 0], 0.014)
    disc(b, chrome, 0, 0, 0, 0.052, 0.046)
    disc(b, dash, 0, 0, -0.026, 0.038)
    disc(b, paint, 0, 0, -0.041, 0.019)
  })
  const needle = part(body, 0.36, 0.914, 0.387, (b) =>
    b.box('#ff6722', 0, 0.034, 0, 0.006, 0.075, 0.006, 0, pointer),
  )
  const driver = part(body, 0.36, -0.065, -0.169, (b) => {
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
    mirror.visible = car.active && !external
    housing.position.x = mirror.visible
      ? T.MathUtils.clamp((1.45 - innerWidth / innerHeight) * 0.315, 0, 0.32)
      : 0
    driver.visible = car.active && external
    brake.color.set(car.braking && car.active ? '#ff3e1a' : '#ab1511')
    for (const { wheel, end } of wheels) wheel.rotation.set(car.spin, end === 1 ? car.steer : 0, 0, 'YXZ')
    wheel.rotation.set(0.29, 0, car.steer * 2.5, 'XYZ')
    needle.rotation.z = -2.3 + Math.abs(car.speed) * 0.38
    lights()
  }
}
