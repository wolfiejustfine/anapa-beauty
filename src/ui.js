import { connectMenu } from './menus.js'
import { viewpoints } from './free-flight.js'
import { story } from './stories.js'
import { mapped } from './geography.js'
import { skyPanel } from './sky-panel.js'
const paths = {
  excursion: 'M3 9h18L12 3 3 9ZM5 12v6m4-6v6m6-6v6m4-6v6M3 21h18',
  photo: 'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  play: 'M7 4L20 12 7 20Z',
  pause: 'M8 5v14M16 5v14',
  next: 'M9 5l7 7-7 7',
  prev: 'M15 5l-7 7 7 7',
  restart: 'M3 11a9 9 0 1 1 3 8M3 4v7h7',
  panorama: 'M4 17c-4-2-3-7 8-7s12 5 8 7M7 14l-3 3 4 2 M12 2v5M9 4.5h6M12 14v7',
  cube: 'M12 2l9 5v10l-9 5-9-5V7z M3 7l9 5 9-5M12 12v10',

  radio:
    'M4 8h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2L18 2 M15 12h4 M15 16h4 M11 14.5a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  car: 'M3 11l2.4-5.2Q6 5 7 5h10q1 0 1.6.8L21 11v7H3zM3 11h18M6 14.5h2M16 14.5h2M5 18v2M19 18v2',
  turn: 'M6 10V8a6 6 0 0 1 12 0v12M2 7l4 4 4-4',
  fly: 'M3 10L21 3l-7 18-3-8-8-3zM11 13L21 3',
  up: 'M5 11l7-7 7 7M12 5v15',
  down: 'M5 13l7 7 7-7M12 19V4',
  height: 'M7 4h10M7 20h10M9 10l3-3 3 3M9 14l3 3 3-3',
  bike: 'M9 16a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 1 1 7.6 0 M22.6 16a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 1 1 7.6 0 M5.2 16l4-8 3.3 8H5.2L9 9h7l-3.5 7 M19 16L15 5h-3 M7 6h4',
  bell: 'M4 16h16l-2-3V9a6 6 0 0 0-12 0v4z M10 19q2 3 4 0M12 3V2',
  walk: 'M14 4a1.6 1.6 0 1 1-3.2 0A1.6 1.6 0 1 1 14 4 M5 13l1-4 5-2 4 5 4 1 M12 8l-2 7-5 6 M10 14l5 2 2 6',
  pin: 'M19 10Q19 15 12 22Q5 15 5 10a7 7 0 1 1 14 0M14 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  person: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21v-2a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v2z',
  eye: 'M2 12Q12 -3 22 12Q12 27 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  back: 'M20 12H4l7-7M4 12l7 7',
  settings: 'M3 7h3m4 0h11M3 17h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  menu: 'M4 6h16M4 12h16M4 18h16',
  sound: 'M3 9h4l5-4v14l-5-4H3z M16 9q3 3 0 6M19 6q6 6 0 12',
  mute: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6M16 15l6-6',
  close: 'M5 5l14 14M19 5L5 19',
}
export const icon = (k) =>
  '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg>'
