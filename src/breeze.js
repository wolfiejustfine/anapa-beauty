import { T } from './kit.js'
import { air } from './climate.js'

// Accumulated wind travel keeps the wave continuous through changes in weather.
// Apply the same world direction to every stalk, including rotated instances.
export function bendPlants(shader, flex) {
  shader.uniforms.wind = air.gust
  shader.uniforms.travel = air.windTravel
  shader.uniforms.flex = { value: flex }
  shader.vertexShader =
    'uniform float wind, travel, flex;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
    vec3 root=instanceMatrix[3].xyz;
    vec2 patchPos=root.xz;
    float wave=sin(dot(patchPos,vec2(.88,.34))-1.61*travel);
    float flutter=sin(dot(patchPos,vec2(2.62,-1.47))-3.2*travel+position.z);
    float tip=clamp(position.y,0.,1.);
    float sway=flex*tip*tip*(.5+.5*wind);
    vec2 bend=sway*vec2(.42+.43*wave+.15*flutter, .17+.17*wave-.15*flutter);
    mat3 axes=mat3(instanceMatrix);
    vec3 delta=vec3(bend.x,-.42*dot(bend,bend),bend.y)*length(axes[1]);
    // The basis is orthogonal but stalks have different height and width.
    transformed+=vec3(dot(axes[0],delta),dot(axes[1],delta),dot(axes[2],delta))/
                 max(vec3(dot(axes[0],axes[0]),dot(axes[1],axes[1]),dot(axes[2],axes[2])),vec3(.000001));
    `,
    )
}

// Use the identical deformation in the shadow pass and the colour pass.
export function windDepth(flex) {
  const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide })
  depth.onBeforeCompile = (shader) => bendPlants(shader, flex)
  return depth
}
