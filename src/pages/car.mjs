import { page, icon, carCard, esc, breadcrumbs } from '../lib/ui.mjs';
import { SITE } from '../lib/site.mjs';
import { fmt } from '../lib/data.mjs';

function similar(c, cars) {
  const pool = cars.filter((x) => x.slug !== c.slug && x.img);
  const score = (x) => (x.model && x.model === c.model ? 4 : 0) + (x.brand === c.brand ? 1 : 0) + (x.type === c.type ? 1 : 0)
    + (c.price && x.price ? Math.max(0, 2 - Math.abs(x.price - c.price) / (c.price * 0.15)) : 0) + (x.kind === c.kind ? 0.5 : 0);
  return pool.map((x) => [score(x), x]).sort((a, b) => b[0] - a[0]).slice(0, 4).map((p) => p[1]);
}

const baseTitle = (c) => `${c.title}${c.kind === 'used' && c.mileage ? `, пробіг ${fmt.int(c.mileage)} км` : ''} — ${c.price ? fmt.usd(c.price) : 'ціна за запитом'}`;
let titleCount;
function carTitle(c, cars) {
  if (!titleCount) { titleCount = new Map(); for (const x of cars) titleCount.set(baseTitle(x), (titleCount.get(baseTitle(x)) || 0) + 1); }
  const t = baseTitle(c);
  return `${t}${titleCount.get(t) > 1 && c.sku ? ` · арт. ${c.sku}` : ''} | 4Колеса`;
}

