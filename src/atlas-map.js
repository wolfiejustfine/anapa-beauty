import { site, shore } from './site.js'
import { northSea as sea } from './resort-path.js'
import { mapped } from './geography.js'
import { planSVG } from './plan.js'
import { destinations } from './destinations.js'
import { metres } from './directions.js'
import { icon } from './ui.js'

const angle = mapped ? (-35 * Math.PI) / 180 : 0
const north = ([x, z]) => [
  x * Math.cos(angle) - z * Math.sin(angle),
  x * Math.sin(angle) + z * Math.cos(angle),
]
const paths = {
  light: 'M7 21l2-12h6l2 12M6 9h12M9 8V5l3-3 3 3v3M5 5 2 4m17 1 3-1M8 14h8M4 21h16',
  sea: 'M2 14q2-3 5 0t5 0 5 0 5 0M2 19q2-3 5 0t5 0 5 0 5 0M7 10a5 5 0 0 1 10 0M12 1v1M3 6l1 1m17-1-1 1',
  cup: 'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a3 3 0 0 1 0 6h-2M7 3v2m4-3v3m4-2v2',
  history: 'M3 8l9-5 9 5v1H3zM6 12v6m6-6v6m6-6v6M3 21h18',
  town: 'M3 21h18M5 21V4h10v17M15 10h5v11M8 8h1m2 0h1m-4 4h1m2 0h1m-3 9v-5h3v5',
  center: 'M3 12h3m12 0h3m-9-9v3m0 12v3M5 12a7 7 0 1 1 14 0 7 7 0 1 1-14 0M10 12a2 2 0 1 1 4 0 2 2 0 1 1-4 0',
  search: 'M4 10a6.5 6.5 0 1 1 13 0 6.5 6.5 0 1 1-13 0M15 15l6 6',
  map: 'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3z M9 2v17M15 5v17',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  fit: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
}
export const symbol = (k) =>
  paths[k]
    ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
    : icon(k)
const roadLabels = [
  [438, 870, 'Ивана Голубца', 90],
  [431, 1340, 'Ивана Голубца', 90],
  [257, 118, 'Таманская', 90],
  [252, 1383, 'Таманская', 91],
  [353, 1589, 'Маяковского'],
  [176, 1254, '40 лет Победы'],
  [161, 1476, 'Толстого'],
  [300, 923, 'Трудящихся'],
  [320, 478, 'Шевченко'],
  [121, -139, 'ул. Кирова'],
  [79.1, -82, 'Лечебная', 90],
  [37, -31, 'Крепостная'],
  [137, 50, 'Протапова', 1],
  [35, 50, 'Протапова', -1],
  [145, -30, 'Крепостная', 1],
]
const districtNames = [
  [252, 1700, 'Ореховая роща'],
  [155, 1260, '40 лет Победы'],
  [10, 111, 'Высокий берег'],
  [256, -545, 'Малая бухта'],
  [1002, -562, 'Морской порт'],
  [1520, -209, 'Набережная'],
  [2160, -530, 'Центральный пляж'],
]

