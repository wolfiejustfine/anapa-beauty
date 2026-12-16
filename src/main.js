import { rearView } from './rear-view.js'
import { presentation } from './presentation.js'
import { buildInteriors } from './interiors.js'
import { buildCafe } from './cafe.js'
import { archive } from './archive.js'
import { overhead } from './overhead.js'
import { guide } from './guide.js'
import { T, Batch, time } from './kit.js'
import { finish } from './render.js'
import { buildLand } from './port-land.js'
import { coast } from './coast.js'
import { lighthouse } from './tower.js'
import { town } from './town.js'
import { roofDetail } from './roofing.js'
import { gardenLife, park, foliageDetail } from './garden.js'
import { expand } from './resort-land.js'
import { floor } from './district.js'
import { growSouth } from './grove.js'
import { highBank } from './high-bank.js'
import { street } from './street.js'
import { activity } from './life.js'
import { navigation } from './camera.js'
import { sound } from './audio.js'
import { interfaceUI } from './ui.js'

import { mapped } from './geography.js'
import { buildClearance } from './flight.js'
import { climate, air } from './climate.js'
import { illumination, beaconPeriod } from './lights.js'
import { showers } from './rain.js'
const canvas = document.querySelector('canvas')
if (!canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' })) {
  document.body.textContent = 'Для прогулки нужен WebGL 2. Проверьте аппаратное ускорение в браузере.'
  throw new Error('WebGL2 unavailable')
}
const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(54, 1, 0.065, 1300)
scene.background = new T.Color(0x9bcaff)
scene.fog = new T.FogExp2(0xfbdacb, mapped ? 0.00152 : 0.00265)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
const sun = new T.DirectionalLight(0xffdeac, 4.14)
sun.position.set(-44, 16, -14)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -29, right: 29, top: 21, bottom: -19, near: 0.1, far: 110 })
if (mapped) Object.assign(sun.shadow.camera, { left: -37, right: 37, top: 28, bottom: -18, far: 145 })
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(3072, 3072)
sun.shadow.normalBias = 0.014
sun.shadow.bias = -0.000052
const fill = new T.HemisphereLight(0xb6cbff, 0xffc7aa, 1.99)
scene.add(sun, sun.target, fill)
const params = new URLSearchParams(location.search)
const sky = climate(params, scene, sun, fill)
renderer.info.autoReset = false
const post = finish(renderer, scene, camera)
let q = matchMedia('(pointer:coarse)').matches ? 0 : 1
function resize() {
  camera.aspect = innerWidth / innerHeight
  renderer.setSize(innerWidth, innerHeight, false)
  camera.updateProjectionMatrix()
  post.resize(q)
}
onresize = resize
resize()
const b = new Batch(scene)
const promenadeStone = coast(scene, b)
const optics = lighthouse(b)
town(scene, b)
gardenLife(scene, b)
street(scene, b)
park(b)
if (mapped) highBank(b)
const cafeRoom = buildCafe(scene, b)
cafeRoom('')
if (mapped) buildLand(scene, b)
const updateSouth = mapped ? growSouth(scene, b) : null
const updateResort = mapped ? expand(scene, b, promenadeStone) : null
buildClearance(b)
b.finish()
const enterInterior = buildInteriors(scene)
const updateVisibility = foliageDetail(scene, sun)
const updateRoofs = roofDetail(scene)
// Archive and overhead views render with their own cameras.
scene.onBeforeRender = (_, __, view) => {
  if (view !== rear?.camera) {
    updateVisibility(view, q)
    updateRoofs(view, q)
  }
}
const audio = sound()
const animate = activity(scene, audio)
const rear = mapped ? rearView(scene) : null
const light = illumination(scene, camera, optics),
  shower = showers(scene)

const quality = {
  get: () => q,
  set: (v) => {
    q = v
    air.skyDetail.value = q
    for (let [o, g, lite] of reduced) o.geometry = q ? g : lite
    renderer.setPixelRatio(Math.min(devicePixelRatio, [1, 1.35, 2][q]))
    sun.shadow.mapSize.setScalar([1536, 3072, 4096][q])
    if (sun.shadow.map) {
      sun.shadow.map.dispose()
      sun.shadow.map = null
    }
    resize()
  },
}
const ui = interfaceUI(params, audio, quality, sky, archive(renderer, scene)),
  nav = navigation(camera, scene, canvas, ui, audio, animate.crowd, rear?.texture)
