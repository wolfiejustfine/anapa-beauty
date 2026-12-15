import { T, pi, s, c } from './kit.js'
import { air } from './climate.js'
import { axis } from './site.js'
import { model, pose } from './walkers.js'
import { stroll } from './polyline.js'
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
  function update(t, dt, eye) {
    area.visible = eye.z > 325 && air.rain.value < 0.72 && air.night.value < 0.93
    for (const g of pairs) {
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
