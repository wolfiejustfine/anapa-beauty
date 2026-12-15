import { T, texture } from '../src/kit.js'
import { mineral } from '../src/mineral.js'
import { bloom, whorl, tuft, distantPlant } from '../src/botany.js'
import { foliageDetail } from '../src/garden.js'

export function checkMaterials() {
  const failures = []
  const check = (ok, name) => {
    if (!ok) failures.push(name)
  }
  // With identical joint masks, a pigment change must not leave a step.
  function tile(color) {
    const map = texture(64, (ctx, n) => {
      ctx.fillStyle = color
      ctx.fillRect(0, 0, n, n)
      ctx.fillStyle = '#755340'
      ctx.fillRect(0, 28, n, 8)
    })
    map.repeat.set(3, 2)
    const bump = mineral(map, { seed: 82, joint: 190, grain: 17, chips: 1.6 })
    check(bump.repeat.equals(map.repeat) && bump.flipY === map.flipY, 'aligned relief')
    const data = bump.image.data
    bump.dispose()
    map.dispose()
    return data
  }
  const a = tile('#df7d69'),
    b = tile('#ffd5a1')
  check(
    a.every((v, i) => v === b[i]),
    'independent pigment',
  )
  check(a[32 * 64 + 32] < a[12 * 64 + 32], 'recessed joint')
  const camera = new T.PerspectiveCamera(54, 1, 0.1, 500)
  for (const fine of [bloom, whorl, tuft]) {
    const coarse = distantPlant(fine)
    check(coarse.attributes.position.count < fine.attributes.position.count, 'lighter geometry')
    for (const key of ['position', 'normal', 'color']) {
      const attr = coarse.attributes[key]
      check(attr.count === coarse.attributes.position.count && attr.array.every(Number.isFinite), key)
    }
    const scene = new T.Scene()
    const plant = new T.InstancedMesh(fine, new T.MeshLambertMaterial({ vertexColors: true }), 150)
    for (let i = 0; i < 150; i++) {
      plant.setMatrixAt(i, new T.Matrix4().makeScale(0.12, 0.12, 0.12).setPosition(0, 0, -2 - i * 0.025))
      plant.setColorAt(i, new T.Color(0xff7700))
    }
    scene.add(plant)
    const update = foliageDetail(scene)
    const simple = scene.children.find((o) => o.geometry === coarse)
    for (const z of [0, 32, 0]) {
      camera.position.z = z
      update(camera, 1)
      check(plant.count === (z === 0 ? 150 : 0) && simple.count + plant.count === 150, 'round trip ' + z)
      const active = z === 0 ? plant : simple
      check(
        active.instanceColor.array[0] === 1 && active.instanceMatrix.array[14] === -2,
        'preserve colour and location',
      )
    }
    simple.dispose()
    plant.dispose()
    plant.material.dispose()
  }
  return { pass: failures.length === 0, failures }
}
