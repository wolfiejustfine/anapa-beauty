import { clamp } from './site.js'
export function nearest(x, z, path) {
  let best = { dist: Infinity },
    length = 0
  for (let i = 1; i < path.length; i++) {
    const [x0, z0] = path[i - 1],
      [x1, z1] = path[i],
      dx = x1 - x0,
      dz = z1 - z0,
      len = Math.hypot(dx, dz),
      t = clamp(((x - x0) * dx + (z - z0) * dz) / (len * len), 0, 1),
      u = x0 + t * dx,
      v = z0 + t * dz,
      dist = Math.hypot(x - u, z - v)
    if (dist < best.dist) best = { u, v, dist, i, at: length + len * t }
    length += len
  }
  return { ...best, length, remaining: length - best.at }
}

// Constant speed along two parallel legs joined by semicircles. Yaw faces local +Z.
export function stroll(path, at) {
  const { PI: pi, sin: s, cos: c } = Math
  const [[x, z], [u, v], from, to, offset, r] = path
  const angle = Math.atan2(v - z, u - x),
    L = to - from,
    turn = r * pi
  const length = 2 * (L + turn)
  const t = ((at % length) + length) % length
  let a, b, d
  if (t < L) {
    a = t
    b = -r
    d = 0
  } else if (t < L + turn) {
    d = (t - L) / r
    a = L + r * s(d)
    b = -r * c(d)
  } else if (t < 2 * L + turn) {
    d = pi
    a = 2 * L + turn - t
    b = r
  } else {
    d = pi + (t - 2 * L - turn) / r
    a = r * s(d)
    b = -r * c(d)
  }
  a += from
  b += offset
  return { x: x + a * c(angle) - b * s(angle), z: z + a * s(angle) + b * c(angle), yaw: pi / 2 - angle - d }
}
