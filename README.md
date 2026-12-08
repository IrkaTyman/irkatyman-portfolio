# Портфолио Ирины Тумановой

Сайт на русском и английском. Локальные адреса — [RU](http://127.0.0.1:4173/ru) и [EN](http://127.0.0.1:4173/en).

В этом каталоге выполните `npm run dev`. Установка зависимостей не требуется. `npm run build` собирает статические файлы в `dist`. `npm run preview` запускает эту сборку локально.

Тексты, опыт, публикации, контакты и ссылки редактируются в `src/content.mjs`.

## Тесты

Для тестов понадобится Node.js 20 или новее.

```sh
npm ci
npx playwright install chromium
npm test
```

Playwright запускает отдельный локальный сервер на порту 4183. Тесты проверяют прокрутку по истории браузера, падение песка и нитей после сужения окна и прокрутки, а также зацеп нити за край фото. При падении теста трассировка сохраняется в `test-results/`.

## Изображения

Обложка `code.webp` создана в ImageGen для прототипа. Для `create.webp` в ImageGen обновлена иллюстрация из [статьи о ключах перевода](https://habr.com/ru/companies/yandex/articles/1019008/). `fsd.webp` — схема из [статьи про FSD](https://habr.com/ru/articles/795823/). `yandex-subbotnik.webp` — обложка [выступления на YouTube](https://www.youtube.com/watch?v=SER4n689vW0). `first-site.webp` — фрагмент скриншота первого сайта Ирины. `about-portrait.webp` — фото для страницы «Обо мне» с кадрированием в CSS.

<details>
<summary>Промпты ImageGen</summary>

**Signal Desk**

> Square editorial cover image for an indie frontend portfolio project called Signal Desk. A cobalt blue translucent acrylic rectangular cube, a precision-machined brushed chrome ring and black data panel with very sparse tiny abstract unreadable blue lines. Deep electric Klein blue studio cyclorama, close-up highly tactile photoreal product shot, harsh side lighting, dramatic shadow, optical reflections, restrained brutalist composition. Hero object centered and mostly fills frame. Dark and electric cobalt, no purple. No real text, no marks, no interface containers, no borders.

</details>
