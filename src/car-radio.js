// An original 16-bar electric piano and bass arrangement, rendered locally.
// Write releases across the loop boundary so the pickup is seamless.
function programme(ctx) {
  const rate = 22050,
    beat = 0.625
  const buffer = ctx.createBuffer(1, rate * 40, rate)
  const pcm = buffer.getChannelData(0)
  function key(at, midi, level, length, bass = false) {
    const freq = 440 * 2 ** ((midi - 69) / 12)
    const start = Math.floor(at * beat * rate)
    for (let i = 0; i < length * rate; i++) {
      const t = i / rate,
        phase = t * freq * Math.PI * 2
      const env = Math.min(1, t / 0.009) * Math.exp((-5 * t) / length) * Math.min(1, (length - t) * 40)
      const tone = Math.sin(phase + 0.58 * Math.sin(2 * phase) * Math.exp(-8 * t))
      pcm[(start + i) % pcm.length] += level * env * (tone + (bass ? 0.26 : 0.12) * Math.sin(2 * phase))
    }
  }
  const score = [
    [41, 52, 57, 60, 67],
    [40, 50, 55, 59, 64],
    [38, 48, 53, 57, 64],
    [43, 53, 57, 59, 62],
    [36, 47, 52, 55, 62],
    [45, 55, 60, 64, 67],
    [38, 48, 53, 57, 64],
    [43, 53, 56, 59, 64],
  ]
  const melody = [
    [0, 69, 1.4],
    [1.5, 72, 0.5],
    [2, 76, 1.6],
    [3.75, 74, 0.5],
    [4.5, 71, 1.1],
    [6, 67, 1.8],
    [8.5, 65, 0.7],
    [9.5, 69, 0.9],
    [10.5, 72, 1.8],
    [12.5, 71, 1],
    [14, 69, 0.7],
    [15, 67, 0.6],
    [16, 64, 1.5],
    [18, 67, 0.8],
    [18.75, 71, 0.7],
    [19.5, 74, 1.7],
    [22, 72, 1.5],
    [24, 69, 0.7],
    [25, 65, 0.7],
    [26, 64, 1.5],
    [28.5, 62, 1.1],
    [30, 64, 0.6],
    [31, 68, 0.65],
  ]
  for (let bar = 0; bar < 16; bar++) {
    const [root, ...chord] = score[bar % 8]
    key(bar * 4, root, 0.24, 1.2, true)
    key(bar * 4 + 2, root + 7, 0.18, 0.94, true)
    for (const tick of [0, 1.5, 2.75])
      chord.forEach((note, i) => key(bar * 4 + tick + i * 0.019, note, tick ? 0.046 : 0.061, 0.93))
  }
  for (const [t, n, l] of melody) {
    key(t, n, 0.13, l)
    key(t + 32, n - 12, 0.16, l)
    key(t + 32.5, n, 0.043, l * 0.86)
  }
  return buffer
}
export function carRadio(ctx, master) {
  let track, source
  const lowpass = ctx.createBiquadFilter(),
    level = ctx.createGain()
  lowpass.frequency.value = 3100
  lowpass.connect(level).connect(master)
  level.gain.value = 0
  return {
    get on() {
      return !!source
    },
    toggle() {
      if (source) {
        this.stop()
        return
      }
      track ??= programme(ctx)
      source = ctx.createBufferSource()
      source.buffer = track
      source.loop = true
      source.connect(lowpass)
      source.start()
      level.gain.setTargetAtTime(0.32, ctx.currentTime, 0.028)
    },
    stop() {
      if (!source) return
      level.gain.setTargetAtTime(0, ctx.currentTime, 0.018)
      source.stop(ctx.currentTime + 0.12)
      source = null
    },
  }
}
