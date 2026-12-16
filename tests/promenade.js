import { V } from '../src/kit.js'
import { site, shore, garden, rail } from '../src/site.js'
import { mapped } from '../src/geography.js'
import { air } from '../src/climate.js'
import { cascade, toss } from '../src/artists.js'
import { breach, podX } from '../src/dolphins.js'
import { surfLine } from '../src/soundscape.js'
import { courses } from '../src/regatta.js'
import { stroll } from '../src/polyline.js'

export function checkPromenade() {
  const failures = new Set()
  const check = (ok, name) => {
    if (!ok) failures.add(name)
  }
  const crowd = window.crowd
  const eye = V(garden(9) - 5, 1.65, 8)
  const { acts, pod } = crowd
  const original = [air.hour, air.night, air.rain].map((k) => k.value)
  const stage = (hour, wet = 0) => {
    air.hour.value = hour
    air.night.value = hour > 22 ? 1 : 0
    air.rain.value = wet
    crowd.update(0, eye)
    acts.update(1, eye)
    pod.update(1.64, V(podX, site.sea + 3, -14))
  }
  try {
    stage(18)
    const n = crowd.people.length
    check(
      acts.cast.every((a) => a.w.group.visible),
      'day cast',
    )
    check(acts.animals.pup.root.visible && acts.animals.tabby.root.visible, 'pets')
    for (const a of acts.people) {
      check(a.x > rail(a.z) + 1.85 && a.x < garden(a.z) - 0.56, 'between garden and cycle lane')
    }
    const kid = crowd.people.find((w) => w.balloon)
    check(kid.scale < 0.73 && kid.parent.scale > 0.84, 'proportions')
    check(
      crowd.people.some((w) => w.luggage),
      'luggage',
    )
    const hand = (w, side) => w.forearms[side === 1 ? 1 : 0].localToWorld(V(-side * 0.002, -0.288, 0.102))
    const string = kid.balloon.getWorldPosition(V())
    check(hand(kid, kid.side).distanceTo(string) < 0.015, 'balloon grip')
    check(pod.animals[0].root.visible && pod.spray.count > 0, 'surface')
    stage(8)
    check(!acts.cast[0].w.group.visible && acts.cast[2].w.group.visible, 'morning')
    stage(23)
    check(crowd.people.length < n && !crowd.people.some((w) => w.balloon), 'night crowd')
    check(
      acts.people.every((a) => Number.isNaN(a.x)),
      'no invisible blockers',
    )
    check(!pod.spray.visible && pod.animals.every((d) => !d.root.visible), 'night sea')
    stage(15, 1)
    check(acts.cast.every((a) => !a.w.group.visible) && !acts.animals.pup.root.visible, 'shelter')
    stage(18)
    for (let i = 0; i < 3; i++) {
      const high = cascade((i + 1.775) * toss, i)
      check(high.y > 2 && high.y < 2.2, 'cascade height')
      for (let f = 0; f <= 120; f++) {
        const t = f * 0.027
        check(cascade(t, i).distanceTo(cascade(t + 0.001, i)) < 0.0055, 'cascade continuity')
        check(cascade(t, i).distanceTo(cascade(t, (i + 1) % 3)) > 0.125, 'ball separation')
      }
    }
    let seaGap = Infinity,
      boatGap = Infinity
    for (const [path] of courses) {
      if (path[0][0] > 500) continue
      const length = 2 * (path[3] - path[2] + Math.PI * path[5])
      for (let u = 0; u < length; u += 0.33) {
        const { x, z } = stroll(path, u)
        boatGap = Math.min(boatGap, Math.hypot(x - podX, z + 14) - 6.13)
      }
    }
    for (let f = 0; f < 145; f++) {
      const t = f * 0.067
      pod.update(t, V(podX, site.sea + 4, -14))
      check(pod.spray.count <= pod.spray.instanceMatrix.count, 'spray pool')
      for (let i = 0; i < 3; i++) {
        const p = breach(t, i)
        seaGap = Math.min(seaGap, shore(p.z) - p.x)
        const launch = (mapped ? -72.6 : -30) + (mapped ? 1.5 : 4) * Math.sin(0.022 * p.z)
        check(Math.abs(launch - p.x) > 7, 'launch lane')
        for (const [x, z] of site.boats) check(Math.hypot(x - p.x, z - p.z) > 9, 'mooring')
        const d = pod.animals[i]
        if (d.root.visible) check(d.root.position.toArray().every(Number.isFinite), 'finite position')
      }
    }
    check(boatGap > 4.5 && seaGap > 15, 'swimming area')
    check(pod.spray.instanceMatrix.array.every(Number.isFinite), 'spray vertices')
    const [x, z, dx, dz] = surfLine(eye)
    check(
      Math.abs(x - shore(eye.z)) < 0.01 && z === eye.z && Math.abs(Math.hypot(dx, dz) - 1) < 1e-6,
      'surf at cliff',
    )
    if (mapped) {
      const [x, z] = surfLine(V(2060, -20, -611))
      check(x > 1850 && z < -320, 'surf at pier')
    }
    return { pass: failures.size === 0, failures: [...failures], seaGap, boatGap }
  } finally {
    ;[air.hour.value, air.night.value, air.rain.value] = original
    crowd.update(0, eye)
    acts.update(1, eye)
  }
}
