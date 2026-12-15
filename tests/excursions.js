import { mapped } from '../src/geography.js'
import { visitPose, visitClear, moveInside, insidePosition } from '../src/interiors.js'
import { tours, passport } from '../src/excursions.js'

export function checkExcursions() {
  const failures = []
  const check = (test, detail) => {
    if (!test) failures.push(detail)
  }
  const memory = new Map()
  const storage = () => ({ getItem: (key) => memory.get(key), setItem: (key, v) => memory.set(key, v) })
  const pass = passport(storage)
  pass.mark('day', 2)
  pass.mark('street', 3)
  check(passport(storage).progress('day').step === 2, 'resume day')
  check(passport(storage).progress('street').stamp, 'street stamp')
  memory.set([...memory.keys()][0], '{"day":{"step":-2},"street":{"step":"3"}}')
  check(!passport(storage).progress('day').step && !passport(storage).progress('street').step, 'invalid step')
  const fallback = passport(() => {
    throw Error('Storage disabled')
  })
  fallback.mark('street', 2)
  check(fallback.progress('street').step === 2, 'in-memory checkpoint')
  for (const id of ['excursionMode', 'excursions', 'visitTask'])
    check(!!document.getElementById(id) === mapped, id)
  if (!mapped) return { pass: !failures.length, failures }
  let samples = 0
  for (const room of ['hotel', 'museum', 'hall', 'terrace']) {
    const p = visitPose(room)
    const spot = tours.day.steps.find((s) => s.room === room)
    const at = () => spot.near(...insidePosition(room, p.x, p.z))
    check(visitClear(room, p) && !at(), room + ' spawn')
    if (room !== 'museum') {
      for (let i = 0; i < 110; i++) moveInside(room, p, -0.09 * Math.sin(p.yaw), -0.09 * Math.cos(p.yaw))
      check(visitClear(room, p) && at(), room + ' forward')
    } else {
      for (const stop of tours.street.steps) {
        const [x, z] = insidePosition(room, p.x, p.z)
        moveInside(room, p, stop.target[1] - z, x - stop.target[0])
        check(visitClear(room, p) && stop.near(...insidePosition(room, p.x, p.z)), stop.title)
      }
    }
    for (let i = 0; i < 3500; i++) {
      const a = Math.floor(i / 17) * 2.399963
      moveInside(room, p, Math.cos(a) * 0.35, Math.sin(a) * 0.35)
      samples++
      if (!visitClear(room, p)) {
        failures.push([room, i])
        break
      }
    }
  }
  // A diagonal leap from the entrance must not cross the bed or leave the balcony.
  const p = visitPose('hotel')
  moveInside(
    'hotel',
    p,
    Math.sin(p.yaw) * 1.6 + Math.cos(p.yaw) * 2,
    Math.cos(p.yaw) * 1.6 - Math.sin(p.yaw) * 2,
  )
  moveInside('hotel', p, -Math.sin(p.yaw) * 11, -Math.cos(p.yaw) * 11)
  const [u, v] = insidePosition('hotel', p.x, p.z)
  check(visitClear('hotel', p) && u < 0.96 && v > -3.54, 'furniture')
  return { pass: !failures.length, failures, samples }
}
