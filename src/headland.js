import { T, surface, col, s, c } from './kit.js'
import { air } from './climate.js'
import { site, clamp } from './site.js'

// The distant headlands belong to the concept layout only. Reuse its
// original landscape samples, leaving the town random stream untouched.
export function headlands(scene, samples) {
  const pos = [],
    rgb = [],
    idx = []
  const chalk = col('#dfb481'),
    pine = col('#43604d'),
    rock = col('#675658')
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    uniforms: air,
    vertexShader: `
      varying vec3 paint;
      uniform vec3 solar, mist, middle;
      uniform float density,night,sunset,overcast;
      void main(){
        float dist=length(position-cameraPosition);
        vec3 view=normalize(position-cameraPosition);
        float lit=max(.0,dot(normal,solar));
        float scatter=.097+.75*(1.-exp(-dist*density*.66));
        float facing=pow(max(0.,dot(view,solar)),6.);
        vec3 haze=mix(middle,mist,.19+.16*sunset+.28*facing);
        vec3 ground=color*mix(vec3(.39,.45,.57),vec3(1.,.89,.71),lit);
        ground*=1.-.94*night;
        float falloff=1.-exp(-dist*dist*density*density);
        paint=mix(ground,haze,scatter);
        paint=mix(paint,mist,overcast*falloff);
        paint=mix(paint,mist,smoothstep(830.,1070.,dist));
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 paint;
      void main(){
        gl_FragColor=vec4(paint,1.);
        #include <colorspace_fragment>
      }`,
  })
  for (let layer = 0; layer < 3; layer++) {
    const start = [-151, -319, -445][layer],
      back = [-318, -493, -666][layer]
    const profile = [0, 0.11, 0.41, 0.53, 0.74, 1, 0.47, 0]
    for (let i = 0; i <= 352; i++) {
      const u = i / 352,
        x = start + u * (355 - start),
        a = x * 0.037 + layer * 7
      const roll = s(0.39 * a) + 0.5 * s(a) + 0.21 * c(2.92 * a) + 0.073 * s(a * 6.7)
      const grain = samples[(i + layer * 19) % samples.length][3] / 40 - 0.63
      const h =
        (14 + layer * 10 + roll * (4.1 + 2 * layer) + 2.1 * grain) * Math.sqrt(clamp((x - start) / 71, 0, 1))
      const z = back + 26 * roll + 3 * c(x * 0.37) + 2 * grain
      for (let j = 0; j < profile.length; j++) {
        const k = pos.length / 3,
          edge = j === 0 || j === profile.length - 1
        const rise = edge ? -4 : h * profile[j] + grain * (j > 3 ? 1.77 : 0.32)
        pos.push(x, site.sea + rise, z - [0, 4, 10, 14, 32, 55, 78, 97][j])
        const tint = (j > 2 ? pine.clone() : chalk.clone()).lerp(
          rock,
          0.42 + 0.26 * s(x * 0.218) + 0.43 * grain + 0.105 * s(x * 0.47 + j),
        )
        rgb.push(...tint.multiplyScalar((1.1 - 0.18 * layer) * (0.98 + 0.25 * grain)).toArray())
        if (i && j) idx.push(k - 9, k - 1, k, k - 9, k, k - 8)
      }
    }
  }
  const ridge = surface(scene, pos, idx, mat, null, rgb)
  ridge.receiveShadow = false
  ridge.name = 'Distant headlands'
  return ridge
}
