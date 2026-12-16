import { T } from './kit.js'

// A small, periodic density field. Its seed is independent of the scenery generator.
// Filtering the octaves once here saves dozens of texture lookups per sky sample.
export function cloudVolume() {
  const size = 64,
    voxels = new Float32Array(size ** 3)
  let seed = 8941
  for (let n = 4; n <= size; n *= 2) {
    const grid = Float32Array.from({ length: n ** 3 }, () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    })
    const step = n / size,
      gain = 0.49 * (4 / n) ** 0.86
    const lookup = Array.from({ length: size }, (_, i) => {
      const x = i * step,
        k = Math.floor(x),
        u = x - k
      return [k, (k + 1) % n, u * u * (3 - 2 * u)]
    })
    const row = (y, z) => n * (y + n * z)
    let i = 0
    for (const [z, Z, w] of lookup)
      for (const [y, Y, v] of lookup) {
        const a = row(y, z),
          b = row(Y, z),
          c = row(y, Z),
          d = row(Y, Z)
        const slice = (x) =>
          (grid[a + x] * (1 - v) + grid[b + x] * v) * (1 - w) + (grid[c + x] * (1 - v) + grid[d + x] * v) * w
        for (const [x, X, u] of lookup) voxels[i++] += gain * (slice(x) * (1 - u) + slice(X) * u)
      }
  }
  const bytes = Uint8Array.from(voxels, (v) => Math.min(255, Math.round(v * 255)))
  const map = new T.Data3DTexture(bytes, size, size, size)
  map.format = T.RedFormat
  map.wrapS = map.wrapT = map.wrapR = T.RepeatWrapping
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

