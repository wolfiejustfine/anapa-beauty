import { mineral } from './mineral.js'
import { atmosphere, cloudVolume } from './atmosphere.js'
import { meadow } from './botany.js'
import { air } from './climate.js'
import { wetStone } from './lights.js'
import { asphalt, walkway } from './surfaces.js'
import { strata } from './strata.js'
import { tidalZone } from './breakers.js'
import { T, V, s, c, pi, tau, texture, surface, strip, col, time } from './kit.js'
import { site, level, axis, rail, garden, road, shore, cliff, rand, pick, clamp } from './site.js'
import { mapped, sideStreets } from './geography.js'
import { sea as northShore } from './harbor-data.js'
function surfMap() {
  const map = texture(mapped ? 2048 : 1, (g, n) => {
    g.fillStyle = 'white'
    g.fillRect(0, 0, n, n)
    if (!mapped) return
    g.scale(n / 3584, n / 1792)
    g.translate(112, 1210)
    g.lineJoin = g.lineCap = 'round'
    g.beginPath()
    for (const [x, z] of northShore) g.lineTo(x, z)
    for (let j = 60; j > 0; j--) {
      const f = Math.round((255 * (j - 0.5)) / 60)
      g.strokeStyle = 'rgb(' + f + ',' + f + ',' + f + ')'
      g.lineWidth = j * 2
      g.stroke()
    }
  })
  map.flipY = false
  map.colorSpace = T.NoColorSpace
  map.wrapS = map.wrapT = T.ClampToEdgeWrapping
  return map
}
const noise = `
uniform float clock, night, overcast, haze, rain, sunset, gust, density, daylight;
uniform vec3 solar,lunar,zenith,middle,horizon,cloudTone,deep,mist;
vec3 tone(vec3 x){return pow(max(x,vec3(0.)),vec3(.454545));}
uniform sampler2D field, surfField;
uniform sampler2D rocks;
varying vec3 P;
varying float shore;
float n(vec2 p){return texture2D(field,(p+.5)/256.).r;}
float fractal(vec2 p){
 float v=0.,a=.55;
 for(int i=0;i<5;i++){v+=a*n(p);p=mat2(1.7,-1.2,1.2,1.7)*p;a*=.5;}
 return v;
}`
// Dense cross sections near the surf. The far field shares the outermost row.
function swell(scene, water) {
  const pos = [],
    uv = [],
    idx = [],
    rows = [
      1250, 440, 240, 135, 90, 68, 54, 46, 40, 35, 30, 26, 23, 20, 18, 16, 14, 12, 10, 9, 8, 7, 6, 5, 4, 3, 2,
      1, 0, -1, -2, -3, -5, -9, -18, -32, -48,
    ]
  if (mapped) {
    rows.push(
      -52,
      -60,
      -72,
      -90,
      -110,
      -140,
      -175,
      -220,
      -280,
      -370,
      -490,
      -650,
      -910,
      -1300,
      -1700,
      -2200,
      -2650,
      -3300,
      -4500,
    )
  } else {
    // The artistic shoreline bends away in the distance. Cover the full sky dome
    // from every flight pose, even past the ends of the modelled cliff.
    rows.push(-84, -320, -1500)
  }
  const n = rows.length,
    end = mapped ? 3150 : 1400
  for (let z = mapped ? -2030 : -1400; z <= end; z += Math.abs(z) < (mapped ? 382 : 200) ? 0.62 : 4) {
    const edge = shore(z),
      fade = mapped ? 0 : T.MathUtils.smoothstep(Math.abs(z), 460, 485)
    for (let i = 0; i < n; i++) {
      const k = pos.length / 3,
        depth = rows[i]
      pos.push(!mapped && i === 0 ? Math.min(-1350, edge - depth) : edge - depth, site.sea, z)
      const local = depth < (mapped ? -32 : -48) ? 28 : depth
      uv.push(local + fade * (Math.max(local, 90) - local), z)
      if (i && k >= n) idx.push(k - n - 1, k - 1, k - n, k - n, k - 1, k)
    }
  }
  water.vertexShader = `
   varying vec3 P;
   varying float shore;
   uniform float clock,gust;
   void main(){
    shore=uv.x;
    float t=clock;
    float a=position.x*.59+.23*position.z-t*1.52;
    float b=position.x*1.13-.49*position.z-t*1.83;
    float peak=sin(shore*1.18+1.94*t+.51*sin(position.z*.71)+.7*sin(position.z*.26));
    float surf=1.-smoothstep(2.,11.,abs(shore));
    float h=(.126*sin(a)+.056*sin(b)+surf*(.21*peak+.066*peak*peak))*(.57+.43*gust);
    P=position+vec3(0.,h*(1.-smoothstep(30.,130.,shore)),0.);
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`
  surface(scene, pos, idx, water, uv).receiveShadow = false
}
function oceans(scene, tide) {
  const field = new T.DataTexture(
    Uint8Array.from({ length: 65536 }, () => rand(0, 256)),
    256,
    256,
    T.RedFormat,
  )
  field.generateMipmaps = true
  field.minFilter = T.LinearMipmapLinearFilter
  field.magFilter = T.LinearFilter
  field.wrapS = field.wrapT = T.RepeatWrapping
  field.needsUpdate = true
  const shader = (frag, sky = false) =>
    new T.ShaderMaterial({
      uniforms: {
        vapor: { value: sky ? cloudVolume() : null },
        surfField: { value: sky ? null : surfMap() },
        rocks: { value: sky ? null : tide.texture },
        ...air,
        clock: time,
        field: { value: field },
      },
      side: T.DoubleSide,
      vertexShader:
        `varying vec3 P;varying float shore;void main(){P=position;shore=uv.x;gl_Position=projectionMatrix*viewMatrix*vec4(position` +
        (sky ? '+cameraPosition' : '') +
        `,1.);}`,
      fragmentShader: noise + frag,
    })
  let dome = new T.Mesh(new T.SphereGeometry(1080, 48, 32), shader(atmosphere, true))
  dome.frustumCulled = false
  scene.add(dome)
  swell(
    scene,
    shader(`
 float pathLight(float facing,float spread,float facets,float flecks,float broad,float edgeLight) {
   float slope=(1.-clamp(facing,0.,1.))/spread;
   float band=exp(-slope*125.);
   float core=exp(-slope*620.);
   float aura=exp(-slope*19.);
   return band*(.085+.54*flecks+facets*1.38+.34*broad)
              +core*(.14+.52*facets+.56*flecks+edgeLight*(.3+.39*broad))
              +aura*(.075+.27*flecks+.69*facets+.125*broad)
              +pow(max(0.,facing),4.)*edgeLight*.13;
 }
 void main(){
 vec2 p=P.xz;
 float t=clock*.53;
 float squall=rain*fractal(p*3.1+vec2(clock*.85,0.));
 float dist=length(P-cameraPosition);
 vec3 dir=normalize(P-cameraPosition);
 vec2 a=vec2(p.x*1.18+p.y*.38,p.y*1.67-p.x*.21)+vec2(-t,.22*t);
 float chop=fractal(p*.17+vec2(.064*t,.067*t));
 float swell=.52*sin(p.x*1.41+p.y*.52-2.8*t+chop*9.)+.48*cos(p.x*2.28-p.y*.46-3.1*t+chop*14.);
 swell*=1.-smoothstep(.85,3.8,length(fwidth(p)));
 a+=swell*.29;
 float u=fractal(a*vec2(.65,.39));
 float v=fractal(a*vec2(2.33,3.24)+vec2(.8*t,-.6*t)+u*1.6);
 float irregular=fractal(p*.38+vec2(.13*t,-.09*t));
 float depth=${mapped ? 'mix(shore,60.*texture2D(surfField,(p+vec2(112.,1210.))/vec2(3584.,1792.)).r,smoothstep(199.,204.,-p.y))' : 'shore'};
 float dep=depth+(irregular-.53)*4.+.39*swell+v-.64;
 float reef=fractal(p*.97+v*.54);
 vec3 hue=mix(vec3(.016,.265,.36),vec3(.07,.69,.66),smoothstep(.30,.73,reef));
 hue=mix(hue,vec3(.026,.385,.593),smoothstep(4.,22.,dep));
 hue=mix(hue,vec3(.023,.22,.46),smoothstep(15.,60.,dep));
 float ripple=u*.54+v*.46+rain*(squall-.44)*.67;
 hue=mix(hue,tone(deep)*(.96+.29*(1.-smoothstep(1.,15.,dep))),clamp(night+.68*overcast+.49*sunset,0.,1.));
 hue+=vec3(.12,.25,.29)*(ripple-.52)*1.26;
 hue+=.13*smoothstep(.62,.85,v)*(1.-night*.8);
 float shallow=1.-smoothstep(2.,15.,dep);
 float breaker=sin(depth*1.18+1.94*clock+.51*sin(p.y*.71)+.7*sin(p.y*.26)+1.85*(v-.5)+2.7*(irregular-.5));
 float lacing=fractal(p*vec2(2.6,1.52)+swell+vec2(t*.54,-t*.21));
 float cells=1.-smoothstep(.006,.099,abs(lacing-.52));
 float edge=1.-smoothstep(.15,2.8,abs(dep-1.1));
 float foam=(.32+.58*cells+.35*smoothstep(.39,.66,v))*edge;
 float crest=smoothstep(.58,.98,breaker)*(.42+.67*cells);
 float surf=foam+crest*(1.-smoothstep(1.5,7.8+rain*2.,dep))+.24*shallow*cells*smoothstep(.51,.68,v);
 // Water curls around the actual rocks. A broken outer ring follows each swell.
 vec2 bankUV=(vec2(shore,p.y)+vec2(5.,150.))/vec2(24.,512.);
 float bank=3.*texture2D(rocks,bankUV).r-1.;
 float activeBank=step(0.,bankUV.y)*step(bankUV.y,1.)*step(0.,bankUV.x);
 float wash=bank+.33*(irregular-.5)+.26*(v-.5)-.095*breaker;
 float lip=abs(wash-.46-.23*sin(1.94*clock+p.y*.85+3.*u));
 float rim=1.-smoothstep(.018,.147,lip);
 float swirl=(1.-smoothstep(.015,.39,abs(wash-.08)))*(.74+.63*cells);
 float backwash=wash-.73-.22*sin(1.94*clock+p.y*.85+3.*u-1.42);
 float veil=(1.-smoothstep(.04,.48,abs(backwash)))*smoothstep(.4,.67,irregular);
 float lace=1.-smoothstep(.009,.058,abs(lacing-.44+.11*(u-.5)));
 float spindrift=smoothstep(.57,.84,v)*smoothstep(.31,.83,breaker)*shallow;
 surf+=activeBank*(swirl+rim*(.31+.84*cells)*smoothstep(.27,.57,irregular)+veil*(.12+.67*lace));
 surf+=spindrift*(.31+.33*gust)+lace*shallow*(.16+.2*gust)*smoothstep(.35,.68,chop);
 hue+=vec3(-.018,.081,.034)*shallow*(1.-night)*(1.-.7*overcast);
 hue*=1.-activeBank*.38*(1.-smoothstep(-.25,.84,bank));
 hue+=vec3(.08,.14,.12)*shallow*cells*(1.-night);
 hue+=vec3(.12,.17,.22)*swell*(.18+.31*(u-.5))*(1.-night);
 hue=mix(hue,vec3(.91,.993,1.)*(1.-night*.75-.25*overcast),min(1.,surf));

 // Reflection paths follow the azimuth of the actual light. Break the streaks
 // with moving wave facets and filter the smallest highlights at a distance.
 vec2 viewXZ=dir.xz/max(length(dir.xz),.0001);
 vec2 lightXZ=normalize(mix(solar.xz,lunar.xz,smoothstep(.35,.8,night))+vec2(.0001));
 vec2 across=vec2(dot(p,vec2(lightXZ.y,-lightXZ.x)),dot(p,lightXZ));
 across+=vec2(.34*swell+.82*(u-.5),.17*swell+.53*(v-.5)+.19*sin(p.y*2.+t));
 float px=length(fwidth(p));
 float facet=texture2D(field,(across*vec2(.61,2.4)+vec2(-.37*t,1.3*t)+chop*2.7)/256.,-.86).r;
 float wave=texture2D(field,(across*vec2(.174,.54)+vec2(.19*t,.37*t)+chop*1.4)/256.,-1.).r;
 float grain=texture2D(field,(across*vec2(.076,.29)+vec2(-.18*t,.2*t))/256.,-1.6).r;
 float wet=(1.-overcast*.92)*(1.-haze*.94);
 float sunVisible=daylight*(1.-night);
 float spread=.64+.43*gust;
 vec3 sunTint=mix(vec3(1.,.88,.62),vec3(1.,.59,.195),sunset);
 vec3 horizonHue=mix(mix(vec3(.53,.71,.93),tone(horizon),max(sunset,night)),tone(mist),overcast);
 float edgeLight=exp(-abs(dir.y)*12.);
 hue=mix(hue,horizonHue,smoothstep(178.,1120.,dist)*.82);
 hue=mix(hue,tone(middle),edgeLight*.31);
 hue+=vec3(.11,.073,.035)*daylight*wet*edgeLight;
 float facets=smoothstep(.62,.85,facet+.19*(chop-.45))*(1.-smoothstep(.46,2.3,px));
 float flecks=smoothstep(.62,.89,wave+.3*(grain-.48)+.09*swell);
 float broad=smoothstep(.53,.85,grain+.44*(wave-.5));
 float gold=pathLight(dot(viewXZ,normalize(solar.xz)),spread,facets,flecks,broad,edgeLight);
 float silver=pathLight(dot(viewXZ,normalize(lunar.xz)),spread*.88,facets,flecks,broad,edgeLight);
 hue+=wet*(sunTint*sunVisible*gold+vec3(.61,.79,1.)*night*.76*silver)*smoothstep(.5,8.,dep);
 // Short wavelets catch the light beyond the centre of the solar path.
 float glint=smoothstep(.77,.96,facet+.29*(grain-.5)+.19*(wave-.5));
 float shine=.37+.63*pow(max(0.,dot(viewXZ,lightXZ)),2.);
 hue+=wet*sunVisible*shine*(sunTint*glint*(.48+.85*flecks)+vec3(.74,.87,1.)*(.225*facets+.14*flecks))*(.5+v);
 hue=mix(hue,tone(mist),1.-exp(-dist*dist*pow(density*max(haze,overcast),2.)));
 hue=max(hue,vec3(.012,.029,.064));
 gl_FragColor=vec4(pow(hue,vec3(2.2)),1.);
 #include <colorspace_fragment>
 }`),
  )
}
export function paving() {
  let tile = texture(1536, (g, n) => {
    g.fillStyle = '#92594e'
    g.fillRect(0, 0, n, n)
    const fill = (base, offset = 0) => {
      let l = rand(-9, 9) + offset
      g.fillStyle = 'rgb(' + base.map((k) => k + l).join(',') + ')'
    }
    for (let j = 0; j < 40; j++)
      for (let i = -1; i < 20; i++) {
        let x = ((i + (j % 2) * 0.5) * n) / 20,
          y = (j * n) / 40
        fill([231, 154, 131], rand(-12, 12))
        g.fillRect(x + 1.95, y + 1.95, n / 20 - 3.9, n / 40 - 3.9)
        g.fillStyle = '#ffe2c08e'
        g.fillRect(x + 1, y + 1, n / 20 - 2, 1.9)
        g.fillRect(x + 1, y + 1, 1.4, n / 40 - 2)
      }
    g.translate(n / 2, n / 2)
    g.lineWidth = 3.25
    g.lineJoin = 'round'
    for (let i = 0; i < 15; i++) {
      let r = i * 48.5,
        R = r + 48.5,
        m = Math.max(1, Math.round(((r + 19) * tau) / 73))
      for (let j = 0; j < m; j++) {
        let a = ((j + i * 0.38) * tau) / m,
          b = a + tau / m
        g.beginPath()
        g.arc(0, 0, R, a, b)
        g.arc(0, 0, r, b, a, true)
        g.closePath()
        fill(
          [8, 9, 10, 14].includes(i)
            ? [211, 121, 105]
            : [7, 11].includes(i)
              ? [255, 204, 157]
              : [248, 179, 143],
          rand(-12, 12),
        )
        g.fill()
        g.strokeStyle = '#a36950'
        g.stroke()
        g.beginPath()
        g.arc(0, 0, R - 3.5, a, b)
        g.lineTo((r + 2) * c(b), (r + 2) * s(b))
        g.strokeStyle = '#ffedcaac'
        g.lineWidth = 2.7
        g.stroke()
        g.lineWidth = 3.25
      }
    }
    // Four samples per fleck preserve the seed for the rest of the promenade.
    const image = g.getImageData(0, 0, n, n),
      pixels = image.data
    for (let i = 0; i < 200000; i++) {
      const x = Math.floor(rand(0, n)),
        y = Math.floor(rand(0, n)),
        w = Math.floor(rand(1, 4)),
        h = Math.floor(rand(1, 3))
      for (let j = y; j < Math.min(n, y + h); j++)
        for (let k = x; k < Math.min(n, x + w); k++) {
          const a = 4 * (n * j + k)
          for (let l = 0; l < 3; l++) pixels[a + l] += i % 2 ? 13 : -16
        }
    }
    g.putImageData(image, 0, 0)
  })
  return new T.MeshPhongMaterial({
    map: tile,
    bumpMap: mineral(tile, { seed: 831, joint: 191, grain: 23, chips: 3.3 }),
    bumpScale: 0.019,
    specular: 0x241709,
    shininess: 12,
  })
}
export function coast(scene, b) {
  const tide = tidalZone()
  oceans(scene, tide)
  if (mapped) sideStreets(b, asphalt, walkway)
  strip(
    scene,
    (z) => [cliff(z) - 0.094, 520, level(z) - 0.064],
    meadow(),
    mapped ? -200 : -470,
    mapped ? 2170 : 470,
    0.25,
  )
  strip(
    scene,
    (z) => [
      rail(z) - 0.08,
      garden(z) + 0.08,
      level(z),
      -0.175 + (rail(z) - axis(z) + 3.36) / 5.1,
      (garden(z) - axis(z) + 0.08) / 5.1 + 0.5,
      (z - 1.6) / 5.1,
    ],
    wetStone(paving()),
    mapped ? -185 : -200,
    mapped ? 1251 : 200,
    0.125,
  )
  for (const z of mapped ? [] : [-24, 16, 42]) {
    const x = garden(z),
      d = road(z) - x - 5.67
    b.box('#e4b694', x + d / 2, -0.051 + level(z), z, d, 0.043, 3.54)
  }
  if (!mapped) {
    strip(
      scene,
      (z) => [road(z) - 5.8, road(z) + 5.8, level(z) - 0.04],
      new T.MeshLambertMaterial({ color: 0xe9c5a5 }),
    )
    strip(
      scene,
      (z) => [road(z) - 3.5, road(z) + 3.5, level(z) - 0.025],
      new T.MeshLambertMaterial({ color: 0x635e69 }),
    )
  }
  for (let z = mapped ? -126 : -150; z < (mapped ? 45 : 150); z += 3)
    b.box(
      0xffda92,
      road(z),
      level(z) - 0.018,
      z,
      0.098,
      0.014,
      1.42,
      Math.atan((road(z + 1) - road(z - 1)) * 0.5),
    )
  strata(scene, b, tide)
  for (let i = 0; i < 780; i++) {
    const z = rand(-128, 128),
      r = rand(0.24, 1.14),
      x = shore(z) - rand(1, 8)
    b.rock(pick([0x368989, 0x437d74]), x, site.sea - 0.55, z, r, 0.59 * r, r * 1.24, rand(0, 6))
  }
  for (let i = 0; i < 6400; i++) {
    const z = rand(-90, 90),
      x = rail(z) - rand(0.22, 0.86),
      h = rand(0.12, 0.49)
    b.rock(pick([0xdeaa44, 0xf9d078, 0x92a23d, 0xb1b43a, 0x84922f]), x, level(z) - 0.05, z, 0.038, h, 0.054, [
      rand(-0.65, 0.65),
      rand(0, 6),
      rand(-0.7, 0.7),
    ])
  }
  for (let i = 0; i < 70; i++)
    b.rock(
      0x899aa1,
      rand(mapped ? -138 : -315, 110),
      mapped ? -75 : -12,
      rand(-650, -600),
      rand(30, 140),
      rand(13, mapped ? 26 : 40),
      90,
      0,
      true,
    )
}
