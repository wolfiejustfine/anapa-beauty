import { mapped } from '../src/geography.js'
import { views, overviews, addedPaths, climbs, ridge } from '../src/resort-path.js'
import { destinations } from '../src/destinations.js'
import { itinerary } from '../src/directions.js'
import { openGround } from '../src/roam.js'
import { floor } from '../src/district.js'
import { site } from '../src/site.js'
import { flightFloor } from '../src/free-flight.js'

import { Walker } from '../src/walk.js'
// Follow each turn with real forward input, including acceleration and slide.
function traverse(path) {
  const walker = new Walker(true)
  const [x, z] = path[0],
    p = { x, z, yaw: 0 }
  walker.keys.add('KeyW')
  for (const [u, v] of path.slice(1)) {
    let frames = 0
    while (Math.hypot(u - p.x, v - p.z) > 0.17) {
      p.yaw = Math.atan2(p.x - u, p.z - v)
      walker.advance(p, 1 / 30)
      if (++frames > 2300) return false
    }
  }
  return Math.abs(floor(p.x, p.z) - floor(...path.at(-1))) < 0.25
}
export function checkExpansion() {
  const failures = []
  let samples = 0
  const check = (name, value) => {
    if (!value) failures.push(name)
  }
  for (const [key, p] of Object.entries(views)) {
    const place = destinations.find((d) => d.key === key)
    check('map ' + key, Boolean(place) === mapped)
    if (!mapped) continue
    check('foot ' + key, openGround(p.x, p.z))
    check('height ' + key, Math.abs(p.y - site.eye - floor(p.x, p.z)) < 0.07)
    check('path ' + key, place && itinerary({ mode: 'mini' }, place, 'walk')?.points.length > 1)
    check('overview ' + key, overviews[key] && Number.isFinite(flightFloor(p.x, p.z)))
  }
  if (mapped) {
    for (const i of [1, 3]) {
      check('ascend or descend ' + i, traverse(addedPaths[i]))
      check('return ' + i, traverse([...addedPaths[i]].reverse()))
    }
    check('stairs', climbs.reduce((n, f) => n + f.n, 0) === 837)
    for (const [i, path] of addedPaths.entries()) {
      let previous,
        first = 0
      for (let j = 1; j < path.length; j++) {
        const [a, b] = path[j - 1],
          [u, v] = path[j]
        const count = Math.ceil(Math.hypot(u - a, v - b) / 0.135)
        for (let t = 0; t <= count; t++) {
          const x = a + ((u - a) * t) / count,
            z = b + ((v - b) * t) / count,
            h = floor(x, z)
          const error =
            !Number.isFinite(h) || Math.abs(h - previous) > 0.32
              ? 'height'
              : !openGround(x, z)
                ? 'block'
                : i === 1 && ridge(x, z) > h + 0.01
                  ? 'rock'
                  : ''
          if (error && first++ < 1) failures.push([i, j, error, +x.toFixed(2), +z.toFixed(2), h, previous])
          previous = h
          samples++
        }
      }
      if (first) failures.push('path ' + i + ' errors ' + first)
    }
  }
  return { pass: failures.length === 0, samples, failures }
}
