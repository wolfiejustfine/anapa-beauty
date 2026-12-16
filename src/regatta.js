import { T, V, pi, s, c, cream, iron } from './kit.js'
import { mapped } from './geography.js'
import { air } from './climate.js'
import { site } from './site.js'
import { coast } from './central-data.js'
import { stroll } from './polyline.js'
import { wave } from './sea.js'

// Offsets are measured from a shoreline segment towards open water.
// Leave separate lanes for the motor launch and anchored yachts.
const channel = (x, z, to, r) => [[x, z], [x, z + 1], 0, to, 0, r]
export const courses = mapped
  ? [
      [channel(-60, -29, 66, 2.4), 1.45, 3, '#ff7030', true],
      [channel(-87, -81, 116, 6.6), 2.46, 18, '#e74433'],
      [channel(-252, -158, 222, 16), 3.84, 62, '#1ab4c3'],
      [[coast[5], coast[6], 45, 97, -14, 3], 1.28, 49, '#ffba19', true],
      [[coast[5], coast[6], 8, 82, -45, 8], 2.42, 69, '#ff5533'],
      [[coast[8], coast[9], 10, 77, -15, 3.8], 1.55, 147, '#f95836', true],
      [[coast[8], coast[9], 9, 89, -54, 9], 2.74, 185, '#02b3bb'],
    ]
  : [
      [channel(-21.7, -28, 43, 1.8), 1.34, 6, '#ff6a29', true],
      [channel(-47, -81, 97, 6), 2.49, 26, '#11b7b2'],
      [channel(-111, -134, 147, 11), 3.17, 64, '#fc542f'],
    ]

const timber = '#a75b30',
  navy = '#123f58',
  skin = '#c8794a'
export function sailor(b, k) {
  b.ball(navy, 0, 0.2, 0, 0.19, 0.155, 0.21)
  b.ball(k, 0, 0.48, 0, 0.218, 0.314, 0.148)
  for (const j of [-1, 1]) {
    b.rod(iron, [0.109 * j, 0.286, 0.129], [0.11 * j, 0.708, 0.087], 0.023)
    b.ball(k, j * 0.196, 0.628, 0, 0.072)
    b.ball(iron, j * 0.05, 0.927, 0.105, 0.055, 0.038, 0.027)
  }
  b.cyl(skin, 0, 0.786, 0, 0.059, 0.172)
  b.ball(skin, 0, 0.914, 0, 0.122, 0.143, 0.123)
  b.ball('#543222', 0, 0.946, -0.048, 0.13, 0.12, 0.104)
  b.ball(cream, 0, 1.015, 0, 0.143, 0.074, 0.143)
  b.ball(k, 0, 0.995, 0.116, 0.129, 0.015, 0.118)
  b.box(iron, 0, 0.928, 0.121, 0.147, 0.014, 0.013)
}

