/* 4Колеса — shared UI: header, menus, lead modal & forms, tabs, reveal, lightbox */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  root.classList.add('js');
  const ROOT = root.dataset.root || '';
  const CFG = window.FK_CONFIG || {};
  const FK = (window.FK = window.FK || {});
  FK.$ = $; FK.$$ = $$; FK.ROOT = ROOT;

  /* ---------- helpers ---------- */
  FK.plural = (n, one, few, many) => {
    const a = Math.abs(n) % 100, b = a % 10;
    if (a > 10 && a < 20) return many;
    if (b > 1 && b < 5) return few;
    if (b === 1) return one;
    return many;
  };
  FK.usd = (n) => n == null ? '' : n.toLocaleString('uk-UA').replace(/ /g, ' ') + ' $';
  FK.uah = (n) => n == null ? '' : n.toLocaleString('uk-UA').replace(/ /g, ' ') + ' грн';
  FK.esc = (s = '') => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let carsPromise;
  FK.cars = () => (carsPromise = carsPromise || fetch(ROOT + 'assets/data/cars.json').then((r) => r.json()));

  const toastEl = $('[data-toast]');
  FK.toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add('is-on');
    clearTimeout(FK._t); FK._t = setTimeout(() => toastEl.classList.remove('is-on'), 3200);
  };

  /* ---------- header ---------- */
  const header = $('[data-header]');
  const onScroll = () => header && header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // desktop submenu (hover via CSS, click/keyboard via JS)
  $$('.nav__item--has-sub').forEach((item) => {
    const btn = $('button', item);
    const set = (open) => { item.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', open); };
    btn.addEventListener('click', () => set(!item.classList.contains('is-open')));
    item.addEventListener('mouseleave', () => set(false));
    item.addEventListener('keydown', (e) => { if (e.key === 'Escape') { set(false); btn.focus(); } });
    item.addEventListener('focusout', (e) => { if (!item.contains(e.relatedTarget)) set(false); });
  });

  // generic dropdown with an outside-click close
  function dropdown(wrap, btnSel, panelSel) {
    if (!wrap) return;
    const btn = $(btnSel, wrap), panel = $(panelSel, wrap);
    const set = (open) => { panel.hidden = !open; btn.setAttribute('aria-expanded', open); };
    btn.addEventListener('click', (e) => { e.stopPropagation(); set(panel.hidden); });
    document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) set(false); });
    wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape') { set(false); btn.focus(); } });
  }
  dropdown($('[data-dropdown]'), '.phones__toggle', '.phones__panel');
  dropdown($('[data-fab]'), '.fab__btn', '.fab__panel');

  // mobile menu
  const burger = $('[data-burger]'), mm = $('#mobile-menu');
  const setMenu = (open) => {
    if (!burger) return;
    burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    mm.hidden = !open; document.body.classList.toggle('menu-open', open);
  };
  burger && burger.addEventListener('click', () => setMenu(mm.hidden));
  mm && mm.addEventListener('click', (e) => { if (e.target.closest('a,[data-lead]')) setMenu(false); });
  addEventListener('resize', () => { if (innerWidth > 1080 && mm && !mm.hidden) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mm && !mm.hidden) { setMenu(false); burger.focus(); } });

  /* ---------- tabs ---------- */
  function tabs(list, tabSel, onChange) {
    const btns = $$(tabSel, list);
    const select = (b, focus) => {
      btns.forEach((x) => {
        const on = x === b;
        x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
        const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on;
      });
      if (focus) b.focus();
      onChange && onChange(b);
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => select(b));
      b.addEventListener('keydown', (e) => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); select(btns[(i + d + btns.length) % btns.length], true); }
      });
    });
    return select;
  }
  $$('[data-tabs-simple]').forEach((l) => tabs(l, '[role=tab]'));
  $$('[data-tabs]').forEach((wrap) => {
    const select = tabs($('[role=tablist]', wrap), '[role=tab]');
    const hash = location.hash.slice(1);
    const pre = hash && $(`[data-hash="${hash}"]`, wrap);
    if (pre) select(pre);
  });
  // lazy map
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-map]'); if (!b) return;
    const media = b.parentElement;
    media.innerHTML = `<iframe src="${b.dataset.map}" title="Карта" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
  });

  /* ---------- lead modal ---------- */
  const modal = $('[data-modal]');
  const CONTEXTS = {
    pick: { eyebrow: 'Консультація', title: 'Підберемо авто під ваш бюджет', sub: 'Менеджер зв’яжеться з вами, підбере варіанти з наявних авто та тих, що в дорозі, і розрахує вартість.', btn: 'Отримати підбірку', f: ['interest', 'city'], subject: 'Підбір авто' },
    car: { eyebrow: 'Запит про авто', title: 'Дізнатися більше про це авто', sub: 'Менеджер підтвердить наявність, ціну та умови кредиту або Trade-In.', btn: 'Надіслати запит', f: ['city'], subject: 'Запит про авто' },
    visit: { eyebrow: 'Запис на огляд', title: 'Записатися на огляд', sub: 'Оберіть зручний салон — менеджер погодить дату й час огляду.', btn: 'Записатися', f: ['city'], subject: 'Запис на огляд' },
    offer: { eyebrow: 'Персональна пропозиція', title: 'Отримати пропозицію', sub: 'Розрахуємо остаточну вартість з урахуванням оплати, кредиту чи Trade-In.', btn: 'Отримати пропозицію', f: ['city', 'car'], subject: 'Пропозиція на авто' },
    price: { eyebrow: 'Ціна за запитом', title: 'Дізнатися ціну', sub: 'Менеджер повідомить актуальну ціну та наявність цього авто.', btn: 'Дізнатися ціну', f: ['city'], subject: 'Запит ціни' },
    tradein: { eyebrow: 'Trade-In', title: 'Оцінимо ваше авто', sub: 'Вкажіть ваш автомобіль — ми зв’яжемося, щоб домовитися про оцінку. Вартість зарахуємо в оплату нового авто.', btn: 'Отримати оцінку', f: ['car', 'city'], subject: 'Trade-In' },
    service: { eyebrow: 'Запис на СТО', title: 'Записатися на сервіс', sub: 'Адміністратор СТО зв’яжеться з вами й підбере зручний час.', btn: 'Записатися', f: ['comment'], subject: 'Запис на СТО' },
    product: { eyebrow: 'Замовлення', title: 'Замовити товар', sub: 'Менеджер перевірить наявність і сумісність з вашим авто та зв’яжеться для підтвердження.', btn: 'Замовити', f: ['comment'], subject: 'Замовлення товару' },
  };
  let lastFocus;
  FK.openLead = (type = 'pick', ctx = {}) => {
    if (!modal) return;
    const c = { ...CONTEXTS[type] || CONTEXTS.pick, ...ctx.override };
    const form = $('[data-lead-form]', modal);
    $('[data-lead-eyebrow]', modal).textContent = c.eyebrow;
    $('[data-lead-title]', modal).textContent = c.title;
    $('[data-lead-sub]', modal).textContent = c.sub;
    $('button[type=submit] span', form).textContent = c.btn;
    $$('[data-f]', form).forEach((f) => { f.hidden = !c.f.includes(f.dataset.f); });
    form.subject.value = c.subject + (ctx.car ? `: ${ctx.car}` : '');
    form.source.value = location.pathname + ' · ' + type;
    if (ctx.salon && form.salon) [...form.salon.options].forEach((o) => { o.selected = o.text === ctx.salon; });
    const carBox = $('[data-lead-car]', modal);
    if (ctx.car) {
      carBox.hidden = false;
      carBox.innerHTML = `${ctx.img ? `<img src="${FK.esc(ctx.img)}" alt="">` : ''}<div><b>${FK.esc(ctx.car)}</b>${ctx.price ? `<span>${FK.esc(ctx.price)}</span>` : ''}${ctx.desc ? `<p>${FK.esc(ctx.desc)}</p>` : ''}</div>`;
    } else { carBox.hidden = true; carBox.innerHTML = ''; }
    form.hidden = false; $('[data-lead-success]', modal).hidden = true;
    lastFocus = document.activeElement;
    modal.hidden = false; document.body.classList.add('modal-open');
    setTimeout(() => form.name.focus({ preventScroll: true }), 60);
  };
  const closeModal = () => {
    if (!modal || modal.hidden) return;
    modal.hidden = true; document.body.classList.remove('modal-open');
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  };
  FK.closeModal = closeModal;
  if (modal) {
    modal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
    modal.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') { // focus trap
        const f = $$('a[href],button:not([disabled]),input:not([type=hidden]):not(.hp),select,textarea', modal).filter((x) => x.offsetParent);
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-lead]'); if (!t) return;
    e.preventDefault();
    FK.openLead(t.dataset.lead, { car: t.dataset.car, img: t.dataset.carImg, price: t.dataset.carPrice, salon: t.dataset.salon });
  });

  /* ---------- phone mask & validation ---------- */
  const digits = (v) => v.replace(/\D/g, '');
  const formatPhone = (v) => {
    let d = digits(v);
    if (d.startsWith('38038')) d = d.slice(3); // typed/pasted +38… over the +38 (0 prefill
    if (d.startsWith('380')) d = d.slice(2); else if (d.startsWith('80')) d = d.slice(1); else if (d && !d.startsWith('0')) d = '0' + d;
    if (d.startsWith('00')) d = d.slice(1); // typed 0XX… after the prefilled 0
    d = d.slice(0, 10);
    if (!d) return '';
    let out = '+38 (' + d.slice(0, 3);
    if (d.length >= 3) out += ')';
    if (d.length > 3) out += ' ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    return out;
  };
  document.addEventListener('input', (e) => {
    if (!e.target.matches('[data-phone]')) return;
    const el = e.target;
    if (e.inputType && e.inputType.startsWith('delete')) return;
    el.value = formatPhone(el.value);
    el.closest('.field').classList.remove('is-invalid'); el.removeAttribute('aria-invalid');
  });
  document.addEventListener('focusin', (e) => { if (e.target.matches('[data-phone]') && !e.target.value) e.target.value = '+38 (0'; });
  document.addEventListener('focusout', (e) => { if (e.target.matches('[data-phone]') && digits(e.target.value).length <= 3) e.target.value = ''; });

  /* ---------- lead submit ---------- */
  async function sendLead(data) {
    const payload = { ...CFG.leadExtra, ...data, page: location.href, title: document.title, ts: new Date().toISOString() };
    if (CFG.leadEndpoint) {
      const res = await fetch(CFG.leadEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
    } else {
      console.warn('[4Колеса] FK_CONFIG.leadEndpoint не налаштовано — заявку збережено лише в браузері:', payload);
      try { const all = JSON.parse(localStorage.getItem('fk_leads') || '[]'); all.push(payload); localStorage.setItem('fk_leads', JSON.stringify(all.slice(-50))); } catch (_) { /* private mode */ }
      await new Promise((r) => setTimeout(r, 450));
    }
    if (window.dataLayer) window.dataLayer.push({ event: 'generate_lead', lead_subject: data.subject });
  }
  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('[data-lead-form]'); if (!form) return;
    e.preventDefault();
    if (form.company && form.company.value) return; // honeypot
    const nameF = form.name, phoneF = form.phone;
    let ok = true;
    if (!nameF.value.trim() || nameF.value.trim().length < 2) { nameF.closest('.field').classList.add('is-invalid'); nameF.setAttribute('aria-invalid', 'true'); ok = false; }
    const d = digits(phoneF.value);
    const err = $('.field__error', phoneF.closest('.field'));
    if (!(d.length === 12 && d.startsWith('380'))) {
      phoneF.closest('.field').classList.add('is-invalid'); phoneF.setAttribute('aria-invalid', 'true'); err.textContent = 'Вкажіть номер у форматі +38 (0XX) XXX-XX-XX'; ok = false;
    } else { err.textContent = ''; phoneF.removeAttribute('aria-invalid'); }
    if (!ok) { (form.querySelector('.is-invalid input') || nameF).focus(); return; }
    const btn = $('button[type=submit]', form);
    btn.classList.add('is-loading'); btn.disabled = true;
    const data = Object.fromEntries(new FormData(form).entries());
    delete data.company;
    if (!data.source) data.source = location.pathname + ' · ' + (form.dataset.source || 'form');
    try {
      await sendLead(data);
      if (form.closest('[data-modal]')) {
        form.hidden = true; $('[data-lead-success]', modal).hidden = false;
        $('.modal__close', modal).focus({ preventScroll: true });
      } else {
        form.innerHTML = $('[data-lead-success]').outerHTML.replace(' hidden', '');
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      form.reset && form.reset();
    } catch (err2) {
      FK.toast('Не вдалося надіслати. Зателефонуйте нам або напишіть у месенджер.');
    } finally { btn.classList.remove('is-loading'); btn.disabled = false; }
  });
  document.addEventListener('input', (e) => { const f = e.target.closest('.field.is-invalid'); if (f && e.target.name === 'name') { f.classList.remove('is-invalid'); e.target.removeAttribute('aria-invalid'); } });

  /* ---------- lightbox ---------- */
  const lb = $('[data-lightbox]');
  let lbList = [], lbI = 0;
  const lbShow = (i) => {
    lbI = (i + lbList.length) % lbList.length;
    $('img', lb).src = lbList[lbI];
    $('.lightbox__count', lb).textContent = `${lbI + 1} / ${lbList.length}`;
    FK.onLightbox && FK.onLightbox(lbI);
  };
  FK.lightbox = (list, i = 0) => {
    lbList = list; lb.hidden = false; document.body.classList.add('modal-open');
    $$('.lightbox__nav', lb).forEach((b) => { b.hidden = list.length < 2; });
    lbShow(i); $('.lightbox__close', lb).focus();
  };
  const lbClose = () => { lb.hidden = true; document.body.classList.remove('modal-open'); };
  if (lb) {
    $('.lightbox__close', lb).addEventListener('click', lbClose);
    $('.lightbox__nav--prev', lb).addEventListener('click', () => lbShow(lbI - 1));
    $('.lightbox__nav--next', lb).addEventListener('click', () => lbShow(lbI + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) lbClose(); });
    document.addEventListener('keydown', (e) => {
      if (lb.hidden) return;
      if (e.key === 'Escape') lbClose();
      if (e.key === 'ArrowRight') lbShow(lbI + 1);
      if (e.key === 'ArrowLeft') lbShow(lbI - 1);
    });
    let x0 = null;
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) lbShow(lbI + (dx < 0 ? 1 : -1)); x0 = null; });
  }

  /* ---------- scroll reveal & meaningful motion ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealSel = '.section-head, .car-card, .brand-tile, .prem-card, .step, .svc, .post-card, .salon-card, .regl__card, .ti-step, .tradein-band__steps li, .fuel-grid li, .facts, .specs, .final-cta__copy, .card-form, .salons__layout, .post-feature, .prem-model__grid';
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    FK.reveal = (els) => els.forEach((el) => {
      if (el.closest('.hero') || el.getBoundingClientRect().top < innerHeight * 0.92) return;
      const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      el.style.setProperty('--d', `${Math.min(sib % 4, 3) * 0.07}s`);
      el.classList.add('reveal'); io.observe(el);
    });
    FK.reveal($$(revealSel));

    // "charging" progress line through the steps
    const steps = $('[data-steps]');
    if (steps) {
      const items = $$('.step', steps);
      new IntersectionObserver((en, o) => {
        if (!en[0].isIntersecting) return; o.disconnect();
        steps.style.setProperty('--progress', '100%');
        items.forEach((s, i) => setTimeout(() => s.classList.add('is-lit'), 250 + i * 380));
      }, { threshold: 0.4 }).observe(steps);
    }
  } else {
    FK.reveal = () => {};
    $$('.step').forEach((s) => s.classList.add('is-lit'));
    const steps = $('[data-steps]'); steps && steps.style.setProperty('--progress', '100%');
  }

  // tablo: roll the digits up like a scoreboard
  if (!reduce) {
    $$('.tablo__val[data-count]').forEach((el) => {
      const target = +el.dataset.count, len = el.textContent.length;
      const io2 = new IntersectionObserver((en, o) => {
        if (!en[0].isIntersecting) return; o.disconnect();
        const t0 = performance.now(), dur = 1400;
        const tick = (t) => {
          const k = Math.min(1, (t - t0) / dur), e2 = 1 - Math.pow(1 - k, 3);
          el.textContent = String(Math.round(target * e2)).padStart(len, '!');
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      io2.observe(el);
    });
  }

  /* ---------- lite YouTube ---------- */
  document.addEventListener('click', (e) => {
    const v = e.target.closest('[data-yt]'); if (!v || v.querySelector('iframe')) return;
    v.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.dataset.yt)}?autoplay=1&rel=0" title="Відеоогляд" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
  });
})();
