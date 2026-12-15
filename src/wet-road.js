import { T } from './kit.js'
import { air } from './climate.js'

// Each moving car supplies its centre and a vector from it to its front lamps.
// The street material uses the same source positions for both driving cameras.
// Shared with street.js so construction order cannot affect the shader.
export const lamps = Array.from({ length: 4 }, (_, i) => {
  const offset = 0.78 * (5 + i * 20)
  return new T.Vector3(75.5 + offset * 0.02685 - 1.11, 3.42, -24.25 + offset)
})

// Filter the road grain with distance so light streaks do not shimmer on motion.
const noise = new Uint8Array(128 * 128)
let seed = 412
for (let i = 0; i < noise.length; i++) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  noise[i] = seed >>> 24
}
const roughness = new T.DataTexture(noise, 128, 128, T.RedFormat)
roughness.wrapS = roughness.wrapT = T.RepeatWrapping
roughness.generateMipmaps = true
roughness.minFilter = T.LinearMipmapLinearFilter
roughness.magFilter = T.LinearFilter
roughness.needsUpdate = true

const cars = []
export function roadLights(body, player) {
  const lights = new T.Vector4()
  const half = player ? 2.15 : 1.912
  cars.push(lights)
  return () => {
    const yaw = body.rotation.y
    lights.set(body.position.x, body.position.z, half * Math.sin(yaw), half * Math.cos(yaw))
  }
}

export function wetRoad(shader) {
  shader.uniforms.trafficLights = { value: cars }
  shader.uniforms.kerbLights = { value: lamps }
  shader.uniforms.roadGrain = { value: roughness }
  shader.uniforms.dusk = air.lamps
  shader.uniforms.skyTint = air.mist
  shader.vertexShader = 'varying vec3 roadPoint;\n' + shader.vertexShader
  shader.fragmentShader =
    `
    varying vec3 roadPoint;
    uniform vec4 trafficLights[${cars.length}];
    uniform vec3 kerbLights[${lamps.length}];
    uniform sampler2D roadGrain;
    uniform float dusk;
    uniform vec3 skyTint;
    // Reflected lamps form broken vertical streaks on irregular asphalt.
    vec3 streaks(vec2 point,vec3 look,float ripple){
      vec3 colour=vec3(0.);
      for(int i=0;i<${lamps.length};i++){
        vec3 lamp=kerbLights[i]-vec3(point.x,0.,point.y);
        float squared=dot(lamp,lamp);
        vec3 bounced=normalize(vec3(-look.x+.024*ripple,look.y+.045*ripple,-look.z));
        float spec=max(0.,dot(normalize(lamp),bounced));
        colour+=vec3(1.,.61,.21)*(.035+pow(spec,160.)*.62+pow(spec,26.)*.12)/(1.+.014*squared);
      }
      for(int i=0;i<${cars.length};i++){
        vec4 car=trafficLights[i];
        vec2 delta=point-car.xy;
        if(dot(delta,delta)>196.)continue;
        float halfLength=length(car.zw);
        vec2 axis=car.zw/halfLength;
        float along=dot(delta,axis);
        if(abs(along)<halfLength)continue;
        float front=step(0.,along);
        vec2 perp=vec2(axis.y,-axis.x);
        vec2 row=delta-sign(along)*car.zw;
        vec3 hue=mix(vec3(.94,.025,.008),vec3(1.,.72,.35),front);
        float beam=0.;
        for(int j=0;j<2;j++){
          vec2 offset=row+(float(j)*2.-1.)*.57*perp;
          float d=length(offset);
          vec3 ray=normalize(vec3(offset.x,.65,offset.y));
          vec2 miss=ray.xz-look.xz;
          float dy=ray.y-look.y;
          float side=dot(miss,vec2(look.z,-look.x))+.024*ripple;
          float spec=side*side*146.+dy*dy*9.+dot(miss,miss)*3.;
          beam+=.88/(1.+spec*spec)/(1.+.042*d*d);
          beam+=.24*exp(-dot(offset,offset)*2.6);
        }
        colour+=hue*beam*smoothstep(.0,.56,abs(along)-halfLength)*(1.-smoothstep(8.,14.,length(delta)));
      }
      return colour;
    }
  ` +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    if(rain>.003){
      vec3 look=normalize(cameraPosition-roadPoint);
      vec2 p=roadPoint.xz;
      float grit=texture2D(roadGrain,p*.32).r;
      float scatter=texture2D(roadGrain,p*vec2(.078,.132)).r;
      float ripple=(grit-.5)*1.47+(scatter-.5)*.81;
      float pool=(texture2D(roadGrain,p*.009).r-.5)*3.+.54*ripple;
      float wet=rain*(.36+.64*smoothstep(-.4,.95,pool));
      float grazing=pow(1.-clamp(abs(look.y),0.,1.),3.);
      outgoingLight+=skyTint*wet*(.102+.047*ripple)*grazing;
      if(dusk>.003)outgoingLight+=streaks(p,look,ripple)*dusk*rain*(.34+.66*wet)*(.76+.55*ripple);
    }
    #include <opaque_fragment>
  `,
    )
}
