// Static site generator for the 4Колеса redesign.
//   node src/build.mjs            -> builds into ./docs
//   BASE_PATH=/4kolesa/ node ...  -> base path used only by the 404 page
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadCars, loadProducts, loadBlog } from './lib/data.mjs';
import { SITE } from './lib/site.mjs';
import { iconSprite } from './lib/ui.mjs';
import { homePage } from './pages/home.mjs';
import { catalogPage } from './pages/catalog.mjs';
import { carPage } from './pages/car.mjs';
import { shopPage } from './pages/shop.mjs';
import { tradeInPage, contactsPage, premiumPage, blogPage, postPage, privacyPage, notFoundPage, redirectPage } from './pages/misc.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'docs');
const BASE = process.env.BASE_PATH || '/';
// asset version = hash of CSS/JS contents, so rebuilding unchanged sources gives identical output
globalThis.BUILD_ID = (() => {
  const h = crypto.createHash('sha1');
  for (const d of ['src/assets/css', 'src/assets/js']) for (const f of fs.readdirSync(path.join(ROOT, d)).sort()) h.update(fs.readFileSync(path.join(ROOT, d, f)));
  return h.digest('hex').slice(0, 8);
})();

fs.rmSync(OUT, { recursive: true, force: true });
const minify = (h) => h.replace(/>\s*\n\s*</g, '>\n<').replace(/\n{2,}/g, '\n').replace(/[ \t]{2,}/g, ' ');
const write = (rel, content) => {
  if (rel.endsWith('.html')) content = minify(content);
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content);
};
const copyDir = (src, dst) => {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
};

/* ---------- data ---------- */
const cars = loadCars().sort((a, b) => {
  // in-stock first, then in transit, then newest
  const rank = { stock: 0, transit: 1, none: 2 };
  return rank[a.status.code] - rank[b.status.code] || (b.date || '').localeCompare(a.date || '');
});
const products = loadProducts();
const blog = loadBlog();

const brandsMap = new Map();
for (const c of cars) {
  const b = brandsMap.get(c.brand) || { brand: c.brand, label: c.brand, newCount: 0, usedCount: 0, min: null };
  c.kind === 'new' ? b.newCount++ : b.usedCount++;
  if (c.price) b.min = b.min ? Math.min(b.min, c.price) : c.price;
  brandsMap.set(c.brand, b);
}
const stats = {
  unitsNew: cars.filter((c) => c.kind === 'new').reduce((s, c) => s + c.units, 0),
  unitsUsed: cars.filter((c) => c.kind === 'used').reduce((s, c) => s + c.units, 0),
  listNew: cars.filter((c) => c.kind === 'new').length,
  listUsed: cars.filter((c) => c.kind === 'used').length,
  videos: cars.filter((c) => c.youtube).length,
  brands: [...brandsMap.values()].sort((a, b) => (b.newCount + b.usedCount) - (a.newCount + a.usedCount)),
  stoCats: [...new Set(products.sto.flatMap((p) => p.cats))].slice(0, 11),
  minPrice: {
    reglament: Math.min(...products.sto.filter((p) => /регламент/i.test(p.title) && p.price).map((p) => p.price)),
    charge: Math.min(...products['zaryadni-stancziyi'].filter((p) => p.price).map((p) => p.price)),
  },
};

/* ---------- assets ---------- */
copyDir(path.join(ROOT, 'src/assets'), path.join(OUT, 'assets'));
write('assets/img/icons.svg', iconSprite());
const slim = cars.map((c) => ({
  s: c.slug, k: c.kind, t: c.title, n: c.name, tr: c.trim, y: c.year, b: c.brand, m: c.model, ty: c.type,
  st: c.status.code, sl: c.status.label, p: c.price, cr: c.credit ? c.credit.monthly : null, i: c.img,
  r: c.rangeMain, bt: c.battery, mi: c.mileage, awd: c.awd, d: c.date,
}));
write('assets/data/cars.json', JSON.stringify(slim));

/* ---------- pages ---------- */
write('index.html', homePage({ cars, products, blog, stats }));
write('novi-avtomobili/index.html', catalogPage({ kind: 'new', cars, stats }));
write('avtomobili-s-probigom/index.html', catalogPage({ kind: 'used', cars, stats }));
for (const c of cars) write(`cars/${c.slug}/index.html`, carPage(c, cars));
for (const slug of ['sto', 'zaryadni-stancziyi', 'zapchastyny', 'aksesuary']) {
  const { html, data } = shopPage(slug, products[slug]);
  write(`${slug}/index.html`, html);
  write(`assets/data/${slug}.json`, JSON.stringify(data));
}
write('trade-in/index.html', tradeInPage({ cars }));
write('kontakty/index.html', contactsPage());
write('premium-auto/index.html', premiumPage({ cars }));
write('blog/index.html', blogPage(blog));
// links inside posts to cars that are no longer listed (or to the old "under order" section) → the relevant catalog
const carSlugs = new Set(cars.map((c) => c.slug));
for (const p of blog) {
  p.html = p.html.replace(/href="\{\{ROOT\}\}(auto_pid_zamovlennya|cars)\/([^"/]+)\/?"/g, (m, sec, s) =>
    sec === 'cars' && carSlugs.has(s) ? m : `href="{{ROOT}}${/used/.test(s) ? 'avtomobili-s-probigom' : 'novi-avtomobili'}/"`);
}
for (const p of blog) write(`${p.slug}/index.html`, postPage(p, blog, cars));
write('polityka-konfidenczialnosti/index.html', privacyPage(fs.readFileSync(path.join(ROOT, 'data/privacy.html'), 'utf8')));
write('404.html', notFoundPage(BASE));

// duplicated / technical pages of the old site -> canonical pages
write('pdr/index.html', redirectPage('aksesuary/', '../'));
write('zx/index.html', redirectPage('novi-avtomobili/', '../'));
write('karta/index.html', redirectPage('kontakty/', '../'));

/* ---------- SEO & PWA files ---------- */
const urls = ['', 'novi-avtomobili/', 'avtomobili-s-probigom/', 'premium-auto/', 'trade-in/', 'sto/', 'zaryadni-stancziyi/', 'zapchastyny/', 'aksesuary/', 'blog/', 'kontakty/', 'polityka-konfidenczialnosti/',
  ...cars.map((c) => `cars/${c.slug}/`), ...blog.map((p) => `${p.slug}/`)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE.url}/${encodeURI(u)}</loc></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
write('site.webmanifest', JSON.stringify({ name: '4Колеса — електромобілі', short_name: '4Колеса', start_url: './', display: 'standalone', background_color: '#1b1c21', theme_color: '#1b1c21', icons: [{ src: 'assets/img/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'assets/img/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }] }));
write('.nojekyll', '');

console.log(`Built ${urls.length} pages + redirects → docs/ (cars: ${cars.length}, posts: ${blog.length})`);
