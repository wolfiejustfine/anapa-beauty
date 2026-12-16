import { T, Batch } from '../src/kit.js'
import { seeded, rand } from '../src/site.js'
import { air } from '../src/climate.js'
import { reed, reedDepth, tuft, grassFlex } from '../src/botany.js'
import { pad, brushTips, spray, smallSpray } from '../src/conifers.js'
import {
  geranium,
  farGeranium,
  lavender,
  farLavender,
  scallops,
  stalks,
  stalkDepth,
  spikeFlex,
} from '../src/blossoms.js'
import { flower, spire, pine, foliageDetail } from '../src/garden.js'

export function checkPlants() {
  const failures = new Set()
  const check = (ok, name) => {
    if (!ok) failures.add(name)
  }
  for (const geo of [
    pad,
    brushTips,
    spray,
    smallSpray,
    geranium,
    farGeranium,
    lavender,
    farLavender,
    scallops,
    tuft,
  ]) {
    const p = geo.attributes.position
    for (const attr of Object.values(geo.attributes)) {
      check(attr.count === p.count && attr.array.every(Number.isFinite), 'plant attributes')
    }
    const a = new T.Vector3(),
      b = new T.Vector3(),
      c = new T.Vector3()
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i)
      b.fromBufferAttribute(p, i + 1).sub(a)
      c.fromBufferAttribute(p, i + 2).sub(a)
      check(b.cross(c).lengthSq() > 1e-17, 'non-degenerate triangle')
    }
  }
  for (const [fine, far] of [
    [geranium, farGeranium],
    [lavender, farLavender],
    [spray, smallSpray],
  ]) {
    check(fine.attributes.position.count > far.attributes.position.count, 'lighter distance geometry')
    if (fine !== spray)
      for (const g of [fine, far]) {
        const mask = g.attributes.pigment.array
        check(mask.includes(0) && mask.includes(1), 'separate leaf and petal colours')
      }
  }
  for (const [plant, material, depth, flex] of [
    [tuft, reed, reedDepth, grassFlex],
    [lavender, stalks, stalkDepth, spikeFlex],
  ]) {
    const y = plant.attributes.position
    check(
      y.array.some((v, i) => i % 3 === 1 && v === 0),
      'root at soil level',
    )
    for (const pass of [material, depth]) {
      const shader = { uniforms: {}, vertexShader: '#include <begin_vertex>', fragmentShader: '' }
      pass.onBeforeCompile(shader)
      check(shader.uniforms.wind === air.gust && shader.uniforms.travel === air.windTravel, 'shared wind')
      check(shader.uniforms.flex.value === flex, 'shadow and colour bend')
    }
  }
  // Other sites, pedestrians and fixtures share the site's random stream.
  // Changes to the models must not change the following object's coordinates.
  const scene = new T.Scene(),
    batch = new Batch(scene)
  const next = seeded(457, () => {
    pine(batch, 11, 0, 8)
    spire(batch, 15, 4, 8)
    flower(batch, 13, 0, 3, '#ec122e')
    flower(batch, 12, 0, 4, '#7f54e3', true)
    return rand()
  })
  const expected = seeded(457, () => {
    const draws = 1 + 13 * (4 + 27 * 5) + 1 + 36 * 4 + 17 * 2 + 25 * 7
    for (let i = 0; i < draws; i++) rand()
    return rand()
  })
  check(next === expected, 'site seed')
  for (const { items } of batch.parts.values()) {
    for (const [matrix] of items)
      check(matrix.elements.every(Number.isFinite) && matrix.determinant() > 0, 'plant transform')
  }
  batch.finish()
  foliageDetail(scene)
  for (const mesh of scene.children) {
    if (mesh.material === stalks) check(mesh.customDepthMaterial === stalkDepth, 'moving flower shadows')
    mesh.dispose()
  }
  return { pass: failures.size === 0, failures: [...failures] }
}
