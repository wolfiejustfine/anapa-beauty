import {
  paths as historyPaths,
  points as oldTown,
  portal,
  ruins,
  arch,
  gateFront,
  digOrbit,
  fortOrbit,
  isFort,
  historicZone,
  nextStep,
  ground,
} from './antique-path.js'
import { centralStrip } from './central.js'
import {
  trail,
  along,
  centerOrbit,
  beachOrbit,
  beachView,
  riverView,
  sailsView,
  hotelView,
  hotelOrbit,
  isCentral,
} from './central-path.js'
import { boardwalk } from './port-land.js'
import { nearest } from './district.js'
import {
  portOrbit,
  bayOrbit,
  gate as harborGate,
  bay,
  route as harborRoute,
  heading,
  grade,
  inPort,
  atDistance,
} from './port-path.js'
import { visitPose, moveInside, visitClear, isVisit } from './interiors.js'
import { pointOfInterest, stops } from './stories.js'
import { T, V, strip, pi } from './kit.js'
import { southLimit, site, level, axis, garden, rail, mix, clamp } from './site.js'
import { mapped } from './geography.js'
import { views, overviews } from './resort-path.js'
function resortNear(x, z) {
  if (!mapped) return null
  if (z > 1860)
    return z > 4180 && z < 4610 && x < 230
      ? 'shingle'
      : Math.hypot(x - 361, z - 4434) < 48
        ? 'steps'
        : 'mountain'
  if (x > 2480) return 'pioneer'
  for (const k of ['arcade', 'strand', 'victory'])
    if (Math.hypot(x - views[k].x, z - views[k].z) < (k === 'victory' ? 76 : 34)) return k
  return null
}
import { southOrbits, southViews, coastLink, parkPaths } from './south-path.js'
import { fountain } from './south-data.js'
import { places, sand, pavement, forecourt, decks, beachSide } from './explore.js'
import { floor } from './district.js'
import { quayY } from './port-path.js'
import { plan, audit, lift, blocked, boomLimit } from './flight.js'
import {
  highView,
  highOrbit,
  highRoute,
  northWalk,
  northLimit,
  resortView,
  gateView,
  museumView,
  sidewalk,
  alley,
  front,
  world,
} from './district.js'
import { wardrobe } from './wardrobe.js'
import { journal, poseOf, validPoint } from './journey.js'
import { seats, seatNearby, restCamera } from './rest.js'
import { parkingMarks } from './parking.js'
import { doorway } from './door.js'
import { Ride, approach, fits } from './ride.js'
import { aheadOnWalk } from './outings.js'
import { cycleModel } from './cycle-model.js'
import { parking } from './drive.js'
import { moskvich } from './moskvich.js'
import { FreeFlight, viewpoint } from './free-flight.js'
import { followCamera } from './follow-camera.js'
import { Walker, resolve, walkable } from './walk.js'
import { clearFooting, openGround } from './roam.js'
export function navigation(camera, scene, canvas, ui, audio, traffic, mirrorTexture) {
  const store = journal(mapped)
  const outfit = wardrobe(store.outfit)
  const rest = restCamera(scene, outfit.dress),
    door = doorway(canvas)
  const params = new URLSearchParams(location.search)
  let lastSave = 0
  function vehicleState(v) {
    return { x: v.x, z: v.z, yaw: v.yaw, meters: v.meters, look: v.look }
  }
  function remember() {
    if (mode !== 'walk' || flight) return
    store.save({
      point: poseOf(seating?.from ?? p),
      mode: room ? 'room' : seating ? 'seat' : car?.active ? 'car' : bike.riding ? 'bike' : 'walk',
      outside: room && outside ? poseOf(outside.p) : undefined,
      room,
      seat: seating?.index,
      seatYaw: seating?.yaw,
      seatPitch: seating?.pitch,
      third,
      zoom: rig.targetZoom,
      outfit: outfit.value,
      bike: bike.docked ? null : vehicleState(bike),
      car: car
        ? {
            ...vehicleState(car),
            manual: car.manual,
            entry: car.entry,
            at: car.at,
            offset: car.offset,
            side: car.side,
            tilt: car.tilt,
            handbrake: car.handbrake,
          }
        : null,
    })
  }
  function restoreVehicles(data, initial = false) {
    const cycle = data?.bike,
      auto = data?.car
    if (!initial || !['bike', 'ride'].includes(view)) {
      bike.home()
      if (validPoint(cycle) && fits(cycle.x, cycle.z, cycle.yaw)) {
        const { x, z, yaw } = cycle
        Object.assign(bike, { x, z, yaw, docked: false, meters: mileage(cycle) })
        bike.place({})
      }
      drawBike(bike)
    }
    if (car && (!initial || !['car', 'drive', 'moskvich'].includes(view))) {
      car.restore(auto)
      drawCar(car, true)
    }
  }
  function mileage(v) {
    return Number.isFinite(v.meters) ? clamp(v.meters, 0, 1e9) : 0
  }
  function groundPose(point) {
    const { x, z } = point
    const [u, v] = walkable(x, z)
    if (!openGround(x, z) && (Math.hypot(u - x, v - z) > 0.05 || !clearFooting(x, z))) return null
    return { ...poseOf(point), y: level(z) + floor(x, z) + site.eye }
  }
  function resume(data) {
    if (!data) return false
    const kind = data.mode,
      prev = kind === 'room' ? groundPose(data.outside) : groundPose(data.point)
    restoreVehicles(data)
    if (kind === 'room') {
      if (!mapped || !prev || !isVisit(data.room) || !visitClear(data.room, data.point)) return false
      outside = { p: prev, mode: 'walk' }
      room = data.room
      p = { ...visitPose(room), ...poseOf(data.point) }
      audio.room(room !== 'terrace')
    } else if (
      kind === 'car' &&
      car &&
      validPoint(data.car) &&
      Math.hypot(car.x - data.car.x, car.z - data.car.z) < 0.06
    ) {
      p = { ...start() }
      car.active = true
      car.handbrake = data.car.handbrake === true
      car.look = bounded(data.car.look, pi * 0.68)
      car.tilt = bounded(data.car.tilt, 0.35)
      car.place(p)
    } else if (kind === 'bike' && !bike.docked) {
      p = { ...start(), pitch: data.point.pitch }
      bike.riding = true
      bike.look = bounded(data.bike.look, pi)
      bike.place(p)
    } else {
      if (!prev) return false
      p = prev
      if (kind === 'seat' && data.seat >= 0 && seatNearby(prev) === data.seat) {
        takeSeat(data.seat)
        seating.u = 1
        if (Number.isFinite(data.seatYaw)) seating.yaw = bounded(data.seatYaw, 1e6)
        seating.pitch = bounded(data.seatPitch, 1.33)
        sit(0)
      }
    }
    mode = 'walk'
    third = data.third === true
    rig.restoreZoom(data.zoom)
    ui.show(mode)
    ui.room(room)
    ui.person(third)
    if (car?.active) ui.driving(car)
    apply(p)
    return true
  }
  function bounded(v, n) {
    return Number.isFinite(v) ? clamp(v, -n, n) : 0
  }
  function dismount() {
    if (car?.active) {
      if (!car.leave(p)) {
        car.active = false
        car.handbrake = true
        p = start()
      }
      drawCar(car, true)
      ui.driving(null)
    }
    if (bike.riding) {
      if (!bike.leave(p, traffic)) {
        bike.riding = false
        bike.halt()
        p = start()
      }
      drawBike(bike)
    }
  }
  function vehiclePose(key) {
    if (key === 'bike') return bike.approach(traffic)
    if (!car) return null
    if (car.entry && car.at === 0) return { ...parking }
    const q = car.exitSpot()
    if (!q) return null
    return { ...q, yaw: Math.atan2(q.x - car.x, q.z - car.z), pitch: -0.26 }
  }
  function goToVehicle(key) {
    if (flight || mode === 'free' || room) return
    const point = vehiclePose(key)
    if (!point) {
      alertUntil = performance.now() + 1650
      return
    }
    if (mode === 'mini' && key === 'bike' && bike.docked) {
      home()
      animate(true, point)
      return
    }
    if (mode === 'mini' && key === 'car' && car.entry && car.at === 0) {
      harborOverview({ ...m, target: [43, 0, -31], distance: 87 })
      animate(true, point)
      return
    }
    clear()
    dismount()
    seating = null
    rest.hide()
    rig.reset()
    mode = 'walk'
    p = point
    ui.show(mode)
    apply(p)
    canvas.animate([{ opacity: 0.12 }, { opacity: 1 }], { duration: 280 })
  }
  const mobileFactor = () => clamp((1.38 - camera.aspect) / 0.92, 0, 1)
  let following = false,
    autoPath = harborRoute
  const bike = (traffic.bike = new Ride()),
    drawBike = cycleModel(scene, outfit.dress)
  drawBike(bike)
  const car = traffic.driver,
    model = mapped ? moskvich(scene, mirrorTexture, outfit.dress) : null,
    drawCar = model?.draw,
    marks = car ? parkingMarks(scene) : null

  const free = new FreeFlight()
  let returnMode
  const rig = followCamera(scene, traffic, outfit.dress)
  rig.setShoulder(outfit.value.shoulder)
  rig.restoreZoom(store.current?.zoom)
  let cabin = false
  let third = new URLSearchParams(location.search).get('person') === '3'
  function changeView() {
    if (mode !== 'walk' || room || ui.busy()) return
    third = !third
    ui.person(third)
  }
  ui.person(third)
  const pilot = new Walker()
  const m = site.miniature,
    player = new Walker(true),
    start = () => ({
      ...site.promenade,
      y: site.eye,
      z: site.promenade.z + 2 * mobileFactor(),
      yaw: site.promenade.yaw - (mapped ? 0.082 : 0.169) * mobileFactor(),
    })
  const view = new URLSearchParams(location.search).get('view')
  restoreVehicles(store.current, true)
  const gatePose = {
    ...harborGate,
    yaw: harborGate.yaw - 0.284 * mobileFactor(),
    fov: 66 + 4 * mobileFactor(),
  }
  const locations = new Map([
    ['flowers', { ...start(), yaw: -0.958, pitch: -0.133 }],
    ['car', parking],
    ['drive', parking],
    ['moskvich', parking],
    ...Object.entries(places),
    ...Object.entries(southViews),
    ...Object.entries(views),
    ['museum', museumView],
    ['sanatorium', resortView],
    ['gate', gateView],
    ['high', highView],
    ['port', gatePose],
    ['scarlet', { ...sailsView, fov: 64 + mobileFactor() * 10 }],
    ['beach', beachView],
    ['river', riverView],
    ['entrance', portal],
    ['ruins', ruins],
    ['gates', arch],
    ['front', gateFront],
    ['bay', bay],
  ])
  // Entry links look along the promenade. These are ordinary walking positions.
  function streetPortrait(arrivals) {
    const z = arrivals ? 26 : -2
    const focus = arrivals ? 31 : -7
    const x = axis(z) - 0.35
    const center = axis(focus) + (arrivals ? 1.69 : 0.49)
    return {
      ...start(),
      x,
      z,
      yaw: Math.atan2(x - center, z - focus),
      pitch: -0.119,
      fov: 36 + mobileFactor() * 22,
    }
  }
  const selected =
    view === 'family' || view === 'guests'
      ? streetPortrait(view === 'guests')
      : view === 'sea'
        ? { ...start(), x: rail(15) + 1.18, z: 15, yaw: 0.93, pitch: 0.045, fov: 63 }
        : view === 'bike' || view === 'ride'
          ? approach()
          : mapped && locations.get(view)
  let p = selected ? { ...selected } : start(),
    mode = selected || view === 'promenade' ? 'walk' : 'mini',
    flight,
    selecting = false,
    orbit
  let room = '',
    outside
  function arrival(key) {
    if (key === 'museum') return { ...museumView }
    if (key === 'hotel') return { ...start(), x: 50.6, z: -33.62, yaw: 1.75, pitch: 0.114 }
    return { ...start(), x: axis(31), z: 31, yaw: -pi / 2, pitch: 0.098 }
  }
  function enter(next) {
    if (!mapped || flight || mode === 'free' || (next && !isVisit(next))) return
    if (next === room || door.previous !== null) return
    if (mode === 'walk' && !document.getElementById('loading')?.isConnected) door.begin(room)
    dismount()
    rest.hide()
    clear()
    select(false)
    if (!room && next) {
      outside = { p: { ...p }, mode }
      if (seating) {
        outside.p = { ...seating.from }
        seating = null
      }
    }
    if (next) {
      p = visitPose(next)
      mode = 'walk'
    } else if (outside) {
      p = outside.p
      mode = outside.mode
      outside = null
    }
    rig.reset()
    room = next
    ui.show(mode)
    ui.room(room)
    audio.room(!!room && room !== 'terrace')
    if (door.previous === null) canvas.animate([{ opacity: 0.06 }, { opacity: 1 }], { duration: 380 })
  }
  let seating,
    ringUntil = 0
  function takeSeat(index) {
    const yaw = p.yaw + Math.atan2(Math.sin(pi / 2 - p.yaw), Math.cos(pi / 2 - p.yaw))
    seating = { index, from: { ...p }, u: 0, to: 1, yaw, pitch: -0.08 }
    rig.reset()
  }
  const distance = ([x, z]) => Math.hypot(p.x - x, p.z - z)
  let alertUntil = 0
  function useCar() {
    clear()
    if (car.active) {
      if (!car.leave(p)) return
    } else {
      if (!car.board(p)) return
      canvas.dispatchEvent(new Event('explore'))
    }
    rig.reset()
    drawCar(car, third)
    ui.driving(car.active ? car : null)
    canvas.animate([{ opacity: 0.12 }, { opacity: 1 }], { duration: 270 })
  }
  function turnCar() {
    if (mode !== 'walk' || !car?.active || ui.busy()) return
    if (car.turn(p)) canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 460 })
  }
  function mount() {
    clear()
    const ok = bike.riding ? bike.leave(p, traffic) : bike.board(p, traffic)
    if (!ok) {
      alertUntil = performance.now() + 1450
      return
    }
    alertUntil = 0
    rig.reset()
    drawBike(bike, third)
    canvas.animate([{ opacity: 0.18 }, { opacity: 1 }], { duration: 280 })
  }
  function bell() {
    if (
      mode !== 'walk' ||
      ui.busy() ||
      (!bike.riding && action() !== 'Сесть на велосипед') ||
      performance.now() < ringUntil
    )
      return
    ringUntil = performance.now() + 550
    audio.bell(V(bike.x, bike.y + 1.08, bike.z))
  }
  function action() {
    if (room) return ui.visits?.action(room, p) ?? ''
    if (seating) return 'Встать'
    if (bike.riding) return 'Сойти'
    if (car?.active) return 'Выйти из авто'
    if (car?.canBoard(p)) return 'Сесть в «Москвич»'
    const d = distance([bike.x, bike.z])
    if (d < (bike.docked ? 3.2 : 1.88) && (!bike.docked || d < distance(site.bench)))
      return 'Сесть на велосипед'
    if (seatNearby(p) >= 0) return 'Присесть'
    const index = pointOfInterest(p.z, p.x)
    return index >= 0 ? stops[index].label : near() ? 'О маяке' : ''
  }
  function interact() {
    if (mode !== 'walk' || ui.busy()) return
    clear()
    if (room) {
      ui.visits?.interact(room, p)
      return
    }
    const label = action()
    if (seating) {
      if (seating.to === 1) seating.to = 0
    } else if (label === 'Присесть') {
      takeSeat(seatNearby(p))
    } else if (car?.active || label === 'Сесть в «Москвич»') useCar()
    else if (bike.riding || label === 'Сесть на велосипед') mount()
    else if (label === 'О маяке') ui.info()
    else if (pointOfInterest(p.z, p.x) >= 0) ui.story(pointOfInterest(p.z, p.x))
  }
  function sit(dt) {
    const a = seating
    const [x, z] = seats[a.index],
      chair = { x: x - 0.12, z }
    a.u = clamp(a.u + (a.to ? 1 : -1) * dt * 1.35, 0, 1)
    const k = a.u * a.u * (3 - 2 * a.u)
    // Approach from the aisle before crossing the bench edge, clear of the reader.
    p.z = mix(a.from.z, chair.z, Math.min(1, k * 1.8))
    p.x = mix(a.from.x, chair.x, k * k)
    p.y = mix(a.from.y, level(z) + 1.235, k * k)
    p.yaw = mix(a.from.yaw, a.yaw, k)
    p.pitch = mix(a.from.pitch, a.pitch, k)
    if (!a.to && a.u === 0) {
      seating = null
      clear()
    }
  }
  function home() {
    orbit = { ...m, target: V(...m.target) }
  }
  function southLanding({ x, z }) {
    for (const [key, view] of Object.entries(southOrbits))
      if (Math.hypot(x - view.target[0], z - view.target[2]) < 70) return { ...southViews[key] }
    if (openGround(x, z)) return { ...start(), x, z, y: site.eye, yaw: overview().yaw }
    if (z > 1251) return { ...southViews[z > 1555 ? 'grove' : 'headland'] }
    return { ...highView, x: axis(z), z }
  }
  function coastOverview() {
    orbit = { ...m, ...highOrbit, target: V(...highOrbit.target) }
    select(false)
  }
  home()
  const path = strip(
    scene,
    (z) => [
      rail(z) + 0.58,
      Math.min(
        garden(z) - 0.43,
        Math.abs(z) < 3 ? -Math.sqrt(9 - z * z) : 1e3,
        z > 13.6 && z < 22.6 ? site.cycle[0] - 0.75 : 1e3,
      ),
      level(z) + 0.035,
    ],
    new T.MeshBasicMaterial({ color: 0x48fff0, transparent: true, opacity: 0.46, depthWrite: false }),
    northLimit,
    southLimit,
    0.125,
  )
  const quarter = new T.Group()
  if (mapped) {
    scene.add(quarter)
    boardwalk(quarter, path.material, true)
    centralStrip(quarter, path.material, true)
    const tile = new T.PlaneGeometry(1, 1).rotateX(-pi / 2)
    const beach = new T.Mesh(
      new T.ShapeGeometry(new T.Shape(sand.map(([x, z]) => new T.Vector2(x, -z)))).rotateX(-pi / 2),
      path.material,
    )
    beach.position.y = quayY + 0.106
    quarter.add(beach)
    const plaza = new T.Mesh(new T.CircleGeometry(18.9, 48).rotateX(-pi / 2), path.material)
    plaza.position.set(fountain[0], 0.066, fountain[1])
    quarter.add(plaza)
    const southTiles = [[coastLink, 2.77], ...parkPaths.map((p) => [p, 1.52])]
    for (const [route, w, h = 0] of [...historyPaths, ...decks, ...southTiles]) {
      for (let i = 1; i < route.length; i++) {
        const [x, z] = route[i - 1],
          [u, v] = route[i],
          strip = new T.Mesh(tile, path.material)
        strip.position.set((x + u) / 2, (h ? quayY : ground) + h + 0.093, (z + v) / 2)
        strip.scale.set(Math.hypot(u - x, v - z) + 0.22, 1, w * 1.91)
        strip.rotation.y = Math.atan2(z - v, u - x)
        quarter.add(strip)
      }
    }
    for (const trail of [
      northWalk,
      forecourt,
      pavement,
      sidewalk,
      alley,
      [world(-15, 11.9), world(13.45, 11.9)],
      [world(0, 11.9), world(0, 5)],
    ]) {
      for (let i = 1; i < trail.length; i++) {
        const [x, z] = trail[i - 1],
          [u, v] = trail[i]
        const strip = new T.Mesh(tile, path.material)
        strip.position.set((x + u) / 2, 0.035, (z + v) / 2)
        strip.scale.set(
          Math.hypot(u - x, v - z),
          1,
          trail === pavement ? 1.12 : trail === forecourt ? 1.54 : 2.1,
        )
        strip.rotation.y = Math.atan2(z - v, u - x)
        quarter.add(strip)
      }
    }
  }
  function select(v) {
    quarter.visible = v
    selecting = v
    path.visible = v
    ui.pick(v)
    canvas.style.cursor = v ? 'crosshair' : 'grab'
  }
  select(false)
  function harborOverview(m) {
    orbit = { ...m, target: V(...m.target) }
    select(false)
  }
  if (mapped && Object.hasOwn(overviews, view)) harborOverview(overviews[view])
  if (mapped && ['harbor', 'port'].includes(view)) harborOverview(portOrbit)
  if (mapped && ['cove', 'bay'].includes(view)) harborOverview(bayOrbit)
  if (mapped && ['gorgippia', 'entrance', 'ruins'].includes(view)) harborOverview(digOrbit)
  if (mapped && ['fort', 'gates', 'front'].includes(view)) harborOverview(fortOrbit)
  if (mapped && view === 'hotels') harborOverview(hotelOrbit)
  if (mapped && ['central', 'scarlet'].includes(view)) harborOverview(centerOrbit)
  if (mapped && ['street', 'krepost', 'car', 'drive', 'moskvich'].includes(view))
    harborOverview({ ...m, target: [76, 0, 9], distance: 108 })
  if (mapped && ['sand', 'beach', 'shore', 'pier'].includes(view)) harborOverview(beachOrbit)
  if (mapped && (view === 'river' || view === 'bridge'))
    harborOverview({ ...beachOrbit, target: [2405, -19, -646], distance: 125 })
  if (mapped && (view === 'grove-air' || view === 'headland-air' || Object.hasOwn(southViews, view)))
    harborOverview(southOrbits[view.split('-')[0]])
  if (mapped && view === 'cliffs') coastOverview()
  function overview() {
    const angle = orbit.angle + (mapped ? 0.032 : 0.299) * mobileFactor()
    let pos = V()
      .setFromSphericalCoords(orbit.distance, pi / 2 - orbit.elevation, angle)
      .add(orbit.target)
    if (mapped) pos.x += 8.95 * mobileFactor()
    pos.y = Math.max(pos.y, orbit.target.x > 1150 ? -6 : 9 + 11 * clamp((pos.x + 4) / 21, 0, 1))
    pos.y = lift(pos)
    return {
      x: pos.x,
      y: pos.y,
      z: pos.z,
      yaw: angle,
      pitch: -Math.atan2(pos.y - orbit.target.y, orbit.distance * Math.cos(orbit.elevation)),
      fov: mapped ? orbit.fov / (1 + 0.43 * mobileFactor()) : m.fov,
    }
  }
  let sightPitch = 0
  function apply(a) {
    camera.position.set(a.x, a.y, a.z)
    const narrow = clamp((1.38 - camera.aspect) / 0.92, 0, 1)
    const extra =
      mapped && camera.aspect < 0.69
        ? clamp((0.69 - camera.aspect) * 63, 0, 20) *
          (1 - T.MathUtils.smoothstep(Math.hypot(a.x - parking.x, a.z - parking.z), 0.1, 2.4))
        : 0
    const lens = a.fov + extra
    const fov = a.framed
      ? a.fov
      : lens * (1 + narrow * mix(mix(0.48, 0.35, clamp((a.fov - 21) / 34, 0, 1)), 0.13, a.shoulder ?? 0))
    // Shift the lens up for street views, keeping the centre ray on the same point.
    // Ease back to the symmetric projection for steep inclinations and portrait framing.
    sightPitch = a.pitch
    const shift =
      0.115 *
      T.MathUtils.smoothstep(a.pitch, 0, 0.23) *
      (1 - T.MathUtils.smoothstep(a.pitch, 0.23, 0.75)) *
      (1 - narrow)
    camera.rotation.set(a.pitch - shift, a.yaw, 0, 'YXZ')
    const half = (fov * pi) / 360
    camera.fov = (Math.atan(Math.tan(half + shift) - Math.tan(shift)) * 360) / pi
    camera.updateProjectionMatrix()
    if (shift) {
      camera.projectionMatrix.elements[9] = Math.tan(shift) * camera.projectionMatrix.elements[5]
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    }
    camera.updateMatrixWorld()
  }
  function animate(down, next) {
    following = false
    if (flight) return
    select(false)
    player.reset()
    points.clear()
    if (down) p = next || start()
    const high = overview(),
      low = { ...p }
    high.yaw = low.yaw + Math.atan2(Math.sin(high.yaw - low.yaw), Math.cos(high.yaw - low.yaw))
    let curve = plan(high, low)
    if (!curve && down && (low.x > 0 || inPort(low.x, low.z)) && mapped) {
      // A selected point may be under a tree. Stay on this footway.
      for (const dx of [-1, 1, -2.5, 2.5, -4, 4]) {
        const [x, z] = walkable(low.x + dx, low.z)
        const safe = { ...low, x, z, y: level(z) + floor(x, z) + site.eye }
        curve = plan(high, safe)
        if (curve) {
          Object.assign(low, safe)
          p = { ...safe }
          break
        }
      }
      if (!curve) {
        select(true)
        return
      }
    }
    if (!curve && down) {
      // A low branch or a globe can cover a picked point. Keep the same z when possible.
      for (let dz of [0, 0.45, -0.45, 1.2, -1.2]) {
        let [x, z] = resolve(axis(low.z + dz), low.z + dz)
        const safe = { ...low, x, z, y: level(z) + site.eye }
        const alt = plan(high, safe)
        if (alt) {
          curve = alt
          Object.assign(low, safe)
          if (down) p = { ...safe }
          break
        }
      }
    }
    if (!curve) {
      if (down) {
        select(true)
        return
      }
      // Last resort for an enclosed position after a walk. Never fly through the obstacle.
      mode = 'mini'
      rig.reset()
      apply(high)
      canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480 })
      ui.show(mode)
      audio.update(0, 0)
      return
    }
    flight = { high, low, curve, down, pull: !down && rig.state.blend > 0, t: performance.now() }
    mode = 'flight'
    ui.show(mode)
  }
  function switchFlight(spot) {
    if (flight || room || seating || ui.busy()) return
    clear()
    select(false)
    if (mode === 'free' && !spot) {
      mode = returnMode
      ui.show(mode)
      canvas.animate([{ opacity: 0.15 }, { opacity: 1 }], { duration: 280 })
      return
    }
    remember()
    const entering = mode !== 'free'
    if (entering) {
      returnMode = mode
      mode = 'free'
      ui.show(
        mode,
        car?.active
          ? 'К машине'
          : bike.riding
            ? 'К велосипеду'
            : returnMode === 'walk'
              ? 'К прогулке'
              : 'Город сверху',
      )
      if (car?.active) drawCar(car, true)
      if (bike.riding) drawBike(bike, true)
    }
    const street = returnMode === 'walk'
    const a = spot
      ? typeof spot === 'string'
        ? viewpoint(spot)
        : spot
      : street
        ? {
            x: camera.position.x,
            y: camera.position.y,
            z: camera.position.z,
            yaw: camera.rotation.y,
            pitch: sightPitch,
            fov: 57,
          }
        : overview()
    if (['concert', 'photo', 'dolphins'].includes(spot)) {
      // Preserve the full horizontal span of the scene on portrait displays.
      a.fov += (spot === 'dolphins' ? 44 : 39) * clamp((1.27 - camera.aspect) / 0.81, 0, 1)
    }
    free.start(a, !spot && street)
    apply(free.pose)
    if (spot && !entering) canvas.animate([{ opacity: 0.12 }, { opacity: 1 }], { duration: 320 })
  }
  function toggleLanding() {
    if (mode !== 'free' || ui.busy()) return
    clear()
    select(!selecting)
  }
  function land(hit) {
    if (!hit || ui.busy()) return ui.miss()
    const { x: a, z: b } = hit.point
    const [x, z] = mapped && (b > 376 || resortNear(a, b)) && openGround(a, b) ? [a, b] : walkable(a, b)
    const y = site.eye + level(z) + floor(x, z)
    // Reject hidden targets and moving traffic. Keep the original pose until
    // the destination is accepted so cancel still returns to the bicycle.
    if (
      Math.hypot(x - a, z - b) > 1.24 ||
      (mapped && Math.abs(z - 40) < 2.2 && Math.abs(x - 81.31) < 4.2) ||
      blocked({ x, y, z }) ||
      boomLimit(camera.position, { x, y, z }) < 1
    )
      return ui.miss()
    for (const pool of [traffic.people, traffic.riders, traffic.port || []]) {
      if (
        pool.some((w) =>
          w.travel !== undefined
            ? Math.hypot(w.position.x - x, (w.z - z) * 0.53) < 0.76
            : Math.hypot(w.x - x, w.z - z) < 0.7,
        )
      )
        return ui.miss()
    }
    const yaw = free.pose.yaw
    clear()
    select(false)
    dismount()
    rig.reset()
    p = { ...start(), x, y, z, yaw, pitch: 0.012 }
    mode = 'walk'
    apply(p)
    ui.show(mode)
    canvas.animate([{ opacity: 0.06 }, { opacity: 1 }], { duration: 350 })
    canvas.dispatchEvent(new Event('explore'))
  }
  function exit() {
    if (mode === 'free') {
      switchFlight()
      return
    }
    if (room) {
      enter('')
      return
    }
    if (seating) {
      seating.to = 0
      seating.exit = true
    } else if (mode === 'walk') {
      remember()
      if (car?.active || bike.riding) {
        clear()
        dismount()
        rig.reset()
      }
      const district = resortNear(p.x, p.z)
      if (district) {
        const m = overviews[district]
        harborOverview(
          Math.hypot(m.target[0] - p.x, m.target[2] - p.z) < 145
            ? m
            : { ...m, target: [p.x, p.y, p.z], distance: 126 },
        )
      } else if (mapped && p.z > 376) {
        const view = p.x > 140 && p.z > 1555 ? southOrbits.grove : southOrbits.headland
        harborOverview(
          Math.hypot(view.target[0] - p.x, view.target[2] - p.z) < 67
            ? view
            : { ...view, target: [p.x, 1, p.z], distance: 108 },
        )
      } else if (isFort(p.x, p.z)) harborOverview(fortOrbit)
      else if (historicZone(p.x, p.z) && nearest(p.x, p.z, historyPaths[1][0]).dist < 2)
        harborOverview(digOrbit)
      else if (inPort(p.x, p.z) && Math.hypot(p.x - orbit.target.x, p.z - orbit.target.z) > 270) {
        harborOverview(
          isCentral(p.x, p.z)
            ? { ...centerOrbit, target: [p.x, grade(p.x) + 1.4, p.z], distance: 96 }
            : p.x > 897
              ? portOrbit
              : { ...bayOrbit, target: [p.x, grade(p.x), p.z] },
        )
      } else if (!inPort(p.x, p.z) && (orbit.target.z < -200 || orbit.target.z > 376)) home()
      animate(false)
    } else if (selecting) select(false)
  }
  const points = new Map()
  const el = ui.stick
  let stickID
  function stick(e) {
    const r = el.getBoundingClientRect(),
      dx = e.clientX - r.left - r.width / 2,
      dz = e.clientY - r.top - r.height / 2,
      sz = Math.max(36, Math.hypot(dx, dz))
    if (seating && Math.hypot(dx, dz) > 12) seating.to = 0
    player.stickRun = Math.hypot(dx, dz) > 51
    player.ax = dx / sz
    player.az = dz / sz
    el.firstElementChild.style.transform = 'translate(' + player.ax * 36 + 'px,' + player.az * 36 + 'px)'
  }
  el.onpointerdown = (e) => {
    following = false
    el.setPointerCapture((stickID = e.pointerId))
    stick(e)
  }
  el.onpointermove = (e) => {
    if (e.pointerId === stickID) stick(e)
  }
  function release() {
    stickID = null
    player.stickRun = false
    player.ax = player.az = 0
    el.firstElementChild.style.transform = ''
  }
  el.onlostpointercapture = release
  function clear() {
    free.stop()
    car?.halt()
    player.carBrake = false
    bike.halt()
    following = false
    player.reset()
    points.clear()
    release()
  }
  window.addEventListener('pagehide', remember)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) remember()
  })
  window.addEventListener('blur', clear)
  document.addEventListener('visibilitychange', clear)
  window.addEventListener('keyup', (e) => player.keys.delete(e.code))
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyF' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (!e.repeat) switchFlight()
      return
    }
    if (mode === 'free' && !ui.busy() && e.code !== 'Escape') {
      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.code === 'KeyG') {
          if (!e.repeat) toggleLanding()
          return
        }
        if (e.code.startsWith('Arrow') && e.target.tagName !== 'SELECT') e.preventDefault()
        player.keys.add(e.code)
      }
      return
    }
    if (e.code === 'KeyV' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (!e.repeat) changeView()
      return
    }
    following = false
    if (ui.busy()) return
    if (e.code === 'Escape') {
      if (seating) seating.to = 0
      else exit()
      return
    }
    if (mode === 'walk') {
      if (e.code.startsWith('Arrow')) e.preventDefault()
      if (e.code === 'KeyB' && !e.repeat) bell()
      else if (car?.active && e.code === 'KeyP' && !e.repeat && !e.ctrlKey && !e.metaKey) car.togglePark()
      else if (car?.active && e.code === 'KeyT' && !e.repeat) audio.toggleRadio()
      else if (car?.active && e.code === 'KeyR' && !e.repeat) turnCar()
      else if ((bike.riding || car?.active) && e.code === 'Space') {
        e.preventDefault()
        player.keys.add(e.code)
      } else if (e.code === 'KeyE' && !e.repeat) interact()
      else if (seating && (e.code.startsWith('Arrow') || ['KeyA', 'KeyS', 'KeyW', 'KeyD'].includes(e.code)))
        seating.to = 0
      else player.keys.add(e.code)
    }
  })
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.onwheel = (e) => {
    if (mode === 'free') {
      e.preventDefault()
      free.zoom(e.deltaY)
      return
    }
    if (mode === 'walk' && third && !room && !car?.active) {
      e.preventDefault()
      rig.zoom(e.deltaY)
    }
    if (mode === 'mini') {
      e.preventDefault()
      orbit.distance = clamp(orbit.distance * Math.exp(e.deltaY * 0.001), 25, mapped ? 350 : 145)
    }
  }
  canvas.onpointerdown = (e) => {
    following = false
    if (mode === 'flight') return
    canvas.setPointerCapture(e.pointerId)
    points.set(e.pointerId, { x: e.clientX, y: e.clientY, r: e.button === 2, d: 0 })
    if (points.size > 1) points.forEach((v) => (v.d = 20))
  }
  canvas.onpointermove = (e) => {
    let v = points.get(e.pointerId)
    if (!v) return
    let dx = e.clientX - v.x,
      dy = e.clientY - v.y
    v.d += Math.hypot(dx, dy)
    if (mode === 'free') {
      const other = [...points.values()].find((a) => a !== v)
      if (other) {
        const before = Math.hypot(v.x - other.x, v.y - other.y)
        const after = Math.hypot(e.clientX - other.x, e.clientY - other.y)
        if (before > 2 && after > 2) free.zoom(1000 * Math.log(before / after))
      } else free.rotate(dx, dy)
    } else if (mode === 'walk') {
      if (third && !room && !car?.active && points.size === 2) {
        const other = [...points.values()].find((a) => a !== v)
        const before = Math.hypot(v.x - other.x, v.y - other.y),
          after = Math.hypot(e.clientX - other.x, e.clientY - other.y)
        if (before > 2 && after > 2) rig.zoom(1000 * Math.log(before / after))
        v.x = e.clientX
        v.y = e.clientY
        return
      }
      if (seating) {
        v.x = e.clientX
        v.y = e.clientY
        seating.yaw -= dx * 0.004
        seating.pitch = clamp(seating.pitch - dy * 0.004, -1.23, 1.33)
        return
      }
      if (car?.active) {
        car.look = clamp(car.look - dx * 0.004, -pi * 0.68, pi * 0.68)
        car.tilt = clamp(car.tilt - dy * 0.004, -0.44, 0.35)
      } else if (bike.riding) {
        bike.look = clamp(bike.look - dx * 0.004, -pi, pi)
        p.pitch = clamp(p.pitch - dy * 0.004, -0.82, 1.08)
      } else {
        p.yaw -= dx * 0.004
        p.pitch = clamp(p.pitch - dy * 0.004, -1.34, 1.42)
      }
    } else if (points.size === 2 || v.r) {
      const b = [...points.values()].find((a) => a !== v)
      if (b) {
        orbit.distance = clamp(
          (orbit.distance * Math.hypot(v.x - b.x, v.y - b.y)) /
            Math.max(1, Math.hypot(e.clientX - b.x, e.clientY - b.y)),
          25,
          mapped ? 350 : 145,
        )
        dx *= 0.5
        dy *= 0.5
      }
      const f = (orbit.distance / innerHeight) * 0.45,
        ca = Math.cos(overview().yaw),
        sa = Math.sin(overview().yaw)
      orbit.target.x = clamp(orbit.target.x - (ca * dx + sa * dy) * f, -18, mapped ? 3940 : 42)
      orbit.target.z = clamp(
        orbit.target.z - (-sa * dx + ca * dy) * f,
        mapped ? -2820 : -88,
        mapped ? 4850 : 88,
      )
    } else if (!selecting || v.d > 6) {
      orbit.angle -= dx * 0.005
      orbit.elevation = clamp(orbit.elevation + dy * 0.004, 0.23, 1.37)
    }
    v.x = e.clientX
    v.y = e.clientY
  }
  canvas.onpointercancel = (e) => points.delete(e.pointerId)
  canvas.onpointerup = (e) => {
    const v = points.get(e.pointerId)
    points.delete(e.pointerId)
    if (car?.active && cabin && mode === 'walk' && v && v.d < 7 && !v.r) {
      const ray = new T.Raycaster()
      ray.setFromCamera({ x: (v.x / innerWidth) * 2 - 1, y: 1 - (v.y / innerHeight) * 2 }, camera)
      if (ray.intersectObject(model.radio).length) audio.toggleRadio()
    }
    if (selecting && v && v.d < 7 && !v.r) {
      const ray = new T.Raycaster()
      ray.setFromCamera({ x: (v.x / innerWidth) * 2 - 1, y: 1 - (v.y / innerHeight) * 2 }, camera)
      const hit = ray.intersectObjects([path, quarter], true)[0]
      if (mode === 'free') return land(hit)
      if (mapped && hit && hit.point.z > 376) {
        const { x, z } = hit.point
        if (!openGround(x, z)) return ui.miss()
        animate(true, { ...start(), x, z, y: site.eye, yaw: overview().yaw, pitch: 0.012 })
        return
      }
      if (hit && hit.object !== path) {
        // Keep landings off the traffic lanes at the crossing.
        const drop = hit.point.x
        const safeX = hit.point.z > 30 && Math.abs(drop - 81.31) < 4.4 ? (drop < 81.31 ? 76.9 : 85.72) : drop
        const [x, z] = walkable(safeX, hit.point.z)
        if (beachSide(x, z) && (nearest(x, z, trail).dist > 3 || x > 2403)) {
          const y = site.eye + floor(x, z)
          if (!blocked({ x, y, z }))
            animate(true, {
              ...start(),
              x,
              y,
              z,
              yaw: x > 2380 ? -0.72 : Math.atan2(x - 1920.9, z + 741.35),
              pitch: -0.02,
            })
          return
        }
        const yaw =
          x > 74 && x < 79 && z >= -34 && z < 39
            ? 0.026
            : z < -60
              ? z < -128
                ? Math.atan2(x - 74.39, z + 135.3)
                : 0.01
              : z < -27 && x > 73
                ? 0.01
                : x < 153
                  ? -Math.PI / 2
                  : Math.atan2(x - front[0], z - front[1])
        if (inPort(x, z)) {
          if (
            historicZone(x, z) &&
            Math.min(...historyPaths.map(([path]) => nearest(x, z, path).dist)) < nearest(x, z, trail).dist
          ) {
            const aim = isFort(x, z) ? arch : z < -233 ? portal : ruins
            animate(true, { ...aim, x, z })
            return
          }
          if (isCentral(x, z)) {
            const q = nearest(x, z, trail),
              front = along(q.at + 6)
            animate(true, {
              ...start(),
              x,
              z,
              y: grade(x) + site.eye,
              yaw: q.remaining < 3 ? -0.74 : Math.atan2(x - front.x, z - front.z),
              pitch: 0.01,
            })
            return
          }
          const q = nearest(x, z, harborRoute)
          animate(true, { ...start(), x, z, y: site.eye + grade(x), yaw: heading(x, z, q), pitch: 0.01 })
        } else if (!blocked({ x, y: site.eye, z })) animate(true, { ...start(), x, z, yaw, pitch: 0.055 })
        return
      }
      if (hit) {
        let [x, z] = resolve(hit.point.x, hit.point.z)
        animate(true, {
          ...start(),
          x,
          z,
          y: site.eye + level(z),
          yaw: mapped && z < -76 ? Math.atan2(x + 9, z + 111) : Math.atan2(x, z),
          pitch: Math.min(0.5, 4 / Math.hypot(x, z)),
        })
      }
    }
  }
  const near = () => Math.hypot(p.x, p.z) < (mapped ? 14 : 7)
  ui.actions({
    toCar: () => goToVehicle('car'),
    park: () => car?.togglePark(),
    storage: () => store.available,
    wardrobe(open) {
      outfit.edit(open, () => {
        rig.setShoulder(outfit.value.shoulder)
        if (mode === 'walk') remember()
        else store.saveOutfit(outfit.value)
      })
    },
    turnCar,
    driveMode(manual, reset) {
      if (!car?.active) return
      clear()
      if (reset) {
        car.home(manual)
        Object.assign(p, parking)
        car.board(p)
        canvas.animate([{ opacity: 0.1 }, { opacity: 1 }], { duration: 280 })
      } else if (manual) {
        car.manual = true
        car.entry = car.meters === 0
        car.reason = ''
        car.place(p)
      }
      ui.driving(car)
    },
    brake: (on) => {
      player.carBrake = on
    },
    fly: switchFlight,
    land: toggleLanding,
    altitude: (value) => {
      free.lift(value)
    },
    rate: (value) => {
      free.rate = value
    },
    bell,
    toBike: () => goToVehicle('bike'),
    changeView,
    enter,
    act: interact,
    go: () =>
      animate(
        true,
        resortNear(orbit.target.x, orbit.target.z)
          ? { ...views[resortNear(orbit.target.x, orbit.target.z)] }
          : mapped && historicZone(orbit.target.x, orbit.target.z)
            ? { ...(isFort(orbit.target.x, orbit.target.z) ? arch : ruins) }
            : mapped && orbit.target.z < -200
              ? {
                  ...(orbit.target.x > 2290
                    ? riverView
                    : orbit.target.x > 1750
                      ? beachView
                      : orbit.target.x > 1140
                        ? locations.get('scarlet')
                        : orbit.target.x > 1055
                          ? {
                              ...hotelView,
                              yaw: hotelView.yaw - 0.406 * mobileFactor(),
                              fov: hotelView.fov + 5 * mobileFactor(),
                            }
                          : orbit.target.x > 785
                            ? gatePose
                            : bay),
                }
              : mapped && orbit.target.z > 376
                ? southLanding(orbit.target)
                : mapped && orbit.target.z > 110
                  ? { ...highView }
                  : undefined,
      ),
    exit,
    pick: () => select(!selecting),
    home,
    clear,
  })
  ui.show(mode)
  if (view === 'fly') switchFlight(new URLSearchParams(location.search).get('spot') || 'light')
  if (view === 'bench') {
    p = { ...start(), x: site.bench[0] - 1.64, z: site.bench[1], yaw: pi / 2, pitch: -0.08 }
    mode = 'walk'
    third = params.get('person') !== '1'
    ui.show(mode)
    ui.person(third)
    takeSeat(0)
    seating.u = 1
    sit(0)
  }
  if (view === 'ride') mount()
  if (mapped && view === 'drive') useCar()
  const target = new URLSearchParams(location.search).get('visit')
  if (mapped && isVisit(target)) {
    p = arrival(target)
    mode = 'walk'
    enter(target)
  }
  if (new URLSearchParams(location.search).has('debug')) window.auditRoutes = () => audit(overview())
  return {
    clear,
    enter,
    get canResume() {
      return !!store.current
    },
    resume() {
      return resume(store.current) || resume(store.previous)
    },
    get renderRoom() {
      return door.previous ?? room
    },
    captureDoor: door.capture,
    follow(on, path) {
      autoPath = path ?? harborRoute
      clear()
      pilot.reset()
      pilot.keys.add('KeyW')
      pilot.keys.add('ShiftLeft')
      following = on && mode === 'walk' && !room && !seating && !bike.riding && !car?.active
    },
    get following() {
      return following
    },
    get room() {
      return room
    },
    stopPick: () => select(false),
    get observer() {
      return mode === 'walk'
        ? car?.active
          ? { ...p, driving: true }
          : bike.riding
            ? { ...p, cycling: true }
            : p
        : camera.position
    },
    get pose() {
      const point = mode === 'free' ? free.pose : mode === 'mini' ? orbit.target : p
      return {
        mode,
        room,
        driving: !!car?.active,
        riding: bike.riding,
        x: point.x,
        z: point.z,
        yaw: camera.rotation.y,
      }
    },
    landmark(name) {
      if (mode !== 'mini' || !mapped) return false
      if (['fort', 'gorgippia'].includes(name)) {
        harborOverview(name === 'fort' ? fortOrbit : digOrbit)
        return true
      }
      if (name === 'hotels') {
        harborOverview(hotelOrbit)
        return true
      }
      if (name === 'central' || name === 'sand') {
        harborOverview(name === 'central' ? centerOrbit : beachOrbit)
        return true
      }
      if (name === 'harbor' || name === 'cove') {
        harborOverview(name === 'harbor' ? portOrbit : bayOrbit)
        return true
      }
      if (name === 'cliffs') {
        coastOverview()
        return true
      }
      if (Object.hasOwn(southOrbits, name)) harborOverview(southOrbits[name])
      if (name === 'street' || name === 'krepost') harborOverview({ ...m, target: [76, 0, 9], distance: 108 })
      if (name === 'car') harborOverview({ ...m, target: [43, 0, -31], distance: 87 })
      if (name === 'pier' || name === 'shore') harborOverview(beachOrbit)
      if (name === 'bridge') harborOverview({ ...beachOrbit, target: [2418, -19, -663], distance: 125 })
      animate(true, { ...locations.get(name) })
      return !!flight
    },
    outing(r) {
      if (mode !== 'mini' || !mapped) return false
      if (r.cycle) {
        bike.home()
        drawBike(bike)
        home()
        animate(true, approach())
        if (flight) flight.mountBike = true
      } else {
        const [[x, z], [u, v]] = r.points
        if (r.key === 'pier') harborOverview(beachOrbit)
        else home()
        animate(true, {
          ...start(),
          x,
          z,
          y: site.eye + floor(x, z),
          yaw: Math.atan2(x - u, z - v),
          pitch: 0.01,
          fov: 66,
        })
      }
      return !!flight
    },
    begin(z, dir) {
      if (Array.isArray(z)) {
        if (mode !== 'mini' || !mapped) return false
        if (z === oldTown[0]) {
          harborOverview(digOrbit)
          animate(true, { ...portal, x: z[0], z: z[1] })
          return !!flight
        }
        animate(true, {
          ...start(),
          x: z[0],
          y: site.eye + (z === trail[0] ? grade(z[0]) : 0),
          z: z[1],
          yaw:
            z === trail[0]
              ? 1.97
              : z === harborRoute[0]
                ? 0.18
                : z === highRoute.points[0]
                  ? -pi + 0.035
                  : -pi / 2 + (z[1] < 0 ? 0.004 : 0.038),
          pitch: 0.012,
        })
        return !!flight
      }
      if (mode !== 'mini') return false
      const [x, at] = resolve(axis(z), z)
      animate(true, {
        ...start(),
        x,
        z: at,
        y: site.eye + level(at),
        pitch: mapped && dir < 0 ? 0.225 : 0.12,
        yaw: mapped
          ? dir > 0
            ? Math.atan2(x - axis(20), z - 20)
            : -0.018
          : Math.atan2(x - axis(z + dir * 6), -dir * 6),
      })
      return !!flight
    },
    get state() {
      return {
        mode,
        room,
        person: third && !room ? 3 : 1,
        outfit: outfit.value,
        saved: !!store.current,
        storage: store.available,
        bike: { ...bike },
        car: car ? { ...car, street: car.street } : null,
        avatar: rig.state,
        player: [p.x, p.y, p.z, p.yaw, p.pitch],
        free: mode === 'free' ? free.state : null,
        route: flight?.curve.kind,
        clipped: room ? !visitClear(room, p) : blocked(camera.position),
        position: camera.position.toArray(),
        near: near(),
        seated: !!seating,
        action: action(),
        selecting,
      }
    },
    windshield: model?.glass,
    boardCar: useCar,
    inspectCar() {
      clear()
      rig.reset()
    },
    get inCabin() {
      return mode === 'walk' && car?.active && cabin
    },
    tourEndpoints: () => [overview(), start()],
    resetOverview() {
      remember()
      door.cancel()
      rest.hide()
      clear()
      dismount()
      room = ''
      seating = outside = flight = null
      rig.reset()
      mode = 'mini'
      ui.person(third)
      ui.show(mode)
      ui.room(room)
      audio.room(false)
      select(false)
      home()
    },
    visit(key) {
      if (!mapped || !isVisit(key)) return
      this.resetOverview()
      p = arrival(key)
      mode = 'walk'
      enter(key)
    },
    jump(key) {
      this.resetOverview()
      if (key === 'bike' || (mapped && key === 'car')) {
        goToVehicle(key)
        return
      }
      if (key === 'terrace') {
        p = { ...start(), x: axis(31), z: 31 }
        mode = 'walk'
        enter('terrace')
        return
      }
      if (mapped && Object.hasOwn(overviews, key)) harborOverview(overviews[key])
      if (mapped && Object.hasOwn(southOrbits, key)) harborOverview(southOrbits[key])
      const target =
        key === 'sea'
          ? { ...start(), x: rail(15) + 1.18, z: 15, yaw: 0.93, pitch: 0.045 }
          : locations.get(key)
      p = { ...start(), ...target }
      mode = 'walk'
      apply(p)
      ui.show(mode)
      canvas.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 280 })
    },
    walkCheckpoint() {
      if (mode !== 'walk' || room || seating || car?.active || bike.riding) return null
      const { x, z, yaw, pitch } = p
      return { x, z, yaw, pitch }
    },
    resumeWalk(point) {
      // Recheck the surface against the current scene, including the stairs and pier.
      const pose = groundPose({ ...start(), ...point })
      if (!pose) return false
      this.resetOverview()
      p = pose
      mode = 'walk'
      apply(p)
      ui.show(mode)
      return true
    },
    travel(journey) {
      const { here, mode: vehicle, points } = journey
      clear()
      if (!here) {
        // A planned ride starts at its published trailhead.
        if (vehicle === 'car' || vehicle === 'bike') {
          this.resetOverview()
          if (vehicle === 'car') {
            car.home(true)
            p = { ...parking }
          } else {
            bike.home()
            p = approach()
          }
          mode = 'walk'
          ui.show(mode)
        } else this.jump('promenade')
      }
      if (seating) {
        p = { ...seating.from }
        seating = null
        rig.reset()
      }
      if (vehicle === 'car') {
        car.manual = true
        if (!here) {
          if (!car.board(p)) return false
          if (points.at(-1)[0] < car.x && points[1][0] < car.x) car.turn(p)
        }
        car.place(p)
        ui.driving(car)
      } else if (vehicle === 'bike' && !here) {
        if (!bike.board(p, traffic)) return false
        if (points.at(-1)[1] > bike.z) bike.yaw += pi
        bike.place(p)
      } else if (vehicle === 'walk' && here) {
        if (car?.active) useCar()
        if (bike.riding) mount()
        if (bike.riding || car?.active) return false
      }
      return true
    },
    parked() {
      if (!mapped || mode !== 'mini') return
      if (!car.entry || car.at !== 0) {
        goToVehicle('car')
        return
      }
      harborOverview({ ...m, target: [43, 0, -31], distance: 87 })
      p = { ...parking }
      mode = 'walk'
      ui.show(mode)
      canvas.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 280 })
    },
    explore(a) {
      switchFlight(a)
    },
    frame(t, dt, featured) {
      if (marks) marks.hide()
      if (door.previous !== null) return
      if (!seating || !third) rest.hide()
      if (featured) {
        apply(featured)
        audio.update(clamp(1 - (featured.y - site.sea) / 115, 0.03, 1), 0)
        return
      }
      if (car && !car.active) drawCar(car, true)
      if (mode === 'free') {
        if (!ui.busy()) free.step(dt, player)
        apply(free.pose)
        ui.telemetry(free.state)
        audio.update(clamp(1 - free.state.altitude / 115, 0.03, 1), 0)
      } else if (flight) {
        const { high, low, curve, down, pull } = flight
        const elapsed = t - flight.t
        if (pull && elapsed < 310) {
          apply(rig.update(p, dt, 0, 0, false))
          audio.update(1, 0)
          return
        }
        rig.reset()
        const delay = pull ? 310 : 0,
          u = clamp((elapsed - delay) / (3000 - delay), 0, 1),
          v = down ? u : 1 - u,
          k = v * v * (3 - 2 * v),
          pos = curve.getPoint(k)
        let yaw = mix(high.yaw, low.yaw, k),
          pitch = mix(high.pitch, low.pitch, k) - 0.22 * Math.sin(pi * k)
        apply({ ...pos, yaw, pitch, fov: mix(high.fov, low.fov, k) })
        if (u >= 1) {
          mode = down ? 'walk' : 'mini'
          const mountBike = flight.mountBike
          flight = null
          ui.show(mode)
          if (mountBike) mount()
        }
        audio.update(k, 0)
      } else if (mode === 'walk') {
        if (t - lastSave > 1250) {
          remember()
          lastSave = t
        }
        if (car?.active) {
          if (!ui.busy()) car.step(p, dt, player, points.size > 0)
          const view = car.camera(third)
          cabin = !!view.cabin
          drawCar(car, !cabin, audio.radioOn)
          if (!cabin && car.reverse > 0.25) marks.show(car)
          apply(view)
          ui.near(action(), false, bike, 0, 0)
          ui.driving(car)
          audio.update(1, 0, 0, Math.abs(car.speed))
          return
        }
        if (bike.riding) {
          if (!ui.busy()) bike.step(p, dt, player, traffic, points.size > 0)
          const cam = rig.update(p, dt, 0, 0, third, true)
          const k = cam.shoulder ?? 0
          drawBike(bike, k > 0.75)
          // Eye slightly behind the bars so the brake cables and grips stay in view.
          const eye = {
            x: cam.x - 0.159 * (1 - k) * Math.sin(bike.yaw),
            y: cam.y,
            z: cam.z - 0.159 * (1 - k) * Math.cos(bike.yaw),
          }
          apply({
            ...cam,
            ...(blocked(eye) ? {} : eye),
            pitch: mix(p.pitch - 0.415, cam.pitch - 0.035, k),
            fov: mix(87, cam.fov, k),
          })
          ui.near(action(), false, bike, ringUntil, alertUntil)
          audio.update(1, 0, bike.speed)
          return
        }
        const back = seating?.exit
        if (following && !ui.busy()) {
          const q = nearest(p.x, p.z, autoPath)
          if (q.dist > 5 || q.remaining < 2.1 || seating) following = false
          else {
            const custom = autoPath !== oldTown && autoPath !== trail && autoPath !== harborRoute
            const to = custom
              ? aheadOnWalk(autoPath, q)
              : (autoPath === oldTown ? nextStep : autoPath === trail ? along : atDistance)(
                  q.at + Math.max(1.45, 3.55 - q.dist),
                )
            const diff =
              (autoPath === oldTown && q.remaining < 3.65
                ? gateFront.yaw
                : Math.atan2(p.x - to.x, p.z - to.z)) - p.yaw
            const angle = Math.atan2(Math.sin(diff), Math.cos(diff))
            p.yaw += angle * (1 - Math.exp(-dt * 7))
            p.pitch +=
              ((autoPath === oldTown ? (q.remaining < 18 ? 0.302 : 0.061) : -0.068) +
                Math.min(0, (grade(to.x) - grade(p.x)) * 0.26) -
                p.pitch) *
              (1 - Math.exp(-dt * 3))
            if (autoPath === oldTown && q.remaining < 12) p.fov += (76 - p.fov) * (1 - Math.exp(-dt * 3))
            if (Math.abs(angle) > 1.04) pilot.keys.delete('KeyW')
            else pilot.keys.add('KeyW')
          }
        }
        const lastX = p.x,
          lastZ = p.z
        let dist =
          ui.busy() || seating
            ? 0
            : (following ? pilot : player).advance(
                p,
                dt,
                traffic,
                room ? (dx, dz) => moveInside(room, p, dx, dz) : null,
              )
        if (seating) {
          sit(dt)
          if (!seating) rest.hide()
        }
        if (!seating && back) {
          animate(false)
          return
        }
        const lens =
          seating && third
            ? rest.view(
                { ...p, yaw: seating.yaw, pitch: seating.pitch },
                t,
                seating.index,
                rig.targetZoom,
                seating.u,
              )
            : rig.update(p, dt, p.x - lastX, p.z - lastZ, third && !room && !seating)
        apply(door.arrive(lens))
        ui.near(action(), !!seating, bike, ringUntil, alertUntil, car?.entry && car.at === 0)
        audio.update(room && room !== 'terrace' ? 0.1 : 1, dist)
      } else {
        apply(overview())
        audio.update(0, 0)
      }
    },
  }
}
