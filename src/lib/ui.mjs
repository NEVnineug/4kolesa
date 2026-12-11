import fs from 'node:fs';
import path from 'node:path';
import { SITE, SALONS, NAV } from './site.mjs';
import { fmt } from './data.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const BRAND = JSON.parse(fs.readFileSync(path.join(HERE, 'brand-icons.json'), 'utf8'));
const LOGO_PATH = fs.readFileSync(path.join(HERE, '..', 'lib_logo_path.txt'), 'utf8');

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------------- icons ---------------- */
const STROKE = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>',
  battery: '<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 11v2M6 10v4M10 10v4"/>',
  range: '<path d="M12 21s-7-6.1-7-11a7 7 0 1 1 14 0c0 4.9-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  gauge: '<path d="M12 14l4-4"/><path d="M3.3 18a10 10 0 1 1 17.4 0"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  pin: '<path d="M12 21s-7-6.1-7-11a7 7 0 1 1 14 0c0 4.9-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0 5 5L22 14l-8 8-2.3-2.3a4 4 0 0 0-5-5L2 10l8-8Z" transform="scale(.9) translate(1.2 1.2)"/>',
  plug: '<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0V8ZM12 18v4"/>',
  cog: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8M17 6l3 3M14 9l2 2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  play: '<path d="M8 5v14l11-7L8 5Z"/>',
  file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Z"/><path d="M14 3v6h6M9 14h6M9 17h4"/>',
  car: '<path d="M5 17h14M3 17v-4l2-5a2 2 0 0 1 1.9-1.4h10.2A2 2 0 0 1 19 8l2 5v4"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M3 13h18"/>',
  swap: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  seat: '<path d="M7 3h4l1 9h6a2 2 0 0 1 2 2v3H7L5 5a2 2 0 0 1 2-2ZM7 17v4M18 17v4"/>',
  expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
  route: '<circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M9 19h7.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H15"/>',
};
export const icon = (name, cls = '') => `<svg class="i i-${name}${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="{{ROOT}}assets/img/icons.svg#${name}"/></svg>`;
export const logoMark = (cls = 'logo-mark') => `<svg class="${cls}" viewBox="0 0 700 700" aria-hidden="true"><use href="{{ROOT}}assets/img/icons.svg#logo"/></svg>`;

export function iconSprite() {
  const sym = (id, body, vb = '0 0 24 24') => `<symbol id="${id}" viewBox="${vb}">${body}</symbol>`;
  return `<svg xmlns="http://www.w3.org/2000/svg">`
    + Object.entries(STROKE).map(([k, v]) => sym(k, `<g fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${v}</g>`)).join('')
    + Object.entries(BRAND).map(([k, v]) => sym(k, `<path fill="currentColor" d="${v}"/>`)).join('')
    + sym('logo', `<path fill="currentColor" d="${LOGO_PATH}"/>`, '0 0 700 700')
    + `</svg>`;
}

/* ---------------- tablo (7-segment counter) ---------------- */
export const tablo = (value, digits = 3) => {
  const v = String(value).padStart(digits, '!');
  return `<span class="tablo" aria-label="${value}"><span class="tablo__ghost" aria-hidden="true">${'8'.repeat(v.length)}</span><span class="tablo__val" aria-hidden="true" data-count="${value}">${v}</span></span>`;
};

