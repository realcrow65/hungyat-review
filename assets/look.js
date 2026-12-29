/* preview only: ?look=1..5 tries a look, remembered while the tab is open. 0 is the current one. */
(() => {
  const d = document.documentElement, zh = d.lang.startsWith('zh'), cn = d.lang === 'zh-Hans';
  let k = new URLSearchParams(location.search).get('look');
  try { if (k === null) k = sessionStorage.getItem('hy-look'); else sessionStorage.setItem('hy-look', k); } catch {}
  if (!/^[0-7]$/.test(k ?? '')) k = '7'; if (k !== '0') d.dataset.look = k; d.dataset.lk = k;
  let tone = new URLSearchParams(location.search).get('tone');
  try { if (tone === null) tone = sessionStorage.getItem('hy-tone'); else sessionStorage.setItem('hy-tone', tone); } catch {}
  tone ??= 'blend';
  const P = new URLSearchParams(location.search), keep = (key, name) => { let v = P.get(name); try { if (v === null) v = sessionStorage.getItem(key); else sessionStorage.setItem(key, v); } catch {} return v; };
  if (k === '7' && tone === 'blend') { if (keep('hy-mode', 'mode') === 'dark') d.dataset.mode = 'dark'; if (keep('hy-motion', 'motion') === '1') d.dataset.motion = '1'; }
  if (k === '7' && ['glow', 'bands', 'day', 'blend'].includes(tone)) d.dataset.grad = tone === 'blend' ? 'day' : tone;
  if (k === '7' && ['glass', 'indigo', 'sunrise', 'night', 'glow', 'bands', 'day', 'blend'].includes(tone)) d.dataset.tone = tone;
  const LEAF = 'salad-lettuce kale cabbage choy-sum celery broccoli swiss-chard herbs zucchini cucumber okra bitter-melon mini-winter-melon watermelon fennel', RED = 'cherry-tomatoes heirloom-tomatoes beetroot radish roselle lychee', GOLD = 'sweetcorn carrots butternut-squash cantaloupe onions cauliflower longan', HONEY = 'fermented-honey fruit-honey winter-honey honeycomb', WATER = 'rainbow-tilapia jade-perch red-claw-crayfish', PLUM = 'eggplant edible-flowers';
  const kind = (s) => Object.entries({ leaf: LEAF, red: RED, gold: GOLD, honey: HONEY, water: WATER, plum: PLUM }).find(([, v]) => v.split(' ').includes(s))?.[0] ?? 'leaf';
  addEventListener('DOMContentLoaded', () => {
    const bar = document.createElement('nav'); bar.className = 'lk-bar'; bar.setAttribute('aria-label', zh ? '外觀選項' : 'Look options');
    const opt = (key, val, label, cur) => { const x = document.createElement('a'), u = new URL(location.href); u.searchParams.set(key, val); u.searchParams.delete('tone'); x.href = u.href; x.textContent = label; if (cur) x.setAttribute('aria-current', 'true'); bar.append(x); };
    if (d.dataset.look === '7') {
      opt('mode', 'light', cn ? '浅色' : zh ? '淺色' : 'Light', d.dataset.mode !== 'dark'); opt('mode', 'dark', cn ? '深色' : zh ? '深色' : 'Dark', d.dataset.mode === 'dark');
      const gap = document.createElement('span'); gap.className = 'lk-gap'; bar.append(gap);
      opt('motion', '0', cn ? '标准版' : zh ? '標準版' : 'Standard', !d.dataset.motion); opt('motion', '1', cn ? '互动版' : zh ? '互動版' : 'Interactive', !!d.dataset.motion);
    }
    const logo = document.querySelector('header > nav > a:first-child'); if (logo) logo.href = new URL(zh ? '../index.html' : '../en/index.html', import.meta.url).href;
    if (logo && d.dataset.tone === 'blend') { /* the farm's seal and name, as on the honey leaflet and the booklet */
      const seal = document.createElement('i'), nm = document.createElement('span'), est = document.createElement('small'); seal.className = 'hy-seal'; nm.className = 'hy-name'; nm.textContent = zh ? (cn ? '鸿日农庄' : '鴻日農莊') : 'Hung Yat Farm'; est.textContent = zh ? '始於二〇〇六' : 'Est. 2006'; if (cn) est.textContent = '始于二〇〇六'; nm.append(est);
      logo.setAttribute('aria-label', nm.firstChild.textContent); logo.replaceChildren(seal, nm); logo.classList.add('hy-logo');
    }
    document.body.prepend(bar); bar.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
    document.querySelectorAll('.product-row').forEach((r) => { const s = r.querySelector('a[href*="/shop/"]')?.getAttribute('href').match(/shop\/([\w-]+)\//)?.[1]; if (s) r.dataset.kind = kind(s); });
    const p = location.pathname.match(/shop\/([\w-]+)\//)?.[1]; if (p) d.dataset.kind = p === 'order' ? '' : kind(p);
  });
})();
