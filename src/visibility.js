import { T, V } from './kit.js'

// Static instances share their original draw call. Compact only the transform and
// colour streams, leaving collision geometry and each batch's full bounds intact.
function layer(mesh, detail, coarse) {
  const matrix = mesh.instanceMatrix,
    tint = mesh.instanceColor
  matrix.setUsage(T.DynamicDrawUsage)
  tint.setUsage(T.DynamicDrawUsage)
  const source = matrix.array.slice(),
    colors = tint.array.slice()
  const g = mesh.geometry
  if (!g.boundingSphere) g.computeBoundingSphere()
  const sphere = g.boundingSphere,
    center = V(),
    m = new T.Matrix4()
  const bounds = new Float32Array(mesh.count * 4)
  for (let i = 0; i < mesh.count; i++) {
    mesh.getMatrixAt(i, m)
    center
      .copy(sphere.center)
      .applyMatrix4(m)
      .toArray(bounds, i * 4)
    bounds[i * 4 + 3] = sphere.radius * m.getMaxScaleOnAxis()
  }
  if (!mesh.boundingSphere) mesh.computeBoundingSphere()
  let far
  if (coarse) {
    far = new T.InstancedMesh(coarse, mesh.material, mesh.count)
    far.instanceMatrix.setUsage(T.DynamicDrawUsage)
    far.instanceColor = new T.InstancedBufferAttribute(new Float32Array(mesh.count * 3), 3).setUsage(
      T.DynamicDrawUsage,
    )
    far.count = 0
    far.castShadow = mesh.castShadow
    far.receiveShadow = mesh.receiveShadow
    far.boundingSphere = mesh.boundingSphere.clone()
  }
  // Fine sprays sit on opaque crowns, which already cast their own shadows.
  if (detail) mesh.castShadow = false
  return { mesh, source, colors, bounds, detail, far }
}
function inside(planes, x, y, z, r) {
  for (let j = 0; j < 6; j++) {
    const p = planes[j],
      n = p.normal
    if (x * n.x + y * n.y + z * n.z + p.constant < -r) return false
  }
  return true
}
function upload(attr, n) {
  attr.clearUpdateRanges()
  if (!n) return
  attr.addUpdateRange(0, n * attr.itemSize)
  attr.needsUpdate = true
}
export function staticVisibility(scene, isDetail, sun, lod = () => null) {
  const layers = []
  for (const mesh of scene.children) {
    if (!mesh.isInstancedMesh || !mesh.instanceColor) continue
    const detail = isDetail(mesh.geometry)
    if (detail || mesh.count >= 150) layers.push(layer(mesh, detail, lod(mesh.geometry)))
  }
  for (const { far } of layers) if (far) scene.add(far)
  const last = V(),
    forward = V(),
    dir = V(),
    light = V(),
    currentLight = V(),
    focus = V()
  const clip = new T.Frustum(),
    vp = new T.Matrix4(),
    projection = new T.Matrix4()
  let previous,
    quality = -1,
    span = 0
  return (camera, q) => {
    const eye = camera.position
    camera.getWorldDirection(dir)
    if (sun) currentLight.subVectors(sun.position, sun.target.position).normalize()
    // Guard bands cover movement until the next refresh, including field changes
    // and off-camera objects that cast into the directional shadow map.
    if (
      previous === camera &&
      quality === q &&
      projection.equals(camera.projectionMatrix) &&
      last.distanceToSquared(eye) < 2.25 &&
      forward.dot(dir) > 0.9986 &&
      (!sun ||
        (light.dot(currentLight) > 0.99992 &&
          focus.distanceToSquared(sun.target.position) < 2.25 &&
          span === sun.shadow.camera.right))
    )
      return
    previous = camera
    quality = q
    projection.copy(camera.projectionMatrix)
    last.copy(eye)
    forward.copy(dir)
    clip.setFromProjectionMatrix(vp.multiplyMatrices(projection, camera.matrixWorldInverse))
    let shadow
    if (sun) {
      light.copy(currentLight)
      focus.copy(sun.target.position)
      span = sun.shadow.camera.right
      sun.shadow.updateMatrices(sun)
      shadow = sun.shadow.getFrustum().planes
    }
    const ortho = camera.isOrthographicCamera
    const zoom = projection.elements[5]
    const range = zoom * (q === 0 ? 215 : q === 1 ? 390 : 650)
    const close = zoom * (q === 0 ? 13 : q === 1 ? 23 : 37)
    for (const { mesh, source, colors, bounds, detail, far } of layers) {
      let n = 0,
        distant = 0
      for (let j = 0; j < bounds.length; j += 4) {
        const x = bounds[j],
          y = bounds[j + 1],
          z = bounds[j + 2],
          radius = bounds[j + 3]
        const dx = x - eye.x,
          dy = y - eye.y,
          dz = z - eye.z
        const d2 = dx * dx + dy * dy + dz * dz
        const reach = detail ? 10 + close * radius : 18 + range * radius
        if (!ortho && d2 > reach * reach) continue
        const extra = ortho ? 0 : 2 + 0.06 * Math.sqrt(d2)
        if (
          !inside(clip.planes, x, y, z, radius + extra) &&
          !(shadow && mesh.castShadow && inside(shadow, x, y, z, radius + 4))
        )
          continue
        const k = j * 4,
          i = (j / 4) * 3,
          limit = 9 + close * radius
        const simplified = far && !ortho && d2 > limit * limit
        const out = simplified ? far : mesh,
          slot = simplified ? distant++ : n++
        const matrices = out.instanceMatrix.array,
          tints = out.instanceColor.array
        for (let l = 0; l < 16; l++) matrices[slot * 16 + l] = source[k + l]
        for (let l = 0; l < 3; l++) tints[slot * 3 + l] = colors[i + l]
      }
      mesh.count = n
      upload(mesh.instanceMatrix, n)
      upload(mesh.instanceColor, n)
      if (far) {
        far.count = distant
        upload(far.instanceMatrix, distant)
        upload(far.instanceColor, distant)
      }
    }
  }
}
