/* تطبيق: محرر التصميم (يشبه «كانفا») — LAB.design: واجهة التصحيح
   قوالب مخطط معلومات بياني، نصوص، أشكال، خطوط، أيقونات، أرقام، صور، سحب وتحجيم وتدوير، ألوان وخطوط، طبقات، محاذاة، نسخ، تراجع،
   صفحات متعددة، تنزيل PNG وPDF حقيقيّين من Canvas، طباعة، حفظ (design)    تصميم: أ. فهد الشيخي */
(function () {
const { $, $$, el, AR } = LAB;
const PW = 600, PH = 1000;
const FONTS = [['Tajawal', 'تجوال'], ['AmiriQuran', 'أميري'], ['Arial', 'Arial'], ['Tahoma', 'Tahoma']];
const PALS = [['الأزرق الهادئ', ['#15445a', '#0da9a6', '#f4b400', '#e8f4f8', '#ffffff']], ['الأخضر الطبيعي', ['#1b5e20', '#43a047', '#ff8f00', '#eef7ee', '#ffffff']], ['البرتقالي الدافئ', ['#4e342e', '#ef6c00', '#fbc02d', '#fff4e5', '#ffffff']], ['البنفسجي الأنيق', ['#311b92', '#7e57c2', '#ec407a', '#f1ecfb', '#ffffff']], ['الرمادي الحديث', ['#263238', '#546e7a', '#e53935', '#eceff1', '#ffffff']]];
const BGC = ['#ffffff', '#e8f4f8', '#fff4e5', '#eef7ee', '#f1ecfb', '#fde7ef', '#263238', '#15445a'];
const SWC = ['#15445a', '#0da9a6', '#f4b400', '#e53935', '#7e57c2', '#43a047', '#ffffff', '#222222'];
const ICONS = {
  game: ['ألعاب', '<path d="M7 7h10a5 5 0 0 1 5 5v3a3 3 0 0 1-5.3 2L15 15H9l-1.7 2A3 3 0 0 1 2 15v-3a5 5 0 0 1 5-5z"/><path d="M6 10v4M4 12h4" stroke="#fff" stroke-width="1.6" fill="none"/><circle cx="16" cy="11" r="1.1" fill="#fff"/><circle cx="18.5" cy="13" r="1.1" fill="#fff"/>'],
  car: ['سيارة', '<path d="M3 14l2-6h14l2 6v5h-3v-2H6v2H3z"/><path d="M6.5 9.5h11l1.2 3.5H5.3z" fill="#fff"/><circle cx="7" cy="15" r="1.3" fill="#fff"/><circle cx="17" cy="15" r="1.3" fill="#fff"/>'],
  light: ['إشارة مرور', '<rect x="8" y="2" width="8" height="20" rx="3"/><circle cx="12" cy="7" r="2" fill="#e53935"/><circle cx="12" cy="12" r="2" fill="#fbc02d"/><circle cx="12" cy="17" r="2" fill="#43a047"/>'],
  warn: ['تحذير', '<path d="M12 2l11 19H1z"/><path d="M12 9v6" stroke="#fff" stroke-width="2" fill="none"/><circle cx="12" cy="18" r="1.2" fill="#fff"/>'],
  shield: ['حماية', '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M8 12l3 3 5-6" stroke="#fff" stroke-width="2" fill="none"/>'],
  heritage: ['تراث', '<path d="M2 21V10l3-2 3 2V6l4-3 4 3v4l3-2 3 2v11z"/><path d="M10 21v-5a2 2 0 0 1 4 0v5z" fill="#fff"/>'],
  palm: ['نخلة', '<path d="M11 22l1-11h1l1 11z"/><path d="M12 11C8 11 4 8 3 5c4 0 7 1 9 6zM12 11c4 0 8-3 9-6-4 0-7 1-9 6zM12 11C10 7 10 4 12 2c2 2 2 5 0 9z"/>'],
  book: ['كتاب', '<path d="M3 5c3-1.5 6-1.5 9 1v14c-3-2.5-6-2.5-9-1zM21 5c-3-1.5-6-1.5-9 1v14c3-2.5 6-2.5 9-1z"/>'],
  bulb: ['فكرة', '<path d="M12 2a6 6 0 0 0-3.5 11c.7.6 1 1.3 1 2h5c0-.7.3-1.4 1-2A6 6 0 0 0 12 2z"/><rect x="9.5" y="17" width="5" height="2" rx="1"/><rect x="10.5" y="20" width="3" height="2" rx="1"/>'],
  star: ['نجمة', '<path d="M12 2l3 7 7 .6-5.3 4.7 1.7 7.2L12 17.8 5.6 21.5l1.7-7.2L2 9.6 9 9z"/>'],
  heart: ['قلب', '<path d="M12 21C4 15 2 11 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 3-2 7-10 13z"/>'],
  check: ['صح', '<circle cx="12" cy="12" r="10"/><path d="M7 12.5l3.5 3.5L17 9" stroke="#fff" stroke-width="2.4" fill="none"/>'],
  globe: ['عالم', '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2c3 3 3 17 0 20M12 2c-3 3-3 17 0 20" stroke="#fff" stroke-width="1.3" fill="none"/>'],
  clock: ['وقت', '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2" stroke="#fff" stroke-width="2" fill="none"/>'],
  people: ['أشخاص', '<circle cx="8" cy="7" r="3.2"/><circle cx="17" cy="8" r="2.6"/><path d="M2 20c0-5 3-7 6-7s6 2 6 7zM15 14c4-.5 7 1.5 7 6h-6c0-2-.4-4-1-6z"/>'],
  sun: ['شمس', '<circle cx="12" cy="12" r="5"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2" stroke="currentColor" stroke-width="2"/>'],
  screen: ['شاشة', '<rect x="2" y="4" width="20" height="13" rx="2"/><rect x="9" y="19" width="6" height="2"/><rect x="6" y="20" width="12" height="1.5" rx=".7"/>'],
  chart: ['مخطط', '<rect x="3" y="12" width="4" height="9"/><rect x="10" y="6" width="4" height="15"/><rect x="17" y="2" width="4" height="19"/>'],
  pin: ['موقع', '<path d="M12 22c-6-6-8-9-8-12a8 8 0 0 1 16 0c0 3-2 6-8 12z"/><circle cx="12" cy="10" r="3" fill="#fff"/>'],
};
const iconSVG = (n, c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${c}" color="${c}">${(ICONS[n] || ICONS.star)[1]}</svg>`;
const f2 = n => +n.toFixed(2);
const SP = {
  rect: (w, h) => `M0 0H${w}V${h}H0Z`,
  round: (w, h) => { const r = f2(Math.min(w, h) * .16); return `M${r} 0H${f2(w - r)}Q${w} 0 ${w} ${r}V${f2(h - r)}Q${w} ${h} ${f2(w - r)} ${h}H${r}Q0 ${h} 0 ${f2(h - r)}V${r}Q0 0 ${r} 0Z`; },
  circle: (w, h) => `M${f2(w / 2)} 0A${f2(w / 2)} ${f2(h / 2)} 0 1 1 ${f2(w / 2)} ${h}A${f2(w / 2)} ${f2(h / 2)} 0 1 1 ${f2(w / 2)} 0Z`,
  tri: (w, h) => `M${f2(w / 2)} 0L${w} ${h}L0 ${h}Z`,
  star: (w, h) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .4 : 1; d += (i ? 'L' : 'M') + f2(w / 2 + Math.cos(a) * r * w / 2) + ' ' + f2(h / 2 + Math.sin(a) * r * h / 2); } return d + 'Z'; },
  arrow: (w, h) => `M0 ${f2(h * .3)}H${f2(w * .6)}V0L${w} ${f2(h / 2)}L${f2(w * .6)} ${h}V${f2(h * .7)}H0Z`,
  banner: (w, h) => `M0 0H${w}L${f2(w - h * .3)} ${f2(h / 2)}L${w} ${h}H0L${f2(h * .3)} ${f2(h / 2)}Z`,
  hexa: (w, h) => `M${f2(w * .25)} 0H${f2(w * .75)}L${w} ${f2(h / 2)}L${f2(w * .75)} ${h}H${f2(w * .25)}L0 ${f2(h / 2)}Z`,
  line: (w, h) => `M0 ${f2(h / 2)}H${w}`,
};
const SHAPES = [['rect', 'مستطيل'], ['round', 'مستطيل مدوّر'], ['circle', 'دائرة'], ['tri', 'مثلث'], ['star', 'نجمة'], ['arrow', 'سهم'], ['banner', 'شريط'], ['hexa', 'سداسي']];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let S = null, W = null, uid = 1, sel = null, tab = 'tpl', zoom = 1, undo = [], redo = [], draftT = 0, fitS = .5;
const nid = () => 'e' + (uid++);
const clone = o => JSON.parse(JSON.stringify(o));
const PICS = () => (LAB.P && LAB.P.pics) || LAB.PICS;

/* ═════════ عناصر مساعدة للقوالب ═════════ */
const T = (text, x, y, w, size, o) => Object.assign({ id: nid(), type: 'text', x, y, w, h: size * 1.6, rot: 0, text, size, color: '#222222', font: 'Tajawal', bold: 0, align: 'right', k: 'p' }, o || {});
const SH = (kind, x, y, w, h, fr, o) => Object.assign({ id: nid(), type: 'shape', x, y, w, h, rot: 0, kind, fill: '#0da9a6', fr, sw: 0, stroke: '#222222' }, o || {});
const IC = (name, x, y, s, fr, o) => Object.assign({ id: nid(), type: 'icon', x, y, w: s, h: s, rot: 0, name, color: '#0da9a6', fr }, o || {});
const ST = (num, label, x, y, w, fr, o) => Object.assign({ id: nid(), type: 'stat', x, y, w, h: 100, rot: 0, num, label, size: 52, color: '#0da9a6', fr, font: 'Tajawal' }, o || {});
const PC = (label, val, x, y, w, fr) => ({ id: nid(), type: 'pct', x, y, w, h: 46, rot: 0, label, val, color: '#0da9a6', fr });
function applyPal(els, pal) { els.forEach(e => { if (e.fr != null && e.fr >= 0) { if (e.type === 'shape') e.fill = pal[e.fr]; else e.color = pal[e.fr]; } if (e.tr != null) e.color = pal[e.tr]; }); }
const TEMPLATES = [
  ['sections', 'أقسام ومعلومات', pal => { const E = [SH('rect', 0, 0, 600, 240, 0), SH('circle', 440, -60, 220, 220, 1, { op: .35 }), IC('bulb', 40, 36, 56, 2), T('عنوان مخطط المعلومات', 40, 108, 520, 40, { tr: 4, bold: 1, k: 'h', align: 'right' }), T('اكتب هنا عنوانًا فرعيًّا يوضح الموضوع', 40, 168, 520, 18, { tr: 3 })];
    [['game', 'العنوان الأول'], ['shield', 'العنوان الثاني'], ['globe', 'العنوان الثالث']].forEach(([ic, h], i) => { const y = 270 + i * 200; E.push(SH('round', 40, y, 520, 170, 4, { sw: 2, stroke: pal[1] }), SH('circle', 450, y + 25, 80, 80, 1), IC(ic, 466, y + 41, 48, 4), T(h, 60, y + 22, 370, 24, { tr: 0, bold: 1, k: 'sub' }), T('اكتب هنا فقرة قصيرة تشرح الفكرة بجملتين أو ثلاث جمل واضحة.', 60, y + 62, 370, 16, { tr: 0 })); }); E.push(SH('rect', 0, 940, 600, 60, 0), T('المصدر: اكتب مصادر معلوماتك هنا', 40, 955, 520, 15, { tr: 4, align: 'center' })); return E; }, 3],
  ['stats', 'أرقام وإحصاءات', pal => { const E = [SH('rect', 0, 0, 600, 200, 1), T('عنوان المخطط', 40, 50, 520, 42, { tr: 4, bold: 1, k: 'h', align: 'center' }), T('أبرز الأرقام والحقائق', 40, 122, 520, 18, { tr: 4, align: 'center' })];
    [['٧٥٪', 'وصف الرقم الأول'], ['٣٠٠', 'وصف الرقم الثاني'], ['١٢', 'وصف الرقم الثالث']].forEach(([n, l], i) => E.push(SH('circle', 30 + i * 190, 240, 160, 160, 4), ST(n, l, 30 + i * 190, 275, 160, 0, { size: 46 })));
    E.push(T('نسب مئوية', 40, 440, 520, 26, { tr: 0, bold: 1, k: 'sub' }), PC('البند الأول', 80, 40, 490, 520, 1), PC('البند الثاني', 55, 40, 560, 520, 2), PC('البند الثالث', 35, 40, 630, 520, 0), PC('البند الرابع', 20, 40, 700, 520, 1));
    E.push(SH('banner', 120, 790, 360, 56, 2), T('خلاصة المخطط', 120, 802, 360, 24, { tr: 0, bold: 1, align: 'center', k: 'sub' }), T('اكتب خلاصة موجزة تلخص أهم ما جاء في المخطط.', 60, 870, 480, 16, { tr: 0, align: 'center' }), T('المصدر: …', 40, 955, 520, 14, { tr: 1, align: 'center' })); return E; }, 3],
  ['steps', 'خطوات وإرشادات', pal => { const E = [SH('rect', 0, 0, 600, 190, 0), IC('shield', 480, 40, 80, 2), T('عنوان الإرشادات', 40, 50, 420, 38, { tr: 4, bold: 1, k: 'h' }), T('أهم الإرشادات في أربع خطوات', 40, 112, 420, 17, { tr: 3 }), SH('rect', 100, 250, 4, 620, 1)];
    for (let i = 0; i < 4; i++) { const y = 230 + i * 170; E.push(SH('circle', 70, y + 10, 64, 64, i % 2 ? 2 : 1), T(AR(i + 1), 70, y + 22, 64, 30, { tr: 4, bold: 1, align: 'center', k: 'sub' }), SH('round', 160, y, 390, 130, 4, { sw: 2, stroke: pal[1] }), T('الخطوة ' + AR(i + 1), 178, y + 14, 350, 22, { tr: 0, bold: 1, k: 'sub' }), T('اشرح الخطوة هنا بجملة أو جملتين مختصرتين.', 178, y + 52, 350, 15, { tr: 0 })); }
    E.push(T('المصدر: …', 40, 955, 520, 14, { tr: 1, align: 'center' })); return E; }, 3],
  ['story', 'قصة وتراث', pal => { const E = [SH('rect', 0, 0, 600, 260, 0), SH('tri', 340, 60, 300, 200, 1, { op: .5 }), IC('heritage', 40, 50, 70, 2), T('عنوان الموضوع', 130, 56, 440, 38, { tr: 4, bold: 1, k: 'h' }), T('نبذة تعريفية قصيرة عن الموضوع في سطرين.', 130, 112, 440, 17, { tr: 3 }), SH('rect', 0, 260, 600, 6, 2)];
    [['palm', 'المحور الأول', 300], ['pin', 'المحور الثاني', 500], ['star', 'المحور الثالث', 700]].forEach(([ic, h, y], i) => { const r = i % 2 === 0; E.push(SH('round', 40, y, 520, 170, 3), SH('circle', r ? 450 : 70, y + 40, 80, 80, i === 1 ? 2 : 1), IC(ic, r ? 466 : 86, y + 56, 48, 4), T(h, r ? 60 : 170, y + 24, 370, 24, { tr: 0, bold: 1, k: 'sub', align: r ? 'right' : 'left' }), T('اكتب معلومة قصيرة عن هذا المحور بأسلوبك.', r ? 60 : 170, y + 66, 370, 16, { tr: 0, align: r ? 'right' : 'left' })); });
    E.push(SH('rect', 0, 940, 600, 60, 0), T('المصدر: …', 40, 955, 520, 15, { tr: 4, align: 'center' })); return E; }, 3],
];

/* ═════════ الحالة ═════════ */
function newDoc() { uid = 1; return { name: 'تصميم بلا عنوان', w: PW, h: PH, pal: 0, pages: [{ id: 'g1', bg: '#ffffff', bg2: '', els: [] }], cur: 0, ev: {}, exp: [], saved: '', tplUsed: '' }; }
const pg = () => S.pages[S.cur];
const find = id => pg().els.find(e => e.id === id);
const ev = k => { if (S) { S.ev[k] = (S.ev[k] || 0) + 1; } LAB.event('dg:' + k); };
function touch() { clearTimeout(draftT); draftT = setTimeout(() => LAB.st('ddraft', clone(S), 1), 150); LAB.check(); }
function snap() { undo.push(JSON.stringify({ pages: S.pages, cur: S.cur })); if (undo.length > 60) undo.shift(); redo = []; }
function restore(s) { const o = JSON.parse(s); S.pages = o.pages; S.cur = Math.min(o.cur, o.pages.length - 1); sel = null; full(); touch(); }

/* ═════════ رسم عنصر في DOM ═════════ */
function inner(e) {
  const op = e.op != null ? e.op : 1;
  switch (e.type) {
    case 'text': return `<div class="dg-tx" style="font:${e.bold ? 700 : 400} ${e.size}px/1.45 ${e.font},Tajawal,sans-serif;color:${e.color};text-align:${e.align}">${esc(e.text)}</div>`;
    case 'shape': { const d = SP[e.kind](e.w, e.h); const ln = e.kind === 'line'; return `<svg width="${e.w}" height="${e.h}" viewBox="0 0 ${e.w} ${e.h}" style="overflow:visible;opacity:${op}"><path d="${d}" fill="${ln ? 'none' : e.fill}" ${ln ? `stroke="${e.fill}" stroke-width="${e.h}"${e.dash ? ` stroke-dasharray="${e.h * 2} ${e.h * 1.5}"` : ''}` : (e.sw ? `stroke="${e.stroke}" stroke-width="${e.sw}"` : '')}/></svg>`; }
    case 'icon': return `<div style="width:100%;height:100%">${iconSVG(e.name, e.color).replace('<svg ', '<svg width="100%" height="100%" ')}</div>`;
    case 'stat': return `<div class="dg-st" style="color:${e.color};font-family:${e.font},Tajawal"><div style="font-size:${e.size}px;font-weight:800;line-height:1.2">${esc(e.num)}</div><div style="font-size:16px;line-height:1.3;color:#334">${esc(e.label)}</div></div>`;
    case 'pct': return `<div class="dg-pc"><div class="r"><b>${esc(e.label)}</b><span style="color:${e.color}">${AR(e.val)}٪</span></div><div class="bar"><i style="width:${e.val}%;background:${e.color}"></i></div></div>`;
    case 'image': return `<img src="${e.src}" alt="${esc(e.name || '')}" draggable="false" style="width:100%;height:100%;object-fit:cover;border-radius:${e.r || 8}px">`;
  } return '';
}
const bgCss = p => p.bg2 ? `linear-gradient(180deg,${p.bg},${p.bg2})` : p.bg;
function place(d, e) { d.style.cssText = `left:${e.x}px;top:${e.y}px;width:${e.w}px;${e.type === 'text' ? '' : `height:${e.h}px;`}transform:rotate(${e.rot || 0}deg)`; }
function drawStage() {
  const st = $('#dgst', W.body), p = pg();
  st.style.background = bgCss(p); st.innerHTML = '';
  p.els.forEach(e => { const d = el('div', { class: 'dg-el', 'data-id': e.id }); place(d, e); d.innerHTML = inner(e); st.appendChild(d); if (e.type === 'text' || e.type === 'stat') { e.h = Math.max(20, Math.ceil(d.offsetHeight)); } });
  st.appendChild(el('div', { class: 'dg-sel', id: 'dgsel' }, ['nw', 'ne', 'sw', 'se'].map(h => `<i class="dg-h" data-h="${h}"></i>`).join('') + '<i class="dg-rot" data-h="rot"></i>'));
  drawSel();
}
function drawSel() {
  const s = $('#dgsel', W.body), e = sel && find(sel); if (!s) return; if (!e) { s.style.display = 'none'; return; }
  const d = $(`.dg-el[data-id="${e.id}"]`, W.body); if (d && (e.type === 'text' || e.type === 'stat')) e.h = Math.max(20, Math.ceil(d.offsetHeight));
  s.style.cssText = `display:block;left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;transform:rotate(${e.rot || 0}deg)`;
  $$('.dg-el', W.body).forEach(x => x.classList.toggle('on', x.dataset.id === sel));
}
function updEl(e) { const d = $(`.dg-el[data-id="${e.id}"]`, W.body); if (!d) return; place(d, e); d.innerHTML = inner(e); }
function fitScale() { const a = $('#dgcv', W.body); if (!a) return; const aw = a.clientWidth - 30, ah = a.clientHeight - 30; fitS = Math.max(.2, Math.min(aw / S.w, ah / S.h)); applyZoom(); }
function applyZoom() { const z = fitS * zoom, st = $('#dgst', W.body), box = $('#dgbox', W.body); st.style.transform = `scale(${z})`; st.style.setProperty('--iz', 1 / z); box.style.width = S.w * z + 'px'; box.style.height = S.h * z + 'px'; const zl = $('#dgzl', W.body); if (zl) zl.textContent = AR(Math.round(zoom * 100)) + '٪'; }

/* ═════════ إدراج وتعديل ═════════ */
function add(e, k) { snap(); pg().els.push(e); sel = e.id; ev(k); full(); touch(); }
function center(e) { e.x = Math.round((S.w - e.w) / 2); e.y = Math.round(Math.max(20, (S.h - (e.h || 60)) / 2 - 60 + (pg().els.length % 6) * 28)); return e; }
function addText(kind) { const c = { h: ['عنوان رئيسي', 44, 1, 'h'], sub: ['عنوان فرعي', 28, 1, 'sub'], p: ['اكتب هنا فقرة قصيرة من معلوماتك', 18, 0, 'p'] }[kind]; add(center(T(c[0], 0, 0, kind === 'p' ? 360 : 460, c[1], { bold: c[2], k: c[3], color: PALS[S.pal][1][0] })), kind === 'h' ? 'addHeading' : 'addText'); if (kind === 'h' || kind === 'sub') S.ev.addText = (S.ev.addText || 0) + 1; }
function addShape(kind) { const line = kind === 'line' || kind === 'dash'; const e = center(SH(line ? 'line' : kind, 0, 0, line ? 300 : 160, line ? 6 : 160, -1, { fill: PALS[S.pal][1][1], dash: kind === 'dash' })); add(e, line ? 'addLine' : 'addShape'); }
function addIcon(n) { add(center(IC(n, 0, 0, 90, -1, { color: PALS[S.pal][1][1] })), 'addIcon'); }
function addStat() { add(center(ST('٨٠٪', 'وصف الرقم', 0, 0, 200, -1, { color: PALS[S.pal][1][1] })), 'addStat'); }
function addPct() { add(center(PC('اسم البند', 60, 0, 420, -1)), 'addPct'); }
function addImage(src, name) { add(center({ id: nid(), type: 'image', x: 0, y: 0, w: 300, h: 225, rot: 0, src, name, r: 10 }), 'addImage'); }
function useTemplate(i) { snap(); const t = TEMPLATES[i], pal = PALS[S.pal][1], els = t[2](pal); applyPal(els, pal); const p = pg(); p.els = els; p.bg = pal[3]; p.bg2 = ''; sel = null; S.tplUsed = t[0]; ev('template'); full(); touch(); }
function recolor(i) { snap(); S.pal = i; const pal = PALS[i][1]; pg().els.forEach(e => { if (e.fr != null && e.fr >= 0) { if (e.type === 'shape') e.fill = pal[e.fr]; else e.color = pal[e.fr]; } if (e.tr != null && e.tr >= 0) e.color = pal[e.tr]; }); if (S.tplUsed) pg().bg = pal[3]; ev('palette'); full(); touch(); }
function setProp(k, v, evk) { const e = sel && find(sel); if (!e) return; snap(); e[k] = v; if (k === 'color' || k === 'fill') { delete e.fr; delete e.tr; } updEl(e); drawSel(); if (evk) ev(evk); touch(); }
function layer(dir) { const L = pg().els, i = L.findIndex(e => e.id === sel); if (i < 0) return; snap(); const [e] = L.splice(i, 1); if (dir > 0) L.splice(Math.min(L.length, i + 1), 0, e); else L.splice(Math.max(0, i - 1), 0, e); ev('layer'); full(); touch(); }
function dup() { const e = sel && find(sel); if (!e) return; snap(); const c = clone(e); c.id = nid(); c.x += 24; c.y += 24; pg().els.push(c); sel = c.id; ev('duplicate'); full(); touch(); }
function del() { if (!sel) return; snap(); pg().els = pg().els.filter(e => e.id !== sel); sel = null; ev('delete'); full(); touch(); }
function alignTo(a) { const e = sel && find(sel); if (!e) return; snap(); const h = e.h || 40; if (a === 'l') e.x = 0; if (a === 'c') e.x = (S.w - e.w) / 2; if (a === 'r') e.x = S.w - e.w; if (a === 't') e.y = 0; if (a === 'm') e.y = (S.h - h) / 2; if (a === 'b') e.y = S.h - h; e.x = Math.round(e.x); e.y = Math.round(e.y); ev('align'); updEl(e); drawSel(); touch(); }
function nudge(dx, dy) { const e = sel && find(sel); if (!e) return; e.x += dx; e.y += dy; updEl(e); drawSel(); ev('move'); touch(); }

/* ═════════ سحب وتحجيم وتدوير ═════════ */
function pointerDown(ev0) {
  const t = ev0.target, st = $('#dgst', W.body); if (ev0.button) return;
  const hd = t.closest('.dg-h,.dg-rot'), item = t.closest('.dg-el');
  const R = () => st.getBoundingClientRect(), fx = () => R().width / S.w;
  if (hd && sel) { const e = find(sel); ev0.preventDefault(); let pushed = false; const h = hd.dataset.h, rc = R(), f = fx(); const o = { x: e.x, y: e.y, w: e.w, h: e.h, rot: e.rot || 0 }; const cx0 = o.x + o.w / 2, cy0 = o.y + o.h / 2;
    const mv = m => { if (!pushed) { snap(); pushed = true; } const px = (m.clientX - rc.left) / f, py = (m.clientY - rc.top) / f;
      if (h === 'rot') { let a = Math.atan2(py - cy0, px - cx0) * 180 / Math.PI + 90; a = Math.round(a); if (Math.abs(a % 90) < 4) a = Math.round(a / 90) * 90; e.rot = ((a % 360) + 360) % 360; e.rot = e.rot > 180 ? e.rot - 360 : e.rot; ev('rotate'); }
      else { const r = -o.rot * Math.PI / 180, dx = px - cx0, dy = py - cy0, lx = dx * Math.cos(r) - dy * Math.sin(r), ly = dx * Math.sin(r) + dy * Math.cos(r); const sx = h.includes('e') ? 1 : -1, sy = h.includes('s') ? 1 : -1;
        let nw = Math.max(24, sx * lx + o.w / 2), nh = Math.max(e.type === 'shape' && e.kind === 'line' ? 2 : 16, sy * ly + o.h / 2);
        if (e.type === 'icon') nw = nh = Math.max(nw, nh); if (e.type === 'text') nh = o.h;
        const ax = -sx * o.w / 2, ay = -sy * o.h / 2, lcx = ax + sx * nw / 2, lcy = ay + sy * nh / 2;
        const wcx = cx0 + lcx * Math.cos(-r) - lcy * Math.sin(-r), wcy = cy0 + lcx * Math.sin(-r) + lcy * Math.cos(-r);
        e.w = Math.round(nw); e.h = Math.round(nh); e.x = Math.round(wcx - e.w / 2); e.y = Math.round(wcy - e.h / 2); ev('resize'); }
      updEl(e); drawSel(); };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); props(); touch(); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); return; }
  if (item) { const e = find(item.dataset.id); sel = e.id; ev0.preventDefault(); drawSel(); props(); let pushed = false; const x0 = ev0.clientX, y0 = ev0.clientY, ox = e.x, oy = e.y, f = fx(), tm = Date.now();
    const mv = m => { const dx = (m.clientX - x0) / f, dy = (m.clientY - y0) / f; if (!pushed && Math.abs(dx) + Math.abs(dy) < 3) return; if (!pushed) { snap(); pushed = true; } e.x = Math.round(ox + dx); e.y = Math.round(oy + dy); updEl(e); drawSel(); };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); if (pushed) { ev('move'); touch(); } if (!pushed && Date.now() - tm < 400 && ev0.detail === 2) { const ta = $('#dgtext', W.body); ta && ta.focus(); } }; addEventListener('pointermove', mv); addEventListener('pointerup', up); return; }
  if (!hd) { sel = null; drawSel(); props(); }
}

