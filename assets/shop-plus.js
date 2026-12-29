import './look.js'; import './brand.js'; import './elegant.js'; /* review only: look options */
/* Hung Yat shop v4: search, filters, product grid with steppers, delivery day, free-delivery bar,
   harvest box with swaps, store-and-cook tips, SF pickup, shortage choice and payment choice.
   Terms come from shop-config.json and are samples until the farm confirms them. */
import { status, cur, today, data as harvest } from './harvest-forecast.js';
import { r as readBag, w as writeBag } from './bag.Ded5DKOH.js';
const cfg = await fetch(new URL('./shop-config.json', import.meta.url)).then((r) => r.json());
const cat = JSON.parse(document.getElementById('shop-catalogue')?.textContent ?? '{}');
if (cat['red-claw-crayfish']) cat['red-claw-crayfish'].options[0].price = 180; /* HK$360 a kg to direct customers, Tiffana 9 Dec 2026 */
cat['season-box'] = document.documentElement.lang.startsWith('zh') ? {"name": "整季菜箱", "varieties": [], "options": [{"label": "6 款，每星期一箱，共 12 箱", "price": 2210}, {"label": "6 款，隔星期一箱，共 6 箱", "price": 1165}, {"label": "8 款，每星期一箱，共 12 箱", "price": 3075}, {"label": "8 款，隔星期一箱，共 6 箱", "price": 1620}, {"label": "10 款，每星期一箱，共 12 箱", "price": 4860}, {"label": "10 款，隔星期一箱，共 6 箱", "price": 2565}]} : {"name": "Season box", "varieties": [], "options": [{"label": "6 items, weekly, 12 boxes", "price": 2210}, {"label": "6 items, every two weeks, 6 boxes", "price": 1165}, {"label": "8 items, weekly, 12 boxes", "price": 3075}, {"label": "8 items, every two weeks, 6 boxes", "price": 1620}, {"label": "10 items, weekly, 12 boxes", "price": 4860}, {"label": "10 items, every two weeks, 6 boxes", "price": 2565}]};
const stories = (await fetch(new URL('./product-stories.json', import.meta.url)).then((r) => r.json())).items;
const zh = document.documentElement.lang.toLowerCase().startsWith('zh');
const L = (en, tc) => (zh ? tc : en);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls = '', text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const btn = (cls, text) => { const b = el('button', cls, text); b.type = 'button'; return b; };
const asset = (f) => new URL(`./${f}`, import.meta.url).href;
const NAME = zh ? 1 : 0;
const PER = [0.60478, L('a catty', '每斤')];
const money = (n) => `HK$${n.toLocaleString('en-HK')}`;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const prefs = Object.assign({ method: 'home', day: '', every: 'once' }, store.get('hy-prefs', {}));
const save = () => { store.set('hy-prefs', prefs); window.dispatchEvent(new Event('prefs-change')); };

/* simplified Chinese sits beside English and traditional in the switch */
{ const tc = $('nav a[hreflang="zh-Hant"]'); if (tc && !$('nav a[hreflang="zh-Hans"]')) { const a = tc.cloneNode(false), s = tc.previousElementSibling.cloneNode(true); a.href = tc.getAttribute('href').replace('zh/shop', 'cn/shop'); a.hreflang = a.lang = 'zh-Hans'; a.removeAttribute('aria-current'); a.className = 'px-2 py-1 transition-colors text-on-surface-variant hover:text-primary'; a.textContent = '\u7b80'; tc.after(s, a); } }
/* no year-round claim for fish: hide the month strip until the farm confirms */
if (/tilapia|perch|crayfish/.test($('#add-form')?.dataset.slug ?? '')) $$('main ol').find((o) => o.children.length === 12)?.parentElement.remove();

/* ---------- dates ---------- */
const MS = 864e5, iso = (d) => d.toISOString().slice(0, 10), at = (s) => new Date(`${s}T00:00:00Z`);
const fmt = (d) => zh ? `${d.getUTCMonth() + 1}月${d.getUTCDate()}日（${'日一二三四五六'[d.getUTCDay()]}）` : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).replace(',', '');
const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Hong_Kong', hour: '2-digit', hour12: false }).format(new Date()));
const days = [];
for (let i = 0; days.length < 5 && i < 30; i++) {
  const d = new Date(+at(today) + i * MS), cut = new Date(+d - cfg.cutoffDaysBefore * MS);
  if (!cfg.deliveryWeekdays.includes(d.getUTCDay())) continue;
  if (iso(cut) > today || (iso(cut) === today && hour < cfg.cutoffHour)) days.push({ id: iso(d), d, cut });
}
if (!days.some((x) => x.id === prefs.day)) prefs.day = days[0].id;
const chosen = () => days.find((x) => x.id === prefs.day) ?? days[0];
const METHODS = [['home', L('Home delivery', '送貨上門')], ['sf', L('SF station', '順豐站自取')], ['farm', L('Farm pickup', '農場自取')]];
const freeAt = (m) => (m === 'sf' ? cfg.sfFreeFrom : cfg.freeFrom);
const boxFee = () => (prefs.method === 'farm' ? 0 : prefs.method === 'sf' ? cfg.sfFee : cfg.homeFee);
const feeFor = (m, sum) => m === 'farm' || sum >= freeAt(m) ? 0 : m === 'sf' ? cfg.sfFee : cfg.homeFee;

/* ---------- bag ---------- */
const valid = () => readBag().filter((i) => cat[i.slug]?.options[i.option]);
const total = () => valid().reduce((s, i) => s + (cat[i.slug].options[i.option].price ?? 0) * i.qty, 0);
const seasonBoxes = () => valid().filter((i) => i.slug === 'season-box').reduce((s, i) => s + i.qty * cfg.season.plans[i.option % 2 ? 'fortnight' : 'week'].boxes, 0);
const rest = () => valid().filter((i) => i.slug !== 'season-box').reduce((s, i) => s + (cat[i.slug].options[i.option].price ?? 0) * i.qty, 0);
const feeAll = () => seasonBoxes() * boxFee() + (valid().some((i) => i.slug !== 'season-box') ? feeFor(prefs.method, rest()) : 0);
const count = () => valid().reduce((s, i) => s + i.qty, 0);
const qtyOf = (slug) => readBag().filter((i) => i.slug === slug && i.option === 0 && !i.variety).reduce((s, i) => s + i.qty, 0);
function setQty(slug, n) {
  const b = readBag(), k = b.findIndex((i) => i.slug === slug && i.option === 0 && !i.variety);
  if (k >= 0) n > 0 ? (b[k].qty = Math.min(n, 99)) : b.splice(k, 1); else if (n > 0) b.push({ slug, option: 0, qty: n, variety: '' });
  writeBag(b);
}
const live = el('div', 'sr-only'); live.setAttribute('role', 'status'); document.body.append(live);
const say = (t) => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 30); };
function stepper(name, get, set) {
  const w = el('div', 'sp-step'); w.setAttribute('role', 'group'); w.setAttribute('aria-label', name);
  const less = btn('', '−'), n = el('span'), more = btn('', '+');
  less.setAttribute('aria-label', L(`One less: ${name}`, `減一份：${name}`)); more.setAttribute('aria-label', L(`One more: ${name}`, `加一份：${name}`));
  less.onclick = () => set(get() - 1); more.onclick = () => set(get() + 1);
  w.append(less, n, more); w.update = () => { n.textContent = get(); }; w.update(); return w;
}

const weight = (o) => { const m = o.label.match(/([\d.]+)\s*(kg|公斤|g|克)/); return m ? Number(m[1]) / (/^(g|克)$/.test(m[2]) ? 1000 : 1) : 0; };
/* price per catty, the way Hong Kong markets quote it */
function catty(o) {
  const m = o.label.match(/([\d.]+)\s*(kg|公斤|g|克)/); if (!m || o.price === null) return '';
  const kg = Number(m[1]) / (/^(g|克)$/.test(m[2]) ? 1000 : 1);
  return L(`${money(Math.round(o.price / kg * PER[0]))} ${PER[1]}`, `${PER[1]} ${money(Math.round(o.price / kg * PER[0]))}`);
}

