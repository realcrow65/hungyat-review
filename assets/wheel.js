/* Harvest wheel: the product in the middle is the largest, the rest fall away along an arc. Swipe, drag, arrow keys or the two buttons. */
export function wheel(items, T, zh) {
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const wrap = el('div', 'w-wrap'), track = el('div', 'w-track'), cap = el('div', 'w-cap'), name = el('b'), hook = el('span'), price = el('i'), go = el('a', 'w-go');
  const prev = el('button', 'w-prev'), next = el('button', 'w-next'); prev.type = next.type = 'button'; prev.setAttribute('aria-label', T('Previous product', '上一款', '上一款')); next.setAttribute('aria-label', T('Next product', '下一款', '下一款')); prev.textContent = '←'; next.textContent = '→';
  track.tabIndex = 0; track.setAttribute('role', 'group'); track.setAttribute('aria-label', T('Products, swipe to turn', '出品，左右滑動', '产品，左右滑动'));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const els = items.map((it, i) => { const a = el('a', 'w-item'), im = el('img'); a.href = it.href; im.src = it.img; im.alt = it.name; im.draggable = false; im.loading = i < 5 ? 'eager' : 'lazy'; a.append(im); track.append(a); return a; });
  cap.append(name, hook, price, go); cap.setAttribute('aria-live', 'polite'); wrap.append(track, prev, next, cap);
  let on = -1, raf = 0, moved = 0;
  const centre = (i, smooth = true) => { const a = els[Math.max(0, Math.min(els.length - 1, i))]; track.scrollTo({ left: a.offsetLeft + a.offsetWidth / 2 - track.clientWidth / 2, behavior: smooth && !calm ? 'smooth' : 'auto' }); };
  const paint = () => {
    raf = 0; const mid = track.scrollLeft + track.clientWidth / 2, w = els[0].offsetWidth || 1; let best = 0, bd = 1e9;
    els.forEach((a, i) => { const dd = (a.offsetLeft + w / 2 - mid) / w, ad = Math.min(Math.abs(dd), 3), s = 1 - ad * .2; if (Math.abs(dd) < bd) { bd = Math.abs(dd); best = i; }
      a.style.transform = `translate(${(-Math.sign(dd) * ad ** 1.35 * w * .135).toFixed(1)}px,${(ad * ad * w * .05).toFixed(1)}px) rotate(${(dd * 4).toFixed(2)}deg) scale(${s.toFixed(3)})`; a.style.opacity = (1 - ad * .16).toFixed(2); a.style.zIndex = String(10 - Math.round(ad * 3)); });
    if (best !== on) { on = best; const it = items[on]; els.forEach((a, i) => a.classList.toggle('on', i === on)); name.textContent = it.name; hook.textContent = it.hook ?? ''; price.textContent = it.price ?? ''; go.href = it.href; go.textContent = T('See this one', '看看這款', '查看这款'); prev.disabled = on === 0; next.disabled = on === els.length - 1; }
  };
  track.addEventListener('scroll', () => { raf ||= requestAnimationFrame(paint); }, { passive: true }); addEventListener('resize', () => { raf ||= requestAnimationFrame(paint); });
  prev.onclick = () => centre(on - 1); next.onclick = () => centre(on + 1);
  track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); centre(on + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); centre(on - 1); } });
  /* mouse drag; touch uses the browser's own scrolling */
  let sx = null, sl = 0;
  track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; sx = e.clientX; sl = track.scrollLeft; moved = 0; });
  addEventListener('pointermove', (e) => { if (sx === null) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = 1; track.classList.add('drag'); } track.scrollLeft = sl - dx; });
  addEventListener('pointerup', () => { if (sx === null) return; sx = null; if (moved) { track.classList.remove('drag'); centre(on); } });
  els.forEach((a, i) => a.addEventListener('click', (e) => { if (moved || i !== on) { e.preventDefault(); if (!moved) centre(i); } moved = 0; }));
  wrap.start = (i = Math.min(2, els.length - 1)) => { centre(i, false); paint(); };
  return wrap;
}