/* ═════════ الشريط الجانبي ═════════ */
function side() {
  const b = $('#dgside', W.body), pal = PALS[S.pal][1];
  $$('[data-tb]', W.body).forEach(x => x.classList.toggle('on', x.dataset.tb === tab));
  let h = '';
  if (tab === 'tpl') h = `<h4>قوالب مخطط المعلومات</h4><div class="dg-tpls">${TEMPLATES.map((t, i) => `<button class="dg-tp" data-tpl="${i}">${tplThumb(t, i)}<span>${t[1]}</span></button>`).join('')}<button class="dg-tp" data-blank><div class="th" style="background:#fff;display:flex;align-items:center;justify-content:center;font-size:30px;color:#9ab">＋</div><span>قالب فارغ</span></button></div><h4>لوحات الألوان</h4>${PALS.map((p, i) => `<button class="dg-pal ${S.pal === i ? 'on' : ''}" data-pal="${i}"><span>${p[0]}</span><i>${p[1].slice(0, 4).map(c => `<u style="background:${c}"></u>`).join('')}</i></button>`).join('')}`;
  if (tab === 'el') h = `<h4>الأشكال</h4><div class="dg-g3">${SHAPES.map(s => `<button data-shape="${s[0]}" title="${s[1]}"><svg viewBox="0 0 40 40" width="38" height="38"><path d="${SP[s[0]](34, 34)}" transform="translate(3,3)" fill="${pal[1]}"/></svg></button>`).join('')}</div><h4>الخطوط</h4><div class="dg-g3"><button data-shape="line" title="خط">━━</button><button data-shape="dash" title="خط متقطع">╍╍</button></div><h4>الأيقونات والرسومات</h4><div class="dg-g4">${Object.keys(ICONS).map(n => `<button data-icon="${n}" title="${ICONS[n][0]}"><span style="display:block;width:30px;height:30px">${iconSVG(n, pal[0]).replace('<svg ', '<svg width="30" height="30" ')}</span></button>`).join('')}</div>`;
  if (tab === 'tx') h = `<h4>إضافة نص</h4><button class="dg-big" data-text="h" style="font-size:22px;font-weight:800">إضافة عنوان</button><button class="dg-big" data-text="sub" style="font-size:17px;font-weight:700">إضافة عنوان فرعي</button><button class="dg-big" data-text="p" style="font-size:14px">إضافة نص أساسي</button><h4>أرقام وإحصاءات</h4><button class="dg-big" data-stat>٨٠٪ &nbsp; رقم مع وصف</button><button class="dg-big" data-pct>▰▰▰▱ شريط نسبة مئوية</button>`;
  if (tab === 'img') h = `<h4>صور (Elements ‹ Photos)</h4><div class="dg-g2">${PICS().map((p, i) => `<button class="dg-pic" data-pic="${i}"><img src="${p[1]}" alt="${p[0]}"><span>${p[0]}</span></button>`).join('')}</div><h4>من ملفاتي</h4>${LAB.files ? LAB.files.live().filter(f => ['png', 'jpg', 'svg'].includes(f.ext) && f.src).map((f, i) => `<button class="dg-big" data-fpic="${esc(f.name)}|${f.ext}">🖼️ ${esc(f.name)}</button>`).join('') : ''}<label class="dg-big dg-up">⬆ رفع صورة من الجهاز<input type="file" accept="image/*" id="dgfile" hidden></label>`;
  if (tab === 'bg') h = `<h4>لون الخلفية</h4><div class="dg-sw">${BGC.concat(pal.slice(0, 4)).map(c => `<button data-bg="${c}" style="background:${c}" class="${pg().bg === c && !pg().bg2 ? 'on' : ''}"></button>`).join('')}</div><label class="dg-row">لون مخصّص <input type="color" id="dgbgc" value="${pg().bg}"></label><h4>تدرّج لوني</h4><div class="dg-sw">${pal.slice(0, 3).map((c, i) => `<button data-grad="${i}" style="background:linear-gradient(180deg,${pal[3]},${c})"></button>`).join('')}</div>`;
  if (tab === 'pg') h = `<h4>الصفحات (${AR(S.pages.length)})</h4>${S.pages.map((p, i) => `<div class="dg-pgi ${i === S.cur ? 'on' : ''}"><b data-pgo="${i}">صفحة ${AR(i + 1)}</b><button data-pgd="${i}" title="نسخ">⧉</button><button data-pgx="${i}" title="حذف">🗑</button></div>`).join('')}<button class="dg-big" data-pgadd>＋ إضافة صفحة جديدة</button>`;
  b.innerHTML = h;
  $$('[data-tpl]', b).forEach(x => x.onclick = () => useTemplate(+x.dataset.tpl));
  const bl = $('[data-blank]', b); if (bl) bl.onclick = () => { snap(); pg().els = []; pg().bg = '#ffffff'; pg().bg2 = ''; sel = null; S.tplUsed = ''; ev('blank'); full(); touch(); };
  $$('[data-pal]', b).forEach(x => x.onclick = () => recolor(+x.dataset.pal));
  $$('[data-shape]', b).forEach(x => x.onclick = () => addShape(x.dataset.shape));
  $$('[data-icon]', b).forEach(x => x.onclick = () => addIcon(x.dataset.icon));
  $$('[data-text]', b).forEach(x => x.onclick = () => addText(x.dataset.text));
  const sb = $('[data-stat]', b); if (sb) sb.onclick = addStat; const pb = $('[data-pct]', b); if (pb) pb.onclick = addPct;
  $$('[data-pic]', b).forEach(x => x.onclick = () => { const p = PICS()[+x.dataset.pic]; addImage(p[1], p[0]); });
  $$('[data-fpic]', b).forEach(x => x.onclick = () => { const [n, ex] = x.dataset.fpic.split('|'), f = LAB.fs.list().find(q => q.name === n && q.ext === ex); if (f && f.src) addImage(f.src, n); });
  const fi = $('#dgfile', b); if (fi) fi.onchange = () => { const f = fi.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => addImage(r.result, f.name); r.readAsDataURL(f); };
  $$('[data-bg]', b).forEach(x => x.onclick = () => { snap(); pg().bg = x.dataset.bg; pg().bg2 = ''; ev('bg'); drawStage(); side(); touch(); });
  const bc = $('#dgbgc', b); if (bc) bc.oninput = () => { pg().bg = bc.value; pg().bg2 = ''; $('#dgst', W.body).style.background = bc.value; ev('bg'); touch(); }; if (bc) bc.onchange = () => { snap(); };
  $$('[data-grad]', b).forEach(x => x.onclick = () => { snap(); pg().bg = pal[3]; pg().bg2 = pal[+x.dataset.grad]; ev('bg'); drawStage(); touch(); });
  $$('[data-pgo]', b).forEach(x => x.onclick = () => { S.cur = +x.dataset.pgo; sel = null; ev('page'); full(); });
  $$('[data-pgd]', b).forEach(x => x.onclick = () => { snap(); const p = clone(S.pages[+x.dataset.pgd]); p.id = 'g' + (uid++); p.els.forEach(e => e.id = nid()); S.pages.splice(+x.dataset.pgd + 1, 0, p); S.cur = +x.dataset.pgd + 1; sel = null; ev('page'); full(); touch(); });
  $$('[data-pgx]', b).forEach(x => x.onclick = () => { if (S.pages.length < 2) return LAB.toast('لا يمكن حذف الصفحة الوحيدة'); snap(); S.pages.splice(+x.dataset.pgx, 1); S.cur = Math.min(S.cur, S.pages.length - 1); sel = null; full(); touch(); });
  const pa = $('[data-pgadd]', b); if (pa) pa.onclick = () => { snap(); S.pages.push({ id: 'g' + (uid++), bg: '#ffffff', bg2: '', els: [] }); S.cur = S.pages.length - 1; sel = null; ev('page'); ev('addPage'); full(); touch(); };
}
function tplThumb(t, i) { const els = t[2](PALS[S.pal][1]); applyPal(els, PALS[S.pal][1]); const bg = PALS[S.pal][1][3]; return `<div class="th" style="background:${bg}"><svg viewBox="0 0 600 1000" width="100%" height="100%" preserveAspectRatio="xMidYMin meet">${els.filter(e => e.type === 'shape' || e.type === 'icon').map(e => e.type === 'shape' ? `<path d="${SP[e.kind](e.w, e.h)}" transform="translate(${e.x},${e.y})" fill="${e.fill}" opacity="${e.op || 1}"/>` : `<g transform="translate(${e.x},${e.y}) scale(${e.w / 24})">${ICONS[e.name][1].replace(/currentColor/g, e.color)}</g>`).join('')}${els.filter(e => e.type === 'text' && e.size >= 24).map(e => `<rect x="${e.x}" y="${e.y + 6}" width="${Math.min(e.w, 300)}" height="${e.size * .7}" rx="6" fill="${e.color}" opacity=".85"/>`).join('')}</svg></div>`; }

