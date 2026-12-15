import { walkTime, sampleKeys } from './walk-plan.js'
import { destinations } from './destinations.js'
import { metres } from './directions.js'
import { symbol } from './atlas-map.js'

const el = (id) => document.getElementById(id)
const find = (k) => destinations.find((place) => place.key === k)
export const heart = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" aria-hidden="true"><path d="M12 21C9 18 2 14 2 8.3 2 2.9 9 1.4 12 6 15 1.4 22 2.9 22 8.3 22 14 15 18 12 21Z"/></svg>`
export const walkTabs = `<div id="walkTabs" role="group" aria-label="Раздел карты">
<button data-section="all" aria-pressed="true">Места</button>
<button data-section="favorites" aria-pressed="false">${heart}Избранное</button>
<button data-section="plan" aria-pressed="false">Маршрут<span id="walkCount" hidden></span></button>
</div>`
export function favoriteButton(plan, place) {
  return `<button class="heart" data-favorite="${place.key}" aria-pressed="${plan.favorite(place.key)}" aria-label="Избранное · ${place.title}" title="${plan.favorite(place.key) ? 'Убрать из избранного' : 'В избранное'}">${heart}</button>`
}
function summary(m) {
  return `${metres(m)} <span>·</span> ≈ ${walkTime(m)}`
}

