import { mapped } from './geography.js'
import { site, rail, spireHeight } from './site.js'
import { destinations } from './destinations.js'
import { ship, sailsView } from './central-path.js'
import { bay } from './port-path.js'
import { cx, cz, ground } from './antique-path.js'
import { places } from './explore.js'
import { V } from './kit.js'

// World-space points, including a line of sight toward the coast for the two panoramas.
function ahead(view, distance, down) {
  return V(view.x - distance * Math.sin(view.yaw), view.y - down, view.z - distance * Math.cos(view.yaw))
}
const light = ['promenade', 'Анапский маяк', 'Поймайте в кадр фонарь маяка', V(0, spireHeight * 0.8, 0), 45]
const shots = mapped
  ? [
      light,
      ['car', 'Москвич-412', 'Снимите «Москвич» на Крепостной', V(43, 0.9, -29.98), 17],
      ['bay', 'Малая бухта', 'Найдите изгиб берега за перилами', ahead(bay, 50, 5), 75],
      ['scarlet', 'Алые паруса', 'Наведите камеру на паруса', V(ship.x, sailsView.y + 2, ship.z), 31],
      ['gates', 'Русские ворота', 'Снимите арку со стороны площади', V(cx, ground + 3, cz), 37],
      ['pier', 'Центральный пирс', 'Посмотрите с пирса на берег', ahead(places.pier, 30, 1.5), 60],
    ]
  : [
      light,
      ['bike', 'Велосипед у моря', 'Наведите камеру на велосипед', V(site.cycle[0], 0.72, site.cycle[1]), 10],
      [
        'sea',
        'Чёрное море',
        'Снимите линию горизонта',
        ahead({ x: rail(15) + 1.18, z: 15, y: site.eye, yaw: 0.93 }, 45, 0),
        69,
      ],
    ]
export const spots = shots.map(([key, title, tip, target, range], i) => {
  const place = destinations.find((d) => d.key === key)
  // The lighthouse is photographed from the promenade, not from its base.
  const walk = key === 'promenade' ? [site.promenade.x, site.promenade.z] : place.walk
  return { key, title, tip, target, range, number: String(i + 1).padStart(2, '0'), place: { ...place, walk } }
})
export function inFrame(spot, camera) {
  if (camera.position.distanceToSquared(spot.target) > spot.range ** 2) return false
  const p = spot.target.clone().project(camera)
  return Math.abs(p.x) < 0.94 && Math.abs(p.y) < 0.96 && Math.abs(p.z) < 1
}

// Continue along the coast, then circle back to any skipped stops.
export function nextSpot(current, records) {
  const start = spots.indexOf(current) + 1
  for (let i = 0; i < spots.length; i++) {
    const spot = spots[(start + i) % spots.length]
    if (!records.has(spot.key)) return spot
  }
  return null
}