/* ---------------- head ---------------- */
export function head({ title, description, r, canonical, image, jsonld, preload = [] }) {
  if (description && description.length > 165) description = description.slice(0, 160).replace(/[\s,.;:–—-]+[^\s]*$/, '') + '…';
  const img = image || `${SITE.url}/assets/img/og-image.jpg`;
  return `<!DOCTYPE html>
<html lang="uk" data-root="${r}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE.url}/${canonical || ''}">
<meta name="theme-color" content="#1b1c21">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="4Колеса — мережа автосалонів електромобілів">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE.url}/${canonical || ''}">
<meta property="og:image" content="${esc(img)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r}assets/img/favicon.svg" type="image/svg+xml">
<link rel="icon" href="${r}assets/img/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${r}assets/img/apple-touch-icon.png">
<link rel="manifest" href="${r}site.webmanifest">
<link rel="preload" href="${r}assets/fonts/onest-cyrillic-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${r}assets/fonts/unbounded-cyrillic-600-normal.woff2" as="font" type="font/woff2" crossorigin>
${preload.map((p) => `<link rel="preload" as="image" href="${p}" fetchpriority="high">`).join('\n')}
<link rel="preconnect" href="https://4kolesa.org" crossorigin>
<link rel="stylesheet" href="${r}assets/css/main.css?v=${globalThis.BUILD_ID}">
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>` : ''}
</head>`;
}

/* ---------------- header ---------------- */
export function header(r, current = '') {
  const link = (n) => {
    if (n.children) {
      const active = n.children.some((c) => c.href === current);
      return `<li class="nav__item nav__item--has-sub${active ? ' is-active' : ''}">
        <button class="nav__link" type="button" aria-expanded="false" aria-haspopup="true">${n.label}${icon('chevron', 'nav__chev')}</button>
        <div class="nav__sub" role="menu">
          ${n.children.map((c) => `<a role="menuitem" class="nav__sublink" href="${r}${c.href}"><span class="nav__subicon">${icon({ 'sto/': 'wrench', 'zaryadni-stancziyi/': 'plug', 'zapchastyny/': 'cog', 'aksesuary/': 'key' }[c.href])}</span><span><b>${c.label}</b><small>${c.desc}</small></span></a>`).join('')}
        </div></li>`;
    }
    return `<li class="nav__item${n.href === current ? ' is-active' : ''}"><a class="nav__link" href="${r}${n.href}"${n.href === current ? ' aria-current="page"' : ''}>${n.label}</a></li>`;
  };
  return `<a class="skip-link" href="#main">Перейти до вмісту</a>
<header class="site-header" data-header>
  <div class="container site-header__row">
    <a class="brand" href="${r}" aria-label="4Колеса — на головну">
      ${logoMark()}
      <span class="brand__word">4<b>КОЛЕСА</b></span>
    </a>
    <nav class="nav" aria-label="Головне меню">
      <ul class="nav__list">${NAV.map(link).join('')}</ul>
    </nav>
    <div class="site-header__actions">
      <div class="phones" data-dropdown>
        <button class="phones__toggle" type="button" aria-expanded="false" aria-controls="phones-panel">
          ${icon('phone')}<span class="phones__num">${SITE.mainPhones[0].text}</span>${icon('chevron', 'phones__chev')}
        </button>
        <div class="phones__panel" id="phones-panel" hidden>
          ${SITE.mainPhones.map((p) => `<a class="phones__row" href="tel:${p.tel}"><small>${p.label}</small><b>${p.text}</b></a>`).join('')}
          <a class="phones__row" href="${r}kontakty/"><small>Усі салони та СТО</small><b class="u-green">Контакти ${icon('arrow')}</b></a>
          <div class="phones__msg">
            <a href="${SITE.messengers.telegram}" target="_blank" rel="noopener" aria-label="Telegram">${icon('telegram')}</a>
            <a href="${SITE.messengers.viber}" aria-label="Viber">${icon('viber')}</a>
            <a href="${SITE.messengers.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp">${icon('whatsapp')}</a>
          </div>
        </div>
      </div>
      <button class="btn btn--primary btn--sm site-header__cta" type="button" data-lead="pick">Підібрати авто</button>
      <button class="burger" type="button" aria-label="Відкрити меню" aria-expanded="false" aria-controls="mobile-menu" data-burger><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="mobile-menu" id="mobile-menu" hidden>
  <nav class="mobile-menu__nav" aria-label="Мобільне меню">
    ${NAV.map((n) => n.children
      ? `<div class="mobile-menu__group"><span class="mobile-menu__label">${n.label}</span>${n.children.map((c) => `<a href="${r}${c.href}">${c.label}</a>`).join('')}</div>`
      : `<a class="mobile-menu__main" href="${r}${n.href}">${n.label}</a>`).join('')}
  </nav>
  <div class="mobile-menu__contacts">
    ${SITE.mainPhones.map((p) => `<a class="mobile-menu__phone" href="tel:${p.tel}"><small>${p.label}</small>${p.text}</a>`).join('')}
    <div class="msg-row">
      <a class="msg msg--tg" href="${SITE.messengers.telegram}" target="_blank" rel="noopener">${icon('telegram')}Telegram</a>
      <a class="msg msg--vb" href="${SITE.messengers.viber}">${icon('viber')}Viber</a>
      <a class="msg msg--wa" href="${SITE.messengers.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>
    </div>
    <button class="btn btn--primary btn--block" type="button" data-lead="pick">Підібрати авто</button>
  </div>