/* ---------- delivery picker (shop, bag, order page share one choice) ---------- */
function daySelect() {
  const s = el('select', 'sp-select'); s.setAttribute('aria-label', L('Delivery day', '送貨日'));
  days.forEach((x) => { const o = el('option', '', fmt(x.d)); o.value = x.id; s.append(o); });
  s.value = prefs.day; s.onchange = () => { prefs.day = s.value; save(); };
  window.addEventListener('prefs-change', () => { s.value = prefs.day; }); return s;
}
function methodChips() {
  const g = el('div', 'sp-chips'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', L('How to get it', '收貨方式'));
  METHODS.forEach(([id, t]) => { const b = btn('sp-chip sp-way', t); b.append(el('small', '', id === 'farm' ? L('Free, Yuen Long', '免費，元朗') : L(`${money(feeFor(id, 0))}, free from ${money(freeAt(id))}`, `${money(feeFor(id, 0))}，滿 ${money(freeAt(id))} 免費`))); b.onclick = () => { prefs.method = id; save(); }; b.dataset.id = id; g.append(b); });
  const draw = () => $$('button', g).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === prefs.method)));
  window.addEventListener('prefs-change', draw); draw(); return g;
}
const HK = [['Central and Western', '中西區'], ['Wan Chai', '灣仔'], ['Eastern', '東區'], ['Southern', '南區'], ['Yau Tsim Mong', '油尖旺'], ['Sham Shui Po', '深水埗'], ['Kowloon City', '九龍城'], ['Wong Tai Sin', '黃大仙'], ['Kwun Tong', '觀塘'], ['Kwai Tsing', '葵青'], ['Tsuen Wan', '荃灣'], ['Tuen Mun', '屯門'], ['Yuen Long', '元朗'], ['North', '北區'], ['Tai Po', '大埔'], ['Sha Tin', '沙田'], ['Sai Kung', '西貢'], ['Islands', '離島']];
function districtSelect() {
  const s = el('select', 'sp-select'); s.setAttribute('aria-label', L('District', '地區'));
  const f = el('option', '', L('Your district', '你的地區')); f.value = ''; s.append(f);
  HK.forEach(([e, c]) => { const o = el('option', '', L(e, c)); o.value = e; s.append(o); });
  s.value = prefs.district ?? ''; s.onchange = () => { prefs.district = s.value; save(); };
  window.addEventListener('prefs-change', () => { s.value = prefs.district ?? ''; s.hidden = false; }); return s;
}
function cutoffLine(p) {
  const draw = () => { const c = chosen(); p.textContent = L(`Order by ${fmt(c.cut)}, ${cfg.cutoffHour - 12} pm. ${prefs.method === 'farm' ? 'Collect' : 'Arrives'} ${fmt(c.d)}${prefs.method === 'home' ? `, ${cfg.window}` : ''}.`, `${fmt(c.cut)}下午${cfg.cutoffHour - 12}時截單，${fmt(c.d)}${prefs.method === 'farm' ? '到農場取貨' : prefs.method === 'sf' ? '到順豐站取貨' : `${cfg.windowZh}送到`}。`); };
  window.addEventListener('prefs-change', draw); draw(); return p;
}
function feeLine(p) {
  const draw = () => { p.textContent = prefs.method === 'farm' ? L('No fee. Yuen Long, by arrangement.', '免費。元朗，需預約。') : L(`${money(feeFor(prefs.method, 0))}, or free from ${money(freeAt(prefs.method))}.`, `運費 ${money(feeFor(prefs.method, 0))}，滿 ${money(freeAt(prefs.method))} 免運費。`); };
  window.addEventListener('prefs-change', draw); draw(); return p;
}

