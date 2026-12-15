import { T, V } from '../src/kit.js'
import { solid } from '../src/life.js'
import { shore, site } from '../src/site.js'
import { mapped } from '../src/geography.js'
import { vehicle, styles } from '../src/traffic-models.js'
import { stroll, nearest } from '../src/polyline.js'
import { coast, pier } from '../src/central-data.js'
import { shade, beachAccess } from '../src/explore.js'
import { clearFooting } from '../src/roam.js'
import { walks } from '../src/beach-life.js'
import { courses } from '../src/regatta.js'

export function checkSummer() {
  const failures = new Set()
  const check = (ok, what) => {
    if (!ok) failures.add(what)
  }
  const heights = new Set()
  for (const [i, name] of styles.entries()) {
    const { body, roll, axle } = vehicle(new T.Group(), solid, '#389eae', i)
    check(body.name === name, 'car profile')
    heights.add(new T.Box3().setFromObject(body).max.y.toFixed(2))
    roll()
    body.position.z += 0.322
    roll()
    check(Math.abs(axle.rotation.x - 1) < 1e-6, 'tyre travel')
    body.position.z -= 100
    roll()
    check(Math.abs(axle.rotation.x - 1) < 1e-6, 'traffic wrap')
    body.traverse((o) => {
      if (o.isMesh && o.material.vertexColors) o.geometry.dispose()
    })
  }
  check(heights.size === 4, 'distinct roof heights')
  const loop = (path) => 2 * (path[3] - path[2] + Math.PI * path[5])
  const lanes = []
  const gaps = { sea: Infinity, pier: Infinity, launch: Infinity, moor: Infinity, boat: Infinity }
  const min = (k, d) => (gaps[k] = Math.min(gaps[k], d))
  for (const [path] of courses) {
    const points = []
    for (let d = 0; d < loop(path); d += 0.75) {
      const { x, z, yaw } = stroll(path, d)
      const next = stroll(path, d + 0.01)
      check(
        Math.abs(Math.hypot(next.x - x, next.z - z) - 0.01) < 0.00001 && Math.cos(yaw - next.yaw) > 0.99,
        'smooth turn',
      )
      points.push([x, z])
      if (x > 1500) {
        const edge = nearest(x, z, coast)
        check(x < edge.u && z < edge.v, 'seaward of beach')
        min('sea', edge.dist)
        min('pier', nearest(x, z, pier).dist)
      } else {
        min('sea', shore(z) - x)
        min('launch', Math.abs(x - (mapped ? -72.6 : -30) - (mapped ? 1.5 : 4) * Math.sin(0.022 * z)))
        for (const [a, b] of site.boats) min('moor', Math.hypot(x - a, z - b))
      }
      for (const lane of lanes) min('boat', nearest(x, z, lane).dist)
    }
    lanes.push([...points, points[0]])
  }
  check(gaps.sea > (mapped ? 9 : 5) && gaps.pier > 8, 'water clearance')
  check(gaps.launch > 4 && gaps.moor > 9 && gaps.boat > 6, 'shipping lanes')
  const { beach, marine } = window.crowd
  const eye = V(-22, 1, 1)
  marine.update(1, eye)
  const snapshots = marine.boats.map(({ hull }) => hull.position.clone())
  marine.update(1.25, eye)
  for (const [i, { hull, wake }] of marine.boats.entries()) {
    if (!hull.visible) continue
    check(hull.position.distanceTo(snapshots[i]) > 0.23, 'moving hull')
    check(Math.abs(hull.position.y - site.sea) < 0.21, 'waterline')
    if (wake.visible)
      check(wake.instanceMatrix.array.every(Number.isFinite) && wake.instanceMatrix.version > 0, 'wake')
  }
  if (mapped) {
    const watchers = window.crowd.pier
    check(watchers.people.length === 22, 'pier visitors')
    for (const { x, z, w, distant } of watchers.people) {
      const eye = V(x, -18, z)
      watchers.update(2, eye)
      check(w.group.visible && w.group.position.equals(distant.position) && !distant.visible, 'pier close-up')
      check(nearest(x, z, pier).dist > 1.17, 'clear deck')
      for (const other of watchers.people) {
        if (w === other.w && distant !== other.distant)
          check(distant.position.distanceTo(other.distant.position) > 58, 'one close-up per model')
      }
    }
    check(beach.guests.length > 100 && beach.people.length === 6, 'beach visitors')
    for (const [a, b] of shade) check(!clearFooting(a, b), 'avoid parasol')
    for (const path of walks) {
      for (let d = 0; d < loop(path); d += 0.25) {
        const { x, z } = stroll(path, d)
        check(clearFooting(x, z), 'clear walking path')
        check(nearest(x, z, coast).dist > 3, 'dry sand')
        check(nearest(x, z, pier).dist > 3, 'pier approach')
        if (path[0] === beachAccess[0]) check(nearest(x, z, beachAccess).dist < 1, 'on mat')
      }
    }
  } else check(!beach, 'layout separation')
  return { pass: failures.size === 0, failures: [...failures], gaps }
}
