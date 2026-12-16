import { shade, beachSide } from './explore.js'
import { mapped } from './geography.js'
import { rail, cliff, site, level } from './site.js'
import { floor } from './district.js'
import { blocked, footBarrier } from './flight.js'
import { northBank, passage, resortWalk } from './resort-path.js'
import { topMesh } from './harbor-data.js'
import { grade, quayY } from './port-path.js'

// The plateau, upper harbour and quay use the same boundaries as coast.js and
// port-land.js. Keep the existing height-aware paths for stairs, decks and sand.
const quay = northBank
function inside(points, x, z) {
  let hit = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [a, b] = points[i],
      [c, d] = points[j]
    if (b > z !== d > z && x < a + ((z - b) * (c - a)) / (d - b)) hit = !hit
  }
  return hit
}
function ground(x, z) {
  if (!mapped) return z >= -174 && z <= 174 && x > rail(z) + 0.33 && x < 300
  if (resortWalk(x, z)) return true
  if (z > 376 && z <= 1860 && x < 519)
    return x > Math.max(cliff(z) + 0.45, z <= 1251 ? rail(z) + 0.29 : -Infinity)
  if (z >= -199.9 && z <= 376 && x < 519) return x > Math.max(rail(z) + 0.29, cliff(z) + 0.32)
  if (z < -199.9 && x < 945 && topMesh.some((triangle) => inside(triangle, x, z))) return true
  return z < 0 && x > 934.9 && x < 3910 && Math.abs(grade(x) - quayY) < 0.001 && inside(quay, x, z)
}
export function clearFooting(x, z) {
  if (passage(x, z)) return true
  // Low furnishings are below the camera collision probes.
  if (beachSide(x, z))
    for (const [a, b, yaw, picnic] of shade) {
      const dx = x - a,
        dz = z - b
      if (Math.abs(dx) > 2.4 || Math.abs(dz) > 2.4) continue
      const u = dx * Math.cos(yaw) - dz * Math.sin(yaw)
      const v = dx * Math.sin(yaw) + dz * Math.cos(yaw)
      if (u > -1.68 && u < 0.91 && Math.abs(v) < (picnic ? 1.39 : 1.55)) return false
    }
  const y = level(z) + floor(x, z)
  return (
    Math.hypot(x, z) > 2.85 &&
    !footBarrier(x, y, z) &&
    !blocked({ x, y: y + 0.8, z }) &&
    !blocked({ x, y: y + site.eye, z })
  )
}
export function openGround(x, z) {
  return ground(x, z) && clearFooting(x, z)
}

// Keep diagonal input sliding along walls, with short substeps even at low fps.
export function roam(p, x, z, project, driver) {
  const dx = x - p.x,
    dz = z - p.z
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.14))
  let a = p.x,
    b = p.z
  function move(u, v) {
    if (!ground(u, v)) {
      const [tx, tz] = project(u, v)
      if (Math.hypot(tx - u, tz - v) > 0.02) return false
    }
    if (!clearFooting(u, v) || driver?.touches(u, v) || Math.abs(floor(u, v) - floor(a, b)) > 0.32)
      return false
    a = u
    b = v
    return true
  }
  for (let i = 0; i < steps; i++) {
    const u = a + dx / steps,
      v = b + dz / steps
    if (!move(u, v)) {
      if (Math.abs(dx) > Math.abs(dz)) move(u, b) || move(a, v)
      else move(a, v) || move(u, b)
    }
  }
  return [a, b]
}
