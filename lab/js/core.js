/* معمل المهارات الرقمية — النواة: سطح المكتب والنوافذ ولوحة المهام وشاشة الاختيار
   تصميم: أ. فهد الشيخي
   واجهة التطبيقات والمشاريع موثّقة في LAB_GUIDE.md */
'use strict';
(function () {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, a = {}, h = '') => { const e = document.createElement(t); for (const k in a) { if (k === 'class') e.className = a[k]; else if (k.startsWith('on')) e[k] = a[k]; else e.setAttribute(k, a[k]); } if (h) e.innerHTML = h; return e; };
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const store = { get(k, d) { try { const v = localStorage.getItem('dglab.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('dglab.' + k, JSON.stringify(v)); } catch (e) {} }, del(k) { try { localStorage.removeItem('dglab.' + k); } catch (e) {} } };
let AC; function beep(f = 660, d = .08, t = 'sine', v = .05) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = t; o.frequency.value = f; g.gain.value = v; o.connect(g); g.connect(AC.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + d); o.stop(AC.currentTime + d); } catch (e) {} }
const yay = () => { beep(660, .1); setTimeout(() => beep(880, .12), 90); setTimeout(() => beep(1175, .18), 190); };
const wordsOf = t => ((t || '').match(/[\u0600-\u06FFA-Za-z0-9]+/g) || []).length;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); }
function css(s) { document.head.appendChild(el('style', {}, s)); }
const loaded = {};
function loadScript(src) { if (!loaded[src]) loaded[src] = new Promise((ok, bad) => { const s = el('script', { src }); s.onload = ok; s.onerror = () => bad(new Error(src)); document.head.appendChild(s); }); return loaded[src]; }
function fit() { const W = innerWidth, H = innerHeight, s = Math.min(W / 1440, H / 940); $('#laptop').style.transform = `translate(-50%,-50%) scale(${s})`; }
function scaleNow() { return $('#screen').getBoundingClientRect().width / 1312; }
function tick() { const d = new Date(); $('#clock').innerHTML = d.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }) + '<br>' + d.toLocaleDateString('ar-SA-u-ca-gregory', { day: 'numeric', month: 'numeric', year: 'numeric' }); }

