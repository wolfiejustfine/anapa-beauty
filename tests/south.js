import { mapped } from '../src/geography.js'
import { destinations } from '../src/destinations.js'
import { itinerary } from '../src/directions.js'
import { Ride, approach } from '../src/ride.js'
import { Walker } from '../src/walk.js'
import { pointOfInterest } from '../src/stories.js'
import { Driver, parking } from '../src/drive.js'
import { openGround } from '../src/roam.js'
import { blocked } from '../src/flight.js'
import { southStreets } from '../src/south-path.js'
import { southHouses, fountain } from '../src/south-data.js'
import { axis, rail, cliff, garden } from '../src/site.js'

// Drive with the same analogue controls as the touch stick. Aim along the
// route from the rear axle, easing into turns instead of snapping to a lane.
function simulate(path) {
  const car = new Driver(),
    p = { ...parking }
  car.board(p)
  const input = { keys: new Set(), az: -0.424, ax: 0 }
  const streets = new Set()
  let reached = false
  for (let k = 0; k < 20000; k++) {
    let x = car.x - 1.2 * Math.sin(car.yaw),
      z = car.z - 1.2 * Math.cos(car.yaw)
    if (Math.hypot(car.x - path.at(-1)[0], car.z - path.at(-1)[1]) < 4.2) {
      reached = true
      break
    }
    let best = Infinity,
      at
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1],
        [u, v] = path[i]
      const len = Math.hypot(u - a, v - b)
      if (len < 0.001) continue
      const f = Math.min(1, Math.max(0, ((x - a) * (u - a) + (z - b) * (v - b)) / (len * len)))
      const m = a + (u - a) * f,
        n = b + (v - b) * f
      const d = Math.hypot(x - m, z - n)
      if (d < best) {
        best = d
        at = [i, m, n]
      }
    }
    let [i, a, b] = at,
      look = 5.1
    while (i < path.length) {
      const [u, v] = path[i++],
        len = Math.hypot(u - a, v - b)
      if (len > look) {
        a += ((u - a) * look) / len
        b += ((v - b) * look) / len
        break
      }
      look -= len
      a = u
      b = v
    }
    const turn = Math.atan2(a - x, b - z) - car.yaw
    const steer = Math.atan2(4.8 * Math.sin(turn), Math.hypot(a - x, b - z))
    input.ax = -Math.sign(steer) * (0.12 + 0.88 * Math.min(1, Math.abs(steer) * 1.96))
    car.step(p, 0.05, input)
    if (car.reason) break
    streets.add(car.street)
  }
  car.leave(p)
  return {
    reached,
    streets: [...streets],
    x: car.x,
    z: car.z,
    reason: car.reason,
    meters: car.meters,
    exit: openGround(p.x, p.z) && car.canBoard(p),
  }
}
export function checkSouth() {
  if (!mapped) return { pass: !destinations.some((d) => d.key === 'grove') }
  const failures = new Set()
  const check = (ok, name) => {
    if (!ok) failures.add(name)
  }
  const start = { mode: 'mini' }
  const trips = {}
  const bike = new Ride(),
    p = approach(),
    rider = new Walker()
  const traffic = { riders: [], people: [], bike }
  check(bike.board(p, traffic), 'mount bicycle')
  // Turn around on the spot, then follow the bends as far as the crossing.
  for (const [keys, frames] of [
    [['KeyD'], 30],
    [['KeyW', 'ShiftLeft'], 2300],
  ]) {
    rider.keys = new Set(keys)
    for (let i = 0; i < frames; i++) bike.step(p, 0.09, rider, traffic, false)
  }
  check(
    p.z > 1248 && bike.speed === 0 && bike.leave(p, traffic) && openGround(p.x, p.z),
    'transfer from bicycle',
  )
  for (const key of ['grove', 'headland']) {
    const place = destinations.find((d) => d.key === key)
    check(pointOfInterest(place.walk[1], place.walk[0]) === place.story, 'story ' + key)
    for (const mode of ['walk', 'bike', 'car']) {
      const trip = itinerary(start, place, mode)
      check(trip && (mode === 'walk' || trip.foot), 'transfer ' + key + mode)
      if (!trip) continue
      if (mode === 'car') {
        const drive = (trips[key] = simulate(trip.points))
        check(drive.reached && drive.exit, 'drive ' + key)
        check(drive.streets.includes('Ивана Голубца'), 'street names')
      }
      for (const route of [trip, trip.foot]) {
        if (!route) continue
        const { points } = route
        for (let i = 1; i < points.length; i++) {
          const [a, b] = points[i - 1],
            [u, v] = points[i]
          const n = Math.ceil(Math.hypot(u - a, v - b) * 2)
          for (let j = 0; j < n; j++) {
            const x = a + ((u - a) * j) / n,
              z = b + ((v - b) * j) / n
            if (z > 215)
              check(openGround(x, z), 'route ' + key + ' ' + mode + ' ' + Math.round(x) + ',' + Math.round(z))
          }
        }
      }
    }
  }
  for (const { p, name } of southStreets) {
    for (let i = 1; i < p.length; i++) {
      const [a, b] = p[i - 1],
        [u, v] = p[i],
        L = Math.hypot(u - a, v - b)
      for (let j = 0; j <= L; j += 0.55) {
        const x = a + ((u - a) * j) / L,
          z = b + ((v - b) * j) / L
        for (const e of [0, 0.85, -0.85])
          if (blocked({ x: x + ((v - b) * e) / L, z: z - ((u - a) * e) / L, y: 1.04 }))
            failures.add(name + ' ' + Math.round(x) + ',' + Math.round(z))
      }
    }
  }
  for (let z = 376; z <= 1248; z += 0.4)
    check(cliff(z) < rail(z) && rail(z) < axis(z) && axis(z) < garden(z), 'coast ' + Math.round(z))
  check(openGround(...fountain), 'flush fountain')
  check(new Set(southHouses.map(([id]) => id)).size === southHouses.length, 'distinct footprints')
  return { pass: failures.size === 0, failures: [...failures].slice(0, 15), trips }
}
