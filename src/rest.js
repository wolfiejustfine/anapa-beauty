import { V, pi, s, c } from './kit.js'
import { site, level, clamp } from './site.js'
import { mapped } from './geography.js'
import { resortSeats } from './district.js'
import { traveler } from './avatar.js'
import { position } from './residents.js'
import { boomLimit } from './flight.js'

export const seats = mapped ? [site.bench, ...resortSeats] : [site.bench]
export function seatNearby(p) {
  return seats.findIndex(([x, z]) => p.x < x - 0.64 && Math.hypot(p.x - x, p.z - z) < 2.9)
}
export function restCamera(scene, dress) {
  let seated, previous
  return {
    hide() {
      if (seated) seated.group.visible = false
    },
    view(p, t, seat, zoom, progress) {
      if (!seated) {
        seated = traveler(scene, true, dress)
        seated.group.scale.setScalar(1)
        seated.group.rotation.y = -pi / 2
      }
      // Plant the feet in front of the bench before lowering the hips.
      const k = progress * progress * (3 - 2 * progress)
      if (previous !== k) {
        position(
          seated,
          V(0, 0.944 - 0.369 * k, 0),
          0.32 * s(pi * k) - 0.055 * k,
          (j) => V(j * 0.15, 0.073, 0.04 + 0.5 * k + j * 0.07),
          (j) => V(j * (0.24 - 0.092 * k), 0.85 - 0.176 * k, 0.08 + 0.254 * k),
        )
        previous = k
      }
      const [x, z] = seats[seat],
        base = level(z)
      seated.group.position.set(x + 0.025 - 0.5 * (1 - k), base, z)
      seated.neck.rotation.set(0.04 * c(t * 0.001), 0.18 * s(t * 0.00065), 0)
      const yaw = p.yaw - 2.36,
        length = clamp(zoom * 0.81, 2, 4.6)
      const tilt = clamp(0.19 - p.pitch, -0.08, 0.72)
      const focus = { x: x - 0.12 - 0.5 * (1 - k), y: base + 1.07 + 0.15 * (1 - k), z }
      const delta = { x: length * s(yaw), z: length * c(yaw), y: length * tilt }
      const limit = boomLimit(focus, { x: focus.x + delta.x, y: focus.y + delta.y, z: z + delta.z })
      const fraction = limit < 1 ? Math.max(0, limit - 0.04) : 1
      seated.group.visible = length * fraction > 1.25
      if (!seated.group.visible) return p
      return {
        x: focus.x + delta.x * fraction,
        z: z + delta.z * fraction,
        y: focus.y + delta.y * fraction,
        yaw,
        pitch: -Math.atan(tilt + 0.05),
        fov: 51,
      }
    },
  }
}
