import { wetRoad } from './wet-road.js'
import { T, texture } from './kit.js'
import { air } from './climate.js'

// Small repeating materials have their own seed. Material changes never move a tree.
function paint(size, seed, draw, grain) {
  return texture(size, (ctx, n) => {
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    draw(ctx, n, rand)
    const image = ctx.getImageData(0, 0, n, n),
      px = image.data
    for (let i = 0; i < px.length; i += 4) {
      const offset = grain * (rand() + rand() - 1)
      for (let j = 0; j < 3; j++) px[i + j] += offset
    }
    ctx.putImageData(image, 0, 0)
  })
}
const gravel = paint(
  512,
  959,
  (g, n, r) => {
    g.fillStyle = '#dedee3'
    g.fillRect(0, 0, n, n)
    for (let i = 0; i < 7000; i++) {
      g.fillStyle = i % 3 ? '#443e481e' : '#ffedd675'
      g.fillRect(n * r(), n * r(), r() * 2.5 + 0.5, 1.1 + r())
    }
  },
  42,
)
const block = paint(
  512,
  911,
  (g, n, r) => {
    g.fillStyle = '#957c69'
    g.fillRect(0, 0, n, n)
    for (let j = 0; j < 12; j++)
      for (let i = -1; i < 6; i++) {
        const x = ((i + 0.5 * (j % 2)) * n) / 6,
          y = (j * n) / 12
        g.fillStyle = 'hsl(35 46% ' + (83 + 15 * r()) + '%)'
        g.fillRect(x + 0.85, y + 0.85, n / 6 - 1.6, n / 12 - 1.7)
        g.fillStyle = '#ffffffae'
        g.fillRect(x + 1, y + 1, n / 6 - 2, 1.5)
        g.fillRect(x + 1, y + 1, 1.4, n / 12 - 2)
      }
  },
  20,
)
function streetSurface(map, road) {
  const mat = new T.MeshPhongMaterial({
    map,
    bumpMap: map,
    bumpScale: road ? 0.009 : 0.029,
    shininess: 27,
    specular: 0x100e0d,
  })
  mat.customProgramCacheKey = () => (road ? 'street' : 'pavers')
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.rain = air.rain
    shader.vertexShader =
      'varying vec3 street;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
      ${road ? 'roadPoint=(modelMatrix*vec4(p,1.)).xyz;' : ''}
      vec2 axis=normalize(instanceMatrix[0].xz);
      street=vec3(dot(p.xz,axis),position.z*length(instanceMatrix[2].xz),.5*length(instanceMatrix[2].xz));
      vMapUv=vec2(street.x,street.y)/${road ? '4.4' : '3.8'};
      vBumpMapUv=vMapUv;
    `,
      )
    shader.fragmentShader =
      'varying vec3 street; uniform float rain;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      float crossRoad=abs(street.y);
      float margin=street.z-crossRoad;
      ${
        road
          ? `
      float tyre=abs(abs(crossRoad-street.z*.5)-.69);
      float patina=texture2D(map,vMapUv*.094).r-.72;
      float wear=texture2D(map,vMapUv*.21+vec2(.34,.09)).g-.72;
      diffuseColor.rgb*=1.19+.38*patina+.21*wear-.156*exp(-tyre*tyre*11.)-.3*exp(-max(0.,margin)*4.);
      float aa=max(.009,fwidth(street.y));
      float dash=1.-smoothstep(.75,.85,abs(mod(street.x+2.5,5.)-2.5));
      float paint=(1.-smoothstep(.037-aa,.037+aa,crossRoad))*dash*(1.-smoothstep(.065,.25,aa));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.65,.36),paint*clamp(.65+.67*wear,.34,.83));
      `
          : `
      diffuseColor.rgb*=1.14;
      float curb=1.-smoothstep(.14,.16,abs(margin-1.13));
      float seam=smoothstep(.43,.48,abs(fract(street.x)-.5));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.79,.66,.54)*(.87-.38*seam),curb);
      `
      }
      diffuseColor.rgb*=1.-rain*.23;
    `,
      )
    if (road) wetRoad(shader)
  }
  return mat
}
export const asphalt = streetSurface(gravel, true),
  walkway = streetSurface(block, false)

const tiles = paint(
  512,
  3243,
  (g, n, r) => {
    g.fillStyle = '#937a6a'
    g.fillRect(0, 0, n, n)
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 12; i++) {
        const x = (n * i) / 12,
          y = (n * j) / 8
        const light = g.createLinearGradient(x, 0, x + n / 12, 0)
        light.addColorStop(0, '#8c6354')
        light.addColorStop(0.24, '#e1d0bc')
        light.addColorStop(0.57, '#fff9ec')
        light.addColorStop(1, '#c7aea2')
        g.fillStyle = light
        g.globalAlpha = 0.73 + 0.27 * r()
        g.fillRect(x + 0.9, y + 0.7, n / 12 - 1.7, n / 8 - 3.1)
        g.fillStyle = '#fff9e8bc'
        g.fillRect(x + 2, y + n / 8 - 5, n / 12 - 5, 2)
      }
  },
  14,
)
export const roofTiles = new T.MeshPhongMaterial({
  map: tiles,
  bumpMap: tiles,
  bumpScale: 0.042,
  specular: 0x180f08,
})
