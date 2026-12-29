/* Reads harvest-forecast.json and labels each crop: harvesting this week, first harvest date, or date to confirm.
   Stock numbers are SAMPLES from the demo block (10% of the forecast goes online); set demo.on to false to hide them. */
const data = await fetch(new URL('./harvest-forecast.json', import.meta.url)).then((r) => r.json());
const demo = data.demo?.on ? data.demo : null;
const zh = document.documentElement.lang.toLowerCase().startsWith('zh');
const T = zh
  ? { season: '当季', packs: (n) => `尚余 ${n} 份`, preN: (n) => `可预订${n}份`, now: '本周有售', tbc: '收成日期待确认', from: (d) => `${d.getUTCMonth() + 1}月${d.getUTCDate()}日起有`, pre: '预订', title: '本周收成', until: (d) => `至${d.getUTCMonth() + 1}月${d.getUTCDate()}日`, next: '即将收成', out: '下次收成上市', none: '农场尚未更新本周收成。' }
  : { season: 'In season', packs: (n) => `${n} available`, preN: (n) => `${n} to pre-order`, now: 'Harvesting this week', tbc: 'Harvest date to confirm', from: (d) => `From ${d.getUTCDate()} ${M[d.getUTCMonth()]}`, pre: 'Pre-order', title: 'This Week in the Field', until: (d) => `Until ${d.getUTCDate()} ${M[d.getUTCMonth()]}`, next: 'Coming Next', out: 'from January', none: 'The farm has not updated this week yet.' };
const M = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const START = [1, 8, 15, 22];
const hk = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong' });
const asked = new URLSearchParams(location.search).get('date');
export const today = /^\d{4}-\d\d-\d\d$/.test(asked ?? '') ? asked : hk.format(new Date());
const month = today.slice(0, 7), day = Number(today.slice(8));
const week = START.filter((s) => s <= day).length - 1;
const slots = data.months.flatMap((m) => START.map((s, i) => ({ m, i, date: new Date(`${m}-${String(s).padStart(2, '0')}T00:00:00Z`) })));
export const cur = slots.findIndex((s) => s.m === month && s.i === week);

const sample = (slug, qty, say) => demo ? say(Math.floor(qty * demo.onlineShare / demo.packSize[slug] + 1e-9)) : '';
export function status(slug) {
  const w = data.weekly[slug];
  if (w && cur >= 0) {
    if (w[month][week] > 0) return { kind: 'now', text: T.now, note: sample(slug, w[month][week], T.packs) };
    const n = slots.slice(cur + 1).find((s) => w[s.m][s.i] > 0);
    if (n) return { kind: 'next', text: T.from(n.date), note: sample(slug, w[n.m][n.i], T.preN) };
  }
  if (cur >= 0 && demo?.weeklyKg[slug]) return { kind: 'now', text: T.season, note: T.packs(Math.floor(demo.weeklyKg[slug] / demo.packSize[slug])) };
  return w || data.noQuantity.includes(slug) ? { kind: 'tbc', text: T.tbc } : null;
}
function pill(s) {
  const e = document.createElement('span');
  e.className = `harvest-pill harvest-${s.kind}`;
  e.textContent = s.text;
  const f = document.createElement('div');
  f.append(e);
  if (s.note) { const n = document.createElement('span'); n.className = 'harvest-note'; n.textContent = s.note; f.append(n); }
  return f;
}

/* Shop list */
const names = {};
document.querySelectorAll('.product-row').forEach((row) => {
  const link = row.querySelector('a.font-headline');
  const slug = link?.getAttribute('href').match(/shop\/([a-z-]+)\//)?.[1];
  if (!slug) return;
  names[slug] = { name: link.firstChild.textContent.trim(), href: link.getAttribute('href') };
  const s = status(slug);
  if (s) row.querySelector('.out-label')?.before(pill(s));
});

/* This week panel */
const panel = document.getElementById('this-week');
if (panel) {
  const lists = { now: [], next: [] };
  Object.keys(data.weekly).forEach((slug) => { const s = status(slug); if (lists[s.kind] && names[slug]) lists[s.kind].push({ slug, s }); });
  const fill = (id, items, withDate) => {
    const ul = document.getElementById(id);
    items.forEach(({ slug, s }) => {
      const li = document.createElement('li'), a = document.createElement('a');
      a.href = names[slug].href; a.textContent = names[slug].name; li.append(a);
      if (withDate) { const d = document.createElement('span'); d.textContent = s.text; li.append(d); }
      ul.append(li);
    });
    ul.parentElement.hidden = items.length === 0;
  };
  document.getElementById('week-title').textContent = T.title;
  document.getElementById('next-title').textContent = T.next;
  if (cur >= 0) {
    const end = slots[cur].i === 3 ? new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)) : new Date(+slots[cur].date + 6 * 864e5);
    document.getElementById('week-until').textContent = T.until(end);
  } else document.getElementById('week-until').textContent = T.none;
  fill('week-now', lists.now, false);
  fill('week-next', lists.next, true);
  panel.hidden = false;
}

/* Product page */
const form = document.getElementById('add-form');
if (form) {
  const slug = form.dataset.slug, s = status(slug);
  if (s) {
    const p = pill(s); p.firstChild.classList.add('harvest-lg'); form.before(p);
    if (s.kind === 'next') form.querySelector('button[type="submit"]').textContent = T.pre;
  }
  (data.varietyOut[slug]?.[month] ?? []).forEach((v) => {
    const i = [...form.querySelectorAll('input[name="variety"]')].find((x) => x.value === v);
    if (!i) return;
    i.disabled = true;
    i.nextElementSibling.classList.add('harvest-off');
    i.nextElementSibling.append(zh ? '（一月上市）' : ` (${T.out})`);
  });
}
export { data };
