export const profile = {
  swagRole: 'Middle AI Backend Fullstack Ultra Frontend developer',
  email: 'tymanira2004@gmail.com',
  en: {
    name: 'Irina Tumanova',
    title: ['Irina','Tumanova'],
    role: 'Middle Frontend Developer',
    resume: '/assets/resume-en.pdf',
    intro: 'I build interfaces at Yandex Go. I work with React and TypeScript, automate localization, and improve frontend infrastructure.',
  },
  ru: {
    name: 'Ирина Туманова',
    title: ['Ирина','Туманова'],
    role: 'Фронтенд-разработчик · Middle',
    resume: '/assets/resume-ru.pdf',
    intro: 'Разрабатываю интерфейсы в Яндекс Go. Работаю с React и TypeScript, автоматизирую все вокруг и улучшаю инфраструктуру фронтенда.',
  },
};

export const sections = {
  code: {
    number: '01', en: 'Code', ru: 'Код',
    intro: { en: 'A place for my own projects and tools.', ru: 'Здесь будут мои проекты и инструменты.' },
  },
  create: {
    number: '02', en: 'Create', ru: 'Рассказываю',
    intro: { en: 'I write about frontend engineering and teamwork and share recordings of my talks.', ru: 'Пишу о фронтенде и командной работе, делюсь записями выступлений.' },
  },
  explore: {
    number: '03', en: 'Explore', ru: 'Делюсь',
    intro: { en: 'My first website and notes from my travels.', ru: 'Мой первый сайт и заметки из поездок.' },
  },
};

export const copy = {
  en: {
    home:'Home', about:'About', contact:'Contact', menu:'Menu', settings:'Screen settings',
    theme:'Theme', dark:'Dark', light:'Light', swag:'Swag', language:'English', mainNav:'Main navigation',
    work:'Selected work', featured:'Featured', projects:'Projects', writing:'Writing', videos:'Videos',
    all:'View all', making:'Making the project', read:'Read', backHome:'Home', note:'Note', article:'Article', project:'Project',
    story:'How I made it', contents:'In this story', previous:'Previous', next:'Next', close:'Close',
    full:'Read on Habr (in Russian)', watch:'Watch on YouTube', video:'Video', hall:'Hall of fame', experience:'Experience', education:'Education',
    sayHi:'Say hello', message:'Get in touch to talk about a frontend role or an interesting project.',
    copy:'Copy', copied:'Copied', copyError:'Select the address to copy it.', resume:'Download résumé',
    aboutIntro:'I build React interfaces, work on team tooling, and care about how software holds up as it grows. Away from the editor, I like climbing, dancing, and drawing.',
    subtitle:'Frontend developer', present:'Present', welcome:'Welcome.',
    welcomeBody:'Take a look around or try the drawing tools in the header.',
    start:'Explore',
    material:'Tool', can:'Can', flow:'Flow', colour:'Colour', clear:'Clear the screen', notFound:'This page has moved or doesn’t exist.',
  },
  ru: {
    home:'Главная', about:'Обо мне', contact:'Контакты', menu:'Меню', settings:'Инструменты рисования',
    theme:'Тема', dark:'Тёмная', light:'Светлая', swag:'Свэг', language:'Русский', mainNav:'Основная навигация',
    work:'Избранное', featured:'Избранное', projects:'Проекты', writing:'Публикации', videos:'Видео',
    all:'Смотреть все', making:'О проекте', read:'Читать', backHome:'На главную', note:'Заметка', article:'Статья', project:'Проект',
    story:'Как я это сделала', contents:'В этом материале', previous:'Предыдущий', next:'Следующий', close:'Закрыть',
    full:'Читать на Хабре', watch:'Смотреть на YouTube', video:'Видео', hall:'Зал славы', experience:'Опыт', education:'Образование',
    sayHi:'На связи', message:'Напиши мне, чтобы обсудить вакансию во фронтенде или интересный проект.',
    copy:'Копировать', copied:'Скопировано', copyError:'Выдели адрес, чтобы скопировать его.', resume:'Скачать резюме',
    aboutIntro:'Делаю интерфейсы на React, развиваю инструменты для команды и люблю задачи, в которых нужно подумать, как код будет жить дальше. Вне работы занимаюсь скалолазанием, танцую и рисую.',
    subtitle:'Фронтенд-разработчик', present:'сейчас', welcome:'Привет!',
    welcomeBody:'Посмотри, что здесь есть, или попробуй инструменты рисования в шапке.',
    start:'Смотреть',
    material:'Инструмент', can:'Курсор', flow:'Поведение нити', colour:'Цвет', clear:'Очистить экран', notFound:'Эта страница переехала или её больше нет.',
  },
};