/* ═════════ شريط الخصائص ═════════ */
function props() {
  const bar = $('#dgprops', W.body), e = sel && find(sel); if (!bar) return;
  if (!e) { bar.innerHTML = '<span class="dg-hint">انقر على عنصر في التصميم لتعديله، أو أضف عناصر من الشريط الجانبي. اسحب العنصر لتحريكه، ومن الزوايا لتغيير حجمه، ومن النقطة العلوية لتدويره.</span>'; return; }
  const sw = (cur, key) => `<span class="dg-sw2">${SWC.concat(PALS[S.pal][1].slice(0, 3)).map(c => `<button data-c="${c}" data-ck="${key}" style="background:${c}" class="${cur === c ? 'on' : ''}"></button>`).join('')}<input type="color" data-ck="${key}" value="${/^#[0-9a-f]{6}$/i.test(cur) ? cur : '#000000'}" title="لون مخصّص"></span>`;
  const NM = { text: 'نص', shape: 'شكل', icon: 'أيقونة', stat: 'رقم', pct: 'نسبة', image: 'صورة' };
  let h = `<b class="dg-tn">${NM[e.type]}</b>`;
  if (e.type === 'text' || e.type === 'stat') h += `<select id="dgfont">${FONTS.map(f => `<option value="${f[0]}" ${e.font === f[0] ? 'selected' : ''}>${f[1]}</option>`).join('')}</select><button data-sz="-2">−</button><input id="dgsize" type="number" min="8" max="140" value="${e.size}"><button data-sz="2">＋</button>`;
  if (e.type === 'text') h += `<button id="dgbold" class="${e.bold ? 'on' : ''}"><b>B</b></button>${[['right', '⇥'], ['center', '↔'], ['left', '⇤']].map(a => `<button data-al="${a[0]}" class="${e.align === a[0] ? 'on' : ''}" title="محاذاة النص">${a[1]}</button>`).join('')}`;
  if (e.type === 'text' || e.type === 'icon' || e.type === 'stat' || e.type === 'pct') h += sw(e.color, 'color');
  if (e.type === 'shape') h += sw(e.fill, 'fill') + (e.kind === 'line' ? `<label>السمك <input id="dgthick" type="number" min="2" max="30" value="${e.h}"></label>` : `<label>حدود <input id="dgsw" type="number" min="0" max="12" value="${e.sw || 0}"></label>`);
  h += `<span class="dg-sp"></span><label title="تدوير">⟳ <input id="dgrot" type="number" min="-180" max="180" value="${Math.round(e.rot || 0)}"></label><button data-ly="1" title="إحضار للأمام">⬆ للأمام</button><button data-ly="-1" title="إرسال للخلف">⬇ للخلف</button><button id="dgdup" title="نسخ (Ctrl+D)">⧉ نسخ</button><button id="dgdel" title="حذف">🗑</button><span class="dg-al">${[['r', '⇥|'], ['c', '⇔'], ['l', '|⇤'], ['t', '⤒'], ['m', '⇕'], ['b', '⤓']].map(a => `<button data-ap="${a[0]}" title="محاذاة إلى الصفحة: ${{ r: 'اليمين', c: 'المنتصف أفقيًّا', l: 'اليسار', t: 'الأعلى', m: 'المنتصف رأسيًّا', b: 'الأسفل' }[a[0]]}">${a[1]}</button>`).join('')}</span>`;
  if (e.type === 'text') h += `<textarea id="dgtext" rows="2" placeholder="اكتب النص هنا">${esc(e.text)}</textarea>`;
  if (e.type === 'stat') h += `<input id="dgnum" class="dg-in" value="${esc(e.num)}" placeholder="الرقم"><input id="dglab" class="dg-in" value="${esc(e.label)}" placeholder="الوصف">`;
  if (e.type === 'pct') h += `<input id="dglab" class="dg-in" value="${esc(e.label)}" placeholder="الاسم"><label>القيمة <input id="dgval" type="number" min="0" max="100" value="${e.val}"></label>`;
  bar.innerHTML = h;
  const on = (q, fn) => { const x = $(q, bar); if (x) x.oninput = fn; };
  const ch = (q, fn) => { const x = $(q, bar); if (x) x.onchange = fn; };
  ch('#dgfont', function () { setProp('font', this.value, 'font'); });
  const sz = v => { v = Math.max(8, Math.min(140, +v || 18)); setProp('size', v, 'size'); const i = $('#dgsize', bar); if (i) i.value = v; };
  ch('#dgsize', function () { sz(this.value); }); $$('[data-sz]', bar).forEach(x => x.onclick = () => sz(e.size + +x.dataset.sz));
  const bd = $('#dgbold', bar); if (bd) bd.onclick = () => { setProp('bold', e.bold ? 0 : 1, 'bold'); props(); };
  $$('[data-al]', bar).forEach(x => x.onclick = () => { setProp('align', x.dataset.al, 'textAlign'); props(); });
  $$('[data-c]', bar).forEach(x => x.onclick = () => { setProp(x.dataset.ck, x.dataset.c, 'color'); props(); });
  $$('input[type=color]', bar).forEach(x => x.onchange = () => { setProp(x.dataset.ck, x.value, 'color'); props(); });
  ch('#dgthick', function () { setProp('h', Math.max(2, Math.min(30, +this.value || 6)), 'resize'); }); ch('#dgsw', function () { setProp('sw', +this.value || 0, 'border'); });
  ch('#dgrot', function () { setProp('rot', Math.max(-180, Math.min(180, +this.value || 0)), 'rotate'); });
  $$('[data-ly]', bar).forEach(x => x.onclick = () => layer(+x.dataset.ly)); $('#dgdup', bar).onclick = dup; $('#dgdel', bar).onclick = del;
  $$('[data-ap]', bar).forEach(x => x.onclick = () => alignTo(x.dataset.ap));
  const ta = $('#dgtext', bar); if (ta) { ta.onfocus = () => { ta._s = 0; }; ta.oninput = () => { if (!ta._s) { snap(); ta._s = 1; } e.text = ta.value; updEl(e); drawSel(); ev('editText'); touch(); }; }
  const nm = $('#dgnum', bar); if (nm) nm.oninput = () => { e.num = nm.value; updEl(e); ev('editText'); touch(); };
  const lb = $('#dglab', bar); if (lb) lb.oninput = () => { e.label = lb.value; updEl(e); ev('editText'); touch(); };
  ch('#dgval', function () { setProp('val', Math.max(0, Math.min(100, +this.value || 0)), 'editText'); });
}