</div>`;
}

/* ---------------- footer + global overlays ---------------- */
export function footer(r) {
  return `<footer class="site-footer">
  <div class="container">
    <div class="site-footer__top">
      <div class="site-footer__brand">
        <a class="brand brand--lg" href="${r}" aria-label="4Колеса — на головну">${logoMark()}<span class="brand__word">4<b>КОЛЕСА</b></span></a>
        <p>Мережа автосалонів електромобілів та плагін-гібридів. Нові та вживані авто, власні СТО, запчастини, аксесуари й зарядні станції.</p>
        <div class="socials">${SITE.socials.map((s) => `<a href="${s.url}" target="_blank" rel="noopener" aria-label="${s.label}">${icon(s.id)}</a>`).join('')}</div>
      </div>
      <div class="site-footer__col">
        <h3>Автомобілі</h3>
        <a href="${r}novi-avtomobili/">Нові автомобілі</a>
        <a href="${r}avtomobili-s-probigom/">Автомобілі з пробігом</a>
        <a href="${r}premium-auto/">Преміум</a>
        <a href="${r}trade-in/">Trade-In</a>
      </div>
      <div class="site-footer__col">
        <h3>Сервіс і товари</h3>
        <a href="${r}sto/">СТО</a>
        <a href="${r}zaryadni-stancziyi/">Зарядні станції</a>
        <a href="${r}zapchastyny/">Запчастини</a>
        <a href="${r}aksesuary/">Аксесуари</a>
        <a href="${r}blog/">Блог</a>
      </div>
      <div class="site-footer__col site-footer__contacts">
        <h3>Контакти</h3>
        ${SITE.mainPhones.map((p) => `<a class="site-footer__phone" href="tel:${p.tel}"><small>${p.label}</small>${p.text}</a>`).join('')}
        <a href="mailto:${SITE.email}">${SITE.email}</a>
        <a href="${SITE.support.telegram}" target="_blank" rel="noopener">Техпідтримка в Telegram</a>
        <a href="${r}kontakty/" class="u-green">Усі салони · ${SALONS.length} адрес ${icon('arrow')}</a>
      </div>
    </div>
    <div class="site-footer__cities">${SALONS.map((s) => `<a href="${r}kontakty/#${s.id}">${icon('pin')}<span><b>${s.city}</b> ${esc(s.address.replace(/^(м\.|смт)\s[^,]+,\s/, ''))}</span></a>`).join('')}</div>
    <div class="site-footer__bottom">
      <span>© ${new Date().getFullYear()} 4Kolesa. Ціни на сайті вказано в доларах США з ПДВ.</span>
      <a href="${r}polityka-konfidenczialnosti/">Політика конфіденційності</a>
    </div>
  </div>
</footer>

<div class="dock" data-dock>
  <a class="dock__btn dock__btn--call" href="tel:${SITE.mainPhones[0].tel}">${icon('phone')}<span>Дзвінок</span></a>
  <a class="dock__btn" href="${SITE.messengers.telegram}" target="_blank" rel="noopener">${icon('telegram')}<span>Telegram</span></a>
  <a class="dock__btn" href="${SITE.messengers.viber}">${icon('viber')}<span>Viber</span></a>
  <button class="dock__btn dock__btn--cta" type="button" data-lead="pick">${icon('car')}<span>Підібрати авто</span></button>
</div>

<div class="fab" data-fab>
  <button class="fab__btn" type="button" aria-label="Зателефонувати або написати" aria-expanded="false" aria-controls="fab-panel">${icon('phone')}</button>
  <div class="fab__panel" id="fab-panel" hidden>
    <p class="fab__title">Зв’яжіться з нами</p>
    ${SALONS.map((s) => `<div class="fab__row"><span>${s.city}${s.id === 'respublika' ? ' · Республіка' : s.id === 'stolychne' ? ' · Столичне ш.' : ''}</span><a href="tel:${s.sales[0].tel}">${s.sales[0].text}</a></div>`).join('')}
    <div class="msg-row msg-row--sm">
      <a class="msg msg--tg" href="${SITE.messengers.telegram}" target="_blank" rel="noopener">${icon('telegram')}Telegram</a>
      <a class="msg msg--vb" href="${SITE.messengers.viber}">${icon('viber')}Viber</a>
      <a class="msg msg--wa" href="${SITE.messengers.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>
    </div>
  </div>
</div>

