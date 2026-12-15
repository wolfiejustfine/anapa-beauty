import { T, s, c, cream, iron } from './kit.js'
import { air } from './climate.js'
import { stroll } from './polyline.js'
import { shade, beachAccess, deckHeight } from './explore.js'
import { quayY } from './port-path.js'
import { model, pose } from './walkers.js'
import { coast } from './central-data.js'

const outfits = [
  ['#d58c59', '#292029', '#f6f1d7', '#25567d'],
  ['#f1b58b', '#71351c', '#ef5548', '#fff3d3'],
  ['#965435', '#2b1d1b', '#ffb332', '#225474'],
  ['#e1a074', '#45302e', '#0f9692', '#f1e7c1'],
  ['#ad6740', '#321e19', '#3b6ea5', '#f2ca65'],
  ['#f2ba8c', '#9e582a', '#ffd367', '#b9434c'],
]

// Rigid parts share their geometry across the beach. The torso pivots at
// the seat while the lower legs stay in contact with the canvas.
function reader(solid, index) {
  const [skin, hair, shirt, shorts] = outfits[index]
  const reading = index % 2 === 0
  const base = new T.Group()
  solid(base, (b) => {
    b.ball(shorts, 0, 0, 0, 0.148, 0.111, 0.172)
    for (const j of [-1, 1]) {
      const z = 0.094 * j
      const knee = [-0.43, 0.083 + 0.052 * j, z]
      b.rod(shorts, [0, 0, z], [-0.278, knee[1] * 0.72, z], 0.095, 0.087, 10)
      b.rod(skin, [-0.27, knee[1] * 0.69, z], knee, 0.073, 0.054, 10)
      b.ball(skin, ...knee, 0.055)
      b.rod(skin, knee, [-0.61, 0.043, z], 0.054, 0.061, 10)
      b.rod(skin, [-0.61, 0.043, z], [-0.856, -0.046, z], 0.061, 0.033, 10)
      b.ball(skin, -0.904, -0.004, z, 0.052, 0.11, 0.041, [0, 0, 0.5])
    }
  })
  const torso = solid(base, (b) => {
    b.ball(shirt, 0, 0.27, 0, 0.135, 0.322, 0.194)
    b.ball(shirt, 0, 0.474, 0, 0.123, 0.114, 0.217)
    b.cyl(skin, 0, 0.591, 0, 0.057, 0.149)
    b.ball(skin, -0.016, 0.724, 0, 0.128, 0.146, 0.11)
    b.ball(hair, 0.044, 0.76, 0, 0.106, 0.129, 0.117)
    b.ball(hair, -0.012, 0.817, 0, 0.127, 0.071, 0.123)
    b.ball(skin, -0.146, 0.709, 0, 0.022, 0.026, 0.018)
    b.rod('#a74e39', [-0.135, 0.663, -0.027], [-0.135, 0.663, 0.027], 0.005)
    b.box(iron, -0.139, 0.747, 0, 0.012, 0.014, 0.184)
    if (index % 3 !== 0) {
      b.cyl('#f9c770', 0, 0.844, 0, 0.202, 0.024, 0.207, 24)
      b.ball('#e8b754', 0, 0.881, 0, 0.15, 0.082, 0.143)
      b.cyl(shorts, 0, 0.869, 0, 0.153, 0.032, 0.15, 20)
    }
    for (const j of [-1, 1]) {
      b.ball(iron, -0.139, 0.738, j * 0.048, 0.02, 0.031, 0.048)
      b.rod(iron, [-0.138, 0.744, j * 0.091], [-0.008, 0.735, j * 0.113], 0.006)
      b.ball(shirt, 0, 0.461, 0.204 * j, 0.082, 0.086, 0.084)
      const elbow = [-0.224, 0.284, j * 0.232]
      const wrist = reading ? [-0.444, 0.457, j * 0.151] : [-0.265, 0.019, j * 0.207]
      b.rod(shirt, [0, 0.469, j * 0.204], [-0.126, 0.367, j * 0.219], 0.081, 0.073, 10)
      b.rod(skin, [-0.109, 0.38, j * 0.216], elbow, 0.057, 0.043, 10)
      b.ball(skin, ...elbow, 0.043)
      b.rod(skin, elbow, wrist, 0.045, 0.026, 10)
      b.ball(skin, ...wrist, 0.05, 0.038, 0.033)
      if (reading) {
        b.box('#b24e2d', -0.471, 0.527, 0.091 * j, 0.022, 0.23, 0.198, [0, j * 0.212, 0.205])
        b.box(cream, -0.457, 0.527, 0.091 * j, 0.016, 0.217, 0.177, [0, j * 0.212, 0.205])
        for (let l = 0; l < 6; l++)
          b.box('#987960', -0.448 + 0.004 * l, 0.574 - 0.019 * l, 0.091 * j, 0.003, 0.004, 0.119, [
            0,
            j * 0.212,
            0,
          ])
      }
    }
  })
  torso.name = 'torso'
  return base
}