/* ═════════ التصدير: PNG وPDF حقيقيان من Canvas ═════════ */
const fixSvg = src => { if (!/^data:image\/svg/.test(src)) return src; try { const t = decodeURIComponent(src.split(',').slice(1).join(',')), m = t.match(/viewBox="[\d.\s-]*?([\d.]+)\s+([\d.]+)"/); if (m && !/<svg[^>]*\swidth=/.test(t)) return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t.replace('<svg ', `<svg width="${m[1]}" height="${m[2]}" `)); } catch (e) {} return src; };
const loadImg = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
const svgURI = (n, c) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(iconSVG(n, c).replace('<svg ', '<svg width="240" height="240" '));
function wrapLines(g, text, mw) { const out = []; String(text).split('\n').forEach(par => { let cur = ''; par.split(' ').forEach(w => { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > mw && cur) { out.push(cur); cur = w; } else cur = t; }); out.push(cur); }); return out; }
async function renderPage(p, sc) {
  try { await Promise.all(['400', '700', '800'].map(w => document.fonts.load(w + ' 20px Tajawal'))); await document.fonts.load('20px AmiriQuran'); } catch (e) {}
  const c = document.createElement('canvas'); c.width = S.w * sc; c.height = S.h * sc; const g = c.getContext('2d'); g.scale(sc, sc);
  if (p.bg2) { const gr = g.createLinearGradient(0, 0, 0, S.h); gr.addColorStop(0, p.bg); gr.addColorStop(1, p.bg2); g.fillStyle = gr; } else g.fillStyle = p.bg; g.fillRect(0, 0, S.w, S.h);
  for (const e of p.els) {
    g.save(); g.translate(e.x + e.w / 2, e.y + e.h / 2); g.rotate((e.rot || 0) * Math.PI / 180); g.translate(-e.w / 2, -e.h / 2); g.globalAlpha = e.op != null ? e.op : 1;
    if (e.type === 'shape') { const P = new Path2D(SP[e.kind](e.w, e.h)); if (e.kind === 'line') { g.strokeStyle = e.fill; g.lineWidth = e.h; if (e.dash) g.setLineDash([e.h * 2, e.h * 1.5]); g.stroke(P); } else { g.fillStyle = e.fill; g.fill(P); if (e.sw) { g.strokeStyle = e.stroke; g.lineWidth = e.sw; g.stroke(P); } } }
    else if (e.type === 'icon') { const im = await loadImg(svgURI(e.name, e.color)); if (im) g.drawImage(im, 0, 0, e.w, e.h); }
    else if (e.type === 'image') { const im = await loadImg(fixSvg(e.src)); if (im) { const r = Math.max(e.w / im.width, e.h / im.height), sw = e.w / r, sh = e.h / r; const rr = e.r || 8; g.beginPath(); g.roundRect ? g.roundRect(0, 0, e.w, e.h, rr) : g.rect(0, 0, e.w, e.h); g.clip(); g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, 0, 0, e.w, e.h); } }
    else if (e.type === 'text') { g.font = `${e.bold ? 700 : 400} ${e.size}px ${e.font}, Tajawal, sans-serif`; g.direction = 'rtl'; g.textBaseline = 'middle'; g.fillStyle = e.color; const lh = e.size * 1.45, L = wrapLines(g, e.text, e.w); g.textAlign = e.align; const x = e.align === 'right' ? e.w : e.align === 'center' ? e.w / 2 : 0; L.forEach((l, i) => g.fillText(l, x, (i + .5) * lh)); }
    else if (e.type === 'stat') { g.direction = 'rtl'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = e.color; g.font = `800 ${e.size}px ${e.font}, Tajawal, sans-serif`; g.fillText(e.num, e.w / 2, e.size * .6); g.fillStyle = '#334'; g.font = '400 16px Tajawal, sans-serif'; g.fillText(e.label, e.w / 2, e.size * 1.2 + 10); }
    else if (e.type === 'pct') { g.direction = 'rtl'; g.textBaseline = 'middle'; g.fillStyle = '#222'; g.font = '700 16px Tajawal, sans-serif'; g.textAlign = 'right'; g.fillText(e.label, e.w, 12); g.fillStyle = e.color; g.textAlign = 'left'; g.fillText(AR(e.val) + '٪', 0, 12); g.fillStyle = '#dfe5ea'; g.beginPath(); g.roundRect ? g.roundRect(0, 28, e.w, 14, 7) : g.rect(0, 28, e.w, 14); g.fill(); g.fillStyle = e.color; g.beginPath(); const bw = e.w * e.val / 100; g.roundRect ? g.roundRect(e.w - bw, 28, bw, 14, 7) : g.rect(e.w - bw, 28, bw, 14); g.fill(); }
    g.restore();
  }
  return c;
}
const dlBlob = (blob, name) => { const a = el('a', { href: URL.createObjectURL(blob), download: name }); document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(a.href); }, 500); };
async function exportPNG() { LAB.toast('⏳ جارٍ تجهيز الصورة…'); const c = await renderPage(pg(), 2); const blob = await new Promise(ok => c.toBlob(ok, 'image/png')); const nm = S.name + '.png'; dlBlob(blob, nm);
  const sm = await renderPage(pg(), 1), url = sm.toDataURL('image/png'); S.exp.push({ fmt: 'png', w: c.width, h: c.height, bytes: blob.size, t: Date.now() }); if (url.length < 700000) LAB.fs.save({ name: S.name, ext: 'png', src: url, from: 'design' }); ev('exportPng'); LAB.toast('✔ تم تنزيل «' + nm + '»'); LAB.beep(880, .1); touch(); }
