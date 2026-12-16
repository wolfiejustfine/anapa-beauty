import { overlaps, nearBody } from './manual-drive.js'
import { T, V, s, c, pi, cream, iron, tau } from './kit.js'
import { level, site, road } from './site.js'
import { air } from './climate.js'
import { sailor } from './regatta.js'
import { wave } from './sea.js'
import { mapped, lines } from './geography.js'
export { wave }

// Centre line in the same local metres as the underlying OSM road surfaces.
// Keep the long straight aligned with the asphalt as it approaches a tight bend.
function approachCorner([a, b]) {
  return [a, ...[18, 9].map((dx) => [b[0] + dx, b[1] + (dx * (a[1] - b[1])) / (a[0] - b[0])]), b]
}
const knots = mapped
  ? [
      ...approachCorner(lines[112785156].slice().reverse()),
      [81.84, -134.24],
      [79.52, -130.48],
      lines[38627134][5],
      [78.9, -117],
      ...lines[38627134].slice(1, 5).reverse(),
      [81.63, 44],
      [82.8, 47.5],
      [86, 48.73],
      [92, 48.91],
      ...lines[174295377].slice(1),
    ]
  : Array.from({ length: 99 }, (_, i) => [road(3 * i - 147), 3 * i - 147])
const centre = new T.CatmullRomCurve3(knots.map(([x, z]) => V(x, 0, z)))
centre.arcLengthDivisions = 1200
const length = centre.getLength()
const lanes = new Map()
const wrap = (x) => T.MathUtils.euclideanModulo(x, length)
let crossing = 0
if (mapped) {
  let best = Infinity
  for (let a = 0; a < length; a += 0.1) {
    const p = centre.getPointAt(a / length),
      dist = Math.hypot(p.x - 81.31, p.z - 39.97)
    if (dist < best) {
      best = dist
      crossing = a
    }
  }
}
// Distances increase from Kirova to Protapova. Each traffic lane has its own travel direction.
export const roadLength = length
export function lanePose(at, side, offset = 0) {
  const u = T.MathUtils.clamp(at / length, 0, 1)
  const p = centre.getPointAt(u),
    dir = centre.getTangentAt(u).multiplyScalar(side)
  return { x: p.x - dir.z * (1.39 + offset), z: p.z + dir.x * (1.39 + offset), yaw: Math.atan2(dir.x, dir.z) }
}
export function laneGaps(at, side) {
  let front = Infinity,
    rear = Infinity
  for (const d of lanes.get(side) || []) {
    front = Math.min(front, wrap(d - side * at))
    rear = Math.min(rear, wrap(side * at - d))
  }
  return { front, rear }
}
export const bendSpeed = (at) =>
  Math.min(11, 3.8 + 0.25 * Math.min(Math.abs(at - crossing - 8), Math.abs(at - 182)))
