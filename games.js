'use strict'
// The first answer in each row is correct. Only shuffled choices reach the players.
const games=(()=>{
 const rows=s=>s.trim().split('\n').map(line=>line.trim().split('|'))
 const music=rows(`
У какого инструмента треугольный корпус и обычно три струны?|Балалайка|Гитара|Скрипка
Кто стоит спиной к зрителям и руководит оркестром?|Дирижёр|Солист|Барабанщик
Как называется песня, которую поют перед сном?|Колыбельная|Серенада|Частушка
На каком инструменте играют двумя палочками по натянутой коже?|Барабан|Бубенцы|Гобой
Что помогает музыканту держать ровный темп?|Метроном|Камертон|Микрофон
Как называется выступление двух исполнителей вместе?|Дуэт|Квартет|Трио
У какого инструмента есть чёрные и белые клавиши и педали у пола?|Рояль|Саксофон|Домра
У какого инструмента шесть струн в классическом варианте?|Гитара|Скрипка|Виолончель
Как называется группа из четырёх музыкантов?|Квартет|Квинтет|Секстет
Что просит зал, когда кричит «Бис!»?|Повторить номер|Сделать перерыв|Играть потише
Кто сочиняет музыку для оркестра?|Композитор|Хореограф|Звукорежиссёр
Что берёт в правую руку скрипач при обычной игре?|Смычок|Камертон|Медиатор
Какая часть песни обычно повторяется после куплетов?|Припев|Вступление|Кода
Как называется перерыв между частями концерта?|Антракт|Аккорд|Дебют
В каком танце обычно считают «раз, два, три»?|Вальс|Полька|Марш
У какого инструмента раздвигаются меха и есть клавиши как у пианино?|Аккордеон|Флейта|Кларнет
Как называется пение без инструментального сопровождения?|А капелла|На бис|Легато
Какой голос ниже тенора и баритона?|Бас|Сопрано|Альт
Как называют выступление одного исполнителя без партнёров?|Соло|Дуэт|Хор
Какая нота прячется в начале слова «дорожка»?|До|Си|Соль
Сколько разных названий нот от «до» до «си» включительно?|Семь|Восемь|Шесть
Что стоит в начале нотного стана и задаёт высоту нот?|Ключ|Пауза|Реприза
Какой инструмент бывает деревянным или медным и звучит от дыхания?|Духовой|Ударный|Щипковый
Как называется балет Чайковского о рождественском подарке?|Щелкунчик|Лебединое озеро|Спящая красавица
Какой инструмент нужно ударить, чтобы получить звук для настройки?|Камертон|Метроном|Пюпитр
Что надевают на уши, чтобы слушать музыку одному?|Наушники|Колонки|Бубенцы
Как называется одновременное звучание трёх и более нот в гармонии?|Аккорд|Такт|Пауза
У какого инструмента длинная кулиса двигается вперёд и назад?|Тромбон|Фагот|Скрипка
Как называют скорость исполнения музыки?|Темп|Тональность|Тембр
Какой знак в нотах означает молчание?|Пауза|Диез|Бемоль
Как называется подставка для нот?|Пюпитр|Подиум|Педаль
Какой оркестр собирается из скрипок, альтов, виолончелей и контрабасов?|Струнный|Духовой|Шумовой
Что отличает звук флейты от скрипки на одной высоте и громкости?|Тембр|Размер|Темп
Как называется большой коллектив певцов?|Хор|Балет|Дуэт
Какой инструмент напоминает треугольную раму с множеством струн?|Арфа|Литавра|Саксофон
Как называют первые такты до вступления певца?|Вступление|Финал|Антракт
Какой танец ведут взявшись за руки вокруг ёлки?|Хоровод|Танго|Чечётка
Какой звук получается, если ударить в тарелки оркестра?|Звон|Свист|Шёпот
Сколько струн у обычной скрипки?|Четыре|Шесть|Восемь
Какая нота стоит между «ми» и «соль» в гамме до мажор?|Фа|Ре|Ля
Как называют запись песни без основного вокала для выступления?|Минусовка|Соло|Попурри
Что в музыке означает «крещендо»?|Постепенно громче|Постепенно тише|В два раза быстрее
Сколько исполнителей в трио?|Три|Два|Пять
Как называют музыку, придуманную прямо во время исполнения?|Импровизация|Репетиция|Афиша
`)
 const winter=rows(`
С неба прилетает звёздочкой, а с ладони убегает каплей. Что это?|Снежинка|Сосулька|Льдинка
Во дворе стоял с метлой, а весной оставил только нос. Кто это?|Снеговик|Дворник|Леший
Растёт вниз головой, плачет на солнце. Что это?|Сосулька|Ёлка|Сугроб
Два брата бегут по снегу и оставляют две длинные дорожки.|Лыжи|Сапоги|Коньки
За окном трещит, а на стекле рисует лес. Кто художник?|Мороз|Ветер|Снегопад
Какой зверёк меняет серую шубку на белую и прячет длинные уши в снегу?|Заяц-беляк|Белка|Ёж
Чем больше берёшь из сугроба, тем больше она становится. Что это?|Ямка|Снежинка|Лопата
Что зимой можно слепить, но нельзя занести в тепло надолго?|Снежок|Варежку|Пряник
В одной комнате четыре угла. В каждом углу кот. Сколько котов в комнате?|Четыре|Три|Восемь
На ёлке было пять шаров. Два сняли и положили под неё. Сколько осталось на ёлке?|Три|Пять|Два
Четыре варежки лежат на батарее. Сколько это пар?|Две|Четыре|Одна
У какой птицы зимой ярко-красная грудка, а в имени спрятался снег?|Снегирь|Синица|Сорока
В какой месяц мы просыпаемся сразу после новогодней ночи?|Январь|Декабрь|Февраль
Он приходит ровно в полночь, хотя у него нет ног. Кто он?|Новый год|Дед Мороз|Почтальон
На ней нет ни одной иголки, а висит на ёлке и мигает огнями.|Гирлянда|Шишка|Мишура
У него два ушка и два хвостика. Его завязывают из ленты на коробке.|Бант|Смычок|Струна
Сколько концов у трёх лыжных палок?|Шесть|Три|Девять
Какая морковка не растёт на грядке, а висит на крыше?|Сосулька|Свечка|Репка
Две мамы и две дочки съели по мандарину. Как им хватило трёх?|Бабушка, мама и дочка|Сёстры и подруга|Две пары близнецов
На ветке сидели пять птиц. Все, кроме двух, улетели. Сколько осталось?|Две|Три|Семь
Что первым надевают на ноги перед коньками?|Носки|Санки|Шарф
Какие часы дважды в сутки показывают верное время, даже если стоят?|Стрелочные|Песочные|Солнечные
В какой руке лучше размешивать горячий чай?|Лучше ложкой|В правой|В левой
На столе три яблока. Ты взял два. Сколько яблок у тебя в руках?|Два|Одно|Три
Кто носит целый лес на голове и может везти сани?|Олень|Пингвин|Сова
Что шумит в лесу зимой и летом, хотя у него нет листьев, а есть иголки?|Ель|Берёза|Клён
У белого медведя две передние лапы. Сколько передних лап у трёх медведей?|Шесть|Восемь|Двенадцать
У какого зимнего транспорта полозья вместо колёс?|Сани|Автобус|Трактор
Что можно увидеть зимой перед собой, когда выдыхаешь на морозе?|Облачко пара|Радугу|Молнию
Что заворачивают вокруг шеи, хотя это не ожерелье?|Шарф|Пояс|Варежку
Что под ёлкой можно открыть, даже если у него нет двери?|Подарок|Снежок|Хвою
Какое слово можно прочитать одинаково с двух сторон?|Шалаш|Сугроб|Лыжи
`)
 const mime=[
 'Пингвин впервые на коньках','Дед Мороз застрял в лифте','Кот охотится за мишурой','Лыжник потерял одну лыжу','Снеговик греется у камина','Робот наряжает ёлку','Олень сдаёт на права','Фотограф ловит улыбку малыша','Человек снимает пять свитеров','Повар ловит убегающий блин','Медведь проснулся от хлопушки','Секретный агент крадётся за подарком','Балерина идёт по сугробам','Белка прячет последний орех','Рыбак поймал огромный сапог','Космонавт пьёт чай в невесомости','Снегурочка сушит косу','Сосед пытается тихо открыть чипсы','Ведущий забыл слова в прямом эфире','Гитарист порвал струну на концерте','Пират распаковывает подарок','Дирижёр отбивается от комара','Мама распутывает гирлянду','Таксист везёт огромную ёлку','Собака впервые видит снег','Волшебник потерял свою палочку','Сонный человек выключает будильник','Бабушка играет в боулинг','Гость пробует очень кислый лимон','Слон пробирается по тонкому льду','Иллюзионист достаёт кролика из шапки','Танцор поскользнулся и сделал вид, что так задумано'
 ]
 const three=[
 'Три вещи, которые можно повесить на ёлку','Три блюда праздничного стола','Три слова на букву «С»','Три причины опоздать на праздник','Три подарка, которые не положишь в коробку','Три зимних вида спорта','Три предмета в карманах Деда Мороза','Три вещи, которые всегда теряются','Три способа разбудить соню','Три профессии, которым нужна форма','Три города на букву «М»','Три вкуса мороженого','Три животных, которые умеют плавать','Три предмета, которые нельзя уронить','Три вещи, которые делают в варежках','Три места, где можно спрятать подарок','Три повода загадать желание','Три круглых предмета в комнате','Три музыкальных инструмента','Три танцевальных стиля','Три напитка, которые подают горячими','Три слова, которые рифмуются с «кот»','Три вещи, которые умеют летать','Три причины рассмешить снеговика','Три вещи, которые берут на каток','Три слова, в которых есть «снег»','Три начинки для пирога','Три запаха Нового года','Три способа поздравить без слов','Три предмета, которые умеют звенеть','Три страны, где есть горы','Три плода, которые растут на деревьях'
 ]

 const odd=rows(`
Лыжи и коньки нужны для спорта.|Варежки|Лыжи|Коньки
У двух инструментов есть струны.|Барабан|Скрипка|Гитара
Два слова обозначают непогоду со снегом.|Ливень|Метель|Пурга
Два предмета надевают на руки.|Шапка|Перчатки|Варежки
Два животных умеют летать.|Пингвин|Сова|Снегирь
Два слова называют зимние месяцы.|Март|Февраль|Декабрь
Два дерева сбрасывают листву осенью.|Ель|Берёза|Осина
Два предмета показывают время.|Компас|Будильник|Часы
Два предмета сделаны изо льда или снега.|Морковка|Сугроб|Сосулька
Два блюда относятся к супам.|Пирожок|Борщ|Щи
Два слова обозначают цвета.|Блестящий|Алый|Синий
Два животных живут в воде и дышат жабрами.|Дельфин|Щука|Карась
Два фрукта относятся к цитрусовым.|Груша|Лимон|Мандарин
Два числа чётные.|Семь|Восемь|Двенадцать
У двух фигур есть углы.|Круг|Квадрат|Треугольник
Два предмета носят на ногах.|Шарф|Валенки|Сапоги
Два инструмента духовые.|Рояль|Флейта|Труба
У двух вещей внутри есть стержень с чернилами.|Карандаш|Гелевая ручка|Шариковая ручка
Две птицы умеют плавать под водой с помощью крыльев или лап.|Воробей|Пингвин|Утка
Два предмета режут бумагу.|Линейка|Ножницы|Резак
Два слова называют планеты.|Луна|Марс|Венера
Два предмета можно зажечь, чтобы получить огонь.|Фонарик|Свеча|Спичка
Два слова означают времена года.|Январь|Зима|Лето
Два названия принадлежат шахматным фигурам.|Джокер|Ладья|Пешка
`)
 const clues=rows(`
Меня разворачивают|У меня бывает бант|Ищите меня под ёлкой|Подарок
Я могу звенеть|У меня есть язычок|Меня вешают на шею корове|Колокольчик
У меня есть нос|Я боюсь тепла|Состою из снежных шаров|Снеговик
У меня есть иголки|Я зелёная даже зимой|В декабре на мне зажигают огоньки|Ёлка
Я круглый|Прячусь под оранжевой кожурой|Внутри я разделён на дольки|Мандарин
Я могу быть бумажной|Меня любят отправлять|На мне пишут поздравления|Открытка
Я умею летать|У меня шесть лучей|На ладони я таю|Снежинка
Меня заливают водой|По мне скользят на лезвиях|Я площадка для катания на коньках|Каток
Я оставляю след|Меня держат в руке|Мой грифель можно заточить|Карандаш
У меня есть зубцы|Я могу быть золотой|Меня носят короли|Корона
Я никогда не сплю|У меня есть стрелки|Меня заводят, чтобы проснуться|Будильник
Я бываю настенным|Вместо окон у меня числа|Я показываю месяцы и дни|Календарь
Я люблю темноту|Меня запускают в небо|Я рассыпаюсь цветными искрами|Салют
Меня носят парами|У меня один отдельный пальчик|Во мне тепло ладони|Варежка
Я умею хранить тепло|У меня есть пробка|Из меня пьют чай в походе|Термос
У меня есть спинка|Я скольжу с горы|Вместо колёс у меня полозья|Санки
Я меняю форму|Бываю в небе|Из меня может пойти снег|Облако
У меня четыре ножки|На мне раскладывают приборы|За мной собираются к ужину|Стол
Меня можно собрать|Иногда у меня тысяча деталей|Я превращаюсь в картинку|Пазл
У меня есть хвост|Я прыгаю по веткам|В дупле храню орехи|Белка
Я могу быть карманным|Я работаю на батарейках|В темноте указываю путь лучом|Фонарик
Я умею петь|У меня есть клавиши и меха|На мне играют двумя руками|Аккордеон
У меня есть ручка|Я люблю кипяток|Из меня пьют какао|Кружка
У меня есть рога|Я живу на севере|Меня запрягают в сани|Олень
`)
 const taboo=rows(`
Ёлка|иголки|зелёная|наряжать
Салют|небо|огонь|взрыв
Снеговик|снег|морковка|лепить
Мандарин|оранжевый|фрукт|долька
Холодильник|холод|кухня|еда
Пингвин|птица|лёд|летать
Варежка|рука|перчатка|тепло
Будильник|время|утро|звонить
Снегурочка|дедушка|внучка|снег
Караоке|петь|микрофон|песня
Шампанское|бутылка|пузырьки|пробка
Метель|ветер|снег|вьюга
Гирлянда|огоньки|лампочки|ёлка
Каток|лёд|коньки|скользить
Оливье|салат|горошек|майонез
Каникулы|школа|отдых|уроки
Камин|огонь|дрова|тепло
Космонавт|ракета|космос|Луна
Чемодан|путешествие|вещи|багаж
Кофе|утро|чашка|бодрость
Лифт|этаж|кнопка|подъезд
Батарейка|пульт|энергия|заряд
Селфи|камера|телефон|фото
Сугроб|снег|зима|куча
`)
 const truth=rows(`
У трёх пар коньков шесть коньков.|Да
Два десятка мандаринов больше одной дюжины.|Да
В слове «снег» пять букв.|Нет
Если вчера была среда, завтра пятница.|Да
У пяти снежинок с шестью лучами всего 36 лучей.|Нет
В каждом месяце есть 28-е число.|Да
Сумма цифр в числе 2027 равна десяти.|Нет
В полутора минутах девяносто секунд.|Да
В двух часах сто минут.|Нет
Квадрат со стороной три метра имеет периметр девять метров.|Нет
Шесть друзей могут родиться в один день.|Да
Декабрь короче января.|Нет
Один килограмм снега тяжелее килограмма льда.|Нет
Если обогнать второго бегуна, станешь вторым.|Да
Если в комнате горят три свечи и одну погасить, останется две свечи в комнате.|Нет
Две трети часа — это сорок минут.|Да
В слове «хоровод» три одинаковые гласные.|Да
Четыре недели длиннее тридцати дней.|Нет
Четверть суток длится шесть часов.|Да
Слово «потоп» читается одинаково с обоих концов.|Да
7 + 7 × 2 = 21.|Да
В слове «гирлянда» две буквы «а».|Да
Пять минут до полуночи на часах — это 23 часа 55 минут.|Да
Восемь половинок яблока составляют пять яблок.|Нет
Полметра — это пятьдесят миллиметров.|Нет
Если сегодня пятница, то через девять дней воскресенье.|Да
В трёх сутках семьдесят два часа.|Да
Если разрезать одну ленту в трёх местах, получится три куска.|Нет
`)
 const words='Снегопад Сосулька Подушка Карандаш Гирлянда Мишура Мандарин Капель Конфета Морковка Открытка Снежинка Валенки Пингвин Бенгальский Часы Санки Подарок Олень Фонарик Варежка Шоколад Праздник Подкова Календарь Маскарад Куранты Метель Хлопушка Печенье Сугроб Билет Свеча Каток Игрушка Самолёт Шарик Вьюга Музыка Шапка Компот Полночь'.split(' ')
 const themes='Города России|Фрукты и ягоды|Зимние забавы|Подарки до ста рублей|Профессии|То, что можно встретить в лесу|Горячие блюда|То, что помещается в карман|Мультфильмы|Способы передвижения|Домашние животные|Предметы на кухне|Виды спорта|Музыкальные инструменты|Предметы одежды|Слова на букву «Б»|Страны мира|Мужские имена|Женские имена|Вещи красного цвета|Сладости|Разновидности обуви|Занятия в выходной|То, что можно увидеть в небе|Вещи, которым нужны батарейки|Персонажи народных сказок|Круглые предметы|Глаголы на букву «П»|Птицы|Продукты из молока|Напитки|То, что берут в отпуск'.split('|')

 // Track only what was actually shown, including interrupted games.
 const key='ny.played.v1'
 let log=[]
 try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))log=a.filter(x=>typeof x==='string').slice(-1100)}catch{}
 function mark(card){
  if(card.marked)return
  card.marked=true
  const ids=card.ids
  log=log.filter(x=>!ids.includes(x)).concat(ids).slice(-1100)
  try{localStorage.setItem(key,JSON.stringify(log))}catch{}
 }
 const age=id=>log.indexOf(id)
 const byAge=(a,b)=>age(a.ids[0])-age(b.ids[0])
 const trackID=t=>'song/'+(t.name||t.src)
 const titleID=t=>'name/'+short(t.title).toLowerCase().replace(/ё/g,'е').trim()
 function tracks(){
  const pool=shuffle(lib).map(t=>({t,id:trackID(t),title:titleID(t)}))
  const n=Math.min(size*4,pool.length),chosen=[],titles=new Set()
  // Choose unused recordings ahead of covers, then draw least recent first.
  while(chosen.length<n){
   pool.sort((a,b)=>Number(age(a.id)>=0)-Number(age(b.id)>=0)||Number(titles.has(a.title))-Number(titles.has(b.title))||age(a.id)-age(b.id)||age(a.title)-age(b.title))
   const song=pool.shift();chosen.push(song);titles.add(song.title)
  }
  const pair=(j,r)=>chosen[j].id+'#'+r
  const groups=Array.from({length:n},(_,j)=>j%4)
  const assigned=new Map()
  const order=round=>shuffle(chosen.map((_,i)=>i)).sort((a,b)=>age(pair(a,round))-age(pair(b,round)))
  // An augmenting path can move an earlier pick to another valid round.
  function match(slot,seen){
   const r=groups[slot]
   for(const i of order(r)){
    if(seen.has(i)||age(pair(i,r))!==-1)continue
    seen.add(i)
    if(!assigned.has(i)||match(assigned.get(i),seen)){assigned.set(i,slot);return true}
   }
   return false
  }
  const remaining=groups.map((_,j)=>j).filter(j=>!match(j,new Set()))
  for(const j of remaining)assigned.set(order(groups[j]).find(i=>!assigned.has(i)),j)
  const out=[[],[],[],[]]
  for(const [i,j] of assigned){
   const r=groups[j],{t,id,title}=chosen[i]
   out[r].push({track:t,ids:[id,title,pair(i,r)]})
  }
  return out.map(shuffle)
 }
 function question(row,kind,r,i,count){
  const [prompt,correct,...wrong]=row
  const bonus=kind==='music'
  return {kind,extra:!bonus,r,n:i+1,count,ids:[kind+'/'+prompt],correct,options:shuffle([correct,...wrong]),
   rule:[bonus?'Музыкальная пауза':'Зимние загадки',prompt,'',rounds[r][3],'',bonus?rounds[r][5]:100]}
 }
 function questions(){return shuffle(music.map(row=>question(row,'music',0,0,0))).sort(byAge)}
 function bonus(cards,r,i){
  const item=cards.shift()
  item.r=r;item.n=i+1;item.count=size;item.rule[3]=rounds[r][3];item.rule[5]=rounds[r][5]
  return item
 }
 const marks=['Огонь','Снежинка','Звезда','Корона','Ёлка','Молния','Ноты','Алмаз']
 function memory(){
  const cards=[]
  for(let mask=1;mask<256;mask++){
   const set=marks.map((_,i)=>i).filter(i=>mask&(1<<i))
   if(set.length!==5)continue
   const pieces=shuffle(set),missing=shuffle(set)[0]
   cards.push({pieces,missing,ids:['set/'+mask]})
  }
  return shuffle(cards).sort(byAge).map(({pieces,missing,ids})=>{
   const other=shuffle(pieces.filter(v=>v!==missing)).slice(0,2)
   const item=question(['Какое украшение исчезло?',marks[missing],...other.map(i=>marks[i])],'memory',1,0,0)
   item.rule[0]='Что исчезло?'
   return {...item,pieces,missing,ids}
  })
 }
 const info={
  winter:['Зимние загадки','Кто первым догадается?','Прочитайте загадку. Первой отвечает команда, которая нажала «Я знаю!». Выберите ответ из трёх вариантов. У соперников будет шанс на перехват.',4],
  memory:['Что исчезло?','Пять украшений и одна пропажа','Запомните пять украшений за пять секунд. Одно исчезнет. Нажмите «Я знаю!» и выберите пропажу.',7],
  odd:['Кто лишний?','Два похожи, третий лишний','Найдите, что связывает два слова из трёх. Нажмите «Я знаю!» и выберите лишнее слово. После ответа мы объясним решение.',1],
  clues:['Три подсказки','Успейте выиграть 300 очков','Каждые шесть секунд открывается новая подсказка. Угадайте слово с первой подсказки за 300 очков, со второй за 200 или с третьей за 100.',2],
  count:['Считаем в уме','Три числа на скорость','Начните с первого числа, затем прибавьте или вычтите второе и третье. Когда появятся кнопки, нажмите «Я знаю!» и выберите результат.',5],
  letters:['Буквенная метель','Соберите слово из букв','Метель перепутала буквы одного слова. Используйте каждую букву ровно один раз. Нажмите «Я знаю!» и выберите слово.',6],
  mime:['Крокодил','Пантомима за 45 секунд','Один игрок читает секретное задание, остальные отворачиваются. Спрячьте карточку и покажите задание без слов. После хода отметьте, угадала ли команда.',3],
  three:['Назови три','Три ответа за 8 секунд','Команды играют по очереди. Назовите вслух три разных примера за восемь секунд. Соперники отмечают результат с пульта.',5],
  taboo:['Запретные слова','Объясните без трёх подсказок','Один игрок читает карточку и прячет её. Объясните слово за 45 секунд. Нельзя называть само слово, однокоренные слова и слова из красного списка.',0],
  relay:['Словесная дуэль','Пять секунд на ход','Команды по очереди называют слово по теме и передают ход кнопкой. Нельзя повторяться. Ошибка или пять секунд молчания приносят очки соперникам.',6],
  signal:['Лови звезду','Проверьте свою реакцию','Дождитесь золотой звезды и первыми нажмите кнопку своей команды. За фальстарт очки достанутся соперникам.',2],
  truth:['Верю или нет?','Факт или выдумка?','Прочитайте утверждение и нажмите «Я знаю!». Выберите «Да», если верите, и «Нет», если нашли подвох. На каждый вопрос одна попытка.',7]
 }
 const groups={family:['winter','memory','odd','clues','count','letters'],friends:['mime','three','taboo','relay','signal','truth']}
 const family=k=>groups.family.includes(k)
 const manual=k=>['mime','three','taboo','relay'].includes(k)
 const privateCard=k=>k==='mime'||k==='taboo'
 let count=12
 let shelfName='family',lastGame=''
 function shelf(category=shelfName,returning=false){
  const switching=!dialog.hidden&&dialogName==='games'
  const changed=category!==shelfName
  shelfName=category
  const list=groups[category]
  const tiles=list.map((id,i)=>{
   const [name,desc]=info[id]
   return button('rules-'+id,'<span class="gameMark">'+motion.emblem(id)+'</span><span class="cardWords"><strong>'+name+'</strong><small>'+desc+'</small></span><span class="gameLink">'+decoration('next')+'</span>','gameTile tone'+i,'','style="--beat:'+i*46+'ms"')
  }).join('')
  if(!switching){
   const tab=(key,label,icon)=>button('games-'+key,kit.glyph(icon)+label,'tab','','aria-pressed="'+(category===key)+'"')
   const tabs='<div class="gameTabs '+category+'" role="group" aria-label="Категории">'+tab('family','Для семьи',4)+tab('friends','Для компании',3)+'</div>'
   modal('games','<div class="gameHead">'+button('back','В меню','sub','home')+tabs+'<span class="sceneNo"></span></div><div class="gameShelf"></div>',[category,'Игры',family(list[0])?'Для семьи':'Для компании'])
  }
  motion.category(category)
  const tabs=dialog.querySelector('.gameTabs')
  tabs.className='gameTabs '+category
  for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.action==='games-'+category))
  const grid=dialog.querySelector('.gameShelf')
  if(!switching||changed){
   grid.className='gameShelf '+(switching?(category==='friends'?'fromRight':'fromLeft'):'')
   grid.innerHTML=tiles
  }
  const focus=returning&&list.includes(lastGame)?lastGame:list[0]
  const action=switching&&changed?'games-'+category:'rules-'+focus
  focusIndex=buttons().findIndex(x=>x.dataset.action===action);useFocus()
 }
 function rules(id){
  lastGame=id
  const [name,,desc]=info[id]
  modal('rules','<p>'+desc+'</p><p class="small">'+(id==='clues'?'':'За успех +100 очков. ')+(manual(id)?'Ведущий управляет игрой с пульта.':'Играйте с пульта или с командных телефонов.')+'</p><div class="opt">Заданий '+[6,12,20].map(n=>button('length-'+id+'-'+n,n,count===n?'picked':'')).join('')+'</div><div class="row">'+button('playgame-'+id,'Играть','primary','play')+button('return','Назад к играм','sub')+'</div>',[shelfName,family(id)?'Для семьи':'Для компании',name,id])
  focusIndex=buttons().findIndex(b=>b.dataset.action==='playgame-'+id);useFocus()
 }
 function createCards(id){
  const quiz=(prompt,correct,others,key=correct)=>{
   const card=question([prompt,correct,...others],id,0,0,0)
   card.ids=[id+'/'+key];card.rule[0]=info[id][0]
   return card
  }
  if(id==='winter')return winter.map(row=>question(row,id,0,0,0))
  if(id==='memory')return memory()
  if(id==='odd')return odd.map(([reason,answer,...others])=>({...quiz(shuffle([answer,...others]).join(' · '),answer,others,reason),reason}))
  if(id==='clues')return clues.map(([a,b,c,answer])=>({...quiz(a,answer,shuffle(clues.map(x=>x[3]).filter(x=>x!==answer)).slice(0,2)),hints:[a,b,c]}))
  if(id==='letters')return words.map(answer=>{
   const choices=shuffle(words.filter(x=>x!==answer)).sort((a,b)=>Math.abs(a.length-answer.length)-Math.abs(b.length-answer.length))
   const original=answer.toUpperCase()
   let letters=shuffle([...original]).join('')
   if(letters===original)letters=original.slice(1)+original[0]
   return quiz(letters,answer,choices.slice(0,2))
  })
  if(id==='count')return Array.from({length:80},(_,i)=>{
   const first=12+i%10,a=(2+Math.floor(i/10))*(i%3?1:-1),b=(1+(i*7)%8)*(i%2?1:-1)
   const digits=[String(first),...[a,b].map(n=>(n<0?'− ':'+ ')+Math.abs(n))]
   const total=first+a+b,reason=digits.join(' ')
   return {...quiz('Сколько получилось?',String(total),[String(total-1-i%3),String(total+1+i%2)],reason),digits,reason}
  })
  if(id==='truth')return truth.map(([s,v])=>quiz(s,v,[v==='Да'?'Нет':'Да'],s))
  if(id==='signal')return Array.from({length:100},(_,i)=>({...quiz('Лови звезду','Звезда',[],i),delay:2.1+i*.031}))
  const rows=id==='taboo'?taboo:(id==='three'?three:id==='relay'?themes:mime).map(x=>[x])
  return rows.map(([prompt,...banned])=>({kind:id,extra:true,prompt,banned,ids:[id+'/'+prompt],rule:[info[id][0],prompt,'','studio','',100]}))
 }
 function beginGame(id){
  const cards=shuffle(createCards(id)).sort(byAge)
  deck=cards.slice(0,count).map((card,j)=>{
   card.rule[3]=['studio','aurora','disco','finale'][Math.floor(j/3)%4]
   return {...card,n:j+1,count,r:0}
  })
  studioOnline=false;studioPin='';pos=0;scores=[0,0];team=blocked=-1;q=null;dismiss(true)
  transition('rulesfilm');scene(deck[0].rule[3]);stage.replaceChildren();toolbar();broadcast()
  fly('game-'+id,family(id)?'Для семьи':'Для компании',info[id][0],nextRound,()=>say('game-'+id,nextRound))
 }
 function ornaments(showAll){
  return '<div class="ornaments">'+q.pieces.map(i=>{
   const hidden=!showAll&&i===q.missing
   return '<span class="'+(hidden?'empty':'')+'" style="'+kit.paint(i)+'" aria-label="'+(hidden?'Пропажа':marks[i])+'">'+(hidden?'?':kit.glyph(i))+'</span>'
  }).join('')+'</div>'
 }
 function buzzers(){
  return '<div class="teams">'+names.map((n,i)=>button('buzz-'+i,'<span>'+clubIcon(i)+esc(n)+'</span><small>'+(i+1)+' &nbsp;·&nbsp; '+(q.kind==='signal'?'Ловлю!':'Я знаю!')+'</small>','buzz '+(i?'blue':''),'',clubStyle(i))).join('')+'</div>'
 }
 function challenge(){
  transition('listening');ready=true;mark(q)
  const signal=q.kind==='signal'
  const title=signal?'<div id="target">'+kit.glyph(2)+'</div>':''
  const top=q.hints?'<div id="reward" class="eyebrow"></div>':brow(q.rule[0])
  show(screen(top+title+'<h3 id="prompt">'+(signal?'Ждите звезду…':esc(q.rule[1]))+'</h3>'+(q.pieces?ornaments(false):'')+timerHTML(true)+buzzers(),'playing challenge '+q.kind))
  const expired=()=>reveal(-1,'time')
  if(signal){
   clock(q.delay,()=>{
    q.lit=true;el('target').classList.add('lit');el('prompt').textContent='Нажимайте!'
    clock(5,expired)
   })
   return
  }
  if(q.kind==='music'&&deck[pos-1]?.kind!=='music')say('game-bonus')
  clock(18,expired,left=>{
   if(!q.hints)return
   const n=Math.min(3,1+Math.floor((18-left)/6))
   if(n===q.step)return
   q.step=n;q.rule[5]=(4-n)*100
   q.rule[1]=q.hints.slice(0,n).join(' · ')
   el('prompt').textContent=q.rule[1];titleMotion(stage)
   el('reward').textContent='Подсказка '+n+' из 3 · '+q.rule[5]+' очков'
  })
 }
 function catchStar(i){
  q.early=!q.lit
  reveal(q.lit?i:1-i)
 }
 function task(){
  transition('card');scene(q.rule[3]);hud()
  if(q.extra&&pos===0){
   bed.src='assets/menu.mp3';bed.loop=true;level();bed.play().catch(()=>{})
  }
  if(q.kind==='memory'){
   mark(q);transition('memorize')
   show(screen(brow('Что исчезло?')+'<h2>Запомните украшения</h2>'+ornaments(true)+timerHTML(true),'challenge'))
   clock(5,challenge)
  }else if(q.digits){
   mark(q);transition('memorize')
   show(screen(brow(q.rule[0])+'<div id="digit"></div>'+timerHTML(true),'challenge'))
   clock(6,challenge,left=>{
    const n=Math.min(2,Math.floor((6-left)/2))
    if(n!==q.step){q.step=n;el('digit').innerHTML='<span>'+q.digits[n]+'</span>'}
   })
  }else if(q.prompt){
   team=pos%2;hud(team)
   const hide=privateCard(q.kind)
   const help=hide?'Один игрок смотрит на экран. Остальные отворачиваются.':q.kind==='relay'?'Называйте слова по теме и передавайте ход соперникам.':'Приготовьтесь назвать три ответа за 8 секунд.'
   show(screen(brow(q.rule[0])+'<h2>'+esc(names[team])+'</h2><p>'+help+'</p>'+button(hide?'secret':'goTask',hide?'Открыть задание':'Начать','primary','play'),'challenge'))
  }else challenge()
 }
 function secret(){
  if(phase!=='card'||!privateCard(q.kind))return
  mark(q);transition('secret')
  const ban=q.kind==='taboo'?'<div class="forbidden">Нельзя говорить<br>'+q.banned.map(esc).join(' · ')+'</div>':''
  show(screen(brow('Только для одного игрока')+'<h2>'+esc(q.prompt)+'</h2>'+ban+'<p>Запомните задание и спрячьте его.</p>'+button('goTask','Спрятать и начать','primary','play'),'challenge'))
 }
 function relay(){
  transition('acting');hud(team)
  show(screen(brow(esc(names[team]))+'<h2>'+esc(q.prompt)+'</h2>'+timerHTML()+'<div class="row">'+button('passBall','Передать ход','primary','next')+button('miss','Ошибка','sub')+'</div>','challenge'))
  clock(5,()=>reveal(1-team))
 }
 function goTask(){
  const hide=privateCard(q.kind)
  if(phase!==(hide?'secret':'card')||!q.prompt)return
  if(hide)stage.replaceChildren()
  el('exit').replaceChildren();mark(q)
  if(q.kind==='relay')return relay()
  transition('acting')
  const text=hide?(q.kind==='mime'?'Показывайте без слов':'Объясняйте слово'):esc(q.prompt)
  show(screen(brow(esc(names[team]))+'<h2>'+text+'</h2>'+timerHTML()+button('stopTask','Готово','primary'),'challenge'))
  if(hide)say('game-go')
  clock(hide?45:8,()=>judge(true))
 }
 function judge(expired=false){
  if(phase!=='acting'||paused)return
  transition('judge')
  show(screen(brow(expired?'Время вышло':'Проверка')+'<h3>'+esc(q.prompt)+'</h3><p>'+(privateCard(q.kind)?'Команда угадала по правилам?':'Успели назвать три ответа?')+'</p><div class="row">'+button('award-yes','Да, +100','primary','yes')+button('award-no','Нет','sub','close')+'</div>','challenge'))
 }
 function result(winner,title){
  const last=pos===deck.length-1
  const answer=q.kind==='signal'?(q.early?'Фальстарт!':winner>=0?'Поймали звезду!':'Звезда погасла'):q.prompt?(winner<0?'Без очков':'Отлично!'):esc(q.correct)
  const details=q.kind==='signal'?(q.early?'Очки переходят соперникам.':''):esc(q.reason||q.hints?.join(' · ')||q.rule[1])
  show(screen(brow(title)+'<h2>'+answer+'</h2>'+(q.pieces?ornaments(true):'')+'<p class="summaryText">'+details+'</p>'+button('next',last?'Итоги':deck[pos+1].n===1?'Следующий раунд':'Дальше','primary','next'),'challenge'))
 }
 function handle(s){
  const [a,id,n]=s.split('-')
  switch(a){
   case 'games':shelf(id);break
   case 'return':shelf(shelfName,true);break
   case 'rules':rules(id);break
   case 'length':count=Number(n);rules(id);focusIndex=buttons().findIndex(b=>b.dataset.action===s);useFocus();break
   case 'playgame':beginGame(id);break
   case 'secret':secret();break
   case 'goTask':goTask();break
   case 'passBall':if(!paused&&phase==='acting'&&q.kind==='relay'){team=1-team;relay()}break
   case 'miss':if(!paused&&phase==='acting'&&q.kind==='relay')reveal(1-team);break
   case 'stopTask':judge();break
   case 'award':if(phase==='judge')reveal(id==='yes'?team:-1,'no');break
  }
 }
 return {tracks,mark,questions,bonus,handle,task,result,buzzers,catchStar}
})()
