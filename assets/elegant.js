/* Look 7. From the calm pins on Larry's Hung Yat board: full nature photographs, ivory paper, leaf green and dark earth, light serif, a lot of space (Casalma, Superorganism, Quwan, Green Leaf, Armonia).
   All photographs are the farm's own, from the shared albums. Runs after shop-plus. */
import { wheel } from './wheel.js';
const d = document.documentElement, zh = d.lang.startsWith('zh'), cn = d.lang === 'zh-Hans';
const T = (en, tc, sc) => cn ? sc ?? tc : zh ? tc : en;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c = '', x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const url = (f) => new URL(`./${f}`, import.meta.url).href;
const FARM = new Set('heirloom-tomatoes cherry-tomatoes salad-lettuce cauliflower cabbage swiss-chard kale beetroot radish carrots fennel celery onions sweetcorn butternut-squash cucumber eggplant bitter-melon mini-winter-melon edible-flowers watermelon lychee fruit-honey'.split(' '));
/* no farm photograph yet: a quiet paper label, never a generated picture */
const BLANK = { 'choy-sum': 'Brassica rapa', zucchini: 'Cucurbita pepo', herbs: '', okra: 'Abelmoschus esculentus', roselle: 'Hibiscus sabdariffa', cantaloupe: 'Cucumis melo', longan: 'Dimocarpus longan', 'fermented-honey': 'Apis cerana' };
/* shown whole, never cropped */
const WHOLE = { 'rainbow-tilapia': 1, 'jade-perch': 1, 'red-claw-crayfish': 1 };
const img = (f, alt = '', eager) => { const i = el('img'); i.src = url(f); i.alt = alt; i.decoding = 'async'; if (!eager) i.loading = 'lazy'; return i; };
const label = (name, latin) => { const s = el('span', 'e-label'); s.append(el('b', '', name)); if (latin) { const i = el('i', '', latin); i.lang = 'la'; s.append(i); } return s; };
const linkOf = (s) => $(`.product-row a[href*="/${s}/"]`)?.getAttribute('href') ?? '#season';
const lines = (h, a) => h.replaceChildren(...a.flatMap((x) => [el('span', '', x), ' ']));
/* opening photograph per colour trial: [phone, desktop] */
const TONE = { glass: ['t-net-m.webp', 't-net.webp'], indigo: ['t-pond-m.webp', 't-pond.webp'], sunrise: ['f-hero-m.webp', 't-gold.webp'], bands: ['g-chard-m.webp', 'g-chard.webp'], blend: d.dataset.mode === 'dark' ? ['k-dawn-d-m.webp', 'k-dawn-d.webp'] : ['k-dawn-m.webp', 'k-dawn.webp'] }[d.dataset.tone] ?? ['f-hero-m.webp', 'f-lotus.webp'];
const go = () => {
  if (d.dataset.look !== '7') return;
  if (document.body.classList.contains('sp-shop')) home();
  if ($('#add-form')) product($('#add-form').dataset.slug);
  d.dataset.e7 = 'on';
};

