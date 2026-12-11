#!/usr/bin/env python3
"""Snapshot the public catalogue of https://4kolesa.org into data/*.json.

Usage:  python3 -I tools/scrape.py <raw-cache-dir> <out-data-dir>
Sources: public listing pages (prices, statuses), public WP REST API
(taxonomies, descriptions, blog), public car pages (gallery, video, PDF).
"""
import json, os, re, sys, time, html, hashlib
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen
from bs4 import BeautifulSoup

BASE = 'https://4kolesa.org'
CACHE, OUT = sys.argv[1], sys.argv[2]
os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)
UA = {'User-Agent': 'Mozilla/5.0 (redesign-snapshot)'}

def get(url, binary=False):
    key = os.path.join(CACHE, hashlib.md5(url.encode()).hexdigest())
    if os.path.exists(key):
        data = open(key, 'rb').read()
    else:
        for i in range(4):
            try:
                data = urlopen(Request(url, headers=UA), timeout=60).read(); break
            except Exception as e:
                if getattr(e, 'code', None) in (400, 404): data = b''; break
                time.sleep(2 * (i + 1))
        else:
            raise RuntimeError(url)
        open(key, 'wb').write(data)
    return data if binary else data.decode('utf8', 'replace')

def rest_all(path, fields):
    items, page = [], 1
    while True:
        txt = get(f'{BASE}/wp-json/wp/v2/{path}{"&" if "?" in path else "?"}per_page=100&page={page}&_fields={fields}')
        try: chunk = json.loads(txt)
        except Exception: break
        if not isinstance(chunk, list) or not chunk: break
        items += chunk; page += 1
        if len(chunk) < 100: break
    return items

clean = lambda s: re.sub(r'\s+', ' ', html.unescape(s or '')).strip()

def parse_cards(doc):
    s = BeautifulSoup(doc, 'html.parser')
    main = s.find(id='brx-content') or s
    cards = []
    for c in main.select('.block-shadow'):
        a = c.select_one('a.stile')
        if not a: continue
        card = {'url': a['href'], 'fields': {}, 'credit': {}}
        t = c.select_one('.title_auto'); card['title'] = clean(t.get_text()) if t else ''
        img = c.find('img')
        if img: card['img'] = img.get('data-src') or img.get('src')
        for tp in c.select('.title-pole'):
            kp = tp.find_next_sibling(class_='key-pole')
            if not kp: continue
            k = clean(tp.get_text()).rstrip(':')
            v = clean(kp.get_text())
            (card['credit'] if k in ('Перший внесок', 'Щомісячний платіж') else card['fields'])[k] = v
        st = c.select_one('.vnalichii')
        if st: card['status'] = clean(st.get_text())
        cards.append(card)
    return cards

def crawl_listing(slug):
    out, seen, page = [], set(), 1
    while True:
        url = f'{BASE}/{slug}/' + (f'page/{page}/' if page > 1 else '')
        cards = parse_cards(get(url))
        new = [c for c in cards if c['url'] not in seen]
        if not new: break
        for c in new: seen.add(c['url'])
        out += new; page += 1
        if page > 120: break
    print(slug, len(out), file=sys.stderr)
    return out

def parse_car_page(url):
    s = BeautifulSoup(get(url), 'html.parser')
    main = s.find(id='brx-content') or s
    gallery = []
    for img in main.select('.swiper-slide img'):
        src = img.get('data-src') or img.get('src')
        if src and src.startswith('http') and src not in gallery: gallery.append(src)
    yt = re.search(r'youtube\.com/embed/([\w-]{6,})', str(main))
    pdf = main.find('a', href=re.compile(r'\.pdf$'))
    info = {'gallery': gallery, 'youtube': yt.group(1) if yt else None, 'pdf': pdf['href'] if pdf else None}
    blk = main.select_one('.block-single-cars')
    if blk:
        st = blk.select_one('.vnalichii')
        if st: info['status'] = clean(st.get_text())
        f = {}
        for tp in blk.select('.title-pole'):
            kp = tp.find_next_sibling(class_='key-pole')
            if kp: f[clean(tp.get_text()).rstrip(':')] = clean(kp.get_text())
        info['fields'] = f
    return info

