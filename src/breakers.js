import { T, s, c, time } from './kit.js'
import { site, shore } from './site.js'

// Shore-relative metres keep even a winding coast within a narrow texture.
// Encode the distance to the nearest exposed boulder once, before the first frame.
export function tidalZone() {
  const width = 192,
    height = 4096,
    scale = 8
  const field = new Uint8Array(width * height).fill(255)
  const at = Array.from({ length: height }, (_, i) => shore((i + 0.5) / scale - 150))
  const texture = new T.DataTexture(field, width, height, T.RedFormat)
  texture.minFilter = texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  function record(x, z, radius) {
    const v = (z + 150) * scale,
      r = radius * scale,
      span = r + 16
    for (let j = Math.max(0, Math.floor(v - span)); j < Math.min(height, v + span); j++) {
      const u = (at[j] - x + 5) * scale
      for (let i = Math.max(0, Math.floor(u - span)); i < Math.min(width, u + span); i++) {
        const dist = Math.hypot(i + 0.5 - u, j + 0.5 - v) - r
        const k = j * width + i
        field[k] = Math.min(field[k], Math.max(0, Math.round((dist / scale + 1) * 85)))
      }
    }
  }
  return { texture, record }
}

// Keep even the tilted corners of the biggest rock inside the strip tested
// against the full swing of both moorings. The tallest scale is 1.45 radii.
export const reefEdge = 8.56
export const rockExtent = 1.25
export function reefOffset(offset, radius) {
  return Math.max(0, Math.min(offset, reefEdge - 1.45 * rockExtent * radius))
}

// Fractured, uneven blocks with bevelled upper edges. All instances share the meshes.
export function outcrop(seed, detail = 2) {
  const g = new T.IcosahedronGeometry(1, detail)
  const p = g.attributes.position,
    rgb = []
  const lean = 0.21 * c(seed * 4.85),
    tilt = 0.28 * s(seed * 2.7)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    // Project rays onto several intersecting cleavage planes. A small bevel
    // remains at the edges, so a group has both blunt slabs and pointed blocks.
    const cut = Math.max(
      Math.abs(x + lean * y) * 1.12,
      y * 1.35 + tilt * z,
      -y * 1.1,
      Math.abs(z - tilt * x) * 1.08,
      (0.77 * x + 0.58 * y + 0.55 * z) * 1.13,
      -0.5 * x + 0.66 * y - 0.77 * z,
      0.82,
    )
    const vein = s(5 * x + 7 * z + seed) * c(3 * y - seed) + 0.4 * s(13 * y + 9 * z - 4 * x)
    const r = Math.min((0.96 + 0.066 * vein) / cut, rockExtent / Math.hypot(x + tilt * y, y, z - lean * y))
    const h = y * r
    p.setXYZ(i, x * r + tilt * h, h, z * r - lean * h)
    const tint = 0.69 + 0.37 * h + 0.115 * vein
    rgb.push(tint, tint, tint + 0.08 * (1 - h))
  }
  g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  g.computeVertexNormals()
  return g
}

export function wetLimestone(map) {
  const stone = new T.MeshPhongMaterial({
    map,
    vertexColors: true,
    flatShading: true,
    shininess: 28,
    specular: 0x35231b,
  })
  stone.onBeforeCompile = (shader) => {
    shader.uniforms.seconds = time
    shader.uniforms.seaLevel = { value: site.sea }
    shader.vertexShader =
      'varying vec3 rock;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      rock = (instanceMatrix * vec4(position,1.)).xyz;
      vMapUv = (rock.xz + rock.y * vec2(.59,1.3)) * .39;`,
      )
    shader.fragmentShader =
      'varying vec3 rock;uniform float seaLevel,seconds;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      float tide=.077*sin(1.94*seconds+rock.z*.85)+.039*sin(rock.x*3.+rock.z*1.7);
      float height=rock.y-seaLevel+.065*sin(dot(rock.xz,vec2(8.,4.)))-tide;
      float top=smoothstep(.055,.65,height);
      float moss=1.-smoothstep(.02,.19,abs(height-.13));
      diffuseColor.rgb*=mix(vec3(1.),vec3(.57,.79,.51),.83*moss);
      diffuseColor.rgb *= mix(vec3(.38,.47,.59),vec3(1.17,1.12,1.08),top);`,
      )
  }
  return stone
}