${leadModal(r)}
<div class="lightbox" data-lightbox hidden role="dialog" aria-modal="true" aria-label="Перегляд фото">
  <button class="lightbox__close" type="button" aria-label="Закрити">${icon('close')}</button>
  <button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Попереднє фото">${icon('arrow-left')}</button>
  <figure class="lightbox__stage"><img alt=""><figcaption class="lightbox__count"></figcaption></figure>
  <button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Наступне фото">${icon('arrow')}</button>
</div>
<div class="toast" role="status" aria-live="polite" data-toast></div>`;
}

/* ---------------- lead form ---------------- */
export function leadFields({ id, interest = true, car = false, comment = false, submit = 'Надіслати заявку', city = true } = {}) {
  return `
  <div class="field">
    <label for="${id}-name">Ваше ім’я</label>
    <input id="${id}-name" name="name" type="text" autocomplete="given-name" placeholder="Як до вас звертатися" required minlength="2">
  </div>
  <div class="field">
    <label for="${id}-phone">Телефон</label>
    <input id="${id}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___-__-__" required data-phone>
    <span class="field__error" aria-live="polite"></span>
  </div>
  ${car ? `<div class="field" data-f="car">
    <label for="${id}-car">Ваше авто для Trade-In</label>
    <input id="${id}-car" name="trade_car" type="text" placeholder="Марка, модель, рік, пробіг">
  </div>` : ''}
  ${interest ? `<fieldset class="field field--chips" data-f="interest">
    <legend>Що вас цікавить</legend>
    <div class="chips">
      <label class="chip"><input type="radio" name="interest" value="Електромобіль" checked><span>Електромобіль</span></label>
      <label class="chip"><input type="radio" name="interest" value="Плагін-гібрид"><span>Плагін-гібрид</span></label>
      <label class="chip"><input type="radio" name="interest" value="Ще не визначився"><span>Допоможіть обрати</span></label>
    </div>
  </fieldset>` : ''}
  ${city ? `<div class="field" data-f="city">
    <label for="${id}-city">Зручний салон</label>
    <select id="${id}-city" name="salon">
      <option value="">Будь-який</option>
      ${SALONS.map((s) => `<option>${esc(s.name.replace('4Колеса ', ''))}</option>`).join('')}
    </select>
  </div>` : ''}
  ${comment ? `<div class="field" data-f="comment">
    <label for="${id}-comment">Коментар <span class="u-dim">(необов’язково)</span></label>
    <textarea id="${id}-comment" name="comment" rows="3" placeholder="Бюджет, бажана модель, питання"></textarea>
  </div>` : ''}
  <fieldset class="field field--chips">
    <legend>Як з вами зв’язатися</legend>
    <div class="chips">
      <label class="chip"><input type="radio" name="contact" value="Дзвінок" checked><span>${icon('phone')}Дзвінок</span></label>
      <label class="chip"><input type="radio" name="contact" value="Telegram"><span>${icon('telegram')}Telegram</span></label>
      <label class="chip"><input type="radio" name="contact" value="Viber"><span>${icon('viber')}Viber</span></label>
    </div>
  </fieldset>
  <input type="text" name="company" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
  <button class="btn btn--primary btn--lg btn--block" type="submit"><span>${submit}</span>${icon('arrow')}</button>
  <p class="form-note">Натискаючи кнопку, ви погоджуєтеся з <a href="{{ROOT}}polityka-konfidenczialnosti/">політикою конфіденційності</a>. Без спаму — лише відповідь на ваш запит.</p>`;
}

function leadModal(r) {
  return `<div class="modal" data-modal hidden role="dialog" aria-modal="true" aria-labelledby="lead-title">
  <div class="modal__backdrop" data-close></div>
  <div class="modal__box">
    <button class="modal__close" type="button" aria-label="Закрити" data-close>${icon('close')}</button>
    <div class="modal__head">
      <p class="eyebrow" data-lead-eyebrow>Консультація</p>
      <h2 id="lead-title" class="modal__title" data-lead-title>Підберемо авто під ваш бюджет</h2>
      <p class="modal__sub" data-lead-sub>Менеджер зв’яжеться з вами, підбере варіанти з наявних авто та тих, що в дорозі, і розрахує вартість.</p>
      <div class="modal__car" data-lead-car hidden></div>
    </div>
    <form class="lead-form" data-lead-form novalidate>
      <input type="hidden" name="source" value="">
      <input type="hidden" name="subject" value="">
      ${leadFields({ id: 'm', interest: true, car: true, comment: true, city: true, submit: 'Отримати консультацію' }).replace(/\{\{ROOT\}\}/g, r)}
    </form>
    <div class="lead-success" data-lead-success hidden>
      <div class="lead-success__icon">${icon('check')}</div>
      <h3>Заявку прийнято!</h3>
      <p>Менеджер 4Колеса зв’яжеться з вами найближчим часом. Якщо питання термінове — напишіть нам одразу:</p>
      <div class="msg-row">
        <a class="msg msg--tg" href="${SITE.messengers.telegram}" target="_blank" rel="noopener">${icon('telegram')}Telegram</a>
        <a class="msg msg--vb" href="${SITE.messengers.viber}">${icon('viber')}Viber</a>
        <a class="msg msg--wa" href="${SITE.messengers.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>
      </div>
    </div>
  </div>
