import { insidePosition, visitPose } from './interiors.js'

const balcony = {
  room: 'hotel',
  title: 'Балкон отеля',
  goal: 'Выйдите на балкон',
  target: [0, -3.3],
  near: (x, z) => z < -2.91,
  hint: 'Пройдите между столом и кроватью. За полосатыми шторами есть выход на балкон. Найдите фонарь маяка над кронами деревьев.',
  question: 'Какого цвета огонь маяка?',
  options: ['Зелёного', 'Красного', 'Синего'],
  right: 1,
  clue: 'Посмотрите на верхушку башни, чуть ниже купола.',
  note: 'Красный огонь виден над соснами. Нынешнюю восьмигранную башню построили в 1955 году. Запомните, с какой стороны от неё море. В конце прогулки мы посмотрим на маяк с террасы.',
}
const books = {
  room: 'museum',
  title: 'Книжная лавка',
  goal: 'К книгам слева',
  target: [-1.6, 4.84],
  near: (x, z) => x < -0.65 && Math.abs(z - 4.84) < 1.76,
  hint: 'Первая витрина слева от входа в зал. Подойдите к зелёной раме и посмотрите вниз, на середину нижней полки.',
  question: 'Что лежит между рядами книг?',
  options: ['Карманные часы', 'Чернильница', 'Раскрытая книга'],
  right: 2,
  clue: 'Поищите светлые страницы в тёмной обложке.',
  note: 'В центре полки раскрыта книга. В музее на Протапова торговая улица соединяет две эпохи. Рядом с дореволюционными лавками там можно увидеть товары советских магазинов. Мы воссоздали три ранние витрины по описанию выставки.',
}
const fabric = {
  room: 'museum',
  title: 'Мануфактура',
  goal: 'К тканям справа',
  target: [1.6, 0],
  near: (x, z) => x > 0.65 && Math.abs(z) < 1.8,
  hint: 'В середине зала, напротив двери, ищите бордовую витрину с золотой вывеской «Мануфактура». Подойдите к ней и рассмотрите ткани.',
  question: 'Как здесь хранят ткань?',
  options: ['Сворачивают в рулоны', 'Вешают на крючки', 'Складывают стопками'],
  right: 0,
  clue: 'На торцах видны светлые кольца.',
  note: 'В мануфактурной лавке продавали ткани. Представьте, что вы выбираете материал для летнего платья. Теперь заглянем в лавку, где к нему можно подобрать головной убор.',
}
const fashions = {
  room: 'museum',
  title: 'Лавка мод',
  goal: 'К шляпам слева',
  target: [-1.6, -4.84],
  near: (x, z) => x < -0.65 && Math.abs(z + 4.84) < 1.76,
  hint: 'Идите к большому плакату с маяком в конце зала. Последняя витрина слева, с тёмно-синей рамой, называется «Моды».',
  question: 'На чём стоят шляпы?',
  options: ['На книгах', 'На круглых коробках', 'На манекенах'],
  right: 1,
  clue: 'Присмотритесь к светлым крышкам под полями шляп.',
  note: 'Каждая шляпа стоит на круглой коробке. Вы осмотрели все три витрины. В музее на Протапова можно сравнить моду разных лет по старым снимкам из семейных альбомов анапчан.',
}
const counter = {
  room: 'hall',
  title: 'Кафе «Маяк»',
  goal: 'Подойдите к стойке',
  target: [0.15, -1.7],
  near: (x, z) => z < -0.65 && z > -2.12 && Math.abs(x) < 2.06,
  hint: 'Идите по проходу между столиками к вывеске «Маяк». Посмотрите на десерты рядом с кофемашиной.',
  question: 'Сколько пирожных на стойке?',
  options: ['Три', 'Два', 'Пять'],
  right: 0,
  clue: 'Сосчитайте тарелочки с ягодными пирожными.',
  note: 'На стойке три пирожных с ягодами. В настоящем кафе «Маяк» на Верхней Набережной, 2А к десерту можно заказать кофе. Поднимемся на террасу и посмотрим, где теперь маяк.',
}
const rail = {
  room: 'terrace',
  title: 'Терраса',
  goal: 'К белым перилам',
  target: [-3.1, -4.25],
  near: (x, z) => z < -3.2 && x < -0.8,
  hint: 'Пройдите по открытой части террасы к белым перилам со стороны маяка. У ограды обернитесь и посмотрите вверх.',
  question: 'Что протянуто над столиками?',
  options: ['Ленты', 'Флажки', 'Гирлянды лампочек'],
  right: 2,
  clue: 'За пределами навеса видны провода с тёплыми огоньками.',
  note: 'Под гирляндами снова видна полосатая башня. С балкона отеля за ней было море, а с террасы видно, как от подножия маяка вдоль берега уходит набережная.',
}

export const tours = {
  day: {
    title: 'День у маяка',
    picture: 'hotel',
    subtitle: 'Отель, музей и кафе',
    steps: [balcony, books, counter, rail],
  },
  street: {
    title: 'Улица Анапы',
    picture: 'museum-inside',
    subtitle: 'Три лавки старого города',
    steps: [books, fabric, fashions],
  },
}

