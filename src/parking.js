import { T, s, c } from './kit.js'
import { steeringPose } from './manual-drive.js'

// A short prediction of the two rear corners, including the overhang.
// Draw on the road in world space so the body and nearby traffic occlude it.
export function parkingMarks(scene) {
  const marks = new T.InstancedMesh(
    new T.BoxGeometry(1, 1, 1),
    new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    32,
  )
  marks.instanceMatrix.setUsage(T.DynamicDrawUsage)
  marks.visible = false
  marks.frustumCulled = false
  scene.add(marks)
  const matrix = new T.Matrix4(),
    color = new T.Color()
  function corner(p, j) {
    return { x: p.x - 2.16 * s(p.yaw) + j * 0.86 * c(p.yaw), z: p.z - 2.16 * c(p.yaw) - j * 0.86 * s(p.yaw) }
  }
  function line(a, b, tint) {
    const dx = b.x - a.x,
      dz = b.z - a.z
    matrix.makeRotationY(Math.atan2(dx, dz))
    matrix.scale(scale.set(0.056, 0.013, Math.hypot(dx, dz) + 0.022))
    matrix.setPosition((a.x + b.x) / 2, 0.042, (a.z + b.z) / 2)
    marks.setMatrixAt(marks.count, matrix)
    marks.setColorAt(marks.count++, color.set(tint))
  }
  const scale = new T.Vector3()
  return {
    hide() {
      marks.visible = false
    },
    show(car) {
      marks.count = 0
      marks.material.opacity = Math.min(0.94, Math.max(0, (car.reverse - 0.25) * 1.6))
      let pose = car,
        left = corner(car, -1),
        right = corner(car, 1)
      for (let i = 1; i <= 12; i++) {
        pose = steeringPose(pose, car.steer, -0.22)
        if (car.blockedAt(pose)) {
          line(left, right, '#ff5538')
          break
        }
        const u = corner(pose, -1),
          v = corner(pose, 1)
        const tint = i <= 3 ? '#ff8b47' : i <= 7 ? '#ffe57d' : '#80ffe5'
        line(left, u, tint)
        line(right, v, tint)
        if (i === 3 || i === 7 || i === 12) line(u, v, tint)
        left = u
        right = v
      }
      marks.instanceColor.needsUpdate = marks.instanceMatrix.needsUpdate = true
      marks.visible = true
    },
  }
}
