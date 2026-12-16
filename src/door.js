// The interior and the street are different scene spaces. Take one last
// rendered frame before the switch, then reveal the new view beneath it.
export function doorway(canvas) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let pending = null,
    layer,
    opened = 0,
    animation
  function cancel() {
    pending = null
    opened = 0
    animation?.cancel()
    layer?.remove()
  }
  return {
    cancel,
    begin(previous) {
      cancel()
      pending = previous
    },
    get previous() {
      return pending
    },
    capture() {
      if (pending === null) return
      pending = null
      layer ??= document.createElement('canvas')
      layer.className = 'doorFrame'
      layer.setAttribute('aria-hidden', 'true')
      layer.width = canvas.width
      layer.height = canvas.height
      layer.getContext('2d').drawImage(canvas, 0, 0)
      canvas.after(layer)
      opened = performance.now()
      animation = layer.animate(
        [
          { opacity: 1, transform: 'scale(1)' },
          { opacity: 0, transform: reduced.matches ? 'none' : 'scale(1.09)' },
        ],
        { duration: reduced.matches ? 160 : 560, easing: 'ease-in-out', fill: 'forwards' },
      )
      animation.onfinish = () => {
        layer.remove()
        layer.width = layer.height = 1
      }
    },
    arrive(p) {
      if (!opened || reduced.matches) return p
      const u = Math.min(1, Math.max(0, (performance.now() - opened) / 720))
      if (u === 1) {
        opened = 0
        return p
      }
      return { ...p, fov: p.fov + 7 * (1 - u) ** 2 }
    },
  }
}
