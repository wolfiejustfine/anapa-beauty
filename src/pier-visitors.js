import { T, V, s, c, pi, cream, iron } from './kit.js'
import { model, blink, profiles } from './walkers.js'
import { position } from './residents.js'
import { quayY } from './port-path.js'
import { pierVisitors } from './port-park.js'

// Each detailed figure covers one of eight alternating spots. They are
// far enough apart for only one of each kind to be close to the camera.
export function observers(scene, solid) {
  const area = new T.Group()
  scene.add(area)
  const models = profiles.map((_, i) => {
    const w = model(area, solid, i % 2 === 1, i)
    if (i % 3 === 0)
      w.camera = solid(w.group, (b) => {
        b.box(iron, 0, 0, 0, 0.189, 0.098, 0.067)
        b.box('#cfd0c6', 0, 0.042, 0, 0.188, 0.021, 0.072)
        b.box(iron, 0, 0.059, 0, 0.062, 0.025, 0.052)
        b.box('#86abbd', 0, 0, -0.034, 0.112, 0.071, 0.004)
        b.cyl(iron, 0, 0, 0.062, 0.051, 0.098, 0.048, 16, [pi / 2, 0, 0])
        b.cyl('#91a4b9', 0, 0, 0.113, 0.048, 0.009, 0.048, 16, [pi / 2, 0, 0])
        b.cyl('#293041', 0, 0, 0.119, 0.038, 0.007, 0.038, 16, [pi / 2, 0, 0])
      })
    return w
  })
  const people = pierVisitors.map(({ x, z, yaw }, n) => {
    const w = models[n % models.length]
    const [skin, hair, shirt, dress, shorts] = profiles[w.index]
    const distant = solid(area, (b) => {
      for (const j of [-1, 1]) {
        b.rod(skin, [j * 0.097, 0.746, 0], [j * 0.128, 0.075, j * 0.073], 0.076, 0.038)
        b.rock(cream, j * 0.127, 0.068, j * 0.073, 0.084, 0.067, 0.145)
        b.rod(skin, [j * 0.196, 1.386, 0], [j * 0.233, 0.841, 0.107], 0.068, 0.046)
      }
      b.cyl(w.skirt ? dress : shorts, 0, 0.766, 0, w.skirt ? 0.295 : 0.193, 0.43, 0.165)
      b.rock(w.skirt ? dress : shirt, 0, 1.172, 0, 0.227, 0.373, 0.163, 0, true)
      b.rock(skin, 0, 1.62, 0, 0.128, 0.16, 0.152, 0, true)
      b.rock(hair, 0, 1.698, -0.037, 0.15, 0.117, 0.15)
      if (w.skirt) b.cyl('#ffcb71', 0, 1.757, 0, 0.241, 0.046)
    })
    distant.position.set(x, quayY + 0.22, z)
    distant.rotation.y = yaw
    distant.scale.copy(w.group.scale)
    return { x, z, yaw, n, w, distant }
  })
  function update(t, eye) {
    area.visible = eye.x > 1650 && eye.z < -315
    if (!area.visible) return
    for (const w of models) w.group.visible = false
    for (const { x, z, yaw, n, w, distant } of people) {
      const dist = Math.hypot(x - eye.x, z - eye.z)
      distant.visible = dist >= 29 && dist < 310
      if (dist >= 29) continue
      w.group.visible = true
      w.group.position.copy(distant.position)
      w.group.rotation.y = yaw
      const phase = t + n * 2.7
      blink(w, phase)
      const lift = T.MathUtils.smoothstep(s(phase * 0.73), -0.48, 0.45)
      const h = 1.055 + 0.55 * lift,
        reach = 0.339 + 0.076 * lift
      if (w.camera) w.camera.position.set(0, h, reach)
      if (w.skirt) w.skirt.position.y = 0.056
      position(
        w,
        V(0.014 * s(phase), 0.954 + 0.004 * c(phase * 1.6), 0),
        0.031,
        (j) => V(0.124 * j, 0.073, j * 0.071),
        (j) =>
          w.camera
            ? V(j * 0.097, h, reach)
            : j === 1 && n % 4 === 2
              ? V(0.173, 1.17 + 0.403 * lift, 0.374 - 0.128 * lift)
              : V(j * 0.242, 0.855, 0.112 + 0.023 * s(phase + j)),
      )
      w.neck.rotation.set(
        w.camera ? 0.373 - 0.35 * lift : 0.13 + 0.148 * c(phase * 0.55),
        w.camera ? 0.054 * s(phase) : 0.58 * s(phase * 0.538),
        0.035 * c(phase * 0.8),
      )
    }
  }
  return { people, update }
}
