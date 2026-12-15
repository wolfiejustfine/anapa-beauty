import { walkTabs, favoriteButton, walkSheet } from './walk-sheet.js'
import { mapped } from './geography.js'
import { destinations, groups } from './destinations.js'
import { symbol, mapView } from './atlas-map.js'
import { by, currentMode, itinerary, metres } from './directions.js'
import { stops } from './stories.js'

// The photo links open the contributors' original file pages. Previews are rendered locally.
const photos = {
  bay: ['Anapa_beach.jpg', 2017],
  entrance: ['Anapa._The_archaeological_site_of_Gorgippia_P5020637_2350.jpg', 2021],
  gates: ['Русские_Ворота.Фрагмент.jpg', 2015],
}
function photoLink(item) {
  if (!mapped) return ''
  if (item.story === 1 || item.key === 'high') return '<button id="oldPhotos">Фото 2007 года</button>'
  const photo = photos[item.key]
  return photo
    ? `<a href="https://commons.wikimedia.org/wiki/File:${photo[0]}" target="_blank" rel="noopener" title="Открыть фотографию на Wikimedia Commons">Фото ${photo[1]} года ↗</a>`
    : ''
}

export function travelMap(nav, ui, openPlan, getTrip, launch, end, toggle, album, personal) {
  const { plan } = personal
  const el = (id) => document.getElementById(id)
  const dialog = document.createElement('dialog')
  dialog.id = 'atlas'
  dialog.setAttribute('aria-label', 'Карта и маршруты')
  dialog.innerHTML = `
 <section class="atlasSidebar">
   <div id="atlasDirectory">
     <h2>Карта Анапы</h2>
     ${walkTabs}
     <div id="walkStorage" hidden role="status">Изменения сохранятся только в этой вкладке.</div>
     <div id="directoryTools">
     <label class="atlasSearch">${symbol('search')}<input type="search" placeholder="Найти место" aria-label="Найти место" autocomplete="off"></label>
     <div id="filters">${Object.entries(groups)
       .map(([id, title]) => `<button data-group="${id}">${title}</button>`)
       .join('')}</div>
     </div>
     <div id="spotList"></div>
     <button hidden id="finishPicking" class="walkPrimary"></button>
     <div id="walkSheet" hidden></div>
   </div>
   <div id="atlasCard" hidden></div>
   <div class="atlasFooter">
    <button id="cancelJourney" hidden>Завершить маршрут</button>
    <button id="toggleCompass" hidden></button>
    <button id="openAlbum">${symbol('photo')}Открытки из Анапы${symbol('next')}</button>
    <button id="morePlan">${symbol('map')}Маршруты и подробный план${symbol('next')}</button>
   </div>
 </section>
 <div id="atlasCanvas" tabindex="0" aria-label="Перемещайте карту мышью, пальцем или стрелками. Масштаб меняется колесом, щипком и кнопками плюс и минус."></div>
 <button autofocus id="closeAtlas" aria-label="Закрыть карту">${symbol('close')}</button>`
  el('hud').append(dialog)
  const search = dialog.querySelector('input'),
    list = el('spotList'),
    card = el('atlasCard'),
    directory = el('atlasDirectory')
  let section = 'all',
    picking = false
  const footer = dialog.querySelector('.atlasFooter')
  const show = mapView(el('atlasCanvas'), chooseItem)
  const planner = walkSheet(personal, show, getTrip, end, updateCount, () => {
    picking = true
    changeSection('all')
  })
  function updateCount() {
    const count = el('walkCount')
    count.hidden = !plan.size
    count.textContent = plan.complete ? '✓' : plan.checkpoint ? plan.count + '/' + plan.size : plan.size
    const trip = getTrip()
    el('cancelJourney').hidden = !trip
    el('cancelJourney').textContent = trip?.custom ? 'Приостановить' : 'Завершить маршрут'
    el('walkStorage').hidden = !plan.temporary
    el('finishPicking').textContent = plan.keys.length
      ? 'Показать маршрут · ' + plan.keys.length
      : 'К маршруту'
  }
  function changeSection(next) {
    section = next
    group = 'all'
    search.value = ''
    if (section === 'plan') picking = false
    overview()
    list.scrollTop = 0
  }
  el('walkTabs').onclick = (e) => {
    const b = e.target.closest('button')
    if (b) changeSection(b.dataset.section)
  }
  el('finishPicking').onclick = () => changeSection('plan')
  function chooseItem(item) {
    if (section === 'plan' && !picking) {
      section = 'all'
      select(item)
      return
    }
    if (!picking) {
      select(item)
      return
    }
    const keys = plan.keys,
      idx = keys.indexOf(item.key)
    if (idx !== -1 && idx < plan.count && !plan.complete) return
    if (idx < 0) keys.push(item.key)
    else keys.splice(idx, 1)
    planner.edit(keys)
    const old = list.scrollTop
    filter('keep')
    list.scrollTop = old
    updateCount()
  }
  function favorite(button) {
    const key = button.dataset.favorite
    plan.toggleFavorite(key)
    button.setAttribute('aria-pressed', String(plan.favorite(key)))
    button.title = plan.favorite(key) ? 'Убрать из избранного' : 'В избранное'
    updateCount()
    if (section === 'favorites' && !directory.hidden) {
      const old = list.scrollTop
      filter('fit')
      list.scrollTop = old
    }
  }
  let viaAlbum,
    photoSpot,
    group = 'all',
    place,
    mode,
    pose,
    preview
  const atGoal = () =>
    preview.here && preview.length + preview.approach < 4 && !preview.foot && mode === currentMode(pose)
  const clean = (s) => s.toLowerCase().replaceAll('ё', 'е').trim()
  const location = (p) =>
    p.story != null ? stops[p.story].where : p.key === 'car' ? 'Крепостная, 1А' : groups[p.group]
  function filter(reset) {
    for (const b of dialog.querySelectorAll('[data-group]'))
      b.setAttribute('aria-pressed', String(group === b.dataset.group))
    const terms = clean(search.value).split(/\s+/)
    const source = section === 'favorites' ? plan.favorites() : destinations
    const found = source.filter(
      (p) =>
        (group === 'all' || group === p.group) &&
        terms.every((t) => clean(p.title + ' ' + location(p) + ' ' + p.short).includes(t)),
    )
    const order = plan.keys
    list.innerHTML =
      found
        .map((p) => {
          const i = order.indexOf(p.key)
          const locked = i >= 0 && i < plan.count && !plan.complete
          const choice = picking ? (i < 0 ? symbol('plus') : '<i>' + (locked ? '✓' : i + 1) + '</i>') : ''
          return `<div class="placeChoice">
      <button class="spotRow" data-key="${p.key}" ${picking ? 'aria-pressed="' + (i >= 0) + '"' : ''} ${locked ? 'disabled' : ''}>
       <img width="72" height="52" alt="" src="${p.picture}"><span><b>${p.title}</b><span>${location(p)}</span></span>${choice}
      </button>${picking ? '' : favoriteButton(plan, p)}</div>`
        })
        .join('') ||
      (section === 'favorites' && !source.length
        ? '<div class="emptyStars"><h3>Здесь будут любимые места</h3><p>Нажмите на сердечко в списке мест или на карточке.</p><button id="findFavorites">Все места</button></div>'
        : '<p class="noPlaces">Здесь таких мест нет. Измените запрос или выберите «Все».</p>')
    list.scrollTop = 0
    show(found, pose, null, null, reset && found.length ? reset : 'home', picking ? order : [])
  }
  list.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.id === 'findFavorites') {
      changeSection('all')
      return
    }
    if (b.dataset.favorite) {
      favorite(b)
      return
    }
    if (b.dataset.key) {
      chooseItem(destinations.find((p) => p.key === b.dataset.key))
      if (picking) list.querySelector('[data-key="' + b.dataset.key + '"]')?.focus({ preventScroll: true })
    }
  }
  el('filters').onclick = (e) => {
    const id = e.target.dataset.group
    if (!id) return
    group = id
    filter(id === 'all' && !search.value ? 'home' : 'fit')
  }
  search.oninput = () => filter(search.value || group !== 'all' ? 'fit' : 'home')
  search.onkeydown = (e) => {
    if (e.key === 'Enter') list.querySelector('button')?.click()
  }
  function overview() {
    viaAlbum = false
    photoSpot = null
    el('openAlbum').hidden = false
    place = null
    card.hidden = true
    directory.hidden = false
    const planning = section === 'plan'
    for (const button of dialog.querySelectorAll('[data-section]'))
      button.setAttribute('aria-pressed', String(section === button.dataset.section))
    directory.querySelector('h2').textContent = planning
      ? 'Мой маршрут'
      : picking
        ? 'Выбор остановок'
        : 'Карта Анапы'
    el('walkSheet').hidden = !planning
    el('directoryTools').hidden = list.hidden = planning
    el('finishPicking').hidden = !picking
    footer.hidden = planning || picking
    updateCount()
    if (planning) {
      planner.render(pose)
      return
    }
    const old = list.scrollTop
    filter(search.value || group !== 'all' ? 'fit' : 'home')
    list.scrollTop = old
  }
  function select(item) {
    footer.hidden = false
    el('openAlbum').hidden = true
    place = item
    const entry =
      mapped &&
      {
        museum: ['museum', 'Войти в музей'],
        car: ['hotel', 'Номер отеля'],
        terrace: ['hall', 'Войти в кафе'],
      }[item.key]
    const active = currentMode(pose)
    mode = place[active] ? active : 'walk'
    directory.hidden = true
    card.hidden = false
    card.innerHTML = `<div class="cardBar"><button id="backList">${symbol('back')}${section === 'favorites' ? 'Избранное' : 'Все места'}</button>
      ${photoSpot ? '' : `<button id="appendWalk">${plan.keys.includes(item.key) ? 'В маршруте' : '+ В маршрут'}</button>${favoriteButton(plan, item)}`}</div>
     <div class="spotPhoto"><img alt="${item.title} в 3D-сцене" src="${item.picture}"><span>Вид в игре</span></div>
     <h2>${item.title}</h2><p>${item.text}</p>
     <div class="spotLinks">${entry ? '<button id="goInside">' + entry[1] + '</button>' : ''}${item.story != null ? '<button id="moreStory">Подробнее</button>' : ''}${photoLink(item)}</div>
     <div class="travelModes" role="group" aria-label="Способ передвижения">
       ${Object.entries(by)
         .filter(([id]) => mapped || id !== 'car')
         .map(
           ([id, title]) =>
             `<button data-ride="${id}" ${item[id] ? '' : 'disabled'}>${symbol(id)}${title}</button>`,
         )
         .join('')}
     </div>
     <div id="routePreview" aria-live="polite"></div>
     <button id="goRoute" class="sunAction"></button>
     <button id="goThere">${photoSpot ? 'К точке съёмки' : 'Переместиться сюда'}</button>`
    if (el('appendWalk')) {
      const star = card.querySelector('.heart')
      star.onclick = () => favorite(star)
      el('appendWalk').onclick = () => {
        if (!plan.keys.includes(item.key)) planner.edit([...plan.keys, item.key])
        changeSection('plan')
        el('pickStops')?.focus({ preventScroll: true })
      }
    }
    if (viaAlbum) el('backList').lastChild.textContent = 'К альбому'
    el('backList').onclick = () => {
      if (viaAlbum) {
        dialog.close()
        album.open()
        return
      }
      overview()
      el('closeAtlas').focus({ preventScroll: true })
    }
    if (entry)
      el('goInside').onclick = () => {
        dialog.close()
        ui.visits.free(entry[0])
      }
    if (el('moreStory'))
      el('moreStory').onclick = () => {
        dialog.close()
        ui.story(place.story, () => {
          open(photoSpot, item)
        })
      }
    if (el('oldPhotos')) el('oldPhotos').onclick = ui.showArchive
    for (const b of card.querySelectorAll('[data-ride]'))
      b.onclick = () => {
        mode = b.dataset.ride
        route()
      }
    el('goRoute').onclick = () => {
      if (!preview) return
      if (atGoal()) {
        dialog.close()
        if (photoSpot) album.shoot(photoSpot)
        else end()
        return
      }
      if (!launch(preview, photoSpot)) {
        el('routePreview').textContent = 'Сейчас выезд занят. Попробуйте ещё раз.'
        return
      }
      dialog.close()
    }
    el('goThere').onclick = () => {
      if (photoSpot) {
        dialog.close()
        album.shoot(photoSpot)
        return
      }
      end()
      nav.jump(place.key)
      dialog.close()
    }
    route()
    card.scrollTop = 0
    el('backList').focus({ preventScroll: true })
  }
  function route() {
    preview = itinerary(pose, place, mode)
    if (photoSpot) el('goThere').hidden = preview && atGoal()
    for (const b of card.querySelectorAll('[data-ride]'))
      b.setAttribute('aria-pressed', String(b.dataset.ride === mode))
    const help = el('routePreview'),
      btn = el('goRoute')
    btn.disabled = !preview
    if (preview) {
      const { origin, length, foot, approach } = preview
      const extra = foot ? ' + ' + metres(foot.length + foot.approach) + ' пешком' : ''
      const unavailable = foot
        ? 'Пунктиром показан пеший участок.'
        : !place.car && !place.bike
          ? 'Сюда можно добраться только пешком.'
          : mode === 'walk' && mapped && (!place.car || !place.bike)
            ? !place.car
              ? 'Сюда нет проезда на машине.'
              : 'Сюда нет велодорожки.'
            : ''
      help.innerHTML =
        `<b>${origin}</b> · ${metres(length + approach)}${extra}` +
        (unavailable ? `<span>${unavailable}</span>` : '')
      btn.textContent =
        mode === 'walk' ? 'Начать маршрут' : mode === 'bike' ? 'Поехать на велосипеде' : 'Сесть за руль'
      if (preview.here) btn.textContent = 'Вести отсюда'
      if (atGoal()) {
        help.textContent = 'Вы уже на месте.'
        btn.textContent = photoSpot ? 'Снять открытку' : 'Вернуться в город'
      }
    } else {
      btn.textContent = 'Нет маршрута'
      help.textContent = 'Выберите другой способ передвижения.'
    }
    show([place], pose, place, preview, 'fit')
  }
  function open(spot, restore) {
    nav.clear()
    nav.stopPick()
    pose = nav.pose
    group = 'all'
    section = 'all'
    picking = false
    search.value = ''
    const trip = getTrip()
    updateCount()
    const mini = el('toggleCompass')
    mini.hidden = pose.mode !== 'walk'
    mini.textContent = el('compass').hidden ? 'Показать мини-карту' : 'Скрыть мини-карту'
    dialog.showModal()
    viaAlbum = !!spot?.place
    photoSpot = viaAlbum ? spot : restore ? null : trip?.photo
    if (photoSpot) select(photoSpot.place)
    else if (restore) select(restore)
    else if (trip?.custom || spot === 'route') changeSection('plan')
    else if (trip?.journey) select(trip.journey.place)
    else {
      overview()
      list.scrollTop = 0
    }
  }
  el('toggleCompass').onclick = () => {
    toggle(el('compass').hidden)
    dialog.close()
  }
  el('cancelJourney').onclick = () => {
    personal.saveWalk()
    end()
    dialog.close()
  }
  el('openAlbum').onclick = () => {
    const fromMap = dialog.open
    dialog.close()
    album.open(fromMap ? () => open() : null)
  }
  el('morePlan').onclick = () => {
    dialog.close()
    openPlan()
  }
  el('closeAtlas').onclick = () => dialog.close()
  dialog.addEventListener('keydown', (e) => {
    e.stopPropagation()
    if (e.key === 'Escape' && picking) {
      e.preventDefault()
      changeSection('plan')
      return
    }
    if (e.key === 'Escape' && place) {
      e.preventDefault()
      overview()
      el('closeAtlas').focus({ preventScroll: true })
    }
  })
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close()
  }
  return open
}