const pageSlugs = { home:'', code:'code', create:'create', explore:'explore', about:'about', contact:'contact' };

export const talk = {
  id:'yandex-subbotnik', section:'create', type:'videos', featured:true,
  asset:'yandex-subbotnik', assetSize:[1280,720],
  cardTitle:{ en:'Automating translations', ru:'Автоматизируем переводы' },
  en:['3,500 Keys Later: Automating Translations','Talk at Yandex Subbotnik'],
  ru:['3500 ключей спустя: автоматизируем переводы','Выступление на Субботнике Яндекса'],
  url:'https://www.youtube.com/watch?v=SER4n689vW0',
};

export const works = [
  {
    id:'localization', section:'create', type:'writing', featured:true, asset:'create', assetSize:[1672,941],
    url:'https://habr.com/ru/companies/yandex/articles/1019008/',
    cardTitle:{ en:'3,500 translation keys', ru:'3500 ключей переводов' },
    tags:['i18n','CI/CD','Yandex Go'],
    en:['How we lost and recovered 3,500 translation keys','How we automated the life cycle of translation keys in Yandex Go and made delivery times predictable.'],
    ru:['Как мы потеряли 3500 ключей и вновь нашли их: локализуем приложение без ручного труда','Как мы автоматизировали жизненный цикл ключей переводов в Яндекс Go и сделали сроки их доставки предсказуемыми.'],
  },
  {
    id:'fsd', section:'create', type:'writing', featured:true, asset:'fsd', assetSize:[700,390],
    url:'https://habr.com/ru/articles/795823/',
    cardTitle:{ en:'Hi, I’m FSD!', ru:'Привет, я FSD!' },
    tags:['Feature-Sliced Design','React','TypeScript'],
    en:['Hi, I’m FSD. How can I help?','What made us try Feature-Sliced Design and how we changed the way we organized the frontend.'],
    ru:['Привет, я FSD, чем могу помочь?','Почему мы попробовали Feature-Sliced Design и как поменяли структуру фронтенд-проекта.'],
  },
  talk,
  {
    id:'first-site', section:'explore', type:'writing', asset:'first-site', assetSize:[1200,376],
    tags:['HTML','CSS','Swag'],
    en:['My first website','I made it in eighth grade, in a computer class where I was meant to practice using Word.','my-first-website'],
    ru:['Мой первый сайт','Я сделала его в восьмом классе на уроке информатики, пока нужно было практиковаться в Word.','pervyy-sayt'],
    story: {
      en:[
        ['Every letter could be a different colour','In eighth grade, I sat in computer class and made my first website instead of doing the Word exercise. I remember being amazed that I could give every letter its own colour. I wanted to try everything CSS could do.'],
        ['A little more Swag','The old screenshot made its way into this portfolio. The jagged banner, bright outlines and off-kilter cards in Swag come from the way I put that first page together.'],
      ],
      ru:[
        ['Каждой букве свой цвет','В восьмом классе я сидела на уроке информатики и вместо практики в Word делала свой первый сайт. Помню, как удивлялась, что каждую букву можно покрасить в свой цвет. Хотелось испробовать все возможности CSS.'],
        ['Чуть больше свэга','Старый скриншот вернулся в это портфолио. Рваный баннер, яркие обводки и кривые карточки в теме Swag выросли из того, как я собирала ту первую страницу.'],
      ],
    },
  },
  {
    id:'japan-2026', section:'explore', type:'writing', asset:'japan-2026', assetSize:[800,600], compactCover:true,
    url:'https://vas3k.club/post/31649/',
    source:{ en:'Vas3k Club', ru:'Вастрик.Клуб' },
    en:['Japan 2026: Costs, places, and lessons learned','Expenses, places, and impressions from a 17-day trip to Japan with friends.'],
    ru:['Япония 2026: деньги, места, сборник опыта','Расходы, места и впечатления из 17-дневной поездки в Японию с друзьями.'],
  },
];

