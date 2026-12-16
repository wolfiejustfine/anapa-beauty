import { T } from '../src/kit.js'
import { site, shore } from '../src/site.js'
import { air } from '../src/climate.js'
import { wave, bottomDepth, seabed, cellTexture } from '../src/sea.js'
import { viewpoint } from '../src/free-flight.js'

export function checkSea() {
  const failures = []
  const check = (pass, name) => {
    if (!pass && !failures.includes(name)) failures.push(name)
  }
  const original = air.gust.value
  let samples = 0
  try {
    for (const z of [-115, -13, 7.2, 90, 226]) {
      for (const d of [0, 1.3, 4, 9, 13, 38, 78, 130, 300]) {
        const x = shore(z) - d
        let min = Infinity,
          max = -Infinity
        for (let i = 0; i < 80; i++) {
          const t = i * 0.143
          air.gust.value = 1
          const calm = wave(x, z, t)
          air.gust.value = 2.87
          const rough = wave(x, z, t)
          min = Math.min(min, calm)
          max = Math.max(max, calm)
          check(Number.isFinite(rough) && Math.abs(rough) < 1.02, 'bounded swell')
          check(Math.abs(rough) >= Math.abs(calm) - 1e-7, 'wind response')
          check(rough > -bottomDepth(d, z), 'underwater clearance')
          check(Math.abs(wave(x, z, t + 0.001) - rough) < 0.004, 'continuous movement')
          samples++
        }
        check(d >= 130 ? min === 0 && max === 0 : max - min > 0.038, 'waves fade offshore')
      }
    }
  } finally {
    air.gust.value = original
  }
  const cells = cellTexture(),
    scene = new T.Scene()
  const mat = seabed(scene, null, cells)
  const geometry = scene.children[0].geometry
  const { position, normal } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    check(Number.isFinite(position.getY(i)) && position.getY(i) < site.sea - 0.55, 'shelf below surface')
    check(normal.getY(i) > 0, 'outward normals')
  }
  const bytes = cells.image.data
  check(bytes.some((x) => x < 5) && bytes.some((x) => x > 200) && cells.generateMipmaps, 'foam contrast')
  check(cells.wrapS === T.RepeatWrapping && cells.wrapT === T.RepeatWrapping, 'tile wrap')
  const camera = viewpoint('breakers')
  check(camera.y > site.sea + 3 && shore(camera.z) > camera.x + 4, 'surf viewpoint')
  geometry.dispose()
  mat.dispose()
  cells.dispose()
  return { pass: failures.length === 0, samples, failures }
}
