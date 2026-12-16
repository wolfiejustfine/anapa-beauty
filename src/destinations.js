import { views } from './resort-path.js'
import { bikeEnd, exitGrove, exitBank, southViews } from './south-path.js'
import { mapped } from './geography.js'
import { axis, site } from './site.js'
import { stops } from './stories.js'
import { museumRoute, northWalk } from './district.js'
import { places } from './explore.js'
import { bay, route } from './port-path.js'
import { beachView, riverView, sailsView } from './central-path.js'
import { portal, arch } from './antique-path.js'
import { outings } from './outings.js'

const promenade = (z) => [axis(z), z]
const point = (p) => [p.x, p.z]
export const groups = { all: 'Все', sea: 'Берег', town: 'Город', history: 'История' }
const dock = site.cycle
const light = {
  key: 'promenade',
  title: 'Анапский маяк',
  short: 'Маяк',
  group: 'history',
  symbol: 'light',
  story: 1,
  walk: promenade(0),
  pin: [0, 0],
  bike: promenade(0),
  car: [15, -31],
  text: 'Чёрно-белая башня над обрывом. С набережной видны фонарь и длинная линия берега.',
}
const bicycle = {
  key: 'bike',
  title: 'Велосипед у маяка',
  short: 'Велосипед',
  group: 'town',
  symbol: 'bike',
  pin: dock,
  walk: promenade(dock[1]),
  bike: dock,
  car: [15, -31],
  text: 'Бирюзовый велосипед у скамейки. Подойдите к нему и нажмите «Сесть на велосипед».',
}
const sea = {
  key: 'sea',
  title: 'Вид на море',
  short: 'У перил',
  group: 'sea',
  walk: promenade(15),
  bike: promenade(15),
  text: 'С площадки у перил хорошо видны парусники и закат над морем.',
}
export const destinations = mapped
  ? [
      light,
      {
        key: 'car',
        title: 'Москвич-412',
        short: 'Стоянка',
        group: 'town',
        symbol: 'car',
        story: 4,
        pin: [43, -30],
        walk: [46.95, -33.72],
        car: [43, -31],
        text: 'Крепостная, 1А. На стоянке у отеля можно осмотреть винтажный автомобиль и сесть за руль.',
      },
      {
        key: 'museum',
        short: 'Музей',
        group: 'history',
        story: 0,
        pin: [158, 28],
        walk: museumRoute.points.at(-1),
        car: [169, 51],
        text: 'Узнайте, как Анапа стала курортом. От Протапова сверните к площади с широкой лестницей.',
      },
      {
        key: 'terrace',
        short: 'Кафе',
        group: 'town',
        symbol: 'cup',
        story: 3,
        pin: [14, 30],
        walk: promenade(31),
        bike: promenade(31),
        car: [15, 50],
        text: 'Терраса над набережной с видом на маяк. У входа можно перейти в зал.',
      },
      bicycle,
      {
        key: 'gate',
        short: 'Санаторий',
        group: 'town',
        story: 2,
        walk: northWalk.at(-1),
        car: [86, -139],
        text: 'Пройдите по Лечебной до проходной с часами на углу улицы Кирова.',
      },
      {
        key: 'street',
        title: 'Лечебная улица',
        short: 'Лечебная',
        group: 'town',
        walk: point(places.street),
        car: [81, 26],
        text: 'Тихая улица между Крепостной и Протапова. Сверните к музею или вернитесь к морю.',
      },
      {
        key: 'high',
        short: 'Высокий берег',
        group: 'sea',
        story: 5,
        walk: promenade(165.8),
        bike: promenade(165.8),
        text: 'Дорожка над обрывом ведёт вдоль ограды к изгибу берега и парусам на фонарях.',
      },
      {
        key: 'headland',
        story: 14,
        title: 'Над обрывом у улицы Толстого',
        short: 'У Толстого',
        group: 'sea',
        walk: point(southViews.headland),
        bike: bikeEnd,
        car: exitBank,
        text: 'Здесь аллея поворачивает у края склона. Вдоль моря можно вернуться к маяку, а на восток дорожка ведёт к Ореховой роще.',
      },
      {
        key: 'grove',
        story: 13,
        title: 'Ореховая роща',
        short: 'Ореховая роща',
        group: 'town',
        walk: point(southViews.grove),
        bike: bikeEnd,
        car: exitGrove,
        text: 'Найдите сухой фонтан среди сосен и роз. Вечером струи подсвечиваются. На машине удобнее подъехать с улицы Маяковского, а дальше идти пешком.',
      },
      {
        key: 'bay',
        short: 'Малая бухта',
        group: 'sea',
        walk: point(bay),
        bike: point(bay),
        story: 6,
        text: 'Остановитесь у перил над бухтой. Отсюда видны поворот набережной и пляж под скалами.',
      },
      {
        key: 'port',
        short: 'Порт',
        group: 'sea',
        walk: route.at(-1),
        bike: outings[3].points.at(-1),
        story: 7,
        text: 'У входа в морской порт видны причалы. На велосипеде можно доехать до спуска и дальше пройти пешком.',
      },
      {
        key: 'scarlet',
        short: 'Алые паруса',
        group: 'town',
        story: 8,
        walk: point(sailsView),
        text: 'У кораблика на верхней аллее начинается прогулка к античному кварталу и Русским воротам.',
      },
      {
        key: 'entrance',
        short: 'Горгиппия',
        group: 'history',
        story: 11,
        walk: point(portal),
        text: 'За аркой археологического музея открывается вид на каменные основания древних домов.',
      },
      {
        key: 'gates',
        short: 'Русские ворота',
        group: 'history',
        story: 12,
        walk: point(arch),
        text: 'Каменная арка у парка. Дорожка вдоль музейной ограды ведёт обратно к морю.',
      },
      {
        key: 'beach',
        short: 'Пляж',
        group: 'sea',
        story: 9,
        walk: point(beachView),
        text: 'С аллеи у Центрального пляжа можно спуститься на песок и найти дорожку к пирсу.',
      },
      {
        key: 'pier',
        title: 'Центральный пирс',
        short: 'Пирс',
        group: 'sea',
        walk: point(places.pier),
        text: 'Деревянный настил уходит в море. Обернитесь, чтобы увидеть всю дугу песчаного пляжа.',
      },
      {
        key: 'shore',
        title: 'У кромки воды',
        short: 'У воды',
        group: 'sea',
        walk: point(places.shore),
        text: 'Песчаный берег рядом с пирсом. Подойдите к линии прибоя и посмотрите на отражения.',
      },
      ...[
        [
          'strand',
          'Пляж Малой Бухты',
          'Малая Бухта',
          'sea',
          'Пройдите по настилу мимо жёлтых зонтов. На востоке лестница ведёт к верхней набережной.',
        ],
        [
          'victory',
          'Парк 30-летия Победы',
          'Парк Победы',
          'town',
          'С центральной аллеи сверните к карусели. Сквозь кроны видно колесо обозрения с разноцветными кабинками.',
        ],
        [
          'arcade',
          'Арка Центрального пляжа',
          'Арка пляжа',
          'sea',
          'Пройдите через белую аркаду со стороны Гребенской и выйдите к песку.',
        ],
        [
          'pioneer',
          'Пионерский проспект',
          'Проспект',
          'town',
          'У дельфинария тротуар идёт вдоль проспекта. По нему можно вернуться к мосту через Анапку.',
        ],
        [
          'mountain',
          'Лысая гора',
          'Лысая гора',
          'sea',
          'Дорога по гребню приводит к верхней площадке спуска. Посмотрите на изгиб берега с высоты.',
        ],
        [
          'steps',
          'Спуск «800 ступеней»',
          '800 ступеней',
          'sea',
          'Спускайтесь между перилами, поворачивая на площадках. Внизу узкая полоса гальки и открытое море.',
        ],
        [
          'shingle',
          'Берег у подножия скал',
          'Под скалами',
          'sea',
          'Лестница к вершине начинается чуть дальше по берегу. До нижней площадки около сорока метров.',
        ],
      ].map(([key, title, short, group, text]) => ({
        key,
        title,
        short,
        group,
        text,
        walk: point(views[key]),
      })),
      {
        key: 'river',
        short: 'Анапка',
        group: 'sea',
        story: 10,
        walk: point(riverView),
        text: 'По деревянному мосту можно перейти через реку и оглянуться на набережную.',
      },
    ]
  : [light, bicycle, sea]
for (const p of destinations) {
  p.title ??= stops[p.story].title
  p.pin ??= p.walk
  const view = mapped ? p.key : 'art-' + p.key
  p.picture = globalThis.anapaViews?.[view] || './photos/views/' + view + '.jpg'
  if (!mapped) {
    delete p.car
    delete p.story
  }
}
