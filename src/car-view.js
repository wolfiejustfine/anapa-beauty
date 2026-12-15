import { T, V, s, c, pi } from './kit.js'
import { parkedCenter } from './drive.js'
import { boomLimit } from './flight.js'
import { clamp } from './site.js'

const focus = V(parkedCenter.x, 0.63, parkedCenter.z)
const eye = V()

export function orbitCar(yaw, tilt, zoom, aspect) {
  const sin = s(yaw),
    cos = c(yaw)
  // Stay below the branches on the pavement side of the street.
  const space = T.MathUtils.smoothstep(-cos, -0.08, 0.66)
  const radius = 4.4 - 1.03 * T.MathUtils.smoothstep(c(yaw + 0.51), 0.74, 0.94)
  const height = clamp(0.8 - tilt * 3.5, 0.64, 1.25 + 0.8 * space)
  eye.set(focus.x + radius * sin, height, focus.z + radius * cos)
  const limit = boomLimit(focus, eye)
  if (limit < 1) eye.lerpVectors(focus, eye, Math.max(0, limit - 0.025))
  const distance = Math.hypot(eye.x - focus.x, eye.z - focus.z)
  const pitch = -Math.atan2(eye.y - focus.y, distance)
  // Project the whole body including the bumpers, keeping the near corners
  // inside the frame even on narrow screens.
  let tangent = 0.32
  for (const x of [-2.15, 2.15])
    for (const z of [-0.83, 0.83]) {
      const near = distance - x * sin - z * cos
      const depth = near * c(pitch) + (1.46 - eye.y) * s(pitch)
      tangent = Math.max(tangent, (Math.abs(x * cos - z * sin) * 1.23) / (aspect * depth))
      for (const y of [0.01, 1.46]) {
        const dy = y - eye.y
        tangent = Math.max(
          tangent,
          (Math.abs(dy * c(pitch) - near * s(pitch)) * 1.46) / (near * c(pitch) + dy * s(pitch)),
        )
      }
    }
  return {
    x: eye.x,
    y: eye.y,
    z: eye.z,
    yaw,
    pitch,
    fov: clamp((360 / pi) * Math.atan(tangent * zoom), 21, 145),
    framed: true,
  }
}
