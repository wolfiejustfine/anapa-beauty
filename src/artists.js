import { T, V, s, c, pi, tau, cream, gold, iron } from './kit.js'
import { garden, level } from './site.js'
import { air } from './climate.js'
import { position } from './residents.js'
import { model, blink } from './walkers.js'
import { reach } from './companions.js'
import { pets } from './pets.js'

export const beatLength = 0.375
const honey = '#e38f32',
  red = '#dc3c33',
  mahogany = '#7b3520',
  blue = '#173653',
  ivory = '#fff4d6'
function guitarShape(b) {
  const shape = new T.Shape()
  shape.moveTo(-0.31, 0)

  shape.bezierCurveTo(-0.31, 0.23, -0.14, 0.238, -0.04, 0.163)
  shape.bezierCurveTo(0.057, 0.09, 0.102, 0.179, 0.172, 0.143)
  shape.bezierCurveTo(0.31, 0.09, 0.28, -0.078, 0.172, -0.143)
  shape.bezierCurveTo(0.102, -0.179, 0.057, -0.09, -0.04, -0.163)
  shape.bezierCurveTo(-0.14, -0.238, -0.31, -0.23, -0.31, 0)
  const geo = new T.ExtrudeGeometry(shape, {
    depth: 0.107,
    bevelSize: 0.007,
    bevelThickness: 0.006,
    bevelSegments: 2,
    curveSegments: 12,
  })
  b.add(geo, mahogany, 0, 0, -0.061, 1, 1, 1)
  b.add(new T.ShapeGeometry(shape, 12), honey, 0, 0, 0.053, 1, 1, 1)
  b.hoop(cream, 0.044, 0, 0.056, 0.071, 0.071, 0.005)
  b.ball('#2e1a15', 0.044, 0, 0.057, 0.063, 0.063, 0.004)
  b.hoop(mahogany, 0.044, 0, 0.058, 0.068, 0.068, 0.003)
  b.box(mahogany, 0.431, 0, 0.019, 0.55, 0.067, 0.067)
  b.box('#372525', 0.399, 0, 0.062, 0.543, 0.079, 0.014)
  b.box(mahogany, 0.724, 0, 0.036, 0.152, 0.093, 0.052)
  b.box(mahogany, -0.144, 0, 0.066, 0.028, 0.129, 0.024)
  for (let i = 0; i < 16; i++)
    b.box('#dcc5a9', 0.657 - 0.82 * (1 - 2 ** (-i / 12)), 0, 0.071, 0.004, 0.079, 0.004)
  for (const j of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const y = j * (0.006 + i * 0.011)
      b.rod(cream, [-0.144, y, 0.082], [0.682, y, 0.075], 0.0014)
      b.rod(gold, [0.691 + i * 0.04, 0.025 * j, 0.039], [0.691 + i * 0.04, 0.066 * j, 0.039], 0.007)
      b.ball(ivory, 0.691 + i * 0.04, 0.066 * j, 0.039, 0.013, 0.008, 0.012)
    }
}
function musician(w, solid) {
  const guitar = solid(w.group, guitarShape)
  solid(w.neck, (b) => {
    b.cyl('#db9745', 0, 0.247, 0, 0.203, 0.022, 0.211, 36)
    b.cyl('#f4ba63', 0, 0.304, 0, 0.155, 0.102, 0.132, 32)
    b.cyl(blue, 0, 0.283, 0, 0.155, 0.042, 0.149, 32)
  })
  const box = solid(w.group, (b) => {
    b.box('#5e3625', 0, 0.245, 0, 0.51, 0.47, 0.284)
    b.box(iron, 0, 0.23, 0.148, 0.465, 0.38, 0.03)
    b.hoop('#c79356', 0, 0.231, 0.167, 0.162, 0.162, 0.011)
    for (let i = -6; i <= 6; i++) b.box('#794d3a', i * 0.034, 0.224, 0.165, 0.006, 0.343, 0.006)
    for (let i = -2; i <= 2; i++) b.ball(gold, i * 0.074, 0.45, 0.153, 0.015)
    b.ao(0, 0, 0.83, 0.5)
  })
  box.position.set(0.66, 0, -0.037)
  const target = (x, y) => V(x, y, 0.1).applyQuaternion(guitar.quaternion).add(guitar.position)
  return (t) => {
    const beat = t / beatLength,
      sway = 0.036 * s((beat * pi) / 4)
    guitar.rotation.z = 0.27 + sway * 0.59
    guitar.position.set(-0.136 + sway, 1.076 + 0.008 * c(beat * pi), 0.207)
    const fret = 0.5 + 0.061 * s((beat * pi) / 4) + 0.034 * c((beat * pi) / 2)
    position(
      w,
      V(sway, 0.922, 0),
      0.026,
      (j) => V(0.154 * j, 0.073, 0.053 * j),
      (j) => (j > 0 ? target(fret, -0.024) : target(-0.021, 0.096 * c(beat * pi))),
    )
    reach(w, -1, target(-0.022, 0.084 * c(beat * pi)), V(-1, 0.86, 0.74))
    w.neck.rotation.set(0.138 + 0.079 * s(beat * pi), 0.255 + 0.286 * c(0.57 * t), 0.078 * s(0.85 * t))
  }
}

