import { dolphins } from './dolphins.js'
import { performances } from './artists.js'
import { observers } from './pier-visitors.js'
import { regatta } from './regatta.js'
import { southLife } from './south-life.js'
import { beachLife } from './beach-life.js'
import { vehicle } from './traffic-models.js'
import { drive, motorboat, wave } from './transit.js'
import { Driver } from './drive.js'
import { residents } from './residents.js'
import { air } from './climate.js'
import { site, mooring } from './site.js'
import { carLights } from './lights.js'
import { mapped } from './geography.js'
import { walkers, travelers } from './walkers.js'
import { T, V, s, c, pi, cream, gold, iron, Batch } from './kit.js'
// Smaller joints, trim and buttons do not need the sphere mesh used for hulls.
const smallBall = new T.SphereGeometry(1, 10, 6)
class MovingBatch extends Batch {
  ball(color, x, y, z, w, h = w, d = w, r = 0, mat) {
    if (Math.max(w, h, d) > 0.079) return super.ball(color, x, y, z, w, h, d, r, mat)
    this.add(smallBall, color, x, y, z, w, h, d, r, mat)
  }
}
// Group parts of rigid moving objects into one draw per material.
export function solid(host, fn) {
  const o = new T.Group()
  host.add(o)
  const b = new MovingBatch(o)
  fn(b)
  // Allocate the final vertex streams once. Transform shared source geometry
  // directly instead of cloning every shoe, wheel, limb and item of clothing.
  let count = 0,
    total = 0
  for (const { geo, items, mat } of b.parts.values()) {
    if (mat.transparent) continue
    count += geo.attributes.position.count * items.length
    total += (geo.index || geo.attributes.position).count * items.length
  }
  const pos = new Float32Array(count * 3),
    nor = new Float32Array(count * 3),
    colors = new Float32Array(count * 3)
  const indices = count < 65535 ? new Uint16Array(total) : new Uint32Array(total)
  const normalMatrix = new T.Matrix3(),
    v = V()
  let offset = 0,
    index = 0
  for (const { geo, items, mat } of b.parts.values()) {
    if (mat.transparent) {
      for (const [m] of items) {
        const sh = new T.Mesh(geo, mat)
        sh.applyMatrix4(m)
        o.add(sh)
      }
      continue
    }
    const { position, normal } = geo.attributes
    for (const [m, color] of items) {
      normalMatrix.getNormalMatrix(m)
      for (let i = 0; i < position.count; i++) {
        const j = (offset + i) * 3
        v.fromBufferAttribute(position, i).applyMatrix4(m).toArray(pos, j)
        v.fromBufferAttribute(normal, i).applyNormalMatrix(normalMatrix).toArray(nor, j)
        color.toArray(colors, j)
      }
      if (geo.index) {
        const list = geo.index.array
        for (let i = 0; i < list.length; i++) indices[index++] = offset + list[i]
      } else {
        for (let i = 0; i < position.count; i++) indices[index++] = offset + i
      }
      offset += position.count
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(pos, 3))
  geometry.setAttribute('normal', new T.BufferAttribute(nor, 3))
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
  geometry.setIndex(new T.BufferAttribute(indices, 1))
  let mesh = new T.Mesh(geometry, moving)
  mesh.castShadow = mesh.receiveShadow = true
  o.add(mesh)
  return o
}
const moving = new T.MeshPhongMaterial({
  vertexColors: true,
  shininess: 24,
  specular: 0x151210,
  side: T.DoubleSide,
})
function yacht(scene, x, z, size) {
  const o = solid(scene, (b) => {
    b.ball(cream, 0, 0.33, 0, 2.38, 0.396, 0.722)
    b.ball('#25517a', 0, 0.19, 0, 2.37, 0.25, 0.71)
    b.box(cream, 0.34, 0.684, 0, 1.52, 0.343, 0.882)
    b.box('#315d70', 0.34, 0.74, 0, 1.242, 0.18, 0.91)
    for (const j of [-1, 1]) {
      b.rod(cream, [-1.64, 0.52, j * 0.42], [1.68, 0.52, j * 0.42], 0.024)
      for (let n = -2; n <= 2; n++) {
        const a = [n * 0.58, 0.56, j * 0.49]
        b.rod(cream, a, [a[0], 0.89, a[2]], 0.012)
      }
      b.rod(cream, [-1.16, 0.89, j * 0.49], [1.16, 0.89, j * 0.49], 0.013)
    }
    b.cyl(umber, -0.37, 3.54, 0, 0.044, 6.92, 0.025)
    b.rod(umber, [-2.15, 0.62, 0], [-0.37, 6.8, 0], 0.014)
    b.rod(cream, [2, 0.51, 0], [-0.37, 6.87, 0], 0.012)
    for (let j of [-1, 1]) {
      let g = new T.BufferGeometry(),
        pts = [],
        idx = []
      for (let i = 0; i < 11; i++) {
        const a = i / 10
        pts.push(
          -0.37 + 0.11 * j + 0.034 * a,
          1.16 + 5.54 * a,
          0,
          -0.37 + 0.11 * j + j * 1.83 * (1 - a),
          1.04 + 5.64 * a,
          0.07,
        )
        if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1)
      }
      g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
      g.setIndex(idx)
      g.computeVertexNormals()
      b.add(g, j === 1 ? '#ffbd29' : '#ffdc62', 0, 0, 0, 1, 1, 1)
    }
  })
  const pennant = solid(o, (b) => {
    b.rod(cream, [0, 0, 0], [0, 0.49, 0], 0.014)
    const flag = new T.BufferGeometry()
    flag.setAttribute(
      'position',
      new T.Float32BufferAttribute([0, 0.27, 0, 0, 0.49, 0, 0.674, 0.385, 0.012], 3),
    )
    flag.computeVertexNormals()
    b.add(flag, '#f34d2b', 0, 0, 0, 1, 1, 1)
  })
  pennant.position.set(-0.37, 6.85, 0)
  o.scale.setScalar(size)
  return (t) => {
    pennant.rotation.y = 0.72 + 0.13 * s(air.windTravel.value * 6.2 + x)
    const X = x + mooring.x * s(0.091 * t),
      Z = z + mooring.z * s(0.061 * t),
      yaw = -0.47 + 0.12 * s(0.07 * t)
    // The hull averages the two long waves of the offshore water mesh.
    const height = (offset) => {
      const u = X + c(yaw) * offset,
        v = Z - s(yaw) * offset
      return wave(u, v, t)
    }
    const a = height(-1.83 * size),
      f = height(1.83 * size)
    o.position.set(X, site.sea + (a + f + 2 * height(0)) * 0.25, Z)
    o.rotation.set(0.032 * s(t) * air.gust.value, yaw, Math.atan2(f - a, 3.66 * size), 'YXZ')
  }
}
const umber = '#69412e'
import { fleet } from './fleet.js'
function gull(scene, i, sources, port = false) {
  const o = solid(scene, (b) => {
    b.ball('#ffffff', 0, 0, 0.016, 0.092, 0.096, 0.292)
    b.ball(cream, 0, 0.066, 0.247, 0.086)
    for (const j of [-1, 1]) {
      b.ball(iron, 0.069 * j, 0.087, 0.284, 0.014)
      for (let k = 0; k < 4; k++)
        b.ball(cream, 0.028 * j * k, 0.019, -0.272, 0.034, 0.016, 0.149, [0, -0.076 * j * k, 0])
    }
    b.rod(gold, [0, 0.06, 0.298], [0, 0.06, 0.44], 0.044, 0.002)
    b.box(cream, 0, 0.019, -0.268, 0.183, 0.022, 0.206)
  })
  const wings = [-1, 1].map((j) =>
    solid(o, (b) => {
      b.ball('#ffffff', j * 0.226, 0.071, 0, 0.279, 0.039, 0.126, [0, 0.09 * j, 0.286 * j])
      b.ball(cream, j * 0.544, 0.083, -0.073, 0.245, 0.031, 0.087, [0, 0.34 * j, -0.269 * j])
      for (let n = 0; n < 4; n++)
        b.ball(
          n < 2 ? cream : '#394253',
          j * (0.635 + n * 0.054),
          0.031 - 0.015 * n,
          -0.184 + 0.021 * n,
          0.148,
          0.014,
          0.026,
          [0, j * (0.68 - 0.077 * n), -j * 0.35],
        )
      b.ball('#413c46', j * 0.781, 0.015, -0.169, 0.145, 0.024, 0.044, [0, 0.49 * j, -0.32 * j])
    }),
  )
  sources.push(o.position)
  return (t) => {
    o.visible = air.night.value < 0.86 - i * 0.073 && air.rain.value < 1.16 - 0.17 * i
    const a = t * (0.211 + 0.009 * i) + i * 0.82
    const radius = 7.6 + i * 1.25
    const seaX = port ? 1054 : mapped ? -22 : -16
    o.position.set(
      seaX - i * 3.1 + radius * c(a),
      (port ? -10 : 5.58) + i * 0.87 + 1.15 * s(a * 1.54) + 0.75 * s(0.54 * t + i),
      (port ? -697 : 4) - i * 5.36 + 13.5 * s(a),
    )
    o.rotation.set(-0.1 * c(a * 1.54), Math.atan2(-radius * s(a), 13.5 * c(a)), 0.28 + 0.18 * s(a * 2), 'YXZ')
    wings.forEach(
      (g, k) =>
        (g.rotation.z =
          (k ? 1 : -1) *
          (0.13 + 0.078 * c(0.83 * t + i) + 0.48 * s(t * 12.7 + i) * Math.max(0, c(a * 4)) ** 2)),
    )
  }
}
function car(scene, k, side, slot, count, sources, driver) {
  const kind = side === 0 ? (slot === 19 ? 1 : 3) : [0, 2, 1, 3, 2, 0][(slot + (side < 0 ? 2 : 0)) % 6]
  const { body, roll } = vehicle(scene, solid, k, kind)
  sources.push(body.position)
  if (side === 0) {
    // Kerbside parking on the cross streets away from the pedestrian promenade.
    const z = slot === 0 ? -30.94 : 50.88 - (slot + 9.91) * 0.02492
    body.position.set(slot || 43, -0.016, z + 1.65)
    body.rotation.y = pi / 2 + (slot === 0 ? 0.004 : 0.025)
    return () => {}
  }
  const lamps = carLights(body)
  const route = drive(body, side, slot, count, driver)
  return (t, dt, eye) => {
    route(t, dt, eye)
    roll()
    lamps()
  }
}
export function activity(scene, audio) {
  const driver = mapped ? new Driver(new URLSearchParams(location.search).get('steering') !== 'route') : null
  let moves = site.boats.map((a) => yacht(scene, ...a))
  const cars = [],
    birds = [],
    vessel = motorboat(scene, solid)
  moves.push(vessel.update)
  for (let i = 0; i < 6; i++) moves.push(gull(scene, i, birds))
  const colors = ['#e84433', '#fbb621', '#37c3ed', '#439f99', '#ec7056', '#fff6db']
  for (const side of [-1, 1])
    for (let i = 0; i < 6; i++)
      moves.push(car(scene, colors[(i + (side === 1 ? 0 : 2)) % 6], side, i, 6, cars, driver))
  if (mapped) for (const [i, x] of [19, 32].entries()) moves.push(car(scene, colors[i + 1], 0, x, 0, []))
  const crowd = walkers(scene, solid)
  crowd.driver = driver
  const local = residents(scene, solid)
  const visitors = mapped ? travelers(scene, solid) : null
  const south = mapped ? southLife(scene, solid) : null
  const beach = mapped ? beachLife(scene, solid) : null
  const pier = mapped ? observers(scene, solid) : null
  crowd.beach = beach
  crowd.pier = pier
  crowd.marine = regatta(scene, solid)
  crowd.port = visitors ? [...visitors.people, ...beach.people, ...pier.people, ...south.people] : []
  crowd.pod = dolphins(scene, solid)
  crowd.acts = performances(scene, solid)
  crowd.port.push(...crowd.acts.people)
  crowd.riders = local.riders
  if (mapped) {
    fleet(scene, solid, moves)
    for (let i = 0; i < 5; i++) moves.push(gull(scene, i, birds, true))
  }
  audio.sources(cars, birds, local.riders, vessel.position, crowd.acts, crowd.pod)
  crowd.transit = { cars, birds, vessel: vessel.position }
  crowd.step = (t, dt, eye) => {
    for (const fn of moves) fn(t, dt, eye)
    local.update(t, dt, eye, audio)
  }
  if (new URLSearchParams(location.search).has('debug')) window.crowd = crowd
  function advance(t, dt, eye) {
    crowd.step(t, dt, eye)
    crowd.update(dt, eye)
    crowd.acts.update(t, eye)
    crowd.pod.update(t, eye)
    visitors?.update(dt, eye)
    beach?.update(t, dt, eye)
    south?.update(t, dt, eye)
    pier?.update(t, eye)
    crowd.marine.update(t, eye)
  }
  advance.crowd = crowd
  return advance
}
