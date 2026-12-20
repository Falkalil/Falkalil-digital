/* تطبيق: قواعد البيانات (يشبه مايكروسوفت أكسس) — LAB.database: واجهة التصحيح
   جداول (تصميم الحقول والمفتاح الأساسي)، ورقة بيانات، فرز وتصفية، استعلام بمعايير، نموذج، تقرير، حفظ تلقائي (accdb)
   تصميم: أ. فهد الشيخي */
(function () {
const { $, $$, el, AR } = LAB;
const TYPES = { text: 'نص قصير', memo: 'نص طويل', num: 'رقم', date: 'تاريخ/وقت', bool: 'نعم/لا', cur: 'عملة', auto: 'ترقيم تلقائي' };
const OPS = { eq: 'يساوي', ne: 'لا يساوي', gt: 'أكبر من', lt: 'أصغر من', has: 'يحتوي على' };
let DB = null, W = null, docs = [], cur = -1, tab = 'home', uidn = 1, saveT = 0, lastSel = {};
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const T = n => DB && DB.tables.find(t => t.name === n);
const isNum = f => f.t === 'num' || f.t === 'cur' || f.t === 'auto';
function newDB(name) { return { name, tables: [], queries: [], forms: [], reports: [], filtLog: [], unfilt: 0, ev: {}, rels: [], imported: [], paramRuns: 0 }; }
const ev = k => { if (DB) { DB.ev[k] = 1; } LAB.event('db:' + k); };
function persist() { if (!DB) return; clearTimeout(saveT); saveT = setTimeout(() => { LAB.fs.save({ name: DB.name, ext: 'accdb', app: 'database', db: JSON.parse(JSON.stringify(DB)) }); }, 250); LAB.check(); }
function flushSave() { if (!DB) return; clearTimeout(saveT); LAB.fs.save({ name: DB.name, ext: 'accdb', app: 'database', db: JSON.parse(JSON.stringify(DB)) }); }
const vs = t => (t.vs = t.vs || { sort: null, filters: [] });
const cmp = (f, dir) => (a, b) => { let x = a[f.n], y = b[f.n]; if (x == null || x === '') x = isNum(f) ? -Infinity : ''; if (y == null || y === '') y = isNum(f) ? -Infinity : ''; let r = isNum(f) ? (x - y) : String(x).localeCompare(String(y), 'ar'); if (f.t === 'bool') r = (x ? 1 : 0) - (y ? 1 : 0); return dir === 'desc' ? -r : r; };
const fmt = (f, v) => f.t === 'bool' ? (v ? 'نعم' : 'لا') : v == null ? '' : String(v);
function shown(t) { const s = vs(t); let R = t.rows.slice(); s.filters.forEach(fl => { const f = t.fields.find(x => x.n === fl.f); if (!f) return; if (fl.vals) R = R.filter(r => fl.vals.includes(fmt(f, r[f.n]))); if (fl.has) R = R.filter(r => fmt(f, r[f.n]).includes(fl.has)); }); if (s.sort) { const f = t.fields.find(x => x.n === s.sort.f); if (f) R.sort(cmp(f, s.sort.dir)); } return R; }
function joinRows(q) {
  const names = [q.table].concat(q.more || []).filter(n => T(n)), TS = names.map(T); let inc = [TS[0]];
  let rows = TS[0].rows.map(r => { const o = {}; TS[0].fields.forEach(f => { o[TS[0].name + '.' + f.n] = r[f.n]; }); return o; });
  TS.slice(1).forEach(t => { const rl = (DB.rels || []).find(r => (r.b.t === t.name && inc.some(x => x.name === r.a.t)) || (r.a.t === t.name && inc.some(x => x.name === r.b.t))); const out = [];
    rows.forEach(row => { t.rows.forEach(r2 => { let ok = true; if (rl) { const [mine, theirs] = rl.b.t === t.name ? [rl.b, rl.a] : [rl.a, rl.b]; ok = String(r2[mine.f]) === String(row[theirs.t + '.' + theirs.f]); } if (ok) { const o = Object.assign({}, row); t.fields.forEach(f => { o[t.name + '.' + f.n] = r2[f.n]; }); out.push(o); } }); }); rows = out; inc.push(t); });
  const all = []; TS.forEach(t => t.fields.forEach(f => all.push(Object.assign({}, f, { n: t.name + '.' + f.n, label: f.n, tb: t.name })))); return { TS, rows, all };
}
function runJoin(q) { const { rows, all } = joinRows(q); let R = rows;
  (q.crit || []).forEach(c => { const f = all.find(x => x.n === c.f); if (!f || c.v === '' || c.v == null) return; R = R.filter(r => { const v = r[f.n], a = isNum(f) ? +v : fmt(f, v), b = isNum(f) ? +c.v : c.v; switch (c.op) { case 'eq': return String(a) === String(b); case 'ne': return String(a) !== String(b); case 'gt': return a > b; case 'lt': return a < b; case 'has': return String(a).includes(String(b)); } return true; }); });
  const sel = q.fields.length ? q.fields : all.map(f => f.n); const fl = sel.map(n => all.find(f => f.n === n)).filter(Boolean); const dup = x => fl.filter(y => y.label === x.label).length > 1; fl.forEach(x => { x.label = dup(x) ? x.tb + '.' + x.label.split('.').pop() : x.label; });
  if (q.sort && q.sort.f) { const f = all.find(x => x.n === q.sort.f); if (f) R.sort(cmp(f, q.sort.dir)); } return { fields: fl, rows: R }; }
function runQuery(q) { if (q.more && q.more.length) return runJoin(q); const t = T(q.table); if (!t) return { fields: [], rows: [] }; let R = t.rows.slice(); (q.crit || []).forEach(c => { const f = t.fields.find(x => x.n === c.f); if (!f || c.v === '' || c.v == null) return; R = R.filter(r => { const v = r[f.n], a = isNum(f) ? +v : fmt(f, v), b = isNum(f) ? +c.v : c.v; switch (c.op) { case 'eq': return String(a) === String(b); case 'ne': return String(a) !== String(b); case 'gt': return a > b; case 'lt': return a < b; case 'has': return String(a).includes(String(b)); } return true; }); });
  const fs_ = q.fields.length ? q.fields : t.fields.map(f => f.n); const fl = fs_.map(n => t.fields.find(f => f.n === n)).filter(Boolean); if (q.sort && q.sort.f) { const f = t.fields.find(x => x.n === q.sort.f); if (f) R.sort(cmp(f, q.sort.dir)); } return { fields: fl, rows: R }; }

/* ═════════ واجهة التطبيق ═════════ */
const CSS = `
.ac{background:#f3f3f3;font-size:13px;color:#222}
.ac-tabs{display:flex;gap:2px;background:#a4373a;padding:0 8px;height:30px;align-items:flex-end;flex:none}
.ac-tabs button{border:0;background:none;color:#fff;font-size:13px;padding:5px 14px;border-radius:4px 4px 0 0}.ac-tabs button.on{background:#f3f3f3;color:#a4373a;font-weight:700}
.ac-rib{height:78px;flex:none;background:#f3f3f3;border-bottom:1px solid #d0cfce;display:flex;align-items:stretch;padding:4px 6px;overflow-x:auto}
.ac-g{display:flex;flex-direction:column;align-items:center;padding:0 8px;border-left:1px solid #d0cfce}.ac-g .in{flex:1;display:flex;gap:3px;align-items:center}.ac-g .nm{font-size:11px;color:#666;padding-top:2px}
.ac-b{height:54px;min-width:52px;border:1px solid transparent;border-radius:4px;background:none;font-size:11.5px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0 6px;color:#222;white-space:nowrap}
.ac-b span{font-size:22px;line-height:1}.ac-b:hover{background:#e6e5e4;border-color:#c8c6c4}.ac-b.on{background:#d9d7d5}.ac-b:disabled{opacity:.4}
.ac-body{flex:1;min-height:0;display:flex}
.ac-nav{width:164px;flex:none;background:#fff;border-left:1px solid #d0cfce;overflow:auto}
.ac-nav h5{margin:0;background:#a4373a;color:#fff;padding:5px 8px;font-size:12px}
.ac-nav div.it{padding:5px 12px;font-size:12.5px;cursor:pointer;display:flex;gap:6px}.ac-nav div.it:hover{background:#f6e5e5}.ac-nav div.it.on{background:#f2cfcf;font-weight:700}
.ac-nav .none{color:#999;padding:5px 12px;font-size:12px}
.ac-main{flex:1;min-width:0;display:flex;flex-direction:column}
.ac-dt{display:flex;gap:2px;background:#e6e5e4;padding:4px 6px 0;flex:none;overflow-x:auto}
.ac-dt div{padding:5px 12px;border-radius:4px 4px 0 0;background:#d6d5d4;font-size:12.5px;white-space:nowrap;display:flex;gap:8px;cursor:pointer}.ac-dt div.on{background:#fff;font-weight:700}.ac-dt b{color:#999;font-weight:400}.ac-dt b:hover{color:#c00}
.ac-doc{flex:1;min-height:0;background:#fff;overflow:auto;position:relative}
.ac-st{height:24px;flex:none;background:#a4373a;color:#fff;font-size:12px;display:flex;align-items:center;gap:16px;padding:0 12px}
.ac-grid{border-collapse:collapse;min-width:100%}
.ac-grid th{background:#efeeed;border:1px solid #cfcfcf;padding:5px 8px;font-size:12.5px;position:sticky;top:0;cursor:pointer;white-space:nowrap;z-index:1}
.ac-grid th.sel{background:#f5d4d4}.ac-grid th .ic{font-size:10px;color:#a4373a}
.ac-grid td{border:1px solid #dcdcdc;padding:0;height:26px}.ac-grid td.rs{width:26px;background:#efeeed;text-align:center;font-size:11px;color:#888;cursor:pointer}.ac-grid tr.sel td.rs{background:#f2b3b3}
.ac-grid td input[type=text],.ac-grid td input[type=number],.ac-grid td input[type=date]{width:100%;height:25px;border:0;padding:0 7px;font:13px Tajawal,sans-serif;background:transparent;direction:rtl;text-align:right}
.ac-grid td input:focus{outline:2px solid #a4373a;outline-offset:-2px;background:#fff8f0}
.ac-grid td.cs{text-align:center}.ac-grid tr.nw td{background:#fafafa}
.ac-des{padding:12px}.ac-des table{border-collapse:collapse;width:100%;max-width:560px}.ac-des th{background:#efeeed;border:1px solid #cfcfcf;padding:5px;font-size:12.5px}.ac-des td{border:1px solid #dcdcdc;padding:2px 4px}
.ac-des input[type=text],.ac-des select,.ac-q select,.ac-q input[type=text]{height:27px;border:1px solid #c8c6c4;border-radius:3px;padding:0 6px;font:13px Tajawal,sans-serif;width:100%}
.ac-des .pk{font-size:16px;cursor:pointer;background:none;border:0;opacity:.25;filter:grayscale(1)}.ac-des .pk.on{opacity:1;filter:none}
.ac-btn{height:30px;border:1px solid #a4373a;background:#a4373a;color:#fff;border-radius:4px;padding:0 14px;font-size:13px}.ac-btn.s{background:#fff;color:#a4373a}
.ac-start{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:12px;background:linear-gradient(135deg,#fff,#f8e8e8)}
.ac-start .logo{width:84px;height:84px;border-radius:18px;background:#a4373a;color:#fff;font-size:46px;font-weight:800;display:flex;align-items:center;justify-content:center;font-family:Arial}
.ac-start input{width:300px;height:38px;border:1px solid #8a8886;border-radius:4px;padding:0 10px;font:15px Tajawal,sans-serif}
.ac-q{padding:12px;max-width:640px}.ac-q h4{margin:12px 0 6px;color:#a4373a}.ac-q .r{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:5px}
.ac-chk{display:flex;flex-wrap:wrap;gap:4px 14px}.ac-chk label{display:flex;gap:4px;align-items:center}
.ac-form{padding:18px;max-width:520px;margin:0 auto}.ac-form .row{display:grid;grid-template-columns:120px 1fr;gap:8px;align-items:center;margin-bottom:8px}.ac-form .row label{font-weight:700;color:#7a2a2a;text-align:left}
.ac-form input[type=text],.ac-form input[type=number],.ac-form input[type=date]{height:32px;border:1px solid #bbb;border-radius:4px;padding:0 8px;font:14px Tajawal,sans-serif;width:100%}
.ac-nvb{display:flex;gap:6px;justify-content:center;margin-top:14px;align-items:center}.ac-nvb button{height:30px;min-width:34px;border:1px solid #bbb;background:#f7f7f7;border-radius:4px}
.ac-rep{padding:20px 30px}.ac-rep h2{margin:0 0 4px;color:#a4373a}.ac-rep h3{background:#f5e3e3;padding:4px 10px;margin:14px 0 4px;border-radius:4px;font-size:14px}
.ac-rep table{border-collapse:collapse;width:100%}.ac-rep th,.ac-rep td{border-bottom:1px solid #e2e2e2;padding:4px 8px;text-align:right;font-size:13px}.ac-rep th{color:#7a2a2a}
.ac-menu{position:absolute;z-index:30;background:#fff;border:1px solid #bbb;box-shadow:0 6px 18px #0003;padding:8px;min-width:190px;max-height:300px;overflow:auto;font-size:12.5px}
.ac-menu label{display:flex;gap:6px;align-items:center;padding:2px 0}
`;
function tbar() { const R = $('.ac-rib', W.body); if (!R) return; const d = cur >= 0 ? docs[cur] : null, ist = d && d.kind === 'table', isg = ist && d.view === 'data';
  const B = (id, ic, t, extra = '') => `<button class="ac-b" id="${id}" ${extra}><span>${ic}</span>${t}</button>`;
  R.innerHTML = tab === 'home' ? `<div class="ac-g"><div class="in">${B('a-view', '👁️', ist ? (d.view === 'data' ? 'عرض التصميم' : 'عرض ورقة البيانات') : 'عرض', ist ? '' : 'disabled')}</div><div class="nm">طرق العرض</div></div>
    <div class="ac-g"><div class="in">${B('a-asc', '⬆️', 'تصاعدي', isg ? '' : 'disabled')}${B('a-desc', '⬇️', 'تنازلي', isg ? '' : 'disabled')}${B('a-unsort', '↕️', 'إزالة الفرز', isg ? '' : 'disabled')}</div><div class="nm">الفرز والتصفية — عمود محدد</div></div>
    <div class="ac-g"><div class="in">${B('a-filter', '🔻', 'تصفية', isg ? '' : 'disabled')}${B('a-unfilter', '✖️', 'إزالة التصفية', isg ? '' : 'disabled')}</div><div class="nm">التصفية</div></div>
    <div class="ac-g"><div class="in">${B('a-newrec', '➕', 'سجل جديد', isg ? '' : 'disabled')}${B('a-delrec', '🗑️', 'حذف السجل', isg ? '' : 'disabled')}${B('a-save', '💾', 'حفظ')}</div><div class="nm">سجلات</div></div>`
    : tab === 'ext' ? `<div class="ac-g"><div class="in">${B('a-imp', '📥', 'استيراد من إكسل')}</div><div class="nm">استيراد وربط</div></div>`
    : tab === 'tools' ? `<div class="ac-g"><div class="in">${B('a-rels', '🔗', 'العلاقات')}</div><div class="nm">علاقات</div></div>`
    : `<div class="ac-g"><div class="in">${B('a-newtbl', '▦', 'جدول')}</div><div class="nm">جداول</div></div><div class="ac-g"><div class="in">${B('a-newq', '🔎', 'تصميم استعلام')}</div><div class="nm">استعلامات</div></div><div class="ac-g"><div class="in">${B('a-newform', '📝', 'نموذج', ist ? '' : 'disabled')}</div><div class="nm">نماذج</div></div><div class="ac-g"><div class="in">${B('a-newrep', '📄', 'تقرير', ist ? '' : 'disabled')}</div><div class="nm">تقارير</div></div>`;
  const on = (id, f) => { const b = $('#' + id, R); if (b) b.onclick = f; };
  on('a-view', () => { d.view = d.view === 'data' ? 'design' : 'data'; if (d.view === 'data' && !validDesign(T(d.name))) { d.view = 'design'; return; } render(); }); on('a-asc', () => doSort('asc')); on('a-desc', () => doSort('desc')); on('a-unsort', () => { vs(T(d.name)).sort = null; render(); persist(); }); on('a-filter', e => filterMenu(e)); on('a-unfilter', unfilter);
  on('a-newrec', () => { const g = $('.ac-grid tr.nw input', W.body); g && g.focus(); }); on('a-delrec', delRec); on('a-save', () => { flushSave(); LAB.toast('✔ تم حفظ «' + DB.name + '»'); ev('save'); });
  on('a-imp', importXl); on('a-rels', () => openDoc('rels', 'العلاقات'));
  on('a-newtbl', newTable); on('a-newq', newQuery); on('a-newform', () => newObj('forms', 'نموذج')); on('a-newrep', () => newObj('reports', 'تقرير')); }
function validDesign(t) { if (!t) return false; const ns = t.fields.map(f => f.n.trim()); if (!ns.length || ns.some(n => !n)) { LAB.toast('اكتب اسمًا لكل حقل أولًا'); return false; } if (new Set(ns).size !== ns.length) { LAB.toast('أسماء الحقول يجب ألا تتكرر'); return false; } return true; }
function openApp(Wn, arg) {
  W = Wn; W.el.classList.add('ac'); W.title.textContent = 'مايكروسوفت أكسس';
  W.body.innerHTML = '<div class="ac-start"></div>'; W.onArg = f => loadFile(f); W.onClose = () => { flushSave(); W = null; };
  if (arg && arg.db) loadFile(arg); else if (DB) shell(); else start(); }
function start() { const files = LAB.fs.list().filter(f => f.ext === 'accdb');
  W.body.innerHTML = `<div class="ac-start"><div class="logo">A</div><h2 style="margin:0;color:#a4373a">مايكروسوفت أكسس</h2><div style="font-size:14px">قاعدة بيانات فارغة جديدة</div><input id="dbn" value="${esc(DB && DB.name || 'قاعدة بيانات1')}" aria-label="اسم الملف"><button class="ac-btn" id="dbc">إنشاء</button>${files.length ? `<div style="margin-top:8px;font-size:13px">أو افتح ملفًا محفوظًا:</div>${files.map((f, i) => `<button class="ac-btn s" data-f="${i}">🗄️ ${esc(f.name)}</button>`).join('')}` : ''}</div>`;
  $('#dbc', W.body).onclick = () => { const n = $('#dbn', W.body).value.trim().replace(/[\\/:*?"<>|]/g, ''); if (!n) return LAB.toast('اكتب اسمًا للملف'); DB = newDB(n); docs = []; cur = -1; flushSave(); ev('create'); shell(); };
  $$('[data-f]', W.body).forEach(b => b.onclick = () => loadFile(files[+b.dataset.f])); }
function loadFile(f) { const x = f.db ? f : LAB.fs.get(f.name, 'accdb'); if (!x) return; DB = JSON.parse(JSON.stringify(x.db)); DB.name = x.name; DB.ev = DB.ev || {}; DB.rels = DB.rels || []; DB.imported = DB.imported || []; DB.paramRuns = DB.paramRuns || 0; DB.tables.forEach(t => t.rows.forEach(r => { uidn = Math.max(uidn, (r._u || 0) + 1); })); docs = []; cur = -1; if (W) shell(); LAB.check(); }
function shell() {
  W.title.textContent = DB.name + ' : قاعدة بيانات - أكسس';
  W.body.innerHTML = `<div class="ac-tabs"><button data-t="home" class="${tab === 'home' ? 'on' : ''}">الصفحة الرئيسية</button><button data-t="create" class="${tab === 'create' ? 'on' : ''}">إنشاء</button><button data-t="ext" class="${tab === 'ext' ? 'on' : ''}">بيانات خارجية</button><button data-t="tools" class="${tab === 'tools' ? 'on' : ''}">أدوات قاعدة البيانات</button></div><div class="ac-rib"></div>
  <div class="ac-body"><div class="ac-nav" id="acn"></div><div class="ac-main"><div class="ac-dt" id="acd"></div><div class="ac-doc" id="acc"></div></div></div><div class="ac-st"><span id="acs1">جاهز</span><span id="acs2"></span><span style="flex:1"></span><span>${esc(DB.name)}.accdb</span></div>`;
  $$('.ac-tabs button', W.body).forEach(b => b.onclick = () => { tab = b.dataset.t; $$('.ac-tabs button', W.body).forEach(x => x.classList.toggle('on', x === b)); tbar(); });
  W.showTab = t => { const b = $(`.ac-tabs [data-t="${t}"]`, W.body); b && b.click(); }; render(); }
function nav() { const N = $('#acn', W.body); const grp = (h, L, k, ic) => `<h5>${h}</h5>${L.length ? L.map(o => `<div class="it ${cur >= 0 && docs[cur].kind === k && docs[cur].name === o.name ? 'on' : ''}" data-k="${k}" data-n="${esc(o.name)}">${ic} ${esc(o.name)}</div>`).join('') : '<div class="none">لا يوجد</div>'}`;
  N.innerHTML = grp('الجداول', DB.tables, 'table', '▦') + grp('الاستعلامات', DB.queries, 'query', '🔎') + grp('النماذج', DB.forms, 'form', '📝') + grp('التقارير', DB.reports, 'report', '📄');
  $$('.it', N).forEach(d => d.ondblclick = d.onclick = () => openDoc(d.dataset.k, d.dataset.n)); }
function openDoc(kind, name) { let i = docs.findIndex(d => d.kind === kind && d.name === name); if (i < 0) { docs.push({ kind, name, view: kind === 'table' ? 'data' : 'view', rec: 0 }); i = docs.length - 1; if (kind === 'rels') ev('relview'); if (kind === 'table' && !T(name).rows.length && T(name).fields.length <= 1) docs[i].view = 'design'; } cur = i; render(); }
function closeDoc(i) { docs.splice(i, 1); cur = Math.min(cur, docs.length - 1); render(); }
function render() {
  if (!W || !DB) return; if (!$('#acd', W.body)) return shell();
  $('#acd', W.body).innerHTML = docs.map((d, i) => `<div class="${i === cur ? 'on' : ''}" data-i="${i}">${{ table: '▦', query: '🔎', form: '📝', report: '📄', rels: '🔗' }[d.kind]} ${esc(d.name || d.nm || 'استعلام')} <b data-x="${i}">✕</b></div>`).join('');
  $$('#acd [data-i]', W.body).forEach(d => d.onclick = e => { if (e.target.dataset.x !== undefined) return closeDoc(+e.target.dataset.x); cur = +d.dataset.i; render(); });
  nav(); tbar(); const C = $('#acc', W.body); C.innerHTML = ''; $('#acs1', W.body).textContent = 'جاهز'; $('#acs2', W.body).textContent = '';
  if (cur < 0) { C.innerHTML = '<div style="padding:30px;color:#888;text-align:center;font-size:15px;line-height:2">ابدأ بإنشاء <b>جدول</b> جديد من تبويب «إنشاء»،<br>أو افتح عنصرًا من جزء التنقل على اليمين.</div>'; return; }
  const d = docs[cur]; ({ table: d.view === 'design' ? designView : dataView, query: queryView, form: formView, report: reportView, rels: relView })[d.kind](C, d); }

/* ── الجداول ── */
function newTable() { let n = 1; while (T('جدول' + n)) n++; const t = { name: 'جدول' + n, fields: [{ n: 'المعرّف', t: 'auto', pk: true }], rows: [], vs: { sort: null, filters: [] } }; DB.tables.push(t); docs.push({ kind: 'table', name: t.name, view: 'design' }); cur = docs.length - 1; ev('newtable'); render(); persist(); }
function designView(C, d) { const t = T(d.name);
  C.innerHTML = `<div class="ac-des"><div style="display:flex;gap:8px;align-items:center;margin-bottom:10px"><b>اسم الجدول:</b><input type="text" id="tn" value="${esc(t.name)}" style="width:200px;height:30px;border:1px solid #c8c6c4;border-radius:3px;padding:0 8px;font:14px Tajawal"><span style="font-size:12px;color:#777">أضف الحقول (الأعمدة) ثم اختر نوع البيانات لكل حقل</span></div>
  <table><tr><th style="width:34px">🔑</th><th>اسم الحقل</th><th style="width:150px">نوع البيانات</th><th style="width:30px"></th></tr>${t.fields.map((f, i) => `<tr><td style="text-align:center"><button class="pk ${f.pk ? 'on' : ''}" data-pk="${i}" title="مفتاح أساسي">🔑</button></td><td><input type="text" data-fn="${i}" value="${esc(f.n)}"></td><td><select data-ft="${i}">${Object.keys(TYPES).map(k => `<option value="${k}" ${f.t === k ? 'selected' : ''}>${TYPES[k]}</option>`).join('')}</select></td><td><button data-fd="${i}" style="border:0;background:none;font-size:15px" title="حذف الحقل">✕</button></td></tr>`).join('')}</table>
  <div style="margin-top:10px;display:flex;gap:8px"><button class="ac-btn" id="addf">+ حقل جديد</button><button class="ac-btn s" id="todata">عرض ورقة البيانات ◀</button></div></div>`;
  $('#tn', C).onchange = e => { const v = e.target.value.trim().replace(/[\\/:*?"<>|]/g, ''); if (!v || (T(v) && T(v) !== t)) { LAB.toast('اسم الجدول فارغ أو مستخدم'); e.target.value = t.name; return; } DB.queries.forEach(q => { if (q.table === t.name) q.table = v; }); DB.forms.forEach(q => { if (q.table === t.name) q.table = v; }); DB.reports.forEach(q => { if (q.table === t.name) q.table = v; }); docs.forEach(x => { if (x.kind === 'table' && x.name === t.name) x.name = v; }); t.name = v; ev('renametable'); render(); persist(); };
  $$('[data-fn]', C).forEach(i => i.onchange = () => { const f = t.fields[+i.dataset.fn], nn = i.value.trim(); if (!nn || t.fields.some(x => x !== f && x.n === nn)) { LAB.toast('اسم الحقل فارغ أو مكرر'); i.value = f.n; return; } t.rows.forEach(r => { r[nn] = r[f.n]; delete r[f.n]; }); const s = vs(t); if (s.sort && s.sort.f === f.n) s.sort.f = nn; s.filters.forEach(x => { if (x.f === f.n) x.f = nn; }); f.n = nn; ev('field'); persist(); });
  $$('[data-ft]', C).forEach(s => s.onchange = () => { const f = t.fields[+s.dataset.ft]; f.t = s.value; if (f.t === 'auto') t.rows.forEach((r, k) => { r[f.n] = k + 1; }); if (isNum(f)) t.rows.forEach(r => { if (r[f.n] !== '' && r[f.n] != null && isNaN(+r[f.n])) r[f.n] = ''; else if (r[f.n] !== '' && r[f.n] != null) r[f.n] = +r[f.n]; }); if (f.t === 'bool') t.rows.forEach(r => { r[f.n] = !!r[f.n]; }); ev('fieldtype'); persist(); });
  $$('[data-pk]', C).forEach(b => b.onclick = () => { t.fields.forEach((f, i) => f.pk = (i === +b.dataset.pk) ? !f.pk : false); ev('pk'); render(); persist(); });
  $$('[data-fd]', C).forEach(b => b.onclick = () => { const i = +b.dataset.fd, f = t.fields[i]; t.fields.splice(i, 1); t.rows.forEach(r => delete r[f.n]); const s = vs(t); if (s.sort && s.sort.f === f.n) s.sort = null; s.filters = s.filters.filter(x => x.f !== f.n); render(); persist(); });
  $('#addf', C).onclick = () => { let n = 1; while (t.fields.some(f => f.n === 'حقل' + n)) n++; t.fields.push({ n: 'حقل' + n, t: 'text', pk: false }); ev('field'); render(); persist(); setTimeout(() => { const a = $$('[data-fn]', $('#acc', W.body)); a.length && a[a.length - 1].select(); }, 30); };
  $('#todata', C).onclick = () => { if (!validDesign(t)) return; d.view = 'data'; render(); }; }
function dataView(C, d) { const t = T(d.name); if (!t) return; const s = vs(t), R = shown(t), sf = lastSel[t.name] || (t.fields[1] || t.fields[0] || {}).n;
  const th = f => `<th data-h="${esc(f.n)}" class="${sf === f.n ? 'sel' : ''}">${esc(f.n)} <span class="ic">${s.sort && s.sort.f === f.n ? (s.sort.dir === 'asc' ? '▲' : '▼') : ''}${s.filters.some(x => x.f === f.n) ? '🔻' : ''}</span></th>`;
  const cell = (f, r, id) => { const v = r ? r[f.n] : ''; if (f.t === 'bool') return `<td class="cs"><input type="checkbox" data-c="${esc(f.n)}" data-r="${id}" ${v ? 'checked' : ''}></td>`; if (f.t === 'auto') return `<td><input type="text" readonly tabindex="-1" data-a="1" value="${r ? v : '(جديد)'}" style="color:#888"></td>`; return `<td><input type="${isNum(f) ? 'number' : f.t === 'date' ? 'date' : 'text'}" ${isNum(f) ? 'step="any"' : ''} data-c="${esc(f.n)}" data-r="${id}" value="${esc(v)}"></td>`; };
  const nwHtml = `<tr class="nw"><td class="rs">*</td>${t.fields.map(f => cell(f, null, 'new')).join('')}</tr>`;
  C.innerHTML = `<table class="ac-grid"><tr><th style="width:26px;cursor:default"></th>${t.fields.map(th).join('')}</tr>${R.map((r, i) => `<tr data-rid="${r._u}" class="${d.sel === r._u ? 'sel' : ''}"><td class="rs">${AR(i + 1)}</td>${t.fields.map(f => cell(f, r, r._u)).join('')}</tr>`).join('')}${nwHtml}</table>`;
  const status = () => { const n = shown(t).length; $('#acs1', W.body).textContent = 'ورقة البيانات'; $('#acs2', W.body).textContent = `سجلات: ${AR(n)}${n !== t.rows.length ? ' من ' + AR(t.rows.length) : ''} · ` + (s.filters.length ? '🔻 مصفّى' : 'غير مصفّى') + (s.sort ? ' · مرتّب حسب «' + s.sort.f + '»' : ''); }; status();
  $$('th[data-h]', C).forEach(h => h.onclick = () => { lastSel[t.name] = h.dataset.h; $$('th', C).forEach(x => x.classList.toggle('sel', x === h)); });
  const bindRs = c => c.onclick = () => { const id = c.parentElement.dataset.rid; if (id) { d.sel = +id; $$('tr', C).forEach(x => x.classList.toggle('sel', x.dataset.rid === id)); } };
  $$('.rs', C).forEach(bindRs);
  const bind = i => { i.onfocus = () => { lastSel[t.name] = i.dataset.c; const id = i.closest('tr').dataset.rid; if (id) d.sel = +id; };
    i.onchange = () => { const f = t.fields.find(x => x.n === i.dataset.c); const v = f.t === 'bool' ? i.checked : isNum(f) ? (i.value === '' ? '' : +i.value) : i.value.trim(); let rec;
      if (i.dataset.r === 'new') { rec = { _u: uidn++ }; t.fields.forEach(x => { rec[x.n] = x.t === 'auto' ? (t.rows.reduce((m, q) => Math.max(m, +q[x.n] || 0), 0) + 1) : x.t === 'bool' ? false : ''; }); t.rows.push(rec); ev('record');
        const tr = i.closest('tr'); tr.classList.remove('nw'); tr.dataset.rid = rec._u; $$('input[data-r="new"]', tr).forEach(x => { x.dataset.r = rec._u; }); const au = $('input[data-a]', tr); if (au) au.value = rec[t.fields.find(x => x.t === 'auto').n]; $('.rs', tr).textContent = AR(R.length + 1); R.push(rec);
        const tb = tr.parentElement; tb.insertAdjacentHTML('beforeend', nwHtml); const nt = tb.lastElementChild; $$('input[data-c]', nt).forEach(bind); $$('.rs', nt).forEach(bindRs); }
      else rec = t.rows.find(q => q._u === +i.dataset.r);
      if (rec) rec[f.n] = v; ev('edit'); persist(); status(); }; };
  $$('input[data-c]', C).forEach(bind); }
function doSort(dir) { const d = docs[cur], t = T(d.name), f = lastSel[t.name] || (t.fields[1] || t.fields[0]).n; vs(t).sort = { f, dir }; DB.sorted = DB.sorted || {}; DB.sorted[t.name] = { f, dir }; ev('sort'); render(); persist(); }
function filterMenu(e) { const d = docs[cur], t = T(d.name), fn = lastSel[t.name] || (t.fields[1] || t.fields[0]).n, f = t.fields.find(x => x.n === fn); const all = [...new Set(t.rows.map(r => fmt(f, r[f.n])))].sort((a, b) => a.localeCompare(b, 'ar')); const ex = vs(t).filters.find(x => x.f === fn);
  const old = $('.ac-menu', W.body); old && old.remove(); const m = el('div', { class: 'ac-menu' }); const doc = $('#acc', W.body).parentElement; doc.style.position = 'relative';
  m.innerHTML = `<b>تصفية حسب «${esc(fn)}»</b><div style="margin:6px 0"><input type="text" id="fhas" placeholder="نص يحتوي على…" style="width:100%;height:26px;border:1px solid #bbb;border-radius:3px;padding:0 6px;font:12.5px Tajawal" value="${ex && ex.has ? esc(ex.has) : ''}"></div>${all.length ? all.map((v, i) => `<label><input type="checkbox" data-v="${i}" ${!ex || !ex.vals || ex.vals.includes(v) ? 'checked' : ''}> ${esc(v) || '(فارغ)'}</label>`).join('') : '<div style="color:#999">لا توجد بيانات</div>'}<div style="display:flex;gap:6px;margin-top:8px"><button class="ac-btn" id="fok">موافق</button><button class="ac-btn s" id="fno">إلغاء</button></div>`;
  doc.appendChild(m); m.style.top = '4px'; m.style.right = '20px';
  $('#fno', m).onclick = () => m.remove();
  $('#fok', m).onclick = () => { const chk = $$('[data-v]', m), vals = chk.filter(c => c.checked).map(c => all[+c.dataset.v]), has = $('#fhas', m).value.trim(); const s = vs(t); s.filters = s.filters.filter(x => x.f !== fn); if (vals.length < all.length || has) { const fl = { f: fn }; if (vals.length < all.length) fl.vals = vals; if (has) fl.has = has; s.filters.push(fl); DB.filtLog.push({ t: t.name, f: fn, k: JSON.stringify([fl.vals || null, fl.has || null]), n: shown(t).length }); ev('filter'); } m.remove(); render(); persist(); }; }
function unfilter() { const t = T(docs[cur].name), s = vs(t); if (!s.filters.length) return LAB.toast('لا توجد تصفية مطبّقة'); s.filters = []; DB.unfilt = (DB.unfilt || 0) + 1; ev('unfilter'); render(); persist(); }
function delRec() { const d = docs[cur], t = T(d.name); if (d.sel == null) return LAB.toast('اضغط على مربع تحديد السجل (العمود الأول) أولًا'); const i = t.rows.findIndex(r => r._u === d.sel); if (i < 0) return; t.rows.splice(i, 1); d.sel = null; ev('delrec'); render(); persist(); }

/* ── الاستعلام ── */
function newQuery() { let n = 1; while (DB.queries.some(q => q.name === 'استعلام' + n)) n++; if (!DB.tables.length) return LAB.toast('أنشئ جدولًا أولًا'); docs.push({ kind: 'query', name: '', draft: { table: (docs[cur] && docs[cur].kind === 'table' ? docs[cur].name : DB.tables[0].name), more: [], fields: [], crit: [{ f: '', op: 'eq', v: '' }, { f: '', op: 'eq', v: '' }], sort: { f: '', dir: 'asc' } }, view: 'design', nm: 'استعلام' + n }); cur = docs.length - 1; render(); }
function queryView(C, d) {
  if (d.name && d.view !== 'design') { const q = DB.queries.find(x => x.name === d.name); return withParams(q, qq => resultGrid(C, runQuery(qq), qq)); }
  const q = d.draft || (d.draft = JSON.parse(JSON.stringify(DB.queries.find(x => x.name === d.name) || {}))), t = T(q.table); q.crit = q.crit || []; while (q.crit.length < 2) q.crit.push({ f: '', op: 'eq', v: '' }); q.sort = q.sort || { f: '', dir: 'asc' };
  q.more = q.more || []; const multi = q.more.length > 0, FL = multi ? [q.table].concat(q.more).filter(T).flatMap(n => T(n).fields.map(f => ({ v: n + '.' + f.n, l: n + ' ‹ ' + f.n }))) : (t ? t.fields.map(f => ({ v: f.n, l: f.n })) : []);
  const linked = DB.tables.filter(x => x.name !== q.table && (DB.rels || []).some(r => (r.a.t === x.name || r.b.t === x.name)));
  const fo = (sel) => `<option value="">— اختر —</option>` + FL.map(f => `<option value="${esc(f.v)}" ${sel === f.v ? 'selected' : ''}>${esc(f.l)}</option>`).join('');
  C.innerHTML = `<div class="ac-q"><h4>1) الجدول</h4><select id="qt">${DB.tables.map(x => `<option ${x.name === q.table ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
  ${linked.length ? `<div style="margin-top:6px;font-size:12.5px"><b>أضف جداول مرتبطة بعلاقة:</b> <span class="ac-chk" style="display:inline-flex">${linked.map(x => `<label><input type="checkbox" data-qm="${esc(x.name)}" ${q.more.includes(x.name) ? 'checked' : ''}> ${esc(x.name)}</label>`).join('')}</span></div>` : ''}<h4>2) الحقول المعروضة <small style="color:#888;font-weight:400">(بلا اختيار = كل الحقول)</small></h4><div class="ac-chk">${FL.map(f => `<label><input type="checkbox" data-qf="${esc(f.v)}" ${q.fields.includes(f.v) ? 'checked' : ''}> ${esc(multi ? f.l : f.v)}</label>`).join('')}</div>
  <h4>3) المعايير</h4>${q.crit.map((c, i) => `<div class="r"><select data-cf="${i}">${fo(c.f)}</select><select data-co="${i}">${Object.keys(OPS).map(k => `<option value="${k}" ${c.op === k ? 'selected' : ''}>${OPS[k]}</option>`).join('')}</select><input type="text" data-cv="${i}" value="${esc(c.v)}" placeholder="القيمة أو [سؤال للمعامل]"></div>`).join('')}
  <h4>4) الفرز</h4><div class="r"><select id="qsf">${fo(q.sort.f)}</select><select id="qsd"><option value="asc" ${q.sort.dir === 'asc' ? 'selected' : ''}>تصاعدي</option><option value="desc" ${q.sort.dir === 'desc' ? 'selected' : ''}>تنازلي</option></select></div>
  <div style="display:flex;gap:8px;margin-top:10px"><button class="ac-btn" id="qrun">▶ تشغيل</button><button class="ac-btn s" id="qsave">💾 حفظ الاستعلام</button></div><div id="qres" style="margin-top:12px"></div></div>`;
  $$('[data-qm]', C).forEach(c => c.onchange = () => { q.more = $$('[data-qm]', C).filter(x => x.checked).map(x => x.dataset.qm); q.fields = []; q.crit.forEach(c2 => { c2.f = ''; }); q.sort.f = ''; if (q.more.length) ev('joinq'); render(); });
  $('#qt', C).onchange = e => { q.table = e.target.value; q.more = []; q.fields = []; q.crit.forEach(c => { c.f = ''; }); q.sort.f = ''; render(); };
  $$('[data-qf]', C).forEach(c => c.onchange = () => { q.fields = $$('[data-qf]', C).filter(x => x.checked).map(x => x.dataset.qf); });
  $$('[data-cf]', C).forEach(s => s.onchange = () => { q.crit[+s.dataset.cf].f = s.value; }); $$('[data-co]', C).forEach(s => s.onchange = () => { q.crit[+s.dataset.co].op = s.value; }); $$('[data-cv]', C).forEach(s => s.oninput = () => { q.crit[+s.dataset.cv].v = s.value; });
  $('#qsf', C).onchange = e => { q.sort.f = e.target.value; }; $('#qsd', C).onchange = e => { q.sort.dir = e.target.value; };
  const run = () => withParams(q, qq => { const r = runQuery(qq); resultGrid($('#qres', C), r, qq, true); d.ran = true; ev('queryrun'); if (qq !== q) ev('paramrun'); LAB.check(); });
  $('#qrun', C).onclick = run;
  $('#qsave', C).onclick = () => { if (!d.ran) run(); LAB.prompt2('اسم الاستعلام', d.name || d.nm, nm => { if (!nm) return; const o = JSON.parse(JSON.stringify(q)); o.name = nm; const i = DB.queries.findIndex(x => x.name === nm); if (i >= 0) DB.queries[i] = o; else DB.queries.push(o); d.name = nm; d.view = 'view'; ev('querysave'); render(); persist(); }); }; }
function withParams(q, cb) {
  const ps = (q.crit || []).filter(c => /^\[.+\]$/.test((c.v || '').trim())); if (!ps.length) return cb(q);
  const qq = JSON.parse(JSON.stringify(q)); const ask = i => { if (i >= ps.length) { DB.paramRuns = (DB.paramRuns || 0) + 1; persist(); return cb(qq); } const c = qq.crit.filter(x => /^\[.+\]$/.test((x.v || '').trim()))[i]; LAB.prompt2(c.v.trim().slice(1, -1), '', v => { c.v = v; ask(i + 1); }); }; ask(0); }
function resultGrid(C, r, q, inl) { const f = r.fields; C.innerHTML = `<table class="ac-grid"><tr>${f.map(x => `<th style="cursor:default">${esc(x.label || x.n)}</th>`).join('')}</tr>${r.rows.map(row => `<tr>${f.map(x => `<td style="padding:4px 8px">${esc(fmt(x, row[x.n]))}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${f.length || 1}" style="padding:10px;color:#888">لا توجد سجلات تطابق المعايير</td></tr>`}</table><div style="padding:6px;font-size:12px;color:#666">عدد السجلات: ${AR(r.rows.length)}</div>`; if (!inl) { $('#acs1', W.body).textContent = 'نتيجة الاستعلام'; $('#acs2', W.body).textContent = 'سجلات: ' + AR(r.rows.length); } }

/* ── النموذج والتقرير ── */
function newObj(k, base) { const d = docs[cur]; if (!d || d.kind !== 'table') return LAB.toast('افتح جدولًا أولًا'); let n = 1; const L = DB[k]; while (L.some(o => o.name === base + n)) n++; const o = { name: base + n, table: d.name }; if (k === 'reports') { const t = T(d.name); const f = t.fields.find(x => /بيئة|نوع|تصنيف|فئة|صنف/.test(x.n)) || t.fields.filter(x => x.t === 'text')[1] || t.fields.find(x => x.t === 'text'); o.group = f ? f.n : ''; } L.push(o); ev(k === 'forms' ? 'form' : 'report'); openDoc(k === 'forms' ? 'form' : 'report', o.name); persist(); }
function formView(C, d) { const o = DB.forms.find(x => x.name === d.name), t = o && T(o.table); if (!t) return; d.rec = Math.max(0, Math.min(d.rec || 0, t.rows.length - 1)); const r = t.rows[d.rec];
  C.innerHTML = `<div class="ac-form"><h2 style="color:#a4373a;margin-top:0">${esc(o.name)} — ${esc(t.name)}</h2>${t.rows.length || d.isNew ? t.fields.map(f => `<div class="row"><label>${esc(f.n)}</label>${f.t === 'bool' ? `<input type="checkbox" data-ff="${esc(f.n)}" ${r && r[f.n] ? 'checked' : ''}>` : `<input type="${isNum(f) ? 'number' : f.t === 'date' ? 'date' : 'text'}" data-ff="${esc(f.n)}" ${f.t === 'auto' ? 'readonly' : ''} value="${esc(r ? r[f.n] : '')}">`}</div>`).join('') : '<p style="color:#888">لا توجد سجلات. اضغط «+» لإضافة سجل.</p>'}
  <div class="ac-nvb"><button data-n="first">⏮</button><button data-n="prev">◀</button><span>سجل ${AR(t.rows.length ? d.rec + 1 : 0)} من ${AR(t.rows.length)}</span><button data-n="next">▶</button><button data-n="last">⏭</button><button data-n="new" title="سجل جديد">+</button></div></div>`;
  $$('[data-ff]', C).forEach(i => i.onchange = () => { const f = t.fields.find(x => x.n === i.dataset.ff); if (!r) return; r[f.n] = f.t === 'bool' ? i.checked : isNum(f) ? (i.value === '' ? '' : +i.value) : i.value; ev('edit'); persist(); });
  $$('[data-n]', C).forEach(b => b.onclick = () => { const k = b.dataset.n; if (k === 'first') d.rec = 0; else if (k === 'prev') d.rec--; else if (k === 'next') d.rec++; else if (k === 'last') d.rec = t.rows.length - 1; else { const rec = { _u: uidn++ }; t.fields.forEach(x => { rec[x.n] = x.t === 'auto' ? (t.rows.reduce((m, q) => Math.max(m, +q[x.n] || 0), 0) + 1) : x.t === 'bool' ? false : ''; }); t.rows.push(rec); d.rec = t.rows.length - 1; ev('record'); persist(); } formView(C, d); }); }
function reportView(C, d) { const o = DB.reports.find(x => x.name === d.name), t = o && T(o.table); if (!t) return; const gf = t.fields.find(f => f.n === o.group), rows = t.rows.slice(), fl = t.fields.filter(f => f.t !== 'auto' && f !== gf), sf = t.fields.find(f => f.n === o.sum && isNum(f)), tot = rs => rs.reduce((a, r) => a + (+r[sf.n] || 0), 0);
  const grp = gf ? [...new Set(rows.map(r => fmt(gf, r[gf.n])))].sort((a, b) => a.localeCompare(b, 'ar')) : [null];
  C.innerHTML = `<div class="ac-rep"><div style="display:flex;gap:10px;align-items:center;margin-bottom:6px"><h2 style="flex:1">${esc(o.name)}</h2><label style="font-size:12px">تجميع حسب: <select id="rg">${'<option value="">— بلا —</option>' + t.fields.map(f => `<option ${f.n === o.group ? 'selected' : ''}>${esc(f.n)}</option>`).join('')}</select></label> <label style="font-size:12px">مجموع: <select id="rs">${'<option value="">— بلا —</option>' + t.fields.filter(isNum).map(f => `<option ${f.n === o.sum ? 'selected' : ''}>${esc(f.n)}</option>`).join('')}</select></label></div><div style="font-size:12px;color:#888">${esc(t.name)} · ${new Date().toLocaleDateString('ar-SA-u-ca-gregory')}</div>
  ${grp.map(g => { const rs = gf ? rows.filter(r => fmt(gf, r[gf.n]) === g) : rows; return `${gf ? `<h3>${esc(gf.n)}: ${esc(g || '(فارغ)')} <small>(${AR(rs.length)})</small></h3>` : ''}<table><tr>${fl.map(f => `<th>${esc(f.n)}</th>`).join('')}</tr>${rs.map(r => `<tr>${fl.map(f => `<td>${esc(fmt(f, r[f.n]))}</td>`).join('')}</tr>`).join('')}${sf ? `<tr style="background:#faf0f0;font-weight:700"><td colspan="${fl.length}">مجموع «${esc(sf.n)}»: ${AR(tot(rs))}</td></tr>` : ''}</table>`; }).join('')}<div style="margin-top:14px;font-size:12px;color:#777">إجمالي السجلات: ${AR(rows.length)}${sf ? ` · المجموع الكلي لـ«${esc(sf.n)}»: <b>${AR(tot(rows))}</b>` : ''}</div></div>`;
  $('#rg', C).onchange = e => { o.group = e.target.value; ev('report'); persist(); reportView(C, d); };
  $('#rs', C).onchange = e => { o.sum = e.target.value; if (o.sum) ev('reportsum'); persist(); reportView(C, d); }; }

/* ── العلاقات بين الجداول ── */
function relView(C, d) {
  const pkOf = t => t.fields.find(f => f.pk);
  C.innerHTML = `<div class="ac-des" style="position:relative" id="rlw"><svg id="rlsvg" style="position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:visible"></svg>
  <div style="display:flex;flex-wrap:wrap;gap:30px 46px;position:relative;margin-bottom:14px">${DB.tables.map(t => `<div style="border:2px solid #a4373a;background:#fff;min-width:140px;border-radius:4px;position:relative;z-index:1"><div style="background:#a4373a;color:#fff;padding:3px 8px;font-weight:700;font-size:12.5px">${esc(t.name)}</div>${t.fields.map(f => `<div data-tf="${esc(t.name)}|${esc(f.n)}" style="padding:2px 8px;font-size:12px;border-top:1px solid #f0dada">${f.pk ? '🔑 ' : ''}${esc(f.n)}</div>`).join('')}</div>`).join('') || '<div style="color:#888">لا توجد جداول بعد.</div>'}</div>
  <h4 style="margin:10px 0 4px;color:#a4373a">العلاقات الحالية</h4>${(DB.rels || []).length ? (DB.rels || []).map((r, i) => `<div style="font-size:13px;padding:3px 0">🔗 ${esc(r.a.t)}.${esc(r.a.f)} (واحد) ⟵ ${esc(r.b.t)}.${esc(r.b.f)} (متعدد)${r.ri ? ' · تكامل مرجعي' : ''} <button data-dr="${i}" style="border:0;background:none;color:#a33">✕</button></div>`).join('') : '<div style="color:#888;font-size:13px">لا توجد علاقات. أنشئ علاقة من الأسفل.</div>'}
  <h4 style="margin:12px 0 4px;color:#a4373a">إنشاء علاقة (واحد إلى متعدد)</h4><div class="ac-q" style="padding:0;max-width:560px"><div class="r" style="grid-template-columns:1fr 1fr"><select id="ra"><option value="">الجدول الرئيسي (جانب «واحد»)</option>${DB.tables.map(t => `<option>${esc(t.name)}</option>`).join('')}</select><select id="raf"><option value="">المفتاح الأساسي</option></select></div><div class="r" style="grid-template-columns:1fr 1fr"><select id="rb"><option value="">الجدول المرتبط (جانب «متعدد»)</option>${DB.tables.map(t => `<option>${esc(t.name)}</option>`).join('')}</select><select id="rbf"><option value="">الحقل الأجنبي</option></select></div><label style="font-size:13px"><input type="checkbox" id="rri"> فرض التكامل المرجعي</label><div style="margin-top:8px"><button class="ac-btn" id="rmk">إنشاء</button></div></div></div>`;
  const fill = (sid, tn) => { const t = T(tn), s = $('#' + sid, C); s.innerHTML = '<option value="">— الحقل —</option>' + (t ? t.fields.map(f => `<option>${esc(f.n)}</option>`).join('') : ''); if (sid === 'raf' && t) { const k = pkOf(t); if (k) s.value = k.n; } };
  $('#ra', C).onchange = e => fill('raf', e.target.value); $('#rb', C).onchange = e => fill('rbf', e.target.value);
  $('#rmk', C).onclick = () => { const a = $('#ra', C).value, af = $('#raf', C).value, b = $('#rb', C).value, bf = $('#rbf', C).value; if (!a || !af || !b || !bf) return LAB.toast('اختر الجدولين والحقلين'); if (a === b) return LAB.toast('اختر جدولين مختلفين'); const fa = T(a).fields.find(f => f.n === af), fb = T(b).fields.find(f => f.n === bf);
    if (!fa.pk) return LAB.toast('جانب «واحد» يجب أن يكون المفتاح الأساسي 🔑 في الجدول الرئيسي'); const num = x => x.t === 'num' || x.t === 'auto'; if (num(fa) !== num(fb)) return LAB.toast('يجب أن يتطابق نوع الحقلين (رقم مع رقم، نص مع نص)');
    if ((DB.rels || []).some(r => r.a.t === a && r.a.f === af && r.b.t === b && r.b.f === bf)) return LAB.toast('هذه العلاقة موجودة'); DB.rels.push({ a: { t: a, f: af }, b: { t: b, f: bf }, ri: $('#rri', C).checked }); ev('rel'); persist(); relView(C, d); };
  $$('[data-dr]', C).forEach(b => b.onclick = () => { DB.rels.splice(+b.dataset.dr, 1); persist(); relView(C, d); });
  const draw = () => { const w = $('#rlw', C), sv = $('#rlsvg', C); if (!w || !sv) return; const sc = LAB.scaleNow(), wr = w.getBoundingClientRect(), pos = (t, f) => { const x = $(`[data-tf="${window.CSS.escape(t + '|' + f)}"]`, C); if (!x) return null; const r = x.getBoundingClientRect(); return { l: (r.left - wr.left) / sc, r: (r.right - wr.left) / sc, y: (r.top + r.height / 2 - wr.top) / sc }; };
    sv.innerHTML = (DB.rels || []).map(r => { const A = pos(r.a.t, r.a.f), B = pos(r.b.t, r.b.f); if (!A || !B) return ''; const ax = A.l > B.l ? A.l : A.r, bx = A.l > B.l ? B.r : B.l; return `<path d="M${ax} ${A.y} C${(ax + bx) / 2} ${A.y},${(ax + bx) / 2} ${B.y},${bx} ${B.y}" stroke="#a4373a" fill="none" stroke-width="2"/><text x="${ax + (ax > bx ? 4 : -12)}" y="${A.y - 4}" font-size="12" fill="#a4373a" font-weight="700">1</text><text x="${bx + (bx > ax ? 4 : -14)}" y="${B.y - 4}" font-size="13" fill="#a4373a" font-weight="700">∞</text>`; }).join(''); };
  setTimeout(draw, 30); }
/* ── استيراد من إكسل ── */
function importXl() {
  const L = LAB.files.live().filter(f => f.ext === 'xlsx' && f.sheets && f.sheets[0]); if (!L.length) return LAB.toast('لا توجد ملفات إكسل محفوظة للاستيراد');
  LAB.modal(`<h2>📥 استيراد بيانات من إكسل</h2><p style="font-size:13px;margin:2px 0">اختر الملف:</p><div id="imL">${L.map((f, i) => `<button class="sbtn" data-i="${i}" style="display:block;width:100%;text-align:right;margin:4px 0">📗 ${esc(f.name)}.xlsx</button>`).join('')}</div><label style="display:block;margin-top:8px;font-size:13px"><input type="checkbox" id="imH" checked> الصف الأول يحتوي على عناوين الحقول</label><div class="fld" style="max-width:none"><label>الاستيراد إلى</label><select class="p2" id="imT"><option value="">جدول جديد</option>${DB.tables.map(t => `<option>${esc(t.name)}</option>`).join('')}</select></div><div class="fld" style="max-width:none" id="imNw"><label>اسم الجدول الجديد</label><input class="p2" id="imN" value="بيانات مستوردة"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="pbtn" id="imOk">استيراد</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
  $('#imT').onchange = e => { $('#imNw').style.display = e.target.value ? 'none' : ''; };
  let ch = 0; const bs = $$('#imL button', $('#mbox')); const mark = () => bs.forEach((b, i) => b.style.outline = i === ch ? '3px solid #a4373a' : ''); bs.forEach((b, i) => b.onclick = () => { ch = i; mark(); }); mark();
  $('#imOk').onclick = () => { const f = L[ch], sh = f.sheets[0], hasH = $('#imH').checked; let nm = $('#imN').value.trim().replace(/[\\/:*?"<>|]/g, '') || 'بيانات'; while (T(nm)) nm += '٢';
    const cells = sh.cells, col = i => String.fromCharCode(65 + i); let nc = 0, nr = 0; Object.keys(cells).forEach(a => { const m = a.match(/^([A-Z])(\d+)$/); if (m) { nc = Math.max(nc, m[1].charCodeAt(0) - 64); nr = Math.max(nr, +m[2]); } }); if (!nc || !nr) return LAB.toast('الورقة فارغة');
    const val = (r, c) => { const x = cells[col(c) + r]; return x && x.v != null ? String(x.v) : ''; }; const heads = []; for (let c = 0; c < nc; c++) heads.push(hasH ? (val(1, c) || 'حقل' + (c + 1)) : 'حقل' + (c + 1)); const r0 = hasH ? 2 : 1;
    const tgt = T($('#imT').value); if (tgt) { const kn = x => LAB.nz(x).replace(/[_\s]+/g, ''), map = heads.map(h => tgt.fields.find(f => kn(f.n) === kn(h))); const miss = heads.filter((h, c) => !map[c]); let added = 0;
      for (let r = r0; r <= nr; r++) { const o = { _u: uidn++ }; let any = false; tgt.fields.forEach(f => { o[f.n] = f.t === 'bool' ? false : ''; }); map.forEach((f, c) => { if (!f) return; const v = val(r, c); if (v === '') return; any = true; o[f.n] = isNum(f) ? (isNaN(+v) ? '' : +v) : f.t === 'bool' ? /نعم|true|1/.test(v) : v; }); if (!any) continue; tgt.fields.forEach(f => { if (f.t === 'auto' && o[f.n] === '') o[f.n] = tgt.rows.reduce((m, q) => Math.max(m, +q[f.n] || 0), 0) + 1; }); tgt.rows.push(o); added++; }
      if (!map.some(Boolean)) return LAB.toast('لا يوجد عمود يطابق أسماء حقول «' + tgt.name + '» — تأكد من أسماء الحقول');
      DB.imported.push(tgt.name + '+'); ev('importadd'); LAB.modal(); persist(); LAB.toast('✔ أُضيف ' + AR(added) + ' سجل إلى «' + tgt.name + '»' + (miss.length ? ' (أعمدة لم تُطابق: ' + miss.join('، ') + ')' : '')); openDoc('table', tgt.name); return; }
    const flds = heads.map((h, c) => { const vs_ = []; for (let r = r0; r <= nr; r++) { const v = val(r, c); if (v !== '') vs_.push(v); } const numc = vs_.length && vs_.every(v => v.trim() !== '' && !isNaN(+v)), datec = vs_.length && vs_.every(v => /^\d{4}-\d{2}-\d{2}$/.test(v)); const auto = c === 0 && /المعرّف|المعرف/.test(h) && numc; return { n: h, t: auto ? 'auto' : numc ? 'num' : datec ? 'date' : 'text', pk: auto }; });
    const rows = []; for (let r = r0; r <= nr; r++) { const o = { _u: uidn++ }; let any = false; flds.forEach((fl, c) => { const v = val(r, c); if (v !== '') any = true; o[fl.n] = fl.t === 'num' || fl.t === 'auto' ? (v === '' ? '' : +v) : v; }); if (any) rows.push(o); }
    DB.tables.push({ name: nm, fields: flds, rows, vs: { sort: null, filters: [] } }); DB.imported.push(nm); ev('import'); LAB.modal(); persist(); LAB.toast('✔ تم استيراد ' + AR(rows.length) + ' سجل إلى «' + nm + '»'); openDoc('table', nm); };
}

/* ═════════ واجهة التصحيح ═════════ */
function light() { if (DB) return DB; const f = LAB.fs.list().filter(x => x.ext === 'accdb').slice(-1)[0]; return f ? f.db : null; }
LAB.database = {
  db: () => light(), has: () => !!light(), name: () => (light() || {}).name,
  tables() { const d = light(); return d ? d.tables : []; },
  userFields: t => t.fields.filter(f => f.t !== 'auto'),
  saved() { return !!DB && !!LAB.fs.get(DB.name, 'accdb'); },
  shownCount(t) { return shown(t).length; },
  sortOf(t) { return t.vs && t.vs.sort ? t.vs.sort.f : null; },
  sortedEver(t) { const d = light(); return !!(d && d.sorted && d.sorted[t.name]); },
  filtLog() { const d = light(); return d ? d.filtLog : []; }, unfilt() { const d = light(); return d ? d.unfilt || 0 : 0; },
  queries() { const d = light(); return d ? d.queries : []; }, forms() { const d = light(); return d ? d.forms : []; }, reports() { const d = light(); return d ? d.reports : []; },
  rels() { const d = light(); return d ? d.rels || [] : []; }, imported() { const d = light(); return d ? d.imported || [] : []; }, paramRuns() { const d = light(); return d ? d.paramRuns || 0 : 0; }, ev(k) { const d = light(); return !!(d && d.ev && d.ev[k]); },
  runQuery,
};
LAB.registerApp('database', { n: 'أكسس', ar: 'مايكروسوفت أكسس (قواعد البيانات)', ic: 'A', c: '#a4373a', w: 880, h: 660, css: CSS, open: openApp });
})();
