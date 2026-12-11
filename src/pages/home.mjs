import { page, icon, tablo, carCard, esc, leadFields, logoMark } from '../lib/ui.mjs';
import { SITE, SALONS } from '../lib/site.mjs';
import { fmt } from '../lib/data.mjs';

export function salonsBlock(r, { heading = true } = {}) {
  return `<section class="section salons" id="salons" aria-labelledby="salons-h">
  <div class="container">
    ${heading ? `<div class="section-head">
      <div><p class="eyebrow">Автосалони</p><h2 id="salons-h" class="h2">Приїжджайте подивитися авто наживо</h2></div>
      <p class="section-head__aside">${SALONS.length} салонів у Києві, Борисполі, Львові, Харкові та Вінниці. Оберіть найближчий — і домовтеся про огляд.</p>
    </div>` : `<h2 id="salons-h" class="visually-hidden">Автосалони</h2>`}
    <div class="salons__layout" data-tabs>
      <div class="salons__list" role="tablist" aria-label="Оберіть салон">
        ${SALONS.map((s, i) => `<button class="salon-tab" type="button" role="tab" id="tab-${s.id}" aria-controls="panel-${s.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-hash="${s.id}">
          <span class="salon-tab__city">${s.city}${s.place ? ` <small>· ${s.place}</small>` : ''}</span><span class="salon-tab__addr">${esc(s.address.replace(/^(м\.|смт)\s[^,]+,\s/, ''))}</span>${icon('arrow')}
        </button>`).join('')}
      </div>
      ${SALONS.map((s, i) => `<div class="salon-panel" role="tabpanel" id="panel-${s.id}" aria-labelledby="tab-${s.id}" ${i === 0 ? '' : 'hidden'}>
        <div class="salon-panel__media">
          ${s.img ? `<img src="${r}assets/img/${s.img}" alt="Автосалон ${esc(s.name)}" width="600" height="300" loading="lazy" decoding="async">` : `<div class="salon-panel__ph">${logoMark()}<span>${s.city}</span></div>`}
          ${s.map ? `<button class="salon-panel__mapbtn" type="button" data-map="${esc(s.map)}">${icon('pin')}Показати на карті</button>` : ''}
        </div>
        <div class="salon-panel__info">
          <h3>${esc(s.name)}</h3>
          <p class="salon-panel__addr">${icon('pin')}<span>${esc(s.address)}${s.note ? `<small>${esc(s.note)}</small>` : ''}</span></p>
          <div class="salon-panel__phones">
            <div><small>Відділ продажу</small>${s.sales.map((p) => `<a href="tel:${p.tel}">${p.text}</a>`).join('')}</div>
            ${s.service ? `<div><small>Сервіс</small>${s.service.map((p) => `<a href="tel:${p.tel}">${p.text}</a>`).join('')}</div>` : ''}
          </div>
          <div class="msg-row msg-row--sm">
            ${s.telegram ? `<a class="msg msg--tg" href="${s.telegram}" target="_blank" rel="noopener">${icon('telegram')}Telegram</a>` : ''}
            ${s.viber ? `<a class="msg msg--vb" href="viber://chat?number=%2B${s.viber}">${icon('viber')}Viber</a>` : ''}
            ${s.whatsapp ? `<a class="msg msg--wa" href="https://api.whatsapp.com/send?phone=${s.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>` : ''}
          </div>
          <div class="salon-panel__cta">
            <button class="btn btn--primary" type="button" data-lead="visit" data-salon="${esc(s.name.replace('4Колеса ', ''))}">Записатися на огляд</button>
            <a class="btn btn--ghost" href="${s.route}" target="_blank" rel="noopener">${icon('route')}Прокласти маршрут</a>
          </div>
        </div>
      </div>`).join('')}
    </div>
  </div>
</section>`;
}

