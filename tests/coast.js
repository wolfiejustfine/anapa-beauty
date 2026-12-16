import { T } from '../src/kit.js'
import { shore, site, mooring } from '../src/site.js'
import { tidalZone, outcrop, reefEdge } from '../src/breakers.js'
import { foliageDetail } from '../src/garden.js'
import { sprig } from '../src/botany.js'
import { staticVisibility } from '../src/visibility.js'

// Small, isolated fixtures. Do not advance time or edit the live scene.
export function checkCoast() {
  const failures = []
  const verify = (ok, name) => {
    if (!ok) failures.push(name)
  }
  // Measure from the outer edge of the reef. Include the whole hull and both
  // axes of drift, regardless of the relative phase of the two oscillations.
  for (const [x, z, size] of site.boats) {
    const radius = 2.38 * size
    for (let dz = -mooring.z - radius; dz <= mooring.z + radius; dz += 0.05) {
      verify(shore(z + dz) - x - mooring.x - radius > reefEdge, 'hull clearance at ' + z)
    }
  }
  const { texture, record } = tidalZone()
  const { width, data } = texture.image
  for (const z of [-75, 0, 45]) {
    const h = Math.floor((z + 150) * 8)
    const sample = (offset) => data[h * width + Math.floor((5 + offset) * 8)]
    record(shore(z) - 3, z, 1)
    verify(sample(3) < 25 && Math.abs(sample(4) - 85) < 24 && sample(7) === 255, 'foam distance at ' + z)
    const previous = sample(3)
    record(shore(z) - 4, z, 0.55)
    verify(sample(3) === previous, 'overlapping rocks')
  }
  texture.dispose()
  const g = outcrop(3)
  for (const name of ['position', 'normal', 'color'])
    verify(g.attributes[name].array.every(Number.isFinite), name)
  g.dispose()
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.1, 500)
  const mesh = new T.InstancedMesh(sprig, new T.MeshLambertMaterial(), 2)
  for (let i = 0; i < 2; i++) {
    mesh.setMatrixAt(i, new T.Matrix4().makeTranslation(i * 300, 0, 0))
    mesh.setColorAt(i, new T.Color(i ? 0xff0000 : 0x00ff00))
  }
  scene.add(mesh)
  const update = foliageDetail(scene)
  for (const x of [0, 150, 300, 0]) {
    camera.position.x = x
    update(camera, 1)
    verify(mesh.count === (x === 150 ? 0 : 1), 'visible branches at ' + x)
    if (mesh.count)
      verify(
        mesh.instanceMatrix.array[12] === x && mesh.instanceColor.array[0] === x / 300,
        'retained transform and colour',
      )
  }
  mesh.dispose()
  mesh.material.dispose()
  const city = new T.Scene(),
    boxes = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), 150)
  for (let i = 0; i < 150; i++) {
    const z = i < 75 ? -40 : 40
    boxes.setMatrixAt(i, new T.Matrix4().makeTranslation(i % 75 === 0 ? 0 : 14, 0, z))
    boxes.setColorAt(i, new T.Color(i < 75 ? 0xff0000 : 0x00ff00))
  }
  city.add(boxes)
  const filter = staticVisibility(city, () => false)
  filter(camera, 1)
  verify(boxes.count === 75 && boxes.instanceColor.array[0] === 1, 'front')
  camera.rotation.y = Math.PI
  filter(camera, 1)
  verify(boxes.count === 75 && boxes.instanceColor.array[1] === 1, 'turn')
  camera.fov = 17
  camera.updateProjectionMatrix()
  filter(camera, 1)
  verify(boxes.count === 1 && boxes.instanceMatrix.array[14] === 40, 'zoom')
  const top = new T.OrthographicCamera(-60, 60, 60, -60, 0.1, 200)
  top.position.y = 100
  top.rotation.x = -Math.PI / 2
  filter(top, 1)
  verify(boxes.count === 150, 'plan')
  filter(camera, 1)
  verify(boxes.count === 1 && boxes.instanceColor.array[1] === 1, 'return')
  boxes.castShadow = true
  const sun = new T.DirectionalLight()
  sun.position.set(0, 20, -40)
  sun.target.position.z = -40
  sun.updateMatrixWorld()
  sun.target.updateMatrixWorld()
  // Restore the original buffers before using this fixture with a light.
  filter(top, 1)
  staticVisibility(city, () => false, sun)(camera, 1)
  verify(boxes.count === 2, 'offscreen shadow')
  boxes.onBeforeShadow()
  verify(boxes.count === 1 && boxes.instanceColor.array[0] === 1, 'shadow-only prefix')
  boxes.onAfterShadow()
  verify(boxes.count === 2 && boxes.instanceColor.array[4] === 1, 'colour pass restored')
  boxes.dispose()
  boxes.geometry.dispose()
  boxes.material.dispose()
  return { pass: failures.length === 0, failures }
}