/* ---------- pre-order: a capped share of next month's forecast, kept for homes ---------- */
const PRE = (() => {
  const mon = today.slice(0, 7), sold = harvest.demo?.on ? harvest.demo : null; if (!sold) return [];
  const later = harvest.months.filter((m) => m > mon), use = later.length ? later[0] : harvest.months.includes(mon) ? mon : null; if (!use) return [];
  const [y, m] = use.split('-').map(Number), last = new Date(Date.UTC(y, m, 0)).getUTCDate(), en = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' });
  return [[1, 7], [8, 14], [15, 21], [22, last]].map(([a, b], i) => {
    let send = null; /* first delivery day in that week that can still be ordered */
    for (let k = a; k <= b && !send; k++) { const d = new Date(Date.UTC(y, m - 1, k)), cut = new Date(+d - cfg.cutoffDaysBefore * MS); if (cfg.deliveryWeekdays.includes(d.getUTCDay()) && (iso(cut) > today || (iso(cut) === today && hour < cfg.cutoffHour))) send = { d, cut }; }
    const quota = {}; for (const s in harvest.weekly) { const kg = harvest.weekly[s][use][i], n = Math.floor(kg * sold.onlineShare / sold.packSize[s] + 1e-9); if (cat[s] && n > 0) quota[s] = n; } for (const s in sold.weeklyKg) if (cat[s]) quota[s] = Math.floor(sold.weeklyKg[s] / sold.packSize[s]);
    return { m, month: L(en, `${m}月`), range: L(`${a} to ${b} ${en}`, `${m}月${a}至${b}日`), names: [`Pre-order, ${a} to ${b} ${en}`, `\u9810\u8a02，${m}月${a}至${b}日`, `\u9884\u8ba2，${m}月${a}至${b}日`], cut: send?.cut, quota };
  }).filter((w) => w.cut).concat([1, 2].map((k) => { /* the two months after: open to pre-order, portions not set yet */
    const f = new Date(Date.UTC(y, m - 1 + k, 1)), mm = f.getUTCMonth() + 1, name = f.toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' }); let d = f;
    while (!cfg.deliveryWeekdays.includes(d.getUTCDay())) d = new Date(+d + MS);
    return { m: mm, month: L(name, `${mm}月`), range: L(name, `${mm}月`), names: [`Pre-order, ${name}`, `\u9810\u8a02，${mm}月`, `\u9884\u8ba2，${mm}月`], cut: new Date(+d - cfg.cutoffDaysBefore * MS), quota: {} };
  }));
})();
const SPAN = PRE.length ? L(`${PRE[0].month} to ${PRE.at(-1).month}`, `${PRE[0].month}至${PRE.at(-1).month}`) : '';
const SEASON = { slug: 'season-box', range: SPAN, sizes: [6, 8, 10], plans: ['week', 'fortnight'] };
const seasonOpt = (size, plan) => SEASON.sizes.indexOf(size) * 2 + SEASON.plans.indexOf(plan);
const isSeason = (i) => i.slug === SEASON.slug;
const weekOf = (v) => PRE.find((w) => w.names.includes(v)), isPre = (i) => isSeason(i) || /^(Pre-order, |\u9810\u8a02，|\u9884\u8ba2，)/.test(i.variety ?? '');
const preQty = (w, s) => readBag().filter((i) => i.slug === s && w.names.includes(i.variety)).reduce((x, i) => x + i.qty, 0);
/* what a shopper can do with each product: buy now, pre-order, or wait for the season */
const soldOut = new Set(today <= cfg.soldOutUntil ? cfg.soldOut : []);
const canPre = (s, w = W) => Boolean(w) && !/honey/.test(s) && Boolean(cfg.months[s]?.includes(w.m));
const buyable = (s) => !soldOut.has(s) && status(s)?.kind !== 'next' && cfg.months[s]?.includes(Number(today.slice(5, 7)));
const capOf = (w, s) => w.quota[s] ?? (canPre(s, w) ? 99 : 0);
const monthName = (m) => zh ? `${m}月` : new Date(Date.UTC(2026, m - 1, 1)).toLocaleDateString('en-GB', { month: 'long', timeZone: 'UTC' });
const backIn = (s) => { const now = Number(today.slice(5, 7)), m = [...Array(11)].map((_, k) => (now + k) % 12 + 1).find((x) => cfg.months[s]?.includes(x)); return m ? L(`Back in ${monthName(m)}`, `${monthName(m)}再有`) : L('Next harvest to confirm', '等下一批收成'); };
let W = PRE.find((w) => w.range === store.get('hy-week', '')) ?? PRE[0];
const setWeek = (w) => { W = w; store.set('hy-week', w.range); window.dispatchEvent(new Event('week-change')); };
function weekSelect() {
  const s = el('select', 'sp-select'); s.setAttribute('aria-label', L('Harvest week for your pre-order', '選擇預訂收成的星期'));
  PRE.forEach((w, i) => { const o = el('option', '', w.range); o.value = i; s.append(o); }); const f = () => { s.value = PRE.indexOf(W); }; f();
  s.onchange = () => setWeek(PRE[s.value]); window.addEventListener('week-change', f); return s;
}
function whenRows(s) {
  const d = el('dl', 'sp-when'), row = (a, b, k) => { const x = el('div', k); x.append(el('dt', '', a), el('dd', '', b)); d.append(x); };
  row(L('Now', '現時'), buyable(s) ? L('In stock', '有貨') : soldOut.has(s) ? L('Sold out', '售罄') : status(s)?.kind === 'next' ? L('Not harvested yet', '尚未收成') : L('Out of season', '非當造'), buyable(s) ? 'is-in' : 'is-out');
  if (!buyable(s) && canPre(s)) { const n = W.quota[s] === undefined ? null : W.quota[s] - preQty(W, s); row(W.month, n === null ? L('Pre-order open', '可以預訂') : n > 0 ? L(`${n} to pre-order`, `可訂 ${n} 份`) : L('All in your bag', '已全部加入購物袋'), 'is-pre'); }
  return d;
}
function preButton(s, cls = 'sp-add sp-topre') {
  if (preQty(W, s)) return stepper(cat[s].name, () => preQty(W, s), (n) => setPre(W, s, n));
  const b = btn(cls, L(`Pre-order for ${W.month}`, `預訂${W.month}`)); b.setAttribute('aria-label', `${b.textContent}: ${cat[s].name}, ${W.range}`);
  b.onclick = () => { setPre(W, s, 1); say(L(`${cat[s].name} pre-ordered for ${W.range}.`, `已預訂${cat[s].name}，${W.range}。`)); }; return b;
}
function setPre(w, s, n) {
  const b = readBag().filter((i) => !(i.slug === s && w.names.includes(i.variety))); n = Math.min(Math.max(n, 0), capOf(w, s));
  if (n) b.push({ slug: s, option: 0, qty: n, variety: w.names[NAME] }); writeBag(b);
}
/* keep pre-order lines in the page language and never above the share */
const tidy = () => {
  const was = readBag(), out = [];
  was.forEach((i) => {
    if (!cat[i.slug] || isSeason(i)) { out.push(i); return; }
    let w = isPre(i) ? weekOf(i.variety) : null;
    if (!w) { if (!isPre(i) && buyable(i.slug)) { out.push(i); return; } if (isPre(i) || !canPre(i.slug)) return; w = W; }
    const v = w.names[NAME], k = out.find((x) => x.slug === i.slug && x.variety === v), q = Math.min((k?.qty ?? 0) + i.qty, capOf(w, i.slug));
    if (k) k.qty = q; else if (q > 0) out.push({ slug: i.slug, option: 0, qty: q, variety: v });
  });
  if (JSON.stringify(out) !== JSON.stringify(was)) writeBag(out);
};
tidy(); window.addEventListener('bag-change', () => setTimeout(tidy));
const preIn = () => valid().filter(isPre), onlyPre = () => valid().length > 0 && preIn().length === valid().length;
const preWeeks = () => [...new Set(preIn().map((i) => isSeason(i) ? SPAN : weekOf(i.variety)?.range).filter(Boolean))].join(L(' and ', '、'));
function preNote(p) {
  const draw = () => { p.hidden = !preIn().length; p.textContent = L(`Pre-order items arrive ${preWeeks()}. We confirm the exact day by WhatsApp.${onlyPre() ? '' : ' They come separately from the rest of this order, and we confirm any delivery fee with you first.'}`, `預訂貨品將於${preWeeks()}送出，我們會以 WhatsApp 確認日期。${onlyPre() ? '' : '預訂貨品與其他貨品分開送遞，運費會先與你確認。'}`); };
  window.addEventListener('bag-change', () => setTimeout(draw)); draw(); return p;
}
function preorderSection() {
  if (!PRE.length) return null;
  const sec = el('section', 'sp-pre'); sec.id = 'preorder'; const box = el('div', 'sp-wrap sp-pre-in'), left = el('div'), right = el('div'); box.append(left, right); sec.append(box);
  left.append(el('h2', '', L(`${SPAN}: a Share of the Harvest Kept for Homes`, `${SPAN}收成，留一份畀屋企`)),
    el('p', '', L('Hotels and restaurants usually take most of what we grow. Many of you have asked how to buy it for home, so we are setting aside part of the harvest for home orders only.', '我哋啲收成，平時多數俾酒店同餐廳訂咗。好多街坊問，想買返屋企食得唔得，所以今次預先留起一份，淨係畀屋企客訂。')),
    el('p', 'sp-pre-cap', L('December is sold out. Portions are limited, and orders close when they are taken.', '12月已售罄。每批份數有限，額滿即止。')));
  const weeks = el('div', 'sp-chips'); weeks.setAttribute('role', 'group'); weeks.setAttribute('aria-label', L('Harvest week', '收成星期'));
  PRE.forEach((x) => { const c = btn('sp-chip', x.range); c.onclick = () => setWeek(x); c.week = x; weeks.append(c); });
  const cut = el('p', 'sp-strong'), foot = el('p', 'sp-small', L('No payment now. Once we confirm, your portion is kept for you. If weather delays the harvest, we message you to change the day.', '現時無需付款。訂單確認後，我們會為你預留。收成受天氣影響，如有延遲，我們會以 WhatsApp 通知你改期。'));
  const go = el('a', 'sp-add sp-pre-go', L('Choose your produce', '選擇預訂產品')); go.href = '#season';
  const off = cfg.season.plans.week, deal = el('div', 'sp-deal'), dgo = el('a', 'sp-add sp-topre', L(`Order the season, save ${off.off}%`, `整季預訂，節省 ${off.off}%`)); dgo.href = '#farm-box'; dgo.onclick = () => window.dispatchEvent(new CustomEvent('season-plan', { detail: 'week' }));
  deal.append(el('strong', '', L('Order the whole season', '整季預訂')), el('p', '', L(`A box from every week's harvest, ${SPAN}. Your boxes are packed first, and you pay month by month.`, `${SPAN}，每星期一箱當週收成。整季客戶優先配貨，按月付款。`)), dgo);
  right.append(deal, el('p', 'sp-pre-ask', L('Or pick single items. When do you want them?', '或逐款預訂，請選擇收成時間')), weeks, cut, go, foot);
  function draw() {
    $$('button', weeks).forEach((c) => c.setAttribute('aria-pressed', String(c.week === W)));
    cut.textContent = L(`Order by ${fmt(W.cut)}, ${cfg.cutoffHour - 12} pm`, `${fmt(W.cut)}下午${cfg.cutoffHour - 12}時截單`);
  }
  draw(); window.addEventListener('week-change', draw); return sec;
}

