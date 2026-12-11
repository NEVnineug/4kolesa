/* Catalog: filters, sorting, URL state, incremental rendering */
(() => {
  const FK = window.FK; if (!FK) return;
  const wrap = FK.$('[data-catalog]'); if (!wrap) return;
  const KIND = wrap.dataset.kind;
  const R = FK.ROOT;
  const form = FK.$('[data-filter-form]', wrap);
  const grid = FK.$('[data-grid]', wrap);
  const countEl = FK.$('[data-count]', wrap), countWord = FK.$('[data-count-word]', wrap), countBtn = FK.$('[data-count-btn]', wrap);
  const more = FK.$('[data-more]', wrap), empty = FK.$('[data-empty]', wrap);
  const chipsEl = FK.$('[data-active-chips]', wrap), sortSel = FK.$('[data-sort]', wrap);
  const panel = FK.$('[data-filters]', wrap), dot = FK.$('[data-filter-dot]', wrap);
  const PAGE = 12;
  let all = [], list = [], shown = 0;

  const ICON = (n) => FK.$(`svg.i-${n}`)?.outerHTML || '';
  const icons = {};
  const ic = (n) => (icons[n] = icons[n] || ICON(n));
  ['range', 'battery', 'gauge', 'cog', 'car', 'bolt', 'chat', 'close'].forEach(ic); // cache before the grid is re-rendered

  function card(c) {
    const href = `${R}cars/${c.s}/`;
    const st = c.st === 'stock' ? '<span class="badge badge--stock">В наявності</span>' : c.st === 'transit' ? `<span class="badge badge--transit">${FK.esc(c.sl)}</span>` : '';
    const specs = [
      c.r ? `<li>${ic('range')}<span>${c.r.toLocaleString('uk-UA').replace(/ /g, ' ')} км</span></li>` : '',
      c.bt ? `<li>${ic('battery')}<span>${String(c.bt).replace('.', ',')} кВт·год</span></li>` : '',
      c.k === 'used' && c.mi != null ? `<li>${ic('gauge')}<span>${c.mi.toLocaleString('uk-UA').replace(/ /g, ' ')} км</span></li>` : (c.awd ? `<li>${ic('cog')}<span>4WD</span></li>` : ''),
    ].join('');
    return `<article class="car-card">
  <a class="car-card__media" href="${href}" tabindex="-1" aria-hidden="true">
    ${c.i ? `<img src="${FK.esc(c.i)}" alt="" width="600" height="400" loading="lazy" decoding="async">` : `<span class="car-card__noimg">${ic('car')}</span>`}
    <span class="car-card__badges"><span class="badge badge--${c.ty}">${c.ty === 'ev' ? ic('bolt') + 'EV' : 'PHEV'}</span>${st}</span>
  </a>
  <div class="car-card__body">
    <h3 class="car-card__title"><a href="${href}">${FK.esc(c.n)}</a></h3>
    <p class="car-card__trim">${c.y ? `<span>${c.y}</span>` : ''}${FK.esc(c.tr)}</p>
    <ul class="car-card__specs">${specs}</ul>
    <div class="car-card__foot">
      <div class="car-card__price">${c.p ? `<b>${FK.usd(c.p)}</b><small>з ПДВ</small>${c.cr ? `<small class="car-card__credit">Кредит: ${FK.esc(c.cr)}/міс</small>` : ''}` : '<b class="u-dim">Ціна за запитом</b><small>уточніть у менеджера</small>'}</div>
      <button class="icon-btn" type="button" aria-label="Запитати про ${FK.esc(c.n)}" data-lead="car" data-car="${FK.esc(c.t)}" data-car-img="${FK.esc(c.i || '')}" data-car-price="${c.p ? FK.usd(c.p) : ''}">${ic('chat')}</button>
    </div>
  </div>
</article>`;
  }
  const ctaCard = () => `<div class="cta-card"><div><b>Не бачите потрібне авто?</b><span>Підберемо варіанти з наявних і тих, що вже в дорозі.</span></div><button class="btn btn--primary" type="button" data-lead="pick">Підібрати з менеджером</button></div>`;

  /* ---------- state ---------- */
  const state = () => {
    const fd = new FormData(form);
    return {
      q: (fd.get('q') || '').trim().toLowerCase(), type: fd.get('type') || '', status: fd.getAll('status'),
      brand: fd.get('brand') || '', model: fd.get('model') || '', min: +fd.get('min') || 0, max: +fd.get('max') || 0,
      drive: fd.get('drive') || '', mileage: +fd.get('mileage') || 0, sort: sortSel.value,
    };
  };
  function applyParams() {
    const p = new URLSearchParams(location.search);
    const set = (name, v) => {
      const els = form.querySelectorAll(`[name="${name}"]`);
      els.forEach((el) => {
        if (el.type === 'radio') el.checked = el.value === v;
        else if (el.type === 'checkbox') el.checked = v.split(',').includes(el.value);
        else el.value = v;
      });
    };
    ['q', 'type', 'brand', 'min', 'max', 'drive', 'mileage'].forEach((k) => p.has(k) && set(k, p.get(k)));
    if (p.has('status')) set('status', p.get('status'));
    if (p.has('sort')) sortSel.value = p.get('sort');
    return p.get('model') || '';
  }
  function writeParams(s) {
    const p = new URLSearchParams();
    if (s.q) p.set('q', s.q); if (s.type) p.set('type', s.type); if (s.status.length) p.set('status', s.status.join(','));
    if (s.brand) p.set('brand', s.brand); if (s.model) p.set('model', s.model);
    if (s.min) p.set('min', s.min); if (s.max) p.set('max', s.max); if (s.drive) p.set('drive', s.drive);
    if (s.mileage) p.set('mileage', s.mileage); if (s.sort) p.set('sort', s.sort);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
  }
  function fillModels(brand, keep) {
    const sel = form.model;
    const models = [...new Set(all.filter((c) => (!brand || c.b === brand) && c.m).map((c) => c.m))].sort();
    sel.innerHTML = '<option value="">Усі моделі</option>' + models.map((m) => `<option value="${FK.esc(m)}">${FK.esc(m)} (${all.filter((c) => c.m === m).length})</option>`).join('');
    sel.disabled = !models.length;
    if (keep && models.includes(keep)) sel.value = keep;
  }

  function filter(s) {
    let r = all.filter((c) =>
      (!s.type || c.ty === s.type) &&
      (!s.status.length || s.status.includes(c.st)) &&
      (!s.brand || c.b === s.brand) && (!s.model || c.m === s.model) &&
      (!s.min || (c.p && c.p >= s.min)) && (!s.max || (c.p && c.p <= s.max)) &&
      (!s.drive || (s.drive === 'awd' ? c.awd === true : c.awd === false)) &&
      (!s.mileage || (c.mi != null && c.mi <= s.mileage)) &&
      (!s.q || c.t.toLowerCase().includes(s.q)));
    const by = {
      'price-asc': (a, b) => (a.p || 1e9) - (b.p || 1e9),
      'price-desc': (a, b) => (b.p || 0) - (a.p || 0),
      'range-desc': (a, b) => (b.r || 0) - (a.r || 0),
      'mileage-asc': (a, b) => (a.mi ?? 1e9) - (b.mi ?? 1e9),
    }[s.sort];
    if (by) r = r.slice().sort(by);
    return r;
  }

  function renderChips(s) {
    const chips = [];
    const add = (label, clear) => chips.push({ label, clear });
    if (s.q) add(`«${s.q}»`, () => { form.q.value = ''; });
    if (s.type) add(s.type === 'ev' ? 'Електромобілі' : 'Плагін-гібриди', () => { form.querySelector('[name=type][value=""]').checked = true; });
    s.status.forEach((v) => add(v === 'stock' ? 'В наявності' : 'В дорозі', () => { form.querySelector(`[name=status][value=${v}]`).checked = false; }));
    if (s.brand) add(s.brand, () => { form.brand.value = ''; form.model.value = ''; fillModels(''); });
    if (s.model) add(s.model, () => { form.model.value = ''; });
    if (s.min) add(`від ${FK.usd(s.min)}`, () => { form.min.value = ''; });
    if (s.max) add(`до ${FK.usd(s.max)}`, () => { form.max.value = ''; });
    if (s.drive) add(s.drive === 'awd' ? 'Повний привід' : 'Монопривід', () => { form.querySelector('[name=drive][value=""]').checked = true; });
    if (s.mileage) add(`пробіг до ${s.mileage.toLocaleString('uk-UA')} км`, () => { form.mileage.value = ''; });
    chipsEl.innerHTML = chips.map((c, i) => `<button type="button" class="active-chip" data-i="${i}">${FK.esc(c.label)}${ic('close')}</button>`).join('')
      + (chips.length > 1 ? '<button type="button" class="active-chip active-chip--clear" data-reset>Скинути все</button>' : '');
    chipsEl._chips = chips;
    dot.hidden = !chips.length;
  }
  chipsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.active-chip[data-i]'); if (!b) return;
    chipsEl._chips[+b.dataset.i].clear(); run();
  });

  function renderMore() {
    const next = list.slice(shown, shown + PAGE);
    let html = '';
    next.forEach((c, i) => { html += card(c); if (shown + i === 5 && list.length > 8) html += ctaCard(); });
    grid.insertAdjacentHTML('beforeend', html);
    const added = [...grid.children].slice(-next.length - (html.includes('cta-card') ? 1 : 0));
    FK.reveal && FK.reveal(added.filter((el) => el.classList.contains('car-card')));
    shown += next.length;
    more.hidden = shown >= list.length;
    more.textContent = `Показати ще ${Math.min(PAGE, list.length - shown)} з ${list.length - shown}`;
  }
  function run({ keepScroll = true } = {}) {
    const s = state();
    list = filter(s);
    shown = 0; grid.innerHTML = '';
    renderMore();
    const n = list.length;
    countEl.textContent = n; countBtn.textContent = n;
    countWord.textContent = FK.plural(n, 'пропозиція', 'пропозиції', 'пропозицій');
    empty.hidden = n > 0; grid.hidden = n === 0;
    renderChips(s); writeParams(s);
    if (!keepScroll) wrap.scrollIntoView({ behavior: 'smooth' });
  }

  /* ---------- events ---------- */
  let tId;
  form.addEventListener('input', (e) => {
    if (e.target.name === 'q' || e.target.type === 'number') { clearTimeout(tId); tId = setTimeout(run, 250); }
  });
  form.addEventListener('change', (e) => {
    if (e.target.name === 'brand') fillModels(e.target.value);
    if (e.target.name !== 'q' && e.target.type !== 'number') run();
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('reset', () => setTimeout(() => { fillModels(''); run(); }, 0));
  sortSel.addEventListener('change', () => run());
  more.addEventListener('click', renderMore);
  wrap.addEventListener('click', (e) => { if (e.target.closest('[data-reset]')) { form.reset(); } });

  const openF = () => { panel.classList.add('is-open'); document.body.classList.add('filters-open'); };
  const closeF = () => { panel.classList.remove('is-open'); document.body.classList.remove('filters-open'); };
  FK.$$('[data-filters-open]', wrap).forEach((b) => b.addEventListener('click', openF));
  FK.$$('[data-filters-close]', wrap).forEach((b) => b.addEventListener('click', closeF));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeF(); });

  /* ---------- init ---------- */
  FK.cars().then((data) => {
    all = data.filter((c) => c.k === KIND);
    const model = applyParams();
    fillModels(form.brand.value, model);
    if (model && !form.brand.value) { // model link without brand
      const b = all.find((c) => c.m === model); if (b) { form.brand.value = b.b; fillModels(b.b, model); }
    }
    run();
  }).catch(() => { more.hidden = true; });
})();
