import { lamps as kerbLamps } from './wet-road.js'
import { T, V, s, c, pi, tau, cream, gold, iron, stone, gloss, standard, Batch, texture } from './kit.js'
import { mapped } from './geography.js'
import { site, level, axis, rail, garden, rest, rand, pick, clamp } from './site.js'
const bronze = '#c08751',
  wood = '#db8032'
import { globe } from './lights.js'
import { resortSeats, parkLights } from './district.js'
import { air } from './climate.js'

// Cool skylight on curved iron and a warm, narrow reflection along worn edges.
const enamel = gloss.clone()
enamel.shininess = 48
enamel.onBeforeCompile = (shader) => {
  shader.uniforms.daylight = air.daylight
  shader.fragmentShader =
    'uniform float daylight;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    vec3 eye=normalize(vViewPosition);
    float edge=pow(1.-clamp(dot(eye,normal),0.,1.),3.);
    vec3 sky=(vec4(reflect(-eye,normal),0.)*viewMatrix).xyz;
    float coast=1.-smoothstep(.0,.32,abs(sky.y+.09));
    outgoingLight+=(.15+.73*daylight)*(
      vec3(.064,.096,.142)*smoothstep(.12,1.,sky.y)
      +vec3(.39,.21,.091)*edge+vec3(.074,.042,.022)*coast);
    #include <opaque_fragment>
  `,
    )
}
const casting = new T.LatheGeometry(
  [
    [0.14, 0.605],
    [0.156, 0.64],
    [0.166, 0.651],
    [0.166, 0.68],
    [0.135, 0.723],
    [0.13, 0.77],
    [0.157, 0.801],
    [0.134, 0.825],
    [0.11, 0.847],
    [0.125, 0.913],
    [0.124, 0.935],
    [0.082, 0.992],
    [0.084, 1.049],
    [0.112, 1.067],
    [0.112, 1.086],
    [0.081, 1.105],
    [0.069, 1.17],
  ].map((p) => new T.Vector2(...p)),
  16,
)
const arm = new T.TubeGeometry(
  new T.CatmullRomCurve3(
    [
      [0.095, 3.151],
      [0.14, 3.236],
      [0.195, 3.175],
      [0.244, 3.025],
      [0.321, 2.994],
      [0.405, 3.036],
      [0.427, 3.13],
    ].map(([x, y]) => V(x, y, 0)),
  ),
  22,
  0.025,
  8,
  false,
)
const volute = new T.TubeGeometry(
  new T.CatmullRomCurve3(
    [
      [0.115, 3.045],
      [0.113, 3.088],
      [0.16, 3.092],
      [0.18, 3.046],
      [0.139, 2.987],
      [0.083, 3.011],
      [0.045, 3.093],
    ].map(([x, y]) => V(x, y, 0)),
  ),
  20,
  0.012,
  6,
  false,
)
function lantern(b, x, z, a, detail) {
  b.local(x, level(z), z, a, () => {
    b.ao(0, 0, 0.8, 0.8)
    if (detail) {
      b.cyl(iron, 0, 0.064, 0, 0.204, 0.128, 0.187, 8, pi / 8, enamel)
      b.cyl(bronze, 0, 0.147, 0, 0.181, 0.036, 0.152, 12, 0, enamel)
      for (let j = 0; j < 10; j++) {
        const a = (tau * j) / 10
        b.rod(
          iron,
          [0.133 * c(a), 0.18, 0.133 * s(a)],
          [0.117 * c(a), 0.65, 0.117 * s(a)],
          0.016,
          0.016,
          5,
          enamel,
        )
      }
      b.add(casting, iron, 0, 0, 0, 1, 1, 1, 0, enamel)
      for (const [y, r] of [
        [0.644, 0.163],
        [0.817, 0.154],
        [1.079, 0.115],
        [2.67, 0.092],
        [2.87, 0.092],
      ]) {
        b.cyl(bronze, 0, y, 0, r, 0.014, r, 16, 0, enamel)
      }
      b.ball(iron, 0, 2.785, 0, 0.094, 0.142, 0.094, 0, enamel)
      b.cyl(bronze, 0, 2.68, 0, 0.082, 0.026, 0.084, 12, 0, enamel)
    }
    b.cyl(iron, 0, 1.77, 0, 0.069, 3.54, 0.044, 12, 0, enamel)
    b.cyl(iron, 0, 0.38, 0, 0.14, 0.76, 0.117, 8)
    if (!detail) b.cyl(iron, 0, 0.85, 0, 0.123, 0.23, 0.073, 12)
    for (let y of detail ? [0.07, 2.77, 3.13, 3.4] : [0.07, 0.69, 0.78, 1, 2.77, 3.13, 3.4])
      b.cyl(
        y === 0.78 || y === 3.4 ? bronze : iron,
        0,
        y,
        0,
        y < 0.8 ? 0.16 : 0.093,
        0.057,
        undefined,
        12,
        0,
        enamel,
      )
    if (!detail) b.ball(iron, 0, 0.91, 0, 0.106, 0.135, 0.106, 0, enamel)
    if (detail) {
      for (let y of [0.19, 0.75, 1.05, 2.84, 3.42])
        b.cyl(bronze, 0, y, 0, y < 1 ? 0.144 : 0.086, 0.021, undefined, 16, 0, enamel)
      for (let j of [-1, 1]) {
        b.hoop(iron, 0.106 * j, 3.219, 0, 0.054, 0.068, 0.017, 0, 18, enamel)
        b.ball(bronze, 0.106 * j, 3.219, 0, 0.024, 0.024, 0.024, 0, enamel)
        b.rod(iron, [0.08 * j, 3.16, 0], [0.08 * j, 3.04, 0], 0.018)
      }
    }
    for (let j of [-1, 0, 1]) {
      const u = j * 0.427,
        y = j ? 3.29 : 3.54
      if (j) {
        if (detail) {
          const turn = j < 0 ? pi : 0
          b.add(arm, iron, 0, 0, 0, 1, 1, 1, turn, enamel)
          b.add(volute, iron, 0, 0, 0, 1, 1, 1, turn, enamel)
          b.ball(bronze, 0.115 * j, 3.045, 0, 0.019, 0.019, 0.019, 0, enamel)
        } else b.rod(iron, [0, 3, 0], [u, 3.13, 0], 0.025)
      }
      if (detail) {
        b.cyl(bronze, u, y - 0.22, 0, 0.074, 0.024, 0.083, 12, 0, enamel)
        b.cyl(iron, u, y - 0.152, 0, 0.118, 0.023, 0.104, 16, 0, enamel)
      }
      b.cyl(iron, u, y - 0.21, 0, 0.051, 0.123, 0.105, 12, 0, enamel)
      b.cyl(bronze, u, y - 0.159, 0, 0.115, 0.029)
      b.ball('#fff4e8', u, y, 0, 0.18, 0.19, 0.18, 0, globe)
    }
  })
}
function loop(x, y, thick, n) {
  const pts = Array.from({ length: n }, (_, i) => V(x * c((i * tau) / n), y * s((i * tau) / n), 0))
  return new T.TubeGeometry(new T.CatmullRomCurve3(pts, true, 'catmullrom'), n, thick, 5, true)
}
const oval = loop(0.096, 0.344, 0.016, 16),
  scroll = loop(0.082, 0.066, 0.013, 10)
function fences(b, sea) {
  const edge = sea ? rail : garden
  const end = mapped ? 235 : 175
  for (let z = mapped ? -185 : -end; z < (mapped ? 377 : end); z += 2) {
    let x = edge(z),
      x1 = edge(z + 2),
      y = level(z),
      dy = level(z + 2) - y,
      d = Math.hypot(x1 - x, 2),
      angle = Math.atan2(x1 - x, 2),
      near = Math.abs(z) < 48
    if (!mapped && !sea && z >= -3 && z < 3) continue
    if (
      mapped &&
      !sea &&
      (z >= 55 ||
        (z < -73 && z >= -133) ||
        Math.abs(z + 1 + 31) < 5 ||
        Math.abs(z + 1 - 50) < 4 ||
        Math.abs(z + 1 - 43) < 2 ||
        (z >= -23 && z < 31))
    )
      continue
    b.local(x, y, z, angle, () => {
      const post = sea ? iron : stone
      b.box(post, 0, 0.63, 0, sea ? 0.099 : 0.22, 1.23, sea ? 0.099 : 0.22, 0, sea ? enamel : standard)
      b.box(post, 0, 1.19, 0, sea ? 0.145 : 0.29, 0.074, sea ? 0.145 : 0.29)
      if (near)
        b.ball(post, 0, 1.306, 0, sea ? 0.074 : 0.096, sea ? 0.074 : 0.109, sea ? 0.074 : 0.096, 0, enamel)
      else b.rock(post, 0, 1.306, 0, 0.085, 0.089, 0.085)
      if (near) {
        if (sea) {
          for (const h of [0.269, 1.16, 1.23]) b.box(iron, 0, h, 0, 0.157, 0.021, 0.157, 0, enamel)
          b.cyl(bronze, 0, 1.25, 0, 0.064, 0.021, 0.064, 12, 0, enamel)
          b.box(
            '#775338',
            0,
            1.138 + dy / 2,
            d / 2,
            0.056,
            0.012,
            d + 0.016,
            [-Math.atan(dy / d), 0, 0],
            enamel,
          )
        }
        b.box(post, 0, 0.196, 0, sea ? 0.145 : 0.28, 0.136, sea ? 0.145 : 0.28)
        b.box(sea ? bronze : cream, 0, 1.133, 0, sea ? 0.122 : 0.26, 0.027, sea ? 0.122 : 0.26)
      }
      b.box(stone, 0, 0.053 + dy / 2, d / 2, 0.235, 0.164, d + 0.023, [-Math.atan(dy / d), 0, 0])
      b.box(cream, 0, 0.14 + dy / 2, d / 2, 0.252, 0.04, d + 0.016, [-Math.atan(dy / d), 0, 0])
      for (let h of [0.265, 0.965, 1.112])
        b.box(
          iron,
          0,
          h + dy / 2,
          d / 2,
          h > 1 ? 0.067 : 0.036,
          h > 1 ? 0.054 : 0.037,
          d + 0.02,
          [-Math.atan(dy / d), 0, 0],
          enamel,
        )
      for (let i = 0; i < 10; i++) {
        const h = (dy * (i + 0.5)) / 10,
          t = (d * (i + 0.5)) / 10
        if (sea && near) {
          b.add(oval, iron, 0, h + 0.615, t, 1, 1, 1, pi / 2, enamel)
          b.add(scroll, iron, 0, h + 1.04, t, 1, 1, 1, pi / 2, enamel)
          if (i < 9) {
            b.box(bronze, 0, h + 0.615, t + d / 20, 0.051, 0.056, 0.052, [pi / 4, 0, 0], enamel)
            b.box(iron, 0, h + 0.302, t + d / 20, 0.048, 0.048, 0.048, [pi / 4, 0, 0], enamel)
          }
        } else {
          b.box(iron, 0, h + 0.688, t, 0.034, 1.02, 0.034)
          if (mapped && sea && z > 49 && z < 310 && i % 2 === 0) {
            b.box(iron, 0, 0.433, t + d / 20, 0.031, 0.034, d / 10)
            b.box(iron, 0, 0.842, t + d / 20, 0.031, 0.034, d / 10)
            b.box(gold, 0, 1.034, t, 0.039, 0.045, 0.045, [pi / 4, 0, 0])
          }
          if (near) {
            b.cyl(iron, 0, h + 1.199, t, 0.041, 0.105, 0.004, 6)
            b.cyl(gold, 0, h + 1.14, t, 0.03, 0.021, 0.03, 5)
          }
        }
      }
    })
  }
}
const oak = new T.MeshPhongMaterial({
  shininess: 26,
  specular: 0x70401d,
  map: texture(512, (g, n) => {
    g.fillStyle = '#fff8ec'
    g.fillRect(0, 0, n, n)
    for (let i = 0; i < 92; i++) {
      g.beginPath()
      for (let u = 0; u <= n; u += 4) {
        const v = 6 * i + 8 * s(u * 0.018 + i * 0.1) + 2 * c(u * 0.061 + i)
        g.lineTo(u, v)
      }
      g.lineWidth = 1.6 + c(i)
      g.strokeStyle = i % 3 ? '#94360835' : '#aa4b235e'
      g.stroke()
    }
  }),
})
function bench(b, [x, z]) {
  b.local(x, level(z), z, -pi / 2, () => {
    b.ao(0, 0, 2.86, 1.19)
    for (let x of [-0.91, 0.91])
      for (let z of [0.317, -0.272]) {
        b.ao(x, z, 0.39, 0.26)
        b.cyl(iron, x, 0.041, z, 0.069, 0.075, 0.05, 10, 0, gloss)
      }
    for (let i = 0; i < 6; i++)
      b.box(
        pick([wood, '#e79347', '#cf6927']),
        0,
        0.463 + 0.018 * ((i - 2) / 3) ** 2,
        0.227 - i * 0.09,
        2.12,
        0.049,
        0.081,
        0,
        oak,
      )
    for (let i = 0; i < 5; i++) {
      b.box(
        i % 2 ? wood : '#e99241',
        0,
        0.579 + i * 0.091,
        -0.233 - i * 0.026,
        2.12,
        0.081,
        0.049,
        [-0.27, 0, 0],
        oak,
      )
      for (let x of [-0.9, 0.9]) b.ball(iron, x, 0.579 + i * 0.091, -0.204 - i * 0.026, 0.012)
    }
    for (let x of [-0.91, 0.91]) {
      b.curve(
        iron,
        [
          [x, 0.035, 0.317],
          [x, 0.158, 0.247],
          [x, 0.427, 0.194],
          [x, 0.436, -0.18],
          [x, 0.06, -0.272],
        ],
        0.035,
        gloss,
      )
      b.curve(
        iron,
        [
          [x, 0.36, -0.18],
          [x, 0.57, -0.27],
          [x, 0.94, -0.38],
          [x, 1.005, -0.366],
          [x, 1.012, -0.307],
        ],
        0.034,
        gloss,
      )
      b.curve(
        iron,
        [
          [x, 0.54, 0.19],
          [x, 0.52, 0.109],
          [x, 0.614, 0.083],
          [x, 0.65, 0.208],
          [x, 0.523, 0.254],
          [x, 0.48, 0.127],
          [x, 0.659, -0.021],
          [x, 0.69, -0.19],
          [x, 0.86, -0.334],
        ],
        0.024,
        gloss,
        28,
      )
      b.hoop(iron, x, 0.325, -0.026, 0.144, 0.084, 0.026, pi / 2)
      b.box(iron, x, 0.406, 0, 0.062, 0.07, 0.58)
      for (let z of [0.32, -0.28]) {
        b.ball(iron, x, 0.037, z, 0.061, 0.041, 0.088)
        b.ao(x, z, 0.35, 0.32)
      }
    }
  })
}
export function street(scene, b) {
  fences(b, true)
  fences(b, false)
  if (mapped) {
    // Paving, kerb and lamps stay outside the active traffic lane.
    for (let i = 0; i < 82; i++) {
      const z = -24.25 + 0.78 * i,
        x = 75.5 + (z + 24.25) * 0.02685
      b.box(['#dfc4a4', '#e5cbaa', '#ebd2b7'][i % 3], x, -0.035, z, 1.15, 0.064, 0.766, 0.02685)
      b.box('#f5e5c8', x + 0.535, -0.02, z, 0.136, 0.092, 0.767, 0.02685)
    }
    for (const { x, z } of kerbLamps) lantern(b, x, z, 0, false)
  }
  if (mapped)
    for (const side of [-1, 1])
      for (let n = 0; n < 10; n++) {
        const z = side * (102 + n * 12)
        if (z < 55 && z > -185) lantern(b, rail(z) + 0.18, z, 0.12, false)
      }
  for (let z of site.lamps)
    if (!mapped || z < 55) lantern(b, rail(z) + 0.18, z, mapped ? -0.22 : 0.12, Math.abs(z) < 32)
  if (mapped) for (const [x, z] of parkLights) lantern(b, x, z, 0, false)
  lantern(b, ...site.lamp, -0.7, true)
  bench(b, site.bench)
  bench(b, rest)
  if (mapped) for (const seat of resortSeats) bench(b, seat)
}
