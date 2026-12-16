import { T, pi, s, c } from './kit.js'
import { air } from './climate.js'
import { axis } from './site.js'
import { model, pose } from './walkers.js'
import { stroll } from './polyline.js'
import { quay } from './resort-path.js'
import { fountain } from './south-data.js'

// Parallel tracks allow the couples to stay side by side through each turn.
export function southLife(scene, solid) {
  const area = new T.Group()
  scene.add(area)
  const pairs = []
  const people = []
  function couple(path, speed, at) {
    const pair = [0, 1].map((j) => {
      const id = 2 + people.length
      const w = { ...model(area, solid, !!j, id), port: true, phase: 0.35 * j, x: NaN }
      people.push(w)
      return w
    })
    pairs.push({ path, pair, speed, at })
  }
  const [a, b] = fountain
  for (const [angle, r, speed] of [
    [0.68, 10.6, 0.096],
    [2.65, 13.8, -0.086],
    [4.74, 7.8, 0.128],
  ]) {
    couple(
      (t, j) => {
        const q = angle + speed * t,
          d = r + j * 0.92
        return { x: a + c(q) * d, z: b + s(q) * d, yaw: (speed > 0 ? 0 : pi) - q }
      },
      1,
      0,
    )
  }
  for (const [z, end] of [
    [1476, 1393],
    [1548, 1498],
    [1128, 1074],
    [746, 694],
  ]) {
    couple(
      (at, j) => stroll([[axis(z), z], [axis(end), end], 2, z - end - 2, (j - 0.5) * 0.88, 1.08], at),
      1.08,
      4,
    )
  }
  // Detailed walkers are shared by distant districts. Reset planted feet
  // on a change of district so they cannot interpolate between two routes.
  const routes = [
    [[277, -537], [300, -549], 0.58, quay + 0.043],
    [[1937.74, -326], [1936.2, -294], 1.22, quay + 0.052],
    [[1511.7, -142.47], [1542, -144.8], 1.35, quay + 0.04],
    [[3628, -2282.6], [3616.16, -2236.3], 0.95, quay + 0.01],
    [[204.8, 4387], [204, 4340], 0.83, -20.47],
  ]
  let active = null
  couple(
    (t, j) => {
      if (!active) return { x: NaN, z: NaN, yaw: 0 }
      const [a, b, r] = active
      return stroll([a, b, 1.6, Math.hypot(b[0] - a[0], b[1] - a[1]) - 1.6, (j - 0.5) * 0.81, r], t)
    },
    0.96,
    6,
  )
  const guests = pairs.at(-1)
  function update(t, dt, eye) {
    const route = routes.find(([[x, z]]) => Math.hypot(x - eye.x, z - eye.z) < 140)
    if (route !== active) {
      active = route
      guests.at = 6
      for (const w of guests.pair) {
        w.x = NaN
        w.groundY = route?.[3]
      }
    }
    area.visible = (eye.z > 325 || !!active) && air.rain.value < 0.72 && air.night.value < 0.93
    for (const g of pairs) {
      if (g === guests && !active) {
        for (const w of g.pair) w.group.visible = false
        continue
      }
      const ds = dt * g.speed
      const next = g.pair.map((w, j) => g.path(g.at + ds, j))
      const wait =
        area.visible &&
        next.some(({ x, z }, j) => {
          const d = Math.hypot(x - eye.x, z - eye.z)
          return d < 0.78 && d < Math.hypot(g.pair[j].x - eye.x, g.pair[j].z - eye.z)
        })
      if (!wait) g.at += ds
      for (const [j, w] of g.pair.entries()) {
        const p = wait ? g.path(g.at, j) : next[j]
        w.group.visible = area.visible && Math.hypot(eye.x - p.x, eye.z - p.z) < 100
        if (!w.group.visible) {
          w.x = NaN
          continue
        }
        const distance = Number.isFinite(w.x) ? Math.hypot(p.x - w.x, p.z - w.z) : 0
        if (!Number.isFinite(w.x))
          for (const leg of w.legs) {
            leg.anchor = leg.next = null
            leg.yaw = undefined
          }
        Object.assign(w, p)
        pose(w, distance, t)
        w.neck.rotation.y += 0.31 * s(t * 0.63 + w.index)
      }
    }
  }
  return { people, update }
}
