import { T, surface, time } from './kit.js'
import { site, shore } from './site.js'
import { mapped } from './geography.js'
import { air } from './climate.js'
import { coast as strand } from './central-data.js'

// Spatial frequency (x,z), angular speed, amplitude. The GPU and boats use
// the same wave train, even as the wind changes during a weather transition.
const bands = [
  [0.37, 0.136, 1.94, 0.131],
  [0.71, -0.258, 2.65, 0.074],
  [1.124, 0.531, 3.37, 0.034],
  [0.55, 0.39, 2.42, 0.041],
]
const smooth = T.MathUtils.smoothstep
export function wave(x, z, t) {
  const d = shore(z) - x
  let h = 0
  for (const [kx, kz, speed, a] of bands) h += a * Math.sin(kx * x + kz * z - speed * t)
  const angle = d * 0.91 + t * 2.08 + 0.57 * Math.sin(z * 0.47) + 0.86 * Math.sin(z * 0.19)
  const peak = Math.sin(angle)
  const surf = (1 - smooth(Math.abs(d), 1.4, 10.5)) * (0.21 * peak + 0.066 * peak * peak)
  return (h + surf) * (0.6 + 0.4 * air.gust.value) * (1 - smooth(d, 32, 126))
}
export const waterVertex = `
 varying vec3 P;
 varying float shore;
 varying vec2 inclination;
 uniform float clock,gust;
 void main(){
   shore=uv.x;
   vec2 p=position.xz;
   vec4 kx=vec4(${bands.map((row) => row[0])});
   vec4 kz=vec4(${bands.map((row) => row[1])});
   vec4 w=vec4(${bands.map((row) => row[2])});
   vec4 amp=vec4(${bands.map((row) => row[3])});
   vec4 phase=kx*p.x+kz*p.y-clock*w;
   float peak=shore*.91+clock*2.08+.57*sin(p.y*.47)+.86*sin(p.y*.19);
   float front=sin(peak);
   float surf=1.-smoothstep(1.4,10.5,abs(shore));
   float wind=(.6+.4*gust)*(1.-smoothstep(32.,126.,shore));
   float h=dot(amp,sin(phase))+surf*(.21*front+.066*front*front);
   vec4 grad=amp*cos(phase);
   inclination=wind*(vec2(dot(grad,kx),dot(grad,kz))+vec2(-.91,.24*cos(p.y*.47)+.16*cos(p.y*.19))*surf*(.21+.132*front)*cos(peak));
   P=position+vec3(0.,wind*h,0.);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`

// Tileable distances to bubble boundaries. Also used for refracted light on
// the floor. No per-fragment cell search or second pass through the city.
export function cellTexture() {
  const size = 192,
    cells = 8,
    pixels = new Uint8Array(size * size)
  const seeds = Array.from({ length: cells * cells }, (_, n) => [
    0.5 + 0.398 * Math.sin(n * 36.891 + 3),
    0.5 + 0.392 * Math.sin(n * 181.91 + 7.13),
  ])
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = ((i + 0.5) * cells) / size,
        z = ((j + 0.5) * cells) / size
      let a = 9,
        b = 9
      for (let u = Math.floor(x) - 1; u <= Math.floor(x) + 1; u++)
        for (let v = Math.floor(z) - 1; v <= Math.floor(z) + 1; v++) {
          const [dx, dz] = seeds[((u + cells) % cells) + cells * ((v + cells) % cells)]
          const d = (x - u - dx) ** 2 + (z - v - dz) ** 2
          if (d < a) {
            b = a
            a = d
          } else if (d < b) b = d
        }
      pixels[i + size * j] = Math.min(255, Math.round((Math.sqrt(b) - Math.sqrt(a)) * 385))
    }
  const texture = new T.DataTexture(pixels, size, size, T.RedFormat)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

export function bottomDepth(d, z) {
  return (
    1.31 +
    Math.max(0, d) * 0.174 +
    0.27 * Math.sin(0.53 * d + 0.32 * z) +
    0.14 * Math.sin(1.47 * d - 0.92 * z) +
    0.22 * Math.cos(0.21 * z - d * 0.29)
  )
}

