import { mapped } from '../src/geography.js'
import { destinations, groups } from '../src/destinations.js'
import { by, distance, itinerary, direction } from '../src/directions.js'

export function checkAtlas() {
  const failures = []
  const check = (v, name) => {
    if (!v) failures.push(name)
  }
  const mini = { mode: 'mini' }
  const at = ([x, z], mode) => ({
    x,
    z,
    yaw: 0,
    mode: 'walk',
    driving: mode === 'car',
    riding: mode === 'bike',
  })
  const keys = new Set(destinations.map((p) => p.key))
  check(keys.size === destinations.length && keys.size === (mapped ? 26 : 3), 'places')
  for (const place of destinations) {
    check(
      place.title && place.text && place.picture && groups[place.group] && place.pin.every(Number.isFinite),
      place.key,
    )
    for (const mode of Object.keys(by)) {
      const name = place.key + ' ' + mode
      const path = itinerary(mini, place, mode)
      check(!!path === !!place[mode], name + ' availability')
      if (!path) continue
      check(path.points.length >= 2 && Number.isFinite(path.length + path.approach), name + ' length')
      const end = path.points.at(-1)
      const last = path.foot || path
      check(distance(last.points.at(-1), place.walk) <= 8, name + ' final position')
      const zero = itinerary(at(end, mode), place, mode)
      check(
        zero && zero.length < 0.001 && direction(at(end, mode), zero).arrived,
        name + ' same start and end',
      )
      if (zero)
        check(
          Number.isFinite(direction(at([end[0] + 10, end[1]], mode), zero).remaining),
          name + ' returning',
        )
      check(direction(at(end, mode), path).arrived, name + ' arrival')
      if (path.foot)
        check(
          path.foot.length + path.foot.approach > 0 && Number.isFinite(path.foot.approach),
          name + ' transfer',
        )
      for (const from of destinations.filter((p) => p[mode])) {
        const pose = at(from[mode], mode)
        const route = itinerary(pose, place, mode)
        check(route?.here && Number.isFinite(direction(pose, route).remaining), from.key + ' to ' + name)
      }
    }
  }
  if (mapped) {
    const get = (key, mode) =>
      itinerary(
        mini,
        destinations.find((p) => p.key === key),
        mode,
      )
    check(!get('pier', 'car') && !get('pier', 'bike'), 'pedestrian pier')
    check(get('port', 'bike')?.foot?.length > 100, 'port descent on foot')
    check(get('museum', 'car')?.foot?.length > 10, 'park outside museum')
  }
  return { pass: failures.length === 0, failures }
}
