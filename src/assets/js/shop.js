/* Service / parts / accessories: search, categories, incremental list, item → order modal */
(() => {
  const FK = window.FK; if (!FK) return;
  const wrap = FK.$('[data-shop]'); if (!wrap) return;
  const slug = wrap.dataset.shop;
  const meta = JSON.parse(FK.$('[data-shop-meta]', wrap).textContent);
  const box = FK.$('[data-items]', wrap), q = FK.$('[data-shop-q]', wrap);
  const more = FK.$('[data-more]', wrap), empty = FK.$('[data-empty]', wrap);
  const countEl = FK.$('[data-count]', wrap), countWord = FK.$('[data-count-word]', wrap);
  const PAGE = 24;
  let all = [], list = [], shown = 0;

  const html = (o, k) => `<article class="item" data-k="${k}">
  <div class="item__media">${o.i ? `<img src="${FK.esc(o.i)}" alt="${FK.esc(o.t)}" width="300" height="300" loading="lazy" decoding="async">` : `<span class="item__ph">${meta.iconSvg}</span>`}</div>
  <div class="item__body">
    ${o.m ? `<span class="item__meta">${FK.esc(o.m)}${o.n ? ` · № ${FK.esc(o.n)}` : ''}</span>` : (o.c ? `<span class="item__meta">${FK.esc(o.c)}</span>` : '')}
    <h3 class="item__title">${FK.esc(o.t)}</h3>
    ${o.s ? `<span class="item__sku">Арт. ${FK.esc(o.s)}</span>` : ''}
  </div>
  <div class="item__foot">
    <b class="item__price">${o.p ? FK.uah(o.p) : 'Ціна за запитом'}</b>
    <button class="btn btn--sm btn--ghost item__btn" type="button" data-item>${meta.verb}</button>
  </div>
</article>`;

  const norm = (s) => s.toLowerCase().replace(/[\s.\-_/]+/g, '');
  function run() {
    const term = norm(q.value.trim());
    const cat = (wrap.querySelector('[name=cat]:checked') || {}).value || '';
    list = all.map((o, k) => [o, k]).filter(([o]) => (!cat || o.c === cat) && (!term || norm(`${o.t} ${o.m || ''} ${o.n || ''} ${o.s || ''} ${o.c}`).includes(term)));
    shown = 0; box.innerHTML = ''; renderMore();
    const n = list.length;
    countEl.textContent = n; countWord.textContent = FK.plural(n, 'позиція', 'позиції', 'позицій');
    empty.hidden = n > 0;
  }
  function renderMore() {
    const next = list.slice(shown, shown + PAGE);
    box.insertAdjacentHTML('beforeend', next.map(([o, k]) => html(o, k)).join(''));
    shown += next.length;
    more.hidden = shown >= list.length;
    more.textContent = `Показати ще ${Math.min(PAGE, list.length - shown)} з ${list.length - shown}`;
  }

  // item → order modal with the item details
  box.addEventListener('click', (e) => {
    const el = e.target.closest('.item'); if (!el) return;
    if (e.target.closest('a')) return;
    const k = el.dataset.k != null ? +el.dataset.k : [...box.children].indexOf(el);
    const o = all[k] || {};
    FK.openLead(meta.lead, {
      car: o.t || FK.$('.item__title', el).textContent,
      img: o.i || '', price: o.p ? FK.uah(o.p) : '',
      desc: o.d ? o.d.slice(0, 420) + (o.d.length > 420 ? '…' : '') : (o.m ? `Сумісність: ${o.m}${o.n ? `. Номер за каталогом: ${o.n}` : ''}` : ''),
    });
  });

  let t;
  q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 200); });
  wrap.addEventListener('change', (e) => { if (e.target.name === 'cat') run(); });
  more.addEventListener('click', renderMore);

  fetch(FK.ROOT + `assets/data/${slug}.json`).then((r) => r.json()).then((d) => {
    all = d;
    // server-rendered items map 1:1 to the first entries
    FK.$$('.item', box).forEach((el, k) => { el.dataset.k = k; });
    list = all.map((o, k) => [o, k]); shown = Math.min(PAGE, all.length);
    more.hidden = shown >= all.length;
    more.textContent = `Показати ще ${Math.min(PAGE, all.length - shown)} з ${all.length - shown}`;
    if (q.value) run();
  });
})();
