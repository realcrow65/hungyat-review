/* Look 6, "Harvest colours": every crop is a specimen on a colour taken from the crop itself, with its botanical name and its months.
   Built from Larry's Hung Yat board (Pantone crop cards, labelled specimens, navy and gold sun-and-water marks). Runs after shop-plus. */
const d = document.documentElement, zh = d.lang.startsWith('zh'), cn = d.lang === 'zh-Hans';
const T = (en, tc, sc) => cn ? sc ?? tc : zh ? tc : en;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, c = '', x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const url = (f) => new URL(`./${f}`, import.meta.url).href;
/* slug: [colour, botanical name, 1 if we have a cut-out] */
const S = {
  'heirloom-tomatoes': ['#c98a7c', 'Solanum lycopersicum'], 'cherry-tomatoes': ['#f2705a', 'Solanum lycopersicum var. cerasiforme'], 'salad-lettuce': ['#b9d766', 'Lactuca sativa'], cauliflower: ['#f3bd52', 'Brassica oleracea var. botrytis'],
  cabbage: ['#c3dc86', 'Brassica oleracea var. capitata', 1], broccoli: ['#9fcfa9', 'Brassica oleracea var. italica', 1], 'choy-sum': ['#f6dc5e', 'Brassica rapa var. parachinensis', 1], 'swiss-chard': ['#f3879f', 'Beta vulgaris var. cicla', 1], kale: ['#8fc3a0', 'Brassica oleracea var. sabellica'],
  beetroot: ['#d9688a', 'Beta vulgaris'], radish: ['#f07fa8', 'Raphanus sativus'], carrots: ['#f8a04e', 'Daucus carota'], fennel: ['#cbe3a2', 'Foeniculum vulgare'], celery: ['#d3e68c', 'Apium graveolens', 1], onions: ['#dcaac0', 'Allium cepa', 1], sweetcorn: ['#fbd24d', 'Zea mays', 1],
  'butternut-squash': ['#f7b765', 'Cucurbita moschata', 1], zucchini: ['#a3cc86', 'Cucurbita pepo', 1], cucumber: ['#a8d6a0', 'Cucumis sativus', 1], herbs: ['#9ad4a5', '', 1], eggplant: ['#bca6e2', 'Solanum melongena', 1], 'bitter-melon': ['#cfe284', 'Momordica charantia', 1], 'mini-winter-melon': ['#b3d6c1', 'Benincasa hispida', 1], okra: ['#c5dd82', 'Abelmoschus esculentus', 1], roselle: ['#f08b96', 'Hibiscus sabdariffa', 1], 'edible-flowers': ['#a9b8f2', '', 1],
  watermelon: ['#ff8f86', 'Citrullus lanatus', 1], cantaloupe: ['#fcc487', 'Cucumis melo', 1], lychee: ['#f9aaa0', 'Litchi chinensis', 1], longan: ['#e6cb98', 'Dimocarpus longan', 1],
  'fruit-honey': ['#f4b63f', 'Apis cerana'], 'winter-honey': ['#eed28c', 'Apis cerana'], 'fermented-honey': ['#f7be4a', 'Apis cerana', 1], honeycomb: ['#eea93a', 'Apis cerana'],
  'rainbow-tilapia': ['#f4b9b6', '', 1], 'jade-perch': ['#93c3dc', 'Scortum barcoo', 1], 'red-claw-crayfish': ['#7fa8ee', 'Cherax quadricarinatus', 1] };
