import { addedPaths } from './resort-path.js'
import { southStreets, coastLink, parkPaths } from './south-path.js'
import { axis, site, southLimit } from './site.js'
import { mapped, roads } from './geography.js'
import { nearest } from './polyline.js'
import { northWalk, museumRoute } from './district.js'
import { pavement } from './explore.js'
import { route as harbor } from './port-path.js'
import { trail } from './central-path.js'
import { points as antique } from './antique-path.js'
import { outings } from './outings.js'

export const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const xy = (p) => [p.x, p.z]
export const metres = (n) =>
  n < 1000 ? Math.round(n) + ' м' : (n / 1000).toFixed(1).replace('.', ',') + ' км'
export const by = { walk: 'Пешком', bike: 'Велосипед', car: 'Авто' }
export const currentMode = (p) => (p.driving ? 'car' : p.riding ? 'bike' : 'walk')

// Segments may meet at a junction or be close in projection at different heights.
// Join only known connections, then split the two edges containing the route ends.
function network(lines) {
  const edges = []
  for (const path of lines)
    for (let i = 1; i < path.length; i++) {
      if (distance(path[i - 1], path[i]) > 0.001) edges.push([path[i - 1], path[i]])
    }
  function snap(point) {
    let win
    for (const edge of edges) {
      if (distance(...edge) < 0.001) continue
      const q = nearest(...point, edge)
      if (!win || q.dist < win.dist) win = { edge, point: [q.u, q.v], dist: q.dist, at: q.at }
    }
    return win
  }
  function connect(point) {
    const hit = snap(point),
      [a, b] = hit.edge
    edges.splice(edges.indexOf(hit.edge), 1, [a, hit.point], [hit.point, b])
    edges.push([point, hit.point])
  }
  function between(start, end) {
    const from = snap(start),
      to = snap(end),
      vertices = new Map()
    const node = (p) => {
      const key = p.map((c) => c.toFixed(5)).join(',')
      if (!vertices.has(key)) vertices.set(key, { p, cost: Infinity, links: [] })
      return vertices.get(key)
    }
    for (const edge of edges) {
      const cuts = [from, to].filter((q) => q.edge === edge).sort((a, b) => a.at - b.at)
      let a = node(edge[0])
      for (const b of [...cuts.map((q) => node(q.point)), node(edge[1])]) {
        if (a !== b) {
          a.links.push(b)
          b.links.push(a)
        }
        a = b
      }
    }
    const source = node(from.point),
      target = node(to.point),
      queue = new Set([source])
    source.cost = 0
    while (queue.size) {
      let a
      for (const v of queue) if (!a || v.cost < a.cost) a = v
      if (a === target) break
      queue.delete(a)
      for (const b of a.links) {
        const d = a.cost + distance(a.p, b.p)
        if (d < b.cost) {
          b.cost = d
          b.prev = a
          queue.add(b)
        }
      }
    }
    if (!Number.isFinite(target.cost)) return null
    const points = []
    for (let n = target; n; n = n.prev) points.unshift(n.p)
    if (points.length < 2) points.push(target.p)
    return { points, length: target.cost, approach: from.dist }
  }
  return { edges, connect, between }
}
const beach = Array.from({ length: Math.floor((southLimit - 3 + (mapped ? 140 : 105)) / 3) + 1 }, (_, i) => {
  const z = southLimit - 3 - i * 3
  return [axis(z), z]
})
const coast = [beach]
if (mapped)
  coast.push(
    harbor.slice(
      4,
      harbor.findIndex(([x]) => x >= 866),
    ),
  )
const cycle = network(coast)
const walk = network(
  mapped ? [beach, harbor.slice(4), trail, outings[1].points, coastLink, ...parkPaths, ...addedPaths] : coast,
)
if (mapped) {
  for (const net of [walk, cycle]) net.edges.push([beach.at(-1), harbor[4]])
  // Join each side street before adding its own edges.
  for (const path of [northWalk, museumRoute.points, antique]) {
    walk.connect(path[0])
    walk.edges.push(...network([path]).edges)
  }
  walk.connect(pavement.at(-1))
  walk.edges.push(...network([pavement]).edges)
}
const car = network(
  (mapped ? [...roads, ...southStreets] : roads)
    .filter((r) => r.width > 4)
    .map((r) => (r.id === 174296421 ? [...r.p.slice(0, 3), [12, -30.92]] : r.p)),
)
const nets = { walk, bike: cycle, car }
export function itinerary(pose, place, mode) {
  const here = pose.mode === 'walk' && (mode === 'walk' || currentMode(pose) === mode)
  const start = here
    ? xy(pose)
    : mode === 'bike'
      ? site.cycle
      : mode === 'car'
        ? [43, -29.98]
        : xy(site.promenade)
  const goal = place[mode]
  if (!goal) return null
  const path = nets[mode].between(start, goal)
  if (!path) return null
  const end = path.points.at(-1)
  const foot = mode !== 'walk' && distance(end, place.walk) > 8 ? walk.between(end, place.walk) : null
  return {
    ...path,
    mode,
    foot,
    here,
    start,
    place,
    origin: here
      ? 'Вы здесь'
      : mode === 'walk'
        ? 'Набережная у маяка'
        : mode === 'bike'
          ? 'Прокат у маяка'
          : 'Стоянка на Крепостной',
  }
}

// A look-ahead point follows bends instead of aiming directly at the destination.
export function direction(pose, path) {
  // At the destination start and end may project onto the same vertex.
  const [u0, v0] = path.points[0]
  const q =
    path.length < 0.001
      ? { dist: distance(xy(pose), [u0, v0]), remaining: 0, u: u0, v: v0, i: 1 }
      : nearest(pose.x, pose.z, path.points)
  const car = path.mode === 'car',
    bike = path.mode === 'bike'
  const off = q.dist > (car ? 7 : bike ? 5 : 6)
  const arrived = q.remaining + q.dist < (car ? 7 : bike ? 5 : 4)
  if (arrived)
    return {
      arrived,
      label: path.foot ? (car ? 'Выйдите из авто' : 'Сойдите с велосипеда') : 'Вы на месте',
      remaining: 0,
    }
  let x = q.u,
    z = q.v,
    left = off ? 0 : car ? 12 : bike ? 6 : 3
  for (let i = q.i; i < path.points.length && left > 0; i++) {
    const [u, v] = path.points[i],
      d = Math.hypot(u - x, v - z)
    if (d < 0.0001) continue
    const k = Math.min(left / d, 1)
    x += (u - x) * k
    z += (v - z) * k
    left -= d
  }
  const a = pose.yaw - Math.atan2(pose.x - x, pose.z - z)
  const angle = Math.atan2(Math.sin(a), Math.cos(a))
  const arrow = Math.abs(angle) > 2.35 ? '↶' : angle > 0.48 ? '→' : angle < -0.48 ? '←' : '↑'
  const remaining = off ? q.dist : q.remaining + q.dist
  return {
    off,
    remaining,
    label: arrow + ' ' + (off ? 'К маршруту' : path.place.short) + ' · ' + metres(remaining),
  }
}
