import { headlands } from './headland.js'
import { cellTexture, seabed, waterVertex } from './sea.js'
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
import { northSea as northShore } from './resort-path.js'
function surfMap() {
  const map = texture(mapped ? 2048 : 1, (g, n) => {
    g.fillStyle = 'white'
    g.fillRect(0, 0, n, n)
    if (!mapped) return
    g.scale(n / 4460, n / 4690)
    g.translate(112, 4100)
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
uniform float clock, night, overcast, haze, rain, sunset, gust, density, daylight, golden, morning;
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
      1250, 440, 240, 135, 90, 68, 54, 46, 40, 36, 32, 29, 26, 23, 21, 19, 17, 15, 13, 12, 11, 10, 9, 8, 7.25,
      6.5, 5.75, 5, 4.25, 3.5, 2.75, 2, 1.25, 0.5, 0, -0.75, -1.5, -2, -3, -5, -9, -18, -32, -48,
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
    end = mapped ? 6110 : 1400
  for (let z = mapped ? -4080 : -1400; z <= end; z += Math.abs(z) < (mapped ? 382 : 200) ? 0.62 : 4) {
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
  water.vertexShader = waterVertex
  // Composite the swash over opaque submerged geometry, before wakes, spray
  // and rain. Depth writes keep objects behind the water from leaking through.
  water.transparent = true
  water.side = T.FrontSide
  const mesh = surface(scene, pos, idx, water, uv)
  mesh.receiveShadow = false
  mesh.renderOrder = -2
  mesh.name = 'Black Sea'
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
  const cells = cellTexture()
  const bedMaterial = seabed(scene, field, cells)
  const shader = (frag, sky = false) =>
    new T.ShaderMaterial({
      uniforms: {
        vapor: { value: sky ? cloudVolume() : null },
        surfField: { value: sky ? null : surfMap() },
        rocks: { value: sky ? null : tide.texture },
        bubbles: { value: sky ? null : cells },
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
 varying vec2 inclination;
 uniform sampler2D bubbles;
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
 float depth=${mapped ? 'mix(shore,60.*texture2D(surfField,(p+vec2(112.,4100.))/vec2(4460.,4690.)).r,smoothstep(199.,204.,-p.y))' : 'shore'};
 // The sloping dry sand reaches the water about six metres out from
 // the coastline polyline. Keep the wash at its foot as the swells pass.
 float beach=smoothstep(1760.,1785.,p.x)*(1.-smoothstep(2250.,2285.,p.x))*smoothstep(325.,350.,-p.y);
 depth-=beach*(6.22+.42*sin(clock*1.82+p.x*.15)+.43*swell);
 float dep=depth+(irregular-.53)*4.+.39*swell+v-.64;
 float reef=fractal(p*.97+v*.54);
 vec3 hue=mix(vec3(.015,.315,.359),vec3(.033,.673,.615),smoothstep(.30,.73,reef));
 hue=mix(hue,vec3(.015,.348,.544),smoothstep(4.,22.,dep));
 hue=mix(hue,vec3(.022,.215,.421),smoothstep(15.,60.,dep));
 float ripple=u*.54+v*.46+rain*(squall-.44)*.67;
 hue=mix(hue,tone(deep)*(.96+.29*(1.-smoothstep(1.,15.,dep))),clamp(night+.68*overcast+.49*sunset,0.,1.));
 hue+=vec3(.105,.23,.26)*(ripple-.52)*1.04;
 hue+=.064*smoothstep(.62,.85,v)*(1.-night*.8);
 float shallow=1.-smoothstep(2.,15.,dep);
 // Advect cellular foam along a steepening crest. The same crest phase
 // displaces the mesh. The delayed, fainter front leaves a trailing film.
 float breaker=depth*.91+clock*2.08+.57*sin(p.y*.47)+.86*sin(p.y*.19);
 float pulse=sin(breaker);
 vec2 flow=p*vec2(.263,.227)+vec2(.042,-.011)*clock;
 flow+=.235*vec2(u-.51,irregular-.53)+.086*vec2(swell,pulse);
 float bubble=texture2D(bubbles,flow).r;
 float lace=1.-smoothstep(.012,.147,bubble+.08*(v-.5));
 float edge=1.-smoothstep(.08,1.91,abs(dep-.99-.36*pulse));
 float shelf=1.-smoothstep(2.,11.+rain*2.,dep);
 float scallop=breaker+1.7*(irregular-.5)+.78*(v-.5);
 float crest=smoothstep(.58,.98,sin(scallop));
 float spill=smoothstep(.11,.96,sin(scallop-1.08));
 float foam=(.51+.39*lace+.38*smoothstep(.33,.63,v))*edge;
 float surf=foam+beach*.35*edge+shelf*mix(.37,1.,smoothstep(.32,.59,chop))*
     (crest*(.45+.76*lace)+spill*(.091+.66*lace)*smoothstep(.26,.64,v));
 // The distance field measures metres from each exposed boulder.
 vec2 bankUV=(vec2(shore,p.y)+vec2(5.,150.))/vec2(24.,512.);
 float bank=3.*texture2D(rocks,bankUV).r-1.;
 float activeBank=step(0.,bankUV.y)*step(bankUV.y,1.)*step(0.,bankUV.x)*step(bankUV.x,1.);
 float wash=bank+.32*(irregular-.5)+.21*(v-.5)-.12*pulse;
 float lobe=2.08*clock+p.y*.63+2.9*u;
 float lip=abs(wash-.49-.26*sin(lobe));
 float rim=1.-smoothstep(.024,.17,lip);
 float collar=1.-smoothstep(.02,.41,abs(wash-.065));
 float wake=1.-smoothstep(.02,.47,abs(wash-.86-.29*sin(lobe-1.38)));
 surf+=activeBank*(collar*(.72+.57*lace)+rim*(.46+.83*lace+.33*v)
                +wake*(.18+.93*lace)*smoothstep(.17,.53,irregular));
 surf+=lace*shallow*(.22+.19*gust)*smoothstep(.35,.68,chop);
 surf+=smoothstep(.6,.81,v)*smoothstep(.37,.86,pulse)*shallow*(.18+.14*gust);

 // Short, wind-driven whitecaps on the seaward face of isolated swells.
 float curling=1.-smoothstep(.04,.31,abs(cos(scallop)));
 float broken=smoothstep(.43,.64,chop+.16*(u-.5));
 surf+=curling*max(0.,sin(scallop))*broken*(1.-smoothstep(4.,14.,dep))*(.45+.42*v);
 float cap=smoothstep(.58,.88,swell)*smoothstep(.54,.77,v+.19*(u-.5));
 surf+=cap*(.22+.27*gust)*(1.-smoothstep(.13,.74,length(fwidth(p))));
 surf+=activeBank*lace*(1.-smoothstep(.52,1.48,wash))*.31;
 surf+=beach*max(0.,sin(scallop))*curling*(1.-smoothstep(1.,8.,dep))*.41;
 // Wind ripples over the longer moving mesh normals. Small slopes average
 // out at distance. A grazing view sees the sky instead of the seabed.
 vec2 slopes=inclination+vec2(u-.5,v-.5)*(.53+.18*gust);
 slopes+=vec2(.054*swell,.064*sin(a.y+a.x*.55+chop*5.))*(1.-smoothstep(.23,1.7,length(fwidth(p))));
 vec3 normal=normalize(vec3(-slopes.x,1.,-slopes.y));
 float incidence=clamp(dot(-dir,normal),0.,1.);
 float fresnel=.022+.978*pow(1.-incidence,5.);
 vec3 reflected=reflect(dir,normal);
 float skyY=clamp(reflected.y,0.,1.);
 vec3 sky=mix(tone(horizon)*mix(vec3(.48,.75,.98),vec3(1.),sunset),tone(middle),smoothstep(.0,.39,skyY));
 sky=mix(sky,tone(zenith),smoothstep(.26,.98,skyY));
 float lightFace=dot(normal,solar)-solar.y;
 hue+=vec3(.11,.24,.31)*lightFace*(1.-overcast*.74)*daylight;
 hue+=vec3(.008,.123,.064)*shallow*daylight*(1.-.7*overcast);
 hue*=1.-activeBank*.38*(1.-smoothstep(-.25,.84,bank));
 hue=mix(hue,sky,(.065+.265*fresnel)*(1.-.55*shallow));
 float white=clamp(surf,0.,1.);
 vec3 froth=mix(vec3(.94,.993,1.),vec3(.27,.355,.466),night);
 hue=mix(hue,froth*(1.-.21*overcast),white);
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
 vec3 sunTint=mix(vec3(1.,.88,.62),vec3(1.,.54,.20),max(golden*.75,sunset));
 sunTint=mix(sunTint,vec3(1.,.64,.42),morning*.65);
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
 float towardSun=max(dot(viewXZ,normalize(solar.xz)),0.);
 float skirt=pow(towardSun,9.)*golden*smoothstep(12.,83.,dist);
 hue+=sunTint*skirt*(.05+1.09*flecks+1.14*facets+.15*broad);
 hue=mix(hue,vec3(.29,.34,.61),.14*sunset*edgeLight*(1.-towardSun));
 hue+=wet*(sunTint*sunVisible*gold+vec3(.61,.79,1.)*night*.76*silver)*smoothstep(.5,8.,dep);
 // Short wavelets catch the light beyond the centre of the solar path.
 float alignment=clamp(dot(reflected,solar),0.,1.);
 float glint=pow(alignment,137.)*(1.-smoothstep(.34,2.,px));
 glint+=.29*smoothstep(.82,.99,facet+.24*(grain-.5)+.18*(wave-.5));
 float shine=.37+.63*pow(max(0.,dot(viewXZ,lightXZ)),2.);
 hue+=wet*sunVisible*shine*(sunTint*glint*(1.09+1.84*flecks)+vec3(.74,.87,1.)*(.134*facets+.095*flecks))*(.5+v);
 hue=mix(hue,tone(mist),1.-exp(-dist*dist*pow(density*max(haze,overcast),2.)));
 hue=max(hue,vec3(.012,.029,.064));
  // Allow light from the actual stones and bed through where the viewing
 // angle is steep. Limit penetration to the modelled shelf in both layouts.
 float shoreRange=${mapped ? 'smoothstep(-170.,-148.,p.y)*(1.-smoothstep(2090.,2140.,p.y))' : '1.-smoothstep(358.,389.,abs(p.y))'};
 shoreRange=max(shoreRange,beach);
 float slopeDepth=max(0.,depth+.95*(irregular-.5)+.33*pulse);
 float path=(.24+.168*slopeDepth)/max(.29,-dir.y);
 float clear=shoreRange*smoothstep(-1.35,.8,depth)*(1.-smoothstep(11.,20.,depth));
 clear*=smoothstep(.08,.39,-dir.y)*exp(-.385*path)*(1.-fresnel);
 clear*=1.04*(1.-white)*(1.-.39*rain)*(1.-.62*night);
 gl_FragColor=vec4(pow(hue,vec3(2.2)),1.-clamp(clear,0.,.77));
 #include <colorspace_fragment>
 }`),
  )
  return bedMaterial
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
        fill([234, 158, 133], rand(-16, 16))
        g.beginPath()
        g.roundRect(x + 1.7, y + 1.7, n / 20 - 3.4, n / 40 - 3.4, 4.3)
        g.fill()
        g.fillStyle = '#ffe2c08e'
        g.fillRect(x + 1, y + 1, n / 20 - 2, 1.9)
        g.fillRect(x + 1, y + 1, 1.4, n / 40 - 2)
      }
    g.translate(n / 2, n / 2)
    g.lineWidth = 3.85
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
            ? [202, 110, 93]
            : [7, 11].includes(i)
              ? [255, 212, 167]
              : [245, 180, 145],
          rand(-12, 12),
        )
        g.fill()
        g.strokeStyle = '#965e49'
        g.stroke()
        g.beginPath()
        g.arc(0, 0, R - 3.5, a, b)
        g.lineTo((r + 2) * c(b), (r + 2) * s(b))
        g.strokeStyle = '#ffefd4c9'
        g.lineWidth = 2.7
        g.stroke()
        g.lineWidth = 3.85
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
    bumpMap: mineral(tile, { seed: 831, joint: 181, grain: 32, chips: 4.7 }),
    bumpScale: 0.026,
    specular: 0x241709,
    shininess: 12,
  })
}
export function coast(scene, b) {
  const tide = tidalZone()
  const underwater = oceans(scene, tide)
  if (mapped) sideStreets(b, asphalt, walkway)
  strip(
    scene,
    (z) => [cliff(z) - 0.094, 520, level(z) - 0.064],
    meadow(),
    mapped ? -200 : -470,
    mapped ? 2170 : 470,
    0.25,
  )
  const stone = wetStone(paving())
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
    stone,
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
    b.rock(
      pick([0x315e57, 0x6da387]),
      x,
      site.sea - 1.12,
      z,
      r,
      0.57 * r,
      r * 1.24,
      rand(0, 6),
      true,
      underwater,
    )
  }
  // Clusters on the outer edge of the shallow shelf. Avoid consuming the
  // city random stream, which would move unrelated foliage and pedestrians.
  for (let i = 0; i < 320; i++) {
    const z = 238 * s(i * 4.181) + 83,
      d = 7.8 + 5.25 * s(i * 2.166),
      r = 0.62 + 0.52 * c(i * 2.618)
    const x = shore(z) - d
    for (let k = 0; k < 5; k++) {
      const u = x + r * s(k * 2.4 + i) * 1.23,
        v = z + r * c(k * 2.4 + i) * 1.96
      const a = 0.43 + r * (k === 0 ? 1.13 : 0.49 + 0.31 * s(k * 4.21))
      b.rock(
        [0x385d54, 0x609078, 0x344c44, 0x38625c][(i + k) % 4],
        u,
        site.sea - 0.87 - 0.096 * d - 0.28 * k,
        v,
        a,
        a * 0.61,
        a * 1.14,
        [0.27 * s(k), k + i, 0.3 * c(i * 2)],
        true,
        underwater,
      )
    }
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
  const landscape = Array.from({ length: 70 }, () => [
    rand(mapped ? -138 : -315, 110),
    rand(-650, -600),
    rand(30, 140),
    rand(13, mapped ? 26 : 40),
  ])
  if (mapped) {
    for (const [x, z, r, h] of landscape) b.rock(0x899aa1, x, -75, z, r, h, 90, 0, true)
  } else headlands(scene, landscape)
  return stone
}
