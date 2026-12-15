import { clamp, mix } from './site.js'
import { mapped } from './geography.js'
import { viewpoint } from './free-flight.js'
import { plan } from './flight.js'

// The same stops are accessible as a timed visit or a user-controlled lookout.
export const stops = [
  ['light', 'Анапский маяк'],
  ['surf', 'У кромки воды'],
  ...(mapped
    ? [
        ['bay', 'Малая бухта'],
        ['port', 'Морской порт'],
        ['fort', 'Русские ворота'],
        ['sails', 'Алые паруса'],
        ['beach', 'Центральный пляж'],
      ]
    : []),
  ['sea', 'Маяк со стороны моря'],
]
export const duration = 7.5
export const ease = (x) => x * x * (3 - 2 * x)
export const indexOfStop = (id) =>
  Math.max(
    0,
    stops.findIndex(([key]) => key === id),
  )
export function tourCamera(high, low) {
  const curve = plan(high, low)
  const yaw = low.yaw + Math.atan2(Math.sin(high.yaw - low.yaw), Math.cos(high.yaw - low.yaw))
  const poses = stops.map(([id]) => viewpoint(id))
  return (index, progress, panorama = false) => {
    if (index === 0 && panorama) return { ...low }
    if (index === 0 && curve) {
      const u = ease(clamp((progress - 0.06) / 0.74, 0, 1))
      const pos = curve.getPoint(u)
      return {
        ...pos,
        yaw: mix(yaw, low.yaw, u),
        pitch: mix(high.pitch, low.pitch, u) - 0.22 * Math.sin(Math.PI * u),
        fov: mix(high.fov, low.fov, u),
      }
    }
    const a = poses[index]
    if (panorama) return { ...a, fov: Math.max(a.fov, 56) }
    // Pan a stationary, verified camera. Never interpolate through a city block.
    const u = ease(progress)
    return {
      ...a,
      yaw: a.yaw + (u - 0.5) * a.fov * 0.0034,
      pitch: a.pitch + (u - 0.5) * 0.032,
      fov: a.fov * (1.09 - 0.15 * u),
    }
  }
}