/* ---------- product stories: why it is worth it, what stays out, what goes in ---------- */
const say2 = (x) => (zh ? x[0] : x[1]);
function lines(list, cls) { const u = el('ul', cls); list.forEach((x) => { const li = el('li'); li.append(el('span', '', say2(x))); if (x[2]) li.append(el('em', '', L('farm to confirm', '待農場確認'))); u.append(li); }); return u; }
function fold(title, open, ...kids) { const d = el('details', 'sp-fold'); d.open = open; d.append(el('summary', '', title), ...kids); return d; }
function storyBody(slug, full) {
  const s = stories[slug], w = el('div', 'sp-story'); if (!s) return w;
  const t = cfg.tips[slug], io = el('div', 'sp-io'), a = el('div'), b = el('div');
  a.append(el('h3', '', L('Left out', '不使用')), lines(s.out, 'sp-out')); b.append(el('h3', '', L('Put in', '使用')), lines(s.in, 'sp-in')); io.append(a, b);
  const proof = el('div'); proof.append(el('p', '', s.test ? say2(s.test) : /honey/.test(slug) ? L('Not tested yet. Bees forage freely, so we make no claim about what they visited.', '尚未化驗。蜜蜂自由採蜜，我們不會就蜜源作任何聲稱。') : L('This one has not been lab tested yet.', '此產品尚未化驗。')));
  if (/tomatoes|lettuce/.test(slug) && s.test) proof.append(el('p', '', L('Pesticide residue has not been lab tested on this crop yet.', '此作物尚未進行農藥殘留化驗。')));
  if (s.food) proof.append(el('p', '', `${say2(s.food)}${L('. That describes the species in general. Ours is not tested yet.', '。以上為該品種的一般資料，並非本農場產品的化驗結果。')}`));
  w.append(fold(L('Why it is worth it', '產品特點'), true, lines(s.why, 'sp-why')), fold(L('What we leave out and put in', '不使用與使用的物料'), true, io), fold(L('Lab results and nutrition', '化驗及營養'), full && Boolean(s.test), proof));
  if (t) { const dl = el('dl', 'sp-tips'); [[L('Keep it', '保存'), t[zh ? 2 : 0]], [L('Cook it', '煮法'), t[zh ? 3 : 1]]].forEach(([x, y]) => { const r = el('div'); r.append(el('dt', '', x), el('dd', '', y)); dl.append(r); }); w.append(fold(L('Keep it and cook it', '保存及煮法'), false, dl)); }
  return w;
}
let sheet;
function openStory(slug, href, imgSrc) {
  if (!sheet) { sheet = el('dialog', 'sp-sheet'); document.body.append(sheet); sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); }); sheet.addEventListener('close', () => { document.documentElement.style.overflow = ''; sheet.redraw = null; }); ['bag-change', 'week-change'].forEach((e) => window.addEventListener(e, () => sheet.redraw?.())); }
  const o = cat[slug].options[0], top = el('div', 'sp-sheet-top'), h = el('div'), x = btn('sp-x', L('Close', '關閉')), foot = el('div', 'sp-sheet-foot'), pr = el('p'), act = el('div'), more = el('a', 'sp-full', L('See the full page', '查看完整介紹')); more.href = href; x.onclick = () => sheet.close();
  if (imgSrc) { const im = el('img'); im.src = imgSrc; im.alt = ''; top.append(im); }
  h.append(el('h2', '', cat[slug].name), el('p', '', say2(stories[slug].hook))); top.append(h, x); sheet.setAttribute('aria-label', cat[slug].name);
  pr.append(el('strong', '', o.price === null ? L('Price to confirm', '價錢待定') : money(o.price)), ` ${o.label}`);
  sheet.redraw = () => { const had = act.contains(document.activeElement); let k; if (!buyable(slug)) k = canPre(slug) ? preButton(slug) : el('span', 'sp-back', backIn(slug)); else if (qtyOf(slug)) k = stepper(cat[slug].name, () => qtyOf(slug), (n) => setQty(slug, n)); else { k = btn('sp-add', L('Add', '加入')); k.onclick = () => setQty(slug, 1); } act.replaceChildren(k); if (had) ($('button:last-child', act) ?? $('button', act))?.focus(); };
  sheet.redraw(); foot.append(pr, act); const body = el('div', 'sp-sheet-body'); body.append(storyBody(slug, false), more); sheet.replaceChildren(top, body, foot); document.documentElement.style.overflow = 'hidden'; sheet.showModal(); body.scrollTop = 0;
}

