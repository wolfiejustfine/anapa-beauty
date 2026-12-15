import { Driver, parking } from '../src/drive.js'
import { lanePose, roadLength } from '../src/transit.js'
import { mapped } from '../src/geography.js'
import { blocked, boomLimit } from '../src/flight.js'
import { walkable } from '../src/walk.js'

export function checkDrive() {
  const traffic = window.crowd
  if (!mapped) return { pass: !traffic.driver && !document.querySelector('#toCar') }
  const errors = []
  const verify = (condition, name) => {
    if (!condition && !errors.includes(name)) errors.push(name)
  }
  const car = new Driver(),
    p = { ...parking },
    player = { keys: new Set(), ax: 0, az: 0 }
  const empty = () => ({ front: Infinity, rear: Infinity })
  const busy = () => ({ front: 3, rear: 2 })
  const streets = new Set()
  let samples = 0
  function frames(count, keys, gaps = empty) {
    player.keys = new Set(keys)
    for (let i = 0; i < count; i++) {
      car.step(p, 0.07, player, false, gaps)
      const eye = car.camera(false),
        chase = car.camera(true)
      verify(!blocked(eye), 'eye')
      verify(boomLimit({ x: car.x, y: 1.18, z: car.z }, chase) >= 0.999, 'chase line')
      verify(!blocked(chase) && Math.hypot(chase.x - car.x, chase.z - car.z) > 3, 'chase')
      verify(Math.abs(car.offset) <= 0.341 && car.speed <= 11.01 && car.speed >= -3.01, 'limits')
      streets.add(car.street)
      samples++
    }
  }
  verify(car.board(p), 'board')
  car.step(p, 0, player)
  verify(car.speed === 0 && car.meters === 0 && car.at === 0, 'zero-duration first frame')
  frames(20, ['KeyW', 'KeyD'])
  verify(car.speed > 4 && car.offset > 0.2, 'accelerate and steer')
  frames(19, ['Space'])
  verify(car.speed === 0, 'brake')
  frames(6, ['KeyS'])
  verify(car.speed < 0, 'reverse')
  frames(110, ['KeyW'], busy)
  verify(car.entry && !car.speed && !car.committed, 'wait at junction')
  frames(63, ['KeyW'])
  verify(!car.entry && car.speed > 0 && !car.turn(p, empty), 'join traffic')
  car.halt()
  verify(!car.turn(p, busy), 'occupied opposite lane')
  car.leave(p)
  const [x, z] = walkable(p.x, p.z)
  verify(
    !car.active && !blocked(p) && Math.hypot(x - p.x, z - p.z) < 0.02 && car.board(p),
    'leave and return',
  )
  frames(420, ['KeyW'])
  verify(car.at > roadLength - 5 && !car.speed && car.turn(p, empty), 'turn at Protapova')
  frames(852, ['KeyW'])
  verify(car.at < 5 && !car.speed && streets.size === 4, 'drive back')
  for (let d = 0; d < 165; d++) {
    const { x, z } = lanePose(d, 1, -1.39)
    verify(Math.abs(z + 139.3 + ((x - 86.16) * 1.7) / 173.5) < 0.2, 'Kirova centre')
  }
  // Exercise the real cars and both directions, including a stationary lead vehicle.
  const snapshot = { ...traffic.driver },
    d = traffic.driver
  let minGap = Infinity
  try {
    d.home()
    Object.assign(p, parking)
    d.board(p)
    for (let i = 0; i < 1950; i++) {
      player.keys = new Set([i >= 225 && i < 346 ? 'Space' : 'KeyW'])
      traffic.step(i * 0.05, 0.05, { ...p, driving: true })
      d.step(p, 0.05, player)
      for (const a of traffic.transit.cars) minGap = Math.min(minGap, Math.hypot(a.x - d.x, a.z - d.z))
    }
    verify(minGap > 2.1, 'traffic clearance')
    verify(d.at > roadLength - 5, 'reach end in traffic')
  } finally {
    Object.assign(d, snapshot)
  }
  return { pass: !errors.length, errors, samples, minGap, roadLength, streets: [...streets] }
}
