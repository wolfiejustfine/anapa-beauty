import { journal, poseOf } from '../src/journey.js'
import { T } from '../src/kit.js'
import { site, level } from '../src/site.js'
import { mapped } from '../src/geography.js'
import { seats, seatNearby } from '../src/rest.js'
import { wardrobe } from '../src/wardrobe.js'
import { Driver, parking } from '../src/drive.js'
import { steeringPose } from '../src/manual-drive.js'
import { Ride, approach, fits } from '../src/ride.js'
import { followCamera } from '../src/follow-camera.js'
import { blocked } from '../src/flight.js'

export function checkJourney() {
  const failures = []
  let checks = 0
  const check = (name, value) => {
    checks++
    if (!value) failures.push(name)
  }
  const values = new Map()
  let writes = 0
  const storage = () => ({
    getItem: (key) => values.get(key),
    setItem: (key, v) => {
      writes++
      values.set(key, v)
    },
  })
  const book = journal(true, storage)
  const first = { mode: 'walk', point: poseOf(site.promenade) }
  book.save(first)
  book.save(first)
  check('deduplicate', writes === 1)
  check('separate layouts', journal(false, storage).current === null)
  book.save({ ...first, point: poseOf(parking) })
  check('reopen', journal(true, storage).current.point.z === parking.z)
  for (const bad of [
    '{',
    JSON.stringify({ ...first, version: 999 }),
    JSON.stringify({ ...first, version: 1, point: { ...first.point, x: null } }),
  ]) {
    values.set('anapa.journey.city', bad)
    check('recover', journal(true, storage).current?.point.z === first.point.z)
  }
  const denied = () => {
    throw new Error('restricted')
  }
  for (const unavailable of [denied, () => ({ getItem: () => null, setItem: denied })]) {
    const memory = journal(true, unavailable)
    memory.save(first)
    check('local fallback', !memory.available && memory.current?.mode === 'walk')
  }
  for (const [i, [x, z]] of seats.entries()) {
    check('aisle ' + i, seatNearby({ x: x - 1.42, z }) === i)
    check('back ' + i, seatNearby({ x: x + 0.88, z }) === -1)
  }
  const bike = new Ride(),
    p = approach(),
    traffic = { riders: [], people: [], port: [] }
  check('mount', bike.board(p, traffic) && fits(bike.x, bike.z, bike.yaw))
  const before = JSON.stringify(bike)
  const spot = bike.approach(traffic)
  check('survey', spot && JSON.stringify(bike) === before)
  check(
    'dismount',
    bike.leave(p, traffic) && p.x === spot.x && p.z === spot.z && !bike.docked && !bike.riding,
  )
  const outfit = wardrobe({ shirt: 'bad', hat: false, shoulder: 15 })
  check('validate outfit', outfit.value.shirt === '#087caa' && !outfit.value.hat && !outfit.value.shoulder)
  const scene = new T.Scene(),
    rig = followCamera(scene, traffic, outfit.dress)
  const pigment = (hex) => {
    const target = new T.Color(hex)
    let found = false
    scene.traverse((o) => {
      const a = o.geometry?.attributes.color
      if (!a || found) return
      for (let i = 0; i < a.count; i++)
        if (
          Math.abs(a.getX(i) - target.r) + Math.abs(a.getY(i) - target.g) + Math.abs(a.getZ(i) - target.b) <
          1e-5
        ) {
          found = true
          break
        }
    })
    return found
  }
  outfit.change({ shirt: '#cd3b37' })
  check('changed mesh', pigment('#cd3b37') && !pigment('#087caa'))
  outfit.change({ shirt: '#087caa' })
  check('restore mesh', pigment('#087caa') && !pigment('#cd3b37'))
  const anchor = { ...site.promenade, y: level(site.promenade.z) + site.eye }
  for (const side of [-1, 1]) {
    rig.setShoulder(side)
    rig.restoreZoom(2.9)
    let view
    for (let i = 0; i < 36; i++) view = rig.update(anchor, 0.03, 0, 0, true)
    check('shoulder ' + side, rig.state.offset * side > 0.5 && !blocked(view) && rig.state.zoom === 2.9)
  }
  if (mapped) {
    const car = new Driver(),
      driver = { ...parking },
      keys = new Set(['KeyW', 'ShiftLeft']),
      controls = { keys, ax: 0, az: 0 }
    const run = (n) => {
      for (let i = 0; i < n; i++) car.step(driver, 0.02, controls)
    }
    check('manual', car.board(driver) && car.manual)
    run(75)
    check('precision', car.speed > 1 && car.speed <= 1.35)
    car.togglePark()
    run(15)
    const { x, z } = car
    run(32)
    check('hold', car.x === x && car.z === z && car.speed === 0 && car.handbrake)
    car.togglePark()
    keys.delete('KeyW')
    keys.add('KeyS')
    run(32)
    check('reverse', car.x < x && car.reverse > 0.9)
    const guide = steeringPose(car, car.steer, car.speed * 0.02)
    run(1)
    check('guide matches car', Math.hypot(car.x - guide.x, car.z - guide.z) < 1e-6)
    check('exit', car.leave(driver) && car.canBoard(driver))
    const again = new Driver()
    again.restore(car)
    check(
      'restore parked',
      again.x === car.x && again.z === car.z && again.handbrake && !again.speed && !again.active,
    )
    again.restore({ x: -750, z: 24, yaw: 0 })
    check('reject sea', again.entry && again.x !== -750)
  }
  return { pass: failures.length === 0, checks, failures }
}
