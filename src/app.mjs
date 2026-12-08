import {
  assetPath, copy, education, experience, pageKeys, pagePath, photos, profile, resolveRoute, sections, social, talk, works, workPath,
} from './content.mjs';
import { createSurface, tools, cans, flows, palettes } from './surface.mjs';
import { animateCharacters } from './characters.mjs';

const icons = {
  star:'<path d="M12 2v20M2 12h20M5 5l14 14m0-14L5 19"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  diagonal:'<path d="M6 18 18 6M8 6h10v10"/>',
  down:'<path d="M12 4v15m-6-6 6 6 6-6"/>',
  left:'<path d="M19 12H5m6-6-6 6 6 6"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  moon:'<path d="M20 15.1a8.4 8.4 0 0 1-11.1-11.2A8.4 8.4 0 1 0 20 15.1Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3m-3-7-2 2M7 17l-2 2M5 5l2 2m10 10 2 2"/>',
  sparkles:'<path d="M10 3c0 5-2 7-7 7 5 0 7 2 7 7 0-5 2-7 7-7-5 0-7-2-7-7Zm8 11v7m-3.5-3.5h7M19 3v4m-2-2h4"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  spray:'<path d="M8 8h6v3l2 2v7H6v-7l2-2V8Zm1-3h4v3H9zM17 5h.02M19 3h.02M20 7h.02"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  grid:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
  globe:'<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4a12 12 0 0 1 0 16 12 12 0 0 1 0-16Z"/>',
  github:'<path d="M9 19c-4.3 1.2-4.3-2.1-6-2.5m12 4v-3.1a2.7 2.7 0 0 0-.7-2c2.4-.3 4.9-1.2 4.9-5.3A4 4 0 0 0 18.1 7a3.7 3.7 0 0 0-.1-3s-.9-.3-3.1 1.2a10.7 10.7 0 0 0-5.8 0C6.9 3.7 6 4 6 4a3.7 3.7 0 0 0-.1 3A4 4 0 0 0 4.8 10c0 4.1 2.5 5 4.9 5.3a2.7 2.7 0 0 0-.7 2v3.2"/>',
  linkedin:'<path d="M5 9v10m0-14h.02M10 19V9m0 4a4 4 0 0 1 8 0v6"/>',
  telegram:'<path d="m3 11 17-7-3 16-5-5-4 3 1-5 8-6-10 5-4-1Z"/>',
  image:'<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="m5 17 4-4 3 3 4-5 4 4"/>',
};

