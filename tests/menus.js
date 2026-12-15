import { mapped } from '../src/geography.js'

export function checkMenus() {
  const failures = []
  const el = (id) => document.getElementById(id)
  const check = (v, name) => {
    if (!v) failures.push(name)
  }
  for (const [trigger, id] of [
    ['moreModes', 'modes'],
    ['menu', 'actions'],
  ]) {
    const button = el(trigger)
    check(button.textContent.trim() && button.getAttribute('aria-controls') === id, trigger)
    check(el(id) instanceof HTMLDialogElement, id)
  }
  check(document.querySelectorAll('.coverButtons button').length === 2, 'two start actions')
  check(document.querySelectorAll('.tools button').length === 1, 'single menu')
  for (const id of [
    'mapMode',
    'albumMode',
    'demo',
    'byBike',
    'panorama',
    'browse',
    ...(mapped ? ['parked'] : []),
  ]) {
    check(el('modes').contains(el(id)) && el(id).querySelector('span span')?.textContent.trim(), id)
  }
  for (const id of [
    'chart',
    'photo',
    'toBike',
    'fly',
    'settings',
    'sky',
    'volume',
    'showStart',
    ...(mapped ? ['toCar'] : []),
  ]) {
    check(el('actions').contains(el(id)) && el(id).textContent.trim(), id)
  }
  // Exercise the real menus only when running from the idle overview.
  const scene = window.inspectWorld?.()
  if (
    scene?.mode === 'mini' &&
    !scene.presentation.mode &&
    !document.querySelector('dialog[open]') &&
    !el('hud').hidden
  ) {
    el('menu').click()
    check(el('actions').open && !el('person').getClientRects().length, 'overview tools')
    el('settings').click()
    check(!el('actions').open && el('panel').open && !!el('quality'), 'one dialog at a time')
    el('close').click()
    el('menu').click()
    el('actions').querySelector('.choicesHeading button').click()
    check(!el('actions').open, 'close')
  }
  return { pass: !failures.length, failures }
}
