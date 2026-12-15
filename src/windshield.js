import { T, Batch, tau } from './kit.js'
import { air } from './climate.js'

// Metres in the plane of the windscreen, from the middle of its lower trim.
const run = 0.455,
  rise = 0.528,
  height = Math.hypot(run, rise)
const pivots = [-0.536, 0.085],
  base = 0.033,
  inner = 0.104,
  outer = 0.566
const rest = 0.091,
  travel = 1.56
export const bladeAngle = (phase) => rest + travel * (0.5 - 0.5 * Math.cos(tau * phase))

export function swept(x, y, from, to) {
  const dy = y - base
  if (dy < 0) return false
  for (const pivot of pivots) {
    const dx = x - pivot,
      d2 = dx * dx + dy * dy
    if (d2 < (inner - 0.006) ** 2 || d2 > (outer + 0.006) ** 2) continue
    const a = Math.atan2(dy, dx)
    if (a >= Math.min(from, to) - 0.017 && a <= Math.max(from, to) + 0.017) return true
  }
  return false
}

// A shaft completes its return stroke before switching off. Preserve extrema
// when a frame straddles the change of direction, even at low frame rates.
export function stepBlades(state, dt, rain, driving, speed) {
  const running = driving && rain > 0.065
  const p = state.phase
  const next = p + dt * (0.52 + 0.35 * rain + 0.012 * Math.min(11, Math.abs(speed)))
  state.phase = running ? next % 1 : p === 0 || next >= 1 ? 0 : next
  const angle = bladeAngle(state.phase)
  state.low = p !== 0 && next >= 1 ? rest : Math.min(state.angle, angle)
  state.high = (running || p !== 0) && p < 0.5 && next >= 0.5 ? rest + travel : Math.max(state.angle, angle)
  state.angle = angle
}

function arms(pane) {
  return pivots.map((pivot) => {
    const arm = new T.Group()
    pane.add(arm)
    arm.position.set(pivot, base, 0)
    const b = new Batch(arm)
    b.rod('#a7aeac', [0, 0, 0.002], [0, 0, 0.022], 0.015)
    b.rod('#192227', [0, 0, 0.021], [0.205, -0.019, 0.029], 0.007, 0.005)
    b.rod('#283036', [0.205, -0.019, 0.029], [0.328, 0, 0.023], 0.005)
    for (const x of [0.167, 0.488]) b.rod('#424547', [0.328, 0, 0.023], [x, 0, 0.008], 0.004)
    b.box('#141c22', (outer + inner) * 0.5, 0, 0.0055, outer - inner, 0.011, 0.009)
    b.box('#9da6a5', (outer + inner) * 0.5, 0.004, 0.011, outer - inner, 0.003, 0.003)
    b.finish(false)
    return arm
  })
}

// Render all beads in one instanced pass. The small specular highlight, dark
// rim and inverted sky at the lower edge follow the car, not the viewport.
function beadLayer(capacity) {
  const geo = new T.InstancedBufferGeometry()
  const plane = new T.PlaneGeometry(2, 2)
  geo.setAttribute('position', plane.attributes.position)
  geo.setIndex(plane.index)
  const beads = new T.InstancedBufferAttribute(new Float32Array(capacity * 4), 4)
  geo.setAttribute('bead', beads.setUsage(T.DynamicDrawUsage))
  const material = new T.ShaderMaterial({
    uniforms: { night: air.night, rain: air.rain },
    transparent: true,
    depthWrite: false,
    forceSinglePass: true,
    side: T.DoubleSide,
    vertexShader: `
      attribute vec4 bead;
      varying vec2 p;
      void main(){
        p=position.xy;
        vec2 st=bead.xy+p*bead.zw;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(st,.0015,1.);
      }`,
    fragmentShader: `
      uniform float night,rain;
      varying vec2 p;
      void main(){
        vec2 q=vec2(p.x*(1.+.17*p.y),p.y);
        float r=length(q);
        float aa=clamp(fwidth(r)*.5,.055,.48);
        float mask=1.-smoothstep(.91-aa,.91+aa,r);
        float top=1.-smoothstep(.04,.34+aa,length(q-vec2(.24,.48)));
        float glint=smoothstep(.22,.82,-q.y)*(1.-smoothstep(.68,.95,r));
        float rim=smoothstep(.56,.86,r);
        vec3 sky=mix(vec3(.82,.93,1.),vec3(.21,.32,.5),night);
        vec3 rgb=mix(vec3(.018,.034,.054),sky,.13*(1.-rim)+glint);
        rgb+=mix(vec3(1.),vec3(.96,.72,.41),night)*top;
        gl_FragColor=vec4(rgb,mask*(.3+.28*rim+.42*top+.34*glint)*smoothstep(.008,.33,rain));
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.Mesh(geo, material)
  mesh.frustumCulled = false
  mesh.renderOrder = 10
  return { mesh, beads }
}

export function windshield(body) {
  const pane = new T.Group()
  body.add(pane)
  pane.position.set(0, 0.852, 0.794)
  pane.rotation.x = -Math.atan2(run, rise)
  const blades = arms(pane)
  const capacity = 1950
  const { mesh, beads } = beadLayer(capacity)
  pane.add(mesh)
  const state = { phase: 0, angle: rest, drops: 0, cleared: 0 }
  let seed = 412
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const particles = []
  function reset(p, prewet) {
    p.y = 0.045 + random() * (height - 0.078)
    p.x = (random() * 2 - 1) * (0.716 - (0.129 * p.y) / height)
    p.r = 0.00135 + 0.006 * random() ** 3
    p.life = 1.3 + random() * 3
    p.age = prewet ? random() * p.life : 0
    p.speed = Math.max(0, p.r - 0.0043) * random() * 38
    p.shear = (random() - 0.5) * 0.24
  }
  function update(dt, car, eye) {
    const rain = air.rain.value
    stepBlades(state, dt, rain, car.active, car.speed)
    for (const arm of blades) arm.rotation.z = state.angle
    const close = Math.hypot(eye.x - car.x, eye.y - 1, eye.z - car.z) < 12
    mesh.visible = rain > 0.008 && close
    if (!mesh.visible) {
      particles.length = 0
      state.drops = 0
      return
    }
    const count = Math.ceil(capacity * rain)
    const prewet = !particles.length
    while (particles.length < count) {
      const p = {}
      reset(p, prewet)
      particles.push(p)
    }
    particles.length = count
    let n = 0
    const airflow = Math.abs(car.speed) / 11
    for (const p of particles) {
      p.age += dt
      if (p.age < 0) continue
      if (p.age > p.life || p.y < 0.03) reset(p, false)
      const fall = dt * p.speed * (1 - 0.64 * airflow)
      p.y -= fall
      p.x += fall * p.shear
      if (swept(p.x, p.y, state.low, state.high)) {
        reset(p, false)
        p.age = -0.12 - random() * 1.34
        state.cleared++
        continue
      }
      const size = p.r * Math.min(1, p.age * 8, (p.life - p.age) * 3)
      if (size < 0.0008) continue
      beads.setXYZW(n++, p.x, p.y, size, size * (1.09 + p.speed * 7))
    }
    mesh.geometry.instanceCount = state.drops = n
    beads.needsUpdate = true
  }
  return { state, update }
}
