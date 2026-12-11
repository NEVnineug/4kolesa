/* Car page: gallery with thumbnails, swipe, keyboard and fullscreen */
(() => {
  const FK = window.FK; if (!FK) return;
  const g = FK.$('[data-gallery]'); if (!g) return;
  const list = JSON.parse(FK.$('[data-gallery-list]', g).textContent || '[]');
  if (!list.length) return;
  const img = FK.$('[data-gallery-img]', g), idxEl = FK.$('[data-gallery-index]', g);
  const thumbs = FK.$$('.gallery__thumb', g);
  const alt = img.alt.replace(/фото \d+$/, '');
  let i = 0;
  const show = (n, scrollThumb = true) => {
    i = (n + list.length) % list.length;
    img.classList.add('is-loading');
    const pre = new Image();
    pre.onload = pre.onerror = () => { img.src = list[i]; img.alt = `${alt}фото ${i + 1}`; img.classList.remove('is-loading'); };
    pre.src = list[i];
    if (idxEl) idxEl.textContent = i + 1;
    thumbs.forEach((t, k) => t.classList.toggle('is-active', k === i));
    if (scrollThumb && thumbs[i]) thumbs[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    // warm the next photo
    const nx = new Image(); nx.src = list[(i + 1) % list.length];
  };
  thumbs.forEach((t) => t.addEventListener('click', () => show(+t.dataset.index)));
  FK.$('[data-gallery-prev]', g)?.addEventListener('click', () => show(i - 1));
  FK.$('[data-gallery-next]', g)?.addEventListener('click', () => show(i + 1));
  FK.$('[data-gallery-open]', g)?.addEventListener('click', () => FK.lightbox(list, i));
  FK.onLightbox = (k) => show(k, false);
  let x0 = null;
  const stage = FK.$('.gallery__main', g);
  stage.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) { e.preventDefault(); show(i + (dx < 0 ? 1 : -1)); }
    x0 = null;
  });
  g.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') show(i + 1);
    if (e.key === 'ArrowLeft') show(i - 1);
  });
})();
