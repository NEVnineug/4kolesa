import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'));

export const decode = (s = '') => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#8217;|&rsquo;/g, '’');
const strip = (s = '') => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const num = (s) => {
  if (s == null) return null;
  const m = String(s).replace(/\s| /g, '').replace(',', '.').match(/\d+(\.\d+)?/);
  return m ? +m[0] : null;
};

/* ---------- specs from the WordPress content ---------- */
function parseSpecs(html = '') {
  const groups = [];
  const re = /(?:<h[234][^>]*>([\s\S]*?)<\/h[234]>|<p[^>]*>\s*<strong>([^<]{2,80})<\/strong>\s*<\/p>)\s*(?:<!--[\s\S]*?-->\s*)*<ul[^>]*>([\s\S]*?)<\/ul>/g;
  let m;
  while ((m = re.exec(html))) {
    const title = strip(m[1] || m[2]).replace(/:$/, '');
    const items = [];
    for (const li of m[3].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)) {
      const raw = strip(li[1]);
      const i = raw.indexOf(':');
      if (i > 0) items.push({ k: raw.slice(0, i).trim(), v: raw.slice(i + 1).trim() });
      else if (raw) items.push({ k: raw, v: '' });
    }
    if (items.length) groups.push({ title: title.charAt(0) + title.slice(1).toLowerCase(), items });
  }
  if (!groups.length) {
    // bare lists without headings
    const items = [];
    for (const ul of html.matchAll(/<ul[^>]*>([\s\S]*?)<\/ul>/g)) for (const li of ul[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)) {
      const raw = strip(li[1]); const i = raw.indexOf(':');
      if (i > 0) items.push({ k: raw.slice(0, i).trim(), v: raw.slice(i + 1).trim() }); else if (raw) items.push({ k: raw, v: '' });
    }
    if (items.length) groups.push({ title: 'Характеристики', items });
  }
  if (!groups.length && /<br\s*\/?>/.test(html)) {
    // plain paragraphs: "Label value<br>" lines, ALL-CAPS lines are group titles
    let cur = { title: 'Основні характеристики', items: [] };
    const lines = html.replace(/<br\s*\/?>|<\/p>|<p[^>]*>/g, '\n').split('\n').map((l) => strip(l)).filter(Boolean);
    for (const line of lines) {
      if (line.length < 40 && /^[A-ZА-ЯІЇЄҐ0-9 &,.\-/]+$/.test(line) && /[A-ZА-ЯІЇЄҐ]{3}/.test(line)) {
        if (cur.items.length) groups.push(cur);
        cur = { title: line.charAt(0) + line.slice(1).toLowerCase(), items: [] };
        continue;
      }
      const ci = line.indexOf(':');
      if (ci > 0 && ci < line.length - 1) { cur.items.push({ k: line.slice(0, ci).trim(), v: line.slice(ci + 1).trim() }); continue; }
      const m = line.match(/^(.+?)\s+([\d–-][\d.,]*\s*\/\s*[\d–-][\d.,]*(?:\s*\([^)]*\))?)$/) || line.match(/^(.+)\s+([\d+–\-−~][\d.,/–\-−~]*(?:\s?(?:км|кВт·год|кВт|год|сек|с|л|мм|кг|%|к\.с\.)\S*)?)$/) || line.match(/^(.+)\s+(Так|Ні|Є|Немає|Опція|Стандарт)$/) || line.match(/^(\S.*?[а-яіїєґa-z)])\s+([A-ZА-ЯІЇЄҐ].*)$/);
      cur.items.push(m ? { k: m[1].trim(), v: m[2].trim() } : { k: line, v: '' });
    }
    if (cur.items.length) groups.push(cur);
  }
  return groups;
}
const findSpec = (groups, re) => {
  for (const g of groups) for (const it of g.items) if (re.test(it.k)) return it.v;
  return null;
};

