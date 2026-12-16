import { T } from './kit.js'
import { avatar } from './avatar.js'

const options = {
  shirt: ['Рубашка', ['#087caa', '#cd3b37', '#27775e', '#e69525', '#3a386e']],
  shorts: ['Шорты', ['#fff5dc', '#243b61', '#bd7243', '#376357']],
  hair: ['Волосы', ['#4b271c', '#1d1921', '#ac5628', '#e3b15b', '#b4b1a9']],
  skin: ['Кожа', ['#e7a06c', '#f6c39b', '#c7814f', '#854338', '#552f2b']],
}
const extras = { hat: 'Шляпа', pack: 'Рюкзак' }
const channels = new Map(Object.entries(options).map(([field, [, [color]]]) => [color, field]))
for (const [color, key] of Object.entries({
  '#db915b': 'skin',
  '#df9565': 'skin',
  '#d98e5a': 'skin',
  '#493129': 'hair',
  '#1178a1': 'shirt',
  '#12587b': 'shirt',
}))
  channels.set(color, key)
const choices = Object.keys(options)
function appearance(input) {
  const result = {}
  for (const key of choices)
    result[key] = options[key][1].includes(input?.[key]) ? input[key] : options[key][1][0]
  for (const key in extras) result[key] = input?.[key] !== false
  result.shoulder = [-1, 0, 1].includes(input?.shoulder) ? input.shoulder : 0
  return result
}

// Index the original colours once, before the first change. The car uses
// instanced parts, while the two travelers use packed vertex buffers.
export function wardrobe(input) {
  let value = appearance(input),
    preview
  const targets = []
  function dress(root, hat, pack) {
    const layers = []
    root.traverse((o) => {
      const a = o.instanceColor ?? o.geometry?.attributes.color
      if (!a) return
      const color = new T.Color(),
        ranges = []
      for (let i = 0; i < a.count; ) {
        const field = channels.get('#' + color.fromBufferAttribute(a, i).getHexString())
        const start = i++
        while (
          i < a.count &&
          a.getX(i) === a.getX(start) &&
          a.getY(i) === a.getY(start) &&
          a.getZ(i) === a.getZ(start)
        )
          i++
        if (field) ranges.push({ field, start, end: i })
      }
      if (ranges.length) layers.push({ a, ranges })
    })
    function update() {
      if (hat) hat.visible = value.hat
      if (pack) pack.visible = value.pack
      const colors = Object.fromEntries(choices.map((k) => [k, new T.Color(value[k])]))
      for (const { a, ranges } of layers) {
        for (const { field, start, end } of ranges) {
          const { r, g, b } = colors[field]
          for (let i = start; i < end; i++) a.setXYZ(i, r, g, b)
        }
        a.needsUpdate = true
      }
    }
    targets.push(update)
    update()
  }
  function change(data) {
    value = appearance({ ...value, ...data })
    for (const apply of targets) apply()
  }
  function edit(open, done) {
    open(`<small>ПУТЕШЕСТВЕННИК</small><h2>Мой персонаж</h2>
      <section id="outfit">
        <button id="portrait" aria-label="Повернуть персонажа"><span>↻ Повернуть</span></button>
        <div>${choices.map((key) => `<fieldset><legend>${options[key][0]}</legend>${options[key][1].map((c, i) => `<button type="button" class="swatch" data-field="${key}" value="${c}" style="--dye:${c}" aria-label="${options[key][0]}, вариант ${i + 1}"></button>`).join('')}</fieldset>`).join('')}</div>
        <div id="gear">${Object.entries(extras)
          .map(([key, title]) => `<label><input type="checkbox" name="${key}">${title}</label>`)
          .join('')}</div>
        <label id="offset">Камера за спиной<select><option value="-1">Слева</option><option value="0">По центру</option><option value="1">Справа</option></select></label>
        <button id="dressDone">Готово</button>
      </section>`)
    const box = document.getElementById('outfit'),
      portrait = box.querySelector('#portrait')
    preview ??= portraitView(dress)
    portrait.prepend(preview.canvas)
    portrait.onclick = () => preview.draw(true)
    const buttons = box.querySelectorAll('.swatch')
    function refresh() {
      for (const b of buttons) b.setAttribute('aria-pressed', String(value[b.dataset.field] === b.value))
      preview.draw()
    }
    for (const b of buttons)
      b.onclick = () => {
        change({ [b.dataset.field]: b.value })
        refresh()
        done()
      }
    for (const b of box.querySelectorAll('input')) {
      b.checked = value[b.name]
      b.onchange = () => {
        change({ [b.name]: b.checked })
        refresh()
        done()
      }
    }
    const select = box.querySelector('select')
    select.value = value.shoulder
    select.onchange = () => {
      change({ shoulder: Number(select.value) })
      done()
    }
    box.querySelector('#dressDone').onclick = () => box.closest('dialog').close()
    refresh()
  }
  return {
    dress,
    change,
    edit,
    get value() {
      return { ...value }
    },
  }
}

// One small renderer, created only when needed. Draw on input, with no second animation loop.
function portraitView(dress) {
  const scene = new T.Scene(),
    hero = avatar(scene, dress)
  const camera = new T.PerspectiveCamera(33, 0.65, 0.1, 10)
  camera.position.set(0, 1.4, 3.8)
  camera.lookAt(0, 0.98, 0)
  const sun = new T.DirectionalLight(0xffefd8, 2.4)
  sun.position.set(3, 5, 4)
  scene.add(sun, new T.HemisphereLight(0xfffaff, 0xffddb5, 1.8))
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setSize(312, 480, false)
  hero.reset(-Math.PI)
  hero.step({ x: 0, z: 0 }, 0, 0, 0, 0.03)
  hero.group.visible = true
  let angle = 0
  return {
    canvas: renderer.domElement,
    draw(turn = false) {
      if (turn) angle = (angle + 1) % 4
      hero.group.rotation.y = -0.42 + (angle * Math.PI) / 2
      renderer.render(scene, camera)
    },
  }
}
