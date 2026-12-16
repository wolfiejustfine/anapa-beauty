import {
  headRim,
  headShore,
  prospect,
  approachRoad,
  upperTrail,
  metalSteps,
  dunes,
  roundWalk,
} from './resort-data.js'
import { southRim, southShore } from './south-data.js'
import { sea } from './harbor-data.js'
import { bridge } from './central-data.js'
import { mapped } from './geography.js'
import { clamp, mix, site } from './site.js'

// Measured in the same lighthouse frame as the original city. The DEM samples
// are rounded and blended into the existing level plateau at the grove.
export const quay = -20.2
export const northSea = [...sea, ...dunes.slice(1)]
export const northBank = [...northSea, [4350, -3900], [4350, 100], [1100, 100], [520, -90], [520, -200]]
export function traceAt(z, line) {
  let i = 1
  while (i < line.length - 1 && line[i][1] < z) i++
  const [a, b] = line[i - 1],
    [u, v] = line[i]
  return mix(a, u, clamp((z - b) / (v - b || 1), 0, 1))
}
const crest = [...southRim.slice(-4), ...headRim.slice(1)].sort((a, b) => a[1] - b[1])
const seaLine = [...southShore.slice(-4), ...headShore.slice(1)]
export const rimAt = (z) => traceAt(z, crest)
export const shoreAt = (z) => traceAt(z, seaLine)
const heights = [
  [0, 1860],
  [18, 2170],
  [22, 2520],
  [30, 2930],
  [43, 3355],
  [62, 3680],
  [85, 3950],
  [117, 4143],
  [118, 4340],
  [119, 4428.43],
  [110, 4600],
  [108, 4890],
  [77, 5270],
]
export const plateau = (z) => traceAt(z, heights)
export const homeBase = (points) =>
  points[0][0] > 2200 ? quay : plateau(points.reduce((sum, p) => sum + p[1], 0) / points.length)
export const hike = [
  [106.24, 1758.45],
  [109, 1783],
  [108, 1824],
  [114, 1860],
  ...Array.from({ length: 29 }, (_, i) => {
    const z = 1890 + i * 50
    return [+(rimAt(z) + (z === 1940 ? 5.4 : 10 + 3 * Math.sin(i))).toFixed(2), z]
  }),
  ...upperTrail.slice(0, 59),
]
export const bayDescent = [
  [391.61, -527.58],
  [383, -540],
  [344, -563],
]
export const bayDeck = [
  [344, -563],
  [321, -558],
  [300, -549],
  [277, -537],
  [253, -527],
]
export const gardenWay = [
  [1545.62, -224.17],
  [1546.94, -211.55],
  [1546.95, -208.78],
  [1546.01, -145.14],
  [1534.49, -144.21],
  roundWalk[7],
  ...roundWalk.slice(8, 13),
  [1499.4, -126.5],
]
export const archWay = [
  [1938.1, -337.81],
  [1936.75, -306],
  [1935.66, -280.48],
]
export function offset(line, width) {
  return line.map(([x, z], i) => {
    const [a, b] = line[Math.max(0, i - 1)],
      [u, v] = line[Math.min(line.length - 1, i + 1)]
    const length = Math.hypot(u - a, v - b)
    return [x + ((v - b) * width) / length, z - ((u - a) * width) / length]
  })
}
export const sidewalk = offset(prospect, -8.7)
export const boulevard = [...bridge, ...approachRoad.slice(1), ...sidewalk.slice(2)]
export const hillBeach = [
  [207.46, 4390.92],
  [204, 4388],
  [204, 4352],
]
export const addedPaths = [hike, metalSteps, hillBeach, bayDescent, bayDeck, gardenWay, archWay, boulevard]

