import { T, pi, tau, s, c, time } from './kit.js'
import { air } from './climate.js'
import { fountain } from './south-data.js'
import { rand } from './site.js'

// Flush nozzles, arranged on a dark square grate. Each droplet keeps its
// launch velocity throughout its flight, even while the pump is pulsing.
export function dryFountain(scene, b) {
  const [x, z] = fountain
  const pos = [],
    stream = []
  const wet = new T.MeshPhongMaterial({ shininess: 103, specular: 0x9caabd })
  b.local(x, 0.019, z, 0.12, () => {
    b.box('#455865', 0, 0, 0, 7.36, 0.018, 7.36, 0, wet)
    for (let j = -13; j <= 13; j++) {
      b.box('#233441', j * 0.263, 0.011, 0, 0.015, 0.006, 7.33)
      b.box('#233441', 0, 0.011, j * 0.263, 7.33, 0.006, 0.015)
    }
    for (let i = 0; i < 12; i++) {
      const a = i < 8 ? (tau * i) / 8 + pi / 8 : (tau * (i - 8)) / 4 + pi / 4
      const r = i < 8 ? 2.49 : 0.885
      const u = r * c(a),
        v = r * s(a)
      b.cyl('#162831', u, 0.018, v, 0.173, 0.018, 0.173, 20)
      b.hoop('#ced2cb', u, 0.025, v, 0.145, 0.145, 0.012, [pi / 2, 0, 0], 16)
      for (let j = 0; j < 838; j++) {
        const angle = rand(0, tau),
          speed = rand(0.02, 0.245)
        pos.push(u, i < 8 ? 1.69 : 3.24, v)
        stream.push(speed * c(angle), speed * s(angle), rand(), i)
      }
    }
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('jet', new T.Float32BufferAttribute(stream, 4))
  g.boundingSphere = new T.Sphere(new T.Vector3(0, 1.3, 0), 5)
  const m = new T.ShaderMaterial({
    uniforms: { clock: time, night: air.night },
    transparent: true,
    depthWrite: false,
    vertexShader: `
    uniform float clock,night;
    attribute vec4 jet;
    varying vec3 tint;
    varying float alpha;
    void main(){
      float cycle=sqrt(8.*position.y/9.81);
      float age=fract(clock/cycle+jet.z)*cycle;
      float pressure=.81+.18*sin(2.31*(clock-age)+jet.w*1.04);
      float speed=sqrt(19.62*position.y)*pressure;
      float y=(speed-4.905*age)*age;
      vec2 spread=jet.xy*age;
      vec3 p=vec3(position.x+spread.x,y+.056,position.z+spread.y);
      if(y<0.){
        float splash=age-2.*speed/9.81;
        p.y=.054+max(0.,(.92-5.*splash)*splash);
        p.xz+=jet.xy*(1.+splash*4.);
      }
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp((26.+13.*jet.z)/max(.4,-mv.z),1.,15.);
      vec3 led=.46+.53*cos(vec3(.4,2.4,4.1)+jet.w*.5+clock*1.31);
      tint=mix(vec3(.59,.87,1.)+.32*jet.z,led*2.7+.13,night);
      alpha=.48+.37*jet.z;
    }`,
    fragmentShader: `
    varying vec3 tint;
    varying float alpha;
    void main(){
      float r=length(gl_PointCoord-.5);
      if(r>.5)discard;
      gl_FragColor=vec4(tint,alpha*(1.-smoothstep(.2,.5,r)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const jets = new T.Points(g, m)
  jets.position.set(x, 0, z)
  jets.rotation.y = 0.12
  scene.add(jets)
  return (eye) => {
    jets.visible = Math.hypot(eye.x - x, eye.z - z) < 152
  }
}
