import { V, s, tau, time } from './kit.js'
import { clamp, shore, site, level } from './site.js'
import { mapped } from './geography.js'
import { sea } from './harbor-data.js'
import { nearest } from './polyline.js'
import { air } from './climate.js'
import { beatLength } from './artists.js'

// For the bay, port and Central Beach the shoreline turns east, then north.
// Place two surf sources along its tangent instead of extrapolating the cliff.
export function surfLine(eye) {
  if (mapped && (eye.z < -200 || (eye.x > 65 && eye.z < -110))) {
    const edge = nearest(eye.x, eye.z, sea)
    const [x, z] = sea[edge.i - 1],
      [a, b] = sea[edge.i]
    const len = Math.hypot(a - x, b - z) || 1
    return [edge.u, edge.v, (a - x) / len, (b - z) / len]
  }
  const slope = (shore(eye.z + 3) - shore(eye.z - 3)) / 6
  const factor = 1 / Math.hypot(slope, 1)
  return [shore(eye.z), eye.z, slope * factor, factor]
}

// Short original fingerpicked phrase. Build each note only once. Higher
// partials decay faster than the fundamental and two soundboard resonances.
const chords = [
  [45, 52, 60, 64, 69],
  [41, 48, 57, 60, 64],
  [48, 55, 59, 64, 67],
  [43, 50, 59, 62, 69],
]
const pattern = [0, 2, 4, 1, 3, 2, 4, 3]
function pluck(ctx, note) {
  const hz = 440 * 2 ** ((note - 69) / 12),
    rate = ctx.sampleRate
  const buf = ctx.createBuffer(1, Math.floor(rate * 1.65), rate)
  const data = buf.getChannelData(0)
  for (let n = 1; n <= 10; n++) {
    const step = (tau * hz * n * Math.sqrt(1 + 0.000031 * n * n)) / rate
    const fade = Math.exp(-(2.7 + 0.072 * n * n) / rate)
    let amp = (0.46 * s(n * 0.71)) / n ** 1.25
    for (let i = 0; i < data.length; i++) {
      data[i] += amp * s(step * i)
      amp *= fade
    }
  }
  for (let i = 0; i < data.length; i++) {
    const t = i / rate
    const body = 0.041 * (s(106 * tau * t) + s(214 * tau * t)) * Math.exp(-22 * t)
    const pick = 0.048 * (Math.random() - 0.5) * Math.exp(-154 * t)
    data[i] = (data[i] + body + pick) * Math.min(1, t / 0.004, (data.length - i) / 480)
  }
  return buf
}
export function outdoors(ctx, ambient, noise, buf, set, pan, acts, pod) {
  const breeze = noise(440, ambient)
  const rustle = noise(1960, ambient)
  const pines = site.pines.map(([x, z]) => V(x, level(z) + 3.9, z))
  const music = ctx.createGain(),
    speaker = ctx.createStereoPanner()
  music.gain.value = 0
  music.connect(speaker).connect(ambient)
  const notes = new Map()
  let previous = -1,
    nextSong = 2.65
  const moving = V()
  const crossings = new Map()
  function splash(p) {
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain(),
      pos = ctx.createStereoPanner()
    const t = ctx.currentTime
    src.buffer = buf
    filter.type = 'bandpass'
    filter.frequency.value = 720 + Math.random() * 580
    filter.Q.value = 0.51
    pos.pan.value = pan(p)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(0.068, t + 0.056)
    gain.gain.exponentialRampToValueAtTime(0.00001, t + 0.81)
    src.connect(filter).connect(gain).connect(pos).connect(ambient)
    src.start(t, Math.random() * 3)
    src.stop(t + 0.85)
  }
  function warble(tree, gain) {
    const pos = ctx.createStereoPanner()
    pos.pan.value = pan(tree)
    pos.connect(ambient)
    const hz = 1980 + Math.random() * 515
    for (const [i, k] of [1, 1.26, 0.94, 1.15].entries()) {
      const at = ctx.currentTime + i * 0.128,
        o = ctx.createOscillator(),
        level = ctx.createGain()
      o.frequency.setValueAtTime(k * hz, at)
      o.frequency.linearRampToValueAtTime(hz * (k + 0.204), at + 0.038)
      o.frequency.exponentialRampToValueAtTime(hz * k * 0.87, at + 0.108)
      level.gain.setValueAtTime(0, at)
      level.gain.linearRampToValueAtTime(0.007 * gain, at + 0.023)
      level.gain.exponentialRampToValueAtTime(0.00001, at + 0.111)
      o.connect(level).connect(pos)
      o.start(at)
      o.stop(at + 0.115)
    }
  }
  function update(eye) {
    const t = time.value
    const gust = air.gust.value * (0.85 + 0.14 * s(t * 0.79) + 0.081 * s(1.63 * t))
    moving.copy(eye)
    moving.x -= 9
    moving.z += 3.8 * s(t * 0.44)
    set(breeze.pan, 0.54 * pan(moving), 0.34)
    set(breeze.gain, (0.021 + 0.019 * clamp(eye.y / 16, 0, 1)) * gust, 0.31)
    const tree = pines.reduce((a, b) => (a.distanceToSquared(eye) < b.distanceToSquared(eye) ? a : b))
    const leaves = 1 / (1 + tree.distanceToSquared(eye) / 260)
    set(rustle.pan, pan(tree), 0.22)
    set(rustle.gain, 0.013 * leaves * gust, 0.24)
    if (ctx.currentTime > nextSong && air.night.value < 0.27 && air.rain.value < 0.25 && leaves > 0.085) {
      nextSong = ctx.currentTime + 5 + Math.random() * 12
      warble(tree, leaves)
    }
    const distance = eye.distanceTo(acts.music)
    const heard = acts.cast[0].w.group.visible && distance < 34
    set(speaker.pan, pan(acts.music))
    set(music.gain, heard ? (0.174 * (1 - distance / 34)) / (1 + (distance / 7) ** 2) : 0, 0.082)
    const beat = Math.floor(t / beatLength)
    if (heard && beat !== previous) {
      previous = beat
      const chord = chords[(beat >> 3) % 4],
        note = chord[pattern[beat % 8]]
      if (!notes.has(note)) notes.set(note, pluck(ctx, note))
      const string = ctx.createBufferSource()
      string.buffer = notes.get(note)
      string.connect(music)
      string.start()
    }
    for (const d of pod.animals) {
      const p = d.root.position
      const above = d.root.visible && p.y > site.sea + 0.08
      if (!above && crossings.get(d) && d.root.visible && eye.distanceToSquared(p) < 26 ** 2) splash(p)
      crossings.set(d, above)
    }
  }
  return {
    update,
    channels: () => [
      [breeze.pan.value, breeze.gain.value],
      [rustle.pan.value, rustle.gain.value],
      [speaker.pan.value, music.gain.value],
    ],
  }
}