/* ---------- shop page ---------- */
const season = $('#season');
if (season && $('.product-row')) shopPage();
function shopPage() {
  document.body.classList.add('sp-shop');
  const hero = $('main > section');
  const strip = el('section', 'sp-delivery');
  const inner = el('div', 'sp-wrap'), a = el('div', 'sp-del-main'), b = el('div', 'sp-del-side');
  a.append(methodChips()); b.append(districtSelect()); if (!soldOut.size) b.append(daySelect(), cutoffLine(el('p', 'sp-strong')));
  inner.append(a, b); strip.append(inner); hero.after(strip); const pre = preorderSection(); if (pre) { hero.after(pre); $('#this-week')?.classList.add('sp-gone'); }
  const last = store.get('hy-last', []).filter((i) => cat[i.slug]?.options[i.option]);
  if (last.length && !count()) { const b = btn('sp-again', L(`Order again: ${last.length} items`, `再次訂購上次的 ${last.length} 款`)); b.onclick = () => { writeBag(last); window.dispatchEvent(new Event('bag-open')); b.remove(); }; inner.append(b); }

  const memo = $('main > .bg-tertiary-fixed'); if (memo) $('main').append(memo);

  /* rows -> cards */
  const KIND = ['veg', 'fruit', 'honey', 'fish'];
  const month = Number(today.slice(5, 7)); let shownMonth = month;
  const items = [], heads = $$('.harvest-list');
  const MON = zh ? (m) => `${m}月` : (m) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1];
  heads.forEach((ul, gi) => $$('.product-row', ul).forEach((row, i) => {
    const link = $('a.font-headline', row), slug = link.getAttribute('href').match(/shop\/([a-z-]+)\//)[1];
    const it = { row, slug, kind: KIND[gi], order: gi * 100 + i, st: status(slug), months: row.dataset.months.split(',').map(Number), price: cat[slug].options[0].price, name: cat[slug].name, text: `${row.textContent} ${cfg.alias[slug] ?? ''} ${slug}`.toLowerCase() };
    const pic = row.firstElementChild; pic.classList.add('sp-pic');
    if (cfg.photos[slug]) { const im = $('img', pic); im.removeAttribute('srcset'); im.removeAttribute('sizes'); im.src = asset(cfg.photos[slug].includes('.jpg') ? cfg.photos[slug] : `${cfg.photos[slug]}.webp`); }
    else if (['jade-perch', 'rainbow-tilapia'].includes(slug)) { const im = el('img', 'h-full w-full object-cover'); im.alt = ''; im.loading = 'lazy'; im.width = im.height = 480; im.src = asset(`farm-${slug}-sq.jpg`); pic.replaceChildren(im); }
    else if (cfg.standIns.includes(slug)) { const im = el('img', 'h-full w-full object-cover'); im.alt = ''; im.loading = 'lazy'; im.width = im.height = 480; im.src = asset(`standin-${slug}.jpg`); pic.replaceChildren(im); }
    else { const [t, c] = cfg.tiles[slug] ?? [it.name[0], '#dfe9c9']; const s = el('span', 'sp-tile'); s.lang = 'zh-Hant'; s.style.background = c; [...t].forEach((x) => s.append(el('span', '', x))); pic.replaceChildren(s); }
    $$('.sm\\:hidden, .sm\\:block', row).forEach((x) => x.remove());
    const buy = el('div', 'sp-buy'), pr = el('div', 'sp-price'), o = cat[slug].options[0];
    if (o.price === null) pr.append(el('strong', '', L('Price to confirm', '價錢待定')), el('span', '', o.label));
    else { pr.append(el('strong', '', money(o.price)), el('span', '', o.label)); const c = catty(o); if (c) pr.append(el('small', '', c)); }
    const act = el('div', 'sp-act'); buy.append(pr, act); row.append(buy); $('.quick-add', row)?.parentElement.remove();
    if (stories[slug]) { link.after(el('p', 'sp-hook', say2(stories[slug].hook))); const info = btn('sp-info', L('Why it is different', '產品特點')); info.setAttribute('aria-label', `${info.textContent}: ${it.name}`); info.onclick = () => openStory(slug, link.href, $('img', pic)?.src); act.before(info); }
    $$('.harvest-pill', row).forEach((x) => x.parentElement.remove());
    it.draw = () => {
      const q = qtyOf(slug), had = act.contains(document.activeElement); $('.sp-when', row)?.remove(); buy.before(whenRows(slug));
      if (!buyable(slug)) { act.replaceChildren(canPre(slug) ? preButton(slug) : el('span', 'sp-back', backIn(slug))); }
      else if (q > 0) act.replaceChildren(stepper(it.name, () => qtyOf(slug), (n) => { setQty(slug, n); }));
      else { const b = btn('sp-add', L('Add', '加入')); b.setAttribute('aria-label', `${b.textContent}: ${it.name}`); b.onclick = () => { setQty(slug, 1); say(L(`${it.name} added. Bag total ${money(total())}.`, `已加入${it.name}。合共 ${money(total())}。`)); }; act.replaceChildren(b); }
      if (had) ($('.sp-step button:last-child', act) ?? $('button', act))?.focus();
    };
    it.draw(); items.push(it);
  }));
  heads.forEach((ul) => { ul.previousElementSibling?.remove(); });
  ['bag-change', 'week-change'].forEach((e) => window.addEventListener(e, () => items.forEach((i) => i.draw())));

  /* toolbar */
  const state = { q: '', kind: 'all', only: '', sort: 'best' };
  const bar = el('div', 'sp-bar'), search = el('input', 'sp-search'); search.type = 'search'; search.placeholder = L('Search tomatoes, 菜心, honey', '搜尋：番茄、菜心、蜜糖'); search.setAttribute('aria-label', L('Search the shop', '搜尋產品'));
  const chips = el('div', 'sp-chips sp-scroll'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', L('Filter', '篩選'));
  [['all', L('All', '全部')], ['next', L('Pre-order', '可預訂')], ['now', L('In stock now', '現貨')], ['veg', L('Vegetables', '蔬菜')], ['fruit', L('Fruit', '水果')], ['honey', L('Honey', '蜜糖')], ['fish', L('Fish', '魚及小龍蝦')]].forEach(([id, t]) => { const c = btn('sp-chip', t); c.dataset.id = id; c.onclick = () => { state.kind = id; render(); }; chips.append(c); });
  const sort = el('select', 'sp-select'); sort.setAttribute('aria-label', L('Sort', '排序'));
  [['best', L('In season first', '當造優先')], ['low', L('Price: low to high', '價錢：低至高')], ['high', L('Price: high to low', '價錢：高至低')]].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; sort.append(o); });
  search.oninput = () => { state.q = search.value.trim().toLowerCase(); render(); }; sort.onchange = () => { state.sort = sort.value; render(); };
  const top = el('div', 'sp-bar-top'); top.append(search, sort); bar.append(top, chips);
  const wrap = $('div', season), intro = wrap.firstElementChild, monthBox = $('[role="radiogroup"]', season);
  $('h2', intro).textContent = L('Shop the Farm', '農場商店'); $$('p', intro).forEach((p) => p.remove());
  intro.after(bar);
  const found = el('p', 'sp-found'); found.setAttribute('aria-live', 'polite'); bar.after(found);
  const none = el('p', 'sp-none'); found.after(none);
  const away = el('details', 'sp-away'), sum = el('summary'), awayList = el('ul', 'sp-grid'); away.append(sum, awayList);
  const plan = el('details', 'sp-plan'); plan.append(el('summary', '', L('Planning ahead? See what each month brings', '查看每月收成')), monthBox);
  const flat = el('ul', 'sp-grid'); none.after(flat);
  heads.forEach((ul) => ul.parentElement.classList.add('sp-gone'));
  heads.at(-1).parentElement.after(away, plan);
  $$('.month-btn', monthBox).forEach((m) => m.addEventListener('click', () => { shownMonth = Number(m.dataset.month); render(); flat.scrollIntoView({ block: 'start' }); }));
  const rank = (i) => buyable(i.slug) ? 0 : canPre(i.slug) ? (harvest.weekly[i.slug] ? 0 : 1) : 2;
  function render() {
    const now = shownMonth === month; document.body.classList.toggle('sp-othermonth', !now);
    const hit = (i) => (!state.q || state.q.split(/\s+/).every((w) => i.text.includes(w))) && (state.kind === 'all' || (state.kind === 'now' ? buyable(i.slug) : state.kind === 'next' ? !buyable(i.slug) && canPre(i.slug) : i.kind === state.kind));
    const by = { best: (a, b) => (a.kind === b.kind ? rank(a) - rank(b) : 0) || a.order - b.order, low: (a, b) => (a.price ?? 1e9) - (b.price ?? 1e9), high: (a, b) => (b.price ?? -1) - (a.price ?? -1) }[state.sort];
    const m = items.filter(hit).sort(by), inn = m.filter((i) => now ? buyable(i.slug) || canPre(i.slug) || soldOut.has(i.slug) : i.months.includes(shownMonth)), out = m.filter((i) => !inn.includes(i));
    flat.replaceChildren(...inn.map((i) => i.row)); awayList.replaceChildren(...out.map((i) => i.row));
    away.hidden = !out.length; sum.textContent = L(`Out of season ${now ? 'now' : `in ${MON(shownMonth)}`} (${out.length})`, `${now ? '現時' : MON(shownMonth)}非當造（${out.length}）`); if (state.q && out.length && !inn.length) away.open = true;
    const pn = inn.filter((i) => !buyable(i.slug) && canPre(i.slug)).length, bn = inn.filter((i) => buyable(i.slug)).length; found.textContent = now ? [pn && L(`${pn} to pre-order for ${W.month}`, `${pn} 款可以預訂${W.month}`), bn && L(`${bn} in stock now`, `${bn} 款現貨`)].filter(Boolean).join(L(', ', '，')) : L(`Usually harvested in ${MON(shownMonth)}: ${inn.length}`, `${MON(shownMonth)}通常有收成：${inn.length} 款`);
    none.hidden = m.length > 0; none.textContent = L(`Nothing matches "${state.q}". Try another name, in English or Chinese.`, `找不到「${state.q}」。請嘗試其他名稱，中英文均可。`);
    $$('button', chips).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.id === state.kind)));
  }
  render(); window.addEventListener('week-change', render);
  /* keep the filter row just below whatever bar is already pinned to the top */
  const pin = () => { const hs = $$('header, body > div, body > p').filter((e) => ['sticky', 'fixed'].includes(getComputedStyle(e).position) && e.getBoundingClientRect().top < 5 && e.offsetHeight < 200).map((e) => e.offsetHeight); document.documentElement.style.setProperty('--sp-top', `${Math.max(0, ...hs)}px`); };
  pin(); addEventListener('resize', pin); addEventListener('scroll', pin, { once: true, passive: true });

  if (PRE.length && soldOut.size) { const x = el('div', 'sp-weekrow'); x.append(el('span', '', L('Harvest', '收成時間')), weekSelect()); found.before(x); }

  /* harvest box */
  const preBox = soldOut.size > 0 && PRE.length > 0;
  const inStock = () => cfg.boxOrder.filter((s) => cat[s]?.options[0].price && (preBox ? canPre(s) : buyable(s))); let pool = inStock();
  if (pool.length >= cfg.boxSizes[0]) {
    let size = cfg.boxSizes[0], pick = pool.slice(0, size);
    const sec = el('section', 'sp-box'); sec.id = 'farm-box';
    const w = el('div', 'sp-wrap sp-box-in'), left = el('div'), right = el('div', 'sp-box-list');
    const im = el('img'); im.src = asset('mixed-harvest-boxes.BCOEp1iP_NqIOz.webp'); im.alt = L('Two boxes of mixed vegetables packed at Hung Yat Farm', '鴻日農莊兩箱雜錦蔬菜'); im.loading = 'lazy'; im.width = 640; im.height = 427;
    left.append(el('h2', '', preBox ? L('A Box Packed for You', '農場菜箱') : L("Fill a Box from This Week's Harvest", '本週收成菜箱')), el('p', '', preBox ? L('We suggest the mix. Swap anything you will not eat.', '由農場配搭，亦可逐款更換。') : L('We start it with what is ready. Swap anything you will not eat.', '按本週收成配搭，亦可逐款更換。')), im);
    const sizes = el('div', 'sp-chips'), list = el('ul'), foot = el('div', 'sp-box-foot'), sumP = el('p', 'sp-box-sum'), often = el('div', 'sp-chips'), add = btn('btn-strategic sp-box-add', '');
    cfg.boxSizes.filter((n) => n <= pool.length).forEach((n) => { const c = btn('sp-chip', L(`${n} items `, `${n} 款 `)); c.append(el('b')); c.append(el('small', '', L({ 6: '2 people', 8: '3 to 4 people', 10: 'a big family' }[n] ?? '', { 6: '2人', 8: '3至4人', 10: '大家庭' }[n] ?? ''))); c.dataset.n = n; c.onclick = () => { size = n; pick = pool.filter((s) => pick.includes(s)).concat(pool.filter((s) => !pick.includes(s))).slice(0, n); draw(); }; sizes.append(c); });
    let plan = 'once'; if (preBox && prefs.every !== 'once') { prefs.every = 'once'; save(); }
    const P = cfg.season.plans, setPlan = (id) => { if (preBox) plan = id; else { prefs.every = id; save(); } draw(); };
    (preBox ? [['week', L('Season, every week', '整季，每星期'), P.week.off], ['fortnight', L('Season, every two weeks', '整季，隔星期'), P.fortnight.off], ['once', L('Just one box', '單次一箱')]] : [['once', L('Just once', '單次')], ['week', L('Every week', '每星期')], ['fortnight', L('Every two weeks', '每兩星期')]]).forEach(([id, t, o]) => { const c = btn('sp-chip', t); if (o) c.append(el('small', '', L(`Save ${o}%`, `節省 ${o}%`))); c.dataset.id = id; c.onclick = () => setPlan(id); often.append(c); });
    window.addEventListener('season-plan', (e) => setPlan(e.detail));
    const note = el('p', 'sp-small');
    function draw() {
      const best = (n) => pool.filter((s) => pick.includes(s)).concat(pool.filter((s) => !pick.includes(s))).slice(0, n).reduce((x, s) => x + cat[s].options[0].price, 0);
      $$('button', sizes).forEach((c) => { const n = Number(c.dataset.n); c.setAttribute('aria-pressed', String(n === size)); $('b', c).textContent = money(best(n)); });
      $$('button', often).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.id === (preBox ? plan : prefs.every))));
      const seas = preBox && plan !== 'once'; if (seas) pick = pool.slice(0, size); first.hidden = !seas;
      list.replaceChildren(...pick.map((s, i) => {
        const li = el('li'), o = cat[s].options[0], n = el('div'); n.append(el('strong', '', cat[s].name), el('span', '', `${o.label}, ${money(o.price)}`)); li.append(n);
        const rest = pool.filter((x) => !pick.includes(x));
        if (rest.length && !seas) { const sw = el('select', 'sp-swap'); sw.setAttribute('aria-label', L(`Swap ${cat[s].name}`, `更換${cat[s].name}`)); const f = el('option', '', L('Swap', '換')); f.value = ''; sw.append(f); rest.forEach((x) => { const p = el('option', '', `${cat[x].name}, ${money(cat[x].options[0].price)}`); p.value = x; sw.append(p); }); sw.onchange = () => { pick[i] = sw.value; draw(); $$('.sp-swap', list)[i]?.focus(); }; li.append(sw); }
        return li;
      }));
      const t = pick.reduce((x, s) => x + cat[s].options[0].price, 0), kg = pick.reduce((x, s) => x + (weight(cat[s].options[0]) || 0.35), 0);
      sumP.textContent = L(`${money(t)} for about ${kg.toFixed(1)} kg`, `${money(t)}，約 ${kg.toFixed(1)} 公斤`); if (seas) { const full = t * P[plan].boxes, now = cat[SEASON.slug].options[seasonOpt(size, plan)].price; sumP.replaceChildren(L(`${P[plan].boxes} boxes, ${money(now)} `, `${P[plan].boxes} 箱，${money(now)} `), el('s', '', money(full)), el('span', 'sp-save', L(`You save ${money(full - now)}. About ${money(Math.round(now / P[plan].boxes))} a box.`, `節省 ${money(full - now)}，平均每箱約 ${money(Math.round(now / P[plan].boxes))}。`))); }
      add.textContent = seas ? L(`Order the season, ${SPAN}`, `預訂整季，${SPAN}`) : preBox ? L(`Pre-order this box, ${W.range}`, `預訂菜箱，${W.range}`) : L('Add box to bag', '整箱加入購物袋');
      note.textContent = prefs.every === 'once' ? seas ? L(`The mix changes with each harvest. Skip a week and we move the box. You pay month by month, and delivery is charged per box: ${METHODS.find((m) => m[0] === prefs.method)[1]} ${money(boxFee())}.`, `內容按每週收成更換。如當週未能收貨，可改期送遞。按月付款，運費按箱計算：${METHODS.find((m) => m[0] === prefs.method)[1]}每箱 ${money(boxFee())}。`) : L('Same prices as buying one by one.', '價錢與逐款購買相同。') : L('A request to repeat. We confirm each box before you pay, and you can skip any week.', '定期訂購。每次確認後才付款，可隨時暫停。');
    }
    add.onclick = () => { if (preBox && plan !== 'once') { const b = readBag().filter((i) => !isSeason(i)); b.push({ slug: SEASON.slug, option: seasonOpt(size, plan), qty: 1, variety: SPAN }); writeBag(b); window.dispatchEvent(new Event('bag-open')); return; } if (preBox) { pick.forEach((s) => setPre(W, s, preQty(W, s) + 1)); window.dispatchEvent(new Event('bag-open')); return; } const b = readBag(); pick.forEach((s) => { const k = b.find((i) => i.slug === s && i.option === 0 && !i.variety); k ? k.qty = Math.min(k.qty + 1, 99) : b.push({ slug: s, option: 0, qty: 1, variety: '' }); }); writeBag(b); window.dispatchEvent(new Event('bag-open')); };
    foot.append(...(preBox ? [sumP, add, note] : [sumP, often, note, add])); const first = el('p', 'sp-small', L('Example of a January box', '1 月菜箱內容示例')); right.append(...(preBox ? [often, sizes, first, list, foot] : [sizes, first, list, foot])); w.append(left, right); sec.append(w); ($('#this-week') ?? season).before(sec); draw();
    window.addEventListener('week-change', () => { pool = inStock(); pick = pool.filter((s) => pick.includes(s)).concat(pool.filter((s) => !pick.includes(s))).slice(0, size); draw(); }); window.addEventListener('prefs-change', draw);
    const cta = $('main > section .btn-primary'); if (cta) { const j = PRE[0]; cta.textContent = pre ? L(`Pre-order ${SPAN}`, `預訂${SPAN}收成`) : L('Fill a box', '選購菜箱'); cta.href = pre ? '#preorder' : '#farm-box'; const alt = el('a', 'sp-heroalt', pre ? L('or pre-order a box', '或預訂菜箱') : L('or pick your own', '或逐款選購')); alt.href = pre ? '#farm-box' : '#season'; cta.after(alt); }
  }
}