export const experience = [
  {
    start:'2024-08',
    company:{ en:'Yandex Go', ru:'Яндекс Go' },
    role:{ en:'Frontend developer at Yandex', ru:'Разработчик интерфейсов в Яндексе' },
    bullets:{
      en:[
        'Automated localization. The team reduced the number of keys without translation tickets from 3,376 to 171.',
        'Build product features, instrument analytics, and write automated tests. Contribute to the UI kit and CI, review code, and conduct JavaScript and algorithms interviews.',
        'During an internship on a landing-page builder, designed a version-merge algorithm and built API endpoints with Express.js.',
      ],
      ru:[
        'Автоматизировала локализацию. Команда сократила число ключей без задач на перевод с 3376 до 171.',
        'Разрабатываю продуктовые фичи, добавляю метрики и пишу автотесты. Дорабатываю UI-кит и CI, провожу код-ревью и собеседования по JavaScript и алгоритмам.',
        'На стажировке в конструкторе лендингов спроектировала алгоритм слияния версий страниц и разработала API на Express.js.',
      ],
    },
    stack:['React','TypeScript','React Query','Storybook','Testing Library','Jest','ClickHouse'],
    reference: works[0].url,
  },
  {
    start:'2021-10', end:'2024-08',
    company:{ en:'VR Supersonic', ru:'VR Supersonic' },
    role:{ en:'Frontend developer', ru:'Фронтенд-разработчик' },
    bullets:{
      en:[
        'Introduced Feature-Sliced Design and migrated roughly 60% of the code. Set up unit testing and covered the admin panel.',
        'Introduced localization, cutting release preparation time for international customers by a factor of 2.5. Designed and built dashboards for training analytics.',
      ],
      ru:[
        'Внедрила Feature-Sliced Design и перенесла около 60% кода. Настроила модульное тестирование и покрыла тестами панель администратора.',
        'Внедрила локализацию, сократив время подготовки релиза для зарубежных клиентов в 2,5 раза. Спроектировала и разработала дашборды по результатам обучения.',
      ],
    },
    stack:['React','TypeScript','React Query','FSD','i18n','Jest','Storybook','Loki'],
  },
  {
    start:'2023-06', end:'2023-08',
    company:{ en:'Ochen Interesno', ru:'Очень Интересно' },
    role:{ en:'Frontend intern', ru:'Стажер во фронтенде' },
    bullets:{
      en:['Built a React and TypeScript landing page and worked on a multipage Angular site with a team of five frontend developers.'],
      ru:['Разработала лендинг на React и TypeScript, участвовала в разработке многостраничного сайта на Angular в команде из пяти фронтендеров.'],
    },
    stack:['React','TypeScript','Angular'],
  },
];

export const education = {
  name:{ en:'Ural Federal University', ru:'Уральский федеральный университет' },
  degree:{ en:'BSc in Software Engineering, 2026', ru:'Бакалавриат, программная инженерия, 2026' },
  details:{
    en:'Frontend developer and designer for the PIN-CODE team. We took first place in the teaching-quality analysis challenge at the Central Federal District Digital Breakthrough hackathon in 2024.',
    ru:'Фронтенд-разработчик и дизайнер в команде ПИН-КОД. В 2024 году мы заняли первое место в кейсе «Анализ качества преподавания» на окружном хакатоне ЦФО «Цифровой прорыв».',
  },
};

export const social = [
  ['LinkedIn','https://www.linkedin.com/in/irkatyman/','linkedin'],
  ['Telegram','https://t.me/irkatyman','telegram'],
  ['GitHub','https://github.com/IrkaTyman','github'],
];

export const locales = Object.keys(copy);
export const pageKeys = Object.keys(pageSlugs);
export const assetPath = name => `/assets/${name}.webp`;
export const pagePath = (locale,page) => `/${locale}${pageSlugs[page] ? `/${pageSlugs[page]}` : ''}`;
export const workPath = (locale,work) => `${pagePath(locale,'home')}/${work.type === 'projects' ? 'projects' : 'writing'}/${work[locale][2]}`;
const internalWorks = works.filter(work => !work.url);
export const routes = locales.flatMap(locale => [
  ...pageKeys.map(page => pagePath(locale,page)),
  ...internalWorks.map(work => workPath(locale,work)),
]);

export function resolveRoute(pathname) {
  const cleanPath = pathname.replace(/\/+$/, '') || '/ru';
  const locale = cleanPath.split('/')[1] === 'en' ? 'en' : 'ru';
  const work = internalWorks.find(item => workPath(locale,item) === cleanPath);
  const page = pageKeys.find(key => pagePath(locale,key) === cleanPath);
  return { locale, work, page: work ? 'work' : page || 'missing' };
}
