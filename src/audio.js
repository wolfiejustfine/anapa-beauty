import { carRadio } from './car-radio.js'
import { air } from './climate.js'
import { outdoors, surfLine } from './soundscape.js'
import { site, clamp } from './site.js'
import { V } from './kit.js'

export function sound() {
  let ctx,
    receiver,
    master,
    ambient,
    effects,
    motorGain,
    cylinders,
    rain,
    buf,
    inside = false,
    step = 0,
    ownSpeed = 0,
    next = 6,
    enabled = true,
    boat,
    street,
    bicycle,
    sea,
    bird,
    acts,
    pod,
    field
  const right = V(1, 0, 0),
    eye = V(),
    delta = V()
  const db = (x) => 10 ** (x / 20)
  const bus = (target, level) => {
    const node = ctx.createGain()
    node.gain.value = db(level)
    node.connect(target)
    return node
  }
  const set = (param, v, t = 0.065) => param.setTargetAtTime(v, ctx.currentTime, t)
  // Camera-relative stereo with softened centre for a source directly underneath.
  const pan = (p) => {
    delta.subVectors(p, eye)
    return clamp(delta.dot(right) / Math.max(1, delta.length()), -1, 1)
  }
  function noise(freq, target, loop = true) {
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      amp = ctx.createGain(),
      stereo = ctx.createStereoPanner()
    src.buffer = buf
    src.loop = loop
    filter.type = 'lowpass'
    filter.frequency.value = freq
    amp.gain.value = 0
    src.connect(filter).connect(amp).connect(stereo).connect(target)
    src.start(0, Math.random() * 4)
    if (!loop) {
      amp.gain.value = 0.28 + Math.random() * 0.06
      amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.135)
      src.stop(ctx.currentTime + 0.15)
    }
    return { gain: amp.gain, pan: stereo.pan }
  }
  function init() {
    if (
      !window.AudioContext ||
      (!navigator.userActivation?.isActive && navigator.userActivation !== undefined)
    )
      return
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume()
      return
    }
    ctx = new AudioContext()
    master = bus(ctx.destination, 0)
    ambient = bus(master, inside ? -11 : -2)
    effects = bus(master, -1)
    motorGain = bus(effects, -100)
    cylinders = [1, 2.01, 3.98].map((multiple, i) => {
      const oscillator = ctx.createOscillator()
      oscillator.type = i === 0 ? 'triangle' : 'sine'
      oscillator.connect(bus(motorGain, -7 * i))
      oscillator.start()
      return { oscillator, multiple }
    })
    if (!enabled) master.gain.value = 0
    buf = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate)
    let samples = buf.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
    sea = [noise(1160, ambient), noise(1670, ambient)]
    rain = noise(7100, ambient)
    street = noise(310, ambient)
    boat = noise(470, ambient)
    bicycle = noise(2800, ambient)
    if (acts && pod) field = outdoors(ctx, ambient, noise, buf, set, pan, acts, pod)
    ctx.resume()
  }
  for (let name of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(name, init)
  document.addEventListener('visibilitychange', () => {
    if (ctx) document.hidden ? ctx.suspend() : ctx.resume()
  })
  function tone(point, hz, vol, off, duration, call = false) {
    const t = ctx.currentTime + off,
      a = ctx.createGain(),
      o = ctx.createOscillator(),
      sp = ctx.createStereoPanner()
    sp.pan.value = pan(point)
    o.frequency.setValueAtTime(hz, t)
    if (call) {
      o.frequency.exponentialRampToValueAtTime(hz * 1.67, t + 0.08)
      o.frequency.exponentialRampToValueAtTime(hz * 0.89, t + duration)
    }
    a.gain.value = 0
    a.gain.setValueAtTime(0, t)
    a.gain.linearRampToValueAtTime(vol, t + (call ? 0.08 : 0.004))
    a.gain.exponentialRampToValueAtTime(0.00001, t + duration)
    o.connect(a)
      .connect(sp)
      .connect(call ? ambient : effects)
    o.start(t)
    o.stop(t + duration + 0.01)
  }
  let mix = 0
  const point = V()
  function track(node, p, volume, ref) {
    if (!p) {
      set(node.gain, 0)
      return
    }
    set(node.pan, pan(p))
    set(node.gain, volume / (1 + (eye.distanceTo(p) / ref) ** 2))
  }
  const closest = (list) =>
    list.reduce((a, b) => (!a || eye.distanceToSquared(b) < eye.distanceToSquared(a) ? b : a), null)
  let cars = [],
    gulls = [],
    riders = [],
    motor
  return {
    get radioOn() {
      return !!receiver?.on
    },
    toggleRadio() {
      init()
      if (!ctx) return
      receiver ??= carRadio(ctx, master)
      receiver.toggle()
    },
    room(on) {
      inside = on
      if (ctx) set(ambient.gain, db(inside ? -11 : -2), 0.12)
    },
    status: () => [ctx?.state, enabled, master?.gain.value],
    sources(c, g, r, m, performers, dolphins) {
      acts = performers
      pod = dolphins
      cars = c
      gulls = g
      riders = r
      motor = m
    },
    channels: () => (ctx ? [...sea, street, boat, bicycle].map((n) => [n.pan.value, n.gain.value]) : []),
    outdoors: () => field?.channels() ?? [],
    toggle() {
      init()
      enabled = !enabled
      if (ctx) set(master.gain, enabled ? 1 : 0, 0.04)
      return enabled
    },
    bell(pos) {
      if (!ctx || !enabled) return
      const v = 0.074 / (1 + 0.08 * pos.distanceTo(eye))
      for (const [hz, vol] of [
        [1158, 1],
        [2240, 0.42],
        [3123, 0.22],
      ]) {
        tone(pos, hz, v * vol, 0, 0.91)
        tone(pos, hz * 1.026, v * vol * 0.78, 0.16, 1.08)
      }
    },
    spatial(camera) {
      if (!ctx || !enabled) return
      eye.copy(camera.position)
      right.set(1, 0, 0).applyQuaternion(camera.quaternion)
      const t = ctx.currentTime
      field?.update(eye)
      const [x, z, dx, dz] = surfLine(eye)
      sea.forEach((n, i) => {
        const shift = i ? 11 : -11
        point.set(x + dx * shift, site.sea, z + dz * shift)
        track(
          n,
          point,
          (0.077 + 0.135 * mix) *
            (0.71 + 0.24 * Math.sin(t * 1.17 + i * 1.6) + 0.13 * Math.sin(t * 2.15 + i)),
          31,
        )
      })
      const passing = closest(cars)
      const rush = 0.135 + 0.036 * Math.sin(t * 0.86) + 0.011 * Math.sin(t * 2.7)
      track(street, passing, rush * (1 - 0.59 * air.night.value), 19)
      track(boat, motor, 0.22, 29)
      const r = closest(riders.map((r) => r.position))
      if (ownSpeed > 0.1) track(bicycle, eye, (0.045 * ownSpeed) / 5, 3.8)
      else track(bicycle, r, (0.065 * (riders.find((a) => a.position === r)?.speed || 0)) / 2.55, 3.8)
      bird = closest(gulls)
      if (bird && t > next && air.night.value < 0.38 && air.rain.value < 0.36) {
        next = t + 13 + Math.random() * 17
        const vol = 0.019 / (1 + eye.distanceTo(bird) * 0.065)
        for (const off of [0, 0.38]) tone(bird, 810 + Math.random() * 75, vol, off, 0.33, true)
      }
    },
    update(k, dist, speed = 0, carSpeed = null) {
      if (carSpeed == null) receiver?.stop()
      ownSpeed = speed
      mix = k
      if (!ctx) return
      set(motorGain.gain, carSpeed == null ? 0 : 0.036 + 0.003 * carSpeed)
      if (carSpeed != null)
        for (const { oscillator, multiple } of cylinders)
          set(oscillator.frequency, (42 + carSpeed * 4.8) * multiple, 0.13)
      set(rain.gain, air.rain.value * (0.067 + 0.04 * k), 0.18)
      step += dist
      if (step > 0.71) {
        step %= 0.71
        noise(590 + Math.random() * 190, effects, false)
      }
    },
  }
}
