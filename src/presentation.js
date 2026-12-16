import { connectMenu } from './menus.js'
import { orbitCar } from './car-view.js'
import { mapped } from './geography.js'
import { icon } from './ui.js'
import { wordmark } from './wordmark.js'
import { clamp } from './site.js'
import { stops, duration, indexOfStop, tourCamera } from './tour.js'

export function presentation(params, canvas, nav, ui) {
  const el = (id) => document.getElementById(id)
  const hud = el('hud'),
    loader = el('loading'),
    clean = hud.hidden
  const root = document.createElement('section')
  root.id = 'showcase'
  root.hidden = true
  const option = (id, symbol, label, detail) =>
    `<button id="${id}">${icon(symbol)}<span><b>${label}</b><span>${detail}</span></span>${icon('next')}</button>`
  root.innerHTML = `
 <div id="cover">
   <div class="studio">${el('brand').querySelector('svg').outerHTML} Anapa AI Lab</div>
   <div class="coverBody">
    <h1 aria-label="Анапа. Красиво">${wordmark}</h1>
    <div class="coverButtons">
     <button class="sunny" id="startWalk">Начать прогулку<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16l-7-7m7 7-7 7"/></svg></button>
     <button id="moreModes">Другие режимы</button>
    </div>
   </div>
   <dialog id="modes" class="choices" aria-labelledby="modesTitle">
    <div class="choicesHeading"><h2 id="modesTitle">Другие режимы</h2><button aria-label="Закрыть">${icon('close')}</button></div>
    ${option('fromLight', 'pin', 'С начала у маяка', 'Начать новую прогулку пешком')}
    ${option('mapMode', 'pin', 'Карта и маршруты', 'Выбрать место и построить маршрут')}
    ${mapped ? option('excursionMode', 'excursion', 'Экскурсии', 'Зайти в отель, музей и кафе') : ''}
    ${option('albumMode', 'photo', 'Открытки из Анапы', 'Собрать свою серию снимков города')}
    ${option('demo', 'play', 'Обзорный тур', mapped ? 'Увидеть город за минуту' : 'Посмотреть окрестности маяка')}
    ${mapped ? option('parked', 'car', 'Москвич-412', 'Вернуться к машине и сесть за руль') : ''}
    ${option('byBike', 'bike', 'Велосипед', 'Вернуться к велосипеду')}
    ${option('panorama', 'panorama', 'Панорама 360°', 'Осмотреться с разных точек')}
    ${option('browse', 'cube', 'Город сверху', 'Вращать и приближать миниатюру')}
   </dialog>
 </div>
 <div id="screening">
   <button id="endShow">${icon('back')}К началу</button>
   <div class="caption">
    <small id="showType"></small>
    <h2 id="stopTitle" aria-live="polite"></h2>
    <div id="segments"></div>
    <div class="transport">
     <button id="prevStop" aria-label="Предыдущая точка">${icon('prev')}</button>
     <button id="playShow" class="sunny"></button>
     <button id="nextStop" aria-label="Следующая точка">${icon('next')}</button>
     <button id="exploreSpot">${icon('fly')}В полёт</button>
    </div>
   </div>
 </div>
 <button id="showSound"></button>
 ${hud.querySelector('.credit')?.outerHTML || ''}`
  document.body.append(root)
  const modes = el('modes')
  connectMenu(el('moreModes'), modes)
  el('mapMode').onclick = () => {
    display('')
    el('chart').click()
  }
  if (mapped)
    el('excursionMode').onclick = () => {
      display('')
      el('excursions').click()
    }
  el('albumMode').onclick = () => {
    display('')
    el('openAlbum').click()
  }
  el('byBike').onclick = () => {
    display('')
    el('toBike').click()
  }
  const inspect = el('inspectCar')
  const inspecting = () => mode === 'moskvich'
  inspect.onclick = () => {
    if (!inspect.hidden) display('moskvich')
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const points = new Map()
  let mode = '',
    index = 0,
    seconds = 0,
    paused = false,
    finished = false,
    sample,
    pose,
    yaw = 0,
    pitch = 0,
    fov = 60,
    signature = '',
    loaded = false
  const bars = stops.map(([, title], n) => {
    const b = document.createElement('button')
    b.title = title
    b.setAttribute('aria-label', title)
    b.onclick = () => jump(n)
    el('segments').append(b)
    return b
  })
  function sound() {
    const src = el('volume')
    el('showSound').innerHTML =
      src.querySelector('svg').outerHTML +
      (mode === 'start'
        ? src.getAttribute('aria-pressed') === 'true'
          ? 'Звук включён'
          : 'Звук выключен'
        : '')
    el('showSound').setAttribute('aria-label', src.getAttribute('aria-label'))
  }
  el('showSound').onclick = () => {
    el('volume').click()
    sound()
  }
  function status() {
    const label = finished
      ? 'Смотреть снова'
      : paused
        ? mode === 'panorama'
          ? 'Вращать панораму'
          : inspecting()
            ? 'Возобновить осмотр'
            : 'Продолжить'
        : 'Пауза'
    const b = el('playShow')
    b.classList.toggle('replay', finished)
    b.title = label
    b.setAttribute('aria-label', label)
    b.innerHTML = icon(finished ? 'restart' : paused ? 'play' : 'pause')
    el('showType').textContent = inspecting()
      ? 'Осмотр 360°'
      : finished
        ? 'Тур завершён'
        : (mode === 'panorama' ? 'Панорама 360°' : 'Обзорный тур') +
          '  ·  ' +
          (index + 1) +
          ' / ' +
          stops.length
  }
  function jump(n) {
    index = (n + stops.length) % stops.length
    seconds = 0
    finished = false
    const a = sample(index, 0, mode === 'panorama')
    yaw = a.yaw
    pitch = a.pitch
    fov = a.fov
    pose = a
    el('stopTitle').textContent = stops[index][1]
    bars.forEach((b, i) => {
      b.setAttribute('aria-current', String(i === index))
      b.style.setProperty('--progress', i < index || (i === index && mode === 'panorama') ? '100%' : '0%')
    })
    status()
    if (!reduced.matches && loaded) canvas.animate([{ opacity: 0.32 }, { opacity: 1 }], { duration: 420 })
  }
  function toggle() {
    if (finished) {
      paused = false
      jump(0)
    } else {
      paused = !paused
      status()
    }
  }
  function display(next, spot) {
    if (modes.open) modes.close()
    const last = mode
    points.clear()
    mode = next
    root.hidden = !mode || clean
    root.dataset.show = mode
    document.body.classList.toggle('showing', !!mode)
    hud.inert = !!mode
    hud.classList.toggle('behindShow', !!mode)
    el('cover').hidden = mode !== 'start'
    el('screening').hidden = mode === 'start'
    if (!mode) {
      pose = null
      canvas.style.cursor = 'grab'
      if (last && !clean) el(last === 'moskvich' ? 'inspectCar' : 'brand').focus({ preventScroll: true })
      return
    }
    const car = inspecting()
    el('endShow').innerHTML = icon('back') + (car ? 'К машине' : 'К началу')
    el('segments').hidden = car
    el('exploreSpot').innerHTML = car ? icon('car') + 'За руль' : icon('fly') + 'В полёт'
    el('prevStop').setAttribute('aria-label', car ? 'Повернуть влево' : 'Предыдущая точка')
    el('nextStop').setAttribute('aria-label', car ? 'Повернуть вправо' : 'Следующая точка')
    if (car) {
      nav.inspectCar()
      yaw = 2.37
      pitch = -0.19
      fov = 60
      finished = false
      paused = reduced.matches
      el('stopTitle').textContent = 'Москвич-412'
      status()
    } else if (!last || mode === 'start') {
      el('endTrip')?.click()
      nav.resetOverview()
      el('startWalk').firstChild.textContent = nav.canResume ? 'Продолжить' : 'Начать прогулку'
      el('fromLight').hidden = !nav.canResume
    }
    sound()
    canvas.style.cursor = mode === 'demo' ? 'default' : 'grab'
    if (!car && mode !== 'start') {
      sample = tourCamera(...nav.tourEndpoints())
      signature = innerWidth + 'x' + innerHeight
      paused = mode === 'panorama' && reduced.matches
      jump(indexOfStop(spot))
    }
    if (loaded && !clean) el(mode === 'start' ? 'startWalk' : 'playShow').focus({ preventScroll: true })
  }
  function frame(dt) {
    if (!mode || mode === 'start') return
    if (inspecting()) {
      if (!paused && !document.hidden) yaw += (Math.min(0.15, dt) * Math.PI) / 16
      pose = orbitCar(yaw, pitch, fov / 60, innerWidth / innerHeight)
      return pose
    }
    if (signature !== innerWidth + 'x' + innerHeight) {
      signature = innerWidth + 'x' + innerHeight
      sample = tourCamera(...nav.tourEndpoints())
      if (mode === 'panorama') pose = sample(index, 0, true)
    }
    if (mode === 'demo') {
      if (!paused && !document.hidden) {
        seconds += Math.min(0.25, dt)
        if (seconds >= duration) {
          if (index === stops.length - 1) {
            seconds = duration
            finished = paused = true
            status()
          } else jump(index + 1)
        }
        bars[index].style.setProperty('--progress', (seconds / duration) * 100 + '%')
      }
      pose = sample(index, seconds / duration)
    } else {
      if (!paused && !document.hidden) yaw += (Math.min(dt, 0.2) * Math.PI) / 30
      pose = { ...pose, yaw, pitch, fov }
    }
    return pose
  }
  el('brand').onclick = () => display('start')
  hud.addEventListener('click', (e) => {
    if (!e.target.closest('#showStart')) return
    el('panel').close()
    display('start')
  })
  if (mapped)
    el('parked').onclick = () => {
      display('')
      nav.parked()
    }
  el('startWalk').onclick = () => {
    display('')
    if (!nav.resume()) el('walk').click()
  }
  el('fromLight').onclick = () => {
    display('')
    el('walk').click()
  }
  el('browse').onclick = () => display('')
  el('demo').onclick = () => display('demo')
  el('panorama').onclick = () => display('panorama')
  el('endShow').onclick = () => display(inspecting() ? '' : 'start')
  el('prevStop').onclick = () => (inspecting() ? rotate(Math.PI / 4, 0) : jump(index - 1))
  el('nextStop').onclick = () => (inspecting() ? rotate(-Math.PI / 4, 0) : jump(index + 1))
  el('playShow').onclick = toggle
  el('exploreSpot').onclick = () => {
    if (inspecting()) {
      display('')
      nav.boardCar()
      return
    }
    const a = pose
    display('')
    nav.explore(a)
  }

  function manual() {
    if (!paused) {
      paused = true
      status()
    }
  }
  function rotate(dx, dy) {
    manual()
    yaw += dx
    pitch = inspecting() ? clamp(pitch + dy, -0.36, 0.045) : clamp(pitch + dy, -1.47, 1.47)
  }
  function zoom(scale) {
    manual()
    fov = clamp(fov * scale, 24, 85)
  }
  window.addEventListener(
    'keydown',
    (e) => {
      if (modes.open || !mode || e.ctrlKey || e.altKey || e.metaKey || e.key === 'Tab') return
      if (mode === 'start' && ['KeyF', 'KeyM', 'KeyV'].includes(e.code)) {
        display('')
        return
      }
      e.stopImmediatePropagation()
      if (e.key === 'Escape') {
        e.preventDefault()
        if (!e.repeat) display(mode === 'start' || inspecting() ? '' : 'start')
      } else if (inspecting() && e.code === 'KeyE') {
        e.preventDefault()
        if (!e.repeat) el('exploreSpot').click()
      } else if (mode === 'start') {
        if (e.key === 'Enter' && e.target === document.body && !e.repeat) el('startWalk').click()
      } else if (e.code === 'Space' && (!e.target.closest('button') || e.target === el('playShow'))) {
        e.preventDefault()
        if (!e.repeat) toggle()
      } else if (e.key.startsWith('Arrow')) {
        e.preventDefault()
        const sign = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1
        if (mode === 'demo') {
          if (!e.repeat) jump(index + sign)
        } else if (['ArrowRight', 'ArrowLeft'].includes(e.key)) rotate(-sign * 0.09, 0)
        else rotate(0, -sign * 0.06)
      }
    },
    true,
  )
  const span = () => {
    const [a, b] = points.values()
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y))
  }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      if (!mode) return
      if (mode === 'start') {
        display('')
        return
      }
      e.stopImmediatePropagation()
      if (mode !== 'panorama' && !inspecting()) return
      canvas.setPointerCapture(e.pointerId)
      points.set(e.pointerId, { x: e.clientX, y: e.clientY })
      manual()
    },
    true,
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      if (!mode) return
      e.stopImmediatePropagation()
      const p = points.get(e.pointerId)
      if (!p) return
      const pinch = points.size === 2 ? span() : 0
      if (points.size === 1) rotate((p.x - e.clientX) * fov * 0.000069, (p.y - e.clientY) * fov * 0.000069)
      p.x = e.clientX
      p.y = e.clientY
      if (pinch) zoom(pinch / span())
    },
    true,
  )
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    canvas.addEventListener(
      event,
      (e) => {
        points.delete(e.pointerId)
        if (mode) e.stopImmediatePropagation()
      },
      true,
    )
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!mode) return
      if (mode === 'start') {
        display('')
        return
      }
      e.preventDefault()
      e.stopImmediatePropagation()
      if (mode === 'panorama' || inspecting()) zoom(Math.exp(0.001 * e.deltaY))
    },
    { capture: true, passive: false },
  )
  const view = params.get('view')
  if ((mapped && view === 'moskvich') || view === 'demo' || view === 'panorama')
    display(view, params.get('spot'))
  else if (
    !clean &&
    (!view || view === 'start') &&
    !['map', 'route', 'album', 'tour', 'visit', 'excursion', 'archive', 'spot'].some((k) => params.has(k))
  )
    display('start')
  return {
    get active() {
      return !!mode
    },
    get state() {
      return { mode, index, paused, seconds, finished, yaw, pitch, fov }
    },
    ready() {
      if (loaded) return
      loaded = true
      loader.remove()
    },
    frame,
  }
}