// Three-ball cascade. Each ball spends a short time in the catching hand,
// then follows a ballistic arc to the opposite hand.
export const toss = 0.36
export function cascade(t, index) {
  const n = t / toss - index,
    turn = Math.floor(n / 3),
    phase = n - 3 * turn
  const side = (turn + index) % 2 === 0 ? 1 : -1
  if (phase < 0.55) {
    const u = phase / 0.55
    return V(side * (0.376 - 0.192 * u), 1.173 - 0.082 * s(pi * u), 0.324)
  }
  const u = (phase - 0.55) / 2.45
  return V(
    side * (0.184 - 0.56 * u),
    1.173 + 4.905 * (2.45 * toss) ** 2 * u * (1 - u),
    0.324 + side * 0.061 * s(pi * u),
  )
}
function juggler(w, solid) {
  const balls = [red, '#31c2f4', '#ffbf1d'].map((k) =>
    solid(w.group, (b) => {
      b.ball(k, 0, 0, 0, 0.066)
      b.hoop(cream, 0, 0, 0, 0.065, 0.065, 0.006)
    }),
  )
  solid(w.neck, (b) => {
    b.cyl(blue, 0, 0.278, 0, 0.174, 0.022, 0.174, 32)
    b.cyl(red, 0, 0.347, 0, 0.134, 0.134, 0.148, 28)
    b.cyl(blue, 0, 0.308, 0, 0.137, 0.04, 0.141, 28)
  })
  solid(w.body, (b) => {
    for (const j of [-1, 1]) {
      b.curve(
        red,
        [
          [j * 0.094, 1.017, 0.132],
          [j * 0.135, 1.305, 0.118],
          [j * 0.133, 1.429, 0.088],
          [j * 0.13, 1.47, -0.034],
          [j * 0.114, 1.018, -0.131],
        ],
        0.016,
      )
      b.ball(red, j * 0.034, 1.409, 0.119, 0.039, 0.026, 0.013)
    }
    b.ball(cream, 0, 1.405, 0.122, 0.016)
  })
  return (t) => {
    for (const [i, ball] of balls.entries()) {
      ball.position.copy(cascade(t, i))
      ball.rotation.y = t * 6 + i
    }
    const p = t / toss
    position(
      w,
      V(0.023 * c(pi * p), 0.925 + 0.006 * c(tau * p), 0),
      -0.037,
      (j) => V(0.171 * j, 0.073, 0.018 * j),
      (j) => {
        const u = (p + (j < 0 ? 1 : 0)) % 2
        if (u < 0.55) return V(j * (0.376 - (0.192 * u) / 0.55), 1.13 - 0.082 * s((pi * u) / 0.55), 0.324)
        const f = (u - 0.55) / 1.45
        return V(j * (0.184 + 0.192 * f), 1.13 + 0.097 * s(pi * f), 0.324)
      },
    )
    w.neck.rotation.set(-0.262 - 0.073 * s(pi * p), 0.242 * c(pi * p), 0.03 * s(pi * p))
  }
}
function postcard(w, solid, posing) {
  const camera = posing
    ? null
    : solid(w.group, (b) => {
        b.box('#292733', 0, 0, 0, 0.204, 0.132, 0.076)
        b.box('#d6d1bc', 0, 0.052, 0, 0.21, 0.03, 0.085)
        b.box(iron, 0, 0.073, 0, 0.083, 0.045, 0.071)
        b.rod(iron, [0, 0, 0.028], [0, 0, 0.146], 0.06, 0.062, 20)
        b.rod('#15628b', [0, 0, 0.144], [0, 0, 0.151], 0.049)
        b.hoop(gold, 0, 0, 0.129, 0.061, 0.061, 0.004)
        b.cyl(iron, -0.071, 0.072, 0, 0.022, 0.023)
        b.ball('#b1daff', 0.018, 0.021, 0.153, 0.013, 0.008, 0.003)
      })
  return (t) => {
    const f = T.MathUtils.smoothstep(c(t * 0.995), -0.54, 0.27)
    const y = 1.069 + 0.505 * f,
      z = 0.337 - 0.108 * f
    if (camera) camera.position.set(0, y, z)
    position(
      w,
      V(0.023 * s(t), 0.922, 0),
      posing ? -0.024 : 0.05 * f,
      (j) => V(0.121 * j, 0.073, (posing ? 0.079 : -0.112) * j),
      (j) =>
        posing
          ? j === 1
            ? V(0.237, 0.926, 0.121)
            : V(-0.27 - 0.097 * s(7 * t) * f, 1.22 + 0.372 * f, 0.242)
          : V(j * 0.109, y - 0.018, z + 0.01),
    )
    w.neck.rotation.set(
      posing ? 0.027 * s(t) : 0.407 * (1 - f),
      posing ? -0.212 + 0.09 * c(t) : -0.053,
      posing ? 0.116 * s(t) : 0,
    )
  }
}
export function performances(scene, solid) {
  const cast = [],
    people = []
  function actor(name, z, side, yaw, index, wardrobe, act, show, female = false) {
    const w = model(scene, solid, female, index, wardrobe)
    const x = garden(z) - side
    w.group.name = name
    w.group.position.set(x, level(z), z)
    w.group.rotation.y = yaw
    const location = { x, z }
    people.push(location)
    const pose = act(w, solid)
    cast.push({ name, w, location, x, z, pose, show })
    return w.group.position
  }
  const stage = (h) => h >= 10 && h < 21.5,
    outing = (h) => h >= 6.5 && h < 20.5
  const music = actor(
    'guitar',
    8,
    1.56,
    -1.167,
    6,
    ['#c87548', '#3b2420', '#20a991', red, blue],
    musician,
    stage,
  )
  actor('cascade', 10.22, 1.54, -1.74, 4, ['#f2ae72', '#8d391f', blue, red, '#b9322d'], juggler, stage)
  const offset = Math.atan2(garden(-11.8) - garden(-14.5), 2.7)
  actor('camera', -14.5, 1.49, offset, 2, undefined, postcard, outing)
  actor(
    'wave',
    -11.8,
    1.49,
    offset - pi + 0.54,
    3,
    undefined,
    (w, solid) => postcard(w, solid, true),
    outing,
    true,
  )
  const animals = pets(scene, solid)
  people.push(animals.dog)
  function update(t, eye) {
    const h = air.hour.value
    for (const a of cast) {
      const on = a.show(h) && air.rain.value < 0.39
      a.location.x = on ? a.x : NaN
      a.w.group.visible = on && Math.hypot(a.x - eye.x, a.z - eye.z) < 160
      if (!a.w.group.visible) continue
      blink(a.w, t)
      a.pose(t)
    }
    animals.update(t, eye, cast[2].w.group.visible)
  }
  return { cast, people, animals, music, update }
}
