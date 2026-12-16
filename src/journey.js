// A checkpoint belongs to a single geography. Never persist scene objects or input state.
export function poseOf({ x, z, yaw, pitch, fov }) {
  return { x, z, yaw, pitch, fov }
}
export const validPoint = (p) =>
  !!p &&
  [p.x, p.z, p.yaw].every(Number.isFinite) &&
  Math.abs(p.x) < 10000 &&
  Math.abs(p.z) < 10000 &&
  Math.abs(p.yaw) < 1e6
const validPose = (p) =>
  validPoint(p) &&
  Number.isFinite(p.pitch) &&
  Math.abs(p.pitch) < 1.6 &&
  Number.isFinite(p.fov) &&
  p.fov >= 22 &&
  p.fov <= 110

function readRecord(value) {
  try {
    const data = JSON.parse(value)
    if (
      data?.version !== 1 ||
      !validPose(data.point) ||
      !['walk', 'car', 'bike', 'room', 'seat'].includes(data.mode)
    )
      return null
    if (data.mode === 'room' && !validPose(data.outside)) return null
    return data
  } catch {
    return null
  }
}

export function journal(mapped, getStore = () => window.localStorage) {
  const key = 'anapa.journey.' + (mapped ? 'city' : 'art'),
    backup = key + '.previous'
  let store,
    current = null,
    previous = null,
    encoded = '',
    available = false
  try {
    store = getStore()
    const primary = readRecord(store.getItem(key))
    previous = readRecord(store.getItem(backup))
    current = primary || previous
    encoded = current ? JSON.stringify(current) : ''
    available = true
  } catch {
    /* Continue in memory when the browser denies access. */
  }
  return {
    get current() {
      return current
    },
    get previous() {
      return previous
    },
    get outfit() {
      if (current) return current.outfit
      try {
        return JSON.parse(store.getItem(key + '.outfit'))
      } catch {
        return null
      }
    },
    saveOutfit(value) {
      if (current) {
        this.save({ ...current, outfit: value })
        return
      }
      try {
        store.setItem(key + '.outfit', JSON.stringify(value))
      } catch {
        available = false
      }
    },
    get available() {
      return available
    },
    save(snapshot) {
      const next = JSON.stringify({ ...snapshot, version: 1 })
      if (next === encoded) return
      const record = readRecord(next)
      if (!record) return
      previous = current
      current = record
      try {
        if (encoded) store.setItem(backup, encoded)
        store.setItem(key, next)
        available = true
      } catch {
        available = false
      }
      encoded = next
    },
  }
}
