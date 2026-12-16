import { southStreets } from './south-path.js'
import { roads } from './geography.js'
import { blocked } from './flight.js'
import { clamp } from './site.js'

// Only the paved carriageways. Never use a walking path as a road connector.
const names = {
  38627134: 'Лечебная',
  174296421: 'Крепостная',
  178542523: 'Крепостная',
  174295376: 'Протапова',
  174295377: 'Протапова',
  112785156: 'Кирова',
}
const strips = [...roads, ...southStreets]
  .filter((r) => r.width > 4)
  .flatMap(({ p, width, id, name }) =>
    p.slice(1).map(([x, z], i) => {
      const [a, b] = p[i],
        u = x - a,
        v = z - b
      return { a, b, u, v, d: u * u + v * v, w: width / 2, name: name || names[id] || 'Проезд' }
    }),
  )
function roadAt(x, z, closest = false) {
  if (x < 8) return ''
  let result = '',
    best = Infinity
  for (const { a, b, u, v, d, w, name } of strips) {
    const t = clamp(((x - a) * u + (z - b) * v) / d, 0, 1)
    const gap = (x - a - u * t) ** 2 + (z - b - v * t) ** 2
    if (gap < w * w && gap < best) {
      if (!closest) return name
      best = gap
      result = name
    }
  }
  return result
}
export const streetAt = (x, z) => roadAt(x, z, true) || 'Проезд'

// Separating axes of two oriented vehicle footprints. Also used by traffic
// approaching a player who has turned across a lane or stopped mid-junction.
export function overlaps(car, x, z, yaw, margin = 0) {
  const dx = x - car.x,
    dz = z - car.z
  if (dx * dx + dz * dz > (4.8 + margin) ** 2) return false
  const sin = Math.abs(Math.sin(car.yaw - yaw)),
    cos = Math.abs(Math.cos(car.yaw - yaw))
  const length = 1.93 + margin
  return (
    Math.abs(dx * Math.sin(car.yaw) + dz * Math.cos(car.yaw)) < 2.17 + length * cos + 0.9 * sin &&
    Math.abs(dx * Math.cos(car.yaw) - dz * Math.sin(car.yaw)) < 0.88 + length * sin + 0.9 * cos &&
    Math.abs(dx * Math.sin(yaw) + dz * Math.cos(yaw)) < length + 2.17 * cos + 0.88 * sin &&
    Math.abs(dx * Math.cos(yaw) - dz * Math.sin(yaw)) < 0.9 + 2.17 * sin + 0.88 * cos
  )
}
const parked = [19, 32].map((x) => ({ x, z: 52.53 - (x + 9.91) * 0.02492 }))
export function nearBody(x, z, body, yaw, extra = 0) {
  const dx = x - body.x,
    dz = z - body.z
  const forward = dx * Math.sin(yaw) + dz * Math.cos(yaw)
  return forward > -2.43 && forward < 2.43 + extra && Math.abs(dx * Math.cos(yaw) - dz * Math.sin(yaw)) < 1.14
}
export function nearTraffic(x, z, traffic) {
  return (
    parked.some((p) => nearBody(x, z, p, Math.PI / 2 + 0.025)) ||
    traffic.some((body) => nearBody(x, z, body.position, body.rotation.y))
  )
}
export function obstacle(p, traffic) {
  const sin = Math.sin(p.yaw),
    cos = Math.cos(p.yaw)
  for (const end of [-2.04, 0, 2.04])
    for (const side of [-0.82, 0.82]) {
      const x = p.x + sin * end + cos * side,
        z = p.z + cos * end - sin * side
      if (!roadAt(x, z)) return 'Край дороги'
      if (blocked({ x, y: 1.04, z })) return 'Препятствие'
    }
  for (const { x, z } of parked) if (overlaps(p, x, z, Math.PI / 2 + 0.025)) return 'Припаркованная машина'
  for (const body of traffic)
    if (overlaps(p, body.position.x, body.position.z, body.rotation.y)) return 'Машина рядом'
  return ''
}

// Ease the speed down in advance of a junction, but leave the choice of
// direction entirely to the driver. Collect shared ends and T junctions.
const junctions = []
for (const { a, b } of strips) {
  const count = strips.filter(({ a: x, b: z, u, v, d }) => {
    const t = clamp(((a - x) * u + (b - z) * v) / d, 0, 1)
    return (x + t * u - a) ** 2 + (z + t * v - b) ** 2 < 1
  }).length
  if (count >= 3 && !junctions.some(([x, z]) => Math.hypot(x - a, z - b) < 1)) junctions.push([a, b])
}
function speedLimit(car) {
  let limit = 11
  for (const [x, z] of junctions) {
    const dist = Math.hypot(car.x - x, car.z - z)
    if (dist < 22) limit = Math.min(limit, 4.7 + Math.max(0, dist - 7) * 0.5)
  }
  return limit
}
function approach(x, target, delta) {
  return x + clamp(target - x, -delta, delta)
}

// Use the very same rear axle and steering lock for the parking marks.
export function steeringPose(car, steer, travel) {
  const yaw = car.yaw + (Math.tan(steer) * travel) / 2.4
  const mid = (yaw + car.yaw) / 2
  return {
    x: car.x + travel * Math.sin(mid) + 1.2 * (Math.sin(yaw) - Math.sin(car.yaw)),
    z: car.z + travel * Math.cos(mid) + 1.2 * (Math.cos(yaw) - Math.cos(car.yaw)),
    yaw,
  }
}

// Integrate about the rear axle. The front wheels and steering wheel use the
// very same steering angle, including while stationary or in reverse.
export function manualStep(car, h, gas, turn, brake, traffic) {
  const speed = Math.abs(car.speed)
  const angle = 0.59 / (1 + 0.012 * speed * speed)
  car.steer = approach(car.steer, -turn * angle, (turn ? 1.64 : 2.65) * h)
  const target = brake
    ? 0
    : car.creep
      ? gas * 1.35
      : gas < 0
        ? gas * 3.5
        : Math.min(gas * 11, speedLimit(car))
  const acceleration = brake ? 11 : !gas ? 4.8 : car.speed * gas < 0 ? 7 : Math.abs(target) < speed ? 5 : 3.85
  const next = approach(car.speed, target, acceleration * h)
  car.braking = !!brake || Math.abs(next) < speed
  if (!next) {
    car.speed = 0
    return
  }
  const travel = next * h
  const pose = steeringPose(car, car.steer, travel)
  const hit = obstacle(pose, traffic)
  if (hit) {
    car.speed = 0
    car.braking = true
    car.reason = hit + (next > 0 ? ' · Сдайте назад' : ' · Езжайте вперёд')
    return
  }
  Object.assign(car, pose)
  car.entry = false
  car.reason = ''
  car.speed = next
  car.meters += Math.abs(travel)
  car.spin += travel / 0.315
}
