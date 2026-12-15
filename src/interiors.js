import { T, Batch, pi, s, c } from './kit.js'
import { roomPose, walkRoom, local, roomClear } from './cafe.js'
import { guestRoom } from './guest-room.js'
import { gallery } from './gallery.js'
import { mapped } from './geography.js'
import { building } from './district.js'
import { frontBlock, frontHeight } from './krepost.js'

// The room and its walkable area use the same local metre grid. The hotel
// occupies the corner above Krepostnaya, looking back towards the lighthouse.
const rooms = {
  hotel: {
    center: [frontBlock[0][0] + 2.03, frontHeight * 0.6 + 0.04, frontBlock[0][1] - 2.12],
    angle: 2.39,
    start: [-0.41, 2.1],
    pitch: -0.161,
    build: guestRoom,
    legal: (x, z) => {
      if (z <= -2.36)
        return z > -3.53 + 0.104 * x * x && Math.abs(x) < 1.76 && (z < -2.85 || Math.abs(x) < 0.57)
      return (
        Math.abs(x) < 1.77 &&
        z < 2.32 &&
        !(x > -0.32 && z > -1.84 && z < 1.53) && // bed & nightstands
        !(x > 0.95 && z > 1.5) && // armchair
        !(x < -1.11 && Math.abs(z) < 1.55)
      )
    },
  },
  museum: {
    center: [building.x, 1.26, building.z],
    angle: pi / 2,
    start: [0, 6.83],
    pitch: 0.004,
    build: gallery,
    legal: (x, z) => Math.abs(x) < 2.06 && z > -6.94 && z < 7.07,
  },
}
export const isVisit = (k) => Object.hasOwn(rooms, k) || k === 'hall' || k === 'terrace'
export function insidePosition(key, x, z) {
  const room = rooms[key]
  if (!room) return local(x, z)
  const {
    center: [X, , Z],
    angle: a,
  } = room
  return [(x - X) * c(a) - (z - Z) * s(a), (x - X) * s(a) + (z - Z) * c(a)]
}
function world(room, u, v) {
  const {
    center: [x, , z],
    angle: a,
  } = room
  return [x + u * c(a) + v * s(a), z - u * s(a) + v * c(a)]
}
export function visitPose(key) {
  const room = rooms[key]
  if (!room) return roomPose(key)
  const [x, z] = world(room, ...room.start)
  return {
    x,
    z,
    y: room.center[1] + 1.56,
    yaw: room.angle,
    pitch: room.pitch,
    fov: key === 'museum' ? 69 : 74,
  }
}
export function visitClear(key, p) {
  const [x, z] = insidePosition(key, p.x, p.z)
  return rooms[key]?.legal(x, z) ?? roomClear(key, x, z)
}
export function moveInside(key, p, dx, dz) {
  const room = rooms[key]
  if (!room) return walkRoom(key, p, dx, dz)
  const [x, z] = insidePosition(key, p.x, p.z)
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.095)),
    a = room.angle
  const du = (dx * c(a) - dz * s(a)) / n,
    dv = (dx * s(a) + dz * c(a)) / n
  let u = x,
    v = z
  for (let i = 0; i < n; i++) {
    if (room.legal(u + du, v)) u += du
    if (room.legal(u, v + dv)) v += dv
  }
  ;[p.x, p.z] = world(room, u, v)
  return Math.hypot(u - x, v - z)
}
export function buildInteriors(scene) {
  if (!mapped) return () => {}
  const outer = scene.children.filter((m) => m.userData.hotelFacade)
  const built = new Map()
  let previous = ''
  return (key) => {
    if (key === previous) return
    if (built.has(previous)) built.get(previous).visible = false
    for (const m of outer) m.visible = key !== 'hotel'
    const room = rooms[key]
    if (room) {
      if (!built.has(key)) {
        const root = new T.Group()
        const b = new Batch(root)
        root.position.set(...room.center)
        root.rotation.y = room.angle
        const light = (x, y, z, tint, power, range) => {
          const bulb = new T.PointLight(tint, power, range, 1.65)
          bulb.position.set(x, y, z)
          root.add(bulb)
        }
        room.build(b, light)
        b.finish()
        built.set(key, root)
        scene.add(root)
      }
      built.get(key).visible = true
    }
    previous = key
  }
}
