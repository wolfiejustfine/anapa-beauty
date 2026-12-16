import { T, V, s, c, pi, tau, cream, gold, iron, Batch } from './kit.js'
import { mapped } from './geography.js'
import { activityLimits, site, level, axis, garden, rail, mix, clamp, rest } from './site.js'
import { air } from './climate.js'
import { schoolchild, family, suitcase, silhouette } from './companions.js'
export const profiles = [
  ['#c97e53', '#332024', '#1568c1', '#e22e26', '#fff5dc'],
  ['#df986b', '#592b1c', '#f9f4e3', '#50b9c9', '#3876a2'],
  ['#b26845', '#2c1c18', '#39a6aa', '#ffc332', '#faf3dc'],
  ['#f1bc8a', '#9b5128', '#486fab', '#e5756d', '#f1e0a4'],
  ['#cb8052', '#d3c3a9', '#d67c45', '#009f92', '#3b5369'],
  ['#934d32', '#2c1810', '#144881', '#ba4385', '#f8eaca'],
  ['#e6a479', '#93432b', '#f4bd46', '#5571c7', '#384c6a'],
  ['#de9767', '#554642', '#288a7b', '#f5842c', '#f0b066'],
]
function shell(b, k, rings, pleat = 0) {
  const pts = [],
    idx = [],
    N = 32
  for (let j = 0; j < rings.length; j++) {
    const [y, w, d, z = 0] = rings[j]
    for (let i = 0; i < N; i++) {
      const a = (tau * i) / N,
        f = 1 + pleat * c(8 * a) * (1 - j / rings.length)
      pts.push(w * f * s(a), y + pleat * 0.26 * s(8 * a) * (j ? 0 : 1), z + d * f * c(a))
      const u = j * N + i,
        v = j * N + ((i + 1) % N)
      if (j) idx.push(u - N, v - N, u, v - N, v, u)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  b.add(g, k, 0, 0, 0, 1, 1, 1)
}
export function model(scene, solid, woman, index, outfit) {
  const [skin, hair, shirt, dress, shorts] = outfit ?? profiles[index % profiles.length],
    k = woman ? dress : shirt,
    scale = (woman ? 0.93 : 1) * (1 + 0.026 * s(index * 2))
  const sunglasses = index % 4 === 0 || (woman ? index % 4 === 1 : index % 4 === 3)
  const group = new T.Group()
  scene.add(group)
  group.scale.setScalar(scale)
  const skirt = woman
    ? solid(group, (b) => {
        if (index % 3 === 1)
          shell(
            b,
            cream,
            [
              [0.561, 0.305, 0.286, 0.043],
              [0.588, 0.298, 0.277, 0.042],
            ],
            0.066,
          )
        shell(
          b,
          k,
          [
            [0.542, 0.304, 0.286, 0.043],
            [0.671, 0.265, 0.226, 0.036],
            [0.809, 0.209, 0.191, 0.019],
            [0.943, 0.174, 0.155],
            [1.047, 0.139, 0.111],
          ],
          0.064,
        )
      })
    : null
  const neck = new T.Group()
  neck.position.set(0, 1.479, 0)
  group.add(neck)
  const head = solid(neck, (b) => {
    if (!woman && !(index % 2)) b.ball(hair, -0.017, 1.752, 0.061, 0.116, 0.048, 0.077, [0.22, 0, 0.19])

    b.ball(skin, 0, 1.615, 0.014, 0.112, 0.148, 0.118)
    b.ball(skin, 0, 1.551, 0.048, 0.083, 0.086, 0.084)
    b.ball(hair, 0, 1.696, -0.014, 0.125, 0.095, 0.135)
    b.ball(hair, 0, 1.628, -0.065, 0.118, 0.128, 0.081)
    b.ball(skin, 0, 1.593, 0.131, 0.02, 0.026, 0.027)
    b.curve(
      woman ? '#b04431' : '#90462e',
      [
        [-0.032, 1.558, 0.126],
        [0, 1.551, 0.133],
        [0.032, 1.558, 0.126],
      ],
      0.0048,
    )
    b.ball(skin, 0, 1.579, 0.137, 0.018, 0.012, 0.014)
    if (!woman && index % 4 === 2) {
      b.ball(hair, 0, 1.513, 0.057, 0.08, 0.048, 0.067)
      for (const side of [-1, 1]) {
        b.rod(hair, [side * 0.096, 1.59, 0.04], [side * 0.053, 1.505, 0.094], 0.013, 0.028)
        b.ball(hair, side * 0.025, 1.573, 0.133, 0.029, 0.008, 0.007, [0, side * 0.23, -side * 0.093])
      }
    }
    if (sunglasses) b.box(iron, 0, 1.635, 0.128, 0.209, 0.013, 0.013)
    for (const j of [-1, 1]) {
      if (sunglasses) {
        b.ball('#282230', 0.056 * j, 1.623, 0.129, 0.048, 0.034, 0.016)
        b.ball('#808d96', 0.052 * j, 1.635, 0.144, 0.016, 0.005, 0.004)
        b.rod(iron, [j * 0.101, 1.634, 0.128], [j * 0.112, 1.632, 0], 0.006)
      }
      b.ball(skin, 0.111 * j, 1.605, 0.005, 0.019, 0.035, 0.022)
      if (woman) {
        b.ball(gold, 0.113 * j, 1.575, 0.01, 0.012)
        for (let n = 0; n < 4; n++)
          b.ball(hair, j * (0.114 - 0.015 * n), 1.585 - n * 0.037, -0.044 - n * 0.026, 0.043, 0.151, 0.055, [
            0.11,
            0,
            j * 0.06,
          ])
      }
    }
    for (const j of [-1, 1]) {
      b.rod(hair, [j * 0.022, 1.666, 0.125], [j * 0.081, 1.663, 0.105], 0.006, 0.004)
      if (sunglasses) b.ball('#e8f4fa', 0.042 * j, 1.632, 0.145, 0.007, 0.004, 0.002)
      b.ball(hair, j * 0.105, 1.667, 0.021, 0.022, 0.054, 0.04, [0.32, 0, -0.1 * j])
    }
    if (woman && index % 3 === 2) {
      b.ball(hair, 0, 1.712, -0.141, 0.088, 0.093, 0.092)
      b.hoop(gold, 0, 1.7, -0.103, 0.078, 0.075, 0.009)
    } else if (woman) {
      b.ball(hair, 0, 1.517, -0.129, 0.136, 0.201, 0.081)
      b.cyl('#f4bf62', 0, 1.753, 0, 0.268, 0.025, 0.27, 32, [0.05, 0, 0.054])
      b.ball('#f5bf60', 0, 1.779, 0, 0.147, 0.106, 0.145)
      b.cyl('#914126', 0, 1.784, 0, 0.151, 0.038)
      b.ball('#ae3523', -0.143, 1.789, 0.055, 0.029)

      b.hoop('#ffa943', 0, 1.751, 0, 0.264, 0.264, 0.006, [pi / 2 + 0.05, 0, 0.05], 32)
      for (let j = 0; j < 5; j++)
        b.hoop(
          '#dca44b',
          0,
          1.765,
          0,
          0.16 + 0.019 * j,
          0.16 + 0.019 * j,
          0.0029,
          [pi / 2 + 0.05, 0, 0.054],
          32,
        )
      for (let j = 0; j < 11; j++) {
        const a = (tau * j) / 11
        b.ball(hair, 0.12 * c(a), 1.593, -0.088 + 0.054 * s(a), 0.024, 0.166, 0.046, [-0.14, 0, 0.022 * j])
      }
    } else if (index % 2) {
      b.ball('#efe9cf', 0, 1.746, -0.021, 0.151, 0.093, 0.149)
      b.ball('#e8dab7', 0, 1.7, 0.117, 0.141, 0.012, 0.12, [0.12, 0, 0])
      b.ball(k, 0, 1.837, 0, 0.016)
    } else {
      for (let j = 0; j < 8; j++)
        b.ball(
          hair,
          0.024 * j - 0.092,
          1.734 + 0.015 * s(0.74 * j),
          0.052,
          0.035,
          0.038,
          0.071,
          [0.12, 0, -0.32],
        )
    }
  })
  head.position.y = -1.479
  const eyes = sunglasses
    ? null
    : solid(neck, (b) => {
        for (const j of [-1, 1]) {
          b.ball('#fff4dd', j * 0.045, 0, 0.123, 0.021, 0.011, 0.009)
          b.ball(index % 3 ? '#593829' : '#28727c', j * 0.044, 0, 0.131, 0.0095, 0.01, 0.004)
          b.ball('#211c26', j * 0.044, 0, 0.134, 0.0056, 0.0065, 0.002)
          b.ball(cream, j * 0.044 - 0.003, 0.004, 0.137, 0.0029, 0.0029, 0.001)
          b.rod(hair, [j * 0.026, 0.008, 0.126], [j * 0.064, 0.011, 0.117], 0.0029)
        }
      })
  if (eyes) eyes.position.y = 0.142
  const body = solid(group, (b) => {
    b.cyl(skin, 0, 1.463, 0, 0.065, 0.152, 0.056)
    if (woman) {
      shell(b, k, [
        [1.024, 0.149, 0.106],
        [1.13, 0.124, 0.103],
        [1.237, 0.142, 0.12],
        [1.327, 0.16, 0.135, 0.021],
        [1.392, 0.163, 0.098],
        [1.436, 0.132, 0.068],
        [1.445, 0.061, 0.061],
      ])

      shell(b, '#9b3023', [
        [1.036, 0.15, 0.117],
        [1.072, 0.141, 0.116],
      ])
      b.ball(gold, 0, 1.05, 0.116, 0.018, 0.02, 0.01)
      b.curve(
        '#a44f26',
        [
          [-0.128, 1.436, 0.031],
          [-0.103, 1.367, 0.131],
          [0.005, 1.253, 0.151],
          [0.128, 1.089, 0.09],
          [0.174, 0.988, 0.05],
        ],
        0.011,
      )
      b.ball('#a7572d', 0.181, 0.952, 0.039, 0.061, 0.092, 0.127)
      b.ball('#d97f42', 0.206, 0.985, 0.042, 0.044, 0.064, 0.125)
      b.ball(gold, 0.251, 0.954, 0.046, 0.008, 0.013, 0.013)
      b.curve(
        gold,
        [
          [-0.064, 1.453, 0.046],
          [0, 1.36, 0.16],
          [0.064, 1.453, 0.046],
        ],
        0.0028,
      )
      b.ball(gold, 0, 1.36, 0.162, 0.014, 0.017, 0.007)
    } else {
      shell(b, shorts, [
        [0.873, 0.186, 0.121],
        [0.935, 0.191, 0.132],
        [1.038, 0.169, 0.115],
      ])
      shell(b, k, [
        [0.979, 0.204, 0.149],
        [1.035, 0.199, 0.14],
        [1.15, 0.184, 0.128],
        [1.325, 0.208, 0.136],
        [1.409, 0.229, 0.114],
        [1.463, 0.182, 0.087],
        [1.49, 0.068, 0.071],
      ])
      for (const j of [-1, 1]) {
        b.box('#86c7ed', 0.06 * j, 1.424, 0.096, 0.065, 0.114, 0.021, [-0.48, 0, -0.52 * j])
        b.rod(cream, [j * 0.179, 1.026, 0.061], [j * 0.159, 1.338, 0.093], 0.0035)
      }
      for (let i = 0; i < 6; i++) b.ball(cream, 0, 1.04 + i * 0.06, 0.144, 0.007)
      if (index % 3 === 1)
        for (let line = 0; line < 5; line++) {
          const Y = 1.09 + line * 0.055
          shell(b, cream, [
            [Y, 0.202, 0.143],
            [Y + 0.017, 0.203, 0.144],
          ])
        }
      if (index % 3 === 0)
        for (let j = 0; j < 30; j++) {
          const a = j * 2.1243,
            y = 1.01 + ((j * 7) % 29) * 0.013
          for (let l = 0; l < 4; l++)
            b.rock(
              '#ffe6ae',
              (0.196 + 0.014 * c((l * pi) / 2)) * c(a),
              y + 0.011 * s((l * pi) / 2),
              (0.142 + 0.014 * c((l * pi) / 2)) * s(a),
              0.009,
              0.012,
              0.009,
            )
        }
    }
  })
  const arms = [],
    forearms = [],
    legs = []
  for (const j of [-1, 1]) {
    const arm = solid(group, (b) => {
      b.ball(woman ? skin : k, 0, 0, 0, 0.067, 0.067, 0.075)
      b.rod(skin, [0, 0, 0], [j * 0.039, -0.149, -0.026], 0.061, 0.057, 10)
      b.rod(skin, [j * 0.039, -0.149, -0.026], [j * 0.061, -0.277, -0.046], 0.057, 0.042, 10)
      if (!woman) b.rod(k, [0, 0.02, 0], [j * 0.039, -0.148, -0.032], 0.079, 0.076)
      b.ball(skin, j * 0.061, -0.277, -0.046, 0.044)
      if (!woman) b.cyl(cream, j * 0.039, -0.145, -0.029, 0.076, 0.011, 0.078, 12, [0.19, 0, j * 0.22])
    })
    const hinge = new T.Group()
    arm.add(hinge)
    hinge.position.set(j * 0.061, -0.277, -0.046)
    forearms.push(hinge)
    const wrist = solid(hinge, (b) => {
      b.rod(skin, [j * 0.061, -0.277, -0.046], [j * 0.062, -0.35, -0.021], 0.044, 0.047, 10)
      b.rod(skin, [j * 0.062, -0.35, -0.021], [j * 0.059, -0.515, 0.037], 0.047, 0.027, 10)
      b.ball(skin, j * 0.059, -0.565, 0.056, 0.031, 0.067, 0.041, [-0.33, 0, 0])
      b.ball(skin, j * 0.041, -0.549, 0.089, 0.014, 0.036, 0.015)
      if (j === 1) b.cyl(woman ? gold : iron, j * 0.06, -0.493, 0.03, 0.033, 0.025, 0.033, 10, [-0.3, 0, 0])
    })
    wrist.position.copy(hinge.position).negate()
    arm.position.set(j * (woman ? 0.155 : 0.212), 1.395, 0)
    arms.push(arm)
    const thigh = solid(group, (b) => {
      b.rod(skin, [0, 0, 0], [0, -0.196, 0], 0.089, 0.084, 12)
      b.rod(skin, [0, -0.196, 0], [0, -0.442, 0], 0.084, 0.055, 12)
      if (!woman) {
        b.cyl(shorts, 0, -0.128, 0, 0.095, 0.346, 0.106)
        b.cyl('#d7ba94', 0, -0.29, 0, 0.097, 0.016)
      }
      b.ball(skin, 0, -0.444, 0, 0.055)
    })
    const calf = solid(group, (b) => {
      b.rod(skin, [0, 0, 0], [0, -0.156, -0.012], 0.053, 0.06)
      b.rod(skin, [0, -0.156, -0.012], [0, -0.45, 0], 0.06, 0.029)
    })
    const shoe = solid(group, (b) => {
      b.ball(woman ? skin : cream, 0, -0.022, 0.035, 0.055, 0.047, 0.107)
      b.ball(woman ? '#974527' : '#d7c39e', 0, -0.055, 0.043, 0.058, 0.018, 0.123)
      if (woman) b.box('#a24726', 0, -0.017, 0.098, 0.109, 0.032, 0.039)
      else {
        b.ball(cream, 0, -0.018, 0.091, 0.058, 0.038, 0.076)
        b.box(k, 0, -0.003, 0.05, 0.11, 0.015, 0.025)
      }
    })
    legs.push({ thigh, calf, shoe, j, anchor: null })
  }
  const shadow = new Batch(group)
  shadow.ao(0, 0, 0.81, 0.56)
  // One draw for the soft body shadow and the two shoe contacts. Seated
  // characters and riders only use the first instance.
  shadow.ao(0, 0, 0.24, 0.39)
  shadow.ao(0, 0, 0.24, 0.39)
  shadow.finish(false)
  const contact = group.children.at(-1)
  contact.count = 1
  contact.boundingSphere.radius = 1.1
  contact.instanceMatrix.setUsage(T.DynamicDrawUsage)
  return {
    contact,
    palette: outfit ?? profiles[index % profiles.length],
    group,
    scale,
    body,
    legs,
    arms,
    forearms,
    neck,
    eyes,
    index,
    skirt,
    baseHem: skirt?.children[0].geometry.attributes.position.array.slice(),
  }
}
function limits(z) {
  const margin = 0.56
  let a = rail(z) + 1.89,
    b = garden(z) - margin
  if (Math.abs(z) < 3.7) b = Math.min(b, -Math.sqrt(Math.max(0, 3.55 ** 2 - z * z)))
  const q = clamp((5.2 - Math.abs(z - 17.8)) / 2.45, 0, 1)
  b = mix(b, Math.min(b, site.bench[0] - 1.075), q)
  for (const [center, pad] of [
    [9, 2.38],
    [-13.2, 2.38],
  ]) {
    const near = clamp((4.15 - Math.abs(z - center)) / 2, 0, 1)
    if (near) b = mix(b, Math.min(b, garden(z) - pad), near)
  }
  const north = clamp((4.8 - Math.abs(z - rest[1])) / 3, 0, 1)
  b = mix(b, Math.min(b, rest[0] - 1.06), north)
  return [a, b]
}
function lane(w, z) {
  const [a, b] = limits(z)
  return mix(a, b, (w.side > 0 ? 0.29 : 0.71) + (w.offset * 0.5) / Math.max(3.9, b - a))
}
import { trail, along, width, length as centralLength, isCentral } from './central-path.js'
import { grade, atDistance, radius, tripLength, route as harbor } from './port-path.js'
import { nearest as nearWalk } from './district.js'
function stance(w, leg, ahead) {
  if (w.port) {
    const x = w.x + ahead * s(w.yaw) + leg.j * 0.093 * w.scale * c(w.yaw)
    const z = w.z + ahead * c(w.yaw) - leg.j * 0.093 * w.scale * s(w.yaw)
    return V(x, (w.groundY ?? grade(x)) + 0.073 * w.scale, z)
  }
  const dz = (ahead * w.side) / Math.hypot(1, w.slope),
    z = w.z + dz,
    dx = lane(w, z) - lane(w, w.z)
  const x = w.x + dx + leg.j * 0.093 * w.scale * c(w.yaw)
  const Z = z - leg.j * 0.093 * w.scale * s(w.yaw)
  return V(x, level(Z) + 0.073 * w.scale, Z)
}
const down = V(0, -1, 0)
// Shared two-bone IK for planted feet and a forward-facing knee.
export function placeLeg(L, hip, foot) {
  const axis = foot.clone().sub(hip),
    d = axis.length()
  axis.normalize()
  const along = (0.444 ** 2 - 0.45 ** 2 + d * d) / (2 * d),
    bend = Math.sqrt(Math.max(0, 0.444 ** 2 - along ** 2))
  const forward = V(0, 0, 1).addScaledVector(axis, -axis.z).normalize()
  const knee = hip.clone().addScaledVector(axis, along).addScaledVector(forward, bend)

  for (const [part, a, b, len] of [
    [L.thigh, hip, knee, 0.444],
    [L.calf, knee, foot, 0.45],
  ]) {
    part.position.copy(a)
    const delta = b.clone().sub(a)
    part.scale.y = delta.length() / len
    part.quaternion.setFromUnitVectors(down, delta.normalize())
  }
  L.shoe.position.copy(foot)
  return knee
}
export function blink(w, t) {
  if (w.eyes) {
    const gap = 3.1 + 0.23 * (w.index % 6)
    const phase = (t + w.index * 1.322) % gap
    w.eyes.scale.y = 0.035 + 0.965 * T.MathUtils.smoothstep(Math.abs(phase - 0.1), 0.01, 0.094)
  }
}
const printMatrix = new T.Matrix4(),
  footSize = V()
export function footContact(out, foot, angle, lift) {
  const planted = 1 - T.MathUtils.smoothstep(lift, 0, 0.126)
  out.makeRotationY(angle)
  out.scale(footSize.set(0.088 + 0.168 * planted, 1, 0.14 + 0.261 * planted))
  return out.setPosition(foot.x + s(angle) * 0.041, foot.y - 0.073 - lift + 0.014, foot.z + c(angle) * 0.041)
}
export function pose(w, ds, clock = 0) {
  const { group, scale, body, legs, arms } = w
  group.position.set(w.x, w.groundY ?? (w.port ? grade(w.x) : level(w.z)), w.z)
  group.rotation.y = w.yaw
  blink(w, clock)
  const stride = scale * (1.105 + 0.074 * s(w.index * 2.85 + 0.9) - (w.skirt ? 0.052 : 0))
  w.phase += ds / stride
  const beat = w.phase * tau
  const bob = -0.018 * c(beat * 2) + 0.0035 * s(clock * 2.2 + w.index)
  let pelvis = 0.883 + bob
  const feet = []
  body.rotation.set(0.035 + 0.01 * c(2 * beat), -0.113 * c(beat - 0.11), 0.027 * s(beat - 0.47), 'YXZ')
  const inv = group.quaternion.clone().invert()
  const knees = []
  for (let i = 0; i < 2; i++) {
    const L = legs[i],
      u = (w.phase + 0.5 * i) % 1
    if (!L.anchor) {
      L.anchor = stance(w, L, (u < 0.5 ? 0.25 - u : -0.25 + s(pi * (u - 0.5)) * 0.22) * stride)
      L.old = u
    }
    if (L.old > 0.7 && u < 0.3) {
      L.anchor.copy(L.next || stance(w, L, 0.25 * stride))
      L.next = null
      L.yaw = L.targetYaw
    }
    if (u >= 0.5 && !L.next) {
      L.next = stance(w, L, (1.25 - u) * stride)
      L.targetYaw = w.yaw
    }
    L.old = u
    const swing = Math.max(0, u * 2 - 1),
      f = swing * swing * (3 - 2 * swing)
    const foot = L.anchor.clone()
    if (L.next) foot.lerp(L.next, f)
    const lift = (0.103 + 0.035 * c(pi * swing)) * s(pi * swing)
    foot.y += lift * scale
    foot.sub(group.position).applyQuaternion(inv).divideScalar(scale)
    // Transfer weight over the supporting foot on slopes and during sidesteps.
    const lateral = foot.x - L.j * 0.098
    const reach = Math.sqrt(Math.max(0, 0.894 ** 2 - lateral ** 2 - foot.z ** 2))
    pelvis = Math.min(pelvis, Math.max(0.765, foot.y + reach))
    feet.push({ foot, swing, f, u, lift })
  }
  // Rotate about the waist, then attach shoulders and neck in that frame.
  const weight = -0.024 * s(beat)
  const hipCenter = V(weight, pelvis, 0)
  body.position.set(0, -0.898, 0).applyQuaternion(body.quaternion).add(hipCenter)
  const attach = (point, x, y) => point.set(x, y, 0).applyQuaternion(body.quaternion).add(body.position)
  attach(w.neck.position, 0, 1.479)
  w.neck.rotation.y =
    0.24 * s(w.z * 0.36 + w.index * 4) + (w.skirt ? 0.13 : -0.13) * (0.5 + 0.5 * c(0.54 * w.z))
  w.neck.rotation.x = 0.021 * c(w.phase * tau * 2) + 0.034 * s(0.21 * w.z)
  w.neck.rotation.z = 0.019 * c(w.phase * tau)
  for (let i = 0; i < 2; i++) {
    const L = legs[i],
      { foot, swing, f, u, lift } = feet[i]
    const hip = V(weight + L.j * 0.098, pelvis + 0.008 * L.j * s(beat), -L.j * 0.019 * c(beat))
    knees.push(placeLeg(L, hip, foot))
    L.yaw ??= w.yaw
    L.shoe.rotation.set(
      0.32 * s(swing * tau) * (1 - 0.43 * swing),
      L.yaw - w.yaw + f * Math.atan2(s((L.targetYaw ?? L.yaw) - L.yaw), c((L.targetYaw ?? L.yaw) - L.yaw)),
      0,
      'YXZ',
    )
    w.contact.setMatrixAt(i + 1, footContact(printMatrix, foot, L.shoe.rotation.y, lift))
    const swingAngle = u * tau - 0.18
    attach(arms[i].position, L.j * (w.skirt ? 0.156 : 0.208), 1.395)
    arms[i].rotation.x = (0.285 + 0.052 * c(w.index * 2)) * c(swingAngle) + 0.046
    arms[i].rotation.z = L.j * (0.051 + 0.035 * s(swingAngle + 0.5))
    arms[i].rotation.y = -L.j * 0.104
    w.forearms[i].rotation.x = -0.14 + 0.135 * c(swingAngle - 0.52)
  }
  w.contact.count = 3
  w.contact.instanceMatrix.needsUpdate = true
  if (w.skirt) {
    const attr = w.skirt.children[0].geometry.attributes.position
    w.skirt.position.set(weight, pelvis - 0.898, 0)
    w.skirt.rotation.y = 0.048 * c(beat)
    for (let j = 0; j < attr.count; j++) {
      let [x, y, z] = w.baseHem.subarray(j * 3, j * 3 + 3)
      const stretch = clamp((0.97 - y) / 0.42, 0, 1),
        knee = knees[x > 0 ? 1 : 0]
      if (z > 0) z += Math.max(0, knee.z - 0.09) * stretch * clamp(z / 0.12, 0, 1)
      if (z < 0) z += Math.min(0, knee.z + 0.109) * stretch
      attr.setXYZ(
        j,
        x + 0.031 * stretch * s(w.phase * tau + y * 4),
        y + 0.021 * stretch * c(6 * x + w.phase * tau),
        z,
      )
    }
    attr.needsUpdate = true
  }
}
export function travelers(scene, solid) {
  const people = Array.from({ length: 8 }, (_, i) => ({
    ...model(scene, solid, i % 2 === 1, 4 + i),
    port: true,
    side: i % 2 ? 1 : -1,
    phase: 0,
    dist: i * 28,
  }))
  for (const [i, w] of people.entries()) if (i % 4 === 0) w.luggage = suitcase(w, solid, 1, '#e57c31')
  let clock = 0
  function update(dt, eye) {
    clock += dt
    const central = isCentral(eye.x, eye.z),
      sample = central ? along : atDistance
    const here = eye.z < -104 ? nearWalk(eye.x, eye.z, central ? trail : harbor) : null
    for (const w of people) {
      if (!here || here.dist > 145) {
        w.group.visible = false
        w.x = NaN
        continue
      }
      w.dist += dt * w.side * (0.95 + 0.045 * (w.index % 4))
      const d = w.dist + 224 * Math.round((here.at - w.dist) / 224)
      if (d < (central ? 55 : 195) || d > (central ? centralLength : tripLength) - 7) {
        w.group.visible = false
        w.x = NaN
        continue
      }
      const ahead = sample(d + 0.63),
        back = sample(d - 0.63)
      const q = sample(d, w.side * (central ? width : radius)(ahead.x) * 0.66)
      const ds = Math.hypot(w.x - q.x, w.z - q.z)
      if (!(ds < 0.56))
        for (let leg of w.legs) {
          leg.anchor = leg.next = null
          leg.yaw = undefined
        }
      w.x = q.x
      w.z = q.z
      w.group.visible = true
      w.yaw = Math.atan2(w.side * (ahead.x - back.x), w.side * (ahead.z - back.z))
      pose(w, ds < 0.56 ? ds : 0, clock)
      w.luggage?.(clock)
    }
  }
  return { update, people }
}
export function walkers(scene, solid) {
  const people = []
  let clock = 0
  for (const [index, z] of [
    10.8,
    -9,
    33,
    -36,
    53,
    -66,
    78,
    -91,
    ...(mapped ? [139, 192, 226, 273, -150] : []),
  ].entries()) {
    const child = [1, 4, 7, 10].includes(index)
    for (const j of [-1, 1]) {
      const young = child && j === 1
      const w = {
        ...model(
          scene,
          solid,
          child ? j === -1 : j === 1,
          young ? 1 : index,
          young ? ['#ecaa76', '#552c1d', index % 2 ? '#ff9b18' : '#1e8ab3', '#ba3722', '#256097'] : undefined,
        ),
        index,
        child,
        side: [1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1, -1, 1][index],
        pace: [0.89, 1.02, 1.12, 0.84, 1.03, 1.16, 0.94, 0.88, 1.08, 0.96, 1.03, 1, 0.92][index],
        offset: j * 0.86,
        phase: j === 1 ? 0.26 : 0,
        z,
        yaw: 0,
        slope: 0,
      }
      if (young) {
        schoolchild(w, solid, index % 2 === 0)
        w.parent = people.at(-1)
      }
      if ([2, 5, 8, 11].includes(index) && j === -1)
        w.luggage = suitcase(w, solid, -w.side, index % 2 ? '#cf5237' : '#28aaa8')
      w.x = lane(w, z)
      w.active = true
      w.detail = silhouette(scene, solid, w, w.palette)
      people.push(w)
    }
  }
  function update(dt, eye) {
    clock += dt
    const hour = air.hour.value
    for (const w of people) {
      // Keep simulating the paths through weather and clock changes.
      w.active =
        w.index % 3 === 0 ||
        (hour > (w.child ? 7 : 5.7) &&
          hour < (w.index % 3 === 1 ? 20.7 : 22.3) &&
          air.rain.value < (w.index % 3 === 1 ? 0.4 : 0.85))
      w.oldX = w.x
      w.oldZ = w.z
      w.slope = (lane(w, w.z + 0.3) - lane(w, w.z - 0.3)) / 0.6
      const talk = Math.max(0, Math.cos(clock * 0.37 + w.index * 3.1)) ** 6
      const pace = 0.962 + 0.114 * s(w.z * 0.118) + 0.04 * s(0.31 * clock + w.index) + 0.22 * (w.pace - 0.95)
      w.z += (w.side * pace * (1 - 0.26 * talk) * dt) / Math.hypot(1, w.slope)
      if (w.z < activityLimits[0] || w.z > activityLimits[1]) {
        w.oldZ = w.z = (w.side > 0 ? activityLimits[0] : activityLimits[1]) + 0.01 * w.side
        w.oldX = w.x = lane(w, w.z)
        w.legs.forEach((l) => {
          l.anchor = l.next = null
          l.yaw = null
        })
        w.phase = 0
      }
      w.bounds = limits(w.z)
      let goal = lane(w, w.z)
      if (eye && eye.y < 3.2 && Math.abs(eye.z - w.z) < 4.25) {
        const avoid = clamp((4.25 - Math.abs(eye.z - w.z)) / 3.15, 0, 1)
        let dir = w.passing ?? (goal > eye.x ? 1 : -1)
        const [a, b] = w.bounds
        if (eye.x - a < 0.82) dir = 1
        if (b - eye.x < 0.82) dir = -1
        w.passing = dir
        goal += dir * Math.max(0, 0.91 - dir * (goal - eye.x)) * avoid
      } else w.passing = null
      const step = dt * (0.41 + Math.min(0.8, Math.abs(w.slope) * 0.9))
      w.x += clamp(goal - w.x, -step, step)
    }
    // Project nearby pairs apart sideways, retaining the shared walking direction.
    for (let pass = 0; pass < 24; pass++) {
      let correction = 0
      for (let i = 0; i < people.length; i++) {
        const a = people[i]
        for (let j = i + 1; j < people.length; j++) {
          const b = people[j],
            dz = a.z - b.z
          if (Math.abs(dz) > 0.73 || a.active !== b.active) continue
          const dx = a.x - b.x,
            push = Math.max(0, Math.sqrt(0.73 ** 2 - dz * dz) - Math.abs(dx)) * 0.5 * Math.sign(dx || 1)
          correction = Math.max(correction, Math.abs(push))
          a.x += push
          b.x -= push
        }
        const old = a.x
        const [left, right] = a.bounds
        const lateral = eye?.cycling ? 0.81 : 0.64,
          longitudinal = eye?.cycling ? 1.38 : 0.64
        if (eye && eye.y < 3 && Math.abs(eye.z - a.z) < longitudinal) {
          const pad = lateral * Math.sqrt(1 - ((eye.z - a.z) / longitudinal) ** 2)
          let sign = a.passing ?? Math.sign(a.x - eye.x)
          if (eye.x - pad < left) sign = 1
          if (eye.x + pad > right) sign = -1
          if (sign * (a.x - eye.x) < pad) a.x = eye.x + sign * pad
        }
        a.x = clamp(a.x, left, right)
        correction = Math.max(correction, Math.abs(a.x - old))
      }
      if (correction < 0.00001) break
    }
    for (const w of people) {
      w.yaw = Math.atan(w.slope) + (w.side > 0 ? 0 : pi)
      pose(w, Math.hypot(w.x - w.oldX, w.z - w.oldZ), clock)
      const turn = Math.max(0, c(clock * 0.37 + w.index * 3.1)) ** 6
      w.neck.rotation.y -= turn * w.side * Math.sign(w.offset) * 0.65
      const near = eye && eye.y < 3 && Math.abs(eye.z - w.z) < 3
      if (near)
        w.neck.rotation.y += clamp((eye.x - w.x) * w.side, -0.5, 0.5) * (1 - Math.abs(eye.z - w.z) / 3)
      const gesture = turn * (w.skirt ? 0.5 + 0.5 * c(clock * 3) : 0.5 - 0.5 * c(clock * 3))
      const hand = w.offset * w.side < 0 ? 1 : 0
      w.forearms[hand].rotation.x -= (1.17 + 0.24 * s(clock * 4.6)) * gesture
      w.arms[hand].rotation.x -= 0.38 * gesture
      w.arms[hand].rotation.z += (hand ? 1 : -1) * 0.233 * gesture
      w.neck.rotation.x += 0.052 * gesture * s(clock * 5.2)
      w.luggage?.(clock)
      if (w.parent) family(w.parent, w, clock)
      w.detail(eye ?? site.promenade)
    }
  }
  return {
    update,
    get people() {
      return people.filter((w) => w.active)
    },
  }
}
