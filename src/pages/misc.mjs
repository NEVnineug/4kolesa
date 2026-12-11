import { page, icon, esc, breadcrumbs, carCard, leadFields, logoMark } from '../lib/ui.mjs';
import { SITE, SALONS, STO } from '../lib/site.mjs';
import { fmt } from '../lib/data.mjs';
import { salonsBlock, finalCta, postCard } from './home.mjs';

/* ---------------- Trade-In ---------------- */
export function tradeInPage({ cars }) {
  const r = '../';
  const picks = cars.filter((c) => c.kind === 'new' && c.status.code === 'stock' && c.img).slice(0, 4);
  const body = `
<section class="page-hero page-hero--split">
  <div class="container">
    ${breadcrumbs(r, [{ label: 'Trade-In' }])}
    <div class="ti-hero">
      <div class="ti-hero__copy">
        <p class="eyebrow">${icon('swap')}Trade-In в автосалоні 4Колеса</p>
        <h1 class="h1">Хочете нове авто, але спочатку потрібно продати своє?</h1>
        <p class="lead">Ми приймемо ваш автомобіль у Trade-In, оцінимо його ринкову вартість та врахуємо її як частину оплати за нове авто.</p>
        <ul class="ticks">
          <li>${icon('check')}<span>Мінімум часу — жодних довгих продажів і зустрічей з покупцями</span></li>
          <li>${icon('check')}<span>Приймаємо бензинові, дизельні, гібридні та електричні авто</span></li>
          <li>${icon('check')}<span>Працює, навіть якщо ваше нове авто ще в дорозі</span></li>
        </ul>
        <div class="ti-hero__phone"><span>Для прорахунку телефонуйте:</span><a href="tel:${SITE.tradeInPhone.tel}">${icon('phone')}${SITE.tradeInPhone.text}</a></div>
      </div>
      <form class="lead-form card-form" data-lead-form data-source="tradein-page" novalidate>
        <p class="card-form__title">Оцінка вашого авто</p>
        <input type="hidden" name="subject" value="Trade-In: оцінка авто">
        ${leadFields({ id: 'ti', interest: true, car: true, city: true, submit: 'Отримати оцінку' })}
      </form>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="ti-how">
  <div class="container">
    <div class="section-head"><div><p class="eyebrow">Як це працює</p><h2 id="ti-how" class="h2">Три кроки до нового авто</h2></div></div>
    <ol class="ti-steps">
      ${[
        ['tradein-1.webp', 'Привозите своє авто на оцінку', 'У будь-який салон 4Колеса — Київ, Бориспіль, Львів, Харків або Вінниця.'],
        ['tradein-2.webp', 'Ми визначаємо його вартість', 'Оцінюємо ринкову вартість вашого автомобіля та фіксуємо суму.'],
        ['tradein-3.webp', 'Доплачуєте лише різницю', 'Вартість вашого авто зараховуємо в оплату — і ви їдете на новому автомобілі.'],
      ].map(([img, t, d], i) => `<li class="ti-step">
        <figure><img src="${r}assets/img/${img}" alt="" width="350" height="200" loading="lazy" decoding="async"><span class="ti-step__n">${i + 1}</span></figure>
        <h3>${t}</h3><p>${d}</p>
      </li>`).join('')}
    </ol>
  </div>
</section>

<section class="section section--alt" aria-labelledby="ti-any">
  <div class="container ti-any">
    <div>
      <p class="eyebrow">Приймаємо будь-які автомобілі</p>
      <h2 id="ti-any" class="h2">Неважливо, на чому ви їздите зараз</h2>
      <p class="lead">Trade-In працює навіть, якщо ваше нове авто ще в дорозі. Поки ми готуємо його до видачі, ви можете оформити всі необхідні етапи обміну.</p>
    </div>
    <ul class="fuel-grid">
      <li><span class="fuel-grid__ic">${icon('car')}</span>Бензиновий</li>
      <li><span class="fuel-grid__ic">${icon('car')}</span>Дизельний</li>
      <li><span class="fuel-grid__ic">${icon('bolt')}</span>Гібрид</li>
      <li><span class="fuel-grid__ic">${icon('plug')}</span>Електричний</li>
    </ul>
  </div>
</section>

<section class="section" aria-labelledby="ti-pick">
  <div class="container">
    <div class="section-head"><div><p class="eyebrow">На що обміняти</p><h2 id="ti-pick" class="h2">Нові авто в наявності</h2></div><a class="link-arrow" href="${r}novi-avtomobili/">Весь каталог ${icon('arrow')}</a></div>
    <div class="car-grid">${picks.map((c) => carCard(c, r)).join('')}</div>
  </div>
</section>

${finalCta(r, { title: 'Звертайтеся до 4Колеса — допоможемо швидко та вигідно перейти на авто вашої мрії', id: 'ti-final' })}
`;
  return page({ r, canonical: 'trade-in/', current: 'trade-in/', title: 'Trade-In — обмін вашого авто на електромобіль | 4Колеса', description: 'Обміняйте своє авто на новий електромобіль або плагін-гібрид: оцінимо ринкову вартість і зарахуємо її в оплату. Приймаємо бензинові, дизельні, гібридні та електричні авто.', body });
}