export function drive(body, side, slot, count, driver) {
  driver?.watch(body)
  const d = mapped ? 1.39 : 1.75
  if (!lanes.has(side)) lanes.set(side, [])
  const lane = lanes.get(side)
  // Offset the streams so the first two vehicles do not arrive in lockstep.
  const shift = mapped ? (side === 1 ? 0.698 : 0.45) : side === 1 ? 0.87 : 0.42
  const origin = (side * length * (slot + shift)) / count
  let last = -1,
    rate = 1
  lane[slot] = wrap(origin)
  return (t, dt, eye) => {
    const travel = (t) => 4.4 * t + 1.17 * s(0.69 * t)
    if (last < 0 || t < last || t - last > 0.25 || !mapped) {
      lane[slot] = wrap(origin + travel(t))
      rate = 1
    } else {
      const at = lane[slot],
        gap = wrap(lane[(slot + side + count) % count] - at)
      const pedestrian =
        eye && !eye.driving && eye.y < 3 && Math.abs(eye.x - 81.31) < 11 && Math.abs(eye.z - 39.97) < 3
      const ahead = wrap(side * crossing - at)
      const stop = pedestrian && ahead > 3.9 ? ahead - 4.35 : Infinity
      const lead = driver?.obstacle(side)
      const behindPlayer = lead == null ? Infinity : wrap(side * lead - at) - 6.2
      const room = Math.max(0, Math.min(stop, gap - 6, behindPlayer))
      rate = Math.min(1, bendSpeed(wrap(side * at)) / 5.2, Math.sqrt(room / 4), rate + dt * 1.1)
      const next = wrap(at + Math.min(room, (travel(t) - travel(last)) * rate))
      const onFoot = eye && !eye.driving && eye.y > 0 && eye.y < 3
      if ((driver?.manual && !driver.entry) || onFoot) {
        const ahead = lanePose(wrap(side * next), side)
        if (
          (driver?.manual && !driver.entry && overlaps(driver, ahead.x, ahead.z, ahead.yaw, 0.42)) ||
          (onFoot && nearBody(eye.x, eye.z, ahead, ahead.yaw, 1.3))
        )
          rate = 0
        else lane[slot] = next
      } else lane[slot] = next
    }
    last = t
    const u = wrap(side * lane[slot]) / length
    const pos = centre.getPointAt(u),
      dir = centre.getTangentAt(u).multiplyScalar(side)
    const x = pos.x - dir.z * d,
      z = pos.z + dir.x * d
    body.position.set(x, level(z) - 0.016, z)
    const slope = (level(z + dir.z) - level(z - dir.z)) / 2
    body.rotation.set(-Math.atan(slope), Math.atan2(dir.x, dir.z), 0, 'YXZ')
  }
}
export function motorboat(scene, solid) {
  const cabin = solid(scene, (b) => {
    b.ball('#0d5572', 0, 0.19, 0, 1.22, 0.63, 3.54)
    b.ball(cream, 0, 0.49, 0, 1.255, 0.5, 3.62)
    b.ball('#13a8ae', 0, 0.48, 0, 1.27, 0.2, 3.66)
    b.box('#955d40', 0, 0.78, -0.55, 2.1, 0.1, 3.7)
    b.box(cream, 0, 1.16, 0.22, 1.91, 0.73, 2.56)
    b.box('#234863', 0, 1.43, 0.22, 1.95, 0.49, 2.61)
    b.box(cream, 0, 1.76, 0.05, 2.18, 0.16, 3.12)
    b.box('#ec5a30', 0, 1.86, 0.05, 2.07, 0.064, 3.06)
    b.box(iron, 0, 0.61, -3.04, 0.72, 1.04, 0.53)
    for (const j of [-1, 1]) {
      for (let k = -1; k <= 1; k++) b.box(cream, j * 0.978, 1.43, 0.22 + k * 1.25, 0.04, 0.5, 0.079)
      b.rod(cream, [j * 0.98, 0.73, -2], [j * 0.98, 1.16, -2], 0.03)
      b.rod(cream, [j * 0.98, 1.16, -2], [j * 0.98, 1.16, 2], 0.03)
      b.rod(cream, [j * 0.98, 1.16, 2], [0, 1.12, 3.1], 0.03)
      b.rod(cream, [j * 0.98, 0.73, 2], [j * 0.98, 1.16, 2], 0.03)
      b.hoop('#ff5c1f', j * 1.1, 1.05, -0.65, 0.298, 0.298, 0.082, pi / 2)
      b.ball(cream, j * 0.62, 1.981, 0.72, 0.127, 0.13, 0.127)
    }
    b.box('#185563', 0, 0.932, -1.91, 1.66, 0.214, 0.46)
    for (const j of [-1, 1])
      b.local(0.445 * j, 0.869, -1.9, pi + j * 0.25, () => {
        sailor(b, j > 0 ? '#ef5f3d' : '#f6b529')
        for (const side of [-1, 1]) {
          b.rod('#d69365', [side * 0.193, 0.61, 0], [side * 0.184, 0.235, 0.24], 0.061, 0.042)
          b.rod(iron, [side * 0.095, 0.215, 0.07], [side * 0.102, 0.173, 0.413], 0.092, 0.069)
          b.rod('#d69365', [side * 0.102, 0.173, 0.413], [side * 0.102, -0.101, 0.44], 0.067, 0.037)
          b.ball(cream, side * 0.102, -0.154, 0.483, 0.057, 0.044, 0.115)
        }
      })
    b.rod(iron, [0, 1.87, 0], [0, 2.85, 0], 0.025)
    b.ball(cream, 0, 2.51, 0, 0.15, 0.13, 0.15)
  })
  const lamps = new T.Mesh(new T.SphereGeometry(0.159, 10, 7), new T.MeshBasicMaterial({ color: '#ffdd88' }))
  lamps.position.set(0, 2.51, 0)
  cabin.add(lamps)
  const white = new T.MeshBasicMaterial({
    color: '#defcfe',
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  })
  const foam = new T.InstancedMesh(new T.CircleGeometry(1, 8).rotateX(-pi / 2), white, 216)
  foam.frustumCulled = false
  scene.add(foam)
  const m = new T.Matrix4(),
    v = V()
  const sweep = mapped ? 1.5 : 4
  const route = (z) => (mapped ? -72.6 : -30) + sweep * s(0.022 * z)
  return {
    position: cabin.position,
    update(t) {
      lamps.visible = air.lamps.value > 0.19
      const z = ((t * 4.85 + 95) % 400) - 200,
        x = route(z)
      cabin.position.set(x, site.sea + 0.03 + wave(x, z, t) * 0.68, z)
      cabin.rotation.set(
        -0.039 + 0.018 * s(2.42 * t),
        Math.atan(0.022 * sweep * c(0.022 * z)),
        0.032 * s(1.83 * t),
        'YXZ',
      )
      for (let i = 0; i < foam.count; i++) {
        const u = (i * 0.618034 + t * 0.183) % 1,
          Z = z - 1.7 - u * 26
        const width = i % 3 ? 0.69 + 6.6 * u : 1.55 * u
        const X = route(Z) + (i % 2 ? -1 : 1) * (width + 0.51 * s(i * 124)) + 0.23 * s(i + u * 13)
        const r = (0.69 + 0.38 * s(i * 43)) * (1 - u) * (0.82 + 0.18 * c(3 * t + i))
        m.makeScale(r * 0.77, 1, r * 1.51).setPosition(v.set(X, site.sea + 0.052 + wave(X, Z, t), Z))
        foam.setMatrixAt(i, m)
      }
      foam.instanceMatrix.needsUpdate = true
    },
  }
}