const icon = (name, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const themes = { dark:'moon', light:'sun', swag:'sparkles' };
const root = document.documentElement;
const app = document.querySelector('#app');
const surface = createSurface(document.querySelector('#surface'));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compactNav = matchMedia('(max-width: 820px)');
let current, locale, t, galleryIndex, headerPanel;
let theme = root.dataset.theme || 'dark';
let characterCleanup = () => {};
let welcomeSeen = false;
let welcomeHandled = false;
let copyTimer;
try { welcomeSeen = Boolean(localStorage.getItem('kir-welcome-seen')); } catch {}

const labelFor = key => sections[key]?.[locale] || t[key];
const pageLink = key => pagePath(locale, key);
const workLink = work => work.url || workPath(locale,work);
const outbound = 'target="_blank" rel="noopener noreferrer"';
const external = (url, label, content = label) => `<a href="${url}" ${outbound} aria-label="${label}">${content}</a>`;
const action = (url, label, arrow = 'arrow') => `<a class="action" href="${url}">${label}${icon(arrow,16)}</a>`;
const slug = index => `chapter-${index + 1}`;
const formatDate = date => new Intl.DateTimeFormat(locale, { month:'long', year:'numeric', timeZone:'UTC' }).format(new Date(date + '-01'));
const workType = work => work.type === 'videos' ? t.video : work.url ? t.article : work.type === 'projects' ? t.project : t.note;
const worksIn = key => works.filter(work => work.section === key);
const { email } = profile;
const tags = values => `<p class="tags">${values.map(value => `<span>${value}</span>`).join('')}</p>`;

function resumeLink(className = 'action') {
  const {resume} = profile[locale];
  return resume ? `<a class="${className}" href="${resume}" download>${t.resume}${icon('down',16)}</a>` : '';
}

function header() {
  const alternate = locale === 'en' ? 'ru' : 'en';
  const translation = current.work ? workPath(alternate, current.work) : pagePath(alternate, current.page === 'missing' ? 'home' : current.page);
  const links = pageKeys.map(page => `<a ${current.page === page ? 'aria-current="page"' : ''} href="${pageLink(page)}">${labelFor(page)}</a>`).join('');
  return `<header class="site-header">
    <div class="shell header-inner">
      <a class="brand" href="${pageLink('home')}" aria-label="${profile[locale].name} · ${t.home}">
        <span class="brand-mark">${icon('star',18)}</span><strong>IRKA<span>.</span></strong><span class="brand-studio">TUMANOVA</span>
      </a>
      <nav class="site-nav" aria-label="${t.mainNav}">${links}</nav>
      <div class="header-actions">
        <button class="menu-toggle" type="button" data-panel-toggle="menu" aria-label="${t.menu}" aria-expanded="false" aria-controls="menu-panel">${icon('menu',18)}</button>
        <nav class="header-popover mobile-nav" id="menu-panel" aria-label="${t.mainNav}" hidden>${links}</nav>
        <div class="header-social">${social.slice(0,2).map(([label,url,symbol]) => external(url,label,icon(symbol,17))).join('')}</div>
        <a class="language" href="${translation}" lang="${alternate}" hreflang="${alternate}" aria-label="${copy[alternate].language}">${icon('globe',16)}${alternate.toUpperCase()}</a>
        <button class="theme-toggle" type="button" data-panel-toggle="theme" aria-label="${t.theme} — ${t[theme]}" title="${t.theme} — ${t[theme]}" aria-expanded="false" aria-controls="theme-panel">${themeButtonText()}</button>
        <div class="header-popover theme-panel" id="theme-panel" role="group" aria-labelledby="theme-title" hidden>
          <h2 class="meta" id="theme-title">${t.theme}</h2>
          ${Object.entries(themes).map(([key,symbol]) => `<button type="button" class="theme-option" data-theme-choice="${key}" aria-pressed="${theme === key}">${icon(symbol,17)}<span>${t[key]}</span>${icon('check',15)}</button>`).join('')}
        </div>
        <button class="settings-toggle" type="button" data-panel-toggle="settings" aria-label="${t.settings}" aria-expanded="false" aria-controls="settings-panel">${icon('spray',19)}</button>
        <aside class="header-popover settings" id="settings-panel" aria-label="${t.settings}" hidden></aside>
      </div>
    </div>
  </header>`;
}

function cover(asset, size, loading = 'lazy', alt = '') {
  const [width,height] = size || [840,840];
  return `<img src="${assetPath(asset)}" alt="${alt}" width="${width}" height="${height}" ${loading === 'eager' ? 'fetchpriority="high"' : 'loading="lazy"'} data-ledge>`;
}

function card(key) {
  const section = sections[key];
  const work = worksIn(key)[0];
  const title = work?.cardTitle?.[locale] || work?.[locale][0] || t.projects;
  const href = work ? workLink(work) : pageLink(key);
  return `<a class="postcard postcard-${key}" href="${href}" ${work?.url ? outbound : ''} aria-label="${section.number} ${section[locale]} · ${title}">
    <span class="postcard-top"><span><span class="postcard-index">${section.number} / </span>${section[locale]}</span>${icon('diagonal',19)}</span>
    ${cover(work?.asset || 'code',work?.assetSize,'eager')}
    <span class="postcard-title">${title}</span>
  </a>`;
}

function workTile(work) {
  const [title, description] = work[locale];
  const href = workLink(work);
  const isVideo = work.type === 'videos';
  const source = isVideo ? 'YouTube' : work.url ? 'Habr' : '';
  const cta = isVideo ? t.watch : work.url ? t.full : work.type === 'projects' ? t.making : t.read;
  return `<article class="work-tile ${work.asset ? 'with-art' : ''} ${work.id === 'first-site' ? 'with-banner' : ''} ${work.id === 'localization' ? 'with-translation-cover' : ''}">
    ${work.asset ? `<a class="tile-art" href="${href}" ${work.url ? outbound : ''} tabindex="-1" aria-hidden="true">${cover(work.asset,work.assetSize)}</a>` : ''}
    <div class="tile-body"><p class="meta">${workType(work)}${source ? ` · ${source}` : ''}</p>
    <h3><a href="${href}" ${work.url ? outbound : ''}>${title}</a></h3>${isVideo ? '' : `<p>${description}</p>`}
    ${work.tags ? tags(work.tags) : ''}
    <a class="action" href="${href}" ${work.url ? outbound : ''}>${cta}${icon(work.url ? 'diagonal' : 'arrow',16)}</a></div>
  </article>`;
}

function sectionHeader(key) {
  const section = sections[key];
  return `<div class="section-heading">
    <span class="meta section-index">${section.number} / ${section[locale]}</span>
    <h2 class="display" data-letter-surface>${section[locale]}</h2>
    <p>${section.intro[locale]}</p>
    <div class="character-box"><canvas class="character" data-character="${key}" width="72" height="54" aria-hidden="true"></canvas></div>
  </div>`;
}

function home() {
  const person = profile[locale];
  return `<section class="hero shell">
    <div class="hero-copy">
      <p class="meta hero-eyebrow">${icon('star',15)}<span class="hero-role">${person.role}</span><span class="hero-role-swag" lang="en">${profile.swagRole}</span></p>
      <h1 class="display hero-title" data-letter-surface><span class="hero-line">${person.title[0]}</span> <span class="hero-line accent">${person.title[1]}</span></h1>
      <div class="hero-intro"><p>${person.intro}</p>
        <div class="hero-links">
          <a class="hero-link" href="${pageLink('about')}#experience">${t.experience}${icon('arrow',15)}</a>
          ${resumeLink('hero-link')}
        </div>
      </div>
    </div>
    <div class="hero-art">
      <div class="art-grid" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <span class="art-caption meta">${icon('grid',13)}${t.featured}</span>
      ${Object.keys(sections).map(card).join('')}
      <span class="art-bottom" aria-hidden="true">${icon('star',27)}</span>
    </div>
    <nav class="hero-nav" aria-label="${t.work}">${Object.entries(sections).map(([key,section]) =>
      `<a href="#${key}" data-section="${key}"><span>${section.number}</span>${section[locale]}${icon('down',16)}</a>`).join('')}</nav>
  </section>
  <div class="shell">
    <h2 class="work-label meta"><span></span>${t.work}</h2>
    ${Object.keys(sections).map(key => {
      const items = worksIn(key);
      return `<section id="${key}" class="home-section${items.length ? '' : ' empty-section'}" data-section="${key}">
        ${sectionHeader(key)}
        ${items.length ? `<div class="section-items">${items.map(workTile).join('')}
          ${action(pageLink(key), `${t.all} (${items.length})`)}</div>` : ''}
      </section>`;
    }).join('')}
    ${contactBlock({ heading:true,aboutLink:true })}
  </div>`;
}

function gallery() {
  return `<div class="gallery-grid">${photos.map((photo,index) => `<button type="button" class="photo-thumb" data-photo="${index}" aria-label="${photo[locale]}">
    ${cover(photo.asset,[photo.width,photo.height])}
    <span>${photo[locale]}</span></button>`).join('')}</div>`;
}

function sectionPage(key) {
  const section = sections[key];
  const items = worksIn(key);
  const count = group => group === 'photos' ? photos.length : items.filter(work => work.type === group).length;
  const groups = (key === 'explore' ? ['writing','photos'] : ['projects','writing','videos']).filter(count);
  return `<div class="shell inner-page" data-section="${key}">
    ${action(`${pageLink('home')}#${key}`,t.backHome,'left')}
    <div class="page-heading"><p class="meta section-index">${section.number} / ${section[locale]}</p>
    <h1 class="display" data-letter-surface>${section[locale]}</h1><p>${section.intro[locale]}</p></div>
    ${groups.length ? `<nav class="anchor-nav" aria-label="${section[locale]}">${groups.map(group => action('#' + group,`${t[group]} (${count(group)})`,'down')).join('')}</nav>` : ''}
    ${groups.map(group => `<section class="index-group" id="${group}"><h2 class="index-heading" data-letter-surface>${t[group]}</h2>
    ${group === 'photos' ? gallery() : `<div class="index-items">${items.filter(work => work.type === group).map(workTile).join('')}</div>`}</section>`).join('')}
  </div>`;
}

function workPage(work) {
  const [title, description] = work[locale];
  const section = sections[work.section];
  const neighbors = worksIn(work.section).filter(item => !item.url);
  const index = neighbors.indexOf(work);
  const previous = neighbors[index - 1];
  const next = neighbors[index + 1];
  return `<article class="shell inner-page work-page" data-section="${work.section}">
    ${action(pageLink(work.section),section[locale],'left')}
    <div class="page-heading"><p class="meta section-index">${workType(work)}</p>
    <h1 class="display" data-letter-surface>${title}</h1><p>${description}</p>
    ${tags(work.tags)}${work.type === 'projects' ? action('#story',t.story,'down') : ''}</div>
    ${work.asset ? `<figure class="work-cover">${cover(work.asset,work.assetSize,'eager',title)}</figure>` : ''}
    <div class="story" id="story">
      <nav class="story-nav" aria-label="${t.contents}"><p class="meta">${t.contents}</p>
      ${work.story[locale].map(([heading],i) => `<a href="#${slug(i)}">${heading}</a>`).join('')}</nav>
      <div class="story-text">${work.story[locale].map(([heading,paragraph],i) => `<section id="${slug(i)}"><h2 data-letter-surface>${heading}</h2><p>${paragraph}</p></section>`).join('')}</div>
    </div>
    ${previous || next ? `<nav class="neighbors" aria-label="${t.contents}">
      ${previous ? `<a href="${workLink(previous)}"><span>${icon('left',16)}${t.previous}</span>${previous[locale][0]}</a>` : ''}
      ${next ? `<a href="${workLink(next)}"><span>${t.next}${icon('arrow',16)}</span>${next[locale][0]}</a>` : ''}
    </nav>` : ''}
  </article>`;
}

function contactBlock({ heading = false, aboutLink = false } = {}) {
  return `<section class="contact-block">
    ${heading ? `<h2 class="display" data-letter-surface>${t.sayHi}<span>.</span></h2>` : ''}
    <p>${t.message}</p>
    <div class="email-row"><a href="mailto:${email}">${email}</a><button type="button" data-copy>${t.copy}</button></div>
    <p class="copy-status" role="status"></p>
    <div class="resource-links contact-links">
      ${resumeLink()}
      ${social.map(([label,url,symbol]) => external(url,label,`${icon(symbol,17)}${label}`)).join('')}
      ${aboutLink ? action(pageLink('about'),t.about) : ''}
    </div>
  </section>`;
}

function experienceList() {
  return `<ol class="timeline">${experience.map(job => `<li class="timeline-entry">
    <p class="meta timeline-date"><time datetime="${job.start}">${formatDate(job.start)}</time> — ${job.end ? `<time datetime="${job.end}">${formatDate(job.end)}</time>` : t.present}</p>
    <div><h3>${job.company[locale]}</h3><p class="timeline-role">${job.role[locale]}</p>
    <ul class="timeline-points">${job.bullets[locale].map(bullet => `<li>${bullet}</li>`).join('')}</ul>
    ${tags(job.stack)}
    ${job.reference ? `<div class="resource-links">${external(job.reference,t.full,`${t.full}${icon('diagonal',16)}`)}</div>` : ''}
    </div>
  </li>`).join('')}</ol>`;
}

function infoPage(key) {
  const about = key === 'about';
  const heading = `<div class="page-heading"><h1 class="display" data-letter-surface>${t[key]}</h1>${about ? `<p>${t.aboutIntro}</p>` : ''}</div>`;
  return `<div class="shell inner-page info-page">
    ${about ? `<div class="about-lead">${heading}
      <figure class="about-portrait">${cover('about-portrait',[1280,853],'eager',profile[locale].name)}</figure>
    </div>` : heading}
    ${about ? `<section id="experience" class="about-group"><h2 data-letter-surface>${t.experience}</h2>${experienceList()}</section>
    <section class="about-group"><h2 data-letter-surface>${t.education}</h2>
      <div class="education"><h3>${education.name[locale]}</h3><p>${education.degree[locale]}</p><p>${education.details[locale]}</p></div>
    </section>
    <section id="hall" class="about-group"><h2 data-letter-surface>${t.hall}</h2><div class="index-items">
      ${external(talk.url,talk[locale][0],`<strong>${talk[locale][0]}${icon('diagonal',17)}</strong><span>${talk[locale][1]}</span>`)}
    </div></section>` : ''}
    ${contactBlock({ heading:about })}
    ${about ? '' : action(pageLink('about'),t.about)}
  </div>`;
}

function dialogs() {
  return `<dialog class="welcome-dialog dialog" id="welcome" aria-labelledby="welcome-title">
    <button class="dialog-close" type="button" data-close aria-label="${t.close}">${icon('close')}</button>
    <span class="brand-mark">${icon('star',20)}</span><h2 id="welcome-title">${t.welcome}</h2><p>${t.welcomeBody}</p>
    <button type="button" class="primary-button" data-welcome-action autofocus>${t.start}${icon('arrow',17)}</button>
  </dialog>
  <dialog class="gallery-dialog dialog" id="gallery" aria-label="${t.photos}">
    <button class="dialog-close" type="button" data-close aria-label="${t.close}" autofocus>${icon('close')}</button>
    <figure><img id="gallery-image" alt=""><figcaption class="gallery-caption"><div id="gallery-description" aria-live="polite"></div>
    ${photos.length > 1 ? `<div class="gallery-controls"><button type="button" data-gallery-step="-1" aria-label="${t.photoPrev}">${icon('left')}</button>
    <button type="button" data-gallery-step="1" aria-label="${t.photoNext}">${icon('arrow')}</button></div>` : ''}</figcaption></figure>
  </dialog>`;
}

function showPhoto(index) {
  if (!photos.length) return;
  const dialog = document.querySelector('#gallery');
  galleryIndex = (index + photos.length) % photos.length;
  const photo = photos[galleryIndex];
  const title = photo[locale];
  const image = document.querySelector('#gallery-image');
  image.src = assetPath(photo.asset);
  image.alt = title;
  document.querySelector('#gallery-description').innerHTML = `<strong>${title}</strong><span class="meta">${photo.context[locale]}${photos.length > 1 ? ` · ${galleryIndex + 1} / ${photos.length}` : ''}</span>`;
  if (!dialog.open) dialog.showModal();
}

function renderSettings() {
  const settings = surface.settings;
  const dialog = document.querySelector('#settings-panel');
  const options = (field, title, source) => `<fieldset class="settings-options"><legend class="meta">${title}</legend><div class="option-grid">
    ${Object.entries(source).map(([key,item]) => `<button type="button" data-option="${field}" data-value="${key}" aria-pressed="${settings[field] === key}">${typeof item === 'string' ? item : item[locale]}</button>`).join('')}</div></fieldset>`;
  dialog.innerHTML = `<h2>${t.settings}</h2>${options('tool',t.material,tools)}
    ${['string','spray'].includes(settings.tool) ? options('can',t.can,cans) : ''}
    ${settings.tool === 'string' ? options('flow',t.flow,flows) : ''}
    ${settings.tool !== 'letters' ? options('palette',t.colour,palettes) : ''}
    <p class="settings-hint">${tools[settings.tool].hint[locale]}</p><button class="clear-button" type="button" data-clear>${t.clear}</button>`;
}

function themeButtonText() {
  return `${icon(themes[theme],17)}<span>${t.theme}</span>`;
}

function syncThemeColor() {
  const background = getComputedStyle(root).getPropertyValue('--bg').trim();
  document.querySelector('meta[name="theme-color"]').content = background;
}

function setTheme(next) {
  if (next === theme) return;
  theme = next;
  root.dataset.theme = theme;
  try { localStorage.setItem('kir-theme',theme); } catch {}
  syncThemeColor();
  surface.refreshTheme();
  const toggle = document.querySelector('[data-panel-toggle="theme"]');
  toggle.innerHTML = themeButtonText();
  toggle.title = `${t.theme} — ${t[theme]}`;
  toggle.setAttribute('aria-label',toggle.title);
  for (const option of document.querySelectorAll('[data-theme-choice]')) {
    option.setAttribute('aria-pressed',String(option.dataset.themeChoice === theme));
  }
}

function setHeaderPanel(next, restore = false) {
  if (headerPanel) {
    const previousToggle = document.querySelector(`[data-panel-toggle="${headerPanel}"]`);
    previousToggle.setAttribute('aria-expanded','false');
    document.getElementById(`${headerPanel}-panel`).hidden = true;
    if (restore) previousToggle.focus();
  }
  headerPanel = next;
  if (!next) return;
  const panel = document.getElementById(`${next}-panel`);
  document.querySelector(`[data-panel-toggle="${next}"]`).setAttribute('aria-expanded','true');
  if (next === 'settings') renderSettings();
  panel.hidden = false;
  if (next === 'menu') panel.querySelector('a').focus({ preventScroll:true });
  if (next === 'theme') panel.querySelector('[aria-pressed="true"]').focus({ preventScroll:true });
}

function markWelcomeSeen() {
  welcomeSeen = true;
  try { localStorage.setItem('kir-welcome-seen','1'); } catch {}
}

function render() {
  clearTimeout(copyTimer);
  characterCleanup();
  current = resolveRoute(location.pathname);
  locale = current.locale;
  t = copy[locale];
  headerPanel = null;
  root.lang = locale;
  const title = current.work?.[locale][0] || labelFor(current.page);
  const name = profile[locale].name;
  document.title = current.page === 'home' ? `${name} — ${t.subtitle}` : `${title || '404'} — ${name}`;
  document.querySelector('meta[name="description"]').content = profile[locale].intro;
  const content = current.page === 'work' ? workPage(current.work)
    : current.page === 'home' ? home()
    : sections[current.page] ? sectionPage(current.page)
    : ['about','contact'].includes(current.page) ? infoPage(current.page)
    : `<div class="shell inner-page"><h1 class="display">404</h1><p>${t.notFound}</p>${action(pageLink('home'),t.home,'left')}</div>`;
  app.innerHTML = `${header()}<main id="main" tabindex="-1">${content}</main><footer class="shell footer"><a href="${pageLink('home')}">${name}</a><span>${t.subtitle}</span></footer>${dialogs()}`;
  surface.connect();
  characterCleanup = animateCharacters();
  const welcome = document.querySelector('#welcome');
  welcome.addEventListener('cancel', markWelcomeSeen);
  welcome.addEventListener('close', () => {
    if (!welcomeSeen) markWelcomeSeen();
    if (!reduced.matches && current.page === 'home') surface.demo();
  });
  if (!welcomeSeen && !welcomeHandled) {
    welcomeHandled = true;
    welcome.showModal();
  }
}

function scrollToRoute(hash, { smooth = false, savedTop } = {}) {
  const main = document.querySelector('#main');
  if (savedTop !== undefined) {
    window.scrollTo({ top:savedTop, behavior:'instant' });
    main.focus({ preventScroll:true });
    return;
  }
  let id = hash.slice(1);
  try { id = decodeURIComponent(id); } catch {}
  const target = id && document.getElementById(id);
  if (target) {
    target.scrollIntoView({ behavior:smooth && !reduced.matches ? 'smooth' : 'instant' });
    if (!target.matches('a,button,input,[tabindex]')) target.tabIndex = -1;
    target.focus({ preventScroll:true });
  } else {
    window.scrollTo({ top:0, behavior:'instant' });
    main.focus({ preventScroll:true });
  }
}

// Keep scroll positions per history entry without writing to history on every scroll.
const scrollPositions = new Map();
let entryNumber = 0;
const newScrollKey = () => `${performance.timeOrigin}:${entryNumber++}`;
let scrollKey = history.state?.scrollKey ?? newScrollKey();
history.scrollRestoration = 'manual';
const initialUrl = location.pathname === '/' ? pagePath('ru','home') + location.search + location.hash : location.href;
history.replaceState({ ...history.state, scrollKey },'',initialUrl);

function navigate(href) {
  const url = new URL(href,location.href);
  const changed = url.pathname !== location.pathname;
  if (url.href !== location.href) {
    scrollPositions.set(scrollKey,window.scrollY);
    scrollKey = newScrollKey();
    history.pushState({scrollKey},'',url);
  }
  if (changed) render();
  scrollToRoute(url.hash,{ smooth:!changed });
}

window.addEventListener('popstate', event => {
  scrollPositions.set(scrollKey,window.scrollY);
  scrollKey = event.state?.scrollKey ?? newScrollKey();
  if (event.state?.scrollKey === undefined) history.replaceState({ ...event.state, scrollKey },'');
  const next = resolveRoute(location.pathname);
  if (next.locale !== locale || next.work !== current.work || next.page !== current.page) render();
  scrollToRoute(location.hash,{ savedTop:scrollPositions.get(scrollKey) });
});

app.addEventListener('click', async event => {
  const target = event.target;
  const anchor = target.closest('a[href]');
  if (anchor && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey && !anchor.target && !anchor.hasAttribute('download')) {
    const url = new URL(anchor.href);
    if (url.origin === location.origin && /^\/(en|ru)(\/|$)/.test(url.pathname)) {
      event.preventDefault();
      if (anchor.closest('#menu-panel')) setHeaderPanel(null);
      navigate(url);
    }
  }
  const toggle = target.closest('[data-panel-toggle]');
  if (toggle) setHeaderPanel(headerPanel === toggle.dataset.panelToggle ? null : toggle.dataset.panelToggle);
  const themeChoice = target.closest('[data-theme-choice]');
  if (themeChoice) setTheme(themeChoice.dataset.themeChoice);
  const option = target.closest('[data-option]');
  if (option) {
    const { option:field, value } = option.dataset;
    surface.setOption(field,value);
    renderSettings();
    document.querySelector(`[data-option="${field}"][data-value="${value}"]`)?.focus({ preventScroll:true });
  }
  if (target.closest('[data-clear]')) surface.clear();
  if (target.closest('[data-close],[data-welcome-action]')) {
    const dialog = target.closest('dialog');
    if (dialog.id === 'welcome') markWelcomeSeen();
    dialog.close();
  }
  if (target.matches('dialog') && target.id !== 'welcome') target.close();
  const thumbnail = target.closest('[data-photo]');
  if (thumbnail) {
    thumbnail.focus({ preventScroll:true });
    showPhoto(Number(thumbnail.dataset.photo));
  }
  const step = target.closest('[data-gallery-step]');
  if (step) showPhoto(galleryIndex + Number(step.dataset.galleryStep));
  const copyButton = target.closest('[data-copy]');
  if (copyButton) {
    const status = copyButton.closest('.contact-block').querySelector('.copy-status');
    try {
      await navigator.clipboard.writeText(email);
      status.textContent = t.copied;
      copyButton.textContent = t.copied;
    } catch { status.textContent = t.copyError; }
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyButton.textContent = t.copy;
      status.textContent = '';
    }, 2500);
  }
});

document.addEventListener('click', event => {
  if (!headerPanel) return;
  const selector = `#${headerPanel}-panel,[data-panel-toggle="${headerPanel}"]`;
  const inside = event.composedPath().some(node => node instanceof Element && node.matches(selector));
  if (!inside) setHeaderPanel(null);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && headerPanel) setHeaderPanel(null,true);
  if (document.querySelector('#gallery').open && ['ArrowLeft','ArrowRight'].includes(event.key)) {
    event.preventDefault();
    showPhoto(galleryIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

document.addEventListener('focusin', event => {
  if (headerPanel === 'menu' && !event.target.closest('#menu-panel,[data-panel-toggle="menu"]')) setHeaderPanel(null);
});

compactNav.addEventListener('change', event => {
  if (!event.matches && headerPanel === 'menu') setHeaderPanel(null);
});

syncThemeColor();
render();
if (location.hash) requestAnimationFrame(() => scrollToRoute(location.hash));
