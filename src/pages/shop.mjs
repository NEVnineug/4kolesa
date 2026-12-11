import { page, icon, esc, breadcrumbs } from '../lib/ui.mjs';
import { SITE, STO } from '../lib/site.mjs';
import { fmt } from '../lib/data.mjs';
import { finalCta } from './home.mjs';

export const SHOPS = {
  sto: {
    title: 'СТО для електромобілів і гібридів', short: 'СТО', icon: 'wrench', verb: 'Записатися', lead: 'service',
    seoTitle: 'СТО для електромобілів та гібридів — ціни на послуги | 4Колеса',
    intro: 'Регламентне ТО, комп’ютерна діагностика, ремонт ходової, батареї та електрики, кузовні роботи, оновлення ПЗ та українізація. Ціни на послуги — у переліку нижче.',
  },
  'zaryadni-stancziyi': {
    title: 'Зарядні станції та адаптери', short: 'Зарядні станції', icon: 'plug', verb: 'Замовити', lead: 'product',
    seoTitle: 'Зарядні станції для електромобілів, адаптери GBT / Type 2 | 4Колеса',
    intro: 'Портативні зарядні пристрої на 7 кВт, адаптери GBT ↔ Type 2 та інвертори для електромобілів. Підкажемо, що підходить саме для вашого авто.',
  },
  zapchastyny: {
    title: 'Запчастини для електромобілів', short: 'Запчастини', icon: 'cog', verb: 'Замовити', lead: 'product',
    seoTitle: 'Запчастини для електромобілів BYD, Volkswagen, Honda, Zeekr | 4Колеса',
    intro: 'Нові запчастини для BYD, Volkswagen ID, Honda, Li Auto, Zeekr, Denza та інших марок, а також технічні рідини й шини. Перевіримо сумісність за VIN перед замовленням.',
  },
  aksesuary: {
    title: 'Аксесуари для електромобілів', short: 'Аксесуари', icon: 'key', verb: 'Замовити', lead: 'product',
    seoTitle: 'Аксесуари для електромобілів — ключі, V2L, акумулятори | 4Колеса',
    intro: 'Смарт-ключі, перехідники-розрядники V2L, Wi-Fi модулі, акумулятори 12V, комплектуючі для ремонту зарядних пристроїв та інше.',
  },
};

// "Cумісність з маркою : BYD Сумісність з моделлю : Yuan Plus Номер за каталогом : – ..."
export function partMeta(text) {
  const get = (re) => { const m = text.match(re); return m ? m[1].trim().replace(/^–$/, '') : ''; };
  return {
    brand: get(/маркою\s*:\s*(.+?)\s+С[уy]місність/i),
    model: get(/моделлю\s*:\s*(.+?)\s+Номер/i),
    number: get(/каталогом\s*:\s*(.+?)\s+Стан/i),
  };
}

export function itemJSON(p, slug) {
  const o = { t: p.title, p: p.price, i: p.img || '', c: p.cats[0] || '', s: p.sku || '' };
  if (slug === 'zapchastyny') {
    const m = partMeta(p.text);
    o.m = [m.brand, m.model].filter(Boolean).join(' ');
    if (m.number) o.n = m.number;
  } else if (p.text) o.d = p.text;
  return o;
}

export function itemHTML(o, shop) {
  const meta = o.m ? `<span class="item__meta">${esc(o.m)}${o.n ? ` · № ${esc(o.n)}` : ''}</span>` : (o.c ? `<span class="item__meta">${esc(o.c)}</span>` : '');
  return `<article class="item">
  <div class="item__media">${o.i ? `<img src="${esc(o.i)}" alt="${esc(o.t)}" width="300" height="300" loading="lazy" decoding="async">` : `<span class="item__ph">${icon(shop.icon)}</span>`}</div>
  <div class="item__body">
    ${meta}
    <h3 class="item__title">${esc(o.t)}</h3>
    ${o.s ? `<span class="item__sku">Арт. ${esc(o.s)}</span>` : ''}
  </div>
  <div class="item__foot">
    <b class="item__price">${o.p ? fmt.uah(o.p) : 'Ціна за запитом'}</b>
    <button class="btn btn--sm btn--ghost item__btn" type="button" data-item>${shop.verb}</button>
  </div>
</article>`;
}