/* ---------- product page ---------- */
const form = $('#add-form');
if (form) {
  document.body.classList.add('sp-onproduct');
  const slug = form.dataset.slug, box = el('div', 'sp-prod');
  const kind = status(slug)?.kind;
  const opt = $$('input[name="option"]', form), per = el('p', 'sp-per'); const up = () => { per.textContent = catty(cat[slug].options[Number(opt.find((x) => x.checked)?.value ?? 0)]); }; opt.forEach((x) => x.addEventListener('change', up)); up(); opt[0]?.closest('fieldset').append(per);
  const d = el('div', 'sp-prod-del'); d.append(methodChips()); if (kind !== 'next') d.append(daySelect()); if (kind !== 'next') d.append(cutoffLine(el('p', 'sp-strong'))); else d.append(el('p', 'sp-strong', L(`${status(slug).text}. We confirm your delivery day after that.`, `${status(slug).text}。收成後再確認送貨日。`))); 
  box.append(d);
  const help = el('p', 'sp-help'); help.append(L(`Arrived damaged? Send us a photo within ${cfg.refundHours} hours and we replace it or refund you. `, `貨品如有損壞，請於 ${cfg.refundHours} 小時內傳送相片，我們會補發或退款。`)); const ask = el('a', '', L('Ask the farm a question', '向農場查詢')); ask.href = 'https://hungyatfarm.com/contact'; help.append(ask); box.append(help);
  form.after(box);
  if (!buyable(slug)) {
    form.hidden = true; $$('.harvest-pill').forEach((x) => x.parentElement.remove()); d.remove();
    const o = cat[slug].options[0], pre = el('div', 'sp-preform'), price = el('p', 'sp-preprice'), act = el('div'); price.append(el('strong', '', o.price === null ? L('Price to confirm', '價錢待定') : money(o.price)), el('span', '', ` ${o.label}`), el('small', '', catty(o)));
    const draw = () => { const had = act.contains(document.activeElement); $('.sp-when', pre)?.remove(); pre.prepend(whenRows(slug)); act.replaceChildren(canPre(slug) ? preButton(slug) : el('p', 'sp-back', backIn(slug))); if (had) $('button:last-child', act)?.focus(); };
    pre.append(price);
    if (canPre(slug)) { const r = el('div', 'sp-weekrow'), c = el('p', 'sp-strong'), f = () => { c.textContent = L(`Order by ${fmt(W.cut)}, ${cfg.cutoffHour - 12} pm`, `${fmt(W.cut)}下午${cfg.cutoffHour - 12}時截單`); }; f(); window.addEventListener('week-change', f); r.append(el('span', '', L('Harvest', '收成時間')), weekSelect()); pre.append(r, c); }
    pre.append(act); if (canPre(slug)) pre.append(el('p', 'sp-small', L('No payment now. We confirm first, then keep your portion.', '現時無需付款。訂單確認後，我們會為你預留。')));
    draw(); ['bag-change', 'week-change'].forEach((e) => window.addEventListener(e, draw)); box.prepend(pre);
  }
  if (stories[slug]) {
    const st = storyBody(slug, true), title = $('h1'); (title.nextElementSibling ?? title).after(el('p', 'sp-hook sp-hook-lg', say2(stories[slug].hook)));
    const old = $$('main h2').find((h) => /Keep Out|交代/.test(h.textContent))?.parentElement; if (old) { $('h2', old).remove(); old.classList.remove('mt-16'); const f = fold(L('The full record for this product', '完整紀錄'), location.hash === '#sp-proof', old); f.id = 'sp-proof'; st.append(f); if (f.open) setTimeout(() => f.scrollIntoView()); }
    box.append(st);
  }
  const pic = form.closest('.lg\\:col-span-5')?.previousElementSibling, tile = cfg.tiles[slug];
  if (pic && !$('img', pic) && cfg.standIns.includes(slug)) { const im = el('img', 'sp-tile-lg'); im.alt = cat[slug].name; im.src = asset(`standin-${slug}.jpg`); im.style.cssText = 'width:100%;object-fit:cover'; pic.replaceChildren(im); }
  else if (pic && !$('img', pic) && tile) { const s = el('span', 'sp-tile sp-tile-lg'); s.lang = 'zh-Hant'; s.style.background = tile[1]; [...tile[0]].forEach((x) => s.append(el('span', '', x))); pic.replaceChildren(s); }
}