const pic = (s, eager) => { const i = el('img', 'b6-cut'); i.src = url(`cut-${s}.webp`); i.alt = ''; i.width = i.height = 640; i.decoding = 'async'; if (!eager) i.loading = 'lazy'; return i; };
const months = (m) => { const o = el('div', 'b6-months'); o.setAttribute('role', 'img'); o.setAttribute('aria-label', T(`Harvest months: ${m.join(', ')}`, `收成月份：${m.join('、')}月`)); for (let k = 1; k <= 12; k++) o.append(el('i', m.includes(k) ? 'on' : '')); const s = m.filter((x) => !m.includes((x + 10) % 12 + 1))[0], runs = m.filter((x) => !m.includes(x % 12 + 1)).length;
  if (runs === 1) { const e1 = m.find((x) => !m.includes(x % 12 + 1)), M = (x) => zh ? `${x}月` : new Date(Date.UTC(2026, x - 1, 1)).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }); const w = el('div', 'b6-when'); w.append(o, el('small', '', T(`Harvest ${M(s)} to ${M(e1)}`, `收成期 ${M(s)}至${M(e1)}`, `采收期 ${M(s)}至${M(e1)}`))); return w; }
  return o; };
const go = () => {
  if (d.dataset.look !== '6') return;
  if (document.body.classList.contains('sp-shop')) home();
  if ($('#add-form')) product($('#add-form').dataset.slug);
  d.dataset.b6 = 'on';
};
const nameOf = (s) => { try { return JSON.parse($('#shop-catalogue').textContent)[s].name; } catch { return s; } };
const linkOf = (s) => $(`.product-row a[href*="/${s}/"]`)?.getAttribute('href') ?? '#season';