// Cut the two sails into horizontal panels over a cambered surface.
function sail(b, side, tint) {
  const point = (h, u) => {
    const w = (side > 0 ? 1.76 : 2.55) * (1 - 0.99 * h)
    return [
      0.16 * w * u * (1 - u) * 4 + side * 0.24 * w * u,
      1.3 + 6.08 * h + 0.155 * u * (1 - h),
      0.49 + side * (0.064 + w * u),
    ]
  }
  const cuts = [0, 0.036, 0.16, 0.245, 0.29, 0.45, 0.6, 0.75, 0.91, 1]
  for (let i = 1; i < cuts.length; i++) {
    const geo = new T.BufferGeometry(),
      pts = [],
      idx = []
    for (let j = 0; j <= 10; j++) {
      pts.push(...point(cuts[i - 1], j / 10), ...point(cuts[i], j / 10))
      const k = 2 * j
      if (j) idx.push(k - 2, k - 1, k, k, k - 1, k + 1)
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    b.add(
      geo,
      i === 1 || i === 3 || i === 9 || (i === 6 && side < 0) ? tint : i === 4 ? navy : cream,
      0,
      0,
      0,
      1,
      1,
      1,
    )
  }
  b.rod(timber, point(0, 0), point(0, 1), 0.027)
  b.rod(cream, point(1, 0), point(0, 1), 0.012)
}

export function dinghy(scene, solid, tint) {
  const hull = solid(scene, (b) => {
    b.ball(navy, 0, 0.16, 0, 1, 0.48, 2.72)
    b.ball(cream, 0, 0.326, 0, 1.03, 0.397, 2.78)
    b.ball(tint, 0, 0.442, 0, 1.013, 0.27, 2.69)
    b.ball(timber, 0, 0.633, 0, 0.838, 0.128, 2.062)
    b.ball(cream, 0, 0.691, 0.416, 0.71, 0.39, 1)
    b.ball(navy, 0, 0.8, 0.431, 0.735, 0.199, 1)
    b.cyl(timber, 0, 4, 0.49, 0.055, 7.23, 0.026)
    b.rod(cream, [0, 0.501, 2.48], [0, 7.47, 0.49], 0.013)
    b.rod(cream, [0, 0.521, -2.36], [0, 7.47, 0.49], 0.013)
    for (const j of [-1, 1]) {
      sail(b, j, tint)
      b.rod(cream, [j * 0.876, 0.543, 0.49], [0, 6.2, 0.49], 0.011)
      for (let i = 0; i < 5; i++) {
        const z = -2 + i * 0.995,
          x = j * 0.87 * Math.sqrt(1 - (z * z) / 6.25)
        b.rod(cream, [x, 0.42, z], [x, 0.848, z], 0.019)
        if (i > 0)
          b.rod(
            cream,
            [x, 0.848, z],
            [j * 0.87 * Math.sqrt(1 - (z - 0.995) ** 2 / 6.25), 0.848, z - 0.995],
            0.012,
          )
      }
    }
    b.ball(tint, 0, 7.593, 0.49, 0.071)
    b.box(tint, 0, 7.489, 0.254, 0.023, 0.139, 0.41)
    b.local(-0.422, 0.592, -0.972, 0, () => {
      sailor(b, tint)
      for (const j of [-1, 1]) b.rod(skin, [j * 0.195, 0.61, 0], [j * 0.128, 0.383, 0.336], 0.06, 0.044)
    })
  })
  return { hull }
}

function kayak(scene, solid, tint) {
  const hull = solid(scene, (b) => {
    b.ball(navy, 0, 0.057, 0, 0.391, 0.17, 1.966)
    b.ball(tint, 0, 0.139, 0, 0.394, 0.174, 1.99)
    b.ball(iron, 0, 0.266, 0, 0.276, 0.081, 0.765)
    for (const j of [-1, 1]) {
      b.rod(cream, [0.19 * j, 0.281, 0.935], [-0.132 * j, 0.241, 1.423], 0.014)
      b.rod(navy, [0.119 * j, 0.28, 0.181], [0.077 * j, 0.284, 0.633], 0.09, 0.064)
    }
    b.ball('#eb5731', 0, 0.297, -1, 0.232, 0.151, 0.22)
    b.rod(iron, [-0.216, 0.267, -1], [0.216, 0.267, -1], 0.035)
  })
  const paddler = solid(hull, (b) => sailor(b, '#ff8120'))
  const paddle = solid(hull, (b) => {
    b.rod(iron, [-1.28, 0, 0], [1.28, 0, 0], 0.024)
    for (const j of [-1, 1]) {
      b.ball(tint, j * 1.1, 0, 0, 0.268, 0.122, 0.034)
      b.ball(skin, j * 0.394, 0, 0, 0.055, 0.048, 0.045)
    }
  })
  const arms = [-1, 1].map((j) => {
    const segments = [0, 1].map((i) =>
      solid(hull, (b) => b.cyl(skin, 0, 0.5, 0, i ? 0.049 : 0.058, 1, i ? 0.029 : 0.047)),
    )
    const elbow = solid(hull, (b) => b.ball(skin, 0, 0, 0, 0.049))
    return { j, segments, elbow }
  })
  const up = V(0, 1, 0),
    dir = V(),
    hand = V(),
    shoulder = V()
  function limb(part, a, b) {
    dir.subVectors(b, a)
    part.position.copy(a)
    part.scale.y = dir.length()
    part.quaternion.setFromUnitVectors(up, dir.normalize())
  }
  function stroke(phase) {
    paddler.position.y = 0.104
    paddler.rotation.y = -0.315 * c(phase)
    paddle.position.set(0, 0.745 - 0.043 * c(phase * 2), 0.302)
    paddle.rotation.set(0, -0.418 * c(phase), -0.861 * s(phase), 'YXZ')
    for (const { j, segments, elbow } of arms) {
      shoulder
        .set(0.199 * j, 0.628, 0)
        .applyQuaternion(paddler.quaternion)
        .add(paddler.position)
      hand
        .set(0.394 * j, 0, 0)
        .applyQuaternion(paddle.quaternion)
        .add(paddle.position)
      const mid = elbow.position.lerpVectors(shoulder, hand, 0.5)
      mid.x += j * 0.087
      mid.y -= 0.107
      mid.z -= 0.101
      limb(segments[0], shoulder, mid)
      limb(segments[1], mid, hand)
    }
  }
  return { hull, stroke }
}

export function regatta(scene, solid) {
  const fleck = new T.CircleGeometry(1, 7).rotateX(-pi / 2)
  const foam = new T.MeshBasicMaterial({
    color: '#e4ffff',
    transparent: true,
    opacity: 0.64,
    depthWrite: false,
  })
  const marker = new T.Object3D()
  const boats = courses.map(([path, speed, start, tint, paddle]) => {
    const boat = paddle ? kayak(scene, solid, tint) : dinghy(scene, solid, tint)
    if (path[0][0] < -200) boat.hull.scale.setScalar(1.59)
    const wake = new T.InstancedMesh(fleck, foam, paddle ? 40 : 76)
    wake.frustumCulled = false
    scene.add(wake)
    return { ...boat, wake, path, speed, start }
  })
  function update(t, eye) {
    for (const { hull, wake, stroke, path, speed, start } of boats) {
      const at = start + speed * t
      const { x, z, yaw } = stroll(path, at)
      const dist = Math.hypot(x - eye.x, z - eye.z)
      hull.visible = dist < (stroke ? 215 : 520) && air.night.value < 0.76 && air.rain.value < 0.66
      wake.visible = hull.visible && dist < 205
      if (!hull.visible) continue
      const bow = stroke ? 1.45 : 2.11
      const front = wave(x + bow * s(yaw), z + bow * c(yaw), t)
      const back = wave(x - bow * s(yaw), z - bow * c(yaw), t)
      const beat = 2.89 * t + start
      hull.position.set(x, site.sea + 0.25 * (front + back + 2 * wave(x, z, t)), z)
      hull.rotation.set(
        Math.atan2(back - front, 2 * bow),
        yaw,
        stroke ? 0.046 * s(beat) : 0.066 + 0.038 * s(t * 1.18 + start),
        'YXZ',
      )
      stroke?.(beat)
      if (!wake.visible) continue
      // Keep foam where the stern passed, including on the bends.
      for (let i = 0; i < wake.count; i += 2) {
        const f = i / wake.count
        const p = stroll(path, at - bow * 0.61 - f * (stroke ? 4.6 : 10.1))
        for (let j = 0; j < 2; j++) {
          const side = j ? 1 : -1
          const w =
            side * ((stroke ? 0.263 : 0.71) + f * (stroke ? 0.753 : 1.55) + 0.12 * s(i * 47 + j * 6 + 2 * t))
          const X = p.x + w * c(p.yaw),
            Z = p.z - w * s(p.yaw)
          marker.position.set(X, site.sea + 0.038 + wave(X, Z, t), Z)
          marker.rotation.y = p.yaw
          const r = (stroke ? 0.135 : 0.26) * (1 - f) * (0.93 + 0.4 * s(i * 7.9 + j + t * 3.86))
          marker.scale.set(r, 1, 2.2 * r)
          marker.updateMatrix()
          wake.setMatrixAt(i + j, marker.matrix)
        }
      }
      wake.instanceMatrix.needsUpdate = true
    }
  }
  return { boats, update }
}