export function shopPage(slug, items) {
  const r = '../';
  const shop = SHOPS[slug];
  const data = items.map((p) => itemJSON(p, slug));
  if (slug !== 'sto') data.sort((a, b) => (b.i ? 1 : 0) - (a.i ? 1 : 0));
  const cats = [...new Set(data.map((d) => d.c).filter(Boolean))].map((c) => ({ c, n: data.filter((d) => d.c === c).length })).sort((a, b) => b.n - a.n);
  const isSto = slug === 'sto';
  const regl = isSto ? items.filter((p) => /регламент/i.test(p.title)).sort((a, b) => a.price - b.price) : [];

  const body = `
<section class="page-hero">
  <div class="container">
    ${breadcrumbs(r, [{ label: shop.short }])}
    <div class="page-hero__row page-hero__row--top">
      <div class="page-hero__copy">
        <p class="eyebrow">${icon(shop.icon)}${isSto ? 'Сервіс 4Колеса' : 'Магазин 4Колеса'}</p>
        <h1 class="h1">${shop.title}</h1>
        <p class="lead">${shop.intro}</p>
        <div class="btn-row">
          <button class="btn btn--primary btn--lg" type="button" data-lead="${isSto ? 'service' : 'product'}">${isSto ? 'Записатися на сервіс' : 'Допомогти з підбором'} ${icon('arrow')}</button>
          <a class="btn btn--ghost btn--lg" href="#list">${isSto ? 'Ціни на послуги' : 'Перейти до каталогу'}</a>
        </div>
      </div>
      <div class="contact-card">
        <p class="contact-card__title">${isSto ? 'Запис на СТО' : 'Замовлення та консультація'}</p>
        ${(isSto ? STO : [STO[0]]).map((s) => `<div class="contact-card__row"><small>${s.city}</small>${s.phones.map((p) => `<a href="tel:${p.tel}">${p.text}</a>`).join('')}</div>`).join('')}
        <div class="msg-row msg-row--sm">
          <a class="msg msg--tg" href="${STO[0].telegram}" target="_blank" rel="noopener">${icon('telegram')}Telegram</a>
          <a class="msg msg--vb" href="viber://chat?number=%2B${STO[0].viber}">${icon('viber')}Viber</a>
          <a class="msg msg--wa" href="https://api.whatsapp.com/send?phone=${STO[0].whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>
        </div>
      </div>
    </div>
  </div>
</section>

${isSto && regl.length ? `<section class="section section--tight" aria-labelledby="regl-h">
  <div class="container">
    <div class="section-head section-head--sm"><div><p class="eyebrow">Найчастіше записуються</p><h2 id="regl-h" class="h2">Регламентне ТО</h2></div></div>
    <div class="regl">
      ${regl.map((p) => {
        const parts = p.text.split(/\s–\s/).slice(1).map((s) => s.trim()).filter(Boolean).slice(0, 5);
        return `<article class="regl__card">
        <h3>${esc(p.title.replace(/Рекомендован+ий регламент/i, 'Регламент'))}</h3>
        <b class="regl__price">${fmt.uah(p.price)}</b>
        ${parts.length ? `<ul>${parts.map((x) => `<li>${icon('check')}${esc(x.replace(/[.;,]$/, ''))}</li>`).join('')}</ul>` : ''}
        <button class="btn btn--ghost btn--sm btn--block" type="button" data-lead="service" data-car="${esc(p.title)}" data-car-price="${fmt.uah(p.price)}">Записатися</button>
      </article>`; }).join('')}
    </div>
  </div>
</section>` : ''}

<section class="section shop" id="list" data-shop="${slug}" aria-labelledby="list-h">
  <div class="container">
    <div class="section-head section-head--sm">
      <h2 id="list-h" class="h2">${isSto ? 'Усі послуги та ціни' : 'Каталог'}</h2>
      <p class="results__count" aria-live="polite"><b data-count>${data.length}</b> <span data-count-word>позицій</span></p>
    </div>
    <div class="shop__tools">
      <label class="search-field">${icon('search')}<input type="search" placeholder="${isSto ? 'Пошук послуги' : 'Пошук за назвою, моделлю або номером'}" aria-label="Пошук" data-shop-q></label>
      ${cats.length > 1 ? `<div class="chips chips--scroll" role="radiogroup" aria-label="Категорія">
        <label class="chip"><input type="radio" name="cat" value="" checked><span>Усі <em>${data.length}</em></span></label>
        ${cats.map(({ c, n }) => `<label class="chip"><input type="radio" name="cat" value="${esc(c)}"><span>${esc(c)} <em>${n}</em></span></label>`).join('')}
      </div>` : ''}
    </div>
    <div class="items${isSto ? ' items--rows' : ''}" data-items>
      ${data.slice(0, 24).map((o) => itemHTML(o, shop)).join('')}
    </div>
    <div class="results__empty" data-empty hidden><h3>Нічого не знайдено</h3><p>Опишіть, що потрібно, — і ми перевіримо наявність.</p><button class="btn btn--primary" type="button" data-lead="${shop.lead}">Залишити запит</button></div>
    <div class="results__more"><button class="btn btn--ghost btn--lg" type="button" data-more ${data.length > 24 ? '' : 'hidden'}>Показати ще</button></div>
  </div>
  <script type="application/json" data-shop-meta>${JSON.stringify({ verb: shop.verb, icon: shop.icon, lead: shop.lead, iconSvg: icon(shop.icon) })}</script>
</section>

${finalCta(r, { title: isSto ? 'Запишіться на сервіс — передзвонимо й підберемо час' : 'Не знайшли потрібну позицію? Перевіримо наявність', id: 'shop', mode: 'service', lead: isSto ? 'Залиште номер і опишіть, що потрібно зробити, — адміністратор СТО зв’яжеться з вами.' : 'Напишіть назву деталі або модель авто — перевіримо наявність і сумісність.' })}
`;
  return {
    html: page({ r, canonical: `${slug}/`, current: `${slug}/`, title: shop.seoTitle, description: shop.intro.slice(0, 158), body, extraScripts: ['shop'] }),
    data,
  };
}
