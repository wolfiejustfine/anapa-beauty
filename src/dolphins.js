import { T, V, s, c, tau, cream } from './kit.js'
import { site, clamp } from './site.js'
import { mapped } from './geography.js'
import { wave } from './sea.js'
import { air } from './climate.js'

// Offshore of the regatta and the launch. The three animals follow different radii.
export const podX = mapped ? -111 : -64
const period = 3.52
const back = '#32628a',
  flipper = '#265476'
function dolphin(scene, solid, index) {
  const root = solid(scene, (b) => {
    // Cross sections along the spine (nose towards local +Z).
    const rings = [
      [-1.28, -0.102, 0.058, 0.041],
      [-1.1, -0.086, 0.066, 0.094],
      [-0.91, -0.044, 0.092, 0.121],
      [-0.61, 0.019, 0.138, 0.169],
      [-0.28, 0.052, 0.203, 0.247],
      [0.06, 0.061, 0.252, 0.296],
      [0.32, 0.052, 0.273, 0.302],
      [0.58, 0.047, 0.246, 0.264],
      [0.82, 0.044, 0.204, 0.223],
      [0.98, 0.034, 0.149, 0.174],
      [1.046, 0.003, 0.121, 0.113],
      [1.067, -0.049, 0.098, 0.058],
      [1.236, -0.061, 0.077, 0.055],
      [1.328, -0.058, 0.046, 0.039],
      [1.35, -0.061, 0.001, 0.001],
    ]
    const pts = [],
      idx = [],
      N = 28
    for (const [j, [z, h, w, d]] of rings.entries())
      for (let i = 0; i < N; i++) {
        const a = (tau * i) / N
        pts.push(w * s(a), h + d * c(a), z)
        const u = j * N + i,
          v = j * N + ((i + 1) % N)
        if (j) idx.push(u - N, u, v - N, v - N, u, v)
      }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    g.setIndex(idx)
    g.computeVertexNormals()
    b.add(g, back, 0, 0, 0, 1, 1, 1)
    // Swept dorsal fin, paired flippers and horizontal flukes.
    function fin(rows, dorsal = false) {
      const p = [],
        faces = []
      for (const [j, [x, y, z, half, width]] of rows.entries())
        for (let i = 0; i < 14; i++) {
          const a = (i * tau) / 14
          p.push(x + (dorsal ? width * s(a) : 0), y + (dorsal ? 0 : width * s(a)), z + half * c(a))
          const u = j * 14 + i,
            v = j * 14 + ((i + 1) % 14)
          if (j) faces.push(u - 14, u, v - 14, v - 14, u, v)
        }
      const wing = new T.BufferGeometry()
      wing.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      wing.setIndex(faces)
      wing.computeVertexNormals()
      b.add(wing, flipper, 0, 0, 0, 1, 1, 1)
    }
    fin(
      [
        [0, 0.243, -0.137, 0.275, 0.068],
        [0, 0.327, -0.167, 0.191, 0.042],
        [0, 0.43, -0.197, 0.114, 0.03],
        [0, 0.54, -0.27, 0.063, 0.022],
        [0, 0.604, -0.36, 0.018, 0.012],
        [0, 0.61, -0.381, 0.002, 0.001],
      ],
      true,
    )
    for (const j of [-1, 1]) {
      fin([
        [0.15 * j, -0.036, 0.466, 0.158, 0.066],
        [j * 0.292, -0.116, 0.366, 0.133, 0.043],
        [j * 0.416, -0.227, 0.235, 0.092, 0.029],
        [j * 0.506, -0.282, 0.095, 0.03, 0.017],
        [j * 0.517, -0.279, 0.049, 0.004, 0.002],
      ])
      fin([
        [0, -0.099, -1.23, 0.093, 0.042],
        [j * 0.112, -0.1, -1.27, 0.147, 0.05],
        [j * 0.237, -0.113, -1.319, 0.121, 0.037],
        [j * 0.373, -0.158, -1.405, 0.074, 0.025],
        [j * 0.502, -0.196, -1.524, 0.004, 0.002],
      ])
      b.ball('#132639', j * 0.204, 0.042, 0.822, 0.019, 0.032, 0.039)
      b.ball(cream, j * 0.22, 0.052, 0.834, 0.006)
      b.curve(
        '#203b53',
        [
          [j * 0.204, -0.021, 0.803],
          [j * 0.16, -0.062, 0.951],
          [j * 0.1, -0.068, 1.091],
          [j * 0.075, -0.063, 1.25],
          [0, -0.061, 1.35],
        ],
        0.007,
      )
    }
    b.ball('#213954', 0, 0.304, 0.591, 0.054, 0.009, 0.021)
  })
  const mesh = root.children[0],
    { position, normal, color } = mesh.geometry.attributes
  const pos = position.array.slice(),
    norm = normal.array.slice()
  const dark = new T.Color(index === 2 ? '#44779c' : '#284e72'),
    pale = new T.Color('#d3f0ef'),
    flank = new T.Color('#6eabcd'),
    shade = new T.Color()
  const enamel = new T.Color(back)
  for (let i = 0; i < position.count; i++) {
    if (Math.abs(color.getX(i) - enamel.r) > 0.0001) continue
    const z = position.getZ(i),
      ny = normal.getY(i)
    const light = T.MathUtils.smoothstep(-ny + 0.09 * s(5 * z), 0.09, 0.75)
    shade
      .copy(dark)
      .lerp(flank, T.MathUtils.smoothstep(-ny, -0.7, 0.26))
      .lerp(pale, light)
    color.setXYZ(i, shade.r, shade.g, shade.b)
  }
  mesh.material = new T.MeshPhongMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    specular: 0x9aaab0,
    shininess: 62,
  })
  mesh.geometry.boundingSphere = new T.Sphere(V(), 1.82)
  root.scale.setScalar([1, 0.91, 0.72][index])
  // Flex the tail and rotate its normals by the local slope of the bend.
  function flex(t, high) {
    const swing = 0.215 * s(7.85 * t + index) * (1 - high) - 0.174 * high
    for (let i = 0; i < position.count; i++) {
      const z = pos[i * 3 + 2],
        f = Math.max(0, 0.29 - z) / 1.8
      if (!f) continue
      const a = (2 * swing * f) / 1.8
      position.setY(i, pos[i * 3 + 1] + swing * f * f)
      normal.setXYZ(
        i,
        norm[i * 3],
        norm[i * 3 + 1] * c(a) - norm[i * 3 + 2] * s(a),
        norm[i * 3 + 2] * c(a) + norm[i * 3 + 1] * s(a),
      )
    }
    position.needsUpdate = normal.needsUpdate = true
  }
  return { root, flex }
}
export function breach(t, i) {
  const k = t - 1.64 - i * 0.48
  const a = tau * (k / (period * 2.7)) - 0.46 * i
  const r = [6.13, 4.59, 3.55][i]
  const phase = k - period * Math.round(k / period)
  const height = [1.29, 0.94, 0.71][i]
  const y = height - 4.905 * phase * phase
  const speed = (tau * r) / (period * 2.7)
  return {
    x: podX + r * c(a),
    z: -14 + r * s(a),
    yaw: -a,
    phase,
    y: Math.max(-1.72, y),
    pitch: Math.atan2(9.81 * phase, speed),
    height,
    speed,
  }
}
export function dolphins(scene, solid) {
  const animals = [0, 1, 2].map((i) => dolphin(scene, solid, i))
  const spray = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 0),
    new T.MeshBasicMaterial({ color: '#e4ffff', transparent: true, opacity: 0.78, depthWrite: false }),
    3 * 2 * 87,
  )
  spray.frustumCulled = false
  scene.add(spray)
  const marker = new T.Object3D()
  let count
  function splash(t, i, age) {
    if (age < 0 || age > 1.36) return
    const impact = breach(t - age, i)
    for (let n = 0; n < 87; n++) {
      const f = (n * 0.354034 + 0.21 * s(n * 16.435) + 1) % 1,
        a = 2.4 * n + 0.23 * c(n * 0.67)
      const ring = n < 46
      const v = ring ? 1 : 1.55 + f * 2.77
      const h = ring ? 0.027 : v * age - 4.905 * age * age
      if (h < 0) continue
      const r = ring ? (0.16 + age * 1.14) * (0.82 + 0.34 * f) : 0.13 + age * (1.15 + 0.57 * s(n * 4.77))
      const x = impact.x + r * s(a) + 0.21 * age * s(impact.yaw),
        z = impact.z + r * c(a) + 0.21 * age * c(impact.yaw)
      const width = (ring ? 0.127 : 0.032) * (0.58 + f) * (1 - age / 1.36)
      marker.position.set(x, site.sea + wave(x, z, t) + h, z)
      marker.rotation.set(0, a, ring ? 0 : 0.32)
      marker.scale.set(width, ring ? 0.038 : width * 1.35, width * 0.57)
      marker.updateMatrix()
      spray.setMatrixAt(count++, marker.matrix)
    }
  }
  function update(t, eye) {
    count = 0
    const near = Math.hypot(eye.x - podX, eye.z + 14) < 195 && air.rain.value < 0.74 && air.night.value < 0.79
    for (const [i, d] of animals.entries()) {
      const p = breach(t, i)
      d.root.visible = near && p.y > -1.64
      if (!near) continue
      if (d.root.visible) {
        d.root.position.set(p.x, site.sea + wave(p.x, p.z, t) + p.y, p.z)
        d.root.rotation.set(p.pitch, p.yaw, 0.12 * s(t * 4.1 + i), 'YXZ')
        d.flex(t, clamp(p.y / p.height, 0, 1))
      }
      const water = Math.sqrt(p.height / 4.905)
      splash(t, i, p.phase + water)
      splash(t, i, (p.phase - water + period) % period)
    }
    spray.count = count
    spray.visible = count > 0
    if (count) spray.instanceMatrix.needsUpdate = true
  }
  return { animals, spray, update }
}
