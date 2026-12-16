import { T, V, Batch } from '../src/kit.js'
import { climate, air } from '../src/climate.js'
import { footContact } from '../src/walkers.js'
import { viewpoint } from '../src/free-flight.js'
import { tiles, roofDetail } from '../src/roofing.js'
import { displayProfile } from '../src/render.js'
import { headlands } from '../src/headland.js'

export function checkLighting() {
  const failures = []
  const check = (v, name) => {
    if (!v) failures.push(name)
  }
  const camera = new T.PerspectiveCamera(54, 1, 0.1, 1200)
  const scene = new T.Scene()
  scene.fog = new T.FogExp2()
  const sun = new T.DirectionalLight(),
    fill = new T.HemisphereLight()
  // The dawn disk stays above the roofline and inside both layouts.
  const dawn = viewpoint('dawn')
  const sky = climate(new URLSearchParams('time=05:30'), scene, sun, fill)
  camera.position.set(dawn.x, dawn.y, dawn.z)
  camera.fov = dawn.fov
  camera.rotation.set(dawn.pitch, dawn.yaw, 0, 'YXZ')
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  const disk = air.solar.value.clone().multiplyScalar(750).add(camera.position).project(camera)
  check(Math.abs(disk.x) < 0.94 && disk.y > 0 && disk.y < 0.92, 'dawn in frame')
  check(air.morning.value > 0.4 && air.golden.value > 0.8, 'dawn light')
  sky.setTime(19 + 40 / 60, false)
  sky.frame(0)
  check(air.golden.value > 0.8 && air.morning.value === 0, 'evening light')
  sky.state.weather = 'rain'
  sky.frame(10)
  check(air.golden.value < 0.15, 'overcast')
  sky.setTime(0, false)
  sky.frame(0)
  check(air.golden.value === 0, 'midnight')
  const q0 = displayProfile(0, 2560, 1440, true, 4)
  check(q0.w * q0.h < 1122000 && !q0.hdr && q0.rays === 0, 'mobile budget')
  check(
    !displayProfile(1, 1280, 720, false, 4).hdr && !displayProfile(2, 1280, 720, true, 0).hdr,
    'byte fallback',
  )
  check(
    displayProfile(1, 1280, 720, true, 4).hdr && displayProfile(2, 1280, 720, true, 4).shade > q0.shade,
    'quality',
  )
  const down = footContact(new T.Matrix4(), V(0.2, 0.073, 0.3), 0, 0)
  const up = footContact(new T.Matrix4(), V(0.2, 0.19, 0.3), 0, 0.117)
  check(
    Math.abs(down.elements[13] - up.elements[13]) < 1e-6 && up.elements[10] < down.elements[10],
    'footprint',
  )
  const ridge = headlands(
    scene,
    Array.from({ length: 70 }, (_, i) => [0, 0, 0, 14 + (i % 25)]),
  )
  check(ridge.geometry.attributes.position.array.every(Number.isFinite), 'ridge')
  ridge.geometry.dispose()
  ridge.material.dispose()
  scene.remove(ridge)
  const b = new Batch(scene),
    apex = V(0, 5, 0)
  tiles(b, [[V(-3, 3, 3), V(3, 3, 3), apex, apex]], '#a45142', 0.23)
  b.finish()
  const update = roofDetail(scene)
  const roof = scene.children[0],
    close = roof.geometry
  camera.position.set(0, 0, 190)
  update(camera, 0)
  check(roof.geometry !== close && roof.geometry.attributes.position.count === 3, 'far roof')
  camera.position.set(0, 0, 7)
  update(camera, 0)
  check(roof.geometry === close, 'near roof')
  close.userData.roof.dispose()
  close.dispose()
  roof.dispose()
  return { pass: failures.length === 0, failures }
}
