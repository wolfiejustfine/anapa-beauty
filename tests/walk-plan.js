import { createWalkPlan, sampleKeys, walkStorageKey, walkTime } from '../src/walk-plan.js'
import { destinations } from '../src/destinations.js'
import { site, walkingSpeed } from '../src/site.js'
import { mapped } from '../src/geography.js'
import { itinerary } from '../src/directions.js'

export function checkWalkPlan() {
  const failures = []
  const check = (v, name) => {
    if (!v) failures.push(name)
  }
  const values = new Map()
  const memory = () => ({ getItem: (k) => values.get(k), setItem: (k, v) => values.set(k, v) })
  let plan = createWalkPlan(memory)
  check(walkStorageKey.endsWith(mapped ? 'geo' : 'art'), 'separate layouts')
  const mini = { mode: 'mini' }
  check(!plan.complete && !plan.preview(mini) && !plan.checkpoint, 'empty state')
  const [a, b, c] = sampleKeys
  plan.toggleFavorite(a)
  plan.toggleFavorite(b)
  plan.toggleFavorite(b)
  plan.toggleFavorite('unknown')
  plan.edit([a, b, a, c, 'unknown'])
  plan = createWalkPlan(memory)
  check(plan.keys.join() === sampleKeys.join(), 'ordered unique stops')
  check(plan.favorite(a) && plan.favorites().length === 1, 'favorites persisted')
  const result = plan.preview(mini)
  const first = itinerary(
    mini,
    destinations.find((p) => p.key === a),
    'walk',
  )
  check(
    result.legs.length === 3 && Math.abs(result.legs[0].metres - first.length - first.approach) < 0.01,
    'first leg',
  )
  check(
    result.total === result.remaining && result.total === result.legs.reduce((sum, l) => sum + l.metres, 0),
    'total',
  )
  check(walkTime(walkingSpeed * 45) === '45 с' && walkTime(walkingSpeed * 3900) === '1 ч 5 мин', 'time')
  plan.remember(site.promenade, true)
  const point = result.legs[0].points.at(-1)
  const p = { x: point[0], z: point[1], yaw: 0.4, pitch: 0.1 }
  plan.arrive(p)
  plan = createWalkPlan(memory)
  check(plan.next.key === b && plan.count === 1 && plan.checkpoint.x === p.x, 'resume at second stop')
  check(plan.preview(mini).remaining < result.total, 'distance remaining')
  plan.edit([a, c, b])
  check(plan.next.key === c && plan.count === 1, 'keep visited prefix')
  plan.arrive(p)
  plan.arrive(p)
  plan = createWalkPlan(memory)
  check(plan.complete && plan.count === 3 && !plan.next && plan.preview(mini).remaining === 0, 'finished')
  plan.restart()
  check(plan.count === 0 && !plan.complete && !plan.checkpoint && plan.keys.length === 3, 'restart')
  plan.edit(destinations.map((p) => p.key))
  check(
    plan.preview(mini).legs.every((l) => Number.isFinite(l.metres)),
    'all destinations reachable',
  )
  values.set(walkStorageKey, '{broken')
  check(createWalkPlan(memory).keys.length === 0, 'invalid record')
  values.set(
    walkStorageKey,
    JSON.stringify({ keys: [a, b], count: 1, origin: p, checkpoint: { ...p, x: 99999 } }),
  )
  check(!createWalkPlan(memory).checkpoint, 'invalid coordinates')
  const denied = createWalkPlan(() => {
    throw Error('disabled')
  })
  denied.edit(sampleKeys)
  denied.toggleFavorite(a)
  check(
    denied.temporary && denied.preview(mini).legs.length === 3 && denied.favorite(a),
    'in-memory fallback',
  )
  return { pass: failures.length === 0, failures }
}