export function mapView(box, onSelect) {
  box.innerHTML = `
 <div class="mapNorth" title="Север">С<svg width="20" height="22" viewBox="0 0 20 22"><path d="M10 1L19 21 10 16 1 21Z" fill="#144756"/><path d="M10 1L19 21 10 16Z" fill="#efa354"/></svg></div>
 <div class="geoLayer">${planSVG(false)}</div>
 <div class="mapMarks"></div>
 <div class="mapControls">
 <button aria-label="Приблизить" title="Приблизить" data-zoom="1.55">${symbol('plus')}</button>
 <button aria-label="Отдалить" title="Отдалить" data-zoom="0.645">${symbol('minus')}</button>
 <button aria-label="Показать весь маршрут или все места" title="Показать всё" id="fitMap">${symbol('fit')}</button>
 <button aria-label="К моей позиции" title="К моей позиции" id="myLocation">${symbol('center')}</button>
 </div>
 <div class="mapScale"></div>
 ${mapped ? '<a class="mapCredit" target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>' : ''}`
  const svg = box.querySelector('.plan'),
    marks = box.querySelector('.mapMarks'),
    scaleLabel = box.querySelector('.mapScale')
  svg.setAttribute('aria-label', mapped ? 'Карта Анапы, север сверху' : 'Берег по концепту')
  svg.querySelector('pattern').id = 'hatchAtlas'
  svg
    .querySelectorAll('[fill="url(#hatchsmall)"]')
    .forEach((el) => el.setAttribute('fill', 'url(#hatchAtlas)'))
  svg.querySelector('.locator').parentElement.remove()
  svg.querySelector('.north')?.remove()
  const drawing = svg.querySelector('.drawing')
  // Wave crests and contours sit behind the shoreline used by the 3D terrain.
  const coast = Array.from({ length: mapped ? 5390 : 465 }, (_, i) => {
    const z = i - (mapped ? 200 : 232)
    return [shore(z), z]
  })
  const water = (mapped ? [...sea].reverse() : []).concat(coast)
  const waterline = water.map((pt) => pt.join(',')).join(' ')
  const edge = coast.at(-1)
  drawing.insertAdjacentHTML(
    'afterbegin',
    `
   <polygon points="${waterline} ${edge[0] + 3000},5500 9000,5500 9000,-5000" fill="#e9ecd9"/>
   <g class="waves" fill="none" stroke="#fff">
    ${[2, 9, 20, 38].map((w, i) => `<polyline vector-effect="non-scaling-stroke" stroke-width="${w}" opacity="${[0.78, 0.38, 0.2, 0.1][i]}" points="${waterline}"/>`).join('')}
   </g>
   <g class="seaLetters" fill="#145c77" opacity=".8">
   <text x="-61" y="13" font-family="Georgia" letter-spacing="0.5" font-style="italic" font-size="5">Чёрное море</text>
   ${[
     [-66, -17],
     [-52, 31],
     [-42, -49],
     [-83, 3],
     [-79, 66],
   ]
     .map(
       ([x, y]) =>
         `<path transform="translate(${x},${y}) rotate(${mapped ? 35 : 0})" d="M-5 0q1.25 -1.6 2.5 0t2.5 0 2.5 0 2.5 0" fill="none" stroke="#e1fcff" stroke-width=".76"/>`,
     )
     .join('')}
   </g>`,
  )
  drawing.insertAdjacentHTML(
    'beforeend',
    `<g class="atlasGarden">
   ${[...site.pines, ...site.spires].map(([x, z, h]) => `<g transform="translate(${x},${z})"><circle r="${h * 0.32}" fill="#91bd87" stroke="#72a66f" stroke-width=".25"/><circle cx="-.38" cy="-.5" r="${h * 0.21}" fill="#acd498"/></g>`).join('')}
 </g>`,
  )
  if (mapped) {
    drawing.querySelectorAll('polygon')[1].setAttribute('fill', '#f5ecd8')
    drawing.insertAdjacentHTML(
      'beforeend',
      roadLabels
        .map(
          ([x, z, title, angle = 0]) =>
            `<text class="atlasStreet" transform="translate(${x} ${z}) rotate(${angle})" y="1">${title}</text>`,
        )
        .join(''),
    )
  }
  drawing.insertAdjacentHTML('beforeend', '<g class="routeInk"></g>')
  const ink = drawing.querySelector('.routeInk')
  let center = [0, 0],
    scale = 1,
    items = [],
    selected,
    path,
    pose,
    player

  const sizes = () => [box.clientWidth, box.clientHeight]
  const position = (pt) => north(pt).map((v, i) => (v - center[i]) * scale + sizes()[i] / 2)
  function zoom(ratio, x = box.clientWidth / 2, y = box.clientHeight / 2) {
    const next = Math.min(13, Math.max(0.025, scale * ratio))
    center = center.map((a, i) => a + ([x, y][i] - sizes()[i] / 2) * (1 / scale - 1 / next))
    scale = next
    paint()
  }
  function fit(points, minimum = 118) {
    const pts = points.map(north)
    scale = 13
    center = sizes().map((size, i) => {
      const values = pts.map((p) => p[i]),
        a = Math.min(...values),
        b = Math.max(...values)
      scale = Math.min(scale, Math.max(105, size - (i ? 90 : 135)) / Math.max(minimum, b - a))
      return (a + b) / 2
    })
    center[0] += 15 / scale
    paint()
  }
  function frame() {
    if (path?.legs) fit([...path.points, path.start], 84)
    else if (path) fit([...path.points, ...(path.foot?.points || []), selected.pin, path.start], 76)
    else if (selected) fit([selected.pin], 100)
    else if (items.length) fit(items.map((o) => o.place.pin))
    else home()
  }
  function home() {
    if (!pose) return
    if (pose.mode === 'walk') fit([[pose.x, pose.z]], 126)
    else if (mapped)
      fit(
        [
          [-18, -57],
          [90, 30],
        ],
        199,
      )
    else fit([[0, 0]], 105)
  }
  function paint() {
    const [w, h] = sizes()
    if (!w || !h) return
    center[0] = Math.max(mapped ? -130 : -50, Math.min(mapped ? 3460 : 80, center[0]))
    center[1] = Math.max(mapped ? -4650 : -148, Math.min(mapped ? 4050 : 148, center[1]))
    svg.setAttribute(
      'viewBox',
      `${center[0] - w / 2 / scale} ${center[1] - h / 2 / scale} ${w / scale} ${h / scale}`,
    )
    svg.classList.toggle('noStreets', scale < 2.55)
    const taken = [
      [w - 36, 36, 22, 22],
      [27, 32, 14, 22],
      [w / 2, h - 10, w / 2, 11],
    ]
    const area = box.getBoundingClientRect()
    for (const control of box.querySelectorAll('.mapControls button')) {
      const r = control.getBoundingClientRect()
      taken.push([
        r.left - area.left + r.width / 2,
        r.top - area.top + r.height / 2,
        r.width / 2 + 3,
        r.height / 2 + 3,
      ])
    }
    const loc = box.querySelector('#myLocation')
    loc.title = loc.ariaLabel = pose?.mode === 'walk' ? 'К моей позиции' : 'К маяку'
    const hit = (x, y, r, d) =>
      taken.some(([a, b, c, e]) => Math.abs(a - x) < c + r && Math.abs(b - y) < d + e)
    const pos = (el, [x, y]) => {
      el.style.left = x + 'px'
      el.style.top = y + 'px'
    }
    const startPin = marks.querySelector('.routeStart')
    if (startPin) {
      const point = position(path.start)
      const [a, b] = position(
        path.legs ? path.legs[Math.min(path.count, items.length - 1)].place.walk : selected.pin,
      )
      startPin.hidden = Math.hypot(point[0] - a, point[1] - b) < 30
      if (!startPin.hidden) {
        pos(startPin, point)
        taken.push([...point, 12, 12])
      }
    }
    if (player) {
      const point = position([pose.x, pose.z])
      pos(player, point)
      taken.push([...point, 12, 12])
    }
    if (path?.legs) {
      const offset = [
        [0, 0],
        [0, -43],
        [43, 0],
        [-43, 0],
        [0, 43],
        [34, -34],
        [-34, -34],
        [34, 34],
        [-34, 34],
        [0, -82],
        [80, 0],
        [-80, 0],
        [0, 82],
      ]
      for (const { place, button } of items) {
        const [u, v] = position(place.walk)
        button.hidden = u < 0 || u > w || v < 0 || v > h
        if (button.hidden) continue
        const [dx, dy] =
          offset.find(
            ([dx, dy]) =>
              u + dx >= 18 &&
              u + dx <= w - 18 &&
              v + dy >= 18 &&
              v + dy <= h - 18 &&
              !hit(u + dx, v + dy, 17, 17),
          ) || offset[0]
        const x = u + dx,
          y = v + dy
        pos(button, [x, y])
        const line = button.firstElementChild
        line.style.width = Math.hypot(dx, dy) + 'px'
        line.style.transform = 'rotate(' + Math.atan2(-dy, -dx) + 'rad)'
        taken.push([x, y, 18, 18])
      }
      for (const { place, button } of items) {
        if (button.hidden) continue
        const x = parseFloat(button.style.left),
          y = parseFloat(button.style.top) + 31,
          half = place.short.length * 3.65 + 9
        const label = button.lastElementChild
        label.hidden = x < half || x > w - half || y > h - 21 || hit(x, y, half, 10)
        if (!label.hidden) taken.push([x, y, half, 10])
      }
    } else
      for (const { place, button } of items) {
        const [x, y] = position(place.pin),
          active = place === selected
        const visible =
          active || (!selected && x > 19 && x < w - 19 && y > 19 && y < h - 19 && !hit(x, y, 20, 20))
        button.hidden = !visible
        if (!visible) continue
        pos(button, [x, y])
        taken.push([x, y, 19, 19])
        button.classList.toggle('selected', active)
        const label = button.lastElementChild
        const half = place.short.length * 3.7 + 8
        label.hidden = x < half || x > w - half || y > h - 50 || hit(x, y + 33, half, 10)
        if (!label.hidden) taken.push([x, y + 33, half, 10])
      }
    for (const el of marks.querySelectorAll('.districtName')) {
      const [x, y] = position(districtNames[el.dataset.n])
      el.hidden = scale > 1.8 || x < 65 || x > w - 65 || y < 12 || y > h - 34 || hit(x, y, 66, 10)
      if (!el.hidden) pos(el, [x, y])
    }
    const n = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].filter((n) => n * scale < 96).at(-1) || 1
    scaleLabel.style.width = n * scale + 'px'
    scaleLabel.textContent = metres(n)
  }
  function show(list, where, focus, journey, reset, chosen = []) {
    pose = where
    selected = focus
    path = journey
    marks.replaceChildren()
    player = null
    if (pose.mode === 'walk') {
      player = document.createElement('span')
      player.className = 'mapPlayer'
      player.title = 'Вы здесь'
      player.setAttribute('aria-label', 'Вы здесь')
      player.style.transform = `translate(-50%,-50%) rotate(${angle - pose.yaw}rad)`
      marks.append(player)
    }
    if (mapped)
      marks.insertAdjacentHTML(
        'beforeend',
        districtNames
          .map(([, , name], i) => `<span class="districtName" data-n="${i}">${name}</span>`)
          .join(''),
      )
    items = list.map((place, index) => {
      const button = document.createElement('button')
      button.dataset.spot = place.key
      button.className = 'atlasPin ' + place.group
      button.setAttribute('aria-label', place.title)
      button.title = place.title
      button.innerHTML = symbol(place.symbol || place.group) + '<span>' + place.short + '</span>'
      if (path?.legs) {
        button.classList.add('walkPin')
        button.classList.toggle('walkPast', index < path.count)
        button.classList.toggle('walkNext', index === path.count)
        button.innerHTML = '<i></i><b>' + (index + 1) + '</b><span>' + place.short + '</span>'
        button.setAttribute('aria-label', index + 1 + ' · ' + place.title)
      } else if (chosen.includes(place.key)) {
        button.classList.add('inWalk')
        button.innerHTML = '<b>' + (chosen.indexOf(place.key) + 1) + '</b><span>' + place.short + '</span>'
      }
      button.onclick = () => {
        if (path?.legs) fit([place.walk], 92)
        else if (place === selected) fit([place.pin], 85)
        else onSelect(place)
      }
      marks.append(button)
      return { place, button }
    })
    ink.replaceChildren()
    if (path) {
      const line = (points, kind) =>
        `<polyline class="${kind}" points="${points.map((p) => p.join(',')).join(' ')}"/>`
      const start = path.points[0]
      const walk = path.foot?.points
      if (path.legs) {
        const tracks = path.legs.map((l) => l.points)
        ink.innerHTML =
          tracks.map((points) => line(points, 'routeBorder')).join('') +
          tracks.map((points, i) => line(points, i < path.count ? 'walkDone' : 'walkFuture')).join('')
        const current = path.legs[path.count]
        if (current)
          ink.innerHTML +=
            line(current.points, 'mainLine') +
            (current.approach > 3 ? line([current.start, current.points[0]], 'walkLine') : '')
      } else
        ink.innerHTML =
          line(path.points, 'routeBorder') +
          line(path.points, 'mainLine') +
          (path.approach > 3 ? line([path.start, start], 'walkLine') : '') +
          (walk ? line([path.points.at(-1), ...walk], 'walkLine') : '')
      if (path.legs ? !path.finished && pose.mode !== 'walk' : !path.here) {
        const marker = document.createElement('span')
        marker.className = 'routeStart'
        marker.title = path.origin
        marks.append(marker)
      }
    }
    if (reset === 'home') home()
    else if (reset === 'fit') frame()
    else paint()
  }
  const bounds = () => box.getBoundingClientRect()
  const touches = new Map()
  const pinch = () => {
    const [a, b] = [...touches.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }
  box.onpointerdown = (e) => {
    if (e.target.closest('button,a')) return
    box.setPointerCapture(e.pointerId)
    touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }
  box.onpointermove = (e) => {
    const prev = touches.get(e.pointerId)
    if (!prev) return
    const gap = touches.size === 2 ? pinch() : 0
    const dx = e.clientX - prev.x,
      dy = e.clientY - prev.y
    prev.x = e.clientX
    prev.y = e.clientY
    if (gap) {
      const [a, b] = [...touches.values()],
        r = bounds()
      zoom(pinch() / gap, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top)
    } else {
      center[0] -= dx / scale
      center[1] -= dy / scale
      paint()
    }
  }
  box.onlostpointercapture = box.onpointercancel = box.onpointerup = (e) => touches.delete(e.pointerId)
  box.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      const r = bounds()
      zoom(Math.exp(-Math.max(-180, Math.min(e.deltaY, 180)) * 0.0025), e.clientX - r.left, e.clientY - r.top)
    },
    { passive: false },
  )
  box.onkeydown = (e) => {
    if (e.target !== box) return
    const i = ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'].indexOf(e.key)
    if (i >= 0) {
      e.preventDefault()
      center[i % 2] += ((i > 1 ? 1 : -1) * 60) / scale
      paint()
    }
    if (e.key === '+' || e.key === '=') zoom(1.55)
    if (e.key === '-') zoom(0.645)
  }
  for (const button of box.querySelectorAll('[data-zoom]')) button.onclick = () => zoom(+button.dataset.zoom)
  box.querySelector('#fitMap').onclick = frame
  box.querySelector('#myLocation').onclick = home
  new ResizeObserver(() => {
    if (pose && box.clientWidth) path || selected || items.length < destinations.length ? frame() : home()
  }).observe(box)
  show.centerOn = (point) => fit([point], 95)
  return show
}
