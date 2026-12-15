import { mapped } from './geography.js'
import { icon } from './ui.js'
import { spots, inFrame, nextSpot } from './photo-spots.js'
import { printCard, printSeries, thumbnail } from './postcard-print.js'
import { albumStore } from './album-store.js'

const seal = `<svg class="souvenirSeal" viewBox="0 0 94 94" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
<circle cx="47" cy="47" r="44"/><circle cx="47" cy="47" r="39" stroke-dasharray="2 2"/>
<path d="M22 51a25 25 0 0 1 50 0Z" fill="#ffb059" stroke="none"/>
<g fill="#fffdf3"><path d="M38 60L43 30H52L57 60Z"/><path d="M41 31V21H54V31Z"/></g>
<path d="M47 13v5M38 22l9-5 10 5Z M42 37h11l1 5H41Z M40 48h15l1 5H39Z" fill="currentColor"/>
<path d="M37 31h21M42 25l-8-3m20 3 8-3M19 58q7-5 14 0t14 0t14 0t14 0M22 64q6-5 12 0t12 0t12 0t12 0M30 70q6-4 12 0t12 0t12 0" stroke-linecap="round"/>
</svg>`
const find = (key) => spots.find((spot) => spot.key === key)
const el = (id) => document.getElementById(id)
const closeButton = '<button id="closeAlbum" aria-label="Закрыть альбом">' + icon('close') + '</button>'