function home() {
  const main = $('main'), hero = $('main > section'), season = $('#season'), pre = $('.sp-pre'), box = $('#farm-box'), way = $('.sp-delivery');
  /* first screen */
  $('h1', hero).replaceChildren(...T(['Farming is a science,', 'and a craft'], ['種田是科學，', '也是手藝'], ['种田是科学，', '也是手艺']).flatMap((x) => [el('span', '', x), ' ']));
  $('h1 + p', hero).textContent = T('Hung Yat Farm, San Tin. We write down what goes into every crop and what stays out. If it has been tested, the result is on its page.', '元朗新田，鴻日農莊。每款出品用過甚麼、沒用過甚麼，我們都寫下來。驗過的，附上結果。', '香港元朗新田，鸿日农庄。每款产品用了什么、没用什么，均有记录。已检测的，附上结果。');
  const wall = el('div', 'b6-wall');
  ['cabbage', 'swiss-chard', 'sweetcorn', 'edible-flowers', 'onions', 'celery', 'choy-sum', 'zucchini', 'broccoli'].forEach((s, i) => { const a = el('a'); a.href = linkOf(s); a.style.setProperty('--c', S[s][0]); a.style.setProperty('--i', i); a.append(pic(s, true), el('span', '', nameOf(s))); wall.append(a); });
  hero.firstElementChild.lastElementChild.replaceChildren(wall);
  const cta = $('.btn-primary', hero), alt = $('.sp-heroalt', hero); if (cta) { cta.href = '#season'; cta.textContent = T('Shop the harvest', '選購當季收成', '选购当季收成'); } if (alt) { alt.href = '#farm-box'; alt.textContent = T('Farm box', '農場菜箱', '农场菜箱'); }
  const wk = $('#season .sp-weekrow option'); if (wk && cta) { const n = el('p', 'b6-next', T(`Next harvest: ${wk.textContent}`, `下一批收成：${wk.textContent}`)); $('h1 + p', hero).after(n); }
  /* product cards */
  $$('.product-row').forEach((r) => {
    const link = $('a.font-headline', r), s = link.getAttribute('href').match(/shop\/([a-z-]+)\//)[1], [c, latin, cut] = S[s] ?? ['#dfe3ee', ''], p = $('.sp-pic', r);
    r.style.setProperty('--c', c); if (cut) { p.replaceChildren(pic(s)); p.classList.add('is-cut'); }
    if (zh) $('span', link)?.remove();
    if (latin) { const i = el('i', 'b6-latin', latin.split(' var.')[0]); i.lang = 'la'; link.after(i); }
    const m = r.dataset.months.split(',').map(Number); if (m.length < 12) $('.sp-hook', r)?.after(months(m));
  });
  $('h2', season).textContent = T('In Season', '當季收成', '当季收成');
  /* one crop, fully on record */
  const rec = el('section', 'b6-rec'), w = el('div', 'sp-wrap'), fig = el('div', 'b6-fig'), plate = el('div', 'b6-plate'), L = el('dl'), R = el('dl');
  const row = (a, b) => { const x = el('div'); x.append(el('dt', '', a), el('dd', '', b)); return x; };
  L.append(row(T('Left out in growing', '種植時不使用', '种植时不使用'), T('Any pesticide, including organic ones, and chemical fertilizers', '任何農藥（包括有機農藥）及化學肥料', '任何农药（包括有机农药）及化学肥料')), row(T('Put in', '使用'), T('Fermented enzyme we make on the farm from food scraps that never reached a table', '農場自製發酵酵素，原料為食用前的廚餘', '农场自制发酵酵素，原料为餐前厨余')));
  R.append(row(T('Tested', '化驗', '检测'), T('SGS Hong Kong, September 2025: 502 pesticide residues checked, none detected. This is a sample result, not a test of every batch', 'SGS 香港，2025 年 9 月：抽樣檢驗 502 項農藥殘留，全部未檢出。此為抽樣結果，並非逐批化驗', 'SGS 香港，2025 年 9 月：抽样检测 502 项农药残留，全部未检出。此为抽样结果，并非逐批检测')), row(T('Harvested', '收成'), T('June to December', '6 月至 12 月')));
  plate.style.setProperty('--c', S['bitter-melon'][0]); plate.append(pic('bitter-melon')); const lat = el('i', 'b6-latin', 'Momordica charantia'); lat.lang = 'la'; plate.append(lat);
  const more = el('a', 'b6-more', T('Read the full bitter melon record', '看苦瓜的完整紀錄', '查看苦瓜的完整记录')); more.href = linkOf('bitter-melon');
  fig.append(L, plate, R); w.append(el('h2', '', T('What a Crop Record Looks Like', '一份收成，一份紀錄', '一份收成，一份记录')), el('p', '', T('Bitter melon, as an example. Crops we have not tested yet say so on their page.', '以苦瓜為例。未化驗的產品，頁面上會寫明未驗。', '以苦瓜为例。尚未检测的产品，页面上会如实注明。')), fig, more); rec.append(w);
  /* the farm itself, real photographs */
  const land = el('section', 'b6-land');
  [['kale-rows.C29fstJo_10H4uq.webp', T('Kale, in the field', '田裏的羽衣甘藍', '田里的羽衣甘蓝')], ['news-harvest-baskets.Ep7yvvjh_ZtR0G7.webp', T('Tomatoes, just picked', '剛摘下的番茄', '刚采摘的番茄')], ['hive-frame-bees.CCWGy4m4_ZCf6Vt.webp', T('A frame from the hive', '蜂箱裏的巢框', '蜂箱里的巢框')]].forEach(([f, t]) => { const g = el('figure'), i = el('img'); i.src = url(f); i.alt = t; i.loading = 'lazy'; g.append(i, el('figcaption', '', t)); land.append(g); });
  $$('main > section h2').find((h) => /Keep Out|交代|说明/.test(h.textContent))?.closest('main > section').classList.add('sp-gone'); /* the same facts, now told once */
  const memo = $('main > .bg-tertiary-fixed'); [season, box, rec, pre, land, way].forEach((x) => x && main.insertBefore(x, memo));
}

function product(s) {
  const [c, latin, cut] = S[s] ?? []; if (!c) return;
  d.style.setProperty('--c', c); const side = $('#add-form').closest('.lg\\:col-span-5'), p = side?.previousElementSibling; if (!p) return;
  p.classList.add('b6-stage'); if (cut) { p.replaceChildren(pic(s, true)); p.classList.add('is-cut'); }
  const sub = $('h1 + p'); if (latin && sub) { sub.textContent = latin; sub.lang = 'la'; sub.classList.add('b6-latin'); } else if (zh && sub) sub.remove();
}
if (d.dataset.ready) go(); else addEventListener('sp-ready', go, { once: true });
