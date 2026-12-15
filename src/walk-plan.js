import { destinations } from './destinations.js'
import { mapped } from './geography.js'
import { itinerary, distance } from './directions.js'
import { site, walkingSpeed } from './site.js'

const places = new Map(destinations.map((place) => [place.key, place]))
export const sampleKeys = mapped ? ['promenade', 'terrace', 'museum'] : ['bike', 'promenade', 'sea']
export const walkStorageKey = 'anapa-beauty.walk.v1.' + (mapped ? 'geo' : 'art')
const known = (keys) => [...new Set(Array.isArray(keys) ? keys : [])].filter((k) => places.has(k))
const point = (p) =>
  p &&
  [p.x, p.z, p.yaw, p.pitch].every(Number.isFinite) &&
  Math.abs(p.x) < 3000 &&
  p.z > -1500 &&
  p.z < 1861 &&
  Math.abs(p.pitch) < 1.6
    ? { x: p.x, z: p.z, yaw: p.yaw, pitch: p.pitch }
    : null
const poseAt = ([x, z]) => ({ mode: 'walk', x, z })
export function walkTime(length) {
  const seconds = Math.round(length / walkingSpeed)
  if (seconds < 60) return seconds + ' с'
  const minutes = Math.round(seconds / 60)
  return minutes < 60
    ? minutes + ' мин'
    : Math.floor(minutes / 60) + ' ч' + (minutes % 60 ? ' ' + (minutes % 60) + ' мин' : '')
}

// A single ordered walk per layout. Save plain keys and the player's position, never route geometry.
export function createWalkPlan(getStorage = () => globalThis.localStorage) {
  let storage,
    source,
    temporary = false
  try {
    storage = getStorage()
    source = storage.getItem(walkStorageKey)
  } catch {
    temporary = true
  }
  let data
  try {
    data = JSON.parse(source)
  } catch {}
  const stars = new Set(known(data?.stars))
  let keys = known(data?.keys)
  let origin = point(data?.origin),
    checkpoint = point(data?.checkpoint)
  let count = Number.isInteger(data?.count) && data.count >= 0 && data.count <= keys.length ? data.count : 0
  if (!keys.length || keys.length !== data?.keys?.length || !origin || !checkpoint) {
    origin = checkpoint = null
    count = 0
  }
  function persist() {
    try {
      storage.setItem(walkStorageKey, JSON.stringify({ keys, stars: [...stars], origin, checkpoint, count }))
      temporary = false
    } catch {
      temporary = true
    }
  }
  function clearProgress() {
    count = 0
    origin = checkpoint = null
  }
  function edit(next) {
    const valid = known(next)
    if (keys.join() === valid.join()) return
    // Only an unchanged, already visited prefix can retain progress.
    if (count === keys.length || !valid.length || keys.slice(0, count).some((k, i) => valid[i] !== k))
      clearProgress()
    keys = valid
    persist()
  }
  function remember(p, force = false) {
    const next = point(p)
    if (!next || !keys.length || count === keys.length) return
    if (!origin) origin = next
    if (
      !force &&
      checkpoint &&
      distance([next.x, next.z], [checkpoint.x, checkpoint.z]) < 0.45 &&
      Math.abs(next.yaw - checkpoint.yaw) < 0.12 &&
      Math.abs(next.pitch - checkpoint.pitch) < 0.1
    )
      return
    checkpoint = next
    persist()
  }
  function arrive(p) {
    if (count >= keys.length) return
    checkpoint = point(p) || checkpoint
    count++
    persist()
  }
  function preview(pose) {
    if (!keys.length) return null
    const start = origin || (pose.mode === 'walk' ? pose : site.promenade)
    const legs = []
    let total = 0,
      remaining = 0
    let from = poseAt([start.x, start.z])
    for (let i = 0; i < keys.length; i++) {
      const place = places.get(keys[i])
      const leg = itinerary(from, place, 'walk')
      if (!leg) return null
      total += leg.length + leg.approach
      // On resuming, measure the unfinished leg from the saved position.
      const segment =
        i === count && checkpoint ? itinerary(poseAt([checkpoint.x, checkpoint.z]), place, 'walk') : leg
      if (!segment) return null
      const length = segment.length + segment.approach
      if (i >= count) remaining += length
      legs.push({ ...segment, metres: length })
      from = poseAt(leg.points.at(-1))
    }
    return {
      legs,
      total,
      remaining,
      count,
      points: legs.flatMap((l) => l.points),
      start: legs[Math.min(count, keys.length - 1)].start,
    }
  }
  return {
    get keys() {
      return keys.slice()
    },
    get size() {
      return keys.length
    },
    get checkpoint() {
      return checkpoint
    },
    get count() {
      return count
    },
    get complete() {
      return keys.length > 0 && count === keys.length
    },
    get next() {
      return places.get(keys[count])
    },
    get temporary() {
      return temporary
    },
    favorites: () => [...stars].map((k) => places.get(k)),
    favorite(key) {
      return stars.has(key)
    },
    toggleFavorite(key) {
      if (!places.has(key)) return
      if (stars.has(key)) stars.delete(key)
      else stars.add(key)
      persist()
    },
    edit,
    remember,
    arrive,
    preview,
    restart() {
      clearProgress()
      persist()
    },
  }
}