/* ---------- shared bill and WhatsApp order ---------- */
function fillBill(dl) {
  const s = total(), fee = feeAll(), open = valid().some((i) => cat[i.slug].options[i.option].price === null); dl.hidden = !valid().length;
  dl.replaceChildren(...[[L('Items', '貨品'), money(s)], [METHODS.find((m) => m[0] === prefs.method)[1], fee ? money(fee) : L('Free', '免費')], [L('Estimated total', '估計總數'), money(s + fee) + (open ? ' +' : '')]].map(([a, b]) => { const r = el('div'); r.append(el('dt', '', a), el('dd', '', b)); return r; }));
}
function waText() {
  const c = chosen(), s = total(), lines = valid().map((i) => { const o = cat[i.slug].options[i.option]; return `${i.qty} x ${cat[i.slug].name}${i.variety ? ` (${i.variety})` : ''}, ${o.label}${o.price === null ? '' : `, ${money(o.price * i.qty)}`}`; });
  const every = prefs.every === 'once' ? [] : [prefs.every === 'week' ? L('Repeat every week', '每星期重複') : L('Repeat every two weeks', '每兩星期重複')];
  return [L('Hello Hung Yat Farm, I would like to order:', '鴻日農莊你好，我想訂購：'), ...lines, '', `${METHODS.find((m) => m[0] === prefs.method)[1]}${prefs.district && prefs.method !== 'farm' ? ` (${L(prefs.district, HK.find((h) => h[0] === prefs.district)[1])})` : ''}${onlyPre() ? '' : `: ${fmt(c.d)}`}`, ...(preIn().length ? [L(`Pre-order week: ${preWeeks()}`, `預訂收成：${preWeeks()}`)] : []), `${L('Estimated total', '估計總數')}: ${money(s + feeAll())}`, ...every].join('\n');
}
function waLink() { const a = el('a', 'sp-wa', L('Order by WhatsApp', '以 WhatsApp 訂購')); a.target = '_blank'; a.rel = 'noopener'; const f = () => { a.href = `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(waText())}`; }; ['bag-change', 'prefs-change'].forEach((e) => window.addEventListener(e, () => setTimeout(f))); f(); return a; }

/* ---------- bag drawer and bar ---------- */
const drawer = $('#bag-drawer'), bagBtn = $('#bag-button');
if (drawer) {
  const foot = $('#drawer-total').parentElement, gauge = el('div', 'sp-gauge'), txt = el('p'), track = el('div'), fill = el('span'); track.append(fill); gauge.append(txt, track); foot.prepend(gauge);
  const d = el('div', 'sp-bag-del'); d.append(daySelect(), cutoffLine(el('p', 'sp-small'))); gauge.after(d); d.after(preNote(el('p', 'sp-small sp-prenote')));
  const bill = el('dl', 'sp-bill'); d.nextElementSibling.after(bill); $('#drawer-total').classList.add('sp-gone');
  const more = el('div', 'sp-more'); $('#drawer-list').after(more);
  const amount = el('strong', 'sp-bar-total'); bagBtn?.append(amount);
  const draw = () => {
    const s = total(), left = freeAt(prefs.method) - rest(), low = cfg.minimum - s; foot.hidden = count() === 0; d.hidden = onlyPre();
    gauge.hidden = (prefs.method === 'farm' && low <= 0) || (seasonBoxes() > 0 && rest() === 0);
    txt.textContent = low > 0 ? L(`${money(low)} more to reach the ${money(cfg.minimum)} minimum`, `還差 ${money(low)} 達最低消費 ${money(cfg.minimum)}`) : left > 0 ? L(`${money(left)} more for free delivery`, `還差 ${money(left)} 免運費`) : L('Free delivery on this order', '此訂單免運費');
    fill.style.transform = `scaleX(${Math.min(1, s / (low > 0 ? cfg.minimum : freeAt(prefs.method)))})`; amount.textContent = money(s); fillBill(bill);
    const free = (x) => cat[x]?.options[0].price && !valid().some((i) => i.slug === x), gap = freeAt(prefs.method) - rest();
    const extra = (prefs.method !== 'farm' && gap > 0 && gap <= 100 ? cfg.boxOrder.filter((x) => free(x) && buyable(x) && cat[x].options[0].price >= gap).sort((a, b) => cat[a].options[0].price - cat[b].options[0].price)[0] : undefined) ?? ['winter-honey', 'rainbow-tilapia'].find((x) => free(x) && buyable(x)); more.hidden = !extra || !count(); more.replaceChildren();
    if (extra) { const o = cat[extra].options[0], b = btn('', L('Add', '加入')); b.setAttribute('aria-label', L(`Add ${cat[extra].name}`, `加入${cat[extra].name}`)); b.onclick = () => setQty(extra, 1); const p = el('p'); p.append(el('strong', '', cat[extra].name), el('span', '', `${o.label}, ${money(o.price)}`)); if (extra === 'winter-honey') p.append(el('span', 'sp-line', L('Never heated, from the hives on our farm', '不經加熱，來自本農場蜂箱'))); more.append(p, b); }
    document.body.classList.toggle('sp-hasbag', count() > 0 && !bagBtn?.hidden);
  };
  $('#drawer-checkout').after(waLink());
  ['bag-change', 'prefs-change', 'storage'].forEach((e) => window.addEventListener(e, () => setTimeout(draw))); draw();
}

