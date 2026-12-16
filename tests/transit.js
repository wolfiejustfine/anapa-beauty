import { site, rail, shore, level, activityLimits, mooring } from '../src/site.js'
import { V } from '../src/kit.js'
export function checkTransit() {
  const crowd = window.crowd,
    {
      riders,
      transit: { cars, vessel, birds },
    } = crowd
  const eye = V(...[site.promenade.x, 1.65, site.promenade.z])
  let bikeGap = Infinity,
    carGap = Infinity,
    seaGap = Infinity,
    yieldGap = Infinity,
    resumed = false,
    stopped = false,
    railGap = Infinity,
    sailGap = Infinity
  // An earlier simulation may have left the first cyclist near the loop boundary.
  const rider = riders.find((r) => r.z + 16 < activityLimits[1]) || riders[0]
  const z = rider.z + 16 < activityLimits[1] ? rider.z + 16 : activityLimits[0] + 12
  for (let k = 0; k < 3350; k++) {
    if (k < 380) eye.set(rail(z) + 1.03, level(z) + 1.65, z)
    // Step sideways off the cycle line. Returning to the default camera could
    // place the same obstacle back in front of this rider in the art layout.
    else eye.set(rail(z) + 3.36, level(z) + 1.65, z)
    const t = k * 0.05
    crowd.step(t, 0.05, eye)
    crowd.update(0.05, eye)
    for (const r of riders) {
      railGap = Math.min(railGap, r.position.x - rail(r.z))
      for (const w of crowd.people) bikeGap = Math.min(bikeGap, Math.hypot(w.x - r.position.x, w.z - r.z))
      if (k < 380 && r === rider) {
        yieldGap = Math.min(yieldGap, Math.hypot(eye.x - r.position.x, eye.z - r.z))
        if (r.speed < 0.05 && Math.abs(z - r.z) < 3) stopped = true
      }
      if (r === rider && stopped && k > 380 && r.speed > 2) resumed = true
    }
    for (let i = 0; i < cars.length; i++)
      for (let j = 0; j < i; j++) carGap = Math.min(carGap, cars[i].distanceTo(cars[j]))
    seaGap = Math.min(seaGap, shore(vessel.z) - vessel.x)
    // Minimum over the entire swing of the mooring, even on a later pass.
    for (const [x, z] of site.boats) {
      const dx = Math.max(0, Math.abs(x - vessel.x) - mooring.x)
      const dz = Math.max(0, Math.abs(z - vessel.z) - mooring.z)
      sailGap = Math.min(sailGap, Math.hypot(dx, dz))
    }
    for (const p of [...cars, vessel, ...birds])
      if (!Number.isFinite(p.lengthSq())) throw Error('Nonfinite pose')
  }
  return {
    pass:
      bikeGap > 0.61 &&
      carGap > 2.42 &&
      yieldGap > 1.3 &&
      seaGap > 11 &&
      sailGap > 5 &&
      resumed &&
      railGap > 0.92,
    bikeGap,
    carGap,
    seaGap,
    sailGap,
    yieldGap,
    railGap,
    resumed,
    stopped,
  }
}