/* the harvest year, drawn from the shop's own month data: one ring per crop, one turn is one year */
function yearRing() {
  const NS = 'http://www.w3.org/2000/svg', S = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const rows = $$('.product-row').map((r) => ({ name: $('a.font-headline', r).textContent.trim(), href: $('a.font-headline', r).getAttribute('href'), m: r.dataset.months.split(',').map(Number) })).filter((x) => x.m.length < 12)
    .map((x) => ({ ...x, s: x.m.find((k) => !x.m.includes((k + 10) % 12 + 1)) })).sort((a, b) => ((a.s + 2) % 12) - ((b.s + 2) % 12) || a.m.length - b.m.length);
  const sec = el('section', 'e-year'), left = el('div'), svg = S('svg', { viewBox: '-330 -330 660 660', role: 'group' }), R0 = 118, step = (282 - R0) / rows.length, rad = (m) => (m - 1) / 12 * 2 * Math.PI - Math.PI / 2;
  const pt = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
  const df = S('defs'), lg = S('linearGradient', { id: 'e-sun', gradientUnits: 'userSpaceOnUse', x1: 60, y1: -290, x2: -60, y2: 290 }); [[0, '#ffb52e'], [.4, '#f2602a'], [.72, '#c22a4a'], [1, '#511042']].forEach(([o, c]) => lg.append(S('stop', { offset: o, 'stop-color': c }))); df.append(lg); svg.append(df);
  const wedge = S('path', { class: 'w' }); svg.append(wedge);
  const arcs = rows.map((x, i) => { const g = S('g'), r = R0 + (i + .5) * step; g.append(S('circle', { r, class: 'o' })); /* join neighbouring months into one stroke */
    x.m.filter((k) => !x.m.includes((k + 10) % 12 + 1)).forEach((k) => { let n = 1; while (x.m.includes((k - 1 + n) % 12 + 1) && n < 12) n++; const a = rad(k) + .03, b = rad(k) + n / 12 * 2 * Math.PI - .03; g.append(S('path', { d: `M${pt(r, a)}A${r} ${r} 0 ${b - a > Math.PI ? 1 : 0} 1 ${pt(r, b)}`, class: 'a' })); }); svg.append(g); return g; });
  const names = el('p', 'e-names'), big = S('text', { class: 'big', y: 8 }), small = S('text', { class: 'small', y: 44 }); svg.append(big, small);
  const MN = (m) => zh ? `${m}月` : new Date(Date.UTC(2026, m - 1, 1)).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' });
  const btns = Array.from({ length: 12 }, (_, i) => { const m = i + 1, a = rad(m) + Math.PI / 12, b = S('g', { class: 'm', role: 'button', tabindex: 0, 'aria-label': MN(m) }), [x, y] = pt(307, a).split(' '); b.append(S('circle', { cx: x, cy: y, r: 23 })); const t = S('text', { x, y: +y + 6 }); t.textContent = MN(m); b.append(t); b.onclick = () => pick(m); b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(m); } }; svg.append(b); return b; });
  function pick(m) {
    const on = rows.filter((x) => x.m.includes(m)); arcs.forEach((g, i) => g.classList.toggle('on', rows[i].m.includes(m))); btns.forEach((b, i) => { b.classList.toggle('on', i + 1 === m); b.setAttribute('aria-pressed', String(i + 1 === m)); });
    const a = rad(m), b = rad(m + 1); wedge.setAttribute('d', `M${pt(R0 - 6, a)}L${pt(286, a)}A286 286 0 0 1 ${pt(286, b)}L${pt(R0 - 6, b)}A${R0 - 6} ${R0 - 6} 0 0 0 ${pt(R0 - 6, a)}Z`);
    big.textContent = MN(m); small.textContent = T(`${on.length} in harvest`, `${on.length} 款當造`, `${on.length} 款当季`);
    names.replaceChildren(...on.flatMap((x, i) => { const k = el('a', '', x.name); k.href = x.href; return i ? [zh ? '、' : ', ', k] : [k]; }));
  }
  const now = new URLSearchParams(location.search).get('date'); pick(((now ? Number(now.slice(5, 7)) : new Date().getMonth() + 1) % 12) + 1);
  svg.setAttribute('aria-label', T('Harvest months of each crop', '各款收成月份', '各款采收月份'));
  left.append(el('h2', '', T('A Year on the Farm', '農場的一年', '农场的一年')), el('p', '', T('Each ring is one product. Where the line is drawn, it is in harvest. Choose a month.', '一圈代表一款出品，有線的月份就是收成期。選一個月看看。', '一圈代表一款产品，有线的月份即为采收期。请选择月份。')), names);
  sec.append(left, svg); return sec;
}
/* under the soil: illustration made for the farm, labels are live text */
function soil() {
  const s = el('section', 'e-soil'), top = el('div', 'e-soil-top'), fig = el('div', 'e-soil-fig'), dl = el('dl');
  const h = el('h2'); lines(h, T(['Craft Above the Soil,', 'Science Below'], ['泥土上是手藝，', '泥土下是科學'], ['泥土上是手艺，', '泥土下是科学']));
  top.append(img('f-leaf.webp'), h, el('p', '', T('We look after what lives in the soil, and the soil looks after the crop.', '我們照顧泥土裏的生命，泥土就會照顧農作物。', '我们照顾土壤里的生命，土壤就会照顾作物。')));
  [[T('Crop', '農作物', '作物'), T('No pesticide of any kind, no chemical fertilizer', '不使用任何農藥，不使用化學肥料', '不使用任何农药，不使用化学肥料')], [T('Soil', '泥土', '土壤'), T('San Tin, New Territories', '新界新田', '香港新界新田')], [T('Root', '根', '根'), T('Takes up water and nutrients', '吸收水分和養分', '吸收水分与养分')], [T('Microbes', '微生物', '微生物'), T('Already living in the soil. We feed them', '泥土原有的，由我們餵養', '土壤原有的，由我们喂养')], [T('Farm enzyme', '自製酵素', '自制酵素'), T('Fermented here from food scraps that never reached a table', '以食用前的廚餘，在農場發酵', '以餐前厨余，在农场发酵')]].forEach(([a, b]) => { const x = el('div'); x.append(el('dt', '', a), el('dd', '', b)); dl.append(x); });
  fig.append(img('f-layers.webp', T('Five layers: crop, soil, root, microbes and enzyme', '五層示意圖：農作物、泥土、根、微生物、酵素', '五层示意图：作物、土壤、根、微生物、酵素')), dl); s.append(top, fig, el('small', '', T('Illustration, not to scale.', '示意圖，並非按比例繪製。', '示意图，并非按比例绘制。'))); return s;
}
/* Tao Yuanming (365 to 427), farmer and poet: Returning to Live on the Farm, no. 3. Public domain. English by us. */
function verse() {
  const s = el('section', 'e-verse'), q = el('blockquote'), a = el('span', '', zh ? '晨興理荒穢，' : 'Up at dawn to clear the weeds,'), b = el('span', '', zh ? '帶月荷鋤歸。' : 'home by moonlight, hoe on my shoulder.');
  if (cn) { a.textContent = '晨兴理荒秽，'; b.textContent = '带月荷锄归。'; } q.append(a, b); s.append(img('f-rows.webp'), q, el('cite', '', T('Tao Yuanming, farmer and poet, 5th century', '陶淵明《歸園田居．其三》', '陶渊明《归园田居·其三》'))); return s;
}

