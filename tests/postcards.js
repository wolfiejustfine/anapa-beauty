import { T } from '../src/kit.js'
import { mapped } from '../src/geography.js'
import { spots, inFrame, nextSpot } from '../src/photo-spots.js'
import { itinerary } from '../src/directions.js'
import { destinations } from '../src/destinations.js'
import { printCard, thumbnail } from '../src/postcard-print.js'

export function checkPostcards() {
  const failures = []
  const check = (v, name) => {
    if (!v) failures.push(name)
  }
  check(spots.length === (mapped ? 6 : 3), 'album size')
  check(new Set(spots.map((s) => s.key)).size === spots.length, 'unique keys')
  check(document.getElementById('album') instanceof HTMLDialogElement, 'album')
  check(document.getElementById('atlas').contains(document.getElementById('openAlbum')), 'album from map')
  const saved = new Set([spots[1].key])
  check(nextSpot(spots[1], saved) === spots[2], 'onward')
  check(nextSpot(spots[0], saved) === spots[2], 'skip saved card')
  check(nextSpot(spots.at(-1), saved) === spots[0], 'wrap around')
  check(nextSpot(spots[0], new Set(spots.map((s) => s.key))) === null, 'album complete')
  for (const s of spots) {
    check(
      destinations.some((p) => p.key === s.key && p.picture),
      'preview ' + s.key,
    )
    const path = itinerary({ mode: 'mini' }, s.place, 'walk')
    check(path && Number.isFinite(path.length + path.approach), 'walk to ' + s.key)
    const camera = new T.PerspectiveCamera(65, 16 / 9, 0.06, 3000)
    camera.position.copy(s.target)
    camera.position.z += s.range * 0.5
    camera.updateMatrixWorld()
    check(inFrame(s, camera), 'in frame ' + s.key)
    camera.rotation.y = Math.PI
    camera.updateMatrixWorld()
    check(!inFrame(s, camera), 'behind ' + s.key)
    camera.rotation.y = 0
    camera.position.z += s.range
    camera.updateMatrixWorld()
    check(!inFrame(s, camera), 'too far ' + s.key)
  }
  // Exercise the real print pipeline without writing to the player's collection.
  const frame = document.createElement('canvas')
  frame.width = 320
  frame.height = 180
  const encoded = printCard(frame, spots[0], '15.12.2026')
  check(encoded.startsWith('data:image/jpeg;base64,'), 'print')
  check(thumbnail(frame).length < encoded.length, 'separate thumbnail')
  return { pass: failures.length === 0, failures }
}