export function postcards(nav, camera, photo, stopTrip, showRoute) {
  const dialog = document.createElement('dialog')
  dialog.id = 'album'
  dialog.setAttribute('aria-label', 'Открытки из Анапы')
  el('hud').append(dialog)
  const prompt = document.createElement('div')
  prompt.id = 'photoPrompt'
  prompt.hidden = true
  prompt.innerHTML = `<button id="toAlbum">${icon('back')}Альбом</button><div><b></b><span role="status"></span></div><button id="resetShot">Вернуть ракурс</button>`
  el('hud').append(prompt)
  let active,
    ready = false,
    storage,
    volatile = false,
    records = new Map(),
    saving = false,
    screen = '',
    loaded,
    returnTo
  const temporary = new Set()
  const count = () => records.size + ' из ' + spots.length
  const snap = el('snapshot')
  const goBack = () => {
    if (saving) return
    if (screen === 'gallery') {
      dialog.close()
      const back = returnTo
      returnTo = null
      back?.()
    } else gallery()
  }
  dialog.oncancel = (e) => {
    e.preventDefault()
    goBack()
  }
  dialog.onkeydown = (e) => e.stopPropagation()
  dialog.onclick = (e) => {
    if (e.target === dialog) goBack()
  }
  function render(content, focus) {
    dialog.innerHTML = content
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    if (el('closeAlbum')) el('closeAlbum').onclick = goBack
    dialog.querySelector(focus)?.focus({ preventScroll: true })
  }
  function status() {
    return volatile || temporary.size
      ? 'Браузер не смог сохранить альбом. Скачайте открытки до закрытия страницы.'
      : 'Снимки хранятся только в этом браузере.'
  }
  function gallery(focus) {
    screen = 'gallery'
    const complete = records.size === spots.length
    render(
      `<div class="airMail"></div>
  <div class="albumHeading">${seal}<div>
  <h2>Открытки из Анапы</h2>
  <p>${complete ? 'Вся серия собрана! Теперь можно скачать общий плакат.' : 'Выберите сюжет для съёмки или проложите путь к нему на карте.'}</p>
  </div>
  <div class="albumScore">${complete ? '<button id="makePoster">Открыть плакат</button>' : '<b>' + count() + '</b>'}<div>${spots.map((s) => '<i class="' + (records.has(s.key) ? 'collected' : '') + '"></i>').join('')}</div></div>
  ${closeButton}</div>
  <div class="albumGrid">${spots
    .map((s) => {
      const rec = records.get(s.key)
      return `<div class="albumTile">
    <button data-shot="${s.key}" aria-label="${rec ? 'Открыть' : 'Снять'} · ${s.title}">
    <div><img alt="" src="${rec?.thumb || s.place.picture}"><span class="albumNo${rec ? ' collected' : ''}">${rec ? '✓ Снято' : s.number}</span></div>
    <strong>${s.title}</strong>
    </button>
    <button data-path="${s.key}" aria-label="На карте · ${s.title}">${icon('pin')}Карта</button>
    </div>`
    })
    .join('')}</div>
  <div class="albumNote" role="status">${status()}</div>`,
      focus || '#closeAlbum',
    )
    if (complete) el('makePoster').onclick = poster
    for (const btn of dialog.querySelectorAll('[data-shot]')) {
      btn.onclick = () => {
        const s = find(btn.dataset.shot)
        const rec = records.get(s.key)
        if (rec) detail(s, rec, false)
        else shoot(s)
      }
    }
    for (const btn of dialog.querySelectorAll('[data-path]'))
      btn.onclick = () => route(find(btn.dataset.path))
  }
  async function poster() {
    const stamp = el('makePoster')
    stamp.disabled = true
    stamp.textContent = 'Подготовка…'
    try {
      const url = await printSeries(spots.map((s) => records.get(s.key)))
      if (!stamp.isConnected || !dialog.open) return
      if (!url.startsWith('data:image/jpeg;base64,')) throw Error()
      screen = 'poster'
      render(
        `<div class="airMail"></div>
    <div class="albumTop"><button id="allCards">${icon('back')}Альбом</button><b>Вся серия</b>${closeButton}</div>
    <div class="albumProof"><img alt="Все открытки на одном плакате" src="${url}"></div>
    <div class="albumActions"><a id="downloadCard" download="Открытки из Анапы.jpg">Скачать плакат JPG</a></div>
    <div class="albumNote">${status()}</div>`,
        '#downloadCard',
      )
      el('allCards').onclick = goBack
      el('downloadCard').href = url
    } catch {
      if (stamp.isConnected) {
        stamp.disabled = false
        stamp.textContent = 'Повторить'
        dialog.querySelector('.albumNote').textContent =
          'Не удалось собрать плакат. Открытки можно скачать по отдельности.'
      }
    }
  }
  function route(spot) {
    dialog.close()
    returnTo = null
    showRoute(spot)
  }
  async function open(back) {
    nav.clear()
    nav.stopPick()
    returnTo = back
    if (loaded) return gallery()
    screen = 'gallery'
    render('<p class="albumNote">Открываем альбом…</p>' + closeButton, '#closeAlbum')
    try {
      storage = albumStore(mapped ? 'geo' : 'art', window.indexedDB)
      records = await storage.read(spots.map((s) => s.key))
    } catch {
      volatile = true
    }
    loaded = true
    if (dialog.open) gallery()
  }
  function shoot(spot, again = false) {
    dialog.close()
    returnTo = null
    stopTrip()
    if (!again) nav.jump(spot.key)
    active = spot
    prompt.hidden = false
    prompt.querySelector('b').textContent = spot.number + ' · ' + spot.title
    el('hud').classList.add('takingCard')
    el('leave').title = el('leave').ariaLabel = 'Вернуться в альбом'
    snap.textContent = 'Снять'
    snap.disabled = true
    ready = null
    photo(true)
  }
  function frame() {
    if (!active) return
    const ok = inFrame(active, camera)
    if (ready === ok) return
    ready = ok
    prompt.classList.toggle('framed', ok)
    prompt.querySelector('span').textContent = ok ? 'В кадре ✓' : active.tip
    snap.disabled = !ok
  }
  function finish() {
    active = null
    prompt.hidden = true
    el('hud').classList.remove('takingCard')
    el('leave').title = el('leave').ariaLabel = 'Выйти из фоторежима'
    snap.disabled = false
    snap.textContent = 'Снять PNG'
    photo(false)
  }
  function exit() {
    const key = active.key
    finish()
    gallery('[data-shot="' + key + '"]')
  }
  el('toAlbum').onclick = exit
  el('resetShot').onclick = () => shoot(active)
  function capture(canvas) {
    frame()
    if (!ready) return
    const spot = active
    const date = new Date().toLocaleDateString('ru-RU')
    let image, thumb
    try {
      thumb = thumbnail(canvas)
      image = printCard(canvas, spot, date)
      if (!image.startsWith('data:image/jpeg;base64,')) throw Error()
    } catch {
      prompt.querySelector('span').textContent = 'Кадр не готов. Снимите ещё раз.'
      snap.disabled = false
      return
    }
    finish()
    detail(spot, { date, image, thumb }, true)
  }

  function detail(spot, rec, draft, justSaved = false) {
    screen = 'detail'
    const next = nextSpot(spot, records)
    const previous = records.has(spot.key)
    render(
      `<div class="airMail"></div>
   <div class="albumTop"><button id="allCards">${icon('back')}Альбом</button><b>${draft ? 'Просмотр' : justSaved ? (volatile || temporary.has(spot.key) ? 'Только в этой вкладке' : next ? 'Сохранено · ' + count() : 'Серия собрана ✓') : count()}</b>${closeButton}</div>
   <div class="albumProof"><img alt="Открытка · ${spot.title}" src="${rec.image}"></div>
   <div class="albumActions">
   ${draft ? `<button class="stampAction" id="keepCard">${previous ? 'Заменить в альбоме' : 'Сохранить в альбом'}</button>` : ''}
   <a id="downloadCard" download="Анапа - ${spot.number} - ${spot.title}.jpg">Скачать JPG</a>
   ${!draft && next ? `<button id="nextCard" class="stampAction">Дальше · ${next.title}${icon('next')}</button>` : ''}
   ${!draft && !next ? '<button id="makePoster" class="stampAction">Открыть плакат</button>' : ''}
   <button id="retakeCard">Переснять</button>
   ${!draft ? '<button id="removeCard">Удалить</button>' : ''}
   </div><div class="albumNote" role="status">${draft ? (previous ? 'Старая открытка останется до замены.' : 'Сохраните открытку, чтобы добавить её в серию.') : status()}</div>`,
      draft ? '#keepCard' : '#allCards',
    )
    el('allCards').onclick = goBack
    el('downloadCard').href = rec.image
    el('retakeCard').onclick = () => shoot(spot, draft)
    if (el('nextCard')) el('nextCard').onclick = () => shoot(next)
    if (el('makePoster')) el('makePoster').onclick = poster
    if (draft) el('keepCard').onclick = () => save(spot, rec)
    else
      el('removeCard').onclick = () => {
        const area = dialog.querySelector('.albumActions')
        area.innerHTML =
          '<b>Убрать открытку из альбома?</b><button id="keepOld">Оставить</button><button id="confirmRemove">Удалить</button>'
        el('keepOld').onclick = () => detail(spot, rec, false)
        el('keepOld').focus()
        el('confirmRemove').onclick = () => save(spot, null)
      }
  }
  async function save(spot, rec) {
    if (saving) return
    saving = true
    for (const b of dialog.querySelectorAll('button')) b.disabled = true
    try {
      if (!volatile && (rec || !temporary.has(spot.key))) await storage.put(spot.key, rec)
      temporary.delete(spot.key)
    } catch {
      saving = false
      if (!rec || (records.has(spot.key) && !temporary.has(spot.key))) {
        detail(spot, rec || records.get(spot.key), !!rec)
        dialog.querySelector('.albumNote').textContent =
          'Не удалось изменить альбом. Прежняя открытка осталась на месте.'
        return
      }
      temporary.add(spot.key)
    }
    saving = false
    if (rec) {
      records.set(spot.key, rec)
      detail(spot, rec, false, true)
    } else {
      records.delete(spot.key)
      gallery()
    }
  }
  return {
    open,
    shoot,
    frame,
    capture,
    exit,
    get shooting() {
      return !!active
    },
  }
}