/* ---------- order page ---------- */
const order = $('#order-form');
if (order) {
  const field = (label, ...kids) => { const f = el('fieldset', 'sp-field'); f.append(el('legend', '', label), ...kids); return f; };
  const radios = (name, opts) => { const g = el('div', 'sp-opts'); opts.forEach(([v, t, sub], i) => { const l = el('label'), r = el('input'); r.type = 'radio'; r.name = name; r.value = v; r.checked = i === 0; const s = el('span'); s.append(el('strong', '', t)); if (sub) s.append(el('small', '', sub)); l.append(r, s); g.append(l); }); return g; };
  const old = $('input[name="method"]', order).closest('fieldset'), addr = $('#address-field'), area = $('textarea', addr), lab = $('label', addr);
  old.classList.add('sp-gone');
  old.after(field(L('How do you want it?', '收貨方式'), methodChips()));
  const dayField = field(L('Which day?', '送貨日'), daySelect(), cutoffLine(el('p', 'sp-small')), el('p', 'sp-small', L('An order sent before the cut-off counts, even if we confirm it later.', '截單前送出的訂單均有效，即使我們稍後才確認。'))); addr.after(dayField, preNote(el('p', 'sp-strong sp-prenote')));
  const notes = $('#order-notes'), notesBox = notes.parentElement;
  notes.placeholder = L('Gate code, gift note', '大廈密碼、送禮留言');
  notesBox.before(field(L('If something runs short', '如貨量不足'), radios('sp-short', [['swap', L('Swap for something similar', '更換類似產品'), L('Same price or less', '價錢相同或較低')], ['refund', L('Leave it out', '取消該產品'), L('You do not pay for it', '不收取該產品費用')], ['ask', L('Message me first', '先與我聯絡')]])),
    field(L('How you would like to pay', '付款方式'), radios('sp-pay', [['FPS', L('FPS', '轉數快')], ['PayMe', 'PayMe'], ['AlipayHK', 'AlipayHK'], ['Bank transfer', L('Bank transfer', '銀行轉賬')]]), el('p', 'sp-small', L('We send the payment details after we confirm your order.', '訂單確認後，我們會傳送付款資料。'))));
  const dist = districtSelect(); dist.classList.add('sp-dist'); dist.name = 'sp-district';
  area.before(dist);
  const steps = el('ol', 'sp-steps'); [[L('Now', '現在'), L('Send your order. No payment yet.', '送出訂單，暫時無需付款。')], [L(`Within ${cfg.replyHours} hours`, `${cfg.replyHours} 小時內`), L('We confirm weight, price and day by WhatsApp.', '我們以 WhatsApp 確認重量、價錢及送貨日期。')], [L('Then', '之後'), L('You pay by FPS, PayMe or AlipayHK.', '以轉數快、PayMe 或 AlipayHK 付款。')], [L('Delivery day', '送貨日'), L('We message you when it is on the way.', '出貨時我們會以訊息通知。')]].forEach(([a, b]) => { const li = el('li'); li.append(el('strong', '', a), el('span', '', b)); steps.append(li); });
  order.parentElement.before(steps);
  const quick = el('div', 'sp-quick'); quick.append(waLink(), el('p', 'sp-small', L('Fastest. Your bag is already written in the message. Or fill in the form below.', '最快捷的方式，訊息已包含購物袋內容。你亦可填寫以下表格。'))); order.prepend(quick);
  const mine = store.get('hy-me', {}); ['name', 'phone', 'email', 'address'].forEach((k) => { const f = order.elements[k]; if (f && mine[k] && !f.value) f.value = mine[k]; });
  const keep = el('label', 'sp-keep'), kb = el('input'); kb.type = 'checkbox'; kb.checked = Boolean(mine.name); keep.append(kb, L('Remember my details on this phone', '在此裝置記住我的資料')); $('#order-error').before(keep);
  order.addEventListener('submit', () => { store.set('hy-last', valid()); const g = (k) => order.elements[k].value; store.set('hy-me', kb.checked ? { name: g('name'), phone: g('phone'), email: g('email'), address: g('address') } : {}); }, true);
  const draw = () => {
    const r = $(`input[name="method"][value="${prefs.method === 'farm' ? 'pickup' : 'delivery'}"]`, order); if (!r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
    lab.firstChild.textContent = prefs.method === 'sf' ? L('SF station name or code ', '順豐站名稱或點碼 ') : L('Delivery address ', '送貨地址 ');
    area.placeholder = prefs.method === 'sf' ? L('For example 852M, Sheung Wan', '例如：852M，上環') : L('Flat, floor, building, district', '單位、樓層、大廈、地區');
  };
  window.addEventListener('prefs-change', draw); draw();
  const mail = $('label[for="order-email"]', order); mail.textContent = L('Email (optional)', '電郵（可選）'); $('#order-email').required = false;
  const side = $('#bag-total'), bill = el('dl', 'sp-bill'); side.before(bill);
  const billDraw = () => {
    const s = total(); fillBill(bill); dayField.hidden = onlyPre();
    side.textContent = s < cfg.minimum && valid().length ? L(`The minimum order is ${money(cfg.minimum)}. Add ${money(cfg.minimum - s)} more.`, `最低消費 ${money(cfg.minimum)}，還差 ${money(cfg.minimum - s)}。`) : L('We weigh and confirm before you pay.', '我們秤重及確認後，你才需付款。');
  };
  ['bag-change', 'prefs-change'].forEach((e) => window.addEventListener(e, () => setTimeout(billDraw))); setTimeout(billDraw);
  if (prefs.every !== 'once') { const p = el('p', 'sp-repeat', L(`You asked to repeat this ${prefs.every === 'week' ? 'every week' : 'every two weeks'}. `, `你要求${prefs.every === 'week' ? '每星期' : '每兩星期'}重複此訂單。`)), x = btn('', L('Make it once only', '改為單次訂購')); x.onclick = () => { prefs.every = 'once'; save(); p.remove(); }; p.append(x); bill.after(p); }
  /* the existing order endpoint accepts free-text notes, so the new choices travel there */
  order.addEventListener('formdata', (e) => {
    const f = e.formData, c = chosen(), v = (k) => f.get(k);
    f.set('notes', [`Receive: ${prefs.method}`, prefs.method === 'farm' ? '' : `District: ${v('sp-district')}`, onlyPre() ? '' : `Day: ${c.id}`, preIn().length ? `Pre-order: ${preWeeks()}` : '', `If short: ${v('sp-short')}`, `Pay by: ${v('sp-pay')}`, `Repeat: ${prefs.every}`, v('notes')].filter(Boolean).join('\n').slice(0, 1000));
  });
}
document.documentElement.dataset.ready = '1'; window.dispatchEvent(new Event('sp-ready'));
