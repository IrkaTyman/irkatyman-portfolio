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

Абстрактные обложки `code.webp` и `create.webp` созданы встроенным инструментом ImageGen для прототипа. `first-site.webp` — фрагмент скриншота первого сайта Ирины. `about-portrait.webp` — фото для страницы «Обо мне» с кадрированием в CSS.

<details>
<summary>Промпты ImageGen</summary>

**Signal Desk**

> Square editorial cover image for an indie frontend portfolio project called Signal Desk. A cobalt blue translucent acrylic rectangular cube, a precision-machined brushed chrome ring and black data panel with very sparse tiny abstract unreadable blue lines. Deep electric Klein blue studio cyclorama, close-up highly tactile photoreal product shot, harsh side lighting, dramatic shadow, optical reflections, restrained brutalist composition. Hero object centered and mostly fills frame. Dark and electric cobalt, no purple. No real text, no marks, no interface containers, no borders.

**Loop Studies**

> Square editorial cover image for independent motion-design case study. One clear acid-green/yellow translucent folded ribbon sculpture resembling a fluid knotted torus hovering over a chartreuse studio plinth. Midcentury industrial design meets modern cinema 4D physical render, macro photograph, hard directional light and pronounced black shadows, minimal sculptural still life, lime monochrome, dark green at edges. Centered medium close-up. No writing, no border, no logo.

</details>