export function interfaceUI(params, sound, quality, sky, showArchive) {
  const el = (id) => document.getElementById(id),
    hud = el('hud')
  hud.innerHTML = `<header><button id="brand" type="button" aria-label="Анапа. Красиво — на стартовый экран"><svg viewBox="0 0 42 46" width="43" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 36q5-4 11 0t12 0 11 0M4 42q5-4 11 0t12 0 11 0M14 32l3-17h8l3 17M14 15h14M17 12V8h8v4M15 8l6-5 6 5M21 3V1M5 8l7 2M30 10l7-2M6 17l6-3M30 14l6 3"/><path fill="currentColor" d="M17 19h8l1 4H16zM16 28h10l1 3H15z"/></svg><span>Анапа. <i>Красиво</i></span></button>
 <button id="back">${icon('back')}Город сверху</button><div class="tools"><button id="menu">${icon('menu')}Меню</button></div></header>
 ${mapped ? '<a class="credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>' : ''}<nav id="nav"><button id="walk" class="main">${icon('walk')}Прогулка</button><button id="pick">${icon('pin')}Выбрать точку</button></nav>
 <button id="fly" class="round" title="Свободный полёт (F)" aria-keyshortcuts="F" aria-label="Свободный полёт">${icon('fly')}</button>
 <div id="flightBar">
 <label id="flyPlaces">${icon('fly')}<select id="flySpot" aria-label="Перейти к ориентиру"><option value="" disabled selected>Ориентиры</option>${viewpoints.map(([key, title]) => '<option value="' + key + '">' + title + '</option>').join('')}</select></label>
 <span id="altimeter" title="Высота над уровнем моря">${icon('height')}<b id="flyHeight"></b></span>
 <button id="flySpeed" title="Изменить скорость полёта" aria-label="Изменить скорость полёта">1×</button><button id="land" aria-pressed="false" title="Выбрать точку для прогулки (G)" aria-keyshortcuts="G">${icon('walk')}<span>Пешком</span></button></div>
 <div id="flightLift"><button id="ascend" aria-label="Подняться" title="Подняться (E)">${icon('up')}<kbd>E</kbd></button><button id="descend" aria-label="Снизиться" title="Снизиться (Q)">${icon('down')}<kbd>Q</kbd></button></div>
 <div id="flyHint"></div>
 <button id="toBike" class="round" title="К велосипеду" aria-label="К велосипеду">${icon('bike')}</button>
 ${
   mapped
     ? `<button id="toCar" class="round" title="К «Москвичу-412»" aria-label="К «Москвичу-412»">${icon('car')}</button>
 <div id="dash" hidden><button id="carRead" aria-haspopup="dialog" title="Режим вождения и возврат на стоянку"><b id="carSpeed">0</b> км/ч <span id="carLabel"><span id="carStreet"></span><span id="carMode"></span></span>${icon('down')}</button>
 <button class="round" id="carRadio" title="Радио «Маяк» (T)" aria-label="Радио «Маяк»" aria-keyshortcuts="T" aria-pressed="false">${icon('radio')}</button>
 <button id="carPark" class="round" aria-keyshortcuts="P" title="Стояночный тормоз (P)" aria-label="Стояночный тормоз" aria-pressed="false">P</button>
 <button class="round" id="carTurn" title="Развернуться (R)" aria-label="Развернуться">${icon('turn')}</button>
 <button id="carBrake" title="Тормоз (Пробел)">Тормоз</button></div><div id="carTip" hidden></div>`
     : ''
 }
 <div id="ridePanel" hidden><div id="meter">${icon('bike')}<b id="speed"></b><span>км/ч</span><span id="trip"></span></div>
 <button id="bell" class="round" title="Позвонить (B)" aria-keyshortcuts="B" aria-label="Позвонить">${icon('bell')}</button></div>
 <div id="rideTip" hidden></div>
 <button id="person" class="round" aria-keyshortcuts="V"></button><div id="stick"><i></i></div><button id="inspectCar" hidden>${icon('panorama')}Осмотреть 360°</button><button id="info" class="main">О маяке <kbd>E</kbd></button>
 <dialog id="actions" class="choices" aria-labelledby="menuTitle">
 <div class="choicesHeading"><h2 id="menuTitle">Меню</h2><button aria-label="Закрыть">${icon('close')}</button></div>
 <div id="sceneTools"></div>
 <div id="preferences">
 <button id="volume" data-keep-open aria-label="Выключить звук" aria-pressed="true">${icon('sound')}Звук<span>Вкл</span></button>
 <button id="wardrobe">${icon('person')}Мой персонаж</button>
 <button id="settings">${icon('settings')}Настройки и управление</button>
 <button id="showStart">${icon('back')}На стартовый экран</button>
 </div></dialog>
 <dialog id="panel"><button id="close" aria-label="Закрыть">${icon('close')}</button><article></article></dialog>`
  if (params.get('clean') === '1') hud.hidden = true
  let missUntil = 0
  const dlg = el('panel'),
    article = dlg.querySelector('article')
  let manualMode = true
  let act,
    mode,
    helpUntil = 0
  const weather = skyPanel(hud, sky, () => act?.clear())
  connectMenu(el('menu'), el('actions'), weather.hide)
  function open(markup) {
    weather.hide()
    act.clear()
    article.innerHTML = markup
    dlg.scrollTop = 0
    dlg.showModal()
  }
  const info = () => {
    open(
      `<small>ВЫСОКИЙ БЕРЕГ</small><h2>Анапский маяк</h2><p><b>1898</b> · На мысе, на месте древнего кургана, заложили первый маяк.</p><p><b>20 октября 1909</b> · В каменной башне впервые зажгли огонь. Во время Великой Отечественной войны маяк был разрушен.</p><p><b>1955</b> · На берегу появилась знакомая восьмигранная башня. Её можно узнать по трём тёмным полосам. Центр огня находится в 43 метрах над морем.</p><p><a href="https://opac.liart.ru/record/307/52534c415c4249424c5c30303030323830373436" target="_blank" rel="noopener">Открытка 1920-х годов в каталоге РГБИ ↗</a></p><div class="card-actions"><button id="guideLight">Рассказ гида</button>${mapped ? '<button id="oldLight">Тогда и сейчас</button>' : ''}</div><footer><a href="https://www.culture.ru/institutes/13913/mayak-v-anape" target="_blank" rel="noopener">Культура.РФ ↗</a> · <a href="https://anapa-kraeved.ucoz.ru/fleshknigi/raznoe1/g.a-poladjanc_anapskij_majak.pdf#page=5" target="_blank" rel="noopener">Г. А. Поладянц, «Анапский маяк» ↗</a></footer>`,
    )
    if (mapped) el('oldLight').onclick = showArchive
    el('guideLight').onclick = () => story(1, open, dlg, null, act.enter, showArchive)
  }
  el('close').onclick = () => dlg.close()
  dlg.onclick = (e) => {
    if (e.target === dlg) dlg.close()
  }
  el('volume').onclick = () => {
    let on = sound.toggle()
    el('volume').innerHTML = icon(on ? 'sound' : 'mute') + 'Звук<span>' + (on ? 'Вкл' : 'Выкл') + '</span>'
    el('volume').setAttribute('aria-pressed', String(on))
    el('volume').ariaLabel = on ? 'Выключить звук' : 'Включить звук'
  }
  el('settings').onclick = () => {
    open(
      `<small>Анапа. Красиво · 1.6.0</small><h2>Настройки</h2>
      <section class="settingsBody">
        <label class="layout">Планировка<select id="layout"><option value="art">По концепту</option><option value="geo">По карте</option></select></label><label>Графика<select id="quality"><option value="0">Экономичная</option><option value="1">Стандартная</option><option value="2">Высокая</option></select></label>${mode === 'mini' ? '<button id="home">Исходный ракурс</button>' : ''}
        <p>${act.storage() ? 'Прогулка сохраняется в этом браузере отдельно для каждой планировки.' : 'Хранилище недоступно. Прогулка сохранится только до закрытия страницы.'}</p>
        <details><summary>Как управлять</summary><p>${mode === 'free' ? 'WASD или джойстик перемещают камеру по горизонтали. E — вверх, Q — вниз. Shift ускоряет полёт. Мышь, палец или стрелки меняют направление взгляда. Колесо и щипок меняют угол обзора. Высота указана над морем. Кнопка × меняет скорость. Через «Ориентиры» можно сразу перейти к другой точке. Для прогулки нажмите «Пешком» или G и выберите свободное место на подсвеченной поверхности. Велосипед и машина останутся на месте. F или Esc возвращают к исходному виду без перехода.' : mode === 'mini' ? 'Вращайте вид одним пальцем или мышью. Для перемещения используйте два пальца или правую кнопку. Для масштаба — щипок или колесо. Для свободного полёта откройте «Меню» или нажмите F.' : 'Идите с помощью WASD, стрелок или джойстика. Можно переходить улицы и гулять по открытым участкам вне тротуаров. Для обзора ведите пальцем или тяните мышью. Вид камеры меняется в меню или клавишей V. Колесо или щипок меняют расстояние до персонажа. В разделе «Мой персонаж» можно выбрать внешность и положение камеры. Для бега удерживайте Shift или тяните джойстик за край. E — воспользоваться транспортом, присесть на скамейку или встать. Вернуться к транспорту можно через меню. На велосипеде W — разгон, A и D — поворот, S или пробел — тормоз, B — звонок. На телефоне потяните джойстик вниз для торможения. M — мини-карта. F — свободный полёт. Esc — назад.'}</p></details>
        ${mapped ? '<details><summary>За рулём «Москвича»</summary><p>В начале прогулки «Москвич-412» стоит на Крепостной. Вернуться к нему можно через меню. Нажмите E у машины, чтобы сесть, или после остановки, чтобы выйти. W — газ, S — тормоз и задний ход, A и D — поворот. Можно использовать стрелки. Нажмите на скорость, чтобы выбрать режим. T — радио. P — стояночный тормоз. Shift — медленный ход. При движении назад в ручном режиме включается разметка парковки на внешней камере. Пробел — тормоз, V — смена камеры, R — разворот после остановки. На телефоне используйте джойстик и кнопки.</p></details>' : ''}
        <details><summary>О проекте</summary><p>${mapped ? 'Линии берега и улиц взяты из OpenStreetMap. Высоты и внешний вид домов приблизительны.' : 'Художественная реконструкция Высокого берега у Анапского маяка.'}</p></details>
      </section>
      <footer>Создано Аланом Кодзаевым · Anapa AI Lab</footer>`,
    )
    el('layout').value = mapped ? 'geo' : 'art'
    el('layout').onchange = (e) => {
      const url = new URL(location.href)
      url.searchParams.delete('map')
      url.searchParams.delete('visit')
      url.searchParams.delete('excursion')
      url.searchParams.delete('tour')
      url.searchParams.delete('archive')
      url.searchParams.set('layout', e.target.value)
      url.searchParams.set('view', mode === 'free' ? 'fly' : mode === 'mini' ? 'miniature' : 'promenade')
      sky.write(url)
      location.assign(url)
    }
    el('quality').value = quality.get()
    el('quality').onchange = (e) => quality.set(+e.target.value)
    if (el('home'))
      el('home').onclick = () => {
        act.home()
        dlg.close()
      }
  }
  return {
    open,
    stick: el('stick'),
    refresh: weather.refresh,
    room(room) {
      hud.dataset.room = room
      el('back').innerHTML =
        icon('back') +
        (room === 'museum'
          ? 'Выйти из музея'
          : room === 'hotel'
            ? 'Выйти из отеля'
            : room
              ? 'Выйти из кафе'
              : 'Город сверху')
    },
    busy: () =>
      el('atlas')?.open ||
      el('album')?.open ||
      el('actions').open ||
      dlg.open ||
      weather.open() ||
      el('guide')?.open ||
      el('archive')?.open ||
      el('puzzle')?.open,
    info,
    showArchive,
    story: (index, back) => story(index, open, dlg, back, act.enter, showArchive),
    person(third) {
      const btn = el('person')
      btn.innerHTML = icon(third ? 'eye' : 'person')
      btn.ariaLabel = third ? 'Вид от первого лица' : 'Вид от третьего лица'
      btn.append(btn.ariaLabel)
      btn.title = btn.ariaLabel + ' (V)'
    },
    driving(car) {
      if (!mapped) return
      hud.classList.toggle('driving', !!car)
      el('dash').hidden = !car
      const tip = el('carTip')
      if (!car) {
        tip.hidden = true
        return
      }
      const speed = String(Math.round(Math.abs(car.speed) * 3.6))
      if (el('carSpeed').textContent !== speed) el('carSpeed').textContent = speed
      const street = (car.speed < -0.1 ? 'R · ' : '') + car.street
      if (el('carStreet').textContent !== street) el('carStreet').textContent = street
      manualMode = car.manual
      const park = el('carPark')
      if ((park.getAttribute('aria-pressed') === 'true') !== car.handbrake)
        park.setAttribute('aria-pressed', String(car.handbrake))
      const steering = car.handbrake
        ? 'Стоянка'
        : car.creep
          ? 'Медленно'
          : car.manual
            ? 'Вручную'
            : 'По маршруту'
      if (el('carMode').textContent !== steering) el('carMode').textContent = steering
      el('carTurn').hidden = (!car.manual && car.entry) || Math.abs(car.speed) > 0.12
      const radio = el('carRadio')
      if ((radio.getAttribute('aria-pressed') === 'true') !== sound.radioOn)
        radio.setAttribute('aria-pressed', String(sound.radioOn))
      el('carBrake').classList.toggle('pressed', car.braking && Math.abs(car.speed) > 0.1)
      const touch = matchMedia('(pointer:coarse)').matches
      const msg =
        car.reason ||
        (car.handbrake ? 'Нажмите P, чтобы снять со стояночного тормоза' : '') ||
        (car.manual && car.x > 60 && car.x < 77 && Math.abs(car.z + 31) < 3 && Math.sin(car.yaw) > 0.87
          ? '← ул. Кирова · ↑ Прямо · ул. Протапова →'
          : car.meters < 5
            ? touch
              ? car.manual
                ? 'Джойстик — ход и руль'
                : 'Джойстик — ход · Повороты авто'
              : car.manual
                ? 'WASD или стрелки · V — вид · T — радио'
                : 'W / S — ход · Повороты авто'
            : !car.entry && Math.abs(car.speed) < 0.12
              ? touch
                ? 'Стрелка — разворот'
                : 'Разворот · R'
              : '')
      tip.classList.toggle('blocked', Boolean(car.reason))
      tip.hidden = !msg
      if (tip.textContent !== msg) tip.textContent = msg
    },
    near(label, seated, bike, ringUntil, alertUntil, parked = false) {
      const now = performance.now(),
        show = bike.riding || label === 'Сесть на велосипед'
      hud.classList.toggle('cycling', bike.riding)
      el('ridePanel').hidden = !show
      el('meter').hidden = !bike.riding
      el('bell').classList.toggle('ringing', now < ringUntil)
      if (bike.riding) {
        const speed = String(Math.round(3.6 * bike.speed)),
          trip = Math.floor(bike.meters) + ' м'
        if (el('speed').textContent !== speed) el('speed').textContent = speed
        if (el('trip').textContent !== trip) el('trip').textContent = trip
      }
      const tip = el('rideTip')
      const msg =
        now < alertUntil
          ? 'Рядом тесно. Попробуйте ещё раз'
          : bike.riding
            ? bike.reason ||
              (bike.meters < 1
                ? matchMedia('(pointer:coarse)').matches
                  ? 'Вперёд — разгон · Назад — тормоз'
                  : 'W — ехать · A/D — руль · S — тормоз'
                : '')
            : ''
      tip.hidden = !msg
      if (tip.textContent !== msg) tip.textContent = msg
      el('fly').hidden = seated
      el('person').hidden = false
      const btn = el('info')
      btn.hidden = !label
      el('inspectCar').hidden = !parked || label !== 'Сесть в «Москвич»'
      if (label && label !== btn.dataset.action) {
        btn.dataset.action = label
        btn.innerHTML = label + ' <kbd>E</kbd>'
      }
      el('stick').hidden = seated
    },
    miss() {
      missUntil = performance.now() + 1600
    },
    telemetry(state) {
      const height = Math.round(state.altitude) + ' м'
      if (el('flyHeight').textContent !== height) el('flyHeight').textContent = height
      const msg =
        el('land').getAttribute('aria-pressed') === 'true'
          ? performance.now() < missUntil
            ? 'Здесь пройти нельзя. Выберите другое место'
            : 'Нажмите на свободное место в бирюзовой зоне'
          : state.limit ||
            (performance.now() < helpUntil
              ? matchMedia('(pointer:coarse)').matches
                ? 'Джойстик — полёт · Жест — обзор'
                : 'WASD — полёт · E / Q — высота · Shift — быстрее'
              : '')
      if (el('flyHint').textContent !== msg) el('flyHint').textContent = msg
    },
    actions(a) {
      act = a
      el('wardrobe').onclick = () => a.wardrobe(open)
      el('fly').onclick = () => a.fly()
      el('land').onclick = a.land
      el('flySpot').onchange = (e) => {
        const id = e.target.value
        e.target.selectedIndex = 0
        e.target.blur()
        a.fly(id)
      }
      const speeds = [1, 3, 0.35]
      let gear = 0
      el('flySpeed').onclick = (e) => {
        gear = (gear + 1) % speeds.length
        a.rate(speeds[gear])
        e.currentTarget.textContent = String(speeds[gear]).replace('.', ',') + '×'
      }
      for (const [id, direction] of [
        ['ascend', 1],
        ['descend', -1],
      ]) {
        const button = el(id)
        button.onpointerdown = (e) => {
          button.setPointerCapture(e.pointerId)
          a.altitude(direction)
        }
        button.onlostpointercapture = () => a.altitude(0)
        button.onclick = (e) => {
          if (!e.detail) {
            a.altitude(direction)
            a.altitude(0)
          }
        }
      }
      el('walk').onclick = a.go
      el('pick').onclick = a.pick
      el('person').onclick = a.changeView
      el('bell').onclick = a.bell
      el('toBike').onclick = a.toBike
      if (mapped) {
        el('toCar').onclick = a.toCar
        el('carPark').onclick = a.park
        el('carTurn').onclick = a.turnCar
        el('carRadio').onclick = () => sound.toggleRadio()
        el('carRead').onclick = () => {
          const manual = manualMode
          open(`<small>МОСКВИЧ-412</small><h2>Вождение</h2>
          <div class="driveOptions">
          <button id="manualDrive" aria-pressed="${manual}"><b>Ручное управление</b><span>Поворачивайте сами с помощью A и D, стрелок или джойстика.</span></button>
          <button id="guidedDrive" aria-pressed="${!manual}"><b>По маршруту</b><span>${manual ? 'Старт со стоянки. ' : ''}Машина проходит повороты сама. Вы управляете скоростью.</span></button>
          </div><p>P — стояночный тормоз. Для точной парковки удерживайте Shift в ручном режиме или слегка отклоните джойстик. При движении назад нажмите V для вида снаружи. Цветные линии показывают траекторию. Красная черта отмечает границу свободного места. После выхода машина останется здесь. Вернуться можно через меню.</p><p>Пробел — тормоз. Удерживайте S или ↓ для заднего хода. R — разворот после остановки. T — радио.</p>
          <button id="returnCar">${icon('car')}Вернуться на стоянку</button>`)
          function choose(next, reset) {
            dlg.close()
            a.driveMode(next, reset)
          }
          el('manualDrive').onclick = () => choose(true, false)
          el('guidedDrive').onclick = () => choose(false, manual)
          el('returnCar').onclick = () => choose(manual, true)
        }
        const brake = el('carBrake')
        brake.onpointerdown = (e) => {
          brake.setPointerCapture(e.pointerId)
          a.brake(true)
        }
        brake.onlostpointercapture = () => a.brake(false)
        brake.onkeydown = (e) => {
          if (e.code === 'Enter') a.brake(true)
        }
        brake.onkeyup = brake.onblur = () => a.brake(false)
      }
      el('back').onclick = a.exit
      el('info').onclick = a.act
    },
    show(v, back) {
      if (weather.open()) weather.hide()
      if (v === 'free') helpUntil = performance.now() + 5700
      el('back').innerHTML = icon('back') + (back || 'Город сверху')
      el('stick').hidden = false
      el('fly').hidden = false
      mode = v
      hud.classList.remove('cycling')
      if (mapped) {
        hud.classList.remove('driving')
        el('dash').hidden = el('carTip').hidden = true
      }
      hud.dataset.mode = v
      el('ridePanel').hidden = el('rideTip').hidden = true
      el('inspectCar').hidden = el('info').hidden = true
    },
    pick(yes) {
      missUntil = 0
      el('land').setAttribute('aria-pressed', String(yes))
      el('land').querySelector('span').textContent = yes ? 'Отмена' : 'Пешком'
      el('pick').innerHTML = yes ? icon('close') + 'Отменить выбор' : icon('pin') + 'Выбрать точку'
      el('walk').hidden = yes
    },
  }
}