const CTA_BULLETS = {
  car: ['Підбірка з авто в наявності та тих, що вже в дорозі', 'Розрахунок кредиту та оцінка вашого авто для Trade-In', 'Запис на огляд у зручному салоні'],
  service: ['Підберемо зручний час і СТО', 'Підкажемо орієнтовну вартість робіт', 'Перевіримо наявність потрібних запчастин'],
};
export function finalCta(r, { title = 'Підберемо авто під ваш бюджет', id = 'final', mode = 'car', lead = 'Залиште контакти — менеджер 4Колеса зв’яжеться з вами та допоможе з вибором.' } = {}) {
  const car = mode === 'car';
  return `<section class="section final-cta" id="pidbir" aria-labelledby="${id}-h">
  <div class="container final-cta__grid">
    <div class="final-cta__copy">
      <p class="eyebrow">${car ? 'Безкоштовна консультація' : 'Швидкий запис'}</p>
      <h2 id="${id}-h" class="h2">${title}</h2>
      <p class="lead">${lead}</p>
      <ul class="ticks">${CTA_BULLETS[car ? 'car' : 'service'].map((b) => `<li>${icon('check')}<span>${b}</span></li>`).join('')}</ul>
      <div class="final-cta__direct">
        <span>Або зателефонуйте:</span>
        ${SITE.mainPhones.map((p) => `<a href="tel:${p.tel}"><small>${p.label}</small>${p.text}</a>`).join('')}
      </div>
    </div>
    <form class="lead-form card-form" data-lead-form data-source="${id}" novalidate>
      <input type="hidden" name="subject" value="${car ? 'Підбір авто' : 'Сервіс / товари'}">
      ${leadFields({ id, interest: car, comment: !car, city: false, submit: car ? 'Отримати підбірку' : 'Надіслати запит' })}
    </form>
  </div>
</section>`;
}