// Two paths follow the wet sand. The third follows the access mat.
export const walks = [
  [coast[5], coast[6], 32, 94, 4.51, 1.05],
  [coast[8], coast[9], 9, 84, 5.08, 1.32],
  [...beachAccess, 5, 98, 0, 0.92],
]
// Beyond reading distance use a single low-poly silhouette per guest.
function distantReader(solid, [skin, hair, shirt, shorts], angle) {
  const root = new T.Group()
  return solid(root, (b) => {
    b.rock(shorts, -0.117, 0.012, 0, 0.252, 0.129, 0.19)
    for (const j of [-1, 1]) b.rod(skin, [-0.264, 0.025, j * 0.092], [-0.91, 0, j * 0.092], 0.076, 0.042)
    b.rock(shirt, -0.296 * s(angle), 0.296 * c(angle), 0, 0.158, 0.345, 0.216, [0, 0, angle], true)
    b.rock(skin, -0.713 * s(angle), 0.713 * c(angle), 0, 0.135, 0.158, 0.119, [0, 0, angle], true)
    b.rock(hair, -0.784 * s(angle) + 0.035, 0.784 * c(angle), 0, 0.111, 0.122, 0.121)
  })
}

export function beachLife(scene, solid) {
  const area = new T.Group()
  scene.add(area)
  const models = outfits.map((_, i) => reader(solid, i))
  const silhouettes = outfits.map((o) => [-0.915, -1.269].map((a) => distantReader(solid, o, a)))
  const guests = []
  shade.forEach(([x, z, yaw, picnic], i) => {
    if (x < 1925 || x > 2310 || (!picnic && i % 5 === 0)) return
    for (const side of [-1, 1]) {
      if (!picnic && side === 1 && i % 3 !== 1) continue
      const n = (i * 5 + (side === 1 ? 2 : 1)) % models.length
      const guest = models[n].clone()
      const offset = side * (picnic ? 0.778 : 1)
      guest.position.set(
        x - 0.24 * c(yaw) + offset * s(yaw),
        quayY + (picnic ? 0.17 : 0.442),
        z + 0.24 * s(yaw) + offset * c(yaw),
      )
      guest.rotation.y = yaw
      const distant = silhouettes[n][picnic ? 1 : 0].clone()
      distant.position.copy(guest.position)
      distant.rotation.y = yaw
      area.add(guest, distant)
      guests.push({
        guest,
        distant,
        torso: guest.getObjectByName('torso'),
        angle: picnic ? -1.269 : -0.915,
        phase: 1.04 * i + side,
      })
    }
  })
  const people = walks.flatMap((path, i) =>
    [0, 1].map((j) => {
      const index = i * 2 + j + 1
      return {
        ...model(area, solid, !!j, index),
        port: true,
        phase: 0.21 * j,
        path,
        at: (i === 0 ? 47 : i === 1 ? 66 : 0) + j * 1.17,
        x: NaN,
      }
    }),
  )
  function update(t, dt, eye) {
    area.visible = eye.x > 1540 && eye.z < -210 && air.night.value < 0.71 && air.rain.value < 0.66
    if (!area.visible) {
      for (const w of people) w.x = NaN
      return
    }
    for (const { guest, distant, torso, angle, phase } of guests) {
      const dist = guest.position.distanceToSquared(eye)
      guest.visible = dist < 39 ** 2
      distant.visible = !guest.visible && dist < 245 ** 2
      if (guest.visible) torso.rotation.z = angle + 0.014 * s(t * 1.62 + phase) + 0.036 * c(0.51 * t + phase)
    }
    for (let i = 0; i < walks.length; i++) {
      const pair = [people[i * 2], people[i * 2 + 1]]
      const ds = dt * (0.885 + 0.048 * i)
      // Both members wait together so neither can pass through the other.
      const wait = pair.some((w) => {
        const p = stroll(w.path, w.at + ds)
        const near = Math.hypot(eye.x - p.x, eye.z - p.z)
        return near < 0.79 && Math.hypot(eye.x - w.x, eye.z - w.z) > near
      })
      for (const w of pair) {
        if (!Number.isFinite(w.x))
          for (const leg of w.legs) {
            leg.anchor = leg.next = null
            leg.yaw = undefined
          }
        w.at += wait ? 0 : ds
        Object.assign(w, stroll(w.path, w.at))
        pose(w, wait ? 0 : ds, t)
        w.group.position.y += deckHeight(w.x, w.z)
        w.neck.rotation.y += 0.32 * s(t * 0.63 + w.index)
      }
    }
  }
  return { people, guests, update }
}
