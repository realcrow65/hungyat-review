/* Home page. Content follows the live site; the look is Blend. Science figures come from the shop's own modules. */
import './look.js';
import { soil, tests } from './elegant.js';
import { wheel } from './wheel.js';
const d = document.documentElement, zh = d.lang.startsWith('zh'), T = (en, tc) => zh ? tc : en;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
try {
  const s = soil(), host = $('.h-soil'); host.append($('.e-soil-fig', s), $('small', s));
  $('.h-nd-p')?.after(tests());
  if (d.dataset.motion) {
    const items = JSON.parse($('#h-items').textContent), w = wheel(items, T, zh), sec = document.createElement('div'); sec.className = 'h-wheel'; sec.append(w); $('.h-tiles').replaceWith(sec); $('.h-shop').classList.add('is-wheel'); requestAnimationFrame(() => w.start());
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target);
      $$('[data-n]', e.target).concat(e.target.matches('[data-n]') ? [e.target] : []).forEach((n) => { /* the number counts up once, as the food waste did */
        const to = Number(n.dataset.n), suf = n.dataset.s ?? '', t0 = performance.now(), fmt = (v) => Math.round(v).toLocaleString('en-US') + suf; if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const tick = (t) => { const k = Math.min(1, (t - t0) / 1400), e2 = 1 - (1 - k) ** 3; n.textContent = fmt(to * e2); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }); }), { threshold: .25 });
    $$('.h-rs li, .h-prac, .h-facts, .h-loop, .h-ev dl').forEach((x, i) => { if (!x.matches('.h-loop')) x.classList.add('rv'); if (x.matches('.h-rs li')) x.style.setProperty('--dl', `${(i % 3) * .12}s`); io.observe(x); });
  }
} catch (e) { console.error(e); }
d.dataset.e7 = 'on';