/* ---------------- Contacts ---------------- */
export function contactsPage() {
  const r = '../';
  const body = `
<section class="page-hero">
  <div class="container">
    ${breadcrumbs(r, [{ label: 'Контакти' }])}
    <div class="page-hero__row page-hero__row--top">
      <div class="page-hero__copy">
        <h1 class="h1">Контакти</h1>
        <p class="lead">${SALONS.length} автосалонів 4Колеса в Києві, Борисполі, Львові, Харкові та Вінниці. Телефонуйте, пишіть у месенджери або приїжджайте на огляд.</p>
      </div>
      <div class="contact-card">
        <p class="contact-card__title">Єдині номери</p>
        ${SITE.mainPhones.map((p) => `<div class="contact-card__row"><small>${p.label}</small><a href="tel:${p.tel}">${p.text}</a></div>`).join('')}
        <div class="contact-card__row"><small>Email</small><a href="mailto:${SITE.email}">${SITE.email}</a></div>
        <div class="contact-card__row"><small>${SITE.support.label}</small><a href="${SITE.support.telegram}" target="_blank" rel="noopener">${icon('telegram')} Telegram</a></div>
      </div>
    </div>
  </div>
</section>

<section class="section section--tight" aria-label="Список салонів">
  <div class="container">
    <div class="salon-cards">
      ${SALONS.map((s) => `<article class="salon-card" id="${s.id}">
        <div class="salon-card__media">${s.img ? `<img src="${r}assets/img/${s.img}" alt="Автосалон ${esc(s.name)}" width="600" height="300" loading="lazy" decoding="async">` : `<div class="salon-panel__ph">${logoMark()}<span>${s.city}</span></div>`}<span class="salon-card__city">${s.city}</span></div>
        <div class="salon-card__body">
          <h2 class="h3">${esc(s.name)}</h2>
          <p class="salon-panel__addr">${icon('pin')}<span>${esc(s.address)}${s.note ? `<small>${esc(s.note)}</small>` : ''}</span></p>
          <div class="salon-panel__phones">
            <div><small>Відділ продажу</small>${s.sales.map((p) => `<a href="tel:${p.tel}">${p.text}</a>`).join('')}</div>
            ${s.service ? `<div><small>Сервіс</small>${s.service.map((p) => `<a href="tel:${p.tel}">${p.text}</a>`).join('')}</div>` : ''}
          </div>
          ${s.email ? `<p class="salon-card__mail">${icon('mail')}<a href="mailto:${s.email}">${s.email}</a>${s.serviceEmail ? ` · сервіс: <a href="mailto:${s.serviceEmail}">${s.serviceEmail}</a>` : ''}</p>` : ''}
          <div class="msg-row msg-row--sm">
            ${s.telegram ? `<a class="msg msg--tg" href="${s.telegram}" target="_blank" rel="noopener">${icon('telegram')}Telegram</a>` : ''}
            ${s.viber ? `<a class="msg msg--vb" href="viber://chat?number=%2B${s.viber}">${icon('viber')}Viber</a>` : ''}
            ${s.whatsapp ? `<a class="msg msg--wa" href="https://api.whatsapp.com/send?phone=${s.whatsapp}" target="_blank" rel="noopener">${icon('whatsapp')}WhatsApp</a>` : ''}
          </div>
          <div class="salon-card__cta">
            <button class="btn btn--primary btn--sm" type="button" data-lead="visit" data-salon="${esc(s.name.replace('4Колеса ', ''))}">Записатися на огляд</button>
            <a class="btn btn--ghost btn--sm" href="${s.route}" target="_blank" rel="noopener">${icon('route')}Маршрут</a>
          </div>
        </div>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="section section--alt" aria-labelledby="sto-h">
  <div class="container">
    <div class="section-head"><div><p class="eyebrow">Сервіс</p><h2 id="sto-h" class="h2">СТО 4Колеса</h2></div><a class="link-arrow" href="${r}sto/">Послуги та ціни ${icon('arrow')}</a></div>
    <div class="sto-row">
      ${STO.map((s) => `<div class="sto-row__item"><b>${s.city}</b>${s.phones.map((p) => `<a href="tel:${p.tel}">${p.text}</a>`).join('')}${s.telegram ? `<a class="u-green" href="${s.telegram}" target="_blank" rel="noopener">${icon('telegram')} Telegram сервісу</a>` : ''}</div>`).join('')}
    </div>
  </div>
</section>

${salonsBlock(r, { heading: true }).replace('Приїжджайте подивитися авто наживо', 'Карта салонів')}
${finalCta(r, { id: 'kontakty' })}
`;
  return page({ r, canonical: 'kontakty/', current: 'kontakty/', title: 'Контакти автосалонів 4Колеса — Київ, Бориспіль, Львів, Харків, Вінниця', description: 'Адреси, телефони та месенджери автосалонів і СТО 4Колеса у Києві, Борисполі, Львові, Харкові та Вінниці.', body });
}

/* ---------------- Premium ---------------- */
export function premiumPage({ cars }) {
  const r = '../';
  const models = [
    { model: 'LYNK & CO 900', name: 'Lynk & Co 900', img: 'premium-lynk-900.webp' },
    { model: 'DENZA N9', name: 'Denza N9', img: 'premium-denza-n9.webp' },
    { model: 'DENZA N8L', name: 'Denza N8L', img: 'premium-denza-n8l.webp' },
  ].map((m) => {
    const list = cars.filter((c) => c.model === m.model);
    const ex = list.find((c) => c.specs.length) || list[0];
    return { ...m, list, ex, from: list.filter((c) => c.price).length ? Math.min(...list.filter((c) => c.price).map((c) => c.price)) : null };
  });
  const body = `
<section class="page-hero">
  <div class="container">
    ${breadcrumbs(r, [{ label: 'Преміум автомобілі' }])}
    <h1 class="h1">Преміум автомобілі</h1>
    <p class="lead">Флагманські плагін-гібриди Lynk &amp; Co та Denza — нові та з пробігом, у наявності в салонах 4Колеса.</p>
  </div>
</section>
${models.map((m, i) => `<section class="section prem-model${i % 2 ? ' prem-model--rev' : ''}" aria-labelledby="pm-${i}">
  <div class="container prem-model__grid">
    <figure class="prem-model__img"><img src="${r}assets/img/${m.img}" alt="${esc(m.name)}" width="600" height="400" loading="${i ? 'lazy' : 'eager'}" decoding="async"></figure>
    <div class="prem-model__copy">
      <p class="eyebrow">${m.list.length} ${m.list.length === 1 ? 'пропозиція' : m.list.length < 5 ? 'пропозиції' : 'пропозицій'}</p>
      <h2 id="pm-${i}" class="h2">${esc(m.name)}</h2>
      ${m.from ? `<p class="prem-model__price">від <b>${fmt.usd(m.from)}</b> з ПДВ</p>` : ''}
      ${m.ex ? `<ul class="prem-model__facts">
        ${m.ex.rangeLabel ? `<li><small>Запас ходу</small><b>${esc(m.ex.rangeLabel)}</b></li>` : ''}
        ${m.ex.battery ? `<li><small>Батарея</small><b>${String(m.ex.battery).replace('.', ',')} кВт·год</b></li>` : ''}
        ${m.ex.power ? `<li><small>Потужність${/\//.test(m.ex.power) ? ', кВт / к.с.' : ''}</small><b>${esc(m.ex.power)}</b></li>` : ''}
        ${m.ex.drive ? `<li><small>Привід</small><b>${esc(m.ex.drive)}</b></li>` : ''}
      </ul>` : ''}
      <div class="btn-row">
        <a class="btn btn--primary" href="${r}${m.list.some((c) => c.kind === 'new') ? 'novi-avtomobili' : 'avtomobili-s-probigom'}/?model=${encodeURIComponent(m.model)}">Переглянути в каталозі ${icon('arrow')}</a>
        <button class="btn btn--ghost" type="button" data-lead="visit" data-car="${esc(m.name)}">Записатися на огляд</button>
      </div>
    </div>
  </div>
  ${m.list.length ? `<div class="container"><div class="car-grid">${m.list.slice(0, 4).map((c) => carCard(c, r)).join('')}</div></div>` : ''}
</section>`).join('')}
${finalCta(r, { title: 'Підберемо преміум-авто під ваші задачі', id: 'prem' })}
`;
  return page({ r, canonical: 'premium-auto/', current: 'premium-auto/', title: 'Преміум автомобілі Lynk & Co 900, Denza N9, Denza N8L | 4Колеса', description: 'Флагманські плагін-гібриди Lynk & Co 900, Denza N9 та Denza N8L в наявності у 4Колеса. Ціни з ПДВ, огляд у салоні, Trade-In.', body });
}

/* ---------------- Blog ---------------- */
export function blogPage(blog) {
  const r = '../';
  const [first, ...rest] = blog;
  const body = `
<section class="page-hero">
  <div class="container">
    ${breadcrumbs(r, [{ label: 'Блог' }])}
    <h1 class="h1">Блог 4Колеса</h1>
    <p class="lead">Огляди електромобілів і гібридів, порівняння та практичні поради щодо вибору, зарядки й обслуговування.</p>
  </div>
</section>
<section class="section section--tight">
  <div class="container">
    <article class="post-feature">
      <a class="post-feature__media" href="${r}${first.slug}/" tabindex="-1" aria-hidden="true"><img src="${esc(first.img)}" alt="" width="600" height="400" loading="eager" decoding="async"></a>
      <div class="post-feature__body">
        <p class="post-card__meta"><time datetime="${first.date}">${fmt.date(first.date)}</time><span>${first.minutes} хв читання</span></p>
        <h2 class="h2"><a href="${r}${first.slug}/">${esc(first.title)}</a></h2>
        <p>${esc(first.excerpt.slice(0, 260))}</p>
        <a class="link-arrow" href="${r}${first.slug}/">Читати статтю ${icon('arrow')}</a>
      </div>
    </article>
    <div class="post-grid post-grid--4">${rest.map((p) => postCard(p, r)).join('')}</div>
  </div>
</section>
${finalCta(r, { id: 'blog' })}
`;
  return page({ r, canonical: 'blog/', current: 'blog/', title: 'Блог про електромобілі та гібриди — огляди й поради | 4Колеса', description: 'Огляди BYD, Zeekr, Denza, Li Auto, Mazda, Geely та інших авто, порівняння плагін-гібридів і поради щодо вибору електромобіля.', body });
}

export function postPage(p, blog, cars) {
  const r = '../';
  const idx = blog.indexOf(p);
  const more = blog.filter((x) => x !== p).slice(0, 3);
  // related cars: match a brand mentioned in the title
  const t = p.title.toUpperCase();
  const brand = [...new Set(cars.map((c) => c.brand))].find((b) => t.includes(b.split(' ')[0]));
  const rel = brand ? cars.filter((c) => c.brand === brand && c.img).slice(0, 4) : [];
  const body = `
<article class="post">
  <header class="post__head">
    <div class="container container--narrow">
      ${breadcrumbs(r, [{ href: 'blog/', label: 'Блог' }, { label: p.title }])}
      <p class="post-card__meta"><time datetime="${p.date}">${fmt.date(p.date)}</time><span>${p.minutes} хв читання</span></p>
      <h1 class="h1">${esc(p.title)}</h1>
    </div>
  </header>
  ${p.img ? `<div class="container container--narrow"><img class="post__cover" src="${esc(p.img)}" alt="${esc(p.title)}" width="600" height="400" fetchpriority="high" decoding="async"></div>` : ''}
  <div class="container container--narrow">
    <div class="prose">${p.html}</div>
    <aside class="post-cta">
      <div><b>Хочете таке авто?</b><span>Підберемо варіанти з наявних і тих, що в дорозі.</span></div>
      <button class="btn btn--primary" type="button" data-lead="pick">Отримати підбірку</button>
    </aside>
  </div>
</article>
${rel.length ? `<section class="section section--alt" aria-labelledby="rel-h"><div class="container"><div class="section-head"><div><p class="eyebrow">У наявності</p><h2 id="rel-h" class="h2">${esc(brand)} у каталозі 4Колеса</h2></div></div><div class="car-grid">${rel.map((c) => carCard(c, r)).join('')}</div></div></section>` : ''}
<section class="section" aria-labelledby="more-h"><div class="container"><div class="section-head"><h2 id="more-h" class="h2">Читайте також</h2><a class="link-arrow" href="${r}blog/">Усі статті ${icon('arrow')}</a></div><div class="post-grid">${more.map((x) => postCard(x, r)).join('')}</div></div></section>
`;
  return page({
    r, canonical: `${p.slug}/`, current: 'blog/', title: `${p.title} | Блог 4Колеса`, description: p.excerpt.slice(0, 158), image: p.img, body,
    jsonld: { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, datePublished: p.date, image: p.img, publisher: { '@type': 'Organization', name: '4Колеса' } },
  });
}

/* ---------------- Privacy ---------------- */
export function privacyPage(html) {
  const r = '../';
  const body = `
<section class="page-hero"><div class="container container--narrow">${breadcrumbs(r, [{ label: 'Політика конфіденційності' }])}<h1 class="h1">Політика конфіденційності</h1></div></section>
<section class="section section--tight"><div class="container container--narrow"><div class="prose">${html}</div></div></section>`;
  return page({ r, canonical: 'polityka-konfidenczialnosti/', title: 'Політика конфіденційності | 4Колеса', description: 'Порядок збору, використання та зберігання персональних даних користувачів сайту 4Колеса.', body });
}

/* ---------------- 404 & redirects ---------------- */
export function notFoundPage(base = '/') {
  // 404 is served for any depth, so it uses absolute paths from the site base
  const r = base;
  const body = `<section class="nf"><div class="container nf__inner">
    <span class="nf__code" aria-hidden="true">404</span>
    <h1 class="h1">Сторінку не знайдено</h1>
    <p class="lead">Можливо, авто вже продано або посилання застаріло. Перегляньте актуальний каталог.</p>
    <div class="btn-row"><a class="btn btn--primary btn--lg" href="${r}novi-avtomobili/">Нові авто</a><a class="btn btn--ghost btn--lg" href="${r}avtomobili-s-probigom/">З пробігом</a><a class="btn btn--ghost btn--lg" href="${r}">На головну</a></div>
  </div></section>`;
  return page({ r, canonical: '404', title: 'Сторінку не знайдено | 4Колеса', description: 'Сторінку не знайдено.', body }).replace('<head>', '<head>\n<meta name="robots" content="noindex">');
}

export const redirectPage = (to, rel) => `<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><title>Переадресація…</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE.url}/${to}"><meta http-equiv="refresh" content="0; url=${rel}${to}"></head><body><p><a href="${rel}${to}">Перейти</a></p><script>location.replace(${JSON.stringify(rel + to)}+location.search+location.hash)</script></body></html>`;
