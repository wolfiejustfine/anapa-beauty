import { mapped } from '../src/geography.js'
import { Walker } from '../src/walk.js'
import { Driver, parking } from '../src/drive.js'
import { clearFooting } from '../src/roam.js'
import { site } from '../src/site.js'
import { nearBody, overlaps } from '../src/manual-drive.js'

export function checkRoam() {
  const failures = []
  const verify = (ok, msg) => {
    if (!ok) failures.push(msg)
  }
  const w = new Walker(true)
  function walk(p, key, n, driver) {
    w.reset()
    w.keys.add(key)
    const world = { people: [], riders: [], driver }
    for (let i = 0; i < n; i++) w.advance(p, 0.05, world)
  }
  const first = { ...site.promenade }
  walk(first, 'KeyW', 20)
  verify(Math.hypot(first.x - site.promenade.x, first.z - site.promenade.z) > 1, 'promenade')
  if (!mapped) return { pass: !failures.length, failures }
  const car = new Driver(),
    p = { ...parking }
  verify(car.manual && car.board(p), 'manual by default')
  const controls = { keys: new Set(), ax: 0, az: 0 }
  function drive(keys, n) {
    controls.keys = new Set(keys)
    for (let i = 0; i < n; i++) car.step(p, 0.04, controls)
  }
  drive([], 60)
  verify(car.speed === 0 && car.meters === 0, 'no automatic acceleration')
  car.leave(p)
  walk(p, 'ArrowUp', 38, car)
  walk(p, 'ArrowRight', 52, car)
  verify(p.x > 46.5 && p.z > -26.7, 'cross under canopy in front of parked car')
  verify(!clearFooting(46.58, -25.66), 'solid tree trunk')
  walk(p, 'ArrowLeft', 33, car)
  verify(car.board(p), 'return from opposite sidewalk')
  drive(['ArrowDown'], 30)
  verify(car.x < 41 && car.speed < 0, 'reverse from parking')
  drive(['Space'], 12)
  verify(car.speed === 0, 'brake')
  drive(['ArrowUp', 'ArrowLeft'], 17)
  verify(car.yaw > 1.7 && car.speed > 0, 'left steering')
  drive([], 35)
  verify(car.speed === 0, 'coast to stop')
  for (const sign of [-1, 1]) {
    car.home()
    Object.assign(p, parking)
    car.board(p)
    controls.keys.clear()
    controls.az = -0.43
    let finish = false
    for (let i = 0; i < 620; i++) {
      const delta = (Math.PI * 0.5 - car.yaw) * sign
      if (delta > 1.33) finish = true
      controls.ax = finish
        ? Math.max(-0.55, Math.min(0.55, sign * (Math.PI * 0.5 - delta) * 1.6))
        : car.x >= (sign === 1 ? 75 : 76)
          ? sign
          : 0
      car.step(p, 0.02, controls)
    }
    verify((car.z + 30) * sign > 11 && car.street === 'Лечебная', 'turn ' + sign)
  }
  car.home()
  Object.assign(p, parking)
  car.board(p)
  controls.ax = controls.az = 0
  drive(['KeyW'], 200)
  verify(car.x > 85 && Math.abs(car.z + 30) < 0.2, 'straight across junction')
  car.halt()
  car.leave(p)
  verify(clearFooting(p.x, p.z) && !car.touches(p.x, p.z) && car.canBoard(p), 'driver door')
  const door = { ...p }
  walk(p, 'KeyW', 12, car)
  verify(Math.hypot(p.x - door.x, p.z - door.z) > 0.85 && car.canBoard(p), 'step forward and reboard')
  Object.assign(p, door, { yaw: Math.atan2(door.x - car.x, door.z - car.z) })
  walk(p, 'KeyW', 35, car)
  verify(!car.touches(p.x, p.z) && p.z < car.z, 'solid car')
  walk(p, 'ArrowRight', 37, car)
  walk(p, 'ArrowUp', 40, car)
  verify(p.z > car.z + 1.3, 'walk round car')
  verify(!clearFooting(48, -34.5), 'solid facade')
  const crossing = { x: 57, z: -33.95, yaw: Math.PI }
  walk(crossing, 'KeyW', 87)
  verify(crossing.z > -27, 'cross Krepostnaya')
  verify(nearBody(car.x, car.z, car, car.yaw) && overlaps(car, car.x + 1, car.z, 0), 'vehicle footprint')
  return { pass: !failures.length, failures }
}
