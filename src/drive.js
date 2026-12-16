import { openGround } from './roam.js'
import { validPoint } from './journey.js'
import { obstacle, manualStep, streetAt, nearBody, nearTraffic } from './manual-drive.js'
import { T, V, s, c, pi } from './kit.js'
import { clamp, site } from './site.js'
import { roadLength, laneGaps, lanePose, bendSpeed } from './transit.js'
import { blocked, boomLimit } from './flight.js'

// The parked car joins the existing southbound lane after the right turn.
let merge = 0
while (merge < roadLength && lanePose(merge, 1).z < -23) merge += 0.1
const join = lanePose(merge, 1)
const exitStreet = new T.CatmullRomCurve3([
  V(43, 0, -29.98),
  V(67, 0, -29.97),
  V(73.3, 0, -29.88),
  V(76.16, 0, -28.82),
  V(77.8, 0, -26.73),
  V(join.x, 0, join.z),
])
const driveway = exitStreet.getLength()
function streetPose(distance, offset) {
  const t = clamp(distance / driveway, 0, 1)
  const p = exitStreet.getPointAt(t),
    d = exitStreet.getTangentAt(t)
  return { x: p.x - offset * d.z, z: p.z + offset * d.x, yaw: Math.atan2(d.x, d.z) }
}
export const parkedCenter = streetPose(0, 0)
export const parking = {
  x: 46.95,
  z: -33.72,
  y: site.eye,
  yaw: Math.atan2(3.95, -4.2),
  pitch: -0.136,
  fov: 53,
}
const moveToward = (a, b, d) => a + clamp(b - a, -d, d)
const exits = [
  [1.56, 0],
  [-1.56, 0],
  [1.56, -1.15],
  [-1.56, -1.15],
  [1.56, 1.15],
  [-1.56, 1.15],
  [0, -2.86],
  [0, 2.86],
]
export class Driver {
  #traffic = []
  constructor(manual = true) {
    this.home(manual)
  }
  watch(body) {
    this.#traffic.push(body)
  }
  home(manual = this.manual) {
    Object.assign(this, {
      manual,
      active: false,
      handbrake: false,
      reverse: 0,
      creep: false,
      side: 1,
      at: 0,
      entry: true,
      committed: false,
      offset: 0,
      steer: 0,
      speed: 0,
      meters: 0,
      spin: 0,
      look: 0,
      tilt: 0,
      braking: false,
      reason: '',
      ...parkedCenter,
    })
  }
  restore(data) {
    this.home(true)
    if (!validPoint(data)) return
    if (data.manual === false) {
      if (
        !Number.isFinite(data.at) ||
        data.at < 0 ||
        data.at > (data.entry ? driveway : roadLength) ||
        !Number.isFinite(data.offset) ||
        Math.abs(data.offset) > 0.35 ||
        ![1, -1].includes(data.side)
      )
        return
      this.manual = false
      this.entry = data.entry === true
      this.at = data.at
      this.offset = data.offset
      this.side = data.side
      this.place({})
      if (Math.hypot(data.x - this.x, data.z - this.z) > 0.1) {
        this.home(true)
        return
      }
    } else {
      if (obstacle(data, [])) return
      const { x, z, yaw } = data
      Object.assign(this, {
        x,
        z,
        yaw,
        entry: data.entry === true && Math.hypot(x - parkedCenter.x, z - parkedCenter.z) < 0.01,
      })
    }
    this.handbrake = true
    if (Number.isFinite(data.meters)) this.meters = clamp(data.meters, 0, 1e9)
  }
  togglePark() {
    if (!this.active) return
    this.handbrake = !this.handbrake
    this.reason = ''
    this.creep = false
  }
  halt() {
    this.speed = 0
    this.reverse = 0
    this.braking = true
    this.steer = 0
  }
  obstacle(side) {
    if (this.manual || side !== this.side) return null
    if (!this.entry) return this.at
    return this.committed ? merge - 7 : null
  }
  touches(x, z) {
    return nearBody(x, z, this, this.yaw) || nearTraffic(x, z, this.#traffic)
  }
  canBoard(p) {
    return !this.active && Math.hypot(p.x - this.x, p.z - this.z) < (this.entry ? 5.9 : 3.7)
  }
  board(p) {
    if (!this.canBoard(p)) return false
    this.halt()
    this.active = true
    this.handbrake = false
    this.reason = ''
    this.look = this.tilt = 0
    this.place(p)
    return true
  }
  blockedAt(p) {
    return !!obstacle(p, this.#traffic)
  }
  exitSpot() {
    // Look along the car, not straight at the door. If a wall blocks
    // the first step, check the opposite direction and the other door.
    for (const [side, forward] of exits) {
      const x = this.x + side * c(this.yaw) + forward * s(this.yaw)
      const z = this.z - side * s(this.yaw) + forward * c(this.yaw)
      if (!openGround(x, z) || this.touches(x, z)) continue
      for (const yaw of [this.yaw - pi, this.yaw, this.yaw - pi / 2, this.yaw + pi / 2]) {
        const a = x - s(yaw) * 0.65,
          b = z - c(yaw) * 0.65
        if (openGround(a, b) && !this.touches(a, b)) return { x, z, y: site.eye, yaw, pitch: -0.115, fov: 70 }
      }
    }
    return null
  }
  leave(p) {
    const spot = this.exitSpot()
    this.halt()
    if (!spot) {
      this.reason = 'Нет места для выхода · Немного отъедьте'
      return false
    }
    this.active = false
    this.handbrake = true
    this.creep = false
    Object.assign(p, spot)
    return true
  }
  turn(p, gaps = laneGaps) {
    if (!this.active || Math.abs(this.speed) > 0.12) return false
    if (this.manual) {
      this.halt()
      this.yaw += pi
      this.entry = false
      this.look = this.tilt = 0
      this.reason = ''
      this.place(p)
      return true
    }
    if (this.entry) return false
    const { front, rear } = gaps(this.at, -this.side)
    if (front < 7 || rear < 10) {
      this.reason = 'Пропустите встречную машину'
      return false
    }
    this.side *= -1
    this.offset = this.look = this.tilt = 0
    this.reason = ''
    this.halt()
    this.place(p)
    return true
  }
  place(p) {
    if (!this.manual)
      Object.assign(
        this,
        this.entry ? streetPose(this.at, this.offset) : lanePose(this.at, this.side, this.offset),
      )
    Object.assign(p, {
      x: this.x,
      y: 1.163,
      z: this.z,
      yaw: this.yaw - pi + this.look,
      pitch: -0.135 + this.tilt,
      fov: 73,
    })
  }
  get street() {
    if (this.manual) return streetAt(this.x, this.z)
    if (this.entry) return 'Крепостная'
    return this.z < -133 ? 'Кирова' : this.z > 46 ? 'Протапова' : 'Лечебная'
  }
  step(p, dt, player, looking = false, gaps = laneGaps) {
    // On a direct driving link the first rAF can predate the end of scene creation.
    if (!(dt > 0) || !Number.isFinite(dt)) return
    const key = (k) => Number(player.keys.has(k))
    const stick = (v) => Math.sign(v) * Math.max(0, (Math.abs(v) - 0.12) / 0.88)
    const gas = clamp(
      (key('KeyW') || key('ArrowUp')) - (key('KeyS') || key('ArrowDown')) - stick(player.az),
      -1,
      1,
    )
    const brake = key('Space') || player.carBrake || this.handbrake
    this.creep = this.manual && !brake && !!(key('ShiftLeft') || key('ShiftRight'))
    const turn = clamp(
      (key('KeyD') || key('ArrowRight')) - (key('KeyA') || key('ArrowLeft')) + stick(player.ax),
      -1,
      1,
    )
    if (!looking && gas && !brake) {
      this.look *= Math.exp(-dt * 3)
      this.tilt *= Math.exp(-dt * 3)
    }
    const reverse = this.manual && !brake && (this.speed < -0.08 || (gas < 0 && this.speed <= 0))
    this.reverse += ((reverse ? 1 : 0) - this.reverse) * (1 - Math.exp(-dt * 5.5))
    if (gas || player.carBrake || key('Space')) this.reason = ''
    const steps = Math.max(1, Math.ceil(dt / 0.025))
    if (this.manual) {
      for (let i = 0; i < steps; i++) manualStep(this, dt / steps, gas, turn, brake, this.#traffic)
      this.place(p)
      return
    }
    for (let i = 0; i < steps; i++) {
      const h = dt / steps
      let front = Infinity,
        rear = Infinity,
        limit
      if (this.entry) {
        const left = driveway - this.at
        limit = Math.min(8, 3.8 + 0.28 * Math.max(0, left - 10))
        rear = this.at
        if (left < 17 && !this.committed) {
          const gap = gaps(merge, 1)
          if (left <= 11 && gas > 0 && gap.rear > 18 && gap.front > 8) this.committed = true
          else front = Math.max(0, left - 10)
        }
        if (this.committed && left > 12) this.committed = false
      } else {
        const gap = gaps(this.at, this.side)
        limit = bendSpeed(this.at)
        front = Math.min(gap.front - 5.8, (this.side > 0 ? roadLength - this.at : this.at) - 4)
        rear = Math.min(gap.rear - 5.8, (this.side > 0 ? this.at : roadLength - this.at) - 4)
      }
      const target = brake
        ? 0
        : gas > 0
          ? Math.min(limit * gas, Math.sqrt(Math.max(0, 9 * front)))
          : gas < 0
            ? -Math.min(-gas * 3, Math.sqrt(Math.max(0, 8 * rear)))
            : 0
      const speed = moveToward(
        this.speed,
        target,
        h *
          (brake
            ? 9
            : !gas
              ? 2.45
              : this.speed * gas < 0 || Math.abs(target) < Math.abs(this.speed)
                ? 6
                : 3.45),
      )
      const travel = clamp(speed * h, -Math.max(0, rear), Math.max(0, front))
      this.braking = !!brake || Math.abs(speed) < Math.abs(this.speed) || Math.abs(travel) < 0.00001
      this.speed = travel / h
      if (gas > 0 && front < 0.03)
        this.reason = this.entry
          ? 'Уступите дорогу'
          : this.at < 5 || this.at > roadLength - 5
            ? 'Конец улицы · Развернитесь'
            : 'Впереди машина'
      if (gas < 0 && rear < 0.03) this.reason = 'Назад проезда нет'
      const a = this.yaw
      this.at += travel * (this.entry ? 1 : this.side)
      if (this.entry && this.at >= driveway) {
        this.entry = false
        this.at = merge + this.at - driveway
      }
      this.meters += Math.abs(travel)
      this.spin += travel / 0.315
      const old = this.offset
      this.offset = moveToward(this.offset, turn * 0.34, Math.abs(travel) * 0.21)
      this.place(p)
      const curve = Math.atan2(s(this.yaw - a), c(this.yaw - a))
      this.steer +=
        ((Math.abs(travel) > 0.0001 ? clamp((curve * 2.35 - (this.offset - old)) / travel, -0.55, 0.55) : 0) -
          this.steer) *
        (1 - Math.exp(-h * 9))
    }
  }
  camera(third) {
    const yaw = this.yaw + this.look
    if (!third)
      return {
        x: this.x + 0.36 * c(this.yaw) - 0.105 * s(this.yaw),
        z: this.z - 0.36 * s(this.yaw) - 0.105 * c(this.yaw),
        cabin: true,
        y: 1.163,
        yaw: yaw - pi,
        pitch: -0.125 + this.tilt,
        fov: 74,
      }
    const a = V(this.x, 1.18, this.z),
      b = V(this.x - 6.1 * s(yaw), 0, this.z - 6.1 * c(yaw))
    if (this.reverse > 0.001) {
      const k = T.MathUtils.smoothstep(this.reverse, 0, 1)
      b.y = 2.87 - this.tilt * 4 + 3.65 * k
      if (boomLimit(a, b) >= 0.999 && !blocked(b)) {
        return {
          x: b.x,
          z: b.z,
          y: b.y,
          yaw: yaw - pi,
          pitch: -Math.atan2(b.y - 0.98 + 0.85 * k, 8.6 - 4.1 * k),
          fov: 58 + 11 * k,
        }
      }
    }
    // Lower the boom under branches before shortening it. Keep the camera behind the boot.
    for (const height of [2.87 - this.tilt * 4, 2.14, 1.85, 1.51]) {
      b.y = height
      if (boomLimit(a, b) < 0.999 || blocked(b)) continue
      return { x: b.x, z: b.z, y: b.y, yaw: yaw - pi, pitch: -Math.atan2(b.y - 0.98, 8.6), fov: 58 }
    }
    for (const d of [5, 4, 3.2]) {
      b.set(this.x - d * s(yaw), 1.85, this.z - d * c(yaw))
      if (boomLimit(a, b) >= 0.999 && !blocked(b))
        return { x: b.x, z: b.z, y: b.y, yaw: yaw - pi, pitch: -Math.atan2(b.y - 0.98, d + 2.5), fov: 66 }
    }
    return this.camera(false)
  }
}