// All heights in this section are artistic estimates. Limit the transparent
// shelf to the area where the upper and lower surfaces share a shoreline.
export function seabed(scene, field, cells) {
  const first = mapped ? -178 : -395,
    last = mapped ? 2152 : 395
  const edges = [-6, -1, 1, 2.5, 4, 5.5, 7, 9, 11, 14, 17, 21, 26, 34, 48]
  const pos = [],
    idx = [],
    n = edges.length
  for (let z = first; z <= last; z += Math.abs(z) < 355 ? 0.88 : 2.5) {
    const x = shore(z)
    for (let i = 0; i < n; i++) {
      const d = edges[i],
        k = pos.length / 3
      pos.push(x - d, site.sea - bottomDepth(d, z), z)
      if (i && k >= n) idx.push(k - n - 1, k - n, k - 1, k - n, k, k - 1)
    }
  }
  // At Central Beach the coast runs roughly east to west. Attach the
  // submerged extension to the same polyline used for the dry sand apron.
  if (mapped) {
    const start = pos.length / 3
    const from = strand.findIndex(([x]) => x === 1743.12)
    const to = strand.findIndex(([x]) => x === 2321.32)
    for (let j = from; j < to; j++) {
      const [a, b] = strand[j],
        [u, v] = strand[j + 1]
      const count = Math.ceil(Math.hypot(u - a, v - b) / 2)
      for (let q = 0; q < count; q++) {
        const t = q / count
        for (let i = 0; i < n; i++) {
          const k = pos.length / 3,
            d = edges[i],
            x = a + (u - a) * t,
            z = b + (v - b) * t - d * 1.42
          pos.push(x, site.sea - 0.84 - Math.max(0, d - 5) * 0.136 - 0.137 * Math.sin(1.34 * d + 0.43 * x), z)
          if (i && k >= start + n) idx.push(k - n - 1, k - 1, k - n, k - n, k - 1, k)
        }
      }
    }
  }
  const material = new T.ShaderMaterial({
    uniforms: {
      clock: time,
      grain: { value: field },
      cells: { value: cells },
      level: { value: site.sea },
      ...air,
    },
    vertexShader: `
    varying vec3 world,norm,tint;
    uniform float clock,level;
    void main(){
      vec4 v=vec4(position,1.);
      norm=normal;
      tint=vec3(1.);
      #ifdef USE_INSTANCING
        v=instanceMatrix*v;
        norm=normalize(mat3(instanceMatrix)*normal);
        tint=instanceColor;
      #endif
      world=v.xyz;
      // Surface distortion fades at the waterline so exposed stones stay put.
      float d=max(0.,level-world.y);
      v.xz+=min(d,2.)*.038*vec2(sin(dot(v.xz,vec2(2.16,.73))-clock*2.7),sin(dot(v.xz,vec2(1.1,-3.3))-clock*2.3));
      gl_Position=projectionMatrix*viewMatrix*v;
    }`,
    fragmentShader: `
    varying vec3 world,norm,tint;
    uniform float clock,level,night,overcast,daylight,density,haze;
    uniform vec3 mist;
    uniform vec3 solar;
    uniform sampler2D grain,cells;
    void main(){
      vec2 p=world.xz;
      float d=max(.0,level-world.y);
      float fine=texture2D(grain,p*.091).r;
      float shelf=texture2D(grain,p*.0037).r;
      vec2 v=p*.126+.09*vec2(sin(.74*p.y+clock*.61),cos(p.x*.9-clock*.43));
      v+=.026*vec2(sin(2.6*p.y+.87*clock+.31*p.x),cos(3.2*p.x-.96*clock+.7*p.y));
      float a=texture2D(cells,v+vec2(-.043,.017)*clock).r;
      float b=texture2D(cells,v.yx*1.35+vec2(-.033,.013)*clock).r;
      float light=1.-smoothstep(.012,.29,min(a,b)+.16*abs(a-b));
      float scatter=(.26+.74*max(0.,dot(normalize(norm),solar)))*(.6+.53*fine);
      vec3 color=mix(vec3(.02,.295,.25),vec3(.37,.95,.73),smoothstep(.16,.88,shelf));
      if(p.x>1600.)color=mix(vec3(.33,.69,.50),vec3(.84,.92,.59),shelf);
      #ifdef USE_INSTANCING
        color=tint*vec3(.56,.91,.94);
      #endif
      color*=scatter+.22;
      color+=light*light*(1.-overcast)*vec3(.34,.79,.53)*scatter;
      #ifdef USE_INSTANCING
        color*=.47+.37*max(0.,norm.y);
      #endif
      color*=exp(-vec3(.64,.185,.127)*d);
      color*=mix(.055,1.,daylight)*(.99-.58*overcast)*(1.-.84*night);
      float fog=length(world-cameraPosition)*density*max(haze,overcast);
      color=mix(color,mist,1.-exp(-fog*fog));
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`,
  })
  const bed = surface(scene, pos, idx, material)
  bed.receiveShadow = false
  bed.name = 'Black Sea shelf'
  return material
}
