import { T, pi, tau, gold, iron, gloss } from './kit.js'
import { mapped } from './geography.js'

// Centre each panel between two glazing bars, including the pane glints in lights.js.
export const bayAngle = pi / 16
export const towerYaw = mapped ? -0.36 : -0.1
export const panelCount = 4

// A radial cross-section revolved around the optical axis. Each prism has
// a steep return and a broad face. The pitch stays constant towards the rim.
export function fresnelPlate() {
  const section = [],
    tint = []
  for (let i = 10; i >= 0; i--) {
    const r = 0.135 + i * 0.06
    for (const [f, d, value] of [
      [1, 0, 0.1],
      [0.83, 0.019, 0.31],
      [0.67, 0.054, 0.99],
      [0.53, 0.057, 0.69],
      [0, 0, 0.16],
    ]) {
      if (f === 1 && i < 10) continue
      const x = r + 0.06 * f
      section.push(new T.Vector2(x, 0.98 - 0.2 * x * x + d))
      const warm = 1.2 - x
      tint.push(value * (0.82 + warm), value * warm * warm, value * 0.74)
    }
  }
  const geo = new T.LatheGeometry(section, 64).rotateX(pi / 2)
  const rgb = []
  for (let i = 0; i <= 64; i++) rgb.push(...tint)
  geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  return geo
}
const plate = fresnelPlate()
export function optics(b) {
  const rings = new T.MeshPhongMaterial({
    side: T.DoubleSide,
    color: 0xca0311,
    emissive: 0xff2808,
    emissiveIntensity: 0.48,
    shininess: 86,
    specular: 0xffb693,
    vertexColors: true,
  })
  rings.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `
      #include <emissivemap_fragment>
      float eye=pow(max(0.,dot(normal,normalize(vViewPosition))),8.);
      totalEmissiveRadiance*=vColor.rgb*(.42+.86*eye);
    `,
    )
  }
  const lens = new T.MeshPhongMaterial({
    color: 0xff7926,
    emissive: 0xff8c17,
    emissiveIntensity: 0.79,
    specular: 0xffebbe,
    shininess: 65,
  })
  const filament = new T.MeshBasicMaterial({ color: 0xfff6bf })
  b.local(0, 14.06, 0, bayAngle, () => {
    b.cyl('#5e0b15', 0, 0, 0, 0.81, 1.66, 0.81, 32)
    for (const sign of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const y = 0.42 + j * 0.075
        const r = 0.97 * Math.sqrt(1 - y * y * 0.68)
        b.hoop('#c1151b', 0, sign * y, 0, r, r, 0.045, [pi / 2, 0, 0], 40, gloss)
      }
      b.cyl(iron, 0, sign * 0.865, 0, 0.62, 0.107, 0.62, 32)
    }
    for (let i = 0; i < panelCount; i++)
      b.local(0, 0, 0, (i * tau) / panelCount, () => {
        b.add(plate, 0xffffff, 0, 0, 0, 1, 1, 1, 0, rings)
        b.ball(0xffffff, 0, 0, 0.977, 0.148, 0.148, 0.086, 0, lens)
        b.ball(0xffffff, 0, 0, 1.048, 0.074, 0.074, 0.035, 0, filament)
        for (const [radius, depth, color] of [
          [0.805, 0.864, gold],
          [0.786, 0.842, iron],
          [0.16, 1.008, '#ffb347'],
        ])
          b.hoop(color, 0, 0, depth, radius, radius, 0.015, 0, 48, gloss)
        for (const sign of [-1, 1]) {
          b.box('#96552c', sign * 0.838, 0, 0.838, 0.036, 1.821, 0.036, 0, gloss)
          for (const y of [-0.89, 0, 0.89])
            b.ball(gold, sign * 0.838, y, 0.842, 0.037, 0.037, 0.037, 0, gloss)
        }
      })
  })
  for (const y of [13.108, 15.01]) {
    b.cyl(iron, 0, y, 0, 1.22, 0.106, 1.22, 40, 0, gloss)
    for (const dy of [-0.05, 0.05]) b.hoop(gold, 0, y + dy, 0, 1.22, 1.22, 0.018, [pi / 2, 0, 0], 48, gloss)
  }
  return { rings, lens }
}

export function glazing() {
  const glass = new T.MeshPhongMaterial({
    color: 0x9addee,
    transparent: true,
    opacity: 0.068,
    depthWrite: false,
    flatShading: true,
    shininess: 88,
    specular: 0xffedcd,
  })
  glass.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 eye=normalize(vViewPosition);
      vec3 sky=(vec4(reflect(-eye,normal),0.)*viewMatrix).xyz;
      float rim=pow(1.-clamp(dot(eye,normal),0.,1.),2.);
      float stripe=1.-smoothstep(.0,.04,abs(sky.y+.28*sky.x-.19));
      outgoingLight+=vec3(.34,.55,.81)*smoothstep(-.2,.23,sky.y)+vec3(.72,.55,.34)*stripe;
      diffuseColor.a+=.30*rim+.095*stripe;
      #include <opaque_fragment>
    `,
    )
  }
  return glass
}
