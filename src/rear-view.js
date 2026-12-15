import { staticVisibility } from './visibility.js'
import { T, V } from './kit.js'
import { air } from './climate.js'

// The main view reorders its instanced buffers. Keep an independent, low-detail
// set for the rear camera, copied once before the first visibility update.
const channel = 1
function mirrorBatch(mesh, crown) {
  const geo = mesh.geometry
  if (!geo.boundingSphere) geo.computeBoundingSphere()
  const ball = geo.boundingSphere
  const transform = new T.Matrix4(),
    center = V()
  const matrices = [],
    colors = []
  const detail = geo.type === 'IcosahedronGeometry'
  const triangles = (geo.index || geo.attributes.position).count / 3
  if ((triangles > 100 && !detail) || mesh.material.transparent) return
  for (let i = 0; i < mesh.count; i++) {
    mesh.getMatrixAt(i, transform)
    const radius = ball.radius * transform.getMaxScaleOnAxis()
    if (radius < (detail ? 0.82 : 0.48)) continue
    center.copy(ball.center).applyMatrix4(transform)
    if (
      center.y - radius > 17 ||
      center.y + radius < -0.3 ||
      center.x + radius < -45 ||
      center.z - radius > 175 ||
      center.z + radius < -265 ||
      center.x - radius > 435
    )
      continue
    transform.toArray(matrices, matrices.length)
    const a = mesh.instanceColor.array
    colors.push(a[i * 3], a[i * 3 + 1], a[i * 3 + 2])
  }
  if (!colors.length) return
  const copy = new T.InstancedMesh(detail ? crown : geo, mesh.material, colors.length / 3)
  copy.instanceMatrix.array.set(matrices)
  copy.instanceColor = new T.InstancedBufferAttribute(new Float32Array(colors), 3)
  copy.layers.set(channel)
  copy.receiveShadow = true
  return copy
}
export function rearView(scene) {
  // Mark the street and traffic before adding the player car. The mirror can
  // never see itself, the driver's head or the surrounding bodywork.
  const copies = []
  const crown = new T.IcosahedronGeometry(1, 0)
  crown.setAttribute(
    'color',
    new T.Float32BufferAttribute(new Float32Array(crown.attributes.position.count * 3).fill(1), 3),
  )
  scene.traverse((o) => {
    if (o.isLight || o.isSprite) o.layers.enable(channel)
    if (!o.isMesh || o.count === 0) return
    if (o.isInstancedMesh && o.instanceColor && o.count >= 150) {
      const copy = mirrorBatch(o, crown)
      if (copy) copies.push(copy)
    } else if (o.geometry.attributes.position.count < 16000 || o.geometry.userData.osm)
      o.layers.enable(channel)
  })
  for (const copy of copies) scene.add(copy)
  const visible = staticVisibility({ children: copies }, () => false)
  const camera = new T.PerspectiveCamera(18, 3.38, 0.22, 115)
  camera.layers.set(channel)
  const sky = new T.Color()
  const target = new T.WebGLRenderTarget(270, 80, { depthBuffer: true })
  target.texture.repeat.x = -1
  target.texture.offset.x = 1
  const state = { active: false, frames: 0, triangles: 0 }
  let stamp = -Infinity
  return {
    camera,
    texture: target.texture,
    state,
    draw(renderer, car, t, q, active) {
      state.active = active
      if (!active) {
        stamp = -Infinity
        return
      }
      if (t - stamp < [135, 85, 58][q]) return
      const { x, z, yaw } = car
      camera.position.set(x - 1.03 * Math.sin(yaw), 1.25, z - 1.03 * Math.cos(yaw))
      camera.rotation.set(-0.042, yaw, 0, 'YXZ')
      camera.updateMatrixWorld()
      visible(camera, 0)
      const previous = renderer.getRenderTarget(),
        shadows = renderer.shadowMap.autoUpdate,
        background = scene.background
      const before = renderer.info.render.triangles
      try {
        scene.background = sky.copy(air.horizon.value)
        renderer.shadowMap.autoUpdate = false
        renderer.setRenderTarget(target)
        renderer.render(scene, camera)
        state.frames++
        state.triangles = renderer.info.render.triangles - before
        stamp = t
      } finally {
        renderer.setRenderTarget(previous)
        renderer.shadowMap.autoUpdate = shadows
        scene.background = background
      }
    },
  }
}