/* specimen plate: labels point at the real leaf, stem and root in the photograph; the lens is the same comb, enlarged */
const NSV = 'http://www.w3.org/2000/svg', sv = (n, a = {}, ...k) => { const e = document.createElementNS(NSV, n); for (const i in a) e.setAttribute(i, a[i]); e.append(...k); return e; };
function plate(say) {
  const [ming, fish, comb] = $$(':scope > img', say), p = $(':scope > p', say), side = el('div', 'e-side'), pair = el('div', 'e-pair');
  const f1 = el('figure', 'e-plate'), o = sv('svg', { viewBox: '0 0 1250 1000', 'aria-hidden': 'true' }), ul = el('ul');
  [[262, 405, T('Leaf', '葉', '叶')], [347, 600, T('Stem', '莖', '茎')], [345, 742, T('Root', '根', '根')]].forEach(([x, y, n]) => { ['h', 'l'].forEach((c) => o.append(sv('path', { d: `M${x} ${y}H-36`, class: c }))); o.append(sv('circle', { cx: x, cy: y, r: 11 })); const li = el('li', '', n); li.style.top = `${y / 10}%`; ul.append(li); });
  const w = el('div', 'e-ph'); w.append(ming, o, ul); f1.append(w, el('figcaption', '', T('Beetroot, lifted in the net house', '紅菜頭，在網室收成', '甜菜根，在网室采收')));
  const f2 = el('figure'), f3 = el('figure', 'e-comb'), c = el('div', 'e-ph'), lens = el('div', 'e-lens'), hx = sv('svg', { viewBox: '0 0 1200 1200', 'aria-hidden': 'true' });
  [[694, 666], [691, 486], [695, 848], [845, 567], [848, 747], [546, 575], [547, 755]].forEach(([x, y], i) => hx.append(sv('polygon', { points: [0, 1, 2, 3, 4, 5].map((k) => `${(x + 101 * Math.cos(k * Math.PI / 3)).toFixed(0)},${(y + 104 * Math.sin(k * Math.PI / 3)).toFixed(0)}`).join(' '), class: i ? '' : 'c' })));
  lens.append(img('k-cells.webp'), hx); c.append(comb, el('i', 'e-spot'), lens); f3.append(c, el('figcaption', '', T('Comb cells. The bees build each one six-sided', '巢房，蜜蜂每格都築成六角形', '巢房，蜜蜂将每格筑成六角形')));
  const wf = el('div', 'e-ph'); wf.append(fish); f2.append(wf, el('figcaption', '', T('Rainbow tilapia, in the pond', '塘裏的彩虹鯛', '塘里的彩虹鲷')));
  pair.append(f2, f3); side.append(p, pair); say.replaceChildren(f1, side); say.classList.add('e-field');
}
/* 502 tests, one circle each. SGS Hong Kong, September 2025 */
function tests() {
  const f = el('figure', 'e-502'), r = el('div', 'e-sc');
  r.innerHTML = `<span><b>0</b>${T('detected', '項檢出', '项检出')}</span><i></i><span><b>502</b>${T('residues tested', '項農藥殘留檢測', '项农药残留检测')}</span>`;
  f.append(r); return f;
}