def main():
    terms = {}
    for tax in ('categories', 'brend', 'typ-auto'):
        for t in rest_all(tax, 'id,name,slug,parent,count'):
            terms[t['id']] = {'tax': tax, 'name': clean(t['name']), 'slug': t['slug'], 'parent': t.get('parent', 0)}
    json.dump(terms, open(os.path.join(OUT, '_terms.json'), 'w'), ensure_ascii=False)

    # ---------- cars ----------
    rest = {c['link']: c for c in rest_all('cars', 'id,slug,link,title,content,class_list,date,brend,typ-auto,categories')}
    cars = []
    for kind, slug in (('new', 'novi-avtomobili'), ('used', 'avtomobili-s-probigom')):
        for c in crawl_listing(slug):
            c['kind'] = kind; cars.append(c)
    with ThreadPoolExecutor(12) as ex:
        details = list(ex.map(lambda c: parse_car_page(c['url']), cars))
    out = []
    for c, d in zip(cars, details):
        r = rest.get(c['url'], {})
        brands = [terms[b] for b in r.get('brend', []) if b in terms]
        top = [b for b in brands if b['parent'] == 0]
        sub = [b for b in brands if b['parent'] != 0]
        types = [terms[t]['slug'] for t in r.get('typ-auto', []) if t in terms]
        f = {**c['fields'], **d.get('fields', {})}
        out.append({
            'slug': c['url'].rstrip('/').split('/')[-1], 'kind': c['kind'],
            'title': c['title'], 'img': c.get('img'),
            'brand': top[0]['name'] if top else None, 'model': sub[0]['name'] if sub else None,
            'type': 'ev' if any('elektro' in t for t in types) else ('phev' if types else None),
            'status': d.get('status') or c.get('status'),
            'fields': f, 'credit': c['credit'],
            'gallery': d['gallery'], 'youtube': d['youtube'], 'pdf': d['pdf'],
            'content': (r.get('content') or {}).get('rendered', ''),
            'date': r.get('date'),
        })
    json.dump(out, open(os.path.join(OUT, 'cars.json'), 'w'), ensure_ascii=False, indent=0)

    # ---------- products ----------
    prod_rest = {}
    for pt in ('accessories', 'service', 'servicee'):
        for p in rest_all(pt, 'id,link,content,categories,featured_media'):
            prod_rest[p['link']] = p
    products = {}
    for slug in ('sto', 'zapchastyny', 'aksesuary', 'zaryadni-stancziyi', 'pdr'):
        items = []
        for c in crawl_listing(slug):
            r = prod_rest.get(c['url'], {})
            items.append({'title': c['title'], 'url': c['url'], 'img': c.get('img'),
                          'sku': c['fields'].get('Артикул'), 'price': c['fields'].get('Ціна'),
                          'cats': [terms[x]['name'] for x in r.get('categories', []) if x in terms],
                          'text': clean(BeautifulSoup((r.get('content') or {}).get('rendered', ''), 'html.parser').get_text(' '))[:2500]})
        products[slug] = items
    json.dump(products, open(os.path.join(OUT, 'products.json'), 'w'), ensure_ascii=False, indent=0)

    # ---------- blog ----------
    posts = rest_all('posts?_embed=wp:featuredmedia', 'id,slug,link,date,title,excerpt,content,_links,_embedded')
    blog = []
    for p in posts:
        media = ((p.get('_embedded') or {}).get('wp:featuredmedia') or [{}])[0]
        blog.append({'slug': p['slug'], 'date': p['date'][:10], 'title': clean(p['title']['rendered']),
                     'excerpt': clean(BeautifulSoup(p['excerpt']['rendered'], 'html.parser').get_text(' ')),
                     'img': media.get('source_url'), 'content': p['content']['rendered']})
    json.dump(blog, open(os.path.join(OUT, 'blog.json'), 'w'), ensure_ascii=False, indent=0)
    print('cars', len(out), 'posts', len(blog), {k: len(v) for k, v in products.items()}, file=sys.stderr)

main()