// Integrate scattered light through a wind-driven layer above the coast.
// Coordinates are in kilometres, with a second, higher veil of ice clouds.
export const atmosphere = `
 uniform highp sampler3D vapor;
 uniform float skyDetail,windTravel;
 float vaporAt(vec3 p){
   return texture(vapor,p*vec3(.263,.66,.263)).r
    +.34*(texture(vapor,p.zxy*vec3(.89,.84,1.22)).r-.51);
 }
 vec3 cumulus(vec3 sky,vec3 d,float glare){
   if(d.y<.014)return sky;
   vec3 drift=vec3(windTravel*.004,0.,clock*.0018);
   vec3 origin=cameraPosition*.001+drift;
   vec3 light=mix(solar,lunar,night);
   float path=1./sqrt(d.y*d.y+.003);
   float count=skyDetail<.5?5.:(skyDetail<1.5?9.:13.);
   float stepLen=.49*path/count;
   float t=(1.03-origin.y)*path;
   float sunward=pow(max(0.,dot(d,light)),6.);
   float rim=glare*.47+sunward*.32;
   float twilight=max(sunset*(1.-night),golden*.41);
   vec3 top=mix(tone(cloudTone),vec3(1.,.91,.73),twilight*.46);
   vec3 bottom=mix(tone(middle)*vec3(.79,.74,.91),vec3(.64,.39,.53),twilight*.72);
   vec3 silver=mix(vec3(1.,.85,.61),vec3(.31,.43,.78),night);
   vec3 shade=mix(vec3(.48,.57,.67),vec3(.094,.13,.24),night);
   float trans=1.;
   vec3 scatter=vec3(0.);
   for(int i=0;i<13;i++){
     if(float(i)>=count||trans<.025)break;
     float f=(float(i)+.5)/count;
     vec3 p=origin+d*(t+stepLen*(float(i)+.5));
     float profile=pow(abs(f*2.-1.),2.);
     float cloud=vaporAt(p);
     float density=max(0.,cloud-.598+.164*overcast-.149*profile);
     if(density<.001)continue;
     float lit=clamp(.53+4.4*(cloud-texture(vapor,(p+light*.23)*vec3(.263,.66,.263)).r)+.32*f,0.,1.);
     float weight=1.-exp(-density*min(.31,stepLen)*22.);
     vec3 tint=mix(bottom,top,lit*.74+f*.23);
     float edge=1.-smoothstep(.008,.127,density);
     tint+=silver*(.14+rim)*lit*edge;
     tint=mix(tint,vec3(1.,.51,.35)+vec3(.31,.41,.38)*lit,twilight*(.19+.38*sunward));
     tint+=vec3(.35,.15,.035)*golden*edge*lit;
     tint=mix(tint,shade*(.77+.47*lit+.25*f),overcast*.87);
     scatter+=trans*weight*tint;
     trans*=1.-weight;
   }
   return mix(sky,scatter+sky*trans,smoothstep(.023,.16,d.y)*.96);
 }
 void main(){
   vec3 d=normalize(P);
   float height=max(0.,d.y);
   float sep=length(d-solar),ml=length(d-lunar);
   float up=smoothstep(-.012,.29,height);
   float gold=sunset*(1.-night);
   float facing=max(0.,dot(d,solar));
   vec3 sky=mix(tone(horizon),tone(middle),up);
   sky=mix(sky,tone(zenith),smoothstep(.18,.88,height));
   float nearHorizon=exp(-height*6.);
   float toward=pow(facing,4.);
   float clear=(1.-overcast*.92)*(1.-haze*.94);
   // Blue in the upper sky, rose opposite the sun, apricot at grazing angles.
   vec3 afterglow=mix(vec3(.64,.39,.61),vec3(.82,.59,.78),morning);
   sky=mix(sky,afterglow,gold*(1.-toward)*.68*nearHorizon);
   sky=mix(sky,vec3(.40,.60,.97),golden*(1.-gold)*.19*smoothstep(.15,.55,height));
   vec3 solarHue=mix(vec3(1.,.86,.68),vec3(1.,.51,.18),gold);
   solarHue=mix(solarHue,vec3(1.,.61,.42),.55*morning);
   float halo=exp(-sep*9.);
   float sun=daylight*clear;
   sky+=sun*(solarHue*(.24*halo+.39*exp(-sep*36.))+
     vec3(.20,.096,.014)*toward*exp(-height*1.6));
   sky+=golden*vec3(.23,.096,.021)*pow(facing,2.)*nearHorizon;
   sky+=golden*(1.-gold)*pow(facing,2.4)*vec3(.39,.155,.037)*exp(-height*3.1);
   float width=max(.00065,fwidth(sep)*.72);
   float disk=1.-smoothstep(.0185-width,.0185+width,sep);
   vec2 starUV=d.xz/(1.+abs(d.y))*194.;
   float seed=textureLod(field,(floor(starUV)+.5)/256.,0.).r;
   vec2 offset=fract(vec2(seed*36.7,seed*88.9))*.64+.18;
   float star=smoothstep(.957,1.,seed)*(1.-smoothstep(.016,.16,length(fract(starUV)-offset)));
   sky+=night*star*(.68+.21*sin(seed*435.+clock*1.6))*smoothstep(.025,.25,d.y);
   float moon=night*(1.-overcast*.89);
   sky+=moon*vec3(.60,.76,1.)*(.44*exp(-ml*13.)+.23*exp(-ml*4.));
   float border=max(.0006,fwidth(ml)*.7);
   float lunarDisc=(1.-smoothstep(.024-border,.024+border,ml));
   float maria=fractal((d-lunar).xy*246.);
   sky=mix(sky,vec3(.91,.935,1.)*(.86+.25*maria),moon*lunarDisc);
   vec2 q=d.xz/max(.055,d.y+.034);
   float wisps=fractal(q*vec2(1.7,4.3)+vec2(.014*clock,.33*fractal(q*2.7)));
   float veil=smoothstep(.56,.82,wisps)*smoothstep(.01,.17,d.y);
   sky=mix(sky,tone(cloudTone)+sun*halo*solarHue*.24,veil*.36);
   sky=cumulus(sky,d,halo*sun);
   // A second bank of low clouds is foreshortened towards the horizon.
   // Sample at angular coordinates so a camera turn never drags the cloud line.
   if(height<.39 && night<.99){
     vec3 band=vec3(d.xz*1.35+windTravel*vec2(.00039,.00016),height*3.8);
     float nimbus=texture(vapor,band).r+.32*(texture(vapor,band*4.3).r-.49);
     float strength=smoothstep(.50,.678,nimbus)*smoothstep(.004,.045,height)*(1.-smoothstep(.11,.38,height));
     float lining=exp(-abs(nimbus-.547)*32.);
     vec3 light=mix(tone(cloudTone),vec3(1.,.70,.57),gold);
     vec3 base=mix(tone(middle)*vec3(.83,.78,.85),light,1.-smoothstep(.48,.68,nimbus));
     base+=solarHue*(lining*.41+.43*toward)*golden;
     sky=mix(sky,base,strength*(.25+.26*golden)*clear*(1.-night));
   }
   sky=mix(sky,vec3(1.42,1.26,.94),disk*sun);
   sky+=solarHue*golden*(.119*exp(-sep*6.)+.22*exp(-sep*24.));

   sky=mix(sky,tone(mist)*(.77+.25*wisps),overcast*.58);
   sky=mix(sky,tone(mist),min(.96,haze*(1.-.52*smoothstep(0.,.74,d.y))+overcast*.26*(1.-smoothstep(.01,.22,d.y))));
   gl_FragColor=vec4(pow(max(sky,vec3(0.)),vec3(2.2)),1.);
   #include <colorspace_fragment>
 }`
