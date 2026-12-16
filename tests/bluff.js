import { buildBluff } from '../src/bluff.js'
import { cliff, shore, level, site } from '../src/site.js'
import { mapped } from '../src/geography.js'
import { outcrop, rockExtent, reefOffset, reefEdge } from '../src/breakers.js'

// Geometry only. This must not consume the shared scene seed or change render state.
export function checkBluff() {
  const failures = new Set()
  const check = (ok, name) => {
    if (!ok) failures.add(name)
  }
  const { pos, rgb, uv, idx, sections, stride, at, contact } = buildBluff()
  const last = stride - 2
  const n = sections.length * stride
  const close = (x, y) => Math.abs(x - y) < 1e-6
  check(pos.length === 3 * n && uv.length === 2 * n && rgb.length === 3 * n, 'vertex attributes')
  check(idx.length === 6 * (stride - 1) * (sections.length - 1), 'complete grid')
  check(
    pos.every(Number.isFinite) && uv.every(Number.isFinite) && rgb.every((v) => Number.isFinite(v) && v >= 0),
    'finite geometry',
  )
  check(
    idx.every((i) => i >= 0 && i < n),
    'valid indices',
  )
  check(sections[0] === (mapped ? -200 : -470) && sections.at(-1) === (mapped ? 2170 : 470), 'coast extent')
  for (let k = 0; k < sections.length; k++) {
    const z = sections[k],
      a = k * stride * 3,
      b = a + last * 3
    if (k) check(z > sections[k - 1], 'increasing section coordinates')
    check(pos[a] > cliff(z) && close(pos[a + 1], level(z) - 0.054), 'lip meets meadow')
    check(close(pos[b], shore(z)) && close(pos[b + 1], site.sea), 'waterline')
    check(pos[b + 3] < shore(z) - 1 && pos[b + 4] < site.sea - 1, 'submerged edge')
    // Strict order along both axes guarantees nonzero triangles, even under an overhang.
    for (let i = a; i <= b; i += 3)
      check(pos[i + 1] > pos[i + 4] && pos[i + 2] === z, 'no folded or degenerate section')
  }
  // Recover the centroids on both halves of a cell directly from the index buffer.
  for (let i = 0; i < idx.length; i += 3 * 101) {
    const tri = idx.slice(i, i + 3)
    const average = (fn) => tri.reduce((sum, id) => sum + fn(id), 0) / 3
    const t = average((id) => id % stride) / last
    if (t > 1) continue
    const point = at(
      average((id) => pos[3 * id + 2]),
      t,
    )
    check(
      point.every((v, k) =>
        close(
          v,
          average((id) => pos[3 * id + k]),
        ),
      ),
      'surface attachment',
    )
  }
  const i = sections.findIndex((z) => z > 0) * stride + Math.floor(last * 0.57)
  const stone = pos.slice(i * 3, i * 3 + 3),
    before = rgb[i * 3],
    distant = rgb[3]
  contact(...stone, 0.8)
  check(rgb[i * 3] < before && rgb[3] === distant, 'local contact shadow')
  for (const seed of [1, 2, 5, 7, 8]) {
    const shape = outcrop(seed, seed >= 7 ? 1 : 2)
    const points = shape.attributes.position
    for (let i = 0; i < points.count; i++) {
      const extent = Math.hypot(points.getX(i), points.getY(i), points.getZ(i))
      check(extent <= rockExtent + 1e-6, 'rock envelope')
    }
    check(shape.attributes.normal.array.every(Number.isFinite), 'rock normals')
    shape.dispose()
  }
  for (const r of [0.12, 0.64, 1.94]) {
    check(reefOffset(9, r) + rockExtent * 1.45 * r <= reefEdge + 1e-6, 'reef clearance')
  }
  return {
    pass: failures.size === 0,
    failures: [...failures],
    sections: sections.length,
    triangles: idx.length / 3,
  }
}
