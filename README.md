# Анапа. Красиво

Создано Аланом Кодзаевым · Anapa AI Lab

[![Анапа. Красиво · «Москвич-412» у Анапского маяка](preview/anapa-krasivo.jpg)](https://wolfiejustfine.github.io/anapa-beauty/)

**[Открыть город](https://wolfiejustfine.github.io/anapa-beauty/)** · [Обзорный тур](https://wolfiejustfine.github.io/anapa-beauty/?view=demo) · [Панорама 360°](https://wolfiejustfine.github.io/anapa-beauty/?view=panorama) · [За руль](https://wolfiejustfine.github.io/anapa-beauty/?view=drive&person=3) · [Скачать 1.6.1](https://github.com/wolfiejustfine/anapa-beauty/releases/download/v1.6.1/Anapa-Krasivo.html)

## От аркады до Лысой горы · 1.6.1

[![Аллея у входа на Центральный пляж](photos/views/arcade.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=arcade&time=17:18)

**[Сравнить 11 ракурсов до и после](https://wolfiejustfine.github.io/anapa-beauty/preview/compare-161.html)** · [Парк с высоты](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=victory&time=17:18) · [Пройти к морю](https://wolfiejustfine.github.io/anapa-beauty/?view=steps&time=17:18)

У белой аркады и в парке теперь та же круговая кладка, что у маяка. Вдоль аллей цветут лаванда и герань. На Пионерском проспекте появились новые детали остекления и навеса дельфинария. В Малой Бухте с дощатого настила видны парусник и ряды жёлтых зонтов. На южной тропе среди выветренных скал растут полевые цветы.

Сравнение собрано из кадров самой игры при одинаковом времени суток. На пляже Малой Бухты и под скалами изменилось направление взгляда. Декор, растения и прогулочные сцены передают атмосферу курорта. План зданий и сеть маршрутов сохранены.

## Расширение Анапы · 1.6.0

[![Колесо обозрения и карусель в парке 30-летия Победы](preview/ANAPA-160-park.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=victory&time=17:18)

В планировке **По карте** откройте **Меню → Карта и маршруты**. Выберите место и нажмите **Переместиться сюда** или проложите путь пешком. Эти же места можно осмотреть в свободном полёте.

| На берегу | В городе | На юге |
| --- | --- | --- |
| [![Настил в Малой Бухте](photos/views/strand.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=strand) | [![В парке](photos/views/victory.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=victory) | [![Лысая гора](photos/views/mountain.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=mountain) |
| [Малая Бухта](https://wolfiejustfine.github.io/anapa-beauty/?view=strand) | [Парк 30-летия Победы](https://wolfiejustfine.github.io/anapa-beauty/?view=victory) | [Лысая гора](https://wolfiejustfine.github.io/anapa-beauty/?view=mountain) |
| [![Белая аркада](photos/views/arcade.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=arcade) | [![Дельфинарий](photos/views/pioneer.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=pioneer) | [![Верхний марш](photos/views/steps.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=steps) |
| [Арка Центрального пляжа](https://wolfiejustfine.github.io/anapa-beauty/?view=arcade) | [Пионерский проспект](https://wolfiejustfine.github.io/anapa-beauty/?view=pioneer) | [«800 ступеней»](https://wolfiejustfine.github.io/anapa-beauty/?view=steps) |

На лестнице идите вперёд и поворачивайте камеру на площадках. Можно начать [у подножия скал](https://wolfiejustfine.github.io/anapa-beauty/?view=shingle) или посмотреть [спуск с моря](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=steps). Новые маршруты пешеходные. Велосипед и машина доступны на прежних участках. Колесо и карусель движутся, посадки на аттракционы в этой версии нет.

### Как устроена модель

Основа [геометрии районов](src/resort-data.js) © [участники OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0. Сверяли [лестницу](https://www.openstreetmap.org/way/288606740), [колесо в парке](https://www.openstreetmap.org/node/10109570044), [дельфинарий](https://www.openstreetmap.org/way/170506903) и [Гребенскую](https://www.openstreetmap.org/way/178302326). Снимки Esri World Imagery использовались для визуальной проверки. Перепад высот на юге приблизительно восстановлен по [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/). В модели 837 ступеней по разметке OSM. В [описаниях спуска](https://gorbilet.ru/blog/news/spusk-800-stupenej-v-anape) встречаются и другие подсчёты.

У 47 из 380 новых контуров домов указана этажность. Остальные высоты, фасады, дорожки между участками и оформление аттракционов стилизованы. Визуальные ориентиры включают [Малую Бухту](https://gorod-kurort-anapa.ru/plyazhi/anapa/malaya-buhta), [арку на Центральном пляже](https://kubnews.ru/obshchestvo/2026/04/30/v-anape-vosstanovili-vkhodnuyu-arku-na-tsentralnom-plyazhe/) и [колесо обозрения](https://anapastar.ru/articles/koleso-obozreniya-v-anape/). Превью сняты в самой игре.

## Свободное путешествие · 1.5.0

**[Отдохнуть на скамейке](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&view=bench&time=18:00)** · [Пройтись от третьего лица](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade&person=3&time=18:00) · [Попробовать парковку](https://wolfiejustfine.github.io/anapa-beauty/?view=drive&person=3) · [Зайти в кафе](https://wolfiejustfine.github.io/anapa-beauty/?visit=hall)

[![Отдых на набережной у маяка](preview/ANAPA-150-bench.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&view=bench&time=18:00)

На [главной странице](https://wolfiejustfine.github.io/anapa-beauty/) нажмите **Продолжить**, чтобы вернуться к последней прогулке. Можно снова оказаться на скамейке, в кафе, музее, отеле, на велосипеде или за рулём. Транспорт при загрузке стоит. Для новой прогулки выберите **Другие режимы → С начала у маяка**.

| Что попробовать | Как это сделать |
| --- | --- |
| [Сменить одежду](preview/ANAPA-150-wardrobe.jpg) | Откройте **Меню → Мой персонаж**. Выберите цвета, шляпу и рюкзак. Нажмите на модель, чтобы повернуть её. |
| [Настроить ракурс](preview/ANAPA-150-walk.jpg) | **V** меняет вид. В разделе «Мой персонаж» выберите положение камеры за спиной. Колесо мыши и щипок меняют дистанцию. |
| Отдохнуть | Подойдите к скамейке со стороны моря и нажмите **E** или «Присесть». Поворачивайте камеру, сидя на месте. Чтобы встать, нажмите **E** ещё раз. В планировке «По карте» есть ещё три места севернее маяка. |
| [Найти транспорт](preview/ANAPA-150-bike.jpg) | В меню выберите **К велосипеду** или **К «Москвичу-412»**. Персонаж окажется рядом с оставленным транспортом. Нажмите **E** для посадки. |
| [Припарковаться](preview/ANAPA-150-parking.jpg) | В ручном режиме держите **Shift** для медленного хода. На телефоне слегка отклоните джойстик. Задний ход во внешнем виде показывает траекторию. Красная линия отмечает препятствие или край дороги. **P** включает и снимает стояночный тормоз. **E** оставляет машину на месте. |

Сохранения остаются в текущем браузере отдельно для каждой планировки. Сайт и скачанный HTML используют разные хранилища. Без доступа к хранилищу «Продолжить» работает до перезагрузки. Прямые ссылки открывают указанный вид. Специально выбранная поездка с начала маршрута ставит нужный транспорт на старт.

## Жизнь курортного города · 1.4.0

**[Уличные артисты](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=concert&time=18:00)** · [Фото на память](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=photo&time=18:00) · [Дельфины в море](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=dolphins&time=18:00) · [Сравнить с 1.3.0](https://wolfiejustfine.github.io/anapa-beauty/preview/compare-140.html)

[![Дельфины у Высокого берега в вечернем свете](preview/ANAPA-140-artsea-after.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&view=fly&spot=dolphins&time=18:00)

С 10:00 до 21:30 в сухую погоду у маяка выступают гитарист и жонглёр. Чтобы услышать гитару, нажмите на сцену или клавишу движения. Повернитесь к морю и отойдите по набережной. Музыка станет тише, а прибой будет слышен со стороны воды. Звук можно отключить в меню.

| [Уличное выступление](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=concert&time=18:00) | [Фотограф и пёс](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=photo&time=18:00) |
| --- | --- |
| ![Гитарист и жонглёр перед цветником](preview/ANAPA-140-concert-after.jpg) | ![Пара фотографируется у моря](preview/ANAPA-140-photo-after.jpg) |
| [Семейная прогулка](https://wolfiejustfine.github.io/anapa-beauty/?view=family&time=18:00) | [С чемоданом вдоль моря](https://wolfiejustfine.github.io/anapa-beauty/?view=guests&time=18:00) |
| ![Семья с воздушным шаром](preview/ANAPA-140-family-after.jpg) | ![Путешественники с чемоданом](preview/ANAPA-140-guests-after.jpg) |

В свободном полёте откройте «Ориентиры». Там можно перейти к артистам, фотографу или дельфинам. На прогулке поищите кота на скамейке у велосипеда. После заката людей на набережной становится меньше. Расписание персонажей и маршруты животных придуманы для игры.

Все кадры сделаны в самой 3D-сцене. В десяти парах совпадают положение камеры и время суток. Для новых ракурсов в 1.3.0 добавлены только точки съёмки. Геометрия города © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.

## Свет и атмосфера · 1.3.0

**[Рассвет над городом](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=dawn&time=05:30)** · [Закат над морем](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=horizon&time=19:40) · [Вечер у маяка](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade&time=19:40) · [Сравнить с 1.2.4](https://wolfiejustfine.github.io/anapa-beauty/preview/compare-130.html)

[![Зажигаются фонари на набережной у Анапского маяка](preview/ANAPA-130-evening-after.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade&time=19:40)

В 05:30 с моря видно, как солнце поднимается над крышами за маяком. К вечеру облака розовеют, по воде тянется солнечная дорожка, на брусчатке загораются блики от фонарей. Новая точка «Рассвет над городом» доступна в ориентирах свободного полёта. Время в игре можно менять отдельно.

| [По концепту · прогулка](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&view=promenade&time=18:00) | [По карте · прогулка](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade&time=18:00) |
| --- | --- |
| ![Набережная и море в 18 часов](preview/ANAPA-130-walk-after.jpg) | ![Маяк с уровня глаз в 18 часов](preview/ANAPA-130-promenade-after.jpg) |
| [По концепту · сверху](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&view=miniature&time=18:00) | [По карте · сверху](https://wolfiejustfine.github.io/anapa-beauty/?view=miniature&time=18:00) |
| ![Вид сверху на мыс и променад](preview/ANAPA-130-art-after.jpg) | ![Маяк и кварталы Высокого берега](preview/ANAPA-130-miniature-after.jpg) |

В галерее десять пар кадров с одинаковыми точками съёмки и временем внутри каждой пары. Для утреннего вида в 1.2.4 перенесено только положение новой камеры. Освещение передаёт летний день в художественной интерпретации. Новые силуэты дальних мысов видны только в планировке по концепту. В режиме «По карте» сохранено расположение зданий. Геометрия города © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.

## Фонарь маяка и набережная · 1.2.4

**[Подлететь к фонарю](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=optic&time=16:40)** · [Крыши у маяка](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&view=fly&spot=roofs&time=16:40) · [Сравнить с 1.2.3](https://wolfiejustfine.github.io/anapa-beauty/preview/compare-124.html)

[![Линза и галерея Анапского маяка над Высоким берегом](preview/ANAPA-124-optic-after.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=optic&time=16:40)

В меню выберите свободный полёт и откройте «Ориентиры». У «Фонаря маяка» можно облететь галерею и рассмотреть стеклянные призмы. С точки «Крыши у маяка» видны ряды черепицы, коньки, ставни и водостоки. Спуститесь на набережную, чтобы рассмотреть чугунные завитки под матовыми плафонами.

| [Прогулка по концепту](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&view=promenade&time=16:40) | [Прогулка по карте](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade&time=16:40) |
| --- | --- |
| ![Маяк и дом с терракотовой крышей](preview/ANAPA-124-walk-after.jpg) | ![Маяк с уровня глаз на набережной](preview/ANAPA-124-promenade-after.jpg) |
| [Дом у маяка](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&view=fly&spot=roofs&time=16:40) | [Крыши по карте](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=roofs&time=16:40) |
| ![Черепица и ставни](preview/ANAPA-124-villa-after.jpg) | ![Зелёные крыши за кипарисами](preview/ANAPA-124-roofs-after.jpg) |

Восемь пар кадров сняты в одинаковых ракурсах и при одинаковом времени суток внутри каждой пары. Для новых ракурсов в 1.2.3 перенесены только положения камеры. Ориентиром для кладки и каркаса послужило [фото маяка 2007 года](photos/light2007.jpg). Цвет, устройство оптики и декор фасадов выбраны по концептам. Расположение зданий в планировке по карте сохранено. Геометрия города © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.

## Пинии и цветники · 1.2.3

**[Прогулка по концепту](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&view=promenade&time=16:40)** · [Цветник у маяка](https://wolfiejustfine.github.io/anapa-beauty/?view=flowers&time=16:40) · [Сравнить с 1.2.2](https://wolfiejustfine.github.io/anapa-beauty/preview/compare-123.html)

[![Ветви пиний, кипарисы и лаванда на набережной у маяка](preview/ANAPA-123-walk-after.jpg)](https://wolfiejustfine.github.io/anapa-beauty/preview/compare-123.html)

На набережной между ветвями сосен видно небо. У скамейки цветёт герань, за ней колышется лаванда. Откройте вид на клумбу и смените ясную погоду на дождь. Порывы ветра двигают траву и стебли, а вместе с ними смещаются и тени.

| [У скамейки](https://wolfiejustfine.github.io/anapa-beauty/?view=flowers&time=16:40) | [Ореховая роща](https://wolfiejustfine.github.io/anapa-beauty/?view=grove-air&time=16:40) |
| --- | --- |
| ![Цветник у фонаря](preview/ANAPA-123-bed-after.jpg) | ![Кроны вокруг фонтана](preview/ANAPA-123-grove-after.jpg) |
| [Маяк по концепту](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&view=miniature&time=16:40) | [Маяк по карте](https://wolfiejustfine.github.io/anapa-beauty/?view=miniature&time=16:40) |
| ![Пиния над набережной](preview/ANAPA-123-art-after.jpg) | ![Зелень на Высоком берегу](preview/ANAPA-123-miniature-after.jpg) |

На странице сравнения можно перетащить ползунок между двумя версиями и открыть выбранный вид в 3D. В каждой паре кадров совпадают камера и время суток. Растения смоделированы по художественным ориентирам. Геометрия города © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.

## Скалы Высокого берега · 1.2.2

**[У кромки воды](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=surf&time=16:40)** · [С высоты](https://wolfiejustfine.github.io/anapa-beauty/?view=cliffs&time=16:40) · [Сравнить с версией 1.2.1](https://wolfiejustfine.github.io/anapa-beauty/preview/compare-122.html)

[![Высокий берег со стороны моря](preview/ANAPA-122-surf-after.jpg)](https://wolfiejustfine.github.io/anapa-beauty/preview/compare-122.html)

В меню выберите **Свободный полёт → Ориентиры → У кромки воды**. Пролетите вдоль скал и посмотрите, как пласты известняка прерываются у трещин. На уступах растут кусты и сухие травы. Ниже лежат россыпи камней, а в воде пена обходит выступающие из моря глыбы.

| [Над прибоем](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=breakers&time=16:40) | [Маяк в художественной планировке](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&view=miniature&time=16:40) |
| --- | --- |
| ![Валуны в зоне прибоя](preview/ANAPA-122-breakers.jpg) | ![Склон под маяком](preview/ANAPA-122-art-after.jpg) |

[Дальше к Ореховой роще](https://wolfiejustfine.github.io/anapa-beauty/?view=headland-air&time=16:40) склон становится положе. [На кадре с высоты](preview/ANAPA-122-headland-air.jpg) видны участки кустарника между камнями.

Линия берега в основной планировке следует прежней карте. Геометрия города © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. Форма отдельных уступов, трещин и валунов создана по художественным ориентирам проекта. На странице сравнения доступны три пары кадров с одинаковым положением камеры и временем суток. Фаза волн и положение лодок могут различаться.

## Море и прибой · 1.2.1

**[Над прибоем](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=breakers&time=16:40)** · [Закат над морем](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=horizon&time=19:30) · [Сравнить с версией 1.2.0](https://wolfiejustfine.github.io/anapa-beauty/preview/compare-121.html)

[![Пена у камней и прозрачное мелководье Высокого берега](preview/ANAPA-121-breakers.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=breakers&time=16:40)

В меню выберите **Свободный полёт → Ориентиры → Над прибоем**. Посмотрите вниз на камни у берега, затем поднимитесь выше и повернитесь к солнцу. При смене погоды меняется волнение, а в сумерках на воде появляется лунная дорожка.

| [У кромки воды](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=surf&time=16:40) | [Центральный пирс](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=pier&time=16:40) |
| --- | --- |
| ![Волны у скал](preview/ANAPA-121-surf.jpg) | ![Прибой у песчаного пляжа](preview/ANAPA-121-pier.jpg) |
| [Вечер на море](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=horizon&time=19:30) | [По концепту](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&view=miniature&time=16:40) |
| ![Закат и отражения](preview/ANAPA-121-gold.jpg) | ![Маяк и мелководье](preview/ANAPA-121-art.jpg) |

Волны, качка парусников и следы на воде используют общую модель. У Высокого берега и Центрального пляжа под водой находится отдельный рельеф. Глубины, подводные камни и световые узоры созданы художественными средствами. Для сравнения версий использованы одинаковые точки камеры и время суток. Положение лодок и фаза волн меняются во время съёмки.

## Виртуальный туристический город · 1.2.0

**[День у маяка](https://wolfiejustfine.github.io/anapa-beauty/?excursion=day)** · **[Улица Анапы](https://wolfiejustfine.github.io/anapa-beauty/?excursion=street)**

[![Вид на маяк с балкона отеля в игре](preview/ANAPA-120-balcony.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?visit=hotel&time=16:40)

**День у маяка** начинается в номере на Крепостной. Пройдите между кроватью и столом, выйдите на балкон и найдите красный фонарь над соснами. Затем загляните в музей и кафе. В конце прогулки вы увидите башню с открытой террасы.

**Улица Анапы** проходит в одном зале. Найдите книжную лавку, мануфактуру и витрину со шляпами. У каждой есть своя загадка. Можно вернуться к витрине и рассмотреть её ещё раз.

| [Номер отеля «Маяк»](https://wolfiejustfine.github.io/anapa-beauty/?visit=hotel) | [Краеведческий музей](https://wolfiejustfine.github.io/anapa-beauty/?visit=museum) |
| --- | --- |
| ![Двухместный номер](preview/ANAPA-120-hotel.jpg) | ![Музейная улица с тремя лавками](preview/ANAPA-120-museum.jpg) |
| [Зал кафе «Маяк»](https://wolfiejustfine.github.io/anapa-beauty/?visit=hall) | [Открытая терраса](https://wolfiejustfine.github.io/anapa-beauty/?visit=terrace) |
| ![Стойка кафе](preview/ANAPA-120-hall.jpg) | ![Терраса над набережной](preview/ANAPA-120-terrace.jpg) |

В планировке **По карте** выберите **Другие режимы → Экскурсии** на старте или **Меню → Экскурсии** в городе. Кнопки под маршрутами открывают каждое место для свободной прогулки.

- Идите клавишами **WASD**, стрелками или джойстиком. Поверните камеру, потянув изображение мышью или пальцем.
- Стрелка вверху показывает направление и расстояние. **E** или кнопка на экране открывает подсказку, а у цели — вопрос. После ответа нажмите кнопку следующей остановки. Между зданиями игра переносит вас ко входу в следующий интерьер.
- **Esc** или кнопка выхода возвращает на улицу. При доступном хранилище браузера сохраняются следующая остановка каждой экскурсии и отметки о прохождении. Их можно увидеть в меню экскурсий.

Интерьеры и предметы смоделированы в 3D. Виды с балкона и террасы меняются вместе с погодой и временем в городе. Обстановка и размеры комнат приблизительные. Ориентирами для [отеля на Крепостной, 1А](https://hotels.tinkoff.ru/travel/hotels/new/hotels/1454027/) послужили [фотографии номеров под прежним названием «Боспор»](https://nash-yug.ru/otdyh-v-anape/object/otel-bospor-l42748/). Для музейного зала выбраны три витрины по [описанию выставки «Улица Анапы»](https://museumanapa.ru/улица/). Источники для прогулки у моря — [кафе «Маяк»](https://cafemayachok.ru/) и [Культура.РФ](https://www.culture.ru/institutes/13913/mayak-v-anape).

## От маяка до Ореховой рощи · 1.1.0

**[Выйти на Высокий берег](https://wolfiejustfine.github.io/anapa-beauty/?view=headland)** · [Подойти к фонтану](https://wolfiejustfine.github.io/anapa-beauty/?view=grove) · [Включить вечернюю подсветку](https://wolfiejustfine.github.io/anapa-beauty/?view=grove&time=21:00)

[![Дорожка над обрывом у улицы Толстого](preview/ANAPA-110-headland.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=headland)

| [Высокий берег с моря](https://wolfiejustfine.github.io/anapa-beauty/?view=headland-air) | [Аллеи и площадь с высоты](https://wolfiejustfine.github.io/anapa-beauty/?view=grove-air) |
| --- | --- |
| ![Склон и улица Толстого](preview/ANAPA-110-headland-air.jpg) | ![Ореховая роща](preview/ANAPA-110-grove-air.jpg) |
| [![У фонтана](preview/ANAPA-110-grove.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=grove) | [![Вечерние струи](preview/ANAPA-110-night.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=grove&time=21:00) |

В игре откройте **Меню → Карта и маршруты** и выберите **Ореховая роща**. Можно переместиться сразу к фонтану или пройти весь путь от маяка.

- **Пешком** около 1,9 км по Высокому берегу и аллеям. На площади можно пройти между струями воды.
- **На велосипеде** около 1,3 км до улицы 40 лет Победы. Дальше около 660 м пешком. На остановке нажмите **E** или **Сойти**.
- **На «Москвиче»** около 2,2 км от стоянки на Крепостной до угла Таманской и Маяковского. Остановитесь и нажмите **E** или **Выйти из авто**. Последние 129 м до площади пройдите пешком. Подсказки показывают повороты, машиной управляете вы.

На карте появился и второй пункт **Над обрывом у улицы Толстого**. Оба места можно добавить в избранное и включить в свой маршрут.

### Как построен южный участок

Берег, уличная сеть и 839 дополнительных контуров зданий взяты из [OpenStreetMap](https://www.openstreetmap.org/#map=16/44.8805/37.3090). Геоданные в [src/south-data.js](src/south-data.js) © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Добавлен 31 участок проезжей части общей длиной около 7,8 км. Для 30 зданий использована указанная на карте этажность, для остальных высота приблизительная и зависит от площади контура.

В оформлении площади помогли [фотографии июня 2026 года](https://otzovik.com/review_18411030.html). Фасады, озеленение, перепады высот и отдельные переходы между аллеями стилизованы. Расстояния и доступность проходов относятся к игровой модели.

## Живая Анапа · 1.0.9

[![Фотограф и два парусника у Центрального пирса](preview/ANAPA-109-pier.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=pier)

Начните с [Центрального пирса](https://wolfiejustfine.github.io/anapa-beauty/?view=pier). С обеих сторон проходят полосатые парусники, а ближе к берегу гребцы ведут каяки вдоль пляжа. У перил можно застать фотографа за съёмкой. [Спуститесь на песок](https://wolfiejustfine.github.io/anapa-beauty/?view=shore), чтобы пройти по настилу мимо отдыхающих с книгами. [Посмотреть кадр с пляжа](preview/ANAPA-109-shore.jpg).

| [У маяка](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade) | [На городской улице](https://wolfiejustfine.github.io/anapa-beauty/?view=street) |
| --- | --- |
| [![Прогулка по набережной](preview/ANAPA-109-promenade.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade) | [![Микроавтобус с досками для сёрфинга](preview/ANAPA-109-street.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=street) |

У прохожих разный шаг. Они поворачиваются к собеседнику, жестикулируют и переводят взгляд. В потоке машин можно встретить седан, купе, универсал с чемоданами и микроавтобус с досками для сёрфинга. За рулём по-прежнему доступен [«Москвич-412»](https://wolfiejustfine.github.io/anapa-beauty/?view=drive&person=3).

## Свет и фактура Высокого берега · 1.0.8

**[Сравнить до и после](https://wolfiejustfine.github.io/anapa-beauty/preview/compare-108.html)** · [У маяка](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade) · [С высоты](https://wolfiejustfine.github.io/anapa-beauty/?view=miniature)

| [По карте](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade) | [По концепту](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&view=miniature) |
| --- | --- |
| ![Фонари и цветники на набережной](preview/ANAPA-108-geo-promenade-after.jpg) | ![Маяк и дом смотрителя с высоты](preview/ANAPA-108-art-miniature-after.jpg) |

На прогулке присмотритесь к швам между плитками, фактуре камня на маяке и отражениям в окнах. С высоты видны изгибы ветвей, подсвеченные кроны сосен, слои известняка и блики на волнах. В основной планировке сохранены контуры зданий и положение дорог. Для композиции, близкой к рисункам, выберите **Настройки → Планировка → По концепту**.

В сравнении доступны четыре пары кадров из 3D-сцены. В каждой паре совпадают положение камеры, освещение по времени суток и настройки графики. Сдвигайте границу мышью, пальцем или стрелками и нажмите **Открыть в 3D**, чтобы продолжить прогулку с выбранного ракурса.

## Свой маршрут · 1.0.7

**[Составить прогулку](https://wolfiejustfine.github.io/anapa-beauty/?route=1)** · [Карта и избранное](https://wolfiejustfine.github.io/anapa-beauty/?map=1)

[![Пеший маршрут к Анапке через Малую бухту, порт и Центральный пирс](preview/ANAPA-107-coast.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?route=1)

1. Откройте **Карта и маршруты** в меню города или на стартовом экране в разделе **Другие режимы**. Нажмите сердечко у понравившегося места, чтобы найти его позже во вкладке **Избранное**.
2. Во вкладке **Маршрут** нажмите **Выбрать места**. Добавляйте остановки по порядку, нажимая на метки карты или строки списка. Можно перейти в избранное или воспользоваться поиском. Нажмите **Показать маршрут**.
3. Измените порядок стрелками ↑ и ↓. Нажмите название остановки, чтобы приблизить её на карте. Сплошная линия показывает путь к ближайшей цели, пунктир — следующие участки. Жёлтая метка показывает, куда идти сейчас.
4. Нажмите **Начать прогулку** и управляйте персонажем. При прибытии подсказка сама переключится на следующую остановку. Нажмите подсказку для просмотра всего пути или паузы.
5. Если закрыли игру, вернитесь во вкладку **Маршрут** и нажмите **Продолжить**. Доступны позиция игрока, направление взгляда и пройденные остановки. Очистка маршрута не затрагивает избранное.

| [У маяка](https://wolfiejustfine.github.io/anapa-beauty/?route=1) | Возвращение к прогулке |
| --- | --- |
| ![Пример маршрута через маяк и кафе к музею](preview/ANAPA-107-near.jpg) | ![Сохранённая позиция и оставшийся путь](preview/ANAPA-107-resume.jpg) |

**Для первой прогулки** выберите готовый пример «У маяка» в пустом маршруте. В основной планировке путь от набережной через маяк и кафе до краеведческого музея занимает около двух минут при обычном шаге персонажа. Расчёт времени не учитывает остановки, бег и отклонения от пути. Маршрут с несколькими остановками пешеходный. Для поездки на велосипеде или автомобиле откройте карточку отдельного места.

В каждой планировке хранится один свой маршрут и отдельное избранное. Данные записываются локально в браузере. Автономный файл и сайт могут использовать разные хранилища. Если браузер запретил сохранение, карта предупредит, что изменения доступны только в текущей вкладке.

## Открытки из Анапы · 1.0.6

**[Открыть альбом](https://wolfiejustfine.github.io/anapa-beauty/?album=1)** · [Серия по концепту](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&album=1)

[![Шесть мест для съёмки от маяка до Центрального пирса](preview/ANAPA-106-album.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?album=1)

На стартовом экране выберите **Другие режимы → Открытки из Анапы**. Во время прогулки откройте **Меню → Карта и маршруты** и в списке мест нажмите **Открытки из Анапы**.

1. Нажмите на изображение, чтобы оказаться у точки съёмки. Кнопка **Карта** под изображением позволит пройти или проехать к ней по подсказкам. У цели нажмите **Снять открытку**.
2. Поверните камеру мышью или пальцем. Для точной композиции попробуйте сетку и приближение. Если потеряли ориентир, нажмите **Вернуть ракурс**.
3. Когда появится «В кадре», нажмите **Снять**. Посмотрите результат, переснимите или выберите **Сохранить в альбом**. На открытке останутся ваш кадр из 3D-сцены, подпись, номер и дата съёмки.
4. Соберите всю серию и нажмите **Открыть плакат**. Открытки и общий плакат можно скачать в JPG. Обычный фоторежим по-прежнему снимает в PNG.

| Открытка у маяка | Плакат из шести снимков |
| --- | --- |
| ![Просмотр перед сохранением](preview/ANAPA-106-lighthouse.jpg) | ![Плакат с открытками](preview/ANAPA-106-poster.jpg) |

**Где хранятся снимки.** В этом браузере, в локальной базе IndexedDB. У планировки «По карте» шесть карточек, у «По концепту» три. У сайта и автономного HTML могут быть разные альбомы. Если хранилище недоступно, игра предупредит об этом. Скачайте важные кадры до закрытия вкладки или очистки данных браузера.

## Карта Анапы · 1.0.5

**[Открыть карту](https://wolfiejustfine.github.io/anapa-beauty/?map=1)** можно и с главного экрана через **Другие режимы → Карта и маршруты**. Во время прогулки она доступна в **Меню**.

| [Выбор места](https://wolfiejustfine.github.io/anapa-beauty/?map=1) | Поездка к музею |
| --- | --- |
| [![Карта квартала у маяка](preview/ANAPA-105-map.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?map=1) | ![Путь на автомобиле и пеший участок до входа](preview/ANAPA-105-museum.jpg) |

1. Выберите метку на карте или найдите место по названию. В основной планировке есть 19 мест в разделах «Берег», «Город» и «История». В планировке «По концепту» доступны три места у маяка.
2. Выберите способ передвижения. Пешком можно добраться до всех мест. Велосипед доступен на верхней набережной, «Москвич» — в квартале у маяка. Если вы ещё не в седле или за рулём, поездка начнётся у проката или на стоянке. На карте видны начальная точка и длина пути.
3. Следуйте стрелке над сценой. Двигайтесь с помощью **WASD**, стрелок или джойстика. Бордовый пунктир в конце пути означает, что нужно остановиться и сойти с велосипеда или выйти из машины (**E** или кнопка на экране). Подсказка переключится на пеший путь. Нажмите на неё, чтобы открыть карту или завершить маршрут.
4. Для быстрого перехода нажмите **Переместиться сюда**. Для заданий и готовых прогулок откройте **Маршруты и подробный план**.

Перетаскивайте карту мышью или пальцем, изменяйте масштаб колесом, двумя пальцами или кнопками **+** и **−**. Синяя стрелка показывает ваше положение и направление взгляда в городе. Карта служит для навигации по 3D-сцене. Расстояния примерные, подход от свободной позиции к ближайшей дорожке показан по прямой.

Миниатюры сняты в 3D-сцене. В карточках маяка и Высокого берега доступны два архивных снимка 2007 года, в том числе без сети. Ссылки на фотографии [Малой бухты (Max071086)](https://commons.wikimedia.org/wiki/File:Anapa_beach.jpg), [Горгиппии (Alexxx1979)](https://commons.wikimedia.org/wiki/File:Anapa._The_archaeological_site_of_Gorgippia_P5020637_2350.jpg) и [Русских ворот (Серж Грин)](https://commons.wikimedia.org/wiki/File:Русские_Ворота.Фрагмент.jpg) открывают Wikimedia Commons в отдельной вкладке.

## Новое меню · 1.0.4

**Начать прогулку** ведёт на набережную у маяка. В разделе **Другие режимы** можно выбрать карту, обзорный тур, «Москвич-412», велосипед, панораму или вид сверху.

| [Стартовый экран](https://wolfiejustfine.github.io/anapa-beauty/) | Другие режимы |
| --- | --- |
| [![Прогулка у маяка](preview/ANAPA-104-cover.jpg)](https://wolfiejustfine.github.io/anapa-beauty/) | ![Выбор режима с пояснениями](preview/ANAPA-104-choice.jpg) |
| [![Набережная](preview/ANAPA-104-walk.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade) | ![Меню на прогулке](preview/ANAPA-104-menu.jpg) |

В городе откройте **Меню** справа вверху. Здесь можно переключить вид, открыть карту, выбрать погоду или сделать снимок. В списке работают стрелки ↑ и ↓, **Enter** выбирает пункт, **Esc** закрывает окно.

## Свободная прогулка и ручное вождение · 1.0.3

**[Сесть за руль](https://wolfiejustfine.github.io/anapa-beauty/?view=drive&person=3)** и проехать по Крепостной можно с помощью **WASD** или **стрелок**. На первом перекрёстке решайте сами, ехать прямо или свернуть на Лечебную. Слева путь к Кирова, справа к Протапова. Если упёрлись в бордюр, отпустите газ, сдайте назад и выровняйте руль.

Остановитесь **пробелом** и нажмите **E**. Вы окажетесь рядом с машиной. Теперь можно обойти её, перейти улицу в удобном месте и пройти по траве. Бежать можно с **Shift**. Для продолжения поездки вернитесь к машине и снова нажмите **E**.

| [Из салона на закате](https://wolfiejustfine.github.io/anapa-beauty/?view=drive&time=18:45) | [Пешком по Крепостной](https://wolfiejustfine.github.io/anapa-beauty/?view=car&person=3) |
| --- | --- |
| [![Панель приборов и приёмник «Маяк»](preview/ANAPA-103-cabin.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=drive&time=18:45) | [![После выхода из машины](preview/ANAPA-103-walk.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=car&person=3) |

**V** меняет камеру. В салоне нажмите на шкалу приёмника «Маяк» или клавишу **T**, чтобы включить музыку. Она работает и без интернета. При выходе из машины радио выключается.

Прежний режим **[По маршруту](https://wolfiejustfine.github.io/anapa-beauty/?view=drive&steering=route)** доступен по нажатию на скорость. Он начинает поездку со стоянки и берёт повороты на себя. Вернуть ручное управление можно там же по ходу поездки.

## Вечерний дождь · 1.0.2

Откройте **[поездку в дождь](https://wolfiejustfine.github.io/anapa-beauty/?view=drive&steering=route&weather=rain&time=20:45)**. Удерживайте **W** или отклоните джойстик вперёд. После поворота с Крепостной на Лечебную на мокром асфальте видны блики фонарей и фар встречных машин.

| [Из салона](https://wolfiejustfine.github.io/anapa-beauty/?view=drive&steering=route&weather=rain&time=20:45) | [Вид сзади](https://wolfiejustfine.github.io/anapa-beauty/?view=drive&person=3&steering=route&weather=rain&time=20:45) |
| --- | --- |
| [![Щётки и капли на лобовом стекле](preview/ANAPA-102-cabin.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=drive&steering=route&weather=rain&time=20:45) | [![Вечер на Лечебной](preview/ANAPA-102-street.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=drive&person=3&steering=route&weather=rain&time=20:45) |

В салоне щётки включаются автоматически. Они смахивают капли только вдоль своей дуги. Темп зависит от силы дождя и скорости машины. Откройте **Меню → Время и погода**, выберите **Ясно** и дождитесь последнего взмаха. Если выйти из машины в дождь, щётки остановятся и на стекле снова соберутся капли.

## «Москвич-412» на Крепостной · 1.0.1

Для осмотра [машины на стоянке](https://wolfiejustfine.github.io/anapa-beauty/?view=car) нажмите **Осмотреть 360°**. Камера обойдёт автомобиль по кругу. Чтобы рассмотреть детали, потяните мышью или пальцем и приблизьте изображение колесом или щипком. Стрелки на экране поворачивают камеру на 45°. **Esc** возвращает на тротуар.

| [Осмотреть 360°](https://wolfiejustfine.github.io/anapa-beauty/?view=moskvich) | [Вид из салона](https://wolfiejustfine.github.io/anapa-beauty/?view=drive) |
| --- | --- |
| [![Осмотр на Крепостной](preview/ANAPA-101-orbit.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=moskvich) | [![В салоне видно дорогу позади](preview/ANAPA-101-mirror.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=drive) |

Нажмите **За руль** или **E**, чтобы начать поездку. В салонном зеркале видны улица и попутные машины. Для экономии ресурсов отражение упрощено и обновляется реже основного кадра. Клавиша **V** переключает вид и отключает отражение при съёмке снаружи.

## От маяка к бухте · 1.0.0

На первом экране уже живёт трёхмерная Анапа. Выберите **Начать прогулку**, чтобы камера спустилась на набережную к велосипеду. Потяните город мышью или пальцем, чтобы перейти к управлению миниатюрой. Нажмите на название в миниатюре или откройте **Меню → На стартовый экран**, чтобы вернуться.

| [У маяка](https://wolfiejustfine.github.io/anapa-beauty/?view=panorama) | [Крепостная](https://wolfiejustfine.github.io/anapa-beauty/?view=car) |
| --- | --- |
| [![Панорама у маяка](preview/ANAPA-100-panorama.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=panorama) | [![Винтажный «Москвич-412»](preview/ANAPA-100-car.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=car) |

**Обзорный тур** длится около минуты. Восемь остановок ведут от маяка к подножию обрыва, Малой бухте, порту, Русским воротам, «Алым парусам» и Центральному пляжу. В финале маяк виден с моря. В художественной планировке доступны три ракурса Высокого берега.

**Панорама 360°** позволяет осмотреться в каждой точке. Ведите мышью или пальцем, приближайте колесом или щипком. Стрелки на экране меняют место. Кнопка **В полёт** передаёт управление камерой. **Esc** возвращает на старт.

**Москвич-412** ждёт у гостиницы. Выберите **Другие режимы → Москвич-412**, затем **E** или **Сесть в «Москвич»**. **W** разгоняет машину, **S** тормозит, **V** переключает вид из салона и снаружи. Автомобиль доступен в планировке «По карте».

## Высокий берег вблизи · 0.9.9

[![Маяк и набережная с высоты](preview/ANAPA-099-coast.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=miniature)

В меню свободного полёта выберите [«У кромки воды»](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=surf). С этой точки видны слои известняка, мокрые камни и отступающая пена. Клавиши **E** и **Q** меняют высоту.

[![Прибой у подножия обрыва](preview/ANAPA-099-surf.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=surf)

| [Пройти к маяку](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade) | [Поехать на «Москвиче»](https://wolfiejustfine.github.io/anapa-beauty/?view=drive&person=3) |
| --- | --- |
| [![Прогулка вдоль цветников](preview/ANAPA-099-walk.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade) | [![«Москвич-412» на Крепостной](preview/ANAPA-100-car.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=drive&person=3) |

## Свет и море · 0.9.8

У маяка можно встретить [рассвет](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade&time=05:30), [проводить солнце](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade&time=19:40) и [посмотреть на ночную набережную](https://wolfiejustfine.github.io/anapa-beauty/?time=23:00).

[![Солнце уходит за горизонт. Вид с набережной у маяка](preview/ANAPA-098-sunset.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade&time=19:40)

Откройте **Меню → Время и погода**. Кнопки плавно меняют освещение. Ползунок сразу выставляет нужную минуту. Для непрерывного перехода выберите **Сутки за 2 мин**.

| [Утро у маяка](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade&time=05:30) | [Лунная ночь](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade&time=23:00) |
| --- | --- |
| ![Набережная на рассвете](preview/ANAPA-098-dawn.jpg) | ![Свет фонарей на брусчатке](preview/ANAPA-098-night.jpg) |
| [Солнечная дорожка](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=horizon&time=19:40) | [Лунная дорожка](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=horizon&time=23:00) |
| ![Закат над морем](preview/ANAPA-098-gold.jpg) | ![Луна над морем](preview/ANAPA-098-moon.jpg) |

В свободном полёте выберите **Ориентиры → Закат над морем**. Камера переместится над берегом и сохранит выбранное время. В сумерках загораются фонари и окна. Луч маяка делает полный оборот за 16 секунд. Положение светил и ритм маяка заданы для летней сцены в игре.

[![Маяк и дома Высокого берега ночью](preview/ANAPA-098-tower.jpg)](https://wolfiejustfine.github.io/anapa-beauty/?time=23:00)

## Управление машиной


**[Сразу за руль](https://wolfiejustfine.github.io/anapa-beauty/?view=drive&person=3)** · [К стоянке](https://wolfiejustfine.github.io/anapa-beauty/?view=car) · [Из салона](https://wolfiejustfine.github.io/anapa-beauty/?view=drive)

В миниатюре «По карте» выберите **Меню → К «Москвичу-412»**. У машины выберите **Сесть в «Москвич»**.

| Действие | Клавиши |
| --- | --- |
| Сесть или выйти | E |
| Разгон, торможение с переходом на задний ход | W, S или ↑, ↓ |
| Повернуть руль | A, D или ←, → |
| Затормозить без заднего хода | Пробел |
| Развернуться после остановки | R |
| Переключить вид из салона и сзади | V |

На телефоне тяните джойстик вперёд и в стороны, для остановки нажмите **Тормоз**. Нажмите на скорость, чтобы выбрать режим вождения или вернуться на стоянку у гостиницы. Ездить можно по улицам у маяка и по городской сети до Ореховой рощи.

### Кадры из игры


| С места водителя | Вид сзади |
| --- | --- |
| ![Руль и приборы](preview/ANAPA-100-dashboard.jpg) | ![Вид со стороны багажника](preview/ANAPA-100-drive.jpg) |

## Пешком и на велосипеде · 0.9.6

![Набережная у Анапского маяка](preview/ANAPA-095-promenade.jpg)

Откройте [поездку к Малой бухте](https://wolfiejustfine.github.io/anapa-beauty/?tour=bay-ride) или [прогулку на пирс](https://wolfiejustfine.github.io/anapa-beauty/?tour=pier). В миниатюре «По карте» откройте **Меню → Карта и маршруты → Маршруты и подробный план**. Новые маршруты расположены над списком мест. Для работы без сети скачайте **Anapa-Krasivo.html** из релиза.

| Маршрут | Длина в игре | Параметр запуска |
| --- | ---: | --- |
| На велосипеде к Малой бухте | 900 м | `?tour=bay-ride` |
| На велосипеде до спуска к порту | 1 493 м | `?tour=port-ride` |
| Вокруг квартала маяка | 296 м | `?tour=quarter` |
| Через пляж на пирс | 469 м | `?tour=pier` |

Обе поездки начинаются у маяка. При выборе маршрута персонаж садится на велосипед. Удерживайте **W** или отклоните джойстик вперёд. На поворотах помогает руль, ручное управление имеет приоритет. Если рядом тесно, дождитесь свободного места и нажмите **E**. Длинный маршрут проходит через Малую бухту и заканчивается перед лестницей. Здесь можно развернуться или сойти и спуститься пешком. На мини-карте виден путь, сверху показано оставшееся расстояние, рядом со скоростью указан фактический пробег.

Для прогулки по кварталу пройдите по Крепостной мимо гостиницы, сверните на Лечебную и вернитесь к морю по Протапова. Возле угла гостиницы доступна мощёная площадка. На Центральном пляже маршрут идёт с набережной через настил до конца пирса. Для обеих прогулок работают кнопки **Автопрогулка** и **Пауза**. Движение вручную останавливает автопрогулку.

Маршруты проложены по игровой сцене. Их длина и ограничения относятся к модели.

[Выбор маршрутов](preview/ANAPA-096-plan.jpg) · [Вид с велосипеда](preview/ANAPA-096-ride.jpg) · [У Центрального пляжа](preview/ANAPA-096-pier.jpg) · [Мобильный экран](preview/ANAPA-096-mobile.jpg)

## Квартал маяка · 0.9.5

Откройте [Крепостную с улицы](https://wolfiejustfine.github.io/anapa-beauty/?view=krepost&time=12:30) или [с высоты](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=krepost&time=16:00). В автономном файле **Anapa-Krasivo.html** в режиме «По карте» откройте план из миниатюры и выберите **Крепостная, 1А**. Чтобы увидеть оба крыла и двор, выберите тот же ориентир в свободном полёте. В художественной планировке сохранён исходный квартал.

[Квартал сверху](preview/ANAPA-095-miniature.jpg) · [Гостиница с высоты](preview/ANAPA-095-krepost-air.jpg) · [Угол Лечебной и Крепостной](preview/ANAPA-095-krepost-street.jpg)

Для повторения двух ракурсов гостиницы добавьте к адресу `?view=fly&spot=krepost&time=16:00&clean=1` или `?view=krepost&time=12:30&clean=1`. Кадры сняты при соотношении сторон 16:9.

## Высокий берег · 0.9.4

| Планировка | Миниатюра | Прогулка |
| --- | --- | --- |
| По карте | [Вид сверху](preview/ANAPA-094-geo-miniature.jpg) | [Вид от первого лица](preview/ANAPA-094-geo-promenade.jpg) |
| По концепту | [Вид сверху](preview/ANAPA-094-art-miniature.jpg) | [Вид от первого лица](preview/ANAPA-094-art-promenade.jpg) |

Сравните режимы «По карте» и «По концепту» при ясной погоде в 18:00. Взгляните на пену вокруг валунов, затем нажмите «Прогулка» и подойдите к фонарям и цветнику у велосипеда.

К имени автономного файла можно добавить `?layout=art&view=promenade` для прогулки по художественной версии. Чтобы запустить исходники, выполните `python -m http.server 8765 --bind 127.0.0.1` из каталога с index.html и откройте [локальную сцену](http://127.0.0.1:8765/).

## Свободная прогулка · 0.9.3

[Пляж сверху](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=beach) · [На пирсе](https://wolfiejustfine.github.io/anapa-beauty/?view=pier&person=3) · [У воды](https://wolfiejustfine.github.io/anapa-beauty/?view=shore) · [На мосту](https://wolfiejustfine.github.io/anapa-beauty/?view=bridge) · [Лечебная](https://wolfiejustfine.github.io/anapa-beauty/?view=street)

1. Нажмите **F** или выберите **Меню → Свободный полёт**. В списке «Ориентиры» выберите «Центральный пляж», «Пирс» или «Лечебная».
2. Нажмите **«Пешком»** или **G**. Щёлкните мышью или коснитесь бирюзового участка. Камеру можно поворачивать и приближать при выборе. Если проход закрыт или точку занимает прохожий, попробуйте рядом. Повторное нажатие G отменяет выбор. До выбора места F или Esc возвращают к прежнему виду.
3. После перехода вы идёте самостоятельно. Маршрут с подсказками завершается. Велосипед остаётся на месте. **M** прячет и возвращает мини-карту. На телефоне переключатель находится в разделе «Карта и маршруты». Вид камеры меняется в меню или клавишей **V**.

В планировке «По карте» можно замкнуть прогулку от набережной через Крепостную, Лечебную и аллею к музею. На Центральном пляже можно самостоятельно пройти между рядами зонтов, по деревянной дорожке выйти на пирс и вернуться. В конце центральной набережной открыт мост через Анапку до противоположного края настила. Новые точки также есть на плане в миниатюре.

Пешком можно сходить с тротуаров на открытые участки в районе маяка и на набережной. Дома, ограды, машины, вода и края обрывов ограничивают движение. На лестницах, настилах и пляже сохраняются границы проложенных дорожек. Это игровая модель. Положение настила на пляже, детали пирса, фонари и мебель условны. В планировке «По концепту» для выбора доступна прогулочная зона у маяка.

## Свободный полёт · 0.9.2

[Старт у маяка](https://wolfiejustfine.github.io/anapa-beauty/?view=fly) · [Морской порт](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=port) · [Горгиппия](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=ruins) · [Анапка](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&spot=river) · [Планировка по концепту](https://wolfiejustfine.github.io/anapa-beauty/?view=fly&layout=art)

В миниатюре, на прогулке или на велосипеде нажмите **F** или выберите **Меню → Свободный полёт**. При старте с улицы камера начинает подъём. Чтобы прервать его, начните движение или поверните камеру. В кафе и на скамейке сначала вернитесь к прогулке.

| Действие | Компьютер | Сенсорный экран |
| --- | --- | --- |
| Горизонтальный полёт | WASD | Левый джойстик |
| Подъём и снижение | E и Q | Стрелки вверх и вниз |
| Обзор | Перетаскивание мышью или стрелки клавиатуры | Провести пальцем |
| Приближение и отдаление | Колесо | Щипок |
| Скорость | Кнопка 1×, 3× или 0,35×. Shift ускоряет | Та же кнопка. Джойстик за край для ускорения |
| Возврат | F, Esc или кнопка слева сверху | Кнопка слева сверху |

Высотомер показывает метры над уровнем моря в модели. Для быстрого перехода откройте «Ориентиры». В основной планировке есть двенадцать точек, в художественной две. Через **Меню → Фоторежим** можно сохранить PNG. Если браузер задерживает скачивание, нажмите «Открыть последний снимок» и сохраните изображение из новой вкладки. Ссылка хранится до следующего снимка или перезагрузки. Первое нажатие Esc в фоторежиме закрывает его, второе завершает полёт.

Во время полёта персонаж остаётся на месте, велосипед останавливается, задания и автопрогулка приостанавливаются. Для продолжения автоматического движения снова нажмите «Автопрогулка». Полёт ограничен размерами сцены. В стороне от детализированных маршрутов застройка упрощена, с высоты заметны границы модели.

## Велосипед · 0.9.1

[Подойти к велосипеду](https://wolfiejustfine.github.io/anapa-beauty/?view=bike) · [Начать поездку от третьего лица](https://wolfiejustfine.github.io/anapa-beauty/?view=ride&person=3) · [Вид от руля](https://wolfiejustfine.github.io/anapa-beauty/?view=ride) · [По концепту](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&view=ride&person=3)

Выберите **Меню → К велосипеду**. В начале прогулки он стоит у скамейки. Подойти можно и пешком. Нажмите **E** или «Сесть на велосипед». При первой посадке велосипед выезжает на свободный участок рядом со скамейкой, передним колесом к маяку. Выбранный вид сохранится.

| Действие | Компьютер | Сенсорный экран |
| --- | --- | --- |
| Разгон | W, с Shift быстрее | Джойстик вверх, за край для ускорения |
| Поворот | A или D | Джойстик влево или вправо |
| Тормоз | S или пробел | Джойстик вниз |
| Звонок у велосипеда или в седле | B | Колокольчик |
| Осмотреться | Потянуть мышью | Провести пальцем по сцене |
| Сменить вид | V | Силуэт или глаз |
| Спешиться | E | «Сойти» |

При отпускании W велосипед катится по инерции. В поворотах вдоль берега действует небольшая помощь с рулением. Если путь занят, велосипед остановится. На месте можно повернуть руль и развернуться. Для повторной посадки подойдите к оставленному велосипеду. Счётчик расстояния продолжит отсчёт. Вид сверху и вход в кафе сохраняют место стоянки и пройденное расстояние.

В планировке «По концепту» поездка ограничена прибрежной дорожкой Высокого берега. В режиме «По карте» велосипед доступен до спуска к порту. Для перехода на городские улицы или лестницу спешьтесь. Скорость, движение и дистанция моделируются.

## Путешественник · 0.9.0

[Открыть набережную от третьего лица](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade&person=3) · [Пройти от «Алых парусов» до Русских ворот](https://wolfiejustfine.github.io/anapa-beauty/?tour=history&person=3) · [Увидеть маяк в художественной планировке](https://wolfiejustfine.github.io/anapa-beauty/?layout=art&view=promenade&person=3)

По умолчанию прогулка начинается от первого лица. Для смены вида нажмите **V** (русская **М**) или выберите **Меню → Вид от третьего лица**. Повторный выбор возвращает вид от первого лица. В автономном HTML управление такое же. Выбор сохраняется до перезагрузки страницы и действует на автопрогулках.

- **WASD** задают направление относительно камеры. Удерживайте **Shift** для бега. На телефоне потяните джойстик за край.
- Чтобы осмотреться, перетаскивайте изображение мышью или пальцем. Человек поворачивается в сторону движения. На месте его можно рассмотреть со всех сторон. Колесо мыши регулирует расстояние до него.
- У препятствий камера приближается, в очень тесных местах персонаж временно скрывается. На скамейке и в кафе действует вид от первого лица. При возвращении на улицу выбранный вид восстановится.
- Клавиша **E** выполняет действие около персонажа. Для съёмки с ним откройте фоторежим. Если нужен только пейзаж, нажмите **V**.

## Горгиппия и Русские ворота · 0.8.5

[Начните у «Алых парусов»](https://wolfiejustfine.github.io/anapa-beauty/?tour=history). Вы окажетесь лицом к музейной калитке. Для прогулки к воротам нажмите «Автопрогулка» или идите по линии на мини-карте. Примерно через 9 м сверните налево перед входом, дойдите до угла ограды, затем поверните направо. Возле улицы Пушкина справа появятся Русские ворота. Длина маршрута в сцене около 172 м.

Чтобы увидеть раскоп, у первой развилки идите прямо через калитку. Дорожка во дворе идёт к перилам и поворачивает направо, её длина около 50 м. Вернитесь тем же путём. Для самостоятельного движения остановите автопрогулку. Внутренние помещения, спуск на кладку и проход сквозь решётку закрыты. Модель не сообщает о режиме доступа на реальный объект.

На плане кнопка «Музей» показывает обе достопримечательности. Из миниатюры доступны [квартал сверху](https://wolfiejustfine.github.io/anapa-beauty/?view=gorgippia), [вход с Набережной](https://wolfiejustfine.github.io/anapa-beauty/?view=entrance), [смотровая дорожка](https://wolfiejustfine.github.io/anapa-beauty/?view=ruins), [Русские ворота сверху](https://wolfiejustfine.github.io/anapa-beauty/?view=fort) и [подход к ним](https://wolfiejustfine.github.io/anapa-beauty/?view=gates). Дополнительная [позиция напротив арки](https://wolfiejustfine.github.io/anapa-beauty/?view=front) доступна по ссылке. В автономном файле откройте план и выберите нужную кнопку или маршрут «Горгиппия и Русские ворота». На месте или на плане откройте карточки № 12 и 13.

### География и точность

- Взяты [контур раскопа](https://www.openstreetmap.org/way/652417590), [ограда](https://www.openstreetmap.org/way/170958827), [корпус музея](https://www.openstreetmap.org/way/142489024), [основание Русских ворот](https://www.openstreetmap.org/way/170958814), [дорожка у ограды](https://www.openstreetmap.org/way/223948942) и [перекрёсток](https://www.openstreetmap.org/way/170958779). Геометрия © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Дополнение базы в src/antique-data.js распространяется на условиях [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), как и ранее добавленные геоданные.
- [Сайт музея](https://museumanapa.ru/museum/) и [контакты](https://museumanapa.ru/контакты/) уточняют адрес и подход с набережной. Для сверки использованы [вход на схеме](https://yandex.ru/maps/1107/anapa/?ll=37.310564%2C44.89649&z=20), [спутниковое изображение квартала](https://yandex.ru/maps/1107/anapa/sputnik/?ll=37.310645%2C44.895953&z=19), [фотографии музея](https://yandex.ru/maps/org/gorgippiya/1058274346/gallery/), [план у Пушкина](https://yandex.ru/maps/1107/anapa/?ll=37.3114783%2C44.8955792&z=19), [3D-вид в 2ГИС](https://2gis.ru/anapa?m=37.3109%2C44.89597%2F18.6%2Fp%2F45), [вид с улицы Пушкина](https://yandex.ru/maps/1107/anapa/?panorama%5Bpoint%5D=37.311260%2C44.895600&panorama%5Bdirection%5D=90%2C6) и [галерея ворот](https://2gis.ru/anapa/geo/10415209793466976). Эти снимки служат визуальными ориентирами и не входят в сборку.
- Положение и поворот ворот определены по углам основания и оси прохода. Метки организаций могут относиться к разным частям здания. Пропорции по высоте, боковые и тыльный фасады, устройство двора, ширина проходов и окружающая застройка приблизительны. Внутренняя раскладка стен, мощение, колонны и керамика условны. Для научной реконструкции нужен обмерный план раскопа.

## Центральная набережная · 0.8.4

В режиме «По карте» [начните у ворот порта](https://wolfiejustfine.github.io/anapa-beauty/?tour=central) и нажмите «Автопрогулка». Маршрут возвращается к развилке на улице Ленина и идёт по верхней аллее к «Алым парусам». За двумя лестницами он проходит мимо аквапарка и Центрального пляжа до ближнего конца моста через Анапку. Длина в модели составляет 1 698 м. Сторону за рекой можно увидеть с моста. Переход на другой берег пока закрыт.

Можно начать [у маяка](https://wolfiejustfine.github.io/anapa-beauty/?tour=port), дойти до ворот и нажать «До Анапки →». Два участка вместе составляют около 3,4 км. Для остановки используйте «Пауза» или возьмите управление на себя.

В миниатюре откройте план и выберите нужный вид. В автономном HTML действуют те же кнопки. Прямые ссылки для браузера ведут к [отелям у порта](https://wolfiejustfine.github.io/anapa-beauty/?view=hotels), [кораблику сверху](https://wolfiejustfine.github.io/anapa-beauty/?view=central), [алым парусам с аллеи](https://wolfiejustfine.github.io/anapa-beauty/?view=scarlet), [пляжу сверху](https://wolfiejustfine.github.io/anapa-beauty/?view=sand), [прогулке у пляжа](https://wolfiejustfine.github.io/anapa-beauty/?view=beach) и [мосту](https://wolfiejustfine.github.io/anapa-beauty/?view=river). В плане и на месте доступны три новые карточки.

### По каким данным построен участок

- Использованы 66 дополнительных контуров, [пешеходная аллея](https://www.openstreetmap.org/way/178484904), [ступени](https://www.openstreetmap.org/way/597090335), [пирс](https://www.openstreetmap.org/way/457389700), [мост](https://www.openstreetmap.org/way/121216084) и [берег реки](https://www.openstreetmap.org/way/38631288). Данные © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Производная база в src/map-data.js, src/harbor-data.js и src/central-data.js доступна по [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- Для визуальной сверки использованы [схема набережной](https://yandex.ru/maps/1107/anapa/?ll=37.310380%2C44.896719&z=18), спутниковые снимки [у порта](https://yandex.ru/maps/1107/anapa/sputnik/?ll=37.309000%2C44.896980&z=17) и [у пляжа](https://yandex.ru/maps/1107/anapa/sputnik/?ll=37.318300%2C44.901500&z=16), [фотографии «Алых парусов»](https://yandex.ru/maps/org/135405321570/gallery/) и [описание скульптуры](https://experience.tripster.ru/sights/59783-pamyatnik-alye-parusa/). Карты, снимки и фотографии сторонних сервисов в приложение не включены.
- [Объёмная карта 2ГИС](https://2gis.ru/anapa?m=37.30993%2C44.8964%2F17%2Fp%2F45) помогла сверить этажность. Четырёхэтажный корпус [«Старинной Анапы»](https://2gis.ru/anapa/geo/10415209793566357) собран по [двум линиям одного контура](https://www.openstreetmap.org/relation/11979734). У [комплекса Ленина, 3 / Пушкина, 19](https://2gis.ru/anapa/geo/10415209793566565) высотную секцию в 12 этажей отнесли к стороне Пушкина. Деление на секции и четыре этажа соседнего крыла приблизительны. Для [парк-отеля](https://2gis.ru/anapa/geo/10415209793631744) взяты пять этажей, для домов [17](https://2gis.ru/anapa/geo/10415209793656500), [19](https://2gis.ru/anapa/geo/10415209793656630) и [21](https://2gis.ru/anapa/geo/70030076139413877) на Набережной по два.
- Метки кораблика на Яндекс Картах и в OSM разнесены примерно на 25 м. По снимкам выбрано открытое место на верхней аллее у морского ряда, примерно в 7 м от точки OSM. Размеры кораблика, высоты террас, оформление фасадов, клумбы, пляжное оборудование и горки стилизованы. В узких местах линия прогулки сдвинута для свободного прохода.

## От маяка к морскому порту · 0.8.3

В режиме «По карте» [начните прогулку у маяка](https://wolfiejustfine.github.io/anapa-beauty/?tour=port). По зелёной линии пройдите вдоль санатория и Верхней набережной, обогните Малую бухту и спуститесь к улице Ленина. Длина маршрута в сцене составляет 1 704 м. Кнопка «Автопрогулка» ведёт по этому же пути. Чтобы осмотреться, нажмите «Пауза» или возьмите управление мышью, клавиатурой либо касанием. При открытии плана движение останавливается. У ворот прогулка завершается автоматически.

Для короткого осмотра откройте [порт сверху](https://wolfiejustfine.github.io/anapa-beauty/?view=harbor), [вход с улицы Ленина](https://wolfiejustfine.github.io/anapa-beauty/?view=port), [Малую бухту](https://wolfiejustfine.github.io/anapa-beauty/?view=cove) или [вид от перил](https://wolfiejustfine.github.io/anapa-beauty/?view=bay). В автономном HTML те же виды доступны в меню плана из миниатюры. Кнопка «Порт» сдвигает схему, а «Порт сверху» перемещает камеру. Карточки № 7 и 8 открываются со схемы и во время прогулки. Режим «По концепту» сохраняет исходную территорию.

### География нового участка

- За основу взяты [Верхняя набережная](https://www.openstreetmap.org/way/46844613), [лестница](https://www.openstreetmap.org/way/596938943), [подход по Ленина](https://www.openstreetmap.org/way/170958801) и [морской вокзал](https://www.openstreetmap.org/way/142489068). К 114 исходным контурам добавлено 111. Линии воды и капитальных причалов заданы ломаной. Ось прогулки и начало координат общие для 3D и плана.
- Взаимное положение объектов сверялось по [схеме порта](https://yandex.ru/maps/1107/anapa/?ll=37.305000%2C44.898050&z=17), [снимку гавани](https://yandex.ru/maps/1107/anapa/sputnik/?ll=37.305000%2C44.898050&z=17) и [снимку бухты](https://yandex.ru/maps/1107/anapa/sputnik/?ll=37.299225%2C44.893444&z=16). Для деталей использованы как визуальные ориентиры [панорама у входа](https://yandex.ru/maps/1107/anapa/?panorama%5Bpoint%5D=37.305727%2C44.897475&panorama%5Bdirection%5D=355%2C3), [аллея](https://yandex.ru/maps/1107/anapa/?panorama%5Bpoint%5D=37.302054%2C44.896887&panorama%5Bdirection%5D=239%2C0) и [нижний проезд](https://yandex.ru/maps/1107/anapa/?panorama%5Bpoint%5D=37.303309%2C44.897417&panorama%5Bdirection%5D=264%2C0). Сами изображения и тайлы Яндекса в сборку не входят.
- Данные © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Производная база в src/map-data.js и src/harbor-data.js распространяется на условиях [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Сохраните атрибуцию рядом с чистыми кадрами.
- Допущения модели включают перепад 20,2 м от площадки маяка до причалов, сглаженный профиль спуска, участки бровки над пляжем, ширину дорожек и последние метры тротуара у въезда. Большинство фасадов и высот, детали ворот, посадки, киоски и инвентарь пляжа воспроизведены условно. Расстановка и движение судов придуманы для сцены. Изменяемые понтоны подробно не моделировались. Доступ пешком заканчивается перед шлагбаумом, причалы видны с высоты. Проект не сообщает о текущем пропускном режиме или рейсах.

## По Высокому берегу · 0.8.2

Откройте [обрыв со стороны моря](https://wolfiejustfine.github.io/anapa-beauty/?view=cliffs). Нажмите «Прогулка», чтобы спуститься [к фонарям-парусам](https://wolfiejustfine.github.io/anapa-beauty/?view=high). В режиме «Выбрать точку» можно спуститься в другое место подсвеченной дорожки. Вернитесь к обзору, откройте **Меню → Карта и маршруты → Маршруты и подробный план** и переключайтесь между «На юг» и «К маяку». Кнопка «Вид сверху» покажет тот же участок в ортографической проекции. У изгиба берега доступна карточка № 6.

[Маршрут «По Высокому берегу»](https://wolfiejustfine.github.io/anapa-beauty/?tour=high) начинается на набережной у Протапова. Пройдите мимо морского конька, оставляя море справа. На повороте вдоль ограды следуйте зелёной линии до конца маршрута. Длина в сцене около 227 м. На обратном пути к маяку держите море слева. Для осмотра нового участка в сумерках [откройте вечерний вид](https://wolfiejustfine.github.io/anapa-beauty/?view=high&time=20:15).

### Что проверено на южном участке

- Основа модели — линии OpenStreetMap для [пешеходной дорожки](https://www.openstreetmap.org/way/174295379), [бровки](https://www.openstreetmap.org/way/125813146), [уреза воды](https://www.openstreetmap.org/way/400800619), [его продолжения](https://www.openstreetmap.org/way/400800611) и [Старого кладбища](https://www.openstreetmap.org/way/115643485). В глубине квартала добавлены 15 контуров, включая [жилой комплекс](https://www.openstreetmap.org/way/223563392).
- Положение дорожки между обрывом и оградой проверено по [карте](https://yandex.ru/maps/1107/anapa/?ll=37.300441%2C44.886798&z=18) и [спутниковому снимку](https://yandex.ru/maps/1107/anapa/sputnik/?ll=37.300441%2C44.886798&z=18). На [панораме у Протапова 2025 года](https://yandex.ru/maps/1107/anapa/?panorama%5Bpoint%5D=37.299275%2C44.887684&panorama%5Bdirection%5D=148%2C-6) видны морской конёк, парус и ограда. Сплошного покрытия панорамами дальше по этой дорожке не обнаружено. Изображения Яндекса в сборку не входят.
- Прогулка продлена на 166 м к югу, до второго изгиба. Дальняя часть Высокого берега пока остаётся за пределами прогулки. Ширина прохода, профиль обрыва, шаг фонарей, покрытие, камни и посадки смоделированы приблизительно. Кладбище обозначено оградой и зеленью, без детального воспроизведения захоронений. Спуск с обрыва на гальку не предусмотрен.

## Санаторий «Маяк» · 0.8.1

В режиме «По карте» откройте план из миниатюры и выберите [«К проходной санатория»](https://wolfiejustfine.github.io/anapa-beauty/?tour=gate). От моря пройдите по Крепостной, у Лечебной поверните налево и следуйте вдоль ограды до белой проходной на Кирова. Длина маршрута в сцене около 193 м. Подсказка наверху покажет оставшееся расстояние. У ворот нажмите E или «О санатории». За ограду пройти нельзя.

Для осмотра с двух сторон используйте кнопки [«У башенок»](https://wolfiejustfine.github.io/anapa-beauty/?view=sanatorium&time=17:20) и [«Проходная санатория»](https://wolfiejustfine.github.io/anapa-beauty/?view=gate&time=09:30). Со стороны моря видна бывшая столовая с двумя башенками. Чтобы увидеть вечернюю подсветку, [откройте набережную в сумерках](https://wolfiejustfine.github.io/anapa-beauty/?view=sanatorium&time=20:15).

### Привязка зданий и ограничения

- Основания [здания у моря](https://www.openstreetmap.org/way/223519432) и [корпуса у Лечебной](https://www.openstreetmap.org/way/223519454) сохранены. Два контура [жилого дома на Кирова, 1](https://www.openstreetmap.org/relation/17890301) по другую сторону улицы учтены отдельно. Адрес санатория Кирова, 2 указан на [сайте администрации Анапы](https://anapa-official.ru/gorod/sanatorno-kurortnyj-kompleks/647/). Об истории здания у моря рассказывает [материал с фотографиями](https://bloknotanapa.ru/news/zdanie-s-vodonapornoy-bashney-kak-izmenilos-za-122-1511614).
- Взаимное положение объектов проверяли по [схеме](https://yandex.ru/maps/1107/anapa/?ll=37.298590%2C44.889010&z=18) и [спутниковому снимку](https://yandex.ru/maps/1107/anapa/sputnik/?ll=37.298590%2C44.889010&z=18). Для фасадов и ограды смотрели панорамы 2025 года [с набережной](https://yandex.ru/maps/1107/anapa/?panorama%5Bpoint%5D=37.298068%2C44.888743&panorama%5Bdirection%5D=58%2C13), [вдоль берега](https://yandex.ru/maps/1107/anapa/?panorama%5Bpoint%5D=37.297958%2C44.888853&panorama%5Bdirection%5D=108%2C9), [у проходной](https://yandex.ru/maps/1107/anapa/?panorama%5Bpoint%5D=37.299026%2C44.889417&panorama%5Bdirection%5D=232%2C4) и [на Лечебной](https://yandex.ru/maps/1107/anapa/?panorama%5Bpoint%5D=37.299258%2C44.889179&panorama%5Bdirection%5D=325%2C6). Снимки Яндекса в сборку не входят.
- Высоты, размещение проходной, отделка, сад и бассейн приблизительны. Вдоль ограды оставлен непрерывный проход для игрока. На панорамах местами ограда подходит вплотную к дороге. Виртуальный маршрут нельзя использовать для навигации по городу.

## От моря к музею · 0.8.0

В миниатюре откройте **Меню → Карта и маршруты → Маршруты и подробный план** и выберите «От моря к музею». [Маршрут](https://wolfiejustfine.github.io/anapa-beauty/?tour=museum) длиной около 201 м начинается на набережной у поворота на Протапова. Идите по плитке вдоль кафе, пересеките Лечебную по разметке и держитесь правой дорожки на развилке. Выйдя на площадь, поверните налево и ещё раз налево к ступеням. Сверяйтесь с зелёной линией на мини-карте. Верхняя подсказка показывает направление относительно взгляда и расстояние до конца маршрута. Чтобы вернуться другой дорогой, обойдите музей по аллее со стороны сквера.

Для быстрого старта нажмите «Ко входу в музей» на плане из миниатюры. [Утро у музея](https://wolfiejustfine.github.io/anapa-beauty/?view=museum&time=08:30) и [вечерний дождь](https://wolfiejustfine.github.io/anapa-beauty/?view=museum&time=21&weather=rain) показывают одну и ту же площадь. Клавиша E открывает рассказ. Подняться к двери можно по ступеням и боковому пандусу. Доступен экстерьер. На подсвеченных дорожках работает «Выбрать точку». Сдвигайте обзор правой кнопкой мыши в сторону города. На телефоне используйте два пальца.

### Что удалось сверить

- Основной объём построен по [контуру 134399487](https://www.openstreetmap.org/way/134399487). Положение дома относительно улиц, торцевой вход и дорожки сравнивались со [схемой](https://yandex.ru/maps/1107/anapa/?ll=37.300380%2C44.888530&z=19) и [снимком со спутника](https://yandex.ru/maps/1107/anapa/sputnik/?ll=37.300380%2C44.888530&z=19).
- При моделировании использованы наблюдения по [панораме у крыльца 2022 года](https://yandex.ru/maps/1107/anapa/?panorama%5Bid%5D=1296251610_775058303_23_1643634252&panorama%5Bpoint%5D=37.301110%2C44.888687&panorama%5Bdirection%5D=263.722209%2C4.147371) и [виду с Протапова 2025 года](https://yandex.ru/maps/1107/anapa/?panorama%5Bpoint%5D=37.301322%2C44.888558&panorama%5Bdirection%5D=270.788407%2C2.357143). Изображения Яндекса в сборку не входят. [Сведения музея](https://museumanapa.ru/museum/).
- Главный вход обращён к площади у сквера. Основание сохранено прямоугольным, небольшие уступы со стороны парка упрощены. Габариты лестницы, пандуса, навеса и высота здания оценены по изображениям. Вывеска, афиши, уличный свет, мозаика, цветники и посетители художественные. Уличные экспонаты и интерьер не моделировались. Дальний ряд домов использует дополнительные контуры OSM с условными фасадами и высотами. Модель не предназначена для навигации по городу.

## Возможности версии 0.7.0

В режиме «По карте» нажмите кнопку плана справа. Здесь доступны шесть пронумерованных мест и семь вариантов прогулки. Режим «По концепту» сохраняет художественные дома и две прежние прогулки.

- [Тогда и сейчас](https://wolfiejustfine.github.io/anapa-beauty/?archive=1) открывает фотографии 2007 года. Перетяните разделитель или используйте стрелки на клавиатуре. Слева оригинал, справа вид, полученный при открытии из текущей 3D-сцены. При смене ракурса кадр рассчитывается заново. Освещение зависит от выбранного времени суток и погоды. Совмещение приблизительное. Расхождения между фото и моделью сами по себе не доказывают изменений на местности.
- [Терраса](https://wolfiejustfine.github.io/anapa-beauty/?visit=terrace&time=20:20) и [зал кафе](https://wolfiejustfine.github.io/anapa-beauty/?visit=hall) доступны с плана, из карточки 2А и с прогулки у кафе. Осматривайтесь мышью или пальцем, ходите клавишами WASD или джойстиком. Нажмите E или кнопку внизу, чтобы сменить этаж. «Выйти из кафе» или Esc вернёт прежний ракурс. Маршрут и задания при визите приостанавливаются. В кафе работает фоторежим.
- [Квест «Четыре маяка»](https://wolfiejustfine.github.io/anapa-beauty/?tour=four) идёт от кафе вдоль моря к башне, повороту на Крепостную и санаторию. Подойдите к очередной остановке на расстояние до семи метров по маршруту и нажмите «Ответить» вверху. Можно открыть рассказ, осмотреть достопримечательность и вернуться к вопросу. За ошибку даётся подсказка. Результат сохраняется до выхода из прогулки, завершения маршрута или перезагрузки.
- В карточке кафе есть [меню заведения](https://cafemayachok.ru/), в карточке отеля — [описание и доступность номеров](https://hotels.tinkoff.ru/travel/hotels/new/hotels/1454027/). Открытие этих сайтов требует сети. Расписание и цены в приложение не встроены. Фото террасы, настила, ограждения и оформления зала смотрели на [странице кафе](https://cafe-mayachok-anapa.clients.site/#photos). Обмеров нет, меблировка, стойка и части фасада смоделированы приблизительно. Кафе находится на Верхней Набережной, 2А, отель на Крепостной, 1А, санаторий на Кирова, 2.

## Три истории берега

В режиме «По карте» откройте **Меню → Карта и маршруты → Маршруты и подробный план** и выберите «Три истории берега». Маршрут длиной около 153 м начинается на набережной у улицы Протапова, проходит мимо башни и заканчивается рядом с санаторием «Маяк». Идите вдоль моря. Кнопка действия или E откроет рассказ поблизости. В исторической карточке башни выберите «Рассказ гида». На карте эти же рассказы доступны по пронумерованным меткам и кнопкам под маршрутами. Рассказ о музее доступен у поворота и у входа со стороны сквера. Для кафе 2А доступны отдельные переходы в зал и на террасу.

Рассказы доступны в виде текста. Внешние ссылки для чтения источников открываются отдельно и требуют сети.

Сведения для рассказов проверены по [сайту Анапского музея](https://museumanapa.ru/museum/), [Культура.РФ](https://www.culture.ru/institutes/13913/mayak-v-anape) и [реестру курортов](https://kurort.minzdrav.gov.ru/search/2025). Для подписей использованы контуры OpenStreetMap. Люди, транспорт и места отдыха добавлены художественно.

## Запуск

**Без установки** откройте Anapa-Krasivo.html из архива этой версии в Chrome или Edge с включённым аппаратным ускорением. Стили, код, фотографии и Three.js встроены в файл.

**Из исходников** откройте терминал в папке с index.html и выполните

```sh
python -m http.server 8765 --bind 127.0.0.1
```

Перейдите по [локальной ссылке](http://127.0.0.1:8765/). Остановить сервер можно клавишами Ctrl+C. Для модульной версии нужен HTTP. Статический каталог содержит index.html, style.css, src/, photos/ и vendor/. Установка библиотек и сборка для этой версии не нужны. Сохраните структуру при переносе в подкаталог статического хостинга. Для телефона нужен доступный с телефона адрес этого каталога. Адрес 127.0.0.1 действует на самом компьютере.

| Ссылка относительно каталога | Результат |
| --- | --- |
| [Сутки за две минуты](https://wolfiejustfine.github.io/anapa-beauty/?time=18:00&clock=cycle) | Летний вечер, закат, ночь и рассвет в одной сцене |
| [Закат у маяка](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade&time=19:40) | Прогулка у моря в сумерках |
| [Ночная набережная](https://wolfiejustfine.github.io/anapa-beauty/?time=23:00) | Свет маяка и фонари с высоты |
| [Ночной дождь](https://wolfiejustfine.github.io/anapa-beauty/?time=22:00&weather=rain&view=promenade) | Дождь и отражения на мокрой дорожке |
| [Автоматическая погода](https://wolfiejustfine.github.io/anapa-beauty/?weather=auto&clock=cycle) | Независимые циклы времени и погоды |
| [Миниатюра](https://wolfiejustfine.github.io/anapa-beauty/?view=miniature) | Высокая камера со стороны моря |
| [Прогулка](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade) | Выход у велосипеда |
| [План квартала](https://wolfiejustfine.github.io/anapa-beauty/?layout=geo&map=1) | Север вверху, двор маяка, сравнение плана и крыш |
| [По концепту](https://wolfiejustfine.github.io/anapa-beauty/?layout=art) | Художественная версия с прежней камерой |
| [Обзор по карте](https://wolfiejustfine.github.io/anapa-beauty/?layout=geo) | Набережная, обрыв и кварталы по данным OpenStreetMap |
| [Прогулка по карте](https://wolfiejustfine.github.io/anapa-beauty/?layout=geo&view=promenade) | Та же планировка с высоты глаз |
| [Обзор без интерфейса](https://wolfiejustfine.github.io/anapa-beauty/?view=miniature&clean=1) | Чистый кадр для съёмки |
| [Прогулка без интерфейса](https://wolfiejustfine.github.io/anapa-beauty/?view=promenade&clean=1) | Чистый кадр от первого лица |

Параметры также работают после имени автономного HTML. Уберите clean=1, чтобы вернуть кнопки.

## Время и погода

Откройте **Меню → Время и погода**. В строке меню показано текущее время в сцене. Панель работает с обеими камерами. Закройте её крестиком, нажатием на сцену или клавишей Esc.

- **Вручную** фиксирует текущее время. Переместите ползунок с шагом в минуту или нажмите «Рассвет», «День», «Вечер», «Закат» или «Ночь». Для исходного света выберите «Вечер» и «Ясно».
- **Сутки за 2 мин** ускоряет часы. За пять секунд проходит один час в сцене. В сумерках загораются фонари и маяк, в домах появляется свет. Для остановки выберите «Вручную».
- **Часы Анапы** берёт время с устройства с поправкой на часовой пояс Анапы. Дата, сезон и фактическое состояние погоды не загружаются. В любое время года в сцене сохраняется летний световой день.
- **Ясно**, **Облачно**, **Дождь** и **Туман** плавно меняют атмосферу. Режим «Авто» проходит цикл от ясного неба через облачность и дождь к туману и обратно за 100 секунд. Режим погоды и движение часов выбираются независимо. Для звука дождя включите звук проекта.

Для прямых ссылок используйте параметры `time=19:40`, `clock=manual|cycle|local` и `weather=clear|cloud|rain|haze|auto`. Выберите одно значение для каждого параметра. Умолчания — 18:00, ручной режим, ясно. Визуальный ритм огня и ход луча художественные. Реальные метеосервисы и геолокация не используются.

## Две планировки

По умолчанию открывается вариант «По карте». Для художественной версии выберите **Меню → Настройки и управление → Планировка → По концепту**. При смене планировки сцена загружается заново в текущем режиме камеры, с исходной позиции. Время и погода переносятся между планировками. Настройки звука и графики сбрасываются. В пределах каждой планировки обе камеры показывают одну и ту же 3D-сцену.

## Управление

- В обзоре перетаскивайте мышью для вращения, правой кнопкой для смещения. Колесо меняет масштаб. На экране телефона используйте один палец для поворота и два для сдвига и масштаба. Исходный ракурс можно восстановить через меню.
- Нажмите «Прогулка» для трёхсекундного спуска или «Выбрать точку» для высадки на подсвеченном участке.
- Идите клавишами WASD. Shift включает бег. Для осмотра зажмите кнопку мыши и ведите курсор. На смартфоне двигайтесь левым джойстиком и осматривайтесь другим пальцем.
- У маяка нажмите E или «О маяке». Закройте карточку крестиком или клавишей Esc. Кнопка «Город сверху» и Esc возвращают обзор.
- Первый жест запускает звук. Переключатель звука доступен на старте и в меню. Качество графики и справка находятся в разделе «Настройки и управление».

- Подойдите к бирюзовому велосипеду. Клавиша B включает звонок, E позволяет сесть. У скамейки нажмите «Присесть». Осматривайтесь мышью или пальцем. «Встать», клавиши движения или Esc вернут вас на прежнее место. Кнопка «Город сверху» сначала поднимает с места, затем запускает обратный перелёт.
- Прибой, шины велосипедов, двигатель катера и поток машин меняют громкость и стереопанораму при движении. Это синтез звука без отражений и расчёта преград. Велосипедисты едут вдоль ограды и тормозят перед остановившимся игроком. В узких местах можно обойти людей и скамейки сбоку.

## План, маршруты и фоторежим

Откройте **Меню → Карта и маршруты → Маршруты и подробный план**. «Двор маяка» приближает центральный участок. «Вид сверху» делает снимок 3D-сцены ортографической камерой с текущей погодой и освещением. «Вернуть план» показывает схему с тем же центром и масштабом. Красная точка отмечает ось башни. При сравнении контуров учитывайте вынос кровли, балконы и тени. Для сравнения ночью сначала выберите день в панели часов.

В обеих планировках из миниатюры доступны два маршрута вдоль перил. У первого старт у велосипеда, финиш у Крепостной, длина около 55 м. Второй ведёт от Крепостной до выхода к улице Протапова, около 82 м. Идите сами в направлении зелёной линии. На мини-карте синяя стрелка показывает направление взгляда. Счётчик указывает оставшийся путь по оси набережной до поперечной отметки маяка, затем до финиша. В обычной прогулке включите мини-карту через план. У художественной версии своя схема без географических подписей.

Выберите **Меню → Фоторежим**. Поворачивайте камеру, меняйте приближение от 1× до 3× и включайте сетку третей. Кнопка «Снять PNG» сохраняет текущий кадр в разрешении рендера. Крестик или Esc возвращает интерфейс и масштаб 1×. В файле режима «По карте» сохраняется подпись OpenStreetMap.

В режиме прогулки откройте план и выберите «Фотозадание». Снимите маяк так, чтобы от основания до шпиля он занимал не менее 23% высоты кадра. Проверяется проекция двух точек на экран. Перекрытия ветками и другими объектами не учитываются.

В карточке маяка приведена краткая хронология со ссылками на источники, в том числе [открытка 1920-х годов в каталоге РГБИ](https://opac.liart.ru/record/307/52534c415c4249424c5c30303030323830373436). Иллюстрации исторических публикаций не воспроизводятся. Только внешние ссылки требуют интернета.

## География и источники

Начало координат привязано к точке 44.888006° с. ш., 37.299115° в. д. Ось −Z примерно направлена на северо-запад вдоль Верхней набережной, +X в город, +Y вверх. Участок Крепостной подходит к берегу со стороны города. Масштаб локальной сцены — один метр на единицу.

- [Маяки России · Анапский маяк](https://xn----7sbybaimurla5n.xn--p1ai/anapskij-mayak/) — координаты, 1955 год, огонь на высоте 43 м над морем, сумеречный режим.
- [Г. А. Поладянц · Анапский маяк](https://anapa-kraeved.ucoz.ru/fleshknigi/raznoe1/g.a-poladjanc_anapskij_majak.pdf#page=6) — история восстановления и положение на обрывистом берегу.
- [Фотография набережной и маяка · Блокнот Анапа](https://bloknotanapa.ru/news/anapskiy-mayak-istoriya-1992450) — визуальная проверка полос, галереи, ограды и направления взгляда.
- [Культура.РФ · Маяк в Анапе](https://www.culture.ru/institutes/13913/mayak-v-anape) — ориентир по высоте.
- [Карта местности](https://www.openstreetmap.org/#map=18/44.88800/37.29911) © [участники OpenStreetMap](https://www.openstreetmap.org/copyright). Координаты линий и 114 контуров зданий преобразованы в локальные метры и включены в [src/map-data.js](src/map-data.js). Эта производная база данных распространяется по [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). При использовании чистых кадров режима «По карте» укажите рядом с ними © OpenStreetMap contributors и ссылку на страницу авторских прав.
- [Высотные данные Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) использованы для приблизительной сверки отметки у маяка. Тайлы в поставку не входят.

**По концепту.** Реальные ориентиры задают положение маяка, сторону моря, направление улиц и облик башни. Изгиб набережной, обрыв, фоновая дорога, поперечные дорожки, фасады, дом смотрителя, растительность и предметы — художественная реконструкция по двум утверждённым концептам. Высоты сжаты для композиции. Башня в сцене около 17,4 м со шпилем, уровень моря −8,5 м. Значение 43 м в карточке относится к реальному огню.

**По карте.** Положение дорожки, обрыва, уреза воды, улиц и зданий взято из открытых данных. Для модели приняты высота площадки 22 м над морем и центр линзы в 21 м над площадкой. Так огонь оказывается в 43 м над водой. Декоративный шпиль доходит примерно до 24,9 м над площадкой. Это допущения для реконструкции. Рельеф площадки плоский, профиль склона смоделирован. Стены следуют исходным полигонам с поворотами и уступами. Этажность в исходном квартале указана у пяти из 114 контуров. Остальным назначены приблизительные высоты. Фасады, кровли, зелень и малые формы стилизованы.

### Проверка квартала в 0.9.5

В [повторной выгрузке OpenStreetMap](https://api.openstreetmap.org/api/0.6/map?bbox=37.2974,44.8872,37.3012,44.8895) выбраны 17 контуров зданий с хотя бы одной вершиной в радиусе 100 м от привязки маяка. По сравнению с исходной выгрузкой их геометрия не изменилась. У 16 оснований в базе сцены совпали все 79 вершин с учётом округления координат до сантиметра. Это точность переноса данных. Семнадцатый объект — башня с собственной геометрией. Расхождение в привязке отмечено в таблице ниже.

[Спутниковый вид квартала](https://www.google.com/maps/@44.888575,37.29914,20z/data=!3m1!1e3) и [фотографии гостиницы](https://www.alean.ru/rossiya/krasnodarskiy_kray/anapa_kurort/bospor_otel/) использованы для визуальной проверки. Повторно открыть 2ГИС и Яндекс Карты не удалось из-за капчи и ограничения запросов. Снимки в сцену не включены.

У [дома 1А](https://www.openstreetmap.org/way/223519320) сохранён внешний контур. На Крепостную выходят пять этажей и главный вход с навесом. Вдоль Лечебной смоделировано светлое четырёхэтажное крыло. Разделение объёмов, отметки карнизов 16,1 и 12,88 м, размеры веранды и рисунок крыш оценены по снимкам. В [описании гостиницы](https://sanatoriy.net/bospor) упоминается второй двухэтажный корпус. В модели такая этажность назначена [дворовому зданию](https://www.openstreetmap.org/way/223519440) предварительно. Привязка второго корпуса к этому контуру требует подтверждения.

<details>
<summary>Все 17 контуров и этажность в сцене</summary>

В столбце OSM указано значение `building:levels` на момент выгрузки. Прочерк означает, что оно отсутствует. Замыкающая вершина не считается дважды. Данные © [участники OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0.

| Контур | Вершин | Этажей в OSM | В модели | Основание для выбора |
| --- | ---: | ---: | --- | --- |
| [125813145](https://www.openstreetmap.org/way/125813145) | 19 | 4 | Отдельная модель башни | Расхождение оси около 2,8 м |
| [174296414](https://www.openstreetmap.org/way/174296414) | 4 | — | 1 | Оценка |
| [174296416](https://www.openstreetmap.org/way/174296416) | 4 | — | 1 | Оценка |
| [223519347](https://www.openstreetmap.org/way/223519347) | 4 | — | 1 | Оценка |
| [174296424](https://www.openstreetmap.org/way/174296424) | 4 | — | 1 | Навес 2А смоделирован отдельно |
| [156800350](https://www.openstreetmap.org/way/156800350) | 4 | — | 1 | Оценка |
| [223519457](https://www.openstreetmap.org/way/223519457) | 8 | 2 | 2 | Этажность по карте |
| [223519320](https://www.openstreetmap.org/way/223519320) | 10 | — | 5 и 4 | Основной корпус по фотографиям, крыло оценено |
| [223519444](https://www.openstreetmap.org/way/223519444) | 6 | — | 1 | Оценка |
| [223948996](https://www.openstreetmap.org/way/223948996) | 4 | — | 1 | Оценка |
| [174296415](https://www.openstreetmap.org/way/174296415) | 4 | — | 1 | Оценка |
| [223519440](https://www.openstreetmap.org/way/223519440) | 4 | — | 2 | Привязка второго корпуса предположительна |
| [223519432](https://www.openstreetmap.org/way/223519432) | 6 | — | Стены 4,48 м | Индивидуальная модель с башенками |
| [177895180](https://www.openstreetmap.org/way/177895180) | 4 | — | 1 | Оценка |
| [223519441](https://www.openstreetmap.org/way/223519441) | 5 | — | 2 | Оценка |
| [223540007](https://www.openstreetmap.org/way/223540007) | 4 | — | 1 | Оценка |
| [223519431](https://www.openstreetmap.org/way/223519431) | 4 | — | 2 | Оценка |

</details>

### Предыдущая сверка квартала

Сопоставлены [схема Яндекс Карт](https://yandex.ru/maps/1107/anapa/?ll=37.299450%2C44.888150&z=19), [спутниковый слой](https://yandex.ru/maps/1107/anapa/sputnik/?ll=37.299450%2C44.888150&z=19) и [выгрузка OSM](https://api.openstreetmap.org/api/0.6/map?bbox=37.2961,44.8856,37.3031,44.8916). Яндекс использован для визуальной проверки ближайшего квартала. Его тайлы в поставку не входят.

| Участок | Что использовано в сцене | Что ещё нужно уточнить |
| --- | --- | --- |
| Башня | Отдельная восьмигранная модель на исходной привязке. Точка объекта по ссылке на галерею примерно в 0,34 м от неё | Центр округлого контура OSM 125813145 примерно на 2,8 м в стороне. Точки объектов на картах не гарантируют положения оси с такой точностью |
| Двор | Ограда 290305100, проезды, вытянутый корпус 174296416, строения 174296414, 223519347 и дом 2. Сохранены также контуры у восточной границы | У небольших построек под кронами схема и снимок читаются неоднозначно. Восточная часть двора оставлена по OSM |
| Улица Протапова | Здание 2А по полигону 174296424. Штриховка показывает отдельно смоделированное продолжение кровли примерно на 12 м к городу | Протяжённость и тип пристройки оценены визуально. В 97 контуров навес не входит |
| Крепостная | У 1А выделены два крыла, скруглённый угол, веранда и вход. Сохранены уступы и выход к морю | Уточнить границу крыльев, высоты, кровли и назначение дворового корпуса |
| Лечебная | Проезжая часть заканчивается у Протапова. Сохранены дом 223540007 южнее перекрёстка и Музейный переулок восточнее | Ширина улиц, тротуары и движение транспорта упрощены |

Дальние корпуса взяты из той же выгрузки без поштучной проверки по снимкам. Контрольные точки полигонов сверяются с основаниями стен в тесте [tests/map.js](tests/map.js). Этот тест проверяет преобразование координат внутри проекта.

Обе планировки предназначены для виртуальной прогулки. Для измерений или навигации они непригодны.

### Архитектурная сверка в версии 0.5.0

- По [фотографии набережной](https://www.multitour.ru/files/imgs/hotel_9222_88885_P1020827.jpg) уточнены светлый цоколь башни, рельеф стен и опоры галереи. [Вечерний вид](https://aanapa.ru/razvlechenie-anapa/dostoprimechatelnosti/anapskiy-mayak/) использован для проверки фонарного помещения и силуэта. Цвет огня, узкие окна и детали купола сохраняют стилизацию концептов.
- Для дома 1А на Крепостной использованы [фотография гостиницы](https://cdn.worldota.net/t/640x400/content/a7/e3/a7e3ce7b174febd21b1fd575090a3ba2221694a2.JPEG) и [описание корпусов](https://sanatoriy.net/bospor). В модели переданы цвет плит, чередование балконов, круглые окна и вынос крыши. Число секций адаптировано к длинам стен. На старых снимках есть вывеска «Боспор», в [карточке объекта](https://hotels.tinkoff.ru/travel/hotels/new/hotels/1454027/) указано название «Маяк». Актуальное оформление вывески не подтверждено и в сцене не показано.
- Отделка других зданий условна. Полосатые маркизы, цветники и часть деревьев добавлены по художественным соображениям. Сверенные ранее 75 контуров не изменены.

## Материалы и права

- [Three.js r180](https://github.com/mrdoob/three.js/tree/r180) поставляется локально с [лицензией MIT](vendor/THREE-LICENSE.txt).
- Геометрия, текстуры, эффекты и звуки создаются кодом. В подборке «Тогда и сейчас» использованы две фотографии с Wikimedia Commons. Авторы и лицензии указаны ниже и в самой подборке. Оба концепта использовались как визуальные ориентиры. Для остального кода отдельная открытая лицензия не назначена.
- [История версий](CHANGELOG.md) и [проверки сцены](tests/).


## Фотоархив и лицензии

Оба файла распространяются без изменений в формате JPEG. HTML содержит те же байты в кодировке Base64. Ползунок меняет видимую часть каждого изображения при просмотре. При повторном использовании сохраняйте подписи, ссылки на исходники и лицензии. Условия ShareAlike соответствующих лицензий распространяются на переработки фотографий.

- photos/light2007.jpg — [Anapa Lighthouse 2007 1842x2815.jpg](https://commons.wikimedia.org/wiki/File:Anapa_Lighthouse_2007_1842x2815.jpg), Alexxx1979, 17 июля 2007 года, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- photos/shore2007.jpg — [Анапа 5 (6963771495).jpg](https://commons.wikimedia.org/wiki/File:Анапа_5_(6963771495).jpg), Alexxx Malev, 15 июля 2007 года, [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/).

Скан открытки 1920-х годов не включён в архив. В справке дана [ссылка на каталог РГБИ](https://opac.liart.ru/record/307/52534c415c4249424c5c30303030323830373436).
