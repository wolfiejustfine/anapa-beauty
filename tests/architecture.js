import { T, V, Batch, tau } from '../src/kit.js'
import { bayAngle, panelCount, optics, towerYaw, glazing } from '../src/lantern.js'
import { tiledSlopes } from '../src/roofing.js'
import { viewpoint } from '../src/free-flight.js'
import { blocked } from '../src/flight.js'
import { towerExtension } from '../src/site.js'

export function checkArchitecture() {
  const failures = []
  const check = (ok, name) => {
    if (!ok) failures.push(name)
  }
  function verify(geo, name) {
    const count = geo.attributes.position.count
    for (const key of ['normal', 'position', 'color']) {
      const a = geo.attributes[key]
      check(a?.count === count && a.array.every(Number.isFinite), name + ' ' + key)
    }
    check(
      geo.index.array.every((i) => i < count),
      name + ' indices',
    )
    geo.computeBoundingBox()
    return geo.boundingBox
  }
  const b = new Batch(new T.Scene())
  const { lens, rings } = optics(b)
  const parts = [...b.parts.values()]
  const glass = glazing()
  check(glass.transparent && !glass.depthWrite, 'glass visibility')
  const plates = parts.find((p) => p.mat === rings)
  const cores = parts.find((p) => p.mat === lens)
  const box = verify(plates.geo, 'plate')
  check(box.min.z > 0.8 && box.max.z < 1.05 && box.max.x < 0.83 && box.min.x < -0.75, 'lens profile')
  check(plates.items.length === panelCount && cores.items.length === panelCount, 'one core per panel')
  plates.items.forEach(([matrix], i) => {
    const axis = V(0, 0, 1).transformDirection(matrix)
    const core = V().setFromMatrixPosition(cores.items[i][0])
    check(
      core.distanceTo(V().setFromMatrixPosition(matrix).addScaledVector(axis, 0.977)) < 1e-5,
      'optical axis ' + i,
    )
    const angle = Math.atan2(axis.x, axis.z)
    check(Math.abs(Math.cos(angle * 16) + 1) < 1e-6, 'glazing clear ' + i)
    check(Math.cos(angle - bayAngle - (i * tau) / panelCount) > 0.999, 'reflection ' + i)
  })
  const camera = viewpoint('optic')
  check(Math.abs(camera.yaw - bayAngle - towerYaw) < 0.01, 'camera centred on glass')
  check(
    Math.abs(camera.y - Math.hypot(camera.x, camera.z) * Math.tan(-camera.pitch) - 14.06 - towerExtension) <
      0.6,
    'gallery height',
  )
  check(!blocked(camera) && !blocked(viewpoint('roofs')), 'clear bookmarks')
  for (const end of [0, 1.4]) {
    const a = V(-2, 3, 2),
      b = V(2, 3, 2),
      c = V(-end, 4, 0),
      d = V(end, 4, 0)
    const roof = tiledSlopes([[a, b, c, d]], 0.24)
    const size = verify(roof, 'roof ' + end)
    check(size.min.y > 2.96 && size.max.y < 4.09 && size.min.z === 0 && size.max.z === 2, 'height and eaves')
    let area = 0
    const index = roof.index.array,
      p = roof.attributes.position
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => V().fromBufferAttribute(p, index[i + k]))
      area += b.sub(a).cross(c.sub(a)).y * 0.5
    }
    check(Math.abs(area - (4 + 2 * end)) < 1e-4, 'projected roof area ' + end)
    roof.dispose()
  }
  for (const mat of [lens, rings, glass]) mat.dispose()
  return { pass: !failures.length, failures, panels: plates.items.length }
}