const updateGuide = guide(params, nav, ui, camera, canvas, (svg) => overhead(renderer, scene, svg))
const show = presentation(params, canvas, nav, ui)
// Distant batches keep their silhouettes. On economical devices simplify high-density instanced geometry.
const reduced = []
for (const o of scene.children) {
  if (!o.isInstancedMesh || o.count < 90) continue
  const g = o.geometry,
    kind = g.type
  let lite
  if (kind === 'SphereGeometry') lite = new T.SphereGeometry(1, 8, 5)
  if (kind === 'IcosahedronGeometry' && g.attributes.position.count > 90) {
    lite = new T.IcosahedronGeometry(1, 0)
    const p = lite.attributes.position,
      a = []
    for (let j = 0; j < p.count; j++) {
      let v = 0.73 + 0.34 * p.getY(j)
      a.push(v, v, v)
    }
    lite.setAttribute('color', new T.Float32BufferAttribute(a, 3))
  }
  if (lite) reduced.push([o, g, lite])
}
quality.set(q)
let last = performance.now()
let beaconTime = 0
// Keep the route and camera when the driver drops a busy WebGL context.
const recovering = document.createElement('div')
recovering.id = 'recovering'
recovering.setAttribute('role', 'status')
recovering.textContent = 'Восстанавливаем 3D-сцену…'
canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault()
  nav.clear()
  document.body.append(recovering)
})
canvas.addEventListener('webglcontextrestored', () => {
  quality.set(0)
  const control = document.getElementById('quality')
  if (control) control.value = '0'
  last = performance.now()
  recovering.remove()
})
document.addEventListener('visibilitychange', () => {
  last = performance.now()
})
if (params.has('debug'))
  window.inspectWorld = () => ({
    ...nav.state,
    presentation: show.state,
    mirror: rear?.state,
    windshield: nav.windshield?.state,
    climate: {
      ...sky.state,
      lamps: air.lamps.value,
      rain: air.rain.value,
      night: air.night.value,
      lens: optics.lens.emissiveIntensity,
      beaconTime,
    },
    audio: audio.status(),
    radio: audio.radioOn,
    stereo: audio.channels(),
    outdoors: audio.outdoors(),
    quality: q,
    ...renderer.info.render,
  })
if (params.has('debug'))
  window.wallPositions = () => {
    const v = new T.Vector3(),
      m = new T.Matrix4(),
      result = []
    for (const obj of scene.children) {
      const id = obj.geometry?.userData.osm
      if (!id) continue
      const p = obj.geometry.attributes.position
      for (let i = 0; i < obj.count; i++) {
        obj.getMatrixAt(i, m)
        const points = []
        for (let j = 0; j < p.count; j++) {
          v.fromBufferAttribute(p, j).applyMatrix4(m).applyMatrix4(obj.matrixWorld)
          if (v.y < 0) points.push([v.x, v.z])
        }
        result.push({ id, points })
      }
    }
    return result
  }
// Round in the light's image plane. Moving the shadow camera by a whole
// texel keeps paving joints and thin railings stable as the observer moves.
const horizontal = new T.Vector3(),
  vertical = new T.Vector3()
function alignShadow() {
  const dir = sun.position
  const target = sun.target.position
  const box = sun.shadow.camera
  horizontal.set(dir.z, 0, -dir.x).normalize()
  vertical.crossVectors(dir, horizontal).normalize()
  function snap(axis, size) {
    const distance = target.dot(axis)
    target.addScaledVector(axis, Math.round(distance / size) * size - distance)
  }
  snap(horizontal, (box.right - box.left) / sun.shadow.mapSize.x)
  snap(vertical, (box.top - box.bottom) / sun.shadow.mapSize.y)
}
renderer.setAnimationLoop((t) => {
  if (recovering.isConnected || renderer.getContext().isContextLost()) return
  const elapsed = Math.max(0, (t - last) * 0.001)
  const dt = Math.min(0.09, elapsed)
  last = t
  time.value += dt
  const featured = show.frame(elapsed)
  nav.frame(t, dt, featured)
  sky.state.height = camera.position.y
  sky.frame(elapsed)
  nav.windshield?.update(dt, animate.crowd.driver, camera.position)
  {
    const pose = featured ? { ...featured, mode: 'free' } : nav.pose,
      focus = pose.mode === 'flight' ? camera.position : pose,
      weight = mapped
        ? Math.max(
            T.MathUtils.smoothstep(focus.x, -6, 17),
            T.MathUtils.smoothstep(-focus.z, 62, 99),
            T.MathUtils.smoothstep(focus.z, 21, 44),
          )
        : 0
    // Keep fine railing shadows near the walker. Cover the whole cliff and
    // the buildings behind it when the camera rises above the promenade.
    const wide = (pose.mode === 'mini' && pose.z < -200) || (pose.mode === 'free' && camera.position.y > 24)
    const overview = camera.position.y > 16 && (pose.mode === 'mini' || pose.mode === 'flight')
    const extent = wide ? 128 : overview ? (mapped ? 78 : 56) : mapped ? 32 : 27
    if (sun.shadow.camera.right !== extent) {
      const height = wide ? 98 : overview ? 46 : 23
      Object.assign(sun.shadow.camera, {
        left: -extent,
        right: extent,
        top: height + 4,
        bottom: 4 - height,
        near: wide ? -124 : overview ? -54 : 0.1,
        far: wide ? 240 : 145,
      })
      sun.shadow.camera.updateProjectionMatrix()
    }
    sun.target.position.set(
      focus.x * weight,
      mapped && (focus.z < -200 || focus.z > 1860) ? floor(focus.x, focus.z) : 0,
      focus.z * weight,
    )
    alignShadow()
    sun.position.add(sun.target.position)
  }
  beaconTime = (beaconTime + elapsed) % beaconPeriod
  light(beaconTime)
  cafeRoom(nav.renderRoom)
  enterInterior(nav.renderRoom)
  shower(!!nav.room && nav.room !== 'terrace')
  ui.refresh()
  animate(time.value, dt, nav.observer)
  updateSouth?.(nav.observer)
  updateResort?.(time.value, camera.position)
  audio.spatial(camera)
  renderer.info.reset()
  rear?.draw(renderer, animate.crowd.driver, t, q, nav.inCabin)
  post.draw()
  nav.captureDoor()
  show.ready()
  if (!show.active) updateGuide()
})
