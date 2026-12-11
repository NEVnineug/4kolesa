import { page, icon, carCard, esc, breadcrumbs, tablo } from '../lib/ui.mjs';
import { fmt } from '../lib/data.mjs';
import { finalCta } from './home.mjs';

export function catalogPage({ kind, cars, stats }) {
  const r = '../';
  const isNew = kind === 'new';
  const list = cars.filter((c) => c.kind === kind);
  const slug = isNew ? 'novi-avtomobili/' : 'avtomobili-s-probigom/';
  const title = isNew ? 'Нові автомобілі' : 'Автомобілі з пробігом';
  const brands = [...new Set(list.map((c) => c.brand))].sort().map((b) => ({ b, n: list.filter((c) => c.brand === b).length }));
  const prices = list.filter((c) => c.price).map((c) => c.price);
  const units = list.reduce((s, c) => s + c.units, 0);
  const evN = list.filter((c) => c.type === 'ev').length;

  const body = `
<section class="page-hero page-hero--catalog">
  <div class="container">
    ${breadcrumbs(r, [{ label: title }])}
    <div class="page-hero__row">
      <div>
        <h1 class="h1">${title}</h1>
        <p class="lead">${isNew
          ? 'Електромобілі та плагін-гібриди 2024–2026 років — у наявності та в дорозі. Ціни в доларах США з ПДВ.'
          : 'Перевірені електромобілі та плагін-гібриди з невеликим пробігом. Ціни в доларах США з ПДВ.'}</p>
      </div>
      <div class="page-hero__board">${tablo(units)}<span>${isNew ? 'нових авто<br>у каталозі' : 'авто<br>з пробігом'}</span></div>
    </div>
  </div>
</section>

<section class="catalog" data-catalog data-kind="${kind}" data-root="${r}">
  <div class="container catalog__layout">
    <aside class="filters" id="filters" data-filters aria-label="Фільтри">
      <div class="filters__head">
        <b>Фільтри</b>
        <button class="filters__close" type="button" aria-label="Закрити фільтри" data-filters-close>${icon('close')}</button>
      </div>
      <form class="filters__form" data-filter-form>
        <div class="filters__group">
          <label class="search-field">${icon('search')}<input type="search" name="q" placeholder="Модель, комплектація, колір" aria-label="Пошук за назвою"></label>
        </div>
        <fieldset class="filters__group">
          <legend>Тип</legend>
          <div class="chips chips--fill">
            <label class="chip"><input type="radio" name="type" value="" checked><span>Усі</span></label>
            <label class="chip"><input type="radio" name="type" value="ev"><span>${icon('bolt')}EV <em>${evN}</em></span></label>
            <label class="chip"><input type="radio" name="type" value="phev"><span>PHEV <em>${list.length - evN}</em></span></label>
          </div>
        </fieldset>
        <fieldset class="filters__group">
          <legend>Наявність</legend>
          <label class="check"><input type="checkbox" name="status" value="stock"><span>В наявності</span><em>${list.filter((c) => c.status.code === 'stock').length}</em></label>
          <label class="check"><input type="checkbox" name="status" value="transit"><span>В дорозі</span><em>${list.filter((c) => c.status.code === 'transit').length}</em></label>
        </fieldset>
        <div class="filters__group">
          <label class="filters__label" for="f-brand">Марка</label>
          <select id="f-brand" name="brand"><option value="">Усі марки</option>${brands.map(({ b, n }) => `<option value="${esc(b)}">${esc(b)} (${n})</option>`).join('')}</select>
          <label class="filters__label" for="f-model">Модель</label>
          <select id="f-model" name="model" disabled><option value="">Усі моделі</option></select>
        </div>
        <fieldset class="filters__group">
          <legend>Ціна, $</legend>
          <div class="range-inputs">
            <input type="number" name="min" inputmode="numeric" placeholder="від ${fmt.int(Math.min(...prices))}" aria-label="Ціна від" step="500" min="0">
            <span aria-hidden="true">—</span>
            <input type="number" name="max" inputmode="numeric" placeholder="до ${fmt.int(Math.max(...prices))}" aria-label="Ціна до" step="500" min="0">
          </div>
        </fieldset>
        <fieldset class="filters__group">
          <legend>Привід</legend>
          <div class="chips chips--fill">
            <label class="chip"><input type="radio" name="drive" value="" checked><span>Будь-який</span></label>
            <label class="chip"><input type="radio" name="drive" value="awd"><span>Повний</span></label>
            <label class="chip"><input type="radio" name="drive" value="2wd"><span>Моно</span></label>
          </div>
        </fieldset>
        ${!isNew ? `<div class="filters__group">
          <label class="filters__label" for="f-mil">Пробіг до, км</label>
          <select id="f-mil" name="mileage"><option value="">Будь-який</option>${[5000, 10000, 20000, 30000, 50000].map((v) => `<option value="${v}">${fmt.int(v)} км</option>`).join('')}</select>
        </div>` : ''}
        <div class="filters__actions">
          <button class="btn btn--ghost btn--block" type="reset">Скинути</button>
          <button class="btn btn--primary btn--block filters__apply" type="button" data-filters-close>Показати <span data-count-btn>${list.length}</span></button>
        </div>
      </form>
      <div class="filters__help">
        <p><b>Не знайшли потрібне авто?</b> Менеджер підбере варіанти, зокрема з тих, що ще в дорозі.</p>
        <button class="btn btn--ghost btn--sm" type="button" data-lead="pick">Залишити запит</button>
      </div>
    </aside>

    <div class="results">
      <div class="results__bar">
        <p class="results__count" aria-live="polite"><b data-count>${list.length}</b> <span data-count-word>пропозицій</span></p>
        <div class="results__tools">
          <button class="btn btn--ghost btn--sm results__filter-btn" type="button" data-filters-open aria-controls="filters">${icon('filter')}Фільтри <span class="dot" data-filter-dot hidden></span></button>
          <label class="sort"><span class="visually-hidden">Сортування</span>
            <select name="sort" data-sort>
              <option value="">Спочатку новіші</option>
              <option value="price-asc">Спочатку дешевші</option>
              <option value="price-desc">Спочатку дорожчі</option>
              <option value="range-desc">Більший запас ходу</option>
              ${!isNew ? '<option value="mileage-asc">Менший пробіг</option>' : ''}
            </select>
          </label>
        </div>
      </div>
      <div class="active-chips" data-active-chips></div>
      <div class="car-grid car-grid--3" data-grid>
        ${list.slice(0, 12).map((c, i) => carCard(c, r, { eager: i < 3 })).join('')}
      </div>
      <div class="results__empty" data-empty hidden>
        <h2>Нічого не знайдено</h2>
        <p>Спробуйте змінити фільтри — або залиште запит, і менеджер підбере схожі варіанти.</p>
        <div class="btn-row"><button class="btn btn--ghost" type="button" data-reset>Скинути фільтри</button><button class="btn btn--primary" type="button" data-lead="pick">Підібрати з менеджером</button></div>
      </div>
      <div class="results__more"><button class="btn btn--ghost btn--lg" type="button" data-more hidden>Показати ще</button></div>
    </div>
  </div>
</section>

${finalCta(r, { title: 'Не знайшли своє авто? Підберемо', id: 'cat' })}
`;
  return page({
    r, canonical: slug, current: slug,
    title: `${title} — електромобілі та плагін-гібриди | 4Колеса`,
    description: isNew
      ? `Купити новий електромобіль або плагін-гібрид: ${units} авто в каталозі 4Колеса. BYD, Audi, Mazda, Geely, Zeekr, Denza та інші. Ціни з ПДВ, кредит, Trade-In.`
      : `Електромобілі та плагін-гібриди з пробігом: ${list.length} пропозицій у 4Колеса. Фото, пробіг, запас ходу, ціни з ПДВ. Trade-In та огляд у салоні.`,
    body, extraScripts: ['catalog'],
  });
}
