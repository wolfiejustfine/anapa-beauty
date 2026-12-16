import { T, V } from './kit.js'
import { air } from './climate.js'

// Resolve only one colour attachment and one depth buffer. Keep the lightweight
// path on byte colour and cap its pixel count on large touch screens.
export function displayProfile(quality, w, h, floating, samples) {
  const scale = quality === 0 ? Math.min(1, Math.sqrt(1120000 / (w * h))) : 1
  const hdr = quality > 0 && floating && samples >= 2 && w * h <= 4100000
  return {
    w: Math.max(1, Math.round(w * scale)),
    h: Math.max(1, Math.round(h * scale)),
    hdr,
    samples: quality === 2 ? 4 : 2,
    shade: [7, 13, 19][quality],
    glow: [3, 7, 10][quality],
    rays: [0, 6, 9][quality],
  }
}
export function finish(renderer, scene, camera) {
  let rt
  const quad = new T.Scene(),
    eye = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const uniforms = {
    beauty: { value: null },
    depth: { value: null },
    planes: { value: new T.Vector2(camera.near, camera.far) },
    inv: { value: new T.Vector2() },
    lens: { value: new T.Vector2() },
    shift: { value: new T.Vector2() },
    macro: { value: 1 },
    density: air.density,
    night: air.night,
    overcast: air.overcast,
    golden: air.golden,
    morning: air.morning,
    sunView: { value: V() },
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
 uniform sampler2D beauty,depth;
 uniform vec2 inv,planes,lens,shift;
 uniform vec3 sunView;
 uniform float macro,density,night,overcast,golden,morning;
 varying vec2 v;
 const mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
 float zAt(vec2 tc){
   float d=textureLod(depth,tc,0.).x;
   return planes.x*planes.y/(planes.y-d*(planes.y-planes.x));
 }
 vec3 pos(vec2 tc){return vec3((tc*2.-1.+shift)*lens,-1.)*zAt(tc);}
 vec3 delta(vec2 st,vec3 p){
   vec3 l=p-pos(v-st),r=pos(v+st)-p;return abs(l.z)<abs(r.z)?l:r;
 }
 float contact(vec3 p){
   if(p.z < -170.)return 1.;
   vec3 n=cross(delta(vec2(inv.x,0.),p),delta(vec2(0.,inv.y),p));
   vec3 norm=n*inversesqrt(max(1.e-19,dot(n,n)));
   float occl=0.,size=clamp(-p.z*.014,.22,1.52);
   vec2 dir=vec2(.79,.613);
   float rad=clamp(size/(-p.z*2.*lens.y),.004,.068);
   for(int i=0;i<SHADE;i++){
     float f=(float(i)+1.)/float(SHADE);
     vec2 offset=dir*vec2(lens.y/lens.x,1.)*rad*(.045+f*f);
     vec3 d=pos(v+offset)-p;
     float len=length(d);
     occl+=max(0.,dot(norm,d)/(len+.0001)-.116)*max(0.,1.-len/size);
     dir=turn*dir;
   }
   float shade=occl*5.36/float(SHADE);
   // Track a short segment towards the actual sun. Reject depth discontinuities
   // so a nearby rail cannot darken the entire wall behind it.
   #if RAYS > 0
   float weight=smoothstep(.04,.44,dot(norm,sunView))*(1.-night)*(1.-overcast);
   if(weight>.04){
     float block=0.;
     for(int i=0;i<RAYS;i++){
       float t=(float(i)+1.)/float(RAYS);
       vec3 q=p+sunView*size*(.025+t*t*.85);
       if(q.z>=-.05)break;
       vec2 uv=.5*(q.xy/(-q.z*lens)+1.-shift);
       if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))break;
       float separation=(-q.z-zAt(uv))/size;
       float hit=smoothstep(.039,.10,separation)*(1.-smoothstep(.17,.48,separation));
       block=max(block,hit*(1.-.68*t));
     }
     shade+=weight*block*.36;
   }
   #endif
   return 1.-min(.59,shade)*exp(-pow(-p.z*density,2.))*(1.-smoothstep(122.,170.,-p.z));
 }
 vec3 film(vec3 rgb){
   // Gentle toe and a continuous shoulder. No gamma conversion before the
   // final sRGB transform, including the reduced mobile shader.
   float lum=dot(rgb,vec3(.244,.667,.089));
   float day=(1.-night)*(1.-overcast);
   float low=1.-smoothstep(.02,.38,lum);
   float warm=day*(.39+.61*golden);
   rgb=mix(vec3(lum),rgb,1.04+.067*day);
   rgb*=vec3(1.054,1.012,1.)+warm*vec3(.145,.044,.014);
   rgb*=1.+day*.143*(smoothstep(.09,.49,lum)-.52);
   rgb+=low*vec3(.0035,.0048,.011)*(1.-.57*night);
   rgb+=low*warm*vec3(.014,.007,.023);
   rgb+=morning*low*vec3(.013,.005,.012);
   rgb+=day*max(vec3(0.),rgb*(1.-rgb))*vec3(.28,.166,.14);
   #ifdef HDR_SCENE
     vec3 bright=max(rgb-.64,vec3(0.));
     rgb=min(rgb,vec3(.64))+.39*(1.-exp(-bright/.39));
   #endif
   return max(rgb,vec3(0.));
 }
 void main(){
   vec3 p=pos(v);
   vec3 rgb=textureLod(beauty,v,0.).rgb;
   #if RAYS > 0
   float zone=max(smoothstep(.823,1.085,v.y),smoothstep(.83,1.12,abs(v.x-.5)*2.)*.27);
   float fac=macro*zone*smoothstep(69.,101.,-p.z);
   if(fac>.015){
     vec2 dir=vec2(1.,0.);
     for(int i=0;i<10;i++){
       dir=turn*dir;
       rgb+=textureLod(beauty,v+inv*dir*fac*sqrt(float(i)+1.)*1.89,0.).rgb;
     }
     rgb/=11.;
   }
   #endif
   float shade=contact(p);
   rgb*=mix(vec3(shade),vec3(1.),vec3(0.,.04,.16));
   float sun=(1.-night)*(1.-overcast);
   vec3 warmth=vec3(0.);
   vec2 ray=vec2(1.,0.);
   for(int i=0;i<GLOW;i++){
     ray=turn*ray;
     vec3 light=textureLod(beauty,v+inv*ray*(1.55+float(i)*8./float(GLOW)),0.).rgb;
     warmth+=min(light,vec3(1.65))*smoothstep(.53,1.16,dot(light,vec3(.41,.5,.09)));
   }
   rgb+=warmth/float(GLOW)*(sun*vec3(.171,.094,.045)+night*vec3(.25,.182,.098));
   // Short radial integration through breaks in the skyline. Occluded rays
   // lose strength, and an off-screen sun never samples the edge pixels.
   #if RAYS > 0
   if(golden>.03 && sunView.z<-.38){
     vec2 src=.5*(sunView.xy/(-sunView.z*lens)+1.-shift);
     vec2 diff=src-v;
     float sep=length(diff*lens);
     float openSky=0.;
     for(int i=0;i<RAYS;i++){
       vec2 uv=v+diff*((float(i)+.5)/float(RAYS))*.64;
       if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))break;
       openSky+=smoothstep(230.,640.,zAt(uv));
     }
     float scatter=golden*exp(-sep*6.)*openSky/float(RAYS);
     rgb+=scatter*mix(vec3(.24,.086,.013),vec3(.22,.071,.047),morning);
   }
   #endif
   rgb=film(rgb);
   rgb*=1.-.24*dot(v-.5,v-.5);
   gl_FragColor=vec4(rgb,1.);
   #include <colorspace_fragment>
 }`,
  })
  quad.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat))
  return {
    resize(q) {
      rt?.dispose()
      const gl = renderer.getContext()
      const floating = !!gl.getExtension('EXT_color_buffer_float')
      const samples = floating
        ? gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES)[0] || 0
        : 0
      const {
        w,
        h,
        hdr,
        samples: count,
        shade,
        glow,
        rays,
      } = displayProfile(q, renderer.domElement.width, renderer.domElement.height, floating, samples)
      mat.defines = { SHADE: shade, GLOW: glow, RAYS: rays, ...(hdr ? { HDR_SCENE: 1 } : {}) }
      mat.needsUpdate = true
      rt = new T.WebGLRenderTarget(w, h, {
        type: hdr ? T.HalfFloatType : T.UnsignedByteType,
        samples: hdr ? Math.min(samples, count) : count,
        depthTexture: new T.DepthTexture(w, h),
      })
      uniforms.inv.value.set(1 / w, 1 / h)
      uniforms.beauty.value = rt.texture
      uniforms.depth.value = rt.depthTexture
    },
    draw() {
      renderer.setRenderTarget(rt)
      renderer.render(scene, camera)
      const proj = camera.projectionMatrix.elements
      uniforms.lens.value.set(1 / proj[0], 1 / proj[5])
      uniforms.planes.value.set(camera.near, camera.far)
      uniforms.shift.value.set(proj[8], proj[9])
      uniforms.sunView.value.copy(air.solar.value).transformDirection(camera.matrixWorldInverse)
      uniforms.macro.value = T.MathUtils.smoothstep(camera.position.y, 6, 26)
      renderer.setRenderTarget(null)
      renderer.render(quad, eye)
    },
  }
}