export function passport(storage = () => localStorage) {
  const saved = {}
  const key = 'anapa.excursions.v1'
  try {
    const data = JSON.parse(storage().getItem(key))
    for (const [id, route] of Object.entries(tours)) {
      const n = data?.[id]?.step
      if (Number.isInteger(n) && n >= 0 && n < route.steps.length)
        saved[id] = { step: n, stamp: data[id].stamp === true }
    }
  } catch {}
  return {
    progress: (id) => saved[id] ?? { step: 0, stamp: false },
    mark(id, step) {
      const done = step === tours[id].steps.length
      saved[id] = { step: done ? 0 : step, stamp: done || !!saved[id]?.stamp }
      try {
        storage().setItem(key, JSON.stringify(saved))
      } catch {}
    },
  }
}

const el = (id) => document.getElementById(id)
const references = {
  hotel: ['Маяк на Культура.РФ', 'https://www.culture.ru/institutes/13913/mayak-v-anape'],
  museum: ['Выставка на сайте музея', 'https://museumanapa.ru/улица/'],
  hall: ['Меню кафе', 'https://cafemayachok.ru/'],
}
function storyText(step) {
  const link = references[step.room]
  return (
    `<p>${step.note}</p>` +
    (link
      ? `<a class="visitSource" href="${link[1]}" target="_blank" rel="noopener noreferrer">${link[0]} ↗</a>`
      : '')
  )
}
const places = { hotel: 'Отель', museum: 'Музей', hall: 'Кафе', terrace: 'Терраса' }
const picture = (name) => globalThis.anapaViews?.[name] || './photos/views/' + name + '.jpg'
function exhibit(room, p) {
  return tours.street.steps.find((s) => s.room === room && s.near(...insidePosition(room, p.x, p.z)))
}