// Parameterize each physical flight by the length of its mapped centre line.
// The camera follows the smooth pitch through every individual tread.
export function flights(line, count, lo, hi) {
  const lengths = line.slice(1).map(([x, z], i) => Math.hypot(x - line[i][0], z - line[i][1]))
  const total = lengths.reduce((a, b) => a + b, 0)
  let at = 0,
    previous = 0
  return lengths.map((length, i) => {
    const [x, z] = line[i],
      [u, v] = line[i + 1],
      start = previous
    at += length
    previous = Math.round((count * at) / total)
    return {
      x,
      z,
      dx: (u - x) / length,
      dz: (v - z) / length,
      length,
      n: previous - start,
      y: mix(lo, hi, start / count),
      rise: ((hi - lo) * (previous - start)) / count,
    }
  })
}
export const climbs = flights(metalSteps, 837, -20.4, 119)
export const bayFlights = flights(bayDescent.slice(1), 123, 0, quay)
export function onSteps(x, z, rows) {
  let best = Infinity,
    y = 0
  for (const f of rows) {
    const dx = x - f.x,
      dz = z - f.z
    const d = clamp(dx * f.dx + dz * f.dz, 0, f.length)
    const error = (dx - d * f.dx) ** 2 + (dz - d * f.dz) ** 2
    if (error < best) {
      best = error
      y = f.y + (f.rise * d) / f.length
    }
  }
  return { dist: Math.sqrt(best), y }
}
export function ridge(x, z) {
  const t = clamp((x - shoreAt(z) - 7) / Math.max(1, rimAt(z) - shoreAt(z) - 7), 0, 1)
  const gully = Math.sin(z * 0.183 + 1.9 * Math.sin(z * 0.023) + t * 2.7) + 0.34 * Math.sin(z * 0.49 + t * 5)
  const h =
    mix(-20.45, plateau(z), t) + gully * Math.sin(t * Math.PI) * Math.min(11, (plateau(z) + 20) * 0.074)
  if (z < 4340 || z > 4500 || x > 404) return h
  // Limit the slope against all flights. A nearest-flight cut alone
  // produces cliffs along the bisectors of adjoining switchbacks.
  let bed = h
  for (const f of climbs) {
    const a = x - f.x,
      b = z - f.z
    const d = clamp(a * f.dx + b * f.dz, 0, f.length)
    const error = Math.hypot(a - f.dx * d, b - f.dz * d)
    bed = Math.min(bed, f.y + (f.rise * d) / f.length - 1.28 + Math.max(0, error - 1.8) * 1.94)
  }
  return bed
}
export function southHeight(x, z) {
  if (z > 4384 && z < 4455 && x < 404) {
    const q = onSteps(x, z, climbs)
    if (q.dist < 1.38) return q.y
  }
  return x < shoreAt(z) + 9 ? -20.4 : plateau(z)
}
const lowerDeck = flights(bayDeck, 1, quay, quay)
const inBay = (x, z) => x > 230 && x < 399 && z < -504 && z > -594
export function resortHeight(x, z) {
  if (!mapped) return null
  if (z >= 1860) return southHeight(x, z)
  if (inBay(x, z)) {
    const q = onSteps(x, z, bayFlights)
    if (q.dist < 1.72) return q.y
    if (onSteps(x, z, lowerDeck).dist < 4.2) return quay
    if (z < -522 - Math.max(0, x - 266) * 0.29 && x < 365) return quay
    if (x > 340 && z < -554 && x < 384) return quay
  }
  return null
}
export function resortWalk(x, z) {
  if (!mapped) return false
  if (z >= 1860 && z < 4740) {
    if (x > rimAt(z) + 0.65 && x < 630) {
      if (z > 4428.45 && z < 4455 && x < 399 && ridge(x, z) < plateau(z) - 0.35)
        return onSteps(x, z, climbs).dist < 1.02
      return true
    }
    if (z > 4360 && z < 4458 && x < 401 && onSteps(x, z, climbs).dist < 1.02) return true
    return z > 4190 && z < 4610 && x > shoreAt(z) + 1.4 && x < shoreAt(z) + 8
  }
  if (inBay(x, z)) {
    if (onSteps(x, z, bayFlights).dist < 1.36) return true
    return resortHeight(x, z) === quay && z > traceAt(x, bayEdge) + 2
  }
  return false
}
const bayEdge = sea.filter(([x]) => x >= 224 && x <= 390).map(([x, z]) => [z, x])
export function passage(x, z) {
  return mapped && x > 339 && x < 394 && z < -526 && z > -566 && onSteps(x, z, bayEntry).dist < 1.32
}
const bayEntry = flights(bayDescent, 1, 0, 1)
function view([x, z], tx, tz, pitch = -0.07, fov = 64, y = quay) {
  return { x, z, y: y + site.eye, yaw: Math.atan2(x - tx, z - tz), pitch, fov }
}
export const views = {
  strand: view(bayDeck[2], 247, -545, -0.062, 71),
  arcade: view(archWay[1], 1938, -343, 0.062, 61),
  victory: view(gardenWay[4], 1492, -117, 0.326, 64),
  pioneer: view(sidewalk.at(-10), 3671, -2287, 0.054, 68),
  mountain: view([rimAt(4373) + 1.55, 4373], 281, 4250, -0.288, 70, plateau(4373)),
  steps: view(metalSteps.at(-1), 361, 4460, -0.485, 72, 119),
  shingle: view(hillBeach[2], 201, 4390, 0.097, 68, -20.4),
}
export const overviews = {
  strand: { target: [300, -18, -555], distance: 67, angle: -1.97, elevation: 0.435, fov: 43 },
  arcade: { target: [1938, -17, -338], distance: 33, angle: -0.118, elevation: 0.502, fov: 49 },
  victory: { target: [1498, -1, -114], distance: 79, angle: 1.96, elevation: 0.439, fov: 43 },
  pioneer: { target: [3650, -15, -2287], distance: 116, angle: -0.56, elevation: 0.47, fov: 47 },
  mountain: { target: [324, 69, 4432], distance: 302, angle: -2.27, elevation: 0.44, fov: 43 },
  steps: { target: [327, 68, 4429], distance: 154, angle: -1.64, elevation: 0.47, fov: 50 },
  shingle: { target: [205, -17, 4390], distance: 131, angle: -2.13, elevation: 0.44, fov: 45 },
}
