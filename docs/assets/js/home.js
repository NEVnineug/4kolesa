/* Home: quick search with a live result count */
(() => {
  const FK = window.FK; if (!FK) return;
  const form = FK.$('[data-quick]'); if (!form) return;
  const label = FK.$('[data-quick-label]', form);
  const brandSel = form.brand;
  let cars = [];
  const update = () => {
    const kind = form.kind.value;
    form.action = FK.ROOT + (kind === 'used' ? 'avtomobili-s-probigom/' : 'novi-avtomobili/');
    const type = form.type.value, brand = brandSel.value, max = +form.max.value || 0;
    if (!cars.length) return;
    // keep only brands that exist for the chosen condition
    const avail = new Set(cars.filter((c) => c.k === kind).map((c) => c.b));
    [...brandSel.options].forEach((o) => { if (o.value) o.hidden = !avail.has(o.value); });
    if (brand && !avail.has(brand)) brandSel.value = '';
    const n = cars.filter((c) => c.k === kind && (!type || c.ty === type) && (!brandSel.value || c.b === brandSel.value) && (!max || (c.p && c.p <= max))).length;
    label.textContent = n ? `Показати ${n} ${FK.plural(n, 'авто', 'авто', 'авто')}` : 'Немає збігів — підберемо з менеджером';
    form.dataset.empty = n ? '' : '1';
  };
  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => {
    // drop empty params & the "kind" param (it is encoded in the URL)
    e.preventDefault();
    if (form.dataset.empty === '1') { FK.openLead('pick'); return; }
    const p = new URLSearchParams();
    ['type', 'brand', 'max'].forEach((k) => form[k].value && p.set(k, form[k].value));
    location.href = form.action + (p.toString() ? '?' + p : '');
  });
  FK.cars().then((d) => { cars = d; update(); });
  update();
})();