export function carPage(c, cars) {
  const r = '../../';
  const listHref = c.kind === 'new' ? 'novi-avtomobili/' : 'avtomobili-s-probigom/';
  const listLabel = c.kind === 'new' ? 'Нові автомобілі' : 'Автомобілі з пробігом';
  const gal = c.gallery.length ? c.gallery : (c.img ? [c.img] : []);
  const facts = [
    c.rangeLabel && ['Запас ходу (CLTC)', c.rangeLabel, 'range'],
    c.batteryText && ['Ємність батареї', c.batteryText.replace(/kw?h/i, 'кВт·год').replace(/kw$/i, 'кВт·год'), 'battery'],
    c.kind === 'used' && c.mileage != null && ['Пробіг', fmt.int(c.mileage) + ' км', 'gauge'],
    c.drive && ['Привід', c.drive, 'cog'],
    c.power && [/\//.test(c.power) ? 'Потужність, кВт / к.с.' : 'Потужність', c.power.replace(/\s*\/\s*/, ' / '), 'bolt'],
    c.accel && ['Розгін 0–100 км/год', c.accel + (/с$/.test(c.accel) ? '' : ' с'), 'clock'],
    c.seats && ['Кількість місць', c.seats, 'seat'],
    c.interior && ['Колір салону', c.interior, 'car'],
  ].filter(Boolean);
  const st = c.status.code === 'stock' ? `<span class="badge badge--stock">В наявності</span>`
    : c.status.code === 'transit' ? `<span class="badge badge--transit">${esc(c.status.label)}${c.status.eta && !c.status.past ? '' : ''}</span>` : '';
  const sim = similar(c, cars);
  const carData = `data-car="${esc(c.title)}" data-car-img="${esc(c.img || '')}" data-car-price="${c.price ? fmt.usd(c.price) : ''}"`;

  const body = `
<section class="car-hero">
  <div class="container">
    ${breadcrumbs(r, [{ href: listHref, label: listLabel }, { label: c.name }])}
    <div class="car-hero__grid">
      <div class="gallery" data-gallery>
        <div class="gallery__main">
          ${gal.length ? `<button class="gallery__stage" type="button" data-gallery-open aria-label="Відкрити фото на весь екран">
            <img src="${esc(gal[0])}" alt="${esc(c.title)} — фото 1" width="1200" height="800" fetchpriority="high" decoding="async" data-gallery-img>
            <span class="gallery__expand">${icon('expand')}</span>
          </button>` : `<div class="gallery__stage gallery__stage--empty">${icon('car')}<span>Фото незабаром</span></div>`}
          ${gal.length > 1 ? `<button class="gallery__arrow gallery__arrow--prev" type="button" aria-label="Попереднє фото" data-gallery-prev>${icon('arrow-left')}</button>
          <button class="gallery__arrow gallery__arrow--next" type="button" aria-label="Наступне фото" data-gallery-next>${icon('arrow')}</button>
          <span class="gallery__count"><b data-gallery-index>1</b> / ${gal.length}</span>` : ''}
        </div>
        ${gal.length > 1 ? `<div class="gallery__thumbs" role="list">
          ${gal.map((g, i) => `<button class="gallery__thumb${i === 0 ? ' is-active' : ''}" type="button" role="listitem" data-index="${i}" aria-label="Фото ${i + 1}"><img src="${esc(g)}" alt="" width="120" height="80" loading="lazy" decoding="async"></button>`).join('')}
        </div>` : ''}
        <script type="application/json" data-gallery-list>${JSON.stringify(gal)}</script>
      </div>

      <aside class="buy-panel" aria-label="Ціна та замовлення">
        <div class="buy-panel__badges"><span class="badge badge--${c.type}">${c.type === 'ev' ? icon('bolt') + 'Електромобіль' : 'Плагін-гібрид'}</span>${st}${c.year ? `<span class="badge">${c.year}</span>` : ''}</div>
        <h1 class="buy-panel__title">${esc(c.name)}<span>${esc(c.trim)}</span></h1>
        <div class="buy-panel__price">
          ${c.price ? `<b>${fmt.usd(c.price)}</b><small>з ПДВ</small>` : `<b class="u-dim">Ціна за запитом</b>`}
        </div>
        ${c.credit ? `<div class="buy-panel__credit">
          <span>${icon('wallet')}Кредит</span>
          <dl><div><dt>Перший внесок</dt><dd>${esc(c.credit.first)}</dd></div><div><dt>Щомісячний платіж</dt><dd>${esc(c.credit.monthly)}</dd></div></dl>
        </div>` : ''}
        <div class="buy-panel__cta">
          <button class="btn btn--primary btn--lg btn--block" type="button" data-lead="visit" ${carData}>Записатися на огляд ${icon('arrow')}</button>
          <button class="btn btn--ghost btn--lg btn--block" type="button" data-lead="${c.price ? 'offer' : 'price'}" ${carData}>${c.price ? 'Отримати пропозицію' : 'Дізнатися ціну'}</button>
          <div class="msg-row msg-row--sm">
            <a class="msg msg--tg" href="${SITE.messengers.telegram}" target="_blank" rel="noopener">${icon('telegram')}Telegram</a>
            <a class="msg msg--vb" href="${SITE.messengers.viber}">${icon('viber')}Viber</a>
            <a class="msg msg--wa" href="${SITE.messengers.whatsapp}?text=${encodeURIComponent('Цікавить ' + c.title)}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>
          </div>
        </div>
        <button class="buy-panel__tradein" type="button" data-lead="tradein" ${carData}>${icon('swap')}<span><b>Є авто на обмін?</b> Зарахуємо його вартість через Trade-In</span>${icon('arrow')}</button>
        <dl class="buy-panel__ids">
          ${c.batch ? `<div><dt>Партія</dt><dd>${esc(c.batch)}</dd></div>` : ''}
          ${c.sku ? `<div><dt>Артикул</dt><dd>${esc(c.sku)}</dd></div>` : ''}
        </dl>
      </aside>
      ${facts.length ? `<div class="car-facts">
        <h2 class="car-facts__title">Коротко про авто</h2>
        <ul class="facts">${facts.map(([k, v, ic]) => `<li>${icon(ic)}<span><small>${k}</small><b>${esc(v)}</b></span></li>`).join('')}</ul>
      </div>` : ''}
    </div>
  </div>
</section>


${c.youtube ? `<section class="section section--tight" aria-labelledby="video-h">
  <div class="container">
    <h2 id="video-h" class="h3">Відеоогляд цього авто</h2>
    <div class="video" data-yt="${esc(c.youtube)}">
      <img src="https://i.ytimg.com/vi/${esc(c.youtube)}/hqdefault.jpg" alt="Відеоогляд ${esc(c.name)}" width="480" height="360" loading="lazy" decoding="async">
      <button class="video__play" type="button" aria-label="Відтворити відеоогляд">${icon('play')}</button>
    </div>
  </div>
</section>` : ''}

${c.specs.length || c.pdf ? `<section class="section section--tight" aria-labelledby="specs-h">
  <div class="container">
    <div class="section-head section-head--sm">
      <h2 id="specs-h" class="h3">Технічні характеристики</h2>
      ${c.pdf ? `<a class="link-arrow" href="${esc(c.pdf)}" target="_blank" rel="noopener">${icon('file')}Повна специфікація (PDF)</a>` : ''}
    </div>
    ${c.specs.length ? `<div class="specs">
      ${c.specs.map((g, i) => `<details class="specs__group"${i < 2 ? ' open' : ''}>
        <summary>${esc(g.title)}${icon('chevron')}</summary>
        <dl>${g.items.map((it) => `<div><dt>${esc(it.k)}</dt><dd>${esc(it.v) || icon('check')}</dd></div>`).join('')}</dl>
      </details>`).join('')}
    </div>` : ''}
  </div>
</section>` : ''}

<section class="section section--alt" aria-labelledby="sim-h">
  <div class="container">
    <div class="section-head"><div><p class="eyebrow">Варто порівняти</p><h2 id="sim-h" class="h2">Схожі авто</h2></div><a class="link-arrow" href="${r}${listHref}">Весь каталог ${icon('arrow')}</a></div>
    <div class="car-grid">${sim.map((x) => carCard(x, r)).join('')}</div>
  </div>
</section>

<div class="car-sticky" data-car-sticky>
  <div class="car-sticky__info"><b>${esc(c.name)}</b><span>${c.price ? fmt.usd(c.price) + ' з ПДВ' : 'Ціна за запитом'}</span></div>
  <button class="btn btn--primary" type="button" data-lead="visit" ${carData}>Записатися</button>
</div>
`;
  const desc = `${c.title}: ${c.typeLabel.toLowerCase()}${c.rangeLabel ? `, запас ходу ${c.rangeLabel}` : ''}${c.battery ? `, батарея ${String(c.battery).replace('.', ',')} кВт·год` : ''}${c.mileage ? `, пробіг ${fmt.int(c.mileage)} км` : ''}. ${c.price ? `Ціна ${fmt.usd(c.price)} з ПДВ.` : ''} Огляд у салонах 4Колеса.`;
  return page({
    r, canonical: `cars/${c.slug}/`, current: listHref, bodyClass: 'has-car-sticky',
    title: carTitle(c, cars),
    description: desc, image: c.img, body, extraScripts: ['car'],
    preload: gal[0] ? [gal[0]] : [],
    jsonld: {
      '@context': 'https://schema.org', '@type': 'Car', name: c.title, brand: { '@type': 'Brand', name: c.brand },
      model: c.model || undefined, vehicleModelDate: c.year ? String(c.year) : undefined, image: gal.slice(0, 5),
      itemCondition: c.kind === 'new' ? 'https://schema.org/NewCondition' : 'https://schema.org/UsedCondition',
      mileageFromOdometer: c.mileage != null ? { '@type': 'QuantitativeValue', value: c.mileage, unitCode: 'KMT' } : undefined,
      fuelType: c.type === 'ev' ? 'Electricity' : 'Plug-in hybrid', sku: c.sku || undefined,
      offers: c.price ? { '@type': 'Offer', price: c.price, priceCurrency: 'USD', availability: c.status.code === 'stock' ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder', seller: { '@type': 'AutoDealer', name: '4Колеса' } } : undefined,
    },
  });
}
