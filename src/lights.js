import { panelCount, bayAngle, towerYaw } from './lantern.js'
import { roadLights } from './wet-road.js'
import { T, V, texture, gloss, time, tau } from './kit.js'
import { site, level, rail, sails, towerExtension } from './site.js'
import { air } from './climate.js'
import { parkLights, world } from './district.js'
import { mapped } from './geography.js'
export const quayLights = []
export const beaconPeriod = 16
const posts = [
  ...(mapped ? parkLights : []),
  ...sails,
  ...site.lamps.filter((z) => !mapped || z < 55).map((z) => [rail(z) + 0.18, z]),
  site.lamp,
].map(([x, z]) => V(x, level(z) + 3.42, z))
export const globe = new T.MeshPhongMaterial({
  emissive: 0xffe6c6,
  emissiveIntensity: 0.39,
  shininess: 30,
  specular: 0xffffff,
})
globe.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
    float height=(vec4(normal,0.)*viewMatrix).y;
    float pearl=pow(max(0.,dot(normal,normalize(vec3(-.44,.52,.73)))),82.);
    float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
    outgoingLight*=mix(vec3(.79,.58,.46),vec3(.98,.96,1.),smoothstep(-.97,.59,height));
    outgoingLight+=vec3(.63,.58,.51)*pearl+vec3(.28,.21,.12)*rim;
    #include <opaque_fragment>
  `,
  )
}
export const windows = gloss.clone()
windows.specular.set(0x688597)
windows.shininess = 94
// Wash light anchored to each wall. Project onto its horizontal tangent so
// the spacing remains constant on rotated and irregular building footprints.
export function lightFacade(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.lamps = air.lamps
    shader.vertexShader =
      'varying vec3 wallLight;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      vec3 wp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      vec3 wn=normalize(mat3(modelMatrix*instanceMatrix)*normal);
      wallLight=vec3(dot(wp.xz,vec2(wn.z,-wn.x)),wp.y,1.-abs(wn.y));
      // World-scale stippling, even on buildings with irregular footprints.
      if(wallLight.z>.5){
        vMapUv=wallLight.xy/2.36;
        #ifdef USE_BUMPMAP
        vBumpMapUv=vMapUv;
        #endif
      }`,
      )
    shader.fragmentShader =
      'varying vec3 wallLight;uniform float lamps;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `float h=max(0.,wallLight.y-.35);
       float dx=mod(wallLight.x+3.1,6.2)-3.1;
       float r=dx/(.48+.38*h);
       float wash=exp(-r*r)/(1.+.092*h*h);
       float runoff=.5+.5*sin(wallLight.x*3.1+sin(wallLight.x*8.6));
       outgoingLight*=1.-wallLight.z*(.16+.14*runoff)*exp(-h*1.65);
       outgoingLight+=lamps*wallLight.z*diffuseColor.rgb*
         (vec3(.69,.30,.081)*wash+vec3(.085,.044,.024)*exp(-h*.17));
       #include <opaque_fragment>`,
      )
  }
}
// Hash each window's origin, so a subset of flats is lit even within the same instanced mesh.
windows.onBeforeCompile = (shader) => {
  shader.uniforms.lamps = air.lamps
  shader.vertexShader =
    'varying float room; varying vec2 pane;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
 #include <begin_vertex>
 vec3 id=instanceMatrix[3].xyz;
 pane=uv;
 room=fract(sin(dot(id,vec3(19.43,31.04,5.37)))*7842.8);
 `,
    )
  shader.fragmentShader =
    'varying float room; varying vec2 pane;uniform float lamps;\n' +
    shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `
 #include <emissivemap_fragment>
 float on=smoothstep(.03,.38,lamps-.47*room)*step(.31,room);
 float daylightPane=1.-lamps;
 vec2 edge=min(pane,1.-pane);
 float recess=smoothstep(.005,.086,min(edge.x,.67*edge.y));
 // Fresnel reflection of sky above the darker interior. The projected
 // horizon slides across the glazing as the observer changes elevation.
 vec3 ray=reflect(-normalize(vViewPosition),normal);
 float upDir=(vec4(ray,0.)*viewMatrix).y;
 float grazing=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
 float reflection=smoothstep(-.28,.32,upDir+.46*(pane.y-.5));
 float folds=.5+.5*cos(pane.x*76.+room*4.);
 float curtain=smoothstep(.1,.42,abs(pane.x-.5))*(.32+.34*folds);
 float sky=smoothstep(.22,.96,pane.y+.15*pane.x+.18*(room-.5));
 float streak=1.-smoothstep(.0,.11,abs(pane.y-.33*pane.x-.43-.24*room));
 float drapes=curtain*(.12+.88*step(.33,room))*(.72+.28*pane.y);
 diffuseColor.rgb*=mix(1.,.36+.49*room,daylightPane)*(.45+.55*recess);
 vec3 outside=mix(vec3(.021,.039,.053),vec3(.16,.33,.51),reflection);
 totalEmissiveRadiance+=daylightPane*recess*(
 outside*(.28+.47*sky+.76*grazing+.32*streak)*(.63+.37*room)+vec3(.36,.25,.16)*drapes);

 float interior=(.54+.53*pane.y)*(1.-curtain);
 totalEmissiveRadiance+=on*mix(vec3(1.,.36,.083),vec3(1.,.8,.47),room*room)*(.36+.83*room)*interior;
 `,
    )
}
// Diffuse pools from all fixtures. The reflection follows the eye on rain-darkened paving.
export function wetStone(material) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      posts: { value: posts },
      lamps: air.lamps,
      rain: air.rain,
      elapsed: time,
    })
    shader.vertexShader =
      'varying vec3 pavingPos;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
#ifdef USE_INSTANCING
pavingPos=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
#else
pavingPos=position;
#endif
`,
      )
    shader.fragmentShader =
      `varying vec3 pavingPos;uniform vec3 posts[${posts.length}];uniform float lamps,rain,elapsed;\n` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 vec3 p=pavingPos;
 vec3 look=normalize(cameraPosition-p);
 float streak=sin(p.z*100.+sin(p.x*24.))+cos(p.z*27.+p.x*4.);
 float pools=0.,reflections=0.;
 if(lamps>.001){
 for(int j=0;j<${posts.length};j++){
   vec3 l=posts[j]-p;
   float r=dot(l.xz,l.xz);
   pools+=1./(1.+r*.173+r*r*.0036);
   if(rain>.001){
    vec3 bounced=normalize(vec3(-look.x,look.y,-look.z)+vec3(streak*.038,streak*.046,0.));
    float spot=max(0.,dot(normalize(l),bounced));
    float weight=1./(1.+r*.007);
    reflections+=weight*(pow(spot,590.)*.79+pow(spot,95.)*.17);
   }
 }
 }
 outgoingLight*=1.-rain*.29;
 outgoingLight+=lamps*vec3(1.,.60,.26)*(pools*(diffuseColor.rgb*.83+.03)+rain*min(reflections,1.)*.61);
 outgoingLight+=rain*(.028+.013*streak)*vec3(.74,.87,1.)*pow(1.-abs(look.y),2.);
 #include <opaque_fragment>`,
      )
  }
  return material
}
const bloom = texture(128, (g, n) => {
  const v = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2)
  for (let [k, a] of [
    [0, 1],
    [0.12, 0.73],
    [0.23, 0.32],
    [0.55, 0.069],
    [1, 0],
  ])
    v.addColorStop(k, 'rgba(255,255,255,' + a + ')')
  g.fillStyle = v
  g.fillRect(0, 0, n, n)
})
function halo(scene, color, points, size) {
  const mat = new T.SpriteMaterial({
    map: bloom,
    color,
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    fog: true,
  })
  for (const point of points) {
    const ball = new T.Sprite(mat)
    ball.position.copy(point)
    ball.scale.setScalar(size)
    scene.add(ball)
  }
  return mat
}
function searchlight(scene, center) {
  // The axis and the lens flash share one revolution. Fade the edges of
  // the cone using the distance through its circular cross-section.
  const mat = new T.ShaderMaterial({
    uniforms: { power: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.BackSide,
    vertexShader: `varying vec3 vN;varying vec3 vV;varying float along;
 void main(){
 vec4 v=modelViewMatrix*vec4(position,1.);
 vN=normalMatrix*normal;vV=-v.xyz;along=uv.y;gl_Position=projectionMatrix*v;
 }`,
    fragmentShader: `uniform float power;varying vec3 vN;varying vec3 vV;varying float along;
 void main(){
 float facing=abs(dot(normalize(vN),normalize(vV)));
 float s=pow(max(0.,1.-along),2.2);
 float glow=power*pow(smoothstep(.0,.96,facing),1.25)*s;
 gl_FragColor=vec4(vec3(1.,.365,.143),glow);
 #include <colorspace_fragment>
 }`,
  })
  const cone = new T.Mesh(new T.CylinderGeometry(6.7, 0.64, 112, 48, 1, true).translate(0, 56, 0), mat)
  cone.position.copy(center)
  scene.add(cone)
  const up = V(0, 1, 0),
    dir = V()
  return (glow, angle) => {
    dir.set(-Math.cos(angle), 0.011, Math.sin(angle))
    cone.quaternion.setFromUnitVectors(up, dir.normalize())
    mat.uniforms.power.value = glow * (0.37 + 0.32 * air.haze.value + 0.13 * air.rain.value)
    cone.visible = glow > 0.001
  }
}
const headlight = new T.SpriteMaterial({
  map: bloom,
  color: 0xffedb4,
  depthWrite: false,
  blending: T.AdditiveBlending,
  transparent: true,
})
const tailLight = headlight.clone()
tailLight.color.set(0xff3514)
const headPool = new T.MeshBasicMaterial({
  map: bloom,
  color: 0xffd484,
  transparent: true,
  blending: T.AdditiveBlending,
  depthWrite: false,
})
const patch = new T.PlaneGeometry(4.6, 8).rotateX(-Math.PI / 2)
export function carLights(body, playerCar = false) {
  const group = new T.Group()
  for (let side of [-1, 1]) {
    for (let sign of [-1, 1]) {
      const lamp = new T.Sprite(sign === 1 ? headlight : tailLight)
      if (playerCar) lamp.position.set(side * 0.58, sign === 1 ? 0.7 : 0.645, sign * 2.15)
      else lamp.position.set(side * 0.564, 0.634, sign * 1.912)
      lamp.scale.setScalar(sign === 1 ? 0.96 : 0.63)
      group.add(lamp)
    }
  }
  const pool = new T.Mesh(patch, headPool)
  pool.position.set(0, 0.038, 4.14)
  // The driver sees only the road beyond the bonnet. Extend the footprint of
  // both beams into that part of the lane, without adding scene-wide lights.
  if (playerCar) {
    pool.scale.set(1.38, 1, 2.52)
    pool.position.set(0, 0.052, 10.6)
  }
  group.add(pool)
  body.add(group)
  const reflect = roadLights(body, playerCar)
  return () => {
    group.visible = air.lamps.value > 0.003
    reflect()
  }
}
export function illumination(scene, camera, { lens, rings, slit }) {
  const center = V(0, 14.06 + towerExtension, 0),
    lampHalos = halo(scene, 0xffbc62, [...posts, ...quayLights], 3.8)
  const beacon = halo(scene, 0xff491b, [center], 7.8)
  // Place the glow on the seaward panes. Keep depth testing so the cornice
  // masks the light when the observer walks right under the gallery.
  const panes = Array.from({ length: panelCount }, (_, i) => {
    const angle = (i * tau) / panelCount + towerYaw + bayAngle
    const radius = mapped ? 2.08 : 1.45
    return center.clone().add(V(Math.sin(angle) * radius, 0, Math.cos(angle) * radius))
  })
  const reflections = halo(scene, 0xff3514, panes, mapped ? 3.2 : 2.46)
  const warm = new T.Color(0xffc375)
  const sweep = searchlight(scene, center)
  const nearLights = Array.from({ length: 3 }, () => new T.PointLight(0xffaf58, 0, 10, 1.85))
  const lantern = new T.PointLight(0xff4416, 0, 5.1, 1.64)
  lantern.position.copy(center)
  scene.add(...nearLights, lantern)
  const closest = [...posts, ...quayLights]
  const porch = mapped
    ? [-2.75, 2.75].map((u) => {
        const [x, z] = world(u, 1.66)
        return V(x, 4.52, z)
      })
    : []
  closest.push(...porch)
  const dist = (p) => p.distanceToSquared(camera.position)
  return (t) => {
    const power = air.lamps.value
    const phase = (t * tau) / beaconPeriod - 0.79
    const bearing = Math.atan2(camera.position.z - center.z, center.x - camera.position.x)
    const flash = Math.max(0, Math.cos(phase - bearing)) ** 46
    const glow = power * (0.75 + 0.55 * flash)
    globe.emissive.set(0xffe6c6).lerp(warm, power)
    globe.emissiveIntensity = 0.32 + 1.62 * power
    lampHalos.opacity = power * 0.58
    lens.emissiveIntensity = 0.79 + glow * 4.8
    rings.emissiveIntensity = 0.48 + glow * 3.4
    slit.emissiveIntensity = 0.23 + power * 0.87
    headlight.opacity = power
    tailLight.opacity = power
    headPool.opacity = 0.44 * power
    beacon.opacity = 0.54 + glow * 1.11
    reflections.opacity = 0.28 + glow * 0.56
    lantern.intensity = glow * 8.6
    sweep(power, phase)
    const priority = (p) => dist(p) * (porch.includes(p) ? 0.24 : 1)
    closest.sort((a, b) => priority(a) - priority(b))
    nearLights.forEach((lamp, i) => {
      const p = closest[i]
      lamp.position.copy(p)
      lamp.intensity = porch.includes(p)
        ? power * 19 * (1 - T.MathUtils.smoothstep(Math.sqrt(dist(p)), 19, 31))
        : power * 0.98 * 18 * (1 - T.MathUtils.smoothstep(Math.sqrt(dist(p)), 7, 14))
    })
  }
}
