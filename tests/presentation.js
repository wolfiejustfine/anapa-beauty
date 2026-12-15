import { stops, duration, indexOfStop, tourCamera } from '../src/tour.js'
import { site } from '../src/site.js'
import { mapped } from '../src/geography.js'
import { blocked } from '../src/flight.js'
import { viewpoint } from '../src/free-flight.js'

export function checkPresentation() {
  const failures = []
  const high = viewpoint('light'),
    low = { ...site.promenade, y: site.eye }
  const sample = tourCamera(high, low)
  const check = (v, name) => {
    if (!v && !failures.includes(name)) failures.push(name)
  }
  check(stops.length === (mapped ? 8 : 3), 'count')
  check(stops.length * duration === (mapped ? 60 : 22.5), 'duration')
  check(indexOfStop('unknown') === 0, 'unknown')
  check(document.title === 'Анапа. Красиво', 'brand')
  check(!!document.getElementById('parked') === mapped, 'car availability')
  for (const [index, [id]] of stops.entries()) {
    check(indexOfStop(id) === index, id + ' link')
    for (let i = 0; i <= 120; i++) {
      const a = sample(index, i / 120)
      check([a.x, a.y, a.z, a.pitch, a.yaw, a.fov].every(Number.isFinite), id + ' pose')
      check(!blocked(a), id + ' geometry')
      check(a.fov >= 18 && a.fov < 90, id + ' lens')
    }
    check(!blocked(sample(index, 0, true)), id + ' panorama')
  }
  const landed = sample(0, 1)
  check(Math.hypot(landed.x - low.x, landed.y - low.y, landed.z - low.z) < 0.001, 'descent')
  return { pass: failures.length === 0, failures }
}