export function walkSheet({ plan, startWalk, saveWalk }, show, getTrip, end, updateCount, choose) {
  const sheet = el('walkSheet')
  const active = () => getTrip()?.custom
  function pause() {
    if (!active()) return
    saveWalk()
    end()
  }
  function edit(keys) {
    pause()
    plan.edit(keys)
  }
  function render(pose, focus) {
    const scroll = el('walkRows')?.scrollTop || 0
    saveWalk()
    if (plan.complete && active()) pause()
    updateCount()
    const route = plan.preview(pose)
    const keys = plan.keys
    if (!keys.length) {
      const sample = sampleKeys.map(find)
      show(sample, pose, null, null, 'fit')
      sheet.innerHTML = `<div id="walkRows" class="emptyWalk">
     <h3>Куда пойдём?</h3>
     <p>Выберите места на карте или в списке. Расположите их в любом порядке.</p>
     <button id="pickStops" class="walkPrimary">Выбрать места${symbol('next')}</button>
     <h4>Готовая прогулка</h4>
     <button id="tryWalk"><img alt="" src="${find('promenade').picture}"><span><b>У маяка</b><span>${sample.map((p) => p.short).join(' → ')}</span></span>${symbol('plus')}</button>
     </div>`
      el('pickStops').onclick = choose
      el('tryWalk').onclick = () => {
        edit(sampleKeys)
        render(pose, '#playWalk')
      }
      return
    }
    if (!route) {
      sheet.innerHTML =
        '<p class="noPlaces">Не удалось построить путь.</p><button id="pickStops">Изменить остановки</button>'
      el('pickStops').onclick = choose
      return
    }
    const done = plan.complete,
      ongoing = !!plan.checkpoint && !done,
      playing = active() && !done
    const n = route.count
    const departure = done
      ? 'Прогулка завершена'
      : ongoing
        ? 'Пройдено ' + n + ' из ' + keys.length + ' · Осталось'
        : pose.mode === 'walk'
          ? 'От вашей позиции'
          : 'От набережной у маяка'
    const checkpoint = ongoing && !playing ? { ...plan.checkpoint, mode: 'walk' } : pose
    show(
      route.legs.map((l) => l.place),
      checkpoint,
      null,
      { ...route, finished: done },
      'fit',
    )
    const rows = route.legs
      .map((l, i) => {
        const past = i < n,
          link = l.place
        const btn = (name, title, shape, off = false) =>
          `<button data-edit="${name}" title="${title}" aria-label="${title} · ${link.title}" ${off ? 'disabled' : ''}>${symbol(shape)}</button>`
        const controls =
          past && !done
            ? ''
            : btn('up', 'Поднять', 'up', i === (done ? 0 : n)) +
              btn('down', 'Опустить', 'down', i === keys.length - 1) +
              btn('remove', 'Убрать', 'close')
        return `<li data-stop="${link.key}" class="${past ? 'passed' : i === n ? 'current' : ''}">
       <button class="walkFocus" aria-label="Показать на карте · ${link.title}"><i>${past ? '✓' : i + 1}</i><span><b>${link.title}</b><small>${past ? 'Пройдено' : summary(l.metres)}</small></span></button>
       <div class="walkEdit">${controls}</div></li>`
      })
      .join('')
    sheet.innerHTML = `
    <div class="walkSummary">
      <div>${symbol('walk')}<span>${departure}</span></div>
      <b>${summary(ongoing ? route.remaining : route.total)}</b>
      ${ongoing ? `<small>Весь путь · ${summary(route.total)}</small>` : ''}
    </div>
    <div id="walkRows"><ol>${rows}</ol>
    <button id="pickStops">${symbol('plus')}Добавить место</button>
    <div id="clearWalk"><button id="emptyWalk">Очистить маршрут</button></div></div>
    <div class="walkButtons">
    <span id="walkMessage" role="status">${!playing && ongoing ? 'Продолжение с места остановки.' : ''}</span>
    <div>
    ${ongoing ? '<button id="restartWalk" title="Сбросить прогресс">Заново</button>' : ''}
    <button id="playWalk" class="walkPrimary">${playing ? 'Пауза' : done ? 'Пройти ещё раз' : ongoing ? 'Продолжить' : 'Начать прогулку'}${symbol(playing ? 'pause' : 'play')}</button>
    </div></div>`
    const list = el('walkRows')
    list.scrollTop = scroll
    if (focus) {
      sheet.querySelector(focus)?.focus()
    } else if (n && !done) sheet.querySelector('.current')?.scrollIntoView({ block: 'nearest' })
    list.onclick = (e) => {
      const row = e.target.closest('li')
      if (!row) return
      const key = row.dataset.stop,
        i = keys.indexOf(key)
      const control = e.target.closest('button')
      if (!control) return
      const action = control.dataset.edit
      if (!action) {
        show.centerOn(find(key).walk)
        return
      }
      const next = keys.slice()
      if (action === 'remove') next.splice(i, 1)
      else {
        const k = i + (action === 'up' ? -1 : 1)
        if (k < 0 || k >= keys.length || (!done && k < n)) return
        ;[next[i], next[k]] = [next[k], next[i]]
      }
      edit(next)
      render(
        pose,
        next.length
          ? '[data-stop="' +
              (action === 'remove' ? next[Math.min(i, next.length - 1)] : key) +
              '"] .walkFocus'
          : null,
      )
    }
    el('pickStops').onclick = choose
    el('emptyWalk').onclick = () => {
      const area = el('clearWalk')
      area.innerHTML =
        '<span>Удалить остановки и прогресс? Избранное останется.</span><button id="keepWalk">Отмена</button><button id="confirmEmpty">Удалить</button>'
      el('keepWalk').onclick = () => render(pose, '#emptyWalk')
      el('confirmEmpty').onclick = () => {
        edit([])
        render(pose)
        el('pickStops').focus()
      }
      el('keepWalk').focus()
    }
    if (el('restartWalk'))
      el('restartWalk').onclick = () => {
        pause()
        plan.restart()
        render(pose, '#playWalk')
      }
    el('playWalk').onclick = () => {
      if (playing) {
        pause()
        render(pose, '#playWalk')
        return
      }
      if (done) {
        pause()
        plan.restart()
      }
      if (startWalk()) el('atlas').close()
      else
        el('walkMessage').textContent = ongoing
          ? 'Точка недоступна. Начните маршрут сначала.'
          : 'Освободите место для выхода и попробуйте ещё раз.'
    }
  }
  return { render, edit }
}