function power(specs, type) {
  // prefer combined system output; for EVs a motor line is the total; never charging/V2L/compute lines
  const items = specs.flatMap((g) => g.items).filter((i) => /потужн/i.test(i.k) && !/заряд|v2l|обчислюв|двз|бензин|внутрішнього/i.test(i.k) && /\d/.test(i.v));
  const pick = (re) => items.find((i) => re.test(i.k));
  const kw = (i) => /кВт/i.test(i.k) && !/^[^,(]*к\.? ?с/i.test(i.k.replace(/кВт\/к/i, ''));
  const TOT = /^(загальна|сумарна)|системи/i, GEN = /^потужність(, | \(|$)/i;
  let it = items.find((i) => TOT.test(i.k) && /\//.test(i.v)) || items.find((i) => GEN.test(i.k) && /\//.test(i.v)) || pick(TOT);
  if (it && !kw(it) && /к\.? ?с/i.test(it.k)) { const k2 = items.find((i) => /^(загальна|сумарна)|системи/i.test(i.k) && kw(i)); if (k2) it = k2; }
  if (!it) it = pick(GEN);
  if (!it && type === 'ev') it = items.find((i) => /^(максимальна )?потужність електродвигуна/i.test(i.k) && kw(i));
  if (!it) return null;
  let v = it.v.replace(/\s*\/\s*/, ' / ');
  if (!/\//.test(v)) {
    const hp = items.find((i) => i !== it && /к\.? ?с/i.test(i.k) && !/кВт/i.test(i.k) && /^(загальна|сумарна|максимальна потужність системи)/i.test(i.k) === /^(загальна|сумарна)|системи/i.test(it.k));
    v = hp ? `${v} / ${hp.v}` : `${v}${/к\.? ?с/i.test(it.k) && !/кВт/i.test(it.k) ? ' к.с.' : ' кВт'}`;
  }
  return v;
}

/* ---------- cars ---------- */
const TODAY = new Date();
function status(raw) {
  if (!raw) return { code: 'none', label: '' };
  if (/НАЯВН/i.test(raw)) return { code: 'stock', label: 'В наявності' };
  const d = raw.match(/(\d{2})\.(\d{2})\.(\d{4})/);
  if (d) {
    const date = new Date(+d[3], +d[2] - 1, +d[1]);
    const past = date < TODAY;
    return { code: 'transit', label: past ? 'Прибуває' : `Прибуття ~ ${d[1]}.${d[2]}`, eta: `${d[1]}.${d[2]}.${d[3]}`, past };
  }
  return { code: 'none', label: raw };
}

function splitTitle(title, brand, model) {
  let rest = title.replace(/\s*\(USED\)\s*$/i, '').trim();
  const y = rest.match(/^(20\d{2})\s+/);
  const year = y ? +y[1] : null;
  if (y) rest = rest.slice(y[0].length);
  let name = rest, trim = '';
  if (model) {
    const idx = rest.toUpperCase().indexOf(model.toUpperCase());
    if (idx >= 0) { name = rest.slice(0, idx + model.length).trim(); trim = rest.slice(idx + model.length).trim(); }
  }
  if (name === rest) {
    // keep brand + next two tokens as the name, the rest is the trim
    const words = rest.split(' ');
    const bw = brand ? brand.split(' ').length : 0;
    const bi = brand ? words.findIndex((w) => w.toUpperCase() === brand.split(' ')[0].toUpperCase()) : -1;
    const cut = bi >= 0 ? bi + bw + 2 : 3;
    if (words.length > cut) { name = words.slice(0, cut).join(' '); trim = words.slice(cut).join(' '); }
  }
  return { year, name, trim };
}

const KNOWN_BRANDS = ['BYD', 'AUDI', 'MAZDA', 'GEELY', 'LEOPARD', 'AVATR', 'MERCEDES-BENZ', 'ZEEKR', 'VOLKSWAGEN', 'BMW', 'LI AUTO', 'DENZA', 'VOLVO', 'DEEPAL', 'LYNK & CO', 'CHANGAN', 'FCB'];

export function loadCars() {
  return read('cars.json').map((c) => {
    let brand = c.brand;
    const titleNoYear = c.title.replace(/^20\d{2}\s+/, '');
    if (!brand) brand = KNOWN_BRANDS.find((b) => titleNoYear.toUpperCase().startsWith(b)) || titleNoYear.split(' ')[0];
    const { year, name, trim } = splitTitle(c.title, brand, c.model);
    const specs = parseSpecs(c.content);
    const f = c.fields || {};
    const price = num(f['Ціна']);
    const rangeRaw = f['Запас ходу'] || '';
    const rangeNums = (rangeRaw.replace(/(\d)\s(\d{3})/g, '$1$2').match(/\d{2,4}/g) || []).map(Number).filter((n) => n >= 40 && n < 3000);
    const elRange = num(findSpec(specs, /на електротязі|електричн.*запас|запас ходу на електро/i));
    const totalRange = num(findSpec(specs, /загальн.*запас|повний запас|запас ходу загальн/i));
    const evRange = num(findSpec(specs, /^запас ходу/i));
    let rangeMain, rangeLabel;
    if (c.type === 'phev') {
      const tot = totalRange || (rangeNums.length ? Math.max(...rangeNums) : null);
      const el = elRange || (rangeNums.length > 1 ? Math.min(...rangeNums) : null);
      rangeMain = tot; rangeLabel = [el && el !== tot ? `${el} км на електро` : null, tot ? `${tot} км загалом` : null].filter(Boolean).join(' · ');
    } else {
      rangeMain = evRange || (rangeNums.length ? Math.max(...rangeNums) : null);
      rangeLabel = rangeMain ? `${rangeMain} км` : '';
    }
    const battery = num(f['Ємність батареї']);
    const mileage = f['Пробіг'] != null ? num(f['Пробіг']) : null;
    const drive = findSpec(specs, /^привід/i);
    const units = (f['Артикул'] || '').split(',').map((s) => s.trim()).filter(Boolean).length || 1;
    const st = status(c.status);
    return {
      slug: c.slug, kind: c.kind, title: c.title.replace(/\s*\(USED\)\s*$/i, ''),
      brand, model: c.model || null, year, name, trim,
      type: c.type || 'ev', typeLabel: c.type === 'phev' ? 'Плагін-гібрид' : 'Електромобіль',
      status: st, price, priceText: f['Ціна'] || '',
      credit: c.credit && c.credit['Щомісячний платіж'] ? { first: c.credit['Перший внесок'].replace(/,\d{1,2}(?=\s*грн)/, ''), monthly: c.credit['Щомісячний платіж'].replace(/,\d{1,2}(?=\s*грн)/, ''), monthlyNum: num(c.credit['Щомісячний платіж']) } : null,
      batch: f['Партія'] && f['Партія'] !== '-' ? f['Партія'] : null, sku: f['Артикул'] || null, units,
      interior: f['Колір салону'] || null,
      rangeRaw, rangeMain, rangeLabel, battery, batteryText: f['Ємність батареї'] || '', mileage,
      drive: drive ? drive.replace(/\.$/, '') : null,
      awd: drive ? /повн|4wd|awd/i.test(drive) : null,
      power: power(specs, c.type), accel: findSpec(specs, /розгін/i), seats: findSpec(specs, /кількість місць/i), body: findSpec(specs, /тип кузова/i),
      img: c.img || (c.gallery || [])[0] || null, gallery: c.gallery || [], youtube: c.youtube, pdf: c.pdf, specs,
      date: c.date,
    };
  });
}

/* ---------- products ---------- */
export function loadProducts() {
  const P = read('products.json');
  const out = {};
  for (const [k, items] of Object.entries(P)) {
    out[k] = items.map((p) => ({
      title: decode(p.title), sku: p.sku, price: num(p.price), priceText: p.price,
      img: p.img && p.img.startsWith('http') ? p.img : null,
      cats: (p.cats || []).filter((c) => !/підкатегор/i.test(c)),
      text: (p.text || '').replace(/\s+/g, ' ').trim(),
      slug: p.url.replace(/\/$/, '').split('/').pop(),
    }));
  }
  return out;
}

/* ---------- blog ---------- */
export function loadBlog() {
  return read('blog.json').map((p) => {
    let html = p.content
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\s(?:class|style|id|data-[\w-]+)="[^"]*"/g, '')
      .replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, '')
      .replace(/<img /g, '<img loading="lazy" decoding="async" ')
      .replace(/href="https:\/\/4kolesa\.org\/([^"]*)"/g, (m, p1) => `href="{{ROOT}}${p1}"`)
      .replace(/\n{2,}/g, '\n');
    const text = strip(p.content);
    return {
      slug: decodeURIComponent(p.slug), date: p.date, title: p.title,
      excerpt: (p.excerpt || text.slice(0, 220)).replace(/\s*\[…\]|\s*\[&hellip;\]/g, '…'),
      img: p.img, html, minutes: Math.max(2, Math.round(text.split(' ').length / 180)),
    };
  }).sort((a, b) => b.date.localeCompare(a.date));
}

export const fmt = {
  usd: (n) => n == null ? '' : n.toLocaleString('uk-UA').replace(/ /g, ' ') + ' $',
  int: (n) => n == null ? '' : n.toLocaleString('uk-UA').replace(/ /g, ' '),
  uah: (n) => n == null ? '' : n.toLocaleString('uk-UA').replace(/ /g, ' ') + ' грн',
  date: (iso) => { const [y, m, d] = iso.split('-'); return `${d}.${m}.${y}`; },
};