export function excursions(nav, ui, hud, params) {
  const book = passport(),
    panel = el('panel')
  let current = null
  const chip = document.createElement('button')
  chip.id = 'visitTask'
  chip.hidden = true
  chip.innerHTML = '<b></b><span></span><i aria-hidden="true">↑</i>'
  hud.append(chip)
  const close = () => panel.close()
  function show(html) {
    ui.open('<div class="visitCard">' + html + '</div>')
    el('close').focus({ preventScroll: true })
  }
  function catalog() {
    let rows = ''
    for (const [id, tour] of Object.entries(tours)) {
      const { step, stamp } = book.progress(id)
      rows += `<button data-excursion="${id}" class="visitTicket">
      <img src="${picture(tour.picture)}" alt="">
      <span><b>${tour.title}</b>${tour.subtitle}</span>
      <em>${stamp ? '✓ ' : ''}${step ? 'Продолжить · ' + (step + 1) + '/' + tour.steps.length : stamp ? 'Ещё раз' : tour.steps.length + ' остановки'} →</em></button>`
    }
    show(`<small>АНАПА · С ПУТЕВОДИТЕЛЕМ</small><h2>Экскурсии</h2>${rows}
   <h3>Зайти без экскурсии</h3><div class="visitPlaces">${Object.entries(places)
     .map(([id, title]) => `<button data-room-key="${id}">${title}</button>`)
     .join('')}</div>
   <p class="visitFine">Интерьеры созданы по мотивам реальных мест Анапы. По залам можно свободно гулять.</p>`)
    for (const b of panel.querySelectorAll('[data-excursion]')) b.onclick = () => begin(b.dataset.excursion)
    for (const b of panel.querySelectorAll('[data-room-key]')) b.onclick = () => free(b.dataset.roomKey)
  }
  el('excursions').onclick = catalog
  function free(key) {
    current = null
    close()
    el('endTrip').click()
    nav.visit(key)
  }
  function begin(id) {
    close()
    el('endTrip').click()
    const tour = tours[id],
      index = book.progress(id).step
    current = { id, tour, index, step: tour.steps[index] }
    nav.visit(current.step.room)
    update()
  }
  function near(room, p) {
    return current?.step.room === room && current.step.near(...insidePosition(room, p.x, p.z))
  }
  function header() {
    const { tour, index } = current
    return `<small>${tour.title} · ${index + 1} из ${tour.steps.length}</small>`
  }
  function hint() {
    const { step } = current
    show(
      header() +
        `<h2>${step.title}</h2><p>${step.hint}</p>
   <button class="visitNext" id="keepGoing">Продолжить</button>
   <button class="visitLink" id="pauseTour">Гулять без заданий</button>`,
    )
    el('keepGoing').onclick = close
    el('pauseTour').onclick = () => {
      current = null
      close()
    }
  }
  function correct() {
    const { id, tour, index, step } = current
    const next = tour.steps[index + 1]
    book.mark(id, index + 1)
    if (!next) {
      current = null
      show(`<small>ЭКСКУРСИЯ ЗАВЕРШЕНА</small><h2>${tour.title}</h2>
       <div class="visitStamp">✓ &nbsp; ${tour.steps.length} из ${tour.steps.length} &nbsp; · &nbsp; Анапа</div>
       ${storyText(step)}<button id="visitFinish" class="visitNext">Остаться здесь</button>
       <button class="visitLink" id="otherTours">К экскурсиям</button>`)
      el('visitFinish').onclick = close
      el('otherTours').onclick = catalog
      return
    }
    show(
      header() +
        `<h2>Верно!</h2>${storyText(step)}<button class="visitNext" id="visitNext">${next.title} →</button>`,
    )
    el('visitNext').onclick = close
    const solved = current
    panel.addEventListener(
      'close',
      () => {
        if (current !== solved || nav.room !== step.room) return
        current = { id, tour, index: index + 1, step: next }
        if (step.room !== next.room) {
          if (next.room === 'terrace') nav.enter('terrace')
          else nav.visit(next.room)
        }
        update()
      },
      { once: true },
    )
  }
  function ask() {
    const { step } = current
    show(
      header() +
        `<h2>${step.question}</h2>
   ${step.options.map((o, i) => `<button class="visitAnswer" data-reply="${i}">${o}</button>`).join('')}
   <p role="status" id="visitClue"></p>
   <button id="lookAgain" class="visitLink">Осмотреться ещё раз</button>`,
    )
    el('lookAgain').onclick = close
    for (const b of panel.querySelectorAll('[data-reply]'))
      b.onclick = () => {
        if (Number(b.dataset.reply) === step.right) correct()
        else {
          b.disabled = true
          el('visitClue').textContent = step.clue
        }
      }
  }
  function action(room, p) {
    if (current?.step.room === room) return near(room, p) ? 'Ответить' : 'Подсказка'
    if (room === 'hall') return 'На террасу'
    if (room === 'terrace') return 'В зал'
    if (room === 'hotel')
      return balcony.near(...insidePosition(room, p.x, p.z)) ? 'Вид с балкона' : 'О номере'
    return exhibit(room, p)?.title ?? 'О выставке'
  }
  function interact(room, p) {
    if (current?.step.room === room) return near(room, p) ? ask() : hint()
    if (room === 'hall' || room === 'terrace') return nav.enter(room === 'hall' ? 'terrace' : 'hall')
    const hotel = room === 'hotel',
      id = hotel ? 'day' : 'street',
      display = exhibit(room, p),
      resumeDay = !hotel && tours.day.steps[book.progress('day').step].room === room
    const description = hotel
      ? 'Из двухместного номера на Крепостной, 1А можно выйти на балкон. За полосатыми шторами открывается вид на маяк и Чёрное море.'
      : (display?.note ??
        'Зал создан по мотивам выставки «Улица Анапы» в отделе краеведения. Прогуляйтесь от книжной лавки мимо рулонов ткани до витрины со шляпами. У каждой витрины можно узнать больше.')
    show(`<small>${hotel ? 'ОТЕЛЬ «МАЯК»' : 'ОТДЕЛ КРАЕВЕДЕНИЯ'}</small><h2>${hotel ? action(room, p) : (display?.title ?? 'Улица Анапы')}</h2><p>${description}</p>
   ${resumeDay ? '<button id="resumeDay" class="visitNext">Продолжить «День у маяка»</button>' : ''}
   <button id="visitStart" class="${resumeDay ? 'visitAnswer' : 'visitNext'}">${book.progress(id).step ? 'Продолжить' : 'Начать'} «${tours[id].title}»</button>
   <button id="visitStay" class="visitLink">Осмотреться</button>`)
    if (resumeDay) el('resumeDay').onclick = () => begin('day')
    el('visitStart').onclick = () => begin(id)
    el('visitStay').onclick = close
  }
  function update() {
    if (current && nav.room !== current.step.room) current = null
    chip.hidden = !current || hud.classList.contains('shooting')
    if (chip.hidden) return
    const { step, tour, index } = current,
      p = nav.observer
    const [x, z] = insidePosition(step.room, p.x, p.z),
      [u, v] = step.target
    const ok = step.near(x, z)
    const label = ok
      ? step.title
      : step.goal + ' · ' + Math.max(1, Math.round(Math.hypot(x - u, z - v))) + ' м'
    const count = index + 1 + ' / ' + tour.steps.length
    if (chip.children[1].textContent !== label || chip.children[0].textContent !== count) {
      chip.children[0].textContent = count
      chip.children[1].textContent = label
      chip.lastElementChild.textContent = ok ? '✓' : '↑'
      chip.setAttribute('aria-label', label + '. ' + (ok ? 'Ответить' : 'Подсказка'))
    }
    chip.lastElementChild.style.transform = ok
      ? ''
      : `rotate(${p.yaw - visitPose(step.room).yaw + Math.atan2(u - x, z - v)}rad)`
  }
  chip.onclick = () => current && interact(nav.room, nav.observer)
  const start = params.get('excursion')
  if (Object.hasOwn(tours, start)) begin(start)
  return { free, update, action, interact }
}
