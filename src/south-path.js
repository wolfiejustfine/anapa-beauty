import { alleys, southBank, southRoads, fountain } from './south-data.js'
import { axis, site, southLimit } from './site.js'

// The narrow access to the descent is not a continuous seafront road.
// Continue on foot along the north pavement of 40 Let Pobedy, then cross.
export const bikeEnd = [axis(southLimit - 3), southLimit - 3]
export const coastLink = [
  bikeEnd,
  [axis(1251), 1251],
  [63.06, 1251],
  [63.06, 1256.47],
  ...southBank.filter(([, z]) => z > 1256.47),
]
export const exitGrove = [243.23, 1589.47]
export const exitBank = [82.71, 1476.3]
export const parkPaths = [
  ...Object.values(alleys),
  [exitGrove, [242.79, 1596.38]],
  [exitBank, [79.59, 1485.6]],
  // The eastern pavement meets the public road outside the pedestrian park.
  [
    [424.91, 1719.13],
    [414.56, 1717.51],
  ],
]
export const southStreets = southRoads.map(([id, name, width, p]) => ({ id, name, width, p }))
export const southViews = {
  grove: {
    x: 249.13,
    z: 1714.51,
    y: site.eye,
    yaw: Math.atan2(249.13 - fountain[0], 1714.51 - fountain[1]),
    pitch: 0.003,
    fov: 60,
  },
  headland: { x: 64.45, z: 1484.29, y: site.eye, yaw: 0.188, pitch: -0.051, fov: 64 },
}
export const southOrbits = {
  grove: { target: [234, 1.3, 1708], angle: 1.04, elevation: 0.667, distance: 99, fov: 38 },
  headland: { target: [59, -3, 1443], angle: -0.56, elevation: 0.47, distance: 168, fov: 40 },
}
export const streetEnd = 1860
// Render and clearance use the same height when OSM has no storey count.
export function houseProfile(id, n, plan) {
  const area2 = plan.reduce((sum, [x, z], i) => {
    const [u, v] = plan[(i + 1) % plan.length]
    return sum + x * v - z * u
  }, 0)
  const levels = n || (Math.abs(area2) > 1040 ? 4 : 1 + (id % 3))
  const hip = plan.length === 4 && levels < 5 && id !== 891225096
  const h = levels * 3.1
  return { h, levels, hip, top: h + (hip ? 1.79 : 0.28) }
}