/* ── صور جاهزة (SVG) يستعملها أي تطبيق ── */
const svg = (body, sky = '#bfe6f5') => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="${sky}"/>${body}</svg>`);
const PICS = [
  ['المسجد', svg('<circle cx="330" cy="60" r="26" fill="#ffd54a"/><rect y="230" width="400" height="70" fill="#e8d9b0"/><rect x="110" y="140" width="180" height="95" fill="#f5f1e6"/><path d="M130 140 Q200 50 270 140Z" fill="#2e8b57"/><rect x="300" y="80" width="26" height="155" fill="#f5f1e6"/><path d="M296 80 L313 50 L330 80Z" fill="#2e8b57"/><rect x="180" y="185" width="40" height="50" rx="20" fill="#8d6e3f"/><rect x="135" y="170" width="22" height="30" rx="11" fill="#6aa9c9"/><rect x="243" y="170" width="22" height="30" rx="11" fill="#6aa9c9"/>')],
  ['الكورنيش', svg('<circle cx="70" cy="70" r="28" fill="#ffcc4d"/><rect y="170" width="400" height="70" fill="#2b8fd6"/><path d="M0 185 q25 -10 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" stroke="#fff" fill="none" stroke-width="3" opacity=".7"/><rect y="235" width="400" height="65" fill="#f0d89a"/><rect x="300" y="60" width="8" height="120" fill="#fff"/><path d="M304 60 q-30 -40 -60 -10 M304 60 q30 -40 60 -10" stroke="#fff" stroke-width="6" fill="none"/><g fill="#2e7d32"><rect x="60" y="190" width="6" height="50"/><path d="M63 190 l-25 10 M63 190 l25 10 M63 190 l-18 -12 M63 190 l18 -12" stroke="#2e7d32" stroke-width="6"/></g>')],
  ['البرج', svg('<rect y="240" width="400" height="60" fill="#9aa5ad"/><rect x="40" y="150" width="60" height="90" fill="#7895a8"/><rect x="300" y="130" width="70" height="110" fill="#6d8da1"/><path d="M180 240 L190 40 L210 40 L220 240Z" fill="#cfd8dc"/><path d="M190 40 L200 5 L210 40Z" fill="#90a4ae"/><g fill="#4fc3f7" opacity=".8"><rect x="194" y="70" width="12" height="8"/><rect x="194" y="100" width="12" height="8"/><rect x="194" y="130" width="12" height="8"/><rect x="194" y="160" width="12" height="8"/><rect x="194" y="190" width="12" height="8"/></g>', '#9fd3f0')],
  ['الحديقة', svg('<circle cx="340" cy="60" r="25" fill="#ffd54a"/><rect y="200" width="400" height="100" fill="#7cc36a"/><g fill="#2e7d32"><circle cx="80" cy="150" r="45"/><circle cx="300" cy="160" r="40"/></g><rect x="75" y="180" width="12" height="40" fill="#795548"/><rect x="295" y="185" width="10" height="35" fill="#795548"/><path d="M150 300 Q200 220 250 300" fill="#e0c48a"/><circle cx="200" cy="200" r="22" fill="#4fc3f7"/><g fill="#ff7043"><circle cx="140" cy="230" r="6"/><circle cx="260" cy="240" r="6"/><circle cx="120" cy="260" r="6"/></g>')],
  ['السوق القديم', svg('<rect y="240" width="400" height="60" fill="#d7b98a"/><rect x="20" y="110" width="110" height="130" fill="#c9a26b"/><rect x="145" y="80" width="110" height="160" fill="#b98c55"/><rect x="270" y="120" width="110" height="120" fill="#c9a26b"/><g fill="#5d4037"><rect x="45" y="140" width="25" height="35"/><rect x="85" y="140" width="25" height="35"/><rect x="175" y="110" width="50" height="40"/><rect x="295" y="150" width="25" height="35"/><rect x="335" y="150" width="25" height="35"/></g><g fill="#e65100"><path d="M20 200 h110 l-10 20 h-90z"/><path d="M145 195 h110 l-10 20 h-90z"/><path d="M270 205 h110 l-10 20 h-90z"/></g>', '#ffe0b2')],
  ['المتحف', svg('<rect y="240" width="400" height="60" fill="#cfd8dc"/><path d="M80 120 L200 60 L320 120Z" fill="#eceff1"/><rect x="80" y="120" width="240" height="14" fill="#cfd8dc"/><g fill="#fafafa"><rect x="95" y="134" width="20" height="96"/><rect x="145" y="134" width="20" height="96"/><rect x="235" y="134" width="20" height="96"/><rect x="285" y="134" width="20" height="96"/></g><rect x="180" y="170" width="40" height="60" fill="#8d6e63"/><rect x="70" y="228" width="260" height="14" fill="#b0bec5"/>', '#c5e1f5')],
];

/* ── فهرس مشاريع الابتدائي (المعرّف = gGsSuU) ── */
const CATALOG = {
  4: { 1: [['g4s1u1', 'الوحدة الأولى: تعلم الأساسيات', 'تنظيم سطح المكتب والملفات', 39], ['g4s1u2', 'الوحدة الثانية: العمل على النص', 'مقال عن مدينتي', 83], ['g4s1u3', 'الوحدة الثالثة: عالمي المتصل', 'البحث الآمن في الإنترنت', 114], ['g4s1u4', 'الوحدة الرابعة: البرمجة باستخدام سكراتش', 'مشروع سكراتش', 157]],
       2: [['g4s2u1', 'الوحدة الأولى: عرضي التقديمي', 'عرض تقديمي', 213], ['g4s2u2', 'الوحدة الثانية: العمل على الأرقام', 'جدول بيانات', 239], ['g4s2u3', 'الوحدة الثالثة: استخدام الوسائط المتعددة', 'الصور والصوت', 270], ['g4s2u4', 'الوحدة الرابعة: مقدمة في علم الروبوت', 'برمجة الروبوت', 300]] },
  5: { 1: [['g5s1u1', 'الوحدة الأولى: تعلم الأساسيات', 'مشروع الوحدة', 55], ['g5s1u2', 'الوحدة الثانية: التعامل مع المستندات', 'مستند متكامل', 97], ['g5s1u3', 'الوحدة الثالثة: الوسائط المتعددة', 'مشروع الوسائط', 155], ['g5s1u4', 'الوحدة الرابعة: البرمجة والتفاعل في سكراتش', 'لعبة تفاعلية', 225]],
       2: [['g5s2u1', 'الوحدة الأولى: أدوات البحث والاتصال ومشاركة الملفات', 'البحث والتواصل', 281], ['g5s2u2', 'الوحدة الثانية: جداول البيانات', 'جدول بيانات', 315], ['g5s2u3', 'الوحدة الثالثة: وسائل التواصل الاجتماعي', 'المدونة', 352], ['g5s2u4', 'الوحدة الرابعة: برمجة الروبوت', 'برمجة الروبوت', 409]] },
  6: { 1: [['g6s1u1', 'الوحدة الأولى: التصميم ثلاثي الأبعاد', 'تصميم مجسم', 56], ['g6s1u2', 'الوحدة الثانية: جداول البيانات', 'الحسابات والمخططات', 91], ['g6s1u3', 'الوحدة الثالثة: قواعد البيانات', 'قاعدة بيانات', 127], ['g6s1u4', 'الوحدة الرابعة: البرمجة باستخدام سكراتش', 'لعبة سكراتش', 191]],
       2: [['g6s2u1', 'الوحدة الأولى: التصميم المتقدم للمستندات', 'مستند متقدم', 246], ['g6s2u2', 'الوحدة الثانية: تصميم المواقع الإلكترونية', 'صفحة إلكترونية', 292], ['g6s2u3', 'الوحدة الثالثة: تصميم ألعاب جهاز الحاسب', 'تصميم لعبة', 327], ['g6s2u4', 'الوحدة الرابعة: المستشعرات في علم الروبوت', 'روبوت بالمستشعرات', 378]] },
  7: { 1: [["g7s1u1", "الوحدة الأولى: تعلم الأساسيات", "تعلم الأساسيات", 54], ["g7s1u2", "الوحدة الثانية: معالجة النصوص المتقدمة", "معالجة النصوص المتقدمة", 88], ["g7s1u3", "الوحدة الثالثة: التنسيق المتقدم والدوال", "التنسيق المتقدم والدوال", 117], ["g7s1u4", "الوحدة الرابعة: البرمجة مع بايثون", "البرمجة مع بايثون", 161]],
       2: [["g7s2u1", "الوحدة الأولى: الاتصال بالإنترنت", "الاتصال بالإنترنت", 227], ["g7s2u2", "الوحدة الثانية: الدوال المنطقية والمخططات", "الدوال المنطقية والمخططات", 252], ["g7s2u3", "الوحدة الثالثة: عرض الأفكار من خلال العرض التقديمي", "عرض الأفكار من خلال العرض التقديمي", 299], ["g7s2u4", "الوحدة الرابعة: برمجة الروبوت الافتراضي", "برمجة الروبوت الافتراضي", 343]] },
  8: { 1: [["g8s1u1", "الوحدة الأولى: إنتاج مقطع فيديو", "إنتاج مقطع فيديو", 64], ["g8s1u2", "الوحدة الثانية: مخطط المعلومات البياني", "مخطط المعلومات البياني", 104], ["g8s1u3", "الوحدة الثالثة: البرمجة مع بايثون", "البرمجة مع بايثون", 183]],
       2: [["g8s2u1", "الوحدة الأولى: جمع المعلومات", "جمع المعلومات", 226], ["g8s2u2", "الوحدة الثانية: تحليل البيانات", "تحليل البيانات", 268], ["g8s2u3", "الوحدة الثالثة: التواصل عبر الإنترنت", "التواصل عبر الإنترنت", 296], ["g8s2u4", "الوحدة الرابعة: المخططات البيانية", "المخططات البيانية", 332], ["g8s2u5", "الوحدة الخامسة: برمجة الروبوت", "برمجة الروبوت", 391]] },
  9: { 1: [["g9s1u1", "الوحدة الأولى: الأمن السيبراني", "الأمن السيبراني", 41], ["g9s1u2", "الوحدة الثانية: قواعد البيانات", "قواعد البيانات", 95], ["g9s1u3", "الوحدة الثالثة: التجارة الإلكترونية", "التجارة الإلكترونية", 127], ["g9s1u4", "الوحدة الرابعة: البرمجة مع بايثون", "البرمجة مع بايثون", 215]],
       2: [["g9s2u1", "الوحدة الأولى: المتاجر الإلكترونية", "المتاجر الإلكترونية", 276], ["g9s2u2", "الوحدة الثانية: صيانة أجهزة الحاسب والتخزين السحابي", "صيانة أجهزة الحاسب والتخزين السحابي", 309], ["g9s2u3", "الوحدة الثالثة: مهارات متقدمة في برامج الأوفيس", "مهارات متقدمة في برامج الأوفيس", 368], ["g9s2u4", "الوحدة الرابعة: مستشعرات الروبوت", "مستشعرات الروبوت", 423]] }
};
const GN = { 4: 'الرابع', 5: 'الخامس', 6: 'السادس', 7: 'الأول المتوسط', 8: 'الثاني المتوسط', 9: 'الثالث المتوسط' };
const BOOK = { '4-1': '../grade4/', '5-1': '../grade5/', '6-1': '../grade6/', '7-1': '../grade7/', '8-1': '../grade8/', '9-1': '../grade9/', '7-2': 'https://falkalil.github.io/Falkalil-digital-s2/grade7-s2/', '8-2': 'https://falkalil.github.io/Falkalil-digital-s2/grade8-s2/', '9-2': 'https://falkalil.github.io/Falkalil-digital-s2/grade9-s2/', '4-2': 'https://falkalil.github.io/Falkalil-digital-s2/grade4-s2/', '5-2': 'https://falkalil.github.io/Falkalil-digital-s2/grade5-s2/', '6-2': 'https://falkalil.github.io/Falkalil-digital-s2/grade6-s2/' };

/* ── التطبيقات والنوافذ ── */
const APPS = {}, PROJECTS = {}, wins = {}; let zTop = 20;
function registerApp(k, a) { APPS[k] = a; if (a.css) css(a.css); }
function registerProject(id, p) { p.id = id; PROJECTS[id] = p; }
function appIcon(a) { const A = APPS[a]; return `<div class="ic" style="background:${A.c};color:#fff;font-weight:800;font-family:Segoe UI,Arial">${A.ic}</div>`; }
function buildDesktop(list) {
  const I = $('#icons'); I.innerHTML = '';
  list.filter(a => APPS[a]).forEach(a => { const b = el('button', { class: 'dicon', 'data-app': a }, appIcon(a) + `<span>${APPS[a].n}</span>`); b.ondblclick = () => launch(a); b.onclick = () => { $$('.dicon').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); if (matchMedia('(pointer:coarse)').matches) launch(a); }; I.appendChild(b); });
  const S = $('#sgrid'); S.innerHTML = '';
  list.filter(a => APPS[a]).forEach(a => { const b = el('button', { class: 'sapp', 'data-sapp': a }, `<div class="ic" style="background:${APPS[a].c}">${APPS[a].ic}</div>${APPS[a].ar}`); b.onclick = () => { launch(a); $('#startMenu').classList.remove('on'); }; S.appendChild(b); });
}
function launch(a, arg) {
  const A = APPS[a]; if (!A) return; if (!A.w) return A.open(null, arg);
  if (wins[a]) { const w = wins[a]; w.el.classList.remove('min'); focusWin(a); if (arg && w.onArg) w.onArg(arg); return w; }
  const n = Object.keys(wins).length;
  const w = el('div', { class: 'win' }); w.style.cssText = `width:${A.w}px;height:${A.h}px;left:${Math.max(4, Math.min(312 + n * 24, 1312 - 112 - A.w))}px;top:${Math.max(0, Math.min(8 + n * 22, 736 - A.h))}px`;
  w.innerHTML = `<div class="wtitle"><span class="wi">${A.ic.length < 3 ? `<b style="color:${A.c}">${A.ic}</b>` : A.ic}</span><span class="wt">${A.ar}</span><div class="wctl"><button class="x" title="إغلاق">✕</button><button class="mx" title="تكبير">☐</button><button class="mn" title="تصغير">—</button></div></div><div class="wbody"></div>`;
  $('#wins').appendChild(w);
  const W = wins[a] = { el: w, body: $('.wbody', w), title: $('.wt', w), app: a };
  $('.x', w).onclick = () => closeWin(a); $('.mn', w).onclick = () => { w.classList.add('min'); renderTasks(); }; $('.mx', w).onclick = () => { w.classList.toggle('max'); W.onResize && W.onResize(); };
  $('.wtitle', w).ondblclick = () => { w.classList.toggle('max'); W.onResize && W.onResize(); };
  w.addEventListener('mousedown', () => focusWin(a), true); w.addEventListener('touchstart', () => focusWin(a), { capture: true, passive: true });
  drag(w, $('.wtitle', w));
  try { A.open(W, arg); } catch (e) { console.error(e); W.body.innerHTML = '<div style="padding:20px">تعذّر فتح البرنامج</div>'; }
  focusWin(a); renderTasks(); beep(520, .05);
  LAB.event('open:' + a);
  return W;
}
function closeWin(a) { const W = wins[a]; if (!W) return; if (W.onClose && W.onClose() === false) return; W.el.remove(); delete wins[a]; renderTasks(); LAB.check(); }
function focusWin(a) { Object.values(wins).forEach(w => { if (w.app === a) w.el.style.zIndex = ++zTop; }); LAB.front = a; renderTasks(); }
function renderTasks() { const T = $('#tasks'); T.innerHTML = ''; Object.values(wins).forEach(w => { const b = el('button', { class: 'tbtn' + (LAB.front === w.app && !w.el.classList.contains('min') ? ' act' : '') }, `<span style="font-weight:800;color:${APPS[w.app].c};font-family:Arial">${APPS[w.app].ic}</span><span>${APPS[w.app].n}</span>`); b.onclick = () => { if (w.el.classList.contains('min')) { w.el.classList.remove('min'); focusWin(w.app); } else if (LAB.front === w.app) { w.el.classList.add('min'); renderTasks(); } else focusWin(w.app); }; T.appendChild(b); }); }
function drag(w, h) {
  const start = (cx, cy) => { if (w.classList.contains('max')) return null; const s = scaleNow(), x0 = w.offsetLeft, y0 = w.offsetTop; return (mx, my) => { w.style.left = Math.min(1250, Math.max(-w.offsetWidth + 80, x0 + (mx - cx) / s)) + 'px'; w.style.top = Math.min(700, Math.max(0, y0 + (my - cy) / s)) + 'px'; }; };
  h.addEventListener('mousedown', e => { if (e.target.closest('button')) return; const mv = start(e.clientX, e.clientY); if (!mv) return; const m = ev => mv(ev.clientX, ev.clientY), u = () => { removeEventListener('mousemove', m); removeEventListener('mouseup', u); }; addEventListener('mousemove', m); addEventListener('mouseup', u); });
  h.addEventListener('touchstart', e => { if (e.target.closest('button')) return; const t = e.touches[0], mv = start(t.clientX, t.clientY); if (!mv) return; const m = ev => { mv(ev.touches[0].clientX, ev.touches[0].clientY); ev.preventDefault(); }, u = () => { h.removeEventListener('touchmove', m); h.removeEventListener('touchend', u); }; h.addEventListener('touchmove', m, { passive: false }); h.addEventListener('touchend', u); }, { passive: true });
}

/* ── نظام ملفات بسيط لكل مشروع ── */
const fs = {
  key() { return 'fs.' + (LAB.P ? LAB.P.id : 'x'); },
  list(folder) { const L = store.get(this.key(), null) || (LAB.P && LAB.P.files ? JSON.parse(JSON.stringify(LAB.P.files)) : []); return folder === undefined ? L : L.filter(f => (f.folder || '') === folder); },
  all() { return this.list(); },
  put(L) { store.set(this.key(), L); if (wins.explorer && wins.explorer.refresh) wins.explorer.refresh(); LAB.check(); },
  save(f) { const L = this.list(); const i = L.findIndex(x => x.name === f.name && (x.ext || '') === (f.ext || '') && (x.folder || '') === (f.folder || '')); f.t = Date.now(); if (i >= 0) L[i] = Object.assign(L[i], f); else L.push(f); this.put(L); LAB.event('save'); return f; },
  get(name, ext) { return this.list().find(x => x.name === name && (ext === undefined || x.ext === ext)); },
};

/* ── تطبيقات عامة: المفكرة، المستكشف، الصور، الكتاب ── */
registerApp('notes', { n: 'المفكرة', ar: 'المفكرة', ic: '📝', c: '#f4b400', w: 520, h: 420, open(W) {
  W.body.innerHTML = `<div class="nbar"><span>ملف</span><span>تحرير</span><span>عرض</span></div><textarea class="notes" placeholder="اكتب ملاحظاتك هنا..."></textarea>`;
  const t = $('textarea', W.body); t.value = LAB.st('notes', ''); W.title.textContent = 'ملاحظات المشروع - المفكرة';
  t.oninput = () => { LAB.st('notes', t.value, 1); LAB.check(); }; setTimeout(() => t.focus(), 50);
} });
const FICON = { docx: ['🗎', '#2b579a'], pptx: ['🗎', '#c43e1c'], xlsx: ['🗎', '#217346'], sb3: ['🐱', '#ff8c1a'], png: ['🖼️', '#0078d4'], jpg: ['🖼️', '#0078d4'], mp3: ['🎵', '#8a3ab8'], wav: ['🎵', '#8a3ab8'], mp4: ['🎬', '#c0392b'], txt: ['📄', '#666'], html: ['🌐', '#e44d26'], stl: ['🧊', '#0da9a6'], accdb: ['🗄️', '#a4373a'], folder: ['📁', '#f2b84b'] };
registerApp('explorer', { n: 'الملفات', ar: 'مستكشف الملفات', ic: '📁', c: '#f2b84b', w: 760, h: 480, open(W) {
  let cur = '';
  W.body.innerHTML = `<div class="exbar"><button data-x="up" title="لأعلى">⬆</button><button data-x="newf">📁+ مجلد جديد</button><button data-x="ren">✏️ إعادة تسمية</button><button data-x="del">🗑️ حذف</button><button data-x="move">➡️ نقل إلى…</button><span class="expath"></span></div><div class="exp"><div class="exside"></div><div class="exmain"></div></div>`;
  let sel = null;
  const folders = () => fs.list().filter(f => f.ext === 'folder');
  W.refresh = () => {
    const S = $('.exside', W.body); S.innerHTML = `<div data-f="" class="${cur === '' ? 'on' : ''}">📄 المستندات</div>` + folders().filter(f => !f.folder).map(f => `<div data-f="${f.name}" class="${cur === f.name ? 'on' : ''}">📁 ${f.name}</div>`).join('');
    $$('[data-f]', S).forEach(d => d.onclick = () => { cur = d.dataset.f; sel = null; W.refresh(); });
    $('.expath', W.body).textContent = 'هذا الكمبيوتر ‹ المستندات' + (cur ? ' ‹ ' + cur : '');
    const M = $('.exmain', W.body), L = fs.list(cur);
    M.innerHTML = L.length ? '' : '<div class="empty">المجلد فارغ.</div>';
    L.sort((a, b) => (b.ext === 'folder') - (a.ext === 'folder')).forEach(f => { const [i, c] = FICON[f.ext] || ['📄', '#666']; const d = el('div', { class: 'fitem' + (sel === f ? ' sel' : ''), title: f.name }, `<span class="fi" style="color:${c}">${i}</span>${f.name}${f.ext && f.ext !== 'folder' ? '.' + f.ext : ''}`); d.onclick = () => { sel = f; $$('.fitem', M).forEach(x => x.classList.remove('sel')); d.classList.add('sel'); }; d.ondblclick = () => { if (f.ext === 'folder') { cur = f.name; sel = null; W.refresh(); } else if (f.app && APPS[f.app]) launch(f.app, f); }; M.appendChild(d); });
  };
  $$('[data-x]', W.body).forEach(b => b.onclick = () => {
    const x = b.dataset.x, L = fs.list();
    if (x === 'up') { cur = ''; sel = null; return W.refresh(); }
    if (x === 'newf') { prompt2('اسم المجلد الجديد', 'مجلد جديد', nm => { if (!nm) return; if (L.some(f => f.ext === 'folder' && f.name === nm && (f.folder || '') === cur)) return toast('يوجد مجلد بهذا الاسم'); L.push({ name: nm, ext: 'folder', folder: cur }); fs.put(L); LAB.event('newfolder'); W.refresh(); }); return; }
    if (!sel) return toast('حدّد ملفًا أو مجلدًا أولًا');
    const i = L.findIndex(f => f.name === sel.name && f.ext === sel.ext && (f.folder || '') === (sel.folder || ''));
    if (x === 'ren') prompt2('الاسم الجديد', sel.name, nm => { if (!nm) return; if (sel.ext === 'folder') L.forEach(f => { if (f.folder === sel.name) f.folder = nm; }); L[i].name = nm; fs.put(L); LAB.event('rename'); sel = null; W.refresh(); });
    if (x === 'del') { if (sel.ext === 'folder' && L.some(f => f.folder === sel.name)) return toast('المجلد غير فارغ'); L.splice(i, 1); fs.put(L); LAB.event('delete'); sel = null; W.refresh(); }
    if (x === 'move') { if (sel.ext === 'folder') return toast('انقل الملفات فقط'); const opts = [''].concat(folders().filter(f => !f.folder).map(f => f.name)); modal(`<h2>نقل «${sel.name}» إلى</h2>${opts.map(o => `<button class="sbtn" style="display:block;width:100%;margin:6px 0;text-align:right" data-to="${o}">${o ? '📁 ' + o : '📄 المستندات'}</button>`).join('')}`); $$('[data-to]', $('#mbox')).forEach(bt => bt.onclick = () => { L[i].folder = bt.dataset.to; fs.put(L); modal(); LAB.event('move'); sel = null; W.refresh(); }); }
  });
  W.refresh(); W.onArg = () => W.refresh();
} });
registerApp('photos', { n: 'الصور', ar: 'الصور', ic: '🖼️', c: '#0078d4', w: 720, h: 520, open(W) {
  const L = (LAB.P && LAB.P.pics) || PICS;
  W.body.innerHTML = '<div class="gal">' + L.map(p => `<figure><img src="${p[1]}" alt="${p[0]}"><figcaption>${p[0]}</figcaption></figure>`).join('') + '</div>';
} });
registerApp('book', { n: 'الكتاب', ar: 'الكتاب التفاعلي', ic: '📖', c: '#07a869', open() { const P = LAB.P, u = BOOK[P.g + '-' + P.s]; if (u) window.open(u, '_blank'); } });

/* ── حوارات ── */
function modal(h) { const m = $('#modal'); if (!h) { m.classList.remove('on'); return; } $('#mbox').innerHTML = h; m.classList.add('on'); }
function prompt2(label, val, cb) { modal(`<h2>${label}</h2><input id="p2" class="p2" value="${val || ''}"><div style="display:flex;gap:8px;margin-top:12px"><button class="pbtn" id="p2ok">موافق</button><button class="sbtn" id="p2no">إلغاء</button></div>`); const i = $('#p2'); setTimeout(() => { i.focus(); i.select(); }, 30); const ok = () => { const v = i.value.trim().replace(/[\\/:*?"<>|]/g, ''); modal(); cb(v); }; $('#p2ok').onclick = ok; i.onkeydown = e => { if (e.key === 'Enter') ok(); }; $('#p2no').onclick = () => modal(); }

/* ── محرّك المشروع ── */
const LAB = window.LAB = {
  $, $$, el, AR, store, beep, yay, toast, css, modal, prompt2, loadScript, wordsOf, svg, PICS, APPS, PROJECTS, CATALOG, wins, fs,
  registerApp, registerProject, launch, closeWin, focusWin, scaleNow,
  P: null, seen: {}, front: null, done: {},
  st(k, v, set) { const key = 'p.' + (this.P ? this.P.id : 'x') + '.' + k; if (set) { store.set(key, v); return v; } return store.get(key, v); },
  home() { $('#launcher').classList.remove('off'); renderLauncher(); },
  start(id) {
    const P = this.P = PROJECTS[id]; if (!P) return;
    LG = P.g; LS = P.s; this.seen = this.st('seen', {});
    Object.keys(wins).forEach(a => { wins[a].el.remove(); delete wins[a]; }); renderTasks();
    buildDesktop(P.apps.concat(P.apps.includes('book') ? [] : ['book']));
    $('#launcher').classList.add('off');
    $('#pUnit').textContent = `الصف ${GN[P.g]} · ${P.unit}`; $('#pTitle').textContent = P.title; $('#pIntro').innerHTML = P.intro;
    const S = $('#steps'); S.innerHTML = '';
    P.steps.forEach((st, i) => { const d = el('div', { class: 'step' }); d.innerHTML = `<div class="sh"><span class="sn">${AR(i + 1)}</span><div class="st">${st.t}${st.optional ? ' <small style="color:#b8860b">(إضافي ⭐)</small>' : ''}<ul class="checks">${st.checks.map(c => `<li class="${c[2] ? 'opt' : ''}">${c[0]}<span class="cx"></span></li>`).join('')}</ul><div class="sact"><button data-h>💡 تلميح</button>${st.target || st.show ? '<button data-s>👆 أرني</button>' : ''}</div><div class="hint">${st.hint || ''}</div></div></div>`; $('[data-h]', d).onclick = () => $('.hint', d).classList.toggle('on'); const sb = $('[data-s]', d); if (sb) sb.onclick = () => showMe(st); S.appendChild(d); });
    $('#panel').classList.remove('hide'); $('#panelTog').textContent = '◀';
    this.done = {}; this._ready = false; if (P.onStart) P.onStart(); this.check(); toast('👋 ابدأ بالخطوة الأولى في لوحة المهام');
    try { history.replaceState(null, '', '#p=' + id); } catch (e) {}
  },
  reset() { if (!this.P || !confirm('سيُحذف كل ما عملته في هذا المشروع. هل أنت متأكد؟')) return; const pre = 'dglab.p.' + this.P.id + '.'; Object.keys(localStorage).filter(k => k.startsWith(pre) || k === 'dglab.fs.' + this.P.id).forEach(k => localStorage.removeItem(k)); this.start(this.P.id); },
  event(k) { if (!this.P) return; if (!this.seen[k]) { this.seen[k] = 1; this.st('seen', this.seen, 1); } this.check(); },
  check() { if (!this.P) return; clearTimeout(this._t); this._t = setTimeout(() => this._check(), 150); },
  _check() {
    const P = this.P; let I = {}; try { I = P.info ? P.info() || {} : {}; } catch (e) { console.error(e); }
    I.seen = this.seen; let req = 0, ok = 0, cur = -1;
    $$('#steps .step').forEach((d, i) => {
      const st = P.steps[i]; let all = true, nreq = 0, allOpt = true;
      $$('.checks li', d).forEach((li, j) => { const c = st.checks[j]; let v = false; try { v = !!c[1](I); } catch (e) {} li.classList.toggle('ok', v); let x = ''; if (c[3]) try { x = c[3](I) || ''; } catch (e) {} $('.cx', li).textContent = x; if (!c[2]) { req++; nreq++; if (v) ok++; else all = false; } else if (!v) allOpt = false; });
      if (!nreq) all = allOpt;
      const was = this.done[i]; this.done[i] = all; d.classList.toggle('done', all); if (all && !was && this._ready) { yay(); toast('🎉 أحسنت! أنجزت الخطوة ' + AR(i + 1)); }
      if (!all && cur < 0) cur = i;
    });
    $$('#steps .step').forEach((d, i) => d.classList.toggle('cur', i === cur));
    $('#pBar').style.width = (req ? ok / req * 100 : 0) + '%'; this.pct = req ? ok / req : 0; this._ready = true; this.info = I;
  },
};
function showMe(st) {
  const W = st.app ? wins[st.app] : null;
  if (st.app && !W) { toast('افتح برنامج «' + (APPS[st.app] ? APPS[st.app].n : '') + '» أولًا من سطح المكتب'); const ic = $(`[data-app="${st.app}"]`); if (ic) pulse(ic); return; }
  if (W && st.tab && W.showTab) W.showTab(st.tab);
  let t = st.target ? (W ? $(st.target, W.body) : $(st.target)) : null; if (!t && st.show) t = $(st.show);
  if (!t) return; if (W) { W.el.classList.remove('min'); focusWin(st.app); }
  pulse(t);
}
function pulse(t) { t.classList.remove('pulse'); void t.offsetWidth; t.classList.add('pulse'); setTimeout(() => t.classList.remove('pulse'), 4200); }
LAB.pulse = pulse;

/* ── شاشة الاختيار ── */
let LG = 4, LS = 1;
function renderLauncher() {
  $('#lgrades').innerHTML = '<span class="lstage">الابتدائي</span>' + [4, 5, 6].map(g => `<button class="${g === LG ? 'on' : ''}" data-g="${g}">الصف ${GN[g]}</button>`).join('') + '<span class="lstage">المتوسط</span>' + [7, 8, 9].map(g => `<button class="${g === LG ? 'on' : ''}" data-g="${g}">${GN[g].replace(' المتوسط', '')} متوسط</button>`).join('');
  $('#lsem').innerHTML = [1, 2].map(s => `<button class="${s === LS ? 'on' : ''}" data-s="${s}">الفصل الدراسي ${s === 1 ? 'الأول' : 'الثاني'}</button>`).join('');
  $$('[data-g]', $('#lgrades')).forEach(b => b.onclick = () => { LG = +b.dataset.g; renderLauncher(); });
  $$('[data-s]', $('#lsem')).forEach(b => b.onclick = () => { LS = +b.dataset.s; renderLauncher(); });
  $('#lcards').innerHTML = CATALOG[LG][LS].map(([id, unit, name, page]) => { const P = PROJECTS[id]; const done = store.get('done.' + id, 0); return `<div class="pc ${P ? '' : 'soon'}"><span class="bdg">${P ? (done ? '✔ منجز' : 'متاح') : 'قريبًا'}</span><div class="pu">${unit}</div><h3>${P ? P.title.replace(/^مشروع الوحدة:\s*/, '') : name}</h3><div class="pu">📖 مشروع الوحدة · ص ${AR(page)}</div><div class="tools">${P ? P.apps.filter(a => APPS[a] && a !== 'book').map(a => `<span>${APPS[a].ar}</span>`).join('') : ''}</div><button ${P ? `data-start="${id}"` : 'disabled'}>${P ? '▶ ابدأ المشروع' : 'قيد الإعداد'}</button></div>`; }).join('');
  $$('[data-start]').forEach(b => b.onclick = () => LAB.start(b.dataset.start));
}

/* ── التسليم ── */
function finish() {
  LAB._check(); const P = LAB.P, I = LAB.info || {};
  const req = P.steps.every((st, i) => LAB.done[i] || st.optional);
  if (!req) { const miss = P.steps.findIndex((st, i) => !LAB.done[i] && !st.optional); modal(`<h2>لم يكتمل المشروع بعد</h2><p>بقي عليك إنجاز <b>الخطوة ${AR(miss + 1)}</b>. اتبع العلامات في لوحة المهام، واضغط «💡 تلميح» إن احتجت مساعدة.</p><div style="text-align:left"><button class="pbtn" onclick="LAB.modal()">حسنًا</button></div>`); beep(300, .2, 'triangle'); return; }
  const opt = P.steps.filter(st => st.optional), optDone = P.steps.filter((st, i) => st.optional && LAB.done[i]).length;
  const stars = 2 + (opt.length ? (optDone === opt.length ? 1 : 0) : 1);
  store.set('done.' + P.id, 1); yay();
  const nm = store.get('uname', '');
  const files = fs.list().filter(f => f.ext !== 'folder' && f.t);
  modal(`<div class="cert"><div class="stars">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><h2>أحسنت! أنجزت المشروع</h2><p style="margin:4px 0">${P.title} — الصف ${GN[P.g]} · ${P.unit}</p>
    <div class="fld" style="margin:10px auto"><label>اسم الطالب</label><input id="stuName" value="${nm}" placeholder="اكتب اسمك"></div>
    <ul>${P.steps.map((st, i) => `<li>${LAB.done[i] ? '✅' : '➖'} ${st.t.replace(/<[^>]+>/g, '').split(':')[0]}</li>`).join('')}</ul>
    <p style="font-size:13px;color:#555">الملفات المحفوظة: <b>${files.map(f => f.name + (f.ext ? '.' + f.ext : '')).join('، ') || '—'}</b> · التاريخ: ${new Date().toLocaleDateString('ar-SA-u-ca-gregory')}</p>
    <p style="font-size:14px">📣 أبلغ معلمك: اعرض عليه هذه الشهادة وعملك في المعمل.</p></div>
    <div style="display:flex;gap:8px;justify-content:center;margin-top:12px"><button class="pbtn" onclick="window.print()">🖨️ طباعة</button><button class="sbtn" onclick="LAB.modal()">متابعة</button><button class="sbtn" onclick="LAB.modal();LAB.home()">مشروع آخر</button></div>`);
  $('#stuName').oninput = e => store.set('uname', e.target.value);
}

/* ── التهيئة ── */
function boot() {
  addEventListener('resize', fit); fit(); tick(); setInterval(tick, 20000);
  $('#startBtn').onclick = e => { e.stopPropagation(); $('#startMenu').classList.toggle('on'); $('#startBtn').classList.toggle('on'); };
  $('#desk').addEventListener('mousedown', e => { if (!e.target.closest('#startMenu,#startBtn')) { $('#startMenu').classList.remove('on'); $('#startBtn').classList.remove('on'); } });
  $('#modal').onclick = e => { if (e.target.id === 'modal') modal(); };
  $('#panelTog').onclick = () => { const p = $('#panel'); p.classList.toggle('hide'); $('#panelTog').textContent = p.classList.contains('hide') ? '▶' : '◀'; };
  $('#btnBook').onclick = () => { const P = LAB.P; modal(`<h2>📖 صفحة المشروع في الكتاب (ص ${AR(P.page)})</h2>${(P.pages || [P.page]).map(p => `<img src="book/g${P.g}-${p}.webp" style="width:100%;border-radius:8px;margin-bottom:8px" alt="صفحة ${p}">`).join('')}<div style="text-align:left;margin-top:10px"><button class="sbtn" onclick="LAB.modal()">إغلاق</button></div>`); };
  $('#btnFinish').onclick = finish;
  $('#btnReset').onclick = () => LAB.reset();
  renderLauncher();
  const q = location.hash.match(/p=(\w+)/); if (q && PROJECTS[q[1]]) LAB.start(q[1]);
}
LAB.boot = boot; LAB.renderLauncher = renderLauncher;
})();
