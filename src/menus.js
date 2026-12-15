// Native modal keeps Tab, Escape and focus restoration separate from navigation
// in the 3D view. Close before the chosen tool opens its own panel.
export function connectMenu(trigger, dialog, prepare) {
  trigger.setAttribute('aria-haspopup', 'dialog')
  trigger.setAttribute('aria-controls', dialog.id)
  trigger.onclick = () => {
    prepare?.()
    dialog.showModal()
    dialog.scrollTop = 0
  }
  dialog.addEventListener('keydown', (event) => {
    event.stopPropagation()
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return
    event.preventDefault()
    const rows = [...dialog.querySelectorAll('button')].filter((b) => b.getClientRects().length)
    const current = rows.indexOf(document.activeElement)
    const next = (current + (event.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length
    rows[next].focus()
  })
  dialog.addEventListener(
    'click',
    (event) => {
      const button = event.target.closest('button')
      if (button && !button.hasAttribute('data-keep-open')) dialog.close()
      if (event.target !== dialog) return
      const box = dialog.getBoundingClientRect()
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        dialog.close()
    },
    true,
  )
}