export function homePage({ cars, products, blog, stats }) {
  const r = '';
  const stockNew = cars.filter((c) => c.kind === 'new' && c.status.code === 'stock' && c.img).slice(0, 8);
  const stockUsed = cars.filter((c) => c.kind === 'used' && c.status.code === 'stock' && c.img).slice(0, 8);
  const brands = stats.brands.slice(0, 12);

  const prem = [
    { model: 'LYNK & CO 900', name: 'Lynk & Co 900', img: 'premium-lynk-900.webp', note: 'Флагманський плагін-гібрид' },
    { model: 'DENZA N9', name: 'Denza N9', img: 'premium-denza-n9.webp', note: 'Повнорозмірний кросовер' },
    { model: 'DENZA N8L', name: 'Denza N8L', img: 'premium-denza-n8l.webp', note: 'Гібридний кросовер' },
  ].map((p) => {
    const list = cars.filter((c) => c.model === p.model && c.price);
    const kind = list.some((c) => c.kind === 'new') ? 'novi-avtomobili' : 'avtomobili-s-probigom';
    return { ...p, from: list.length ? Math.min(...list.map((c) => c.price)) : null, count: list.length, href: `${kind}/?model=${encodeURIComponent(p.model)}` };
  });

  const svc = [
    { href: 'sto/', title: 'СТО', icon: 'wrench', count: products.sto.length, unit: 'послуг', text: 'Обслуговування й ремонт електромобілів та гібридів на власних СТО в Борисполі та Харкові.', from: stats.minPrice.reglament, fromLabel: 'Регламент ТО від', tags: stats.stoCats },
    { href: 'zaryadni-stancziyi/', title: 'Зарядні станції', icon: 'plug', count: products['zaryadni-stancziyi'].length, unit: 'позицій', text: 'Портативні зарядні пристрої, адаптери GBT ↔ Type 2, інвертори.', from: stats.minPrice.charge, fromLabel: 'від' },
    { href: 'zapchastyny/', title: 'Запчастини', icon: 'cog', count: products.zapchastyny.length, unit: 'позицій', text: 'BYD, Volkswagen, Honda, Li Auto, Zeekr та інші марки. Рідини й шини.', from: null },
    { href: 'aksesuary/', title: 'Аксесуари', icon: 'key', count: products.aksesuary.length, unit: 'позицій', text: 'Смарт-ключі, модулі, акумулятори 12V, перехідники для V2L.', from: null },
  ];

  const body = `
<section class="hero" aria-labelledby="hero-h">
  <div class="hero__glow" aria-hidden="true"></div>
  <div class="container hero__grid">
    <div class="hero__copy">
      <p class="eyebrow eyebrow--live"><span class="pulse" aria-hidden="true"></span>Мережа автосалонів 4КОЛЕСА</p>
      <h1 id="hero-h" class="display">Електромобілі та <span class="nowrap">плагін-гібриди</span> <span class="u-green">в&nbsp;наявності</span></h1>
      <p class="lead hero__lead">Найбільший склад електромобілів та плагін-гібридів в Україні. Нові та з пробігом, з оформленням у кредит, Trade-In і обслуговуванням на власному СТО.</p>

      <form class="quick" action="${r}novi-avtomobili/" method="get" data-quick>
        <div class="quick__seg" role="radiogroup" aria-label="Стан авто">
          <label><input type="radio" name="kind" value="new" checked><span>Нові <em>${stats.listNew}</em></span></label>
          <label><input type="radio" name="kind" value="used"><span>З пробігом <em>${stats.listUsed}</em></span></label>
        </div>
        <div class="quick__fields">
          <label class="quick__field"><span>Тип</span>
            <select name="type"><option value="">Усі типи</option><option value="ev">Електромобілі</option><option value="phev">Плагін-гібриди</option></select>
          </label>
          <label class="quick__field"><span>Марка</span>
            <select name="brand"><option value="">Усі марки</option>${stats.brands.map((b) => `<option value="${esc(b.brand)}">${esc(b.label)}</option>`).join('')}</select>
          </label>
          <label class="quick__field"><span>Бюджет до</span>
            <select name="max"><option value="">Будь-який</option>${[20000, 25000, 30000, 35000, 40000, 50000, 70000].map((v) => `<option value="${v}">${fmt.usd(v)}</option>`).join('')}</select>
          </label>
          <button class="btn btn--primary quick__submit" type="submit"><span data-quick-label>Показати ${stats.listNew} авто</span>${icon('arrow')}</button>
        </div>
      </form>
      <button class="link-cta" type="button" data-lead="pick">Не знаєте, що обрати? Отримайте підбірку від менеджера ${icon('arrow')}</button>
    </div>

    <div class="hero__visual">
      <figure class="hero__photo">
        <img src="${r}assets/img/showroom-boryspil.webp" alt="Автосалон 4Колеса Електромобілі в Борисполі" width="1200" height="748" fetchpriority="high" decoding="async">
        <figcaption>${icon('pin')}Автосалон 4Колеса, Бориспіль</figcaption>
      </figure>
      <div class="hero__board" aria-label="Авто в каталозі">
        <a class="board-cell" href="${r}novi-avtomobili/">${tablo(stats.unitsNew)}<span class="board-cell__label">Нових<br> автомобілів</span></a>
        <a class="board-cell" href="${r}avtomobili-s-probigom/">${tablo(stats.unitsUsed)}<span class="board-cell__label">Автомобілів<br> з пробігом</span></a>
      </div>
    </div>
  </div>
  <div class="container">
    <ul class="trust" aria-label="Переваги">
      <li>${icon('pin')}<span><b>${SALONS.length} автосалонів</b> у 5 містах</span></li>
      <li>${icon('wrench')}<span><b>Власні СТО</b> для EV та гібридів</span></li>
      <li>${icon('swap')}<span><b>Trade-In</b> будь-яких авто</span></li>
      <li>${icon('wallet')}<span><b>Кредит</b> на нові авто</span></li>
      <li>${icon('play')}<span><b>${stats.videos} відеооглядів</b> авто зі складу</span></li>
    </ul>
  </div>
</section>

<section class="section" aria-labelledby="stock-h">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow">Зараз у салонах</p><h2 id="stock-h" class="h2">Авто, які можна забрати вже сьогодні</h2></div>
      <div class="seg" role="tablist" aria-label="Нові або з пробігом" data-tabs-simple>
        <button type="button" role="tab" aria-selected="true" aria-controls="stock-new" id="t-stock-new">Нові</button>
        <button type="button" role="tab" aria-selected="false" aria-controls="stock-used" id="t-stock-used" tabindex="-1">З пробігом</button>
      </div>
    </div>
    <div id="stock-new" role="tabpanel" aria-labelledby="t-stock-new">
      <div class="car-grid">${stockNew.map((c) => carCard(c, r)).join('')}</div>
      <div class="section-foot"><a class="btn btn--ghost" href="${r}novi-avtomobili/">Усі нові авто · ${stats.listNew} пропозицій ${icon('arrow')}</a></div>
    </div>
    <div id="stock-used" role="tabpanel" aria-labelledby="t-stock-used" hidden>
      <div class="car-grid">${stockUsed.map((c) => carCard(c, r)).join('')}</div>
      <div class="section-foot"><a class="btn btn--ghost" href="${r}avtomobili-s-probigom/">Усі авто з пробігом · ${stats.listUsed} пропозицій ${icon('arrow')}</a></div>
    </div>
  </div>
</section>

<section class="section section--alt" aria-labelledby="brands-h">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow">Марки</p><h2 id="brands-h" class="h2">Оберіть марку</h2></div>
      <p class="section-head__aside">${stats.brands.length} марок у каталозі — від доступних міських електромобілів до преміальних гібридів.</p>
    </div>
    <ul class="brands">
      ${brands.map((b) => `<li class="brand-tile">
        <a href="${r}${b.newCount ? 'novi-avtomobili' : 'avtomobili-s-probigom'}/?brand=${encodeURIComponent(b.brand)}" class="brand-tile__main">
          <span class="brand-tile__name">${esc(b.label)}</span>
          <span class="brand-tile__from">${b.min ? `від <b>${fmt.usd(b.min)}</b>` : ''}</span>
          ${icon('arrow', 'brand-tile__arrow')}
        </a>
        <span class="brand-tile__meta">
          ${b.newCount ? `<a href="${r}novi-avtomobili/?brand=${encodeURIComponent(b.brand)}">${b.newCount} нових</a>` : ''}
          ${b.usedCount ? `<a href="${r}avtomobili-s-probigom/?brand=${encodeURIComponent(b.brand)}">${b.usedCount} з пробігом</a>` : ''}
        </span>
      </li>`).join('')}
    </ul>
  </div>
</section>

<section class="section premium" aria-labelledby="prem-h">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow">Преміум</p><h2 id="prem-h" class="h2">Флагмани для тих, хто хоче більшого</h2></div>
      <a class="link-arrow" href="${r}premium-auto/">Усі преміум-авто ${icon('arrow')}</a>
    </div>
    <div class="premium__grid">
      ${prem.map((p, i) => `<a class="prem-card${i === 0 ? ' prem-card--lg' : ''}" href="${r}${p.href}">
        <img src="${r}assets/img/${p.img}" alt="${esc(p.name)}" width="600" height="400" loading="lazy" decoding="async">
        <span class="prem-card__body">
          <small>${p.note}</small>
          <b>${p.name}</b>
          ${p.from ? `<span class="prem-card__price">від ${fmt.usd(p.from)}</span>` : ''}
        </span>
        <span class="prem-card__go">${icon('arrow')}</span>
      </a>`).join('')}
    </div>
  </div>
</section>

<section class="section section--alt how" aria-labelledby="how-h">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow">Як ми працюємо</p><h2 id="how-h" class="h2">Від вибору до сервісу — в одному місці</h2></div>
    </div>
    <ol class="steps" data-steps>
      <li class="step">
        <span class="step__n"><i aria-hidden="true">88</i><b>01</b></span>
        <h3>Обираєте авто</h3>
        <p>У каталозі ${stats.listNew + stats.listUsed} пропозицій нових і вживаних авто з фото, характеристиками й цінами з ПДВ. Або доручіть підбір менеджеру.</p>
      </li>
      <li class="step">
        <span class="step__n"><i aria-hidden="true">88</i><b>02</b></span>
        <h3>Оглядаєте наживо</h3>
        <p>У салоні в Києві, Борисполі, Львові, Харкові чи Вінниці. До багатьох авто є відеоогляд — можна оцінити ще до поїздки.</p>
      </li>
      <li class="step">
        <span class="step__n"><i aria-hidden="true">88</i><b>03</b></span>
        <h3>Оформлюєте покупку</h3>
        <p>Оплата, кредит або Trade-In: ми оцінимо ваше авто й зарахуємо його вартість як частину оплати.</p>
      </li>
      <li class="step">
        <span class="step__n"><i aria-hidden="true">88</i><b>04</b></span>
        <h3>Обслуговуєте у нас</h3>
        <p>Власні СТО: регламентне ТО, діагностика, батарея та електрика, українізація, запчастини й аксесуари.</p>
      </li>
    </ol>
  </div>
</section>

<section class="section tradein-band" aria-labelledby="ti-h">
  <div class="container tradein-band__grid">
    <div class="tradein-band__copy">
      <p class="eyebrow">Trade-In</p>
      <h2 id="ti-h" class="h2">Ваше авто — частина оплати за нове</h2>
      <p class="lead">Ми оцінимо ринкову вартість вашого автомобіля та врахуємо її як частину оплати. Без довгих продажів і зустрічей з покупцями.</p>
      <ul class="fuel-tags" aria-label="Приймаємо авто">
        <li>Бензин</li><li>Дизель</li><li>Гібрид</li><li>Електро</li>
      </ul>
      <div class="btn-row">
        <button class="btn btn--primary btn--lg" type="button" data-lead="tradein">Оцінити моє авто ${icon('arrow')}</button>
        <a class="btn btn--ghost btn--lg" href="${r}trade-in/">Як це працює</a>
      </div>
    </div>
    <ol class="tradein-band__steps">
      <li><span>1</span><p>Привозите своє авто на оцінку</p></li>
      <li><span>2</span><p>Ми визначаємо його вартість</p></li>
      <li><span>3</span><p>Ви доплачуєте лише різницю та їдете на новому авто</p></li>
    </ol>
  </div>
</section>

<section class="section" aria-labelledby="svc-h">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow">Після покупки</p><h2 id="svc-h" class="h2">Сервіс, запчастини та зарядка</h2></div>
      <p class="section-head__aside">Усе для життя з електромобілем — у тих самих салонах, де ви його купили.</p>
    </div>
    <div class="svc-grid">
      ${svc.map((s, i) => `<a class="svc${i === 0 ? ' svc--lg' : ''}" href="${r}${s.href}">
        <span class="svc__icon">${icon(s.icon)}</span>
        <span class="svc__count">${s.count} <small>${s.unit}</small></span>
        <b class="svc__title">${s.title}</b>
        <span class="svc__text">${s.text}</span>
        ${s.tags ? `<span class="svc__tags">${s.tags.map((t) => `<span>${t}</span>`).join('')}</span>` : ''}
        ${s.from ? `<span class="svc__from">${s.fromLabel} <b>${fmt.uah(s.from)}</b></span>` : ''}
        <span class="svc__go">${icon('arrow')}</span>
      </a>`).join('')}
    </div>
  </div>
</section>

${salonsBlock(r)}

<section class="section section--alt" aria-labelledby="blog-h">
  <div class="container">
    <div class="section-head">
      <div><p class="eyebrow">Блог</p><h2 id="blog-h" class="h2">Огляди та поради</h2></div>
      <a class="link-arrow" href="${r}blog/">Усі статті ${icon('arrow')}</a>
    </div>
    <div class="post-grid">${blog.slice(0, 3).map((p) => postCard(p, r)).join('')}</div>
  </div>
</section>

${finalCta(r)}
`;
  return page({
    r, canonical: '', current: '',
    title: 'Електромобілі та плагін-гібриди в наявності | 4Колеса',
    description: `Найбільший склад електромобілів та плагін-гібридів в Україні: ${stats.unitsNew} нових і ${stats.unitsUsed} авто з пробігом. Кредит, Trade-In, власні СТО, запчастини й зарядні станції. Салони в Києві, Борисполі, Львові, Харкові, Вінниці.`,
    body, extraScripts: ['home'],
    preload: [`${r}assets/img/showroom-boryspil.webp`],
    jsonld: {
      '@context': 'https://schema.org', '@type': 'AutoDealer', name: '4Колеса', url: SITE.url,
      logo: `${SITE.url}/assets/img/apple-touch-icon.png`, email: SITE.email, telephone: SITE.mainPhones[0].tel,
      sameAs: SITE.socials.map((s) => s.url),
      address: { '@type': 'PostalAddress', streetAddress: 'вул. Запорізька, 26', addressLocality: 'Бориспіль', postalCode: '08303', addressCountry: 'UA' },
      department: SALONS.map((s) => ({ '@type': 'AutoDealer', name: s.name, telephone: s.sales[0].tel, address: { '@type': 'PostalAddress', streetAddress: s.address, addressCountry: 'UA' } })),
    },
  });
}

export function postCard(p, r) {
  return `<article class="post-card">
  <a class="post-card__media" href="${r}${p.slug}/" tabindex="-1" aria-hidden="true">${p.img ? `<img src="${esc(p.img)}" alt="" width="600" height="400" loading="lazy" decoding="async">` : ''}</a>
  <div class="post-card__body">
    <p class="post-card__meta"><time datetime="${p.date}">${fmt.date(p.date)}</time><span>${p.minutes} хв читання</span></p>
    <h3 class="post-card__title"><a href="${r}${p.slug}/">${esc(p.title)}</a></h3>
  </div>
</article>`;
}