function u8(s) { return new Uint8Array([...s].map(c => c.charCodeAt(0) & 255)); }
function makePDF(jpgs, W0, H0) { const parts = [], off = []; let len = 0; const push = b => { if (typeof b === 'string') b = u8(b); parts.push(b); len += b.length; }; const n = jpgs.length; const obj = (i, f) => { off[i] = len; push(`${i} 0 obj\n`); f(); push('\nendobj\n'); };
  push('%PDF-1.4\n'); obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>')); obj(2, () => push(`<< /Type /Pages /Count ${n} /Kids [${jpgs.map((_, i) => (3 + i * 3) + ' 0 R').join(' ')}] >>`));
  jpgs.forEach((j, i) => { const b = 3 + i * 3; obj(b, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W0} ${H0}] /Resources << /XObject << /Im0 ${b + 1} 0 R >> >> /Contents ${b + 2} 0 R >>`)); obj(b + 1, () => { push(`<< /Type /XObject /Subtype /Image /Width ${j.w} /Height ${j.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${j.data.length} >>\nstream\n`); push(j.data); push('\nendstream'); }); const cs = `q ${W0} 0 0 ${H0} 0 0 cm /Im0 Do Q`; obj(b + 2, () => push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`)); });
  const total = 3 + n * 3, xr = len; push(`xref\n0 ${total}\n0000000000 65535 f \n`); for (let i = 1; i < total; i++) push(String(off[i]).padStart(10, '0') + ' 00000 n \n'); push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`); return new Blob(parts, { type: 'application/pdf' }); }
async function pdfBlob() { const js = []; for (const p of S.pages) { const c = await renderPage(p, 2), d = c.toDataURL('image/jpeg', .92).split(',')[1], bin = atob(d), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); js.push({ data: u, w: c.width, h: c.height }); } return makePDF(js, 420, Math.round(420 * S.h / S.w)); }
async function exportPDF() { LAB.toast('⏳ جارٍ تجهيز ملف PDF…'); const blob = await pdfBlob(), nm = S.name + '.pdf'; dlBlob(blob, nm); S.exp.push({ fmt: 'pdf', pages: S.pages.length, bytes: blob.size, t: Date.now() }); ev('exportPdf'); LAB.fs.save({ name: S.name, ext: 'pdf', pages: S.pages.length, from: 'design' }); LAB.toast('✔ تم تنزيل «' + nm + '»'); LAB.beep(880, .1); touch(); }
async function printIt() { LAB.toast('⏳ جارٍ تجهيز الطباعة…'); const imgs = []; for (const p of S.pages) imgs.push((await renderPage(p, 1)).toDataURL('image/png')); const f = el('iframe', { style: 'position:fixed;left:-9999px;width:10px;height:10px' }); document.body.appendChild(f); const d = f.contentDocument; d.open(); d.write(`<!DOCTYPE html><html><head><style>@page{margin:0}body{margin:0}img{width:100%;display:block;page-break-after:always}</style></head><body>${imgs.map(s => `<img src="${s}">`).join('')}</body></html>`); d.close(); ev('print'); setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {} setTimeout(() => f.remove(), 3000); }, 300); touch(); }
function saveDoc(msg) { const nm = S.name; LAB.fs.save({ name: nm, ext: 'design', app: 'design', doc: clone({ name: S.name, w: S.w, h: S.h, pal: S.pal, pages: S.pages, tplUsed: S.tplUsed }) }); S.saved = nm; ev('save'); if (msg) { LAB.toast('✔ تم حفظ «' + nm + '» في المستندات'); LAB.beep(880, .1); } touch(); }
function loadFile(f) { const x = f.doc ? f : LAB.fs.get(f.name, 'design'); if (!x || !x.doc) return; const d = clone(x.doc); S.name = d.name; S.pages = d.pages; S.pal = d.pal || 0; S.cur = 0; S.tplUsed = d.tplUsed || ''; sel = null; undo = []; redo = []; touch(); }

/* ═════════ الواجهة ═════════ */
function full() { if (!W) return; drawStage(); fitScale(); side(); props(); const pl = $('#dgpl', W.body); if (pl) pl.textContent = `صفحة ${AR(S.cur + 1)} من ${AR(S.pages.length)}`; W.title.textContent = 'محرر التصميم (كانفا) - ' + S.name; }
function openApp(Wn, arg) {
  W = Wn; W.el.classList.add('dg'); if (!S) { const d = LAB.st('ddraft', null); S = d && d.pages ? d : newDoc(); S.ev = S.ev || {}; S.exp = S.exp || []; const m = JSON.stringify(S).match(/"id":"[eg](\d+)"/g) || []; uid = Math.max(uid, ...m.map(x => +x.replace(/\D/g, '') + 1)); undo = []; redo = []; }
  if (arg && arg.doc) loadFile(arg);
  W.body.innerHTML = `<div class="dg-top"><span class="dg-lg">C</span><input id="dgname" value="${esc(S.name)}" title="اسم التصميم"><span style="flex:1"></span><button id="dgun" title="تراجع (Ctrl+Z)">↶ تراجع</button><button id="dgre" title="إعادة">↷</button><button id="dgzo">−</button><span id="dgzl" class="dg-zl" dir="ltr">١٠٠٪</span><button id="dgzi">＋</button><button id="dgsave">💾 حفظ</button><button id="dgprint">🖨 طباعة</button><span class="dg-dd"><button class="pub" id="dgdl">⬇ تنزيل ▾</button><div id="dgmenu"><button data-ex="png">صورة PNG</button><button data-ex="pdf">ملف PDF</button></div></span></div>
  <div class="dg-main"><div class="dg-tabs"><button data-tb="tpl"><span>🧩</span>القوالب</button><button data-tb="el"><span>◆</span>العناصر</button><button data-tb="tx"><span>T</span>نص</button><button data-tb="img"><span>🖼</span>صور</button><button data-tb="bg"><span>🎨</span>الخلفية</button><button data-tb="pg"><span>📄</span>الصفحات</button></div><div class="dg-side" id="dgside"></div>
  <div class="dg-work"><div id="dgprops" class="dg-props"></div><div class="dg-cv" id="dgcv"><div id="dgbox" class="dg-box"><div id="dgst" class="dg-st0"></div></div></div><div class="dg-pgbar"><button id="dgpp">‹</button><span id="dgpl"></span><button id="dgpn">›</button></div></div></div>`;
  W.onClose = () => { W = null; }; W.onResize = () => setTimeout(fitScale, 30); W.showTab = t => { tab = ({ templates: 'tpl', elements: 'el', text: 'tx', images: 'img', bg: 'bg', pages: 'pg' })[t] || t; side(); };
  $('#dgname', W.body).onchange = e => { S.name = e.target.value.trim() || 'تصميم بلا عنوان'; ev('named'); W.title.textContent = 'محرر التصميم (كانفا) - ' + S.name; touch(); };
  $$('[data-tb]', W.body).forEach(b => b.onclick = () => { tab = b.dataset.tb; side(); });
  $('#dgun', W.body).onclick = doUndo; $('#dgre', W.body).onclick = doRedo;
  $('#dgzi', W.body).onclick = () => { zoom = Math.min(3, zoom + .25); applyZoom(); }; $('#dgzo', W.body).onclick = () => { zoom = Math.max(.5, zoom - .25); applyZoom(); };
  $('#dgsave', W.body).onclick = () => saveDoc(true); $('#dgprint', W.body).onclick = printIt;
  const mn = $('#dgmenu', W.body); $('#dgdl', W.body).onclick = e => { e.stopPropagation(); mn.classList.toggle('on'); }; W.body.addEventListener('click', () => mn.classList.remove('on'));
  $$('[data-ex]', mn).forEach(b => b.onclick = () => { mn.classList.remove('on'); b.dataset.ex === 'png' ? exportPNG() : exportPDF(); });
  $('#dgpp', W.body).onclick = () => { if (S.cur > 0) { S.cur--; sel = null; ev('page'); full(); } }; $('#dgpn', W.body).onclick = () => { if (S.cur < S.pages.length - 1) { S.cur++; sel = null; ev('page'); full(); } };
  $('#dgst', W.body).addEventListener('pointerdown', pointerDown); $('#dgcv', W.body).addEventListener('pointerdown', e => { if (e.target.id === 'dgcv' || e.target.id === 'dgbox') { sel = null; drawSel(); props(); } });
  W.el.addEventListener('keydown', e => { const t = e.target; if (/INPUT|TEXTAREA|SELECT/.test(t.tagName)) return; const k = e.key; if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); doUndo(); } else if ((e.ctrlKey || e.metaKey) && k === 'd') { e.preventDefault(); dup(); } else if (k === 'Delete' || k === 'Backspace') { if (sel) { e.preventDefault(); del(); } } else if (sel && k.startsWith('Arrow')) { e.preventDefault(); const s = e.shiftKey ? 10 : 1; nudge(k === 'ArrowLeft' ? -s : k === 'ArrowRight' ? s : 0, k === 'ArrowUp' ? -s : k === 'ArrowDown' ? s : 0); } });
  W.el.tabIndex = 0; zoom = 1; full(); setTimeout(fitScale, 60);
}
function doUndo() { if (!undo.length) return LAB.toast('لا يوجد ما يمكن التراجع عنه'); redo.push(JSON.stringify({ pages: S.pages, cur: S.cur })); restore(undo.pop()); ev('undo'); }
function doRedo() { if (!redo.length) return; undo.push(JSON.stringify({ pages: S.pages, cur: S.cur })); restore(redo.pop()); }

/* ═════════ واجهة التصحيح ═════════ */
const cur = () => { if (S) return S; const d = LAB.st('ddraft', null); return d && d.pages ? d : null; };
const all = () => { const s = cur(); return s ? s.pages.reduce((a, p) => a.concat(p.els), []) : []; };
LAB.design = {
  doc: cur, pages: () => (cur() ? cur().pages.length : 0), els: all,
  count: t => all().filter(e => e.type === t).length,
  texts: () => all().filter(e => e.type === 'text'), headings: () => all().filter(e => e.type === 'text' && (e.k === 'h' || e.k === 'sub' || e.size >= 26)).length,
  words: () => LAB.wordsOf(all().filter(e => e.type === 'text').map(e => e.text).join(' ')),
  ev: k => { const s = cur(); return !!s && !!s.ev[k]; }, evn: k => { const s = cur(); return s ? (s.ev[k] || 0) : 0; },
  named: () => { const s = cur(); return !!s && s.name !== 'تصميم بلا عنوان' && s.name.trim().length > 1; },
  template: () => { const s = cur(); return !!s && !!s.tplUsed; },
  bgChanged: () => { const s = cur(); return !!s && (s.ev.bg > 0); },
  colors: () => new Set(all().map(e => (e.type === 'shape' ? e.fill : e.color)).filter(Boolean)).size,
  fonts: () => new Set(all().filter(e => e.type === 'text' || e.type === 'stat').map(e => e.font)).size,
  exported: f => { const s = cur(); return !!s && s.exp.some(x => x.fmt === f); },
  saved: () => { const s = cur(); return !!s && !!s.saved && !!LAB.fs.get(s.saved, 'design'); },
  selected: () => sel, state: () => S,
};
LAB.registerApp('design', { n: 'كانفا', ar: 'كانفا (تصميم مخطط المعلومات)', ic: 'C', c: '#7d2ae8', w: 880, h: 690, open: openApp, css: `
.dg{--dp:#7d2ae8}
.dg .dg-top{height:46px;flex:none;background:linear-gradient(90deg,#7d2ae8,#00c4cc);display:flex;align-items:center;gap:5px;padding:0 10px;color:#fff}
.dg .dg-lg{width:30px;height:30px;border-radius:50%;background:#fff;color:#7d2ae8;font:800 18px Arial;display:flex;align-items:center;justify-content:center}
.dg .dg-top input{height:30px;border:1px solid #fff5;background:#fff2;border-radius:6px;padding:0 8px;font:700 14px Tajawal,sans-serif;color:#fff;width:170px}
.dg .dg-top button{height:30px;border:1px solid #fff6;border-radius:6px;background:#fff2;color:#fff;padding:0 9px;font-size:12.5px;white-space:nowrap}.dg .dg-top button:hover{background:#fff4}.dg .dg-top .pub{background:#fff;color:#7d2ae8;font-weight:800}
.dg .dg-zl{font-size:12px;min-width:34px;text-align:center}
.dg .dg-dd{position:relative}#dgmenu{display:none;position:absolute;left:0;top:34px;background:#fff;border-radius:8px;box-shadow:0 6px 24px #0005;padding:6px;z-index:80;min-width:130px}#dgmenu.on{display:block}
.dg #dgmenu button{display:block;width:100%;text-align:right;color:#223;background:none;border:0;height:34px;border-radius:6px;padding:0 10px;font-size:13px}.dg #dgmenu button:hover{background:#efe7fd}
.dg .dg-main{flex:1;min-height:0;display:flex;background:#f0f2f5}
.dg .dg-tabs{width:62px;flex:none;background:#1c1f2b;display:flex;flex-direction:column;gap:2px;padding:6px 0}
.dg .dg-tabs button{border:0;background:none;color:#cfd4e4;font-size:11px;padding:8px 2px;display:flex;flex-direction:column;align-items:center;gap:3px;border-radius:0}.dg .dg-tabs button span{font-size:19px;font-weight:800;font-family:Arial}.dg .dg-tabs button.on{background:#2d3146;color:#fff;box-shadow:inset -3px 0 #00c4cc}
.dg .dg-side{width:196px;flex:none;background:#fff;border-left:1px solid #d9dde4;overflow:auto;padding:8px}
.dg .dg-side h4{margin:8px 0 6px;font-size:13px;color:#4a2c8a}
.dg .dg-tpls{display:grid;grid-template-columns:1fr 1fr;gap:6px}.dg .dg-tp{border:2px solid #e1e4ea;border-radius:8px;background:#fff;padding:3px;font-size:11px;display:flex;flex-direction:column;gap:3px;align-items:center}.dg .dg-tp:hover{border-color:#7d2ae8}.dg .dg-tp .th{width:100%;height:110px;border-radius:5px;overflow:hidden}
.dg .dg-pal{width:100%;display:flex;align-items:center;gap:6px;border:2px solid #e1e4ea;border-radius:8px;background:#fff;padding:5px 8px;margin-bottom:5px;font-size:12px}.dg .dg-pal.on{border-color:#7d2ae8;background:#f4edff}.dg .dg-pal span{flex:1;text-align:right}.dg .dg-pal i{display:flex}.dg .dg-pal u{width:16px;height:16px;display:block}
.dg .dg-g3,.dg .dg-g4,.dg .dg-g2{display:grid;gap:5px}.dg .dg-g3{grid-template-columns:repeat(3,1fr)}.dg .dg-g4{grid-template-columns:repeat(4,1fr)}.dg .dg-g2{grid-template-columns:1fr 1fr}
.dg .dg-g3 button,.dg .dg-g4 button{height:42px;border:1px solid #dde1e8;border-radius:7px;background:#f8f9fb;display:flex;align-items:center;justify-content:center;padding:0;font-size:16px;color:#456}.dg .dg-g3 button:hover,.dg .dg-g4 button:hover{border-color:#7d2ae8;background:#f4edff}
.dg .dg-big{display:block;width:100%;margin-bottom:6px;padding:10px 8px;border:1px solid #dde1e8;border-radius:8px;background:#f8f9fb;text-align:right;font-size:13px}.dg .dg-big:hover{border-color:#7d2ae8;background:#f4edff}.dg .dg-up{cursor:pointer}
.dg .dg-pic{border:1px solid #dde1e8;border-radius:8px;background:#fff;padding:3px;font-size:11px}.dg .dg-pic img{width:100%;border-radius:5px;display:block}
.dg .dg-sw{display:flex;flex-wrap:wrap;gap:6px}.dg .dg-sw button{width:32px;height:32px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #0004;padding:0}.dg .dg-sw button.on{box-shadow:0 0 0 3px #7d2ae8}
.dg .dg-row{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:13px}
.dg .dg-pgi{display:flex;align-items:center;gap:4px;border:1px solid #dde1e8;border-radius:7px;padding:6px 8px;margin-bottom:5px}.dg .dg-pgi.on{border-color:#7d2ae8;background:#f4edff}.dg .dg-pgi b{flex:1;cursor:pointer;font-size:13px}.dg .dg-pgi button{border:0;background:none;font-size:14px}
.dg .dg-work{flex:1;min-width:0;display:flex;flex-direction:column}
.dg .dg-props{flex:none;min-height:46px;background:#fff;border-bottom:1px solid #d9dde4;display:flex;align-items:center;gap:4px;flex-wrap:wrap;padding:4px 8px;font-size:12px}
.dg .dg-hint{color:#667;font-size:12.5px;line-height:1.5}.dg .dg-tn{background:#7d2ae8;color:#fff;border-radius:5px;padding:2px 8px;font-size:12px}
.dg .dg-props button,.dg .dg-props select,.dg .dg-props input[type=number]{height:26px;border:1px solid #cdd3dc;border-radius:5px;background:#fff;font:12px Tajawal,sans-serif;padding:0 6px}.dg .dg-props button:hover{background:#efe7fd}.dg .dg-props button.on{background:#d9c6fb;border-color:#7d2ae8}
.dg .dg-props input[type=number]{width:54px}.dg .dg-props .dg-in{height:26px;border:1px solid #cdd3dc;border-radius:5px;width:120px;padding:0 6px;font:12px Tajawal,sans-serif}.dg .dg-sp{flex:1}
.dg .dg-sw2{display:inline-flex;gap:3px;align-items:center}.dg .dg-sw2 button{width:20px;height:20px;border-radius:50%;padding:0;border:2px solid #fff;box-shadow:0 0 0 1px #0004}.dg .dg-sw2 button.on{box-shadow:0 0 0 2px #7d2ae8}.dg .dg-sw2 input[type=color]{width:24px;height:24px;padding:0;border:0;background:none}
.dg .dg-al{display:inline-flex;gap:2px}.dg .dg-al button{padding:0 5px;min-width:24px}
.dg #dgtext{flex:1 1 100%;border:1px solid #cdd3dc;border-radius:6px;font:13px Tajawal,sans-serif;padding:4px 8px;resize:none;direction:rtl}
.dg .dg-cv{flex:1;min-height:0;overflow:auto;display:flex;padding:14px;background:#e4e7ee}.dg .dg-box{margin:auto;flex:none;position:relative;box-shadow:0 4px 20px #0003}
.dg .dg-st0{position:absolute;left:0;top:0;width:600px;height:1000px;transform-origin:0 0;overflow:hidden;direction:rtl;font-family:Tajawal,sans-serif;touch-action:none}
.dg .dg-el{position:absolute;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none}.dg .dg-el.on{outline:0}
.dg .dg-tx{white-space:pre-wrap;word-break:break-word;direction:rtl}.dg .dg-st{text-align:center}.dg .dg-pc{width:100%}.dg .dg-pc .r{display:flex;justify-content:space-between;font-size:16px;margin-bottom:6px}.dg .dg-pc .bar{height:14px;border-radius:7px;background:#dfe5ea;overflow:hidden;direction:rtl}.dg .dg-pc .bar i{display:block;height:100%;border-radius:7px}
.dg .dg-el svg{display:block}
.dg .dg-sel{position:absolute;border:calc(2px*var(--iz,1)) solid #7d2ae8;pointer-events:none;display:none;box-sizing:border-box;z-index:50}
.dg .dg-h{position:absolute;width:calc(14px*var(--iz,1));height:calc(14px*var(--iz,1));background:#fff;border:calc(2px*var(--iz,1)) solid #7d2ae8;border-radius:50%;pointer-events:auto;touch-action:none;margin:calc(-7px*var(--iz,1))}
.dg .dg-h[data-h=nw]{left:0;top:0;cursor:nwse-resize}.dg .dg-h[data-h=ne]{right:0;left:auto;top:0;margin-right:calc(-7px*var(--iz,1));margin-left:0;cursor:nesw-resize}.dg .dg-h[data-h=sw]{left:0;bottom:0;top:auto;margin-bottom:calc(-7px*var(--iz,1));margin-top:0;cursor:nesw-resize}.dg .dg-h[data-h=se]{right:0;bottom:0;left:auto;top:auto;margin:0 calc(-7px*var(--iz,1)) calc(-7px*var(--iz,1)) 0;cursor:nwse-resize}
.dg .dg-rot{position:absolute;left:50%;top:calc(-34px*var(--iz,1));width:calc(18px*var(--iz,1));height:calc(18px*var(--iz,1));margin-left:calc(-9px*var(--iz,1));background:#7d2ae8;border-radius:50%;pointer-events:auto;cursor:grab;touch-action:none}
.dg .dg-pgbar{flex:none;height:30px;background:#fff;border-top:1px solid #d9dde4;display:flex;align-items:center;justify-content:center;gap:10px;font-size:12.5px}.dg .dg-pgbar button{border:1px solid #cdd3dc;background:#fff;border-radius:5px;width:28px;height:22px}
` });
})();