function home() {
  const main = $('main'), hero = $('main > section'), season = $('#season'), pre = $('.sp-pre'), box = $('#farm-box'), way = $('.sp-delivery'), memo = $('main > .bg-tertiary-fixed');
  const week = $('#season .sp-weekrow option')?.textContent;
  const B0 = d.dataset.tone === 'blend'; /* the theme line now lives on the home page; the shop opens with a plain label */
  lines($('h1', hero), B0 ? T(['The Farm Shop'], ['農莊商店'], ['农庄商店']) : T(['Farming is a science,', 'and a craft'], ['種田是科學，', '也是手藝'], ['种田是科学，', '也是手艺']));
  $('h1 + p', hero).textContent = week ? T(`Next harvest, ${week}`, `下一批收成，${week}`) : T('San Tin, Hong Kong', '元朗新田', '香港元朗新田');
  const pic = el('picture', 'e-hero'), so = el('source'); so.media = '(min-width: 768px)'; so.srcset = url(TONE[1]); pic.append(so, img(TONE[0], T('The farm in San Tin', '新田農場', '新田农场'), true)); hero.firstElementChild.lastElementChild.replaceChildren(pic);
  const G = d.dataset.grad, B = d.dataset.tone === 'blend';
  /* a sun that rises once, no photograph */
  if (!B && (G === 'glow' || G === 'day')) { const sky = el('div', 'e-hero e-sky'); sky.append(el('i')); pic.replaceWith(sky); }
  if (G === 'bands') { const n = $$('a.font-headline').find((a) => a.getAttribute('href').includes('/swiss-chard/'))?.textContent.trim().replace(zh ? /[\sA-Za-z]+$/ : /[^\x20-\x7e]+.*$/, '').trim(); if (n) hero.append(el('small', 'e-from', T(`Every colour here comes from our ${n.toLowerCase().replace('swiss', 'Swiss')}`, `顏色全部來自農場的${n}`, `颜色全部来自农场的${n}`))); }
  const cta = $('.btn-primary', hero), alt = $('.sp-heroalt', hero); if (cta) { cta.href = '#season'; cta.textContent = T('Shop the harvest', '選購當季收成', '选购当季收成'); } if (alt) { alt.href = '#farm-box'; alt.textContent = T('Farm box', '農場菜箱', '农场菜箱'); }

  /* who we are, three pictures around one sentence */
  const say = el('section', 'e-say'), p = el('p'); lines(p, T(['In San Tin we grow vegetables,', 'raise fish and keep bees.', 'What goes in and what stays out,', 'we write it all down.'], ['我們在新田種菜、', '養魚、養蜂。', '用過甚麼，沒用過甚麼，', '都寫下來。'], ['我们在新田种菜、', '养鱼、养蜂。', '用过什么，没用过什么，', '均有记录。']));
  say.append(img('f-ming.webp', T('Lifting beetroot in the net house', '在網室收成紅菜頭', '在网室采收甜菜根')), p, img('f-fish.webp', T('Tilapia in the pond', '塘裏的彩虹鯛', '塘里的彩虹鲷')), img('f-comb.webp', T('Honeycomb held to the light', '迎光的蜂巢', '迎光的蜂巢')));

  $$('.product-row').forEach((r) => {
    const a = $('a.font-headline', r), s = a.getAttribute('href').match(/shop\/([a-z-]+)\//)[1], f = $('.sp-pic', r); $('span', a)?.remove();
    if (FARM.has(s)) f.replaceChildren(img(`f-${s}.webp`)); else if (s in BLANK) f.replaceChildren(label(a.textContent.trim(), BLANK[s])); else if (WHOLE[s]) { f.replaceChildren(img(`cut-${s}.webp`)); f.classList.add('e-whole'); }
  });
  $('h2', season).textContent = T('In Season', '當季收成', '当季收成');

  /* one crop, on record */
  const rec = el('section', 'e-rec'), t = el('div'), dl = el('dl'), row = (a, b) => { const x = el('div'); x.append(el('dt', '', a), el('dd', '', b)); dl.append(x); };
  row(T('Left out', '不使用'), T('Any pesticide, including organic ones, and chemical fertilizers', '任何農藥（包括有機農藥）及化學肥料', '任何农药（包括有机农药）及化学肥料'));
  row(T('Put in', '使用'), T('Fermented enzyme made on the farm from food scraps that never reached a table', '農場自製發酵酵素，原料為食用前的廚餘', '农场自制发酵酵素，原料为餐前厨余'));
  row(T('Tested', '化驗', '检测'), T('SGS Hong Kong, September 2025. 502 pesticide residues checked in a sample, none detected', 'SGS 香港，2025 年 9 月。抽樣檢驗 502 項農藥殘留，全部未檢出', 'SGS 香港，2025 年 9 月。抽样检测 502 项农药残留，全部未检出'));
  const more = el('a', 'e-link', T('Read the full record', '看完整紀錄', '查看完整记录')); more.href = linkOf('bitter-melon');
  t.append(el('h2', '', T('Bitter Melon, on Record', '苦瓜的紀錄', '苦瓜的记录')), dl, more, el('small', '', T('Crops we have not tested say so on their page.', '未化驗的產品，頁面上會寫明。', '尚未检测的产品，页面上会注明。'))); rec.append(img('f-melon.webp', T('White bitter melon in a basket', '一籃白苦瓜', '一篮白苦瓜')), t);

  $$('main > section h2').find((h) => /Keep Out|交代|说明/.test(h.textContent))?.closest('main > section').classList.add('sp-gone');
  const bee = $$('main > section h2').find((h) => /Native Bee|蜜蜂/.test(h.textContent))?.closest('main > section'); if (bee) { bee.classList.add('e-bee'); const i = $('img', bee); if (i) { i.removeAttribute('srcset'); i.removeAttribute('sizes'); i.src = url('f-keeper.webp'); i.alt = T('Checking a frame from the hive', '檢查蜂箱巢框', '检查蜂箱巢框'); } }
  const year = yearRing(), poem = verse(), under = soil(); [say, season, under, rec, box, year, poem, pre, way].forEach((x) => x && main.insertBefore(x, memo)); if (bee) main.insertBefore(bee, way);
  if (G === 'day') main.insertBefore(poem, $$('main > .bg-tertiary-fixed:not(.e-bee)').pop() ?? null); /* the page ends at moonrise */
  if (B) { /* photograph and gradient from one source: every picture lights the page around it */
    const dusk = el('picture'), ds = el('source'); ds.media = '(min-width: 768px)'; const dk = d.dataset.mode === 'dark' ? '-d' : ''; ds.srcset = url(`k-dusk${dk}.webp`); dusk.append(ds, img(`k-dusk${dk}-m.webp`)); $('img', poem).replaceWith(dusk);
    plate(say); main.insertBefore(under, season); $('dl', rec).after(tests());
    if (d.dataset.motion) { /* interactive version: the harvest wheel above the full list */
      const its = $$('.product-row').map((r) => { const a = $('a.font-headline', r), im = $('.sp-pic img', r), s = a.getAttribute('href').match(/shop\/([a-z-]+)\//)[1]; return FARM.has(s) && im ? { name: a.textContent.trim(), hook: $('.sp-hook', r)?.textContent, price: [...($('.sp-price', r)?.children ?? [])].slice(0, 2).map((c) => c.textContent.replace(/\s+/g, ' ').trim()).join(' '), href: a.href, img: im.src } : null; }).filter(Boolean);
      if (its.length > 4) { const sec = el('section', 'h-wheel'), w = wheel(its, T, zh); sec.append(el('h2', '', T('From the Farm', '農場出品', '农场出品')), w); main.insertBefore(sec, under); requestAnimationFrame(() => w.start()); }
    }
    [...$$('.e-say .e-ph > img'), $('.sp-box img'), $('img', bee ?? document.createElement('i'))].forEach((i) => { if (!i) return; const h = el('span', 'e-halo'), g = i.cloneNode(); g.alt = ''; g.setAttribute('aria-hidden', 'true'); i.replaceWith(h); h.append(g, i); });
  }
}

function product(s) {
  const side = $('#add-form').closest('.lg\\:col-span-5'), p = side?.previousElementSibling; if (!p) return; p.classList.add('e-stage');
  if (FARM.has(s)) p.replaceChildren(img(`f-${s}.webp`, $('h1').textContent.trim(), true)); else if (s in BLANK) p.replaceChildren(label($('h1').textContent.trim(), BLANK[s])); else if (WHOLE[s]) { p.replaceChildren(img(`cut-${s}.webp`, $('h1').textContent.trim(), true)); p.classList.add('e-whole'); }
  if (zh) { const sub = $('h1 + p'); if (sub && /^[\x20-\x7e]+$/.test(sub.textContent.trim())) sub.remove(); }
}
if (d.dataset.ready) go(); else addEventListener('sp-ready', go, { once: true });
export { soil, tests };
