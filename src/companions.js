import { T, V, s, c, iron, gold, cream } from './kit.js'
import { air } from './climate.js'
import { clamp } from './site.js'

// The hands are modelled relative to the elbow, pointing down and slightly forward.
// Solve to the actual palm centre so a grip stays connected when the shoulders turn.
const palm = V(-0.002, -0.288, 0.102)
export function reach(w, side, goal, bend) {
  const i = side === 1 ? 1 : 0,
    arm = w.arms[i],
    fore = w.forearms[i]
  const axis = goal.clone().sub(arm.position)
  const u = fore.position.length(),
    v = palm.length()
  const d = clamp(axis.length(), 0.05, u + v - 0.00001)
  axis.normalize()
  const along = (u * u - v * v + d * d) / (2 * d)
  const pole = bend ?? V(side * 0.52, -1, -0.46)
  pole.addScaledVector(axis, -pole.dot(axis)).normalize()
  const upper = axis
    .clone()
    .multiplyScalar(along)
    .addScaledVector(pole, Math.sqrt(Math.max(0, u * u - along * along)))
  arm.quaternion.setFromUnitVectors(fore.position.clone().normalize(), upper.clone().normalize())
  const lower = axis.multiplyScalar(d).sub(upper).normalize().applyQuaternion(arm.quaternion.clone().invert())
  fore.quaternion.setFromUnitVectors(V(side * palm.x, palm.y, palm.z).normalize(), lower)
}
export function schoolchild(w, solid, shade) {
  w.scale = shade ? 0.68 : 0.61
  w.group.scale.setScalar(w.scale)
  w.neck.scale.setScalar(1.23)
  const k = shade ? '#f27837' : '#18bba8'
  solid(w.body, (b) => {
    for (const j of [-1, 1]) {
      b.curve(
        k,
        [
          [j * 0.127, 1.08, -0.14],
          [j * 0.167, 1.24, 0.088],
          [j * 0.135, 1.445, 0.081],
          [j * 0.121, 1.47, -0.034],
          [j * 0.139, 1.316, -0.173],
        ],
        0.019,
      )
      b.box(cream, j * 0.152, 1.328, 0.115, 0.041, 0.028, 0.022)
    }
    b.ball(k, 0, 1.21, -0.19, 0.206, 0.238, 0.106)
    b.ball('#ffbc32', 0, 1.131, -0.25, 0.17, 0.106, 0.066)
    b.box('#38416b', 0, 1.177, -0.31, 0.23, 0.012, 0.014)
    b.ball(gold, 0.071, 1.15, -0.317, 0.016)
    b.hoop(cream, 0, 1.31, -0.282, 0.049, 0.049, 0.008)
    b.rod(cream, [0, 1.269, -0.285], [0, 1.349, -0.285], 0.007)
  })
  const balloon = solid(w.group, (b) => {
    b.rod(cream, [0, 0, 0], [0, 1.46, 0], 0.004)
    b.cyl('#cf334a', 0, 1.448, 0, 0.052, 0.09, 0.009)
    b.ball('#ff334f', 0, 1.805, 0, 0.309, 0.381, 0.309)
    b.ball('#fb5361', 0, 1.58, 0, 0.215, 0.187, 0.219)
    for (const j of [-1, 1])
      b.ball('#ffe6cb', 0.124 * j, 1.975, 0.226, 0.041, 0.073, 0.018, [-0.48, j * 0.5, 0])
  })
  w.balloon = balloon
}
export function family(adult, kid, t) {
  const side = adult.side,
    lift = 0.048 * s(t * 2.7 + kid.index),
    look = Math.max(0, c(t * 0.79 + kid.index)) ** 4
  adult.neck.rotation.y += side * 0.69 * look
  adult.neck.rotation.x += 0.55 * look
  kid.neck.rotation.y -= side * 0.89 * look
  kid.neck.rotation.x -= 0.62 * look
  // Both targets are derived from a common world-space point. Let go to pass an obstacle.
  const link = V().lerpVectors(adult.group.position, kid.group.position, 0.5)
  link.y += 0.911 + lift
  link.z += side * 0.048
  const toLocal = (w) =>
    link
      .clone()
      .sub(w.group.position)
      .applyQuaternion(w.group.quaternion.clone().invert())
      .divideScalar(w.scale)
  const target = toLocal(adult),
    small = toLocal(kid)
  const stretch = Math.max(
    target.distanceTo(adult.arms[side > 0 ? 1 : 0].position),
    small.distanceTo(kid.arms[side < 0 ? 1 : 0].position),
  )
  const hold = 1 - T.MathUtils.smoothstep(stretch, 0.588, 0.77)
  for (const [w, j, goal] of [
    [adult, side, target],
    [kid, -side, small],
  ]) {
    const relaxed = V(0.268 * j, 0.864, 0.091 + 0.116 * c(w.phase * 6.28))
    reach(w, j, relaxed.lerp(goal, hold))
  }
  const knot = kid.balloon.position.set(0.352 * side, 1.162 + 0.043 * s(3 * t), 0.326)
  reach(kid, side, knot)
  kid.balloon.rotation.set(
    -0.23 - 0.065 * air.gust.value * s(1.9 * t),
    0,
    -side * (0.167 + 0.083 * s(t * 2.62)),
  )
}
export function suitcase(w, solid, side, tint) {
  const bag = solid(w.group, (b) => {
    for (const j of [-1, 1]) {
      b.rod('#d9e8e9', [j * 0.079, 0.56, 0], [j * 0.079, 0.988, 0], 0.012)
      b.rod(iron, [j * 0.145, 0, -0.021], [j * 0.183, 0, -0.021], 0.048)
      b.rod(gold, [j * 0.182, 0, -0.021], [j * 0.187, 0, -0.021], 0.022)
    }
    b.rod(iron, [-0.104, 0.99, 0], [0.104, 0.99, 0], 0.022)
    b.box(iron, 0, 0.312, 0, 0.399, 0.533, 0.225)
    for (const j of [-1, 1]) {
      b.box(tint, 0, 0.312, j * 0.069, 0.391, 0.524, 0.116)
      for (let n = -2; n <= 2; n++)
        b.rod(tint, [n * 0.066, 0.104, j * 0.123], [n * 0.066, 0.511, j * 0.123], 0.016)
      for (const h of [0.091, 0.535]) b.box('#623932', 0, h, j * 0.129, 0.396, 0.028, 0.023)
    }
    b.box('#efe4cb', 0.083, 0.478, -0.148, 0.109, 0.066, 0.013, [0, 0, -0.19])
    b.box('#d94532', 0.083, 0.49, -0.156, 0.098, 0.018, 0.009, [0, 0, -0.19])
    b.ball('#ffb224', -0.081, 0.21, -0.145, 0.052, 0.052, 0.008)
    b.box(iron, 0, 0.59, 0, 0.182, 0.046, 0.048)
  })
  solid(w.group, (b) => b.ao(0.376 * side, -0.55, 0.55, 0.44))
  return (clock) => {
    const a = 0.39 + 0.041 * c(2 * w.phase * 6.283),
      grip = V(0, 0.99, 0)
    bag.position.set(side * 0.376, 0.054, -0.578)
    bag.rotation.x = a
    grip.applyQuaternion(bag.quaternion).add(bag.position)
    reach(w, side, grip, V(side * 0.14, -0.27, -1))
    w.neck.rotation.y += side * 0.46 * Math.max(0, s(clock * 0.84)) ** 6
    w.neck.rotation.x += 0.2 * Math.max(0, s(clock * 0.84)) ** 6
  }
}
// A distant walker costs three draws. The legs still follow the same planted
// shoes as the full model, including on the steps and curved sections.
export function silhouette(scene, solid, w, palette) {
  const [skin, hair, shirt, dress, shorts] = palette
  const coat = w.skirt ? dress : shirt
  const upper = solid(scene, (b) => {
    for (const j of [-1, 1]) {
      b.rod(skin, [j * 0.196, 1.386, 0], [j * 0.251, 0.841, 0.081], 0.068, 0.046)
      if (!w.skirt) b.rod(coat, [j * 0.216, 1.421, 0], [j * 0.24, 1.226, 0], 0.078)
    }
    b.cyl(w.skirt ? dress : shorts, 0, 0.782, 0, w.skirt ? 0.295 : 0.193, 0.462, 0.173)
    b.cyl(coat, 0, 1.203, 0, 0.172, 0.475, w.skirt ? 0.175 : 0.229)
    b.rock(skin, 0, 1.59, 0, 0.132, 0.18, 0.148, 0, true)
    b.rock(hair, 0, 1.695, -0.04, 0.141, 0.129, 0.15)
    if (w.skirt && w.index % 3 !== 2) b.cyl('#ffcb71', 0, 1.757, 0, 0.241, 0.046)
    if (w.balloon) {
      b.rod(cream, [w.side * 0.25, 0.973, 0], [w.side * 0.57, 2.77, -0.11], 0.014)
      b.rock('#ff334f', w.side * 0.57, 2.84, -0.11, 0.302, 0.384, 0.302, 0, true)
    }
    if (w.luggage) {
      b.box(
        w.index % 2 ? '#cf5237' : '#28aaa8',
        -w.side * 0.389,
        0.342,
        -0.441,
        0.377,
        0.567,
        0.251,
        [0.39, 0, 0],
      )
      b.rod(iron, [-w.side * 0.389, 0.61, -0.32], [-w.side * 0.376, 0.93, -0.175], 0.025)
    }
  })
  upper.scale.setScalar(w.scale)
  const legs = w.legs.map(() =>
    solid(upper, (b) => {
      b.rod(skin, [0, 0, 0], [0, -0.8, 0], 0.079, 0.044)
      b.rock(cream, 0, -0.816, 0.034, 0.064, 0.058, 0.127)
    }),
  )
  const dir = V(),
    down = V(0, -1, 0)
  return (eye) => {
    const distance = Math.hypot(w.x - eye.x, w.z - eye.z, eye.y || 0)
    const near = distance < (air.skyDetail.value === 0 ? 29 : 44)
    w.group.visible = w.active && near
    upper.visible = w.active && !near && distance < 240
    if (!upper.visible) return
    upper.position.copy(w.group.position)
    upper.rotation.y = w.yaw
    for (const [i, l] of w.legs.entries()) {
      const leg = legs[i]
      leg.position.copy(l.thigh.position)
      dir.subVectors(l.shoe.position, leg.position)
      leg.scale.y = dir.length() / 0.8
      leg.quaternion.setFromUnitVectors(down, dir.normalize())
    }
  }
}