</div>`;
}

/* ---------------- car card ---------------- */
export function carCard(c, r, { eager = false } = {}) {
  const href = `${r}cars/${c.slug}/`;
  const st = c.status.code === 'stock' ? `<span class="badge badge--stock">В наявності</span>`
    : c.status.code === 'transit' ? `<span class="badge badge--transit">${esc(c.status.label)}</span>` : '';
  return `<article class="car-card">
  <a class="car-card__media" href="${href}" tabindex="-1" aria-hidden="true">
    ${c.img ? `<img src="${esc(c.img)}" alt="" width="600" height="400" loading="${eager ? 'eager' : 'lazy'}" decoding="async">` : `<span class="car-card__noimg">${icon('car')}</span>`}
    <span class="car-card__badges"><span class="badge badge--${c.type}">${c.type === 'ev' ? icon('bolt') + 'EV' : 'PHEV'}</span>${st}</span>
  </a>
  <div class="car-card__body">
    <h3 class="car-card__title"><a href="${href}">${esc(c.name)}</a></h3>
    <p class="car-card__trim">${c.year ? `<span>${c.year}</span>` : ''}${esc(c.trim)}</p>
    <ul class="car-card__specs">
      ${c.rangeMain ? `<li>${icon('range')}<span>${c.type === 'phev' ? fmt.int(c.rangeMain) + ' км' : fmt.int(c.rangeMain) + ' км'}</span></li>` : ''}
      ${c.battery ? `<li>${icon('battery')}<span>${String(c.battery).replace('.', ',')} кВт·год</span></li>` : ''}
      ${c.kind === 'used' && c.mileage != null ? `<li>${icon('gauge')}<span>${fmt.int(c.mileage)} км</span></li>` : (c.awd ? `<li>${icon('cog')}<span>4WD</span></li>` : '')}
    </ul>
    <div class="car-card__foot">
      <div class="car-card__price">
        ${c.price ? `<b>${fmt.usd(c.price)}</b><small>з ПДВ</small>${c.credit ? `<small class="car-card__credit">Кредит: ${esc(c.credit.monthly)}/міс</small>` : ''}` : `<b class="u-dim">Ціна за запитом</b><small>уточніть у менеджера</small>`}
      </div>
      <button class="icon-btn" type="button" aria-label="Запитати про ${esc(c.name)}" data-lead="car" data-car="${esc(c.title)}" data-car-img="${esc(c.img || '')}" data-car-price="${c.price ? fmt.usd(c.price) : ''}">${icon('chat')}</button>
    </div>
  </div>
</article>`;
}

export const breadcrumbs = (r, items) => `<nav class="crumbs" aria-label="Хлібні крихти"><ol>
  <li><a href="${r}">Головна</a></li>
  ${items.map((it, i) => i === items.length - 1 ? `<li aria-current="page">${esc(it.label)}</li>` : `<li><a href="${r}${it.href}">${esc(it.label)}</a></li>`).join('')}
</ol></nav>`;

export const scripts = (r, extra = []) => `<script src="${r}assets/js/config.js?v=${globalThis.BUILD_ID}"></script>
<script src="${r}assets/js/app.js?v=${globalThis.BUILD_ID}" defer></script>
${extra.map((s) => `<script src="${r}assets/js/${s}.js?v=${globalThis.BUILD_ID}" defer></script>`).join('\n')}`;

export function page({ r, title, description, canonical, current, body, extraScripts = [], jsonld, image, preload, bodyClass = '' }) {
  return `${head({ title, description, r, canonical, image, jsonld, preload })}
<body class="${bodyClass}">
${header(r, current)}
<main id="main">
${body}
</main>
${footer(r)}
${scripts(r, extraScripts)}
</body>
</html>`.replace(/\{\{ROOT\}\}/g, r);
}
