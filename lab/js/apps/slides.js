/* تطبيق: العروض التقديمية (يشبه مايكروسوفت باوربوينت) — شرائح، صور، أشكال، فيديو، انتقالات، حركات، وضع العرض
   واجهة التصحيح: LAB.slides  — تصميم: أ. فهد الشيخي */
(function () {
const { $, $$, el, AR } = LAB;
const toast = LAB.toast;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PL = () => (LAB.P && LAB.P.pics) || LAB.PICS;

const THEMES = [
  { n: 'أبيض', bg: '#ffffff', tc: '#1f3864', bc: '#222222', ac: '#2b579a' },
  { n: 'أزرق ملكي', bg: 'linear-gradient(135deg,#1e3a8a,#3b82f6)', tc: '#ffffff', bc: '#eaf1ff', ac: '#ffc000' },
  { n: 'أخضر', bg: 'linear-gradient(135deg,#e8f5e9,#c8e6c9)', tc: '#1b5e20', bc: '#1f3d22', ac: '#2e7d32' },
  { n: 'برتقالي', bg: 'linear-gradient(135deg,#fff3e0,#ffcc80)', tc: '#bf360c', bc: '#4e2a14', ac: '#e65100' },
  { n: 'داكن', bg: '#1e1e2e', tc: '#ffd54a', bc: '#eeeeee', ac: '#ffd54a' },
  { n: 'بحري', bg: 'linear-gradient(180deg,#e0f7fa,#80deea)', tc: '#006064', bc: '#00363a', ac: '#00838f' },
];
const BGS = ['#ffffff', '#fff2cc', '#e2efda', '#ddebf7', '#fce4d6', '#e4dfec', '#f2dcdb', '#d9f2f2', '#15445a', '#1e1e2e', 'linear-gradient(135deg,#ff9a9e,#fad0c4)', 'linear-gradient(135deg,#a1c4fd,#c2e9fb)'];
const FONTS = ['Tajawal', 'Arial', 'Tahoma', 'Times New Roman', 'Courier New', 'Amiri Quran'];
const SIZES = [12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 60];
const COLORS = ['#000000', '#7f7f7f', '#c00000', '#ff0000', '#ffc000', '#ffff00', '#92d050', '#00b050', '#00b0f0', '#0070c0', '#002060', '#7030a0', '#ffffff', '#f2dcdb', '#fde9d9', '#fff2cc', '#e2efda', '#ddebf7', '#e4dfec', '#d9e1f2', '#fce4d6', '#ededed', '#c6e0b4', '#bdd7ee'];
const TRANS = [['none', 'بلا', '▭'], ['fade', 'تلاشي', '◐'], ['push', 'دفع', '⇆'], ['wipe', 'مسح', '▤'], ['zoom', 'تكبير', '⤢'], ['flip', 'قلب', '⟲']];
const ANIMS = [['none', 'بلا', '▭'], ['appear', 'ظهور', '★'], ['fade', 'تلاشي', '◐'], ['fly', 'طيران', '➜'], ['zoom', 'تكبير', '⤢'], ['spin', 'دوران', '⟳'], ['bounce', 'ارتداد', '⤓']];
const TN = Object.fromEntries(TRANS.map(t => [t[0], t[1]])), AN = Object.fromEntries(ANIMS.map(t => [t[0], t[1]]));
const CLIPS = ['موج البحر', 'شروق الشمس', 'مدينة في الليل'];
const LAYOUTS = [['title', 'شريحة العنوان', '▀'], ['content', 'العنوان والمحتوى', '☰'], ['blank', 'فارغة', '▢']];
const SHAPES = [['rect', 'مستطيل'], ['round', 'مستطيل مستدير'], ['oval', 'شكل بيضاوي'], ['tri', 'مثلث'], ['star', 'نجمة'], ['arrow', 'سهم']];

/* ── مقاطع الفيديو الوهمية (SVG متحرك) ── */
function clipSVG(i, paused) {
  const o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" preserveAspectRatio="none" class="sl-clip" data-paused="${paused ? 1 : 0}">`;
  if (i === 0) return o + `<defs><linearGradient id="vg0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd3f7"/><stop offset="1" stop-color="#e3f6ff"/></linearGradient></defs><rect width="320" height="180" fill="url(#vg0)"/><circle cx="250" cy="42" r="20" fill="#ffd54a"><animate attributeName="cy" values="42;34;42" dur="5s" repeatCount="indefinite"/></circle><rect y="95" width="320" height="85" fill="#1e88e5"/><g><path d="M-40 110 q20 -12 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#fff" stroke-width="3" fill="none" opacity=".8"><animateTransform attributeName="transform" type="translate" values="0 0;40 0;0 0" dur="4s" repeatCount="indefinite"/></path><path d="M-40 135 q20 -12 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#bbdefb" stroke-width="3" fill="none"><animateTransform attributeName="transform" type="translate" values="40 0;0 0;40 0" dur="3.2s" repeatCount="indefinite"/></path></g><g><path d="M110 100 h60 l-10 18 h-40z" fill="#8d6e63"/><rect x="138" y="62" width="3" height="38" fill="#555"/><path d="M141 64 l24 30 h-24z" fill="#fff"/><animateTransform attributeName="transform" type="translate" values="0 0;80 -4;0 0" dur="10s" repeatCount="indefinite"/></g></svg>`;
  if (i === 1) return o + `<rect width="320" height="180" fill="#1a237e"><animate attributeName="fill" values="#1a237e;#ef6c00;#ffe0b2" dur="10s" repeatCount="indefinite"/></rect><circle cx="160" cy="170" r="28" fill="#fff59d"><animate attributeName="cy" values="170;70;60" dur="10s" repeatCount="indefinite"/><animate attributeName="r" values="22;30;34" dur="10s" repeatCount="indefinite"/></circle><path d="M0 150 Q80 110 160 140 T320 130 V180 H0Z" fill="#6d4c41"/><path d="M0 165 Q100 135 200 160 T320 150 V180 H0Z" fill="#4e342e"/></svg>`;
  return o + `<rect width="320" height="180" fill="#0d1b2a"/><circle cx="40" cy="40" r="14" fill="#fff8c4"><animate attributeName="cx" values="40;280;40" dur="10s" repeatCount="indefinite"/></circle><g fill="#fff"><circle cx="80" cy="25" r="1.8"><animate attributeName="opacity" values="1;.2;1" dur="1.6s" repeatCount="indefinite"/></circle><circle cx="170" cy="50" r="1.8"><animate attributeName="opacity" values=".2;1;.2" dur="1.2s" repeatCount="indefinite"/></circle><circle cx="240" cy="22" r="1.8"><animate attributeName="opacity" values="1;.3;1" dur="2s" repeatCount="indefinite"/></circle></g><g fill="#1b263b"><rect x="20" y="90" width="50" height="90"/><rect x="85" y="60" width="60" height="120"/><rect x="160" y="100" width="45" height="80"/><rect x="220" y="70" width="70" height="110"/></g><g fill="#ffd54a"><rect x="30" y="102" width="9" height="9"><animate attributeName="opacity" values="1;0;1" dur="3s" repeatCount="indefinite"/></rect><rect x="100" y="76" width="9" height="9"/><rect x="120" y="100" width="9" height="9"><animate attributeName="opacity" values="0;1;0" dur="2.4s" repeatCount="indefinite"/></rect><rect x="236" y="88" width="9" height="9"/><rect x="262" y="120" width="9" height="9"><animate attributeName="opacity" values="1;0;1" dur="2s" repeatCount="indefinite"/></rect></g><rect y="168" width="320" height="12" fill="#415a77"/><rect y="172" width="24" height="5" rx="2" fill="#ff7043"><animate attributeName="x" values="-30;330" dur="6s" repeatCount="indefinite"/></rect></svg>`;
}
function shapeSVG(k, fill) {
  const P = { rect: '<rect x="2" y="2" width="96" height="96"/>', round: '<rect x="2" y="2" width="96" height="96" rx="22"/>', oval: '<ellipse cx="50" cy="50" rx="48" ry="48"/>', tri: '<path d="M50 3 L97 97 H3Z"/>', star: '<path d="M50 3 L62 36 L97 38 L69 60 L79 95 L50 74 L21 95 L31 60 L3 38 L38 36Z"/>', arrow: '<path d="M3 36 H58 V10 L97 50 L58 90 V64 H3Z"/>' };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%"><g fill="${fill}" stroke="#ffffff55" stroke-width="1.5">${P[k] || P.rect}</g></svg>`;
}

/* ════════ الحالة ════════ */
let T = null, W0 = null, uid = 1;
const nid = () => 'e' + (uid++);
function mkEl(o) { return Object.assign({ id: nid(), anim: null }, o); }
function layoutEls(l) {
  if (l === 'title') return [mkEl({ type: 'text', role: 'title', x: 40, y: 100, w: 560, h: 80, ph: 'انقر لإضافة العنوان', html: '<div><br></div>', st: { size: 40, bold: 1, align: 'center' } }), mkEl({ type: 'text', role: 'sub', x: 80, y: 195, w: 480, h: 70, ph: 'انقر لإضافة العنوان الفرعي', html: '<div><br></div>', st: { size: 22, align: 'center' } })];
  if (l === 'content') return [mkEl({ type: 'text', role: 'title', x: 30, y: 18, w: 580, h: 62, ph: 'انقر لإضافة العنوان', html: '<div><br></div>', st: { size: 32, bold: 1, align: 'right' } }), mkEl({ type: 'text', role: 'body', x: 40, y: 96, w: 560, h: 240, ph: 'انقر لإضافة نص', html: '<div><br></div>', st: { size: 22, align: 'right' }, bullets: 1 })];
  return [];
}
function newSlide(l) { const els = layoutEls(l); els.forEach(e => { e.st0 = JSON.stringify(e.st); e.b0 = e.bullets ? 1 : 0; }); return { layout: l, bg: '', trans: 'none', els }; }
function ensure() {
  if (T && T.tok === LAB.seen) return T;
  const d = LAB.P ? LAB.st('slides_draft', null) : null;
  T = { tok: LAB.seen, slides: d && d.slides && d.slides.length ? d.slides : [newSlide('title')], cur: d && d.cur || 0, theme: d && d.theme || 0, doc: d && d.doc || null, dirty: !!(d && d.dirty), sel: null, undo: [], redo: [], ran: { trans: {}, anim: {} }, prev: { trans: {}, anim: {} }, show: { runs: 0, seen: {}, ended: 0 }, videoPlays: 0, themeChanged: !!(d && d.themeChanged), bgChanged: !!(d && d.bgChanged) };
  if (d) { let m = 0; T.slides.forEach(s => s.els.forEach(e => { const n = +String(e.id).slice(1); if (n > m) m = n; })); uid = Math.max(uid, m + 1); }
  return T;
}
const curS = () => ensure().slides[T.cur];
function persist() { if (!LAB.P) return; clearTimeout(persist.t); persist.t = setTimeout(() => LAB.st('slides_draft', { slides: T.slides, cur: T.cur, theme: T.theme, doc: T.doc, dirty: T.dirty, themeChanged: T.themeChanged, bgChanged: T.bgChanged }, 1), 120); }
function snap() { const t = ensure(); t.undo.push(JSON.stringify({ slides: t.slides, cur: t.cur, theme: t.theme })); if (t.undo.length > 50) t.undo.shift(); t.redo = []; }
function changed(full) { const t = ensure(); t.dirty = true; persist(); if (W0 && W0.refresh) W0.refresh(full !== false); LAB.check(); }
const plain = e => (e.html || '').replace(/<br\s*\/?>/g, ' ').replace(/<\/(div|p|li)>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
const hasFmt = e => e.type === 'text' && (/<(b|i|u|strong|em|font)\b|<span[^>]*style/i.test(e.html || '') || JSON.stringify(e.st || {}) !== e.st0 && e.st0 !== undefined || (e.bullets ? 1 : 0) !== (e.b0 || 0) || (e.st0 === undefined && Object.keys(e.st || {}).length > 0));

/* ════════ رسم الشريحة (تحرير / عرض) ════════ */
function tstyle(e) {
  const th = THEMES[T.theme], st = e.st || {}, role = e.role;
  const col = st.color || (role === 'title' ? th.tc : th.bc);
  return `font-size:${st.size || 20}px;font-weight:${st.bold ? 800 : 400};font-style:${st.italic ? 'italic' : 'normal'};text-decoration:${st.under ? 'underline' : 'none'};text-align:${st.align || 'right'};color:${col};font-family:'${st.font || 'Tajawal'}',Tajawal,sans-serif`;
}
function elDOM(e, mode) {
  const w = el('div', { class: 'sl-el sl-' + e.type, 'data-id': e.id }); w.style.cssText = `left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px`;
  if (e.type === 'text') {
    if (mode !== 'edit' && !plain(e)) return null;
    const t = el('div', { class: 'sl-tx' + (e.bullets ? ' sl-bul' : ''), 'data-ph': e.ph || 'انقر لإضافة نص' }); t.style.cssText = tstyle(e); t.innerHTML = e.html || '<div><br></div>';
    if (mode === 'edit') { t.contentEditable = 'true'; t.spellcheck = false; t.classList.toggle('empty', !plain(e)); }
    w.appendChild(t);
  } else if (e.type === 'img') { w.innerHTML = `<img src="${e.src}" alt="${esc(e.name || 'صورة')}" draggable="false">`; }
  else if (e.type === 'shape') w.innerHTML = shapeSVG(e.shape, e.fill || THEMES[T.theme].ac);
  else if (e.type === 'video') { w.innerHTML = clipSVG(e.clip || 0) + `<div class="sl-vc"><button class="sl-vp" data-vp title="تشغيل / إيقاف">▶</button><span class="sl-vt">0:00 / 0:10</span><i><b></b></i></div>`; }
  if (mode === 'edit') { w.insertAdjacentHTML('beforeend', '<div class="sl-grip" title="اسحب لنقل العنصر">✥</div><i class="sl-rs" title="تغيير الحجم"></i>'); if (e.anim) w.insertAdjacentHTML('beforeend', `<span class="sl-bdg" title="حركة: ${AN[e.anim.type]}">${AR(animOrder(e))}</span>`); }
  return w;
}
function slideDOM(sl, mode) {
  const d = el('div', { class: 'sl-slide' }); d.style.background = sl.bg || THEMES[T.theme].bg;
  sl.els.forEach(e => { const n = elDOM(e, mode); if (n) d.appendChild(n); });
  if (mode !== 'edit') $$('svg.sl-clip', d).forEach(s => { try { s.pauseAnimations(); } catch (x) {} });
  return d;
}
const animEls = sl => sl.els.filter(e => e.anim && e.anim.type !== 'none').sort((a, b) => (a.anim.order || 0) - (b.anim.order || 0));
const animOrder = e => { const sl = ensure().slides.find(s => s.els.includes(e)); return sl ? animEls(sl).indexOf(e) + 1 : 1; };

/* ── حركات الانتقال والحركة ── */
const TRK = {
  fade: [[{ opacity: 0 }, { opacity: 1 }], 700],
  push: [[{ transform: 'translateX(-100%)' }, { transform: 'translateX(0)' }], 700],
  wipe: [[{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], 800],
  zoom: [[{ transform: 'scale(.15)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 750],
  flip: [[{ transform: 'perspective(900px) rotateY(90deg)', opacity: 0 }, { transform: 'perspective(900px) rotateY(0)', opacity: 1 }], 800],
};
function playTrans(type, layer, old) {
  const k = TRK[type]; if (!k) return Promise.resolve();
  const a = layer.animate(k[0], { duration: k[1], easing: 'ease-in-out', fill: 'both' });
  if (type === 'push' && old) old.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], { duration: k[1], easing: 'ease-in-out', fill: 'both' });
  return a.finished.catch(() => {}).then(() => { try { a.cancel(); } catch (x) {} });
}
const AK = {
  fade: [[{ opacity: 0 }, { opacity: 1 }], 600], fly: [[{ transform: 'translateX(420px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], 700],
  zoom: [[{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 600], spin: [[{ transform: 'rotate(-540deg) scale(0)', opacity: 0 }, { transform: 'rotate(0) scale(1)', opacity: 1 }], 800],
  bounce: [[{ transform: 'translateY(-260px)', opacity: 0, offset: 0 }, { transform: 'translateY(0)', opacity: 1, offset: .5 }, { transform: 'translateY(-50px)', offset: .68 }, { transform: 'translateY(0)', offset: .84 }, { transform: 'translateY(-14px)', offset: .93 }, { transform: 'translateY(0)', offset: 1 }], 900],
  appear: [[{ opacity: 0 }, { opacity: 1 }], 20],
};
function playAnim(node, type) { const k = AK[type]; node.style.opacity = '1'; if (!k) return Promise.resolve(); const a = node.animate(k[0], { duration: k[1], easing: 'ease-out' }); return a.finished.catch(() => {}); }

/* ════════ النافذة ════════ */
function openSlides(W, file) {
  ensure(); W0 = W; W.el.classList.add('slw');
  const B = (act, ic, lb, tip, extra = '') => `<button class="sl-b" data-act="${act}" title="${tip || lb}" ${extra}><span class="sl-i">${ic}</span><span class="sl-l">${lb}</span></button>`;
  const pal = act => `<div class="sl-pal">${COLORS.map(c => `<button style="background:${c}" data-act="${act}" data-v="${c}"></button>`).join('')}</div>`;
  W.body.innerHTML = `
  <div class="sl-tabs"><button class="file" data-t="file">ملف</button><button class="on" data-t="home">الصفحة الرئيسية</button><button data-t="insert">إدراج</button><button data-t="design">تصميم</button><button data-t="trans">انتقالات</button><button data-t="anim">حركات</button><button data-t="show">عرض الشرائح</button></div>
  <div class="sl-rib" data-r="home">
    <div class="sl-g"><div class="sl-gin"><span class="sl-ddw"><button class="sl-b big" data-dd="ddNew" id="sNew" title="شريحة جديدة"><span class="sl-i">➕</span><span class="sl-l">شريحة جديدة ▾</span></button><div class="sl-dd" id="ddNew"><b>التخطيط</b>${LAYOUTS.map(l => `<button class="sl-dl" data-act="newSlide" data-v="${l[0]}" id="nl-${l[0]}"><span style="font-size:16px">${l[2]}</span> ${l[1]}</button>`).join('')}</div></span><div class="sl-col">${B('dupSlide', '⧉', 'تكرار', 'تكرار الشريحة')}${B('delSlide', '🗑', 'حذف الشريحة', 'حذف الشريحة الحالية', 'id="sDelSlide"')}</div></div><div class="sl-gn">الشرائح</div></div>
    <div class="sl-g"><div class="sl-gin"><div class="sl-col"><div class="sl-row"><select class="sl-sel" id="sFont" style="width:116px" title="الخط">${FONTS.map(f => `<option style="font-family:'${f}'">${f}</option>`).join('')}</select><select class="sl-sel" id="sSize" style="width:54px" title="حجم الخط">${SIZES.map(s => `<option ${s === 20 ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
      <div class="sl-row">${B('bold', '<b>B</b>', 'غامق', 'غامق (Ctrl+B)', 'id="sBold"')}${B('italic', '<i style="font-family:serif">I</i>', 'مائل', 'مائل', 'id="sItalic"')}${B('under', '<u>U</u>', 'تسطير', 'تسطير')}
      <span class="sl-ddw"><button class="sl-b" data-dd="ddCol" id="sColor" title="لون الخط"><span class="sl-i"><b style="font-family:serif">A</b></span><span class="sl-l">اللون</span><span class="sl-clr" style="background:#c00000"></span></button><div class="sl-dd" id="ddCol"><b>لون الخط</b>${pal('color')}</div></span></div></div></div><div class="sl-gn">خط</div></div>
    <div class="sl-g"><div class="sl-gin"><div class="sl-col"><div class="sl-row">${B('bullets', '⁝☰', 'تعداد نقطي', 'تعداد نقطي', 'id="sBullets"')}${B('alR', '⫸', 'يمين', 'محاذاة لليمين')}${B('alC', '≡', 'توسيط', 'توسيط', 'id="sAlC"')}${B('alL', '⫷', 'يسار', 'محاذاة لليسار')}</div></div></div><div class="sl-gn">فقرة</div></div>
    <div class="sl-g"><div class="sl-gin"><div class="sl-col"><div class="sl-row">${B('delEl', '✕', 'حذف العنصر', 'حذف العنصر المحدد', 'id="sDelEl"')}${B('undo', '↶', 'تراجع', 'تراجع')}${B('redo', '↷', 'إعادة', 'إعادة')}</div></div></div><div class="sl-gn">تحرير</div></div>
  </div>
  <div class="sl-rib" data-r="insert" style="display:none">
    <div class="sl-g"><div class="sl-gin">${B('picDlg', '🖼️', 'صور', 'إدراج صورة', 'id="sPic"').replace('class="sl-b"', 'class="sl-b big"')}${B('vidDlg', '🎬', 'فيديو', 'إدراج مقطع فيديو', 'id="sVid"').replace('class="sl-b"', 'class="sl-b big"')}</div><div class="sl-gn">وسائط</div></div>
    <div class="sl-g"><div class="sl-gin"><span class="sl-ddw"><button class="sl-b big" data-dd="ddShape" id="sShape" title="أشكال"><span class="sl-i">⬟</span><span class="sl-l">أشكال ▾</span></button><div class="sl-dd" id="ddShape"><b>الأشكال</b>${SHAPES.map(s => `<button class="sl-dl" data-act="shape" data-v="${s[0]}">${s[1]}</button>`).join('')}</div></span></div><div class="sl-gn">رسومات</div></div>
    <div class="sl-g"><div class="sl-gin">${B('textbox', '🅰', 'مربع نص', 'إدراج مربع نص', 'id="sTextBox"').replace('class="sl-b"', 'class="sl-b big"')}</div><div class="sl-gn">نص</div></div>
  </div>
  <div class="sl-rib" data-r="design" style="display:none">
    <div class="sl-g"><div class="sl-gin" id="sThemes">${THEMES.map((t, i) => `<button class="sl-th" data-act="theme" data-v="${i}" title="${t.n}"><span style="background:${t.bg}"><b style="color:${t.tc}">أ ب</b></span><em>${t.n}</em></button>`).join('')}</div><div class="sl-gn">السمات</div></div>
    <div class="sl-g"><div class="sl-gin"><span class="sl-ddw"><button class="sl-b big" data-dd="ddBg" id="sBg" title="تنسيق الخلفية"><span class="sl-i">🎨</span><span class="sl-l">تنسيق الخلفية ▾</span></button><div class="sl-dd" id="ddBg" style="width:190px"><b>خلفية الشريحة</b><div class="sl-pal">${BGS.map(c => `<button style="background:${c}" data-act="bg" data-v="${c}"></button>`).join('')}</div><button class="sl-dl" data-act="bg" data-v="">↺ إعادة خلفية السمة</button></div></span></div><div class="sl-gn">تخصيص</div></div>
  </div>
  <div class="sl-rib" data-r="trans" style="display:none">
    <div class="sl-g"><div class="sl-gin" id="sTrans">${TRANS.map(t => `<button class="sl-th sl-tt" data-act="trans" data-v="${t[0]}" title="${t[1]}" id="tr-${t[0]}"><span><b>${t[2]}</b></span><em>${t[1]}</em></button>`).join('')}</div><div class="sl-gn">الانتقال إلى هذه الشريحة</div></div>
    <div class="sl-g"><div class="sl-gin">${B('prevTrans', '▶', 'معاينة', 'معاينة الانتقال', 'id="sPrevT"').replace('class="sl-b"', 'class="sl-b big"')}${B('transAll', '⧉', 'تطبيق على الكل', 'تطبيق الانتقال على كل الشرائح', 'id="sTransAll"').replace('class="sl-b"', 'class="sl-b big"')}</div><div class="sl-gn">المعاينة</div></div>
  </div>
  <div class="sl-rib" data-r="anim" style="display:none">
    <div class="sl-g"><div class="sl-gin" id="sAnims">${ANIMS.map(t => `<button class="sl-th sl-tt" data-act="anim" data-v="${t[0]}" title="${t[1]}" id="an-${t[0]}"><span><b>${t[2]}</b></span><em>${t[1]}</em></button>`).join('')}</div><div class="sl-gn">تأثير حركة للعنصر المحدد</div></div>
    <div class="sl-g"><div class="sl-gin">${B('prevAnim', '▶', 'معاينة', 'معاينة الحركة', 'id="sPrevA"').replace('class="sl-b"', 'class="sl-b big"')}<div style="font-size:12px;color:#555;max-width:200px;line-height:1.6">حدّد عنصرًا في الشريحة (نصًّا أو صورة) ثم اختر التأثير. تظهر الحركة في عرض الشرائح.</div></div><div class="sl-gn">معاينة</div></div>
  </div>
  <div class="sl-rib" data-r="show" style="display:none">
    <div class="sl-g"><div class="sl-gin">${B('showStart', '🖥️', 'من البداية', 'بدء عرض الشرائح من الشريحة الأولى (F5)', 'id="sShowStart"').replace('class="sl-b"', 'class="sl-b big"')}${B('showCur', '▶', 'من الشريحة الحالية', 'بدء العرض من الشريحة الحالية', 'id="sShowCur"').replace('class="sl-b"', 'class="sl-b big"')}</div><div class="sl-gn">بدء عرض الشرائح</div></div>
    <div class="sl-g"><div class="sl-gin" style="font-size:12px;color:#555;max-width:380px;line-height:1.7">أثناء العرض: اضغط على الشاشة أو السهم ← للانتقال (وتشغيل الحركة التالية)، والسهم → للرجوع، و<b>Esc</b> للخروج.</div><div class="sl-gn">تعليمات</div></div>
  </div>
  <div class="sl-main"><div class="sl-thumbs" id="sThumbs"></div><div class="sl-canvas" id="sCanvas"><div class="sl-stagew"><div class="sl-stage" id="sStage"></div></div></div></div>
  <div class="sl-sbar"><span id="sPos">شريحة ١ من ١</span><span id="sThName"></span><span style="flex:1"></span><span id="sHint">انقر على النص لتحريره</span></div>
  <div class="sl-bs" id="sBs"><div class="sl-bsnav"><button data-act="bsBack">→ رجوع</button><button class="on">حفظ باسم</button><button data-act="newPres">جديد</button></div>
    <div class="sl-bsm"><h2>حفظ باسم</h2><div class="sl-fld"><label>المكان</label><div class="sl-ro">📄 هذا الكمبيوتر ‹ المستندات</div></div><div class="sl-fld"><label for="sFnm">اسم الملف</label><input id="sFnm" value="عرض تقديمي1"></div><div class="sl-fld"><label>نوع الملف</label><div class="sl-ro">عرض تقديمي PowerPoint (‎*.pptx)</div></div>
    <div style="display:flex;gap:10px"><button class="sl-pb" id="sBtnSave" data-act="save">💾 حفظ</button></div><p style="font-size:13px;color:#666;margin-top:24px">💡 اختر اسمًا يدل على موضوع العرض، مثل: «مكاني المفضل».</p></div></div>`;
  const stage = $('#sStage', W.body), thumbs = $('#sThumbs', W.body);
  const scl = () => LAB.scaleNow();
  let savedRange = null;
  W.showTab = t => { const b = $(`.sl-tabs [data-t="${t}"]`, W.body); if (b) b.click(); };
  const sl = () => T.slides[T.cur];
  const selEl = () => sl().els.find(e => e.id === T.sel);
  const setTitle = () => { W.title.textContent = (T.doc ? T.doc.name : 'عرض تقديمي1') + (T.dirty ? ' •' : '') + ' - PowerPoint'; };

  /* ── رسم المحرر ── */
  function renderStage() {
    const d = slideDOM(sl(), 'edit'); stage.innerHTML = ''; stage.style.background = d.style.background; while (d.firstChild) stage.appendChild(d.firstChild);
    if (T.sel && !sl().els.some(e => e.id === T.sel)) T.sel = null;
    $$('.sl-el', stage).forEach(n => { const e = sl().els.find(x => x.id === n.dataset.id); n.classList.toggle('on', e.id === T.sel); wire(n, e); });
    $$('svg.sl-clip', stage).forEach(s => { try { s.pauseAnimations(); } catch (x) {} });
  }
  function renderThumbs() {
    thumbs.innerHTML = '';
    T.slides.forEach((s, i) => { const d = el('div', { class: 'sl-thumb' + (i === T.cur ? ' on' : ''), 'data-i': i, title: 'الشريحة ' + (i + 1) }); const v = el('div', { class: 'sl-tv' }); const sd = slideDOM(s, 'static'); v.appendChild(sd); d.appendChild(el('span', { class: 'sl-tn' }, AR(i + 1) + ((s.trans && s.trans !== 'none') || animEls(s).length ? ' <i title="فيها انتقال أو حركة">★</i>' : ''))); d.appendChild(v); d.onclick = () => { commitText(); T.cur = i; T.sel = null; persist(); W.refresh(true); }; thumbs.appendChild(d); });
  }
  function updateUI() {
    $('#sPos', W.body).textContent = `شريحة ${AR(T.cur + 1)} من ${AR(T.slides.length)}`; $('#sThName', W.body).textContent = 'السمة: ' + THEMES[T.theme].n; setTitle();
    $$('#sTrans .sl-th', W.body).forEach(b => b.classList.toggle('on', b.dataset.v === (sl().trans || 'none')));
    const e = selEl(); $$('#sAnims .sl-th', W.body).forEach(b => b.classList.toggle('on', !!e && b.dataset.v === (e.anim ? e.anim.type : 'none')));
    $$('#sThemes .sl-th', W.body).forEach(b => b.classList.toggle('on', +b.dataset.v === T.theme));
    $('#sBold', W.body).classList.toggle('on', !!(e && e.st && e.st.bold)); $('#sItalic', W.body).classList.toggle('on', !!(e && e.st && e.st.italic)); $('#sBullets', W.body).classList.toggle('on', !!(e && e.bullets));
    if (e && e.type === 'text') { $('#sSize', W.body).value = String((e.st && e.st.size) || 20); $('#sFont', W.body).value = (e.st && e.st.font) || 'Tajawal'; }
  }
  W.refresh = (full) => { if (full) { renderStage(); } renderThumbs(); updateUI(); };

  /* ── ربط عنصر ── */
  function wire(n, e) {
    const tx = $('.sl-tx', n);
    if (tx) {
      tx.addEventListener('focus', () => { try { document.execCommand('styleWithCSS', false, true); document.execCommand('defaultParagraphSeparator', false, 'div'); } catch (x) {} if (T.sel !== e.id) selectEl(e.id, true); if (T.lastSnap !== e.id) { snap(); T.lastSnap = e.id; } });
      tx.addEventListener('input', () => { e.html = tx.innerHTML; tx.classList.toggle('empty', !plain(e)); T.dirty = true; persist(); setTitle(); clearTimeout(tx._t); tx._t = setTimeout(() => { renderThumbs(); LAB.check(); }, 200); LAB.check(); });
      tx.addEventListener('keydown', ev => { if (ev.key === 'Escape') { tx.blur(); } });
    }
    const vp = $('[data-vp]', n); if (vp) { const svg = $('svg', n), lbl = $('.sl-vt', n), bar = $('.sl-vc i b', n); let iv = null; vp.onclick = ev => { ev.stopPropagation(); const playing = vp.dataset.on === '1'; if (playing) { svg.pauseAnimations(); vp.textContent = '▶'; vp.dataset.on = '0'; clearInterval(iv); } else { svg.unpauseAnimations(); vp.textContent = '⏸'; vp.dataset.on = '1'; T.videoPlays++; LAB.event('video:play'); iv = setInterval(() => { if (!document.body.contains(n)) return clearInterval(iv); const t = svg.getCurrentTime() % 10; lbl.textContent = '0:0' + Math.floor(t) + ' / 0:10'; bar.style.width = t * 10 + '%'; }, 250); } }; vp.onpointerdown = ev => ev.stopPropagation(); }
  }
  function selectEl(id, noFocus) { T.sel = id; $$('.sl-el', stage).forEach(n => n.classList.toggle('on', n.dataset.id === id)); updateUI(); const e = selEl(); $('#sHint', W.body).textContent = e ? (e.type === 'text' ? 'اكتب في المربع — واسحب ✥ لنقله' : 'اسحب العنصر لنقله، والزاوية لتغيير الحجم') : 'انقر على النص لتحريره'; }
  function commitText() { const a = document.activeElement; if (a && a.classList && a.classList.contains('sl-tx')) a.blur(); }

  /* ── سحب وتغيير حجم ── */
  stage.addEventListener('pointerdown', ev => {
    const n = ev.target.closest('.sl-el');
    if (!n) { if (T.sel) { commitText(); selectEl(null); } return; }
    const e = sl().els.find(x => x.id === n.dataset.id); if (!e) return;
    if (T.sel !== e.id) selectEl(e.id);
    const rs = ev.target.closest('.sl-rs'), gr = ev.target.closest('.sl-grip');
    if (ev.target.closest('.sl-vc')) return;
    if (e.type === 'text' && !rs && !gr) return; // التحرير العادي داخل النص
    ev.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const k = scl(), x0 = ev.clientX, y0 = ev.clientY, a = e.x, b = e.y, w0 = e.w, h0 = e.h; let moved = false;
    const mv = m => { const dx = (m.clientX - x0) / k, dy = (m.clientY - y0) / k; if (!moved && Math.hypot(dx, dy) < 2) return; if (!moved) { snap(); moved = true; } if (rs) { e.w = Math.max(30, Math.round(w0 + dx)); e.h = Math.max(24, Math.round(h0 + dy)); } else { e.x = Math.round(Math.min(600, Math.max(-e.w + 40, a + dx))); e.y = Math.round(Math.min(330, Math.max(0, b + dy))); } n.style.left = e.x + 'px'; n.style.top = e.y + 'px'; n.style.width = e.w + 'px'; n.style.height = e.h + 'px'; };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); if (moved) { changed(false); renderThumbs(); } };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  });
  document.addEventListener('selectionchange', () => { if (!W0 || !stage.isConnected) return; const s = getSelection(); if (s.rangeCount && stage.contains(s.anchorNode)) savedRange = s.getRangeAt(0).cloneRange(); });
  stage.addEventListener('keydown', ev => { if ((ev.key === 'Delete') && T.sel && !(ev.target.classList && ev.target.classList.contains('sl-tx'))) { doAct('delEl'); } });
  stage.tabIndex = 0;
  const onKey = ev => { if (!W0 || !W.el.isConnected) return; if (ev.key === 'F5' && W.el.contains(document.activeElement)) { ev.preventDefault(); showFrom(ev.shiftKey ? T.cur : 0); } };
  document.addEventListener('keydown', onKey);

  /* ── التنسيق ── */
  function selText() { const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return null; const n = s.anchorNode && (s.anchorNode.nodeType === 3 ? s.anchorNode.parentElement : s.anchorNode); const tx = n && n.closest && n.closest('.sl-tx'); return tx && stage.contains(tx) ? tx : null; }
  function boxPatch(fn) { const e = selEl(); if (!e || e.type !== 'text') return toast('حدّد مربع نص أولًا (انقر داخله)'); snap(); e.st = e.st || {}; fn(e); changed(true); }
  function inline(cmd, val) { const tx = selText(); if (!tx) return false; try { document.execCommand(cmd, false, val); } catch (x) { return false; } const e = sl().els.find(x => x.id === tx.closest('.sl-el').dataset.id); if (e) { $$('font', tx).forEach(f => { const s = el('span'); if (f.color) s.style.color = f.color; if (f.face) s.style.fontFamily = f.face; while (f.firstChild) s.appendChild(f.firstChild); f.replaceWith(s); }); e.html = tx.innerHTML; T.dirty = true; persist(); renderThumbs(); LAB.check(); } return true; }
  function inlineSize(pt) { const tx = selText(); if (!tx) return false; document.execCommand('fontSize', false, '7'); $$('font[size="7"]', tx).forEach(f => { const s = el('span'); s.style.fontSize = pt + 'px'; while (f.firstChild) s.appendChild(f.firstChild); f.replaceWith(s); }); $$('[style*="xxx-large"]', tx).forEach(x => x.style.fontSize = pt + 'px'); const e = sl().els.find(x => x.id === tx.closest('.sl-el').dataset.id); e.html = tx.innerHTML; T.dirty = true; persist(); renderThumbs(); LAB.check(); return true; }
  function restoreSel() { if (savedRange) { const s = getSelection(); s.removeAllRanges(); s.addRange(savedRange); } }
  $('#sFont', W.body).onchange = ev => { restoreSel(); if (!inline('fontName', ev.target.value)) boxPatch(e => e.st.font = ev.target.value); };
  $('#sSize', W.body).onchange = ev => { restoreSel(); const n = +ev.target.value; if (!inlineSize(n)) boxPatch(e => e.st.size = n); };

  /* ── أوامر ── */
  const addEl = o => { snap(); const e = mkEl(o); if (e.type === 'text') { e.st0 = JSON.stringify(e.st || {}); e.b0 = e.bullets ? 1 : 0; } sl().els.push(e); T.sel = e.id; changed(true); return e; };
  function gotoSlide(i) { T.cur = i; T.sel = null; }
  const A = {
    newSlide: l => { snap(); T.slides.splice(T.cur + 1, 0, newSlide(l)); gotoSlide(T.cur + 1); changed(true); LAB.event('slide:new'); },
    dupSlide: () => { snap(); const c = JSON.parse(JSON.stringify(sl())); c.els.forEach(e => e.id = nid()); T.slides.splice(T.cur + 1, 0, c); gotoSlide(T.cur + 1); changed(true); },
    delSlide: () => { if (T.slides.length < 2) return toast('لا يمكن حذف الشريحة الوحيدة'); snap(); T.slides.splice(T.cur, 1); gotoSlide(Math.min(T.cur, T.slides.length - 1)); changed(true); },
    bold: () => { if (!inline('bold')) boxPatch(e => e.st.bold = e.st.bold ? 0 : 1); }, italic: () => { if (!inline('italic')) boxPatch(e => e.st.italic = e.st.italic ? 0 : 1); }, under: () => { if (!inline('underline')) boxPatch(e => e.st.under = e.st.under ? 0 : 1); },
    color: v => { restoreSel(); if (!inline('foreColor', v)) boxPatch(e => e.st.color = v); $('#sColor .sl-clr', W.body).style.background = v; },
    bullets: () => boxPatch(e => e.bullets = e.bullets ? 0 : 1), alR: () => boxPatch(e => e.st.align = 'right'), alC: () => boxPatch(e => e.st.align = 'center'), alL: () => boxPatch(e => e.st.align = 'left'),
    delEl: () => { const e = selEl(); if (!e) return toast('حدّد عنصرًا أولًا'); snap(); sl().els = sl().els.filter(x => x !== e); T.sel = null; changed(true); },
    undo: () => { if (!T.undo.length) return; T.redo.push(JSON.stringify({ slides: T.slides, cur: T.cur, theme: T.theme })); const o = JSON.parse(T.undo.pop()); T.slides = o.slides; T.cur = Math.min(o.cur, o.slides.length - 1); T.theme = o.theme; T.sel = null; T.lastSnap = null; changed(true); },
    redo: () => { if (!T.redo.length) return; T.undo.push(JSON.stringify({ slides: T.slides, cur: T.cur, theme: T.theme })); const o = JSON.parse(T.redo.pop()); T.slides = o.slides; T.cur = Math.min(o.cur, o.slides.length - 1); T.theme = o.theme; T.sel = null; T.lastSnap = null; changed(true); },
    picDlg: () => LAB.modal(`<h2>🖼️ إدراج صورة</h2><p style="font-size:14px;margin-top:0">اختر الصورة التي تريد إضافتها إلى الشريحة:</p><div class="picgrid">${PL().map((p, i) => `<figure data-pic="${i}"><img src="${p[1]}" alt="${esc(p[0])}"><figcaption>${esc(p[0])}</figcaption></figure>`).join('')}</div><div style="text-align:left;margin-top:12px"><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`),
    vidDlg: () => LAB.modal(`<h2>🎬 إدراج فيديو</h2><p style="font-size:14px;margin-top:0">اختر مقطع الفيديو:</p><div class="picgrid">${CLIPS.map((c, i) => `<figure data-clip="${i}"><div style="aspect-ratio:16/9;background:#000">${clipSVG(i, true).replace('<svg ', '<svg style="width:100%;height:100%;display:block" ')}</div><figcaption>${c}.mp4</figcaption></figure>`).join('')}</div><div style="text-align:left;margin-top:12px"><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`),
    shape: k => { const e = addEl({ type: 'shape', shape: k, x: 240 + Math.floor(Math.random() * 40), y: 130, w: 120, h: 100, fill: '' }); LAB.event('shape'); },
    textbox: () => { addEl({ type: 'text', x: 200, y: 140, w: 240, h: 60, ph: 'اكتب هنا', html: '<div><br></div>', st: { size: 22, align: 'right' } }); LAB.event('textbox'); setTimeout(() => { const n = $(`.sl-el[data-id="${T.sel}"] .sl-tx`, stage); n && n.focus(); }, 30); },
    theme: v => { snap(); T.theme = +v; T.themeChanged = true; changed(true); LAB.event('theme'); },
    bg: v => { snap(); sl().bg = v; if (v) T.bgChanged = true; changed(true); LAB.event('bg'); },
    trans: v => { snap(); sl().trans = v; changed(false); LAB.event('trans:set'); },
    transAll: () => { snap(); T.slides.forEach(s => s.trans = sl().trans); changed(false); toast('✔ تم تطبيق الانتقال على كل الشرائح'); },
    anim: v => { const e = selEl(); if (!e) return toast('حدّد عنصرًا في الشريحة أولًا (انقر عليه)'); snap(); if (v === 'none') e.anim = null; else { const mx = Math.max(0, ...sl().els.map(x => x.anim && x.anim.order || 0)); e.anim = { type: v, order: e.anim ? e.anim.order : mx + 1 }; } changed(true); LAB.event('anim:set'); if (v !== 'none') previewAnim(true); },
    prevTrans: () => { previewTrans(); }, prevAnim: () => previewAnim(), showStart: () => showFrom(0), showCur: () => showFrom(T.cur),
    save: () => save(), bsBack: () => bs(false),
    newPres: () => { if (T.dirty && !confirm('هل تريد بدء عرض جديد؟ ستفقد التغييرات غير المحفوظة.')) return; T.slides = [newSlide('title')]; T.cur = 0; T.doc = null; T.dirty = false; T.theme = 0; T.sel = null; bs(false); changed(true); T.dirty = false; setTitle(); },
  };
  function doAct(a, v) { const f = A[a]; if (f) f(v); }
  W.body.addEventListener('mousedown', ev => { if (ev.target.closest('.sl-b,.sl-dl,.sl-pal button,.sl-th,.sl-tabs button')) ev.preventDefault(); if (!ev.target.closest('.sl-dd,[data-dd]')) $$('.sl-dd', W.body).forEach(x => x.classList.remove('on')); });
  W.body.addEventListener('click', ev => {
    const dd = ev.target.closest('[data-dd]'); if (dd) { ev.stopPropagation(); const d = $('#' + dd.dataset.dd, W.body), on = d.classList.contains('on'); $$('.sl-dd', W.body).forEach(x => x.classList.remove('on')); if (!on) d.classList.add('on'); return; }
    const b = ev.target.closest('[data-act]'); if (!b) return; $$('.sl-dd', W.body).forEach(x => x.classList.remove('on')); doAct(b.dataset.act, b.dataset.v);
  });
  $('#mbox').addEventListener('click', mbClick); function mbClick(ev) { if (!W0 || W0 !== W) return; const p = ev.target.closest('[data-pic]'), c = ev.target.closest('[data-clip]'); if (p && $('#mbox').contains(p) && $('#mbox').querySelector('.picgrid') && !c && $('#mbox h2') && /صورة/.test($('#mbox h2').textContent)) { const i = +p.dataset.pic, pic = PL()[i]; LAB.modal(); addEl({ type: 'img', src: pic[1], name: pic[0], x: 230, y: 110, w: 200, h: 150 }); LAB.event('pic'); } else if (c && /فيديو/.test($('#mbox h2').textContent)) { const i = +c.dataset.clip; LAB.modal(); addEl({ type: 'video', clip: i, name: CLIPS[i], x: 200, y: 90, w: 240, h: 150 }); LAB.event('video'); } }
  W.onMbox = mbClick;
  $$('.sl-tabs button', W.body).forEach(b => b.onclick = () => { if (b.dataset.t === 'file') return bs(true); commitText(); $$('.sl-tabs button', W.body).forEach(x => x.classList.toggle('on', x === b)); $$('.sl-rib', W.body).forEach(r => r.style.display = r.dataset.r === b.dataset.t ? '' : 'none'); LAB.event('tab:' + b.dataset.t); });
  function bs(on) { const b = $('#sBs', W.body); b.classList.toggle('on', !!on); if (on) { commitText(); const i = $('#sFnm', W.body); i.value = T.doc ? T.doc.name : 'عرض تقديمي1'; setTimeout(() => { i.focus(); i.select(); }, 50); LAB.event('file'); } }
  function save() { const nm = $('#sFnm', W.body).value.trim().replace(/[\/:*?"<>|]/g, ''); if (!nm) return toast('اكتب اسمًا للملف'); LAB.fs.save({ name: nm, ext: 'pptx', app: 'slides', slides: JSON.parse(JSON.stringify(T.slides)), theme: T.theme }); T.doc = { name: nm }; T.dirty = false; persist(); setTitle(); bs(false); toast('✔ تم حفظ «' + nm + '» في المستندات'); LAB.beep(880, .1); LAB.check(); }
  W.onArg = f => loadFile(f);
  function loadFile(f) { const x = LAB.fs.get(f.name, 'pptx'); if (!x || !x.slides) return; if (T.dirty && !confirm('لم تحفظ التغييرات. هل تريد فتح الملف؟')) return; snap(); T.slides = JSON.parse(JSON.stringify(x.slides)); T.theme = x.theme || 0; T.cur = 0; T.sel = null; T.doc = { name: x.name }; W.refresh(true); T.dirty = false; persist(); setTitle(); LAB.check(); }
  W.onClose = () => { commitText(); if (T.dirty && !confirm('لم تحفظ التغييرات. هل تريد إغلاق باوربوينت دون حفظ؟')) return false; document.removeEventListener('keydown', onKey); W0 = null; };

  /* ── معاينات ── */
  function previewTrans() {
    const t = sl().trans; if (!t || t === 'none') return toast('اختر انتقالًا أولًا');
    T.prev.trans[t] = (T.prev.trans[t] || 0) + 1; LAB.event('trans:preview');
    const box = el('div', { class: 'sl-clipbox' }); stage.parentNode.appendChild(box);
    const old = el('div', { class: 'sl-slide' }); old.style.background = '#000'; box.appendChild(old);
    const ghost = slideDOM(sl(), 'static'); box.appendChild(ghost);
    playTrans(t, ghost, null).then(() => { box.remove(); });
  }
  function previewAnim(auto) { const e = selEl(); if (!e || !e.anim) return auto ? null : toast('حدّد عنصرًا فيه حركة'); const n = $(`.sl-el[data-id="${e.id}"]`, stage); if (!n) return; T.prev.anim[e.anim.type] = (T.prev.anim[e.anim.type] || 0) + 1; LAB.event('anim:preview'); playAnim(n, e.anim.type); }

  /* ── وضع العرض ── */
  function showFrom(i) {
    commitText(); const tx = T.slides; let idx = i, P = { step: 0, busy: false, ended: false }; T.show.runs++; LAB.event('show');
    const scr = $('#screen'), ov = el('div', { class: 'sl-pres', tabindex: '0' }), ws = Math.min(1312 / 640, 784 / 360), host = el('div', { class: 'sl-pw' });
    host.style.cssText = `width:640px;height:360px;transform:scale(${ws});left:${(1312 - 640 * ws) / 2}px;top:${(784 - 360 * ws) / 2}px`;
    ov.appendChild(host); ov.insertAdjacentHTML('beforeend', `<div class="sl-pbar"><button data-p="prev" title="السابق">❯</button><span id="sPn"></span><button data-p="next" title="التالي">❮</button><button data-p="esc" title="إنهاء العرض (Esc)">✕ إنهاء</button></div><div class="sl-pend" style="display:none">انتهى عرض الشرائح — انقر للخروج</div>`);
    scr.appendChild(ov); ov.focus();
    let cur = null;
    const setN = () => { $('#sPn', ov).textContent = AR(idx + 1) + ' / ' + AR(tx.length); };
    function enter(n, dir) {
      idx = n; P.step = 0; P.busy = true; setN(); T.show.seen[n] = 1;
      const s = tx[n], layer = slideDOM(s, 'static'); layer.classList.add('sl-layer'); const old = cur; host.appendChild(layer); cur = layer;
      animEls(s).forEach(e => { const nd = $(`.sl-el[data-id="${e.id}"]`, layer); if (nd) nd.style.opacity = '0'; });
      $$('svg.sl-clip', layer).forEach(v => { try { v.unpauseAnimations(); } catch (x) {} T.videoPlays++; });
      const t = dir > 0 ? s.trans : 'none';
      const fin = () => { if (old) old.remove(); P.busy = false; };
      if (t && t !== 'none') { T.ran.trans[t] = (T.ran.trans[t] || 0) + 1; LAB.event('trans:played'); playTrans(t, layer, old).then(fin); } else fin();
    }
    function next() {
      if (P.busy) return; if (P.ended) return exit();
      const s = tx[idx], list = animEls(s).filter(e => $(`.sl-el[data-id="${e.id}"]`, cur));
      if (P.step < list.length) { const e = list[P.step++]; const nd = $(`.sl-el[data-id="${e.id}"]`, cur); T.ran.anim[e.anim.type] = (T.ran.anim[e.anim.type] || 0) + 1; LAB.event('anim:played'); P.busy = true; playAnim(nd, e.anim.type).then(() => { P.busy = false; }); return; }
      if (idx < tx.length - 1) enter(idx + 1, 1); else { P.ended = true; T.show.ended++; LAB.event('show:end'); $('.sl-pend', ov).style.display = 'flex'; }
    }
    function prev() { if (P.busy) return; if (P.ended) { P.ended = false; $('.sl-pend', ov).style.display = 'none'; return; } if (idx > 0) { if (cur) { host.innerHTML = ''; cur = null; } enter(idx - 1, -1); } }
    function exit() { document.removeEventListener('keydown', key, true); ov.remove(); LAB.check(); W.el.classList.contains('min') || 0; }
    function key(ev) { const k = ev.key; if (['ArrowLeft', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(k)) { ev.preventDefault(); ev.stopPropagation(); next(); } else if (['ArrowRight', 'ArrowUp', 'PageUp', 'Backspace'].includes(k)) { ev.preventDefault(); ev.stopPropagation(); prev(); } else if (k === 'Escape') { ev.preventDefault(); ev.stopPropagation(); exit(); } }
    document.addEventListener('keydown', key, true);
    ov.addEventListener('click', ev => { const b = ev.target.closest('[data-p]'); if (b) { ev.stopPropagation(); const a = b.dataset.p; if (a === 'next') next(); else if (a === 'prev') prev(); else exit(); return; } next(); });
    enter(i, 1);
    LAB.check();
  }

  W.refresh(true);
  if (file && file.slides) loadFile(file);
  setTimeout(() => LAB.check(), 60);
}

/* ════════ واجهة التصحيح ════════ */
function summary(s) {
  const tx = s.els.filter(e => e.type === 'text'), ti = tx.find(e => e.role === 'title') || tx[0];
  const texts = tx.map(plain).filter(Boolean), words = LAB.wordsOf(texts.join(' '));
  return { layout: s.layout, title: ti ? plain(ti) : '', texts, words, pics: s.els.filter(e => e.type === 'img').length, picNames: s.els.filter(e => e.type === 'img').map(e => e.name), shapes: s.els.filter(e => e.type === 'shape').length, videos: s.els.filter(e => e.type === 'video').length, trans: s.trans || 'none', anims: s.els.filter(e => e.anim && e.anim.type !== 'none').map(e => e.anim.type), bg: s.bg || '', fmt: s.els.some(hasFmt), bullets: s.els.some(e => e.bullets && plain(e)), els: s.els.length };
}
LAB.slides = {
  win: () => W0, count: () => ensure().slides.length, cur: () => ensure().cur,
  slides: () => ensure().slides.map(summary), titles: () => ensure().slides.map(s => summary(s).title),
  theme: () => ensure().theme, themeName: () => THEMES[ensure().theme].n, themeChanged: () => ensure().themeChanged, bgChanged: () => ensure().bgChanged,
  trans: () => [...new Set(ensure().slides.map(s => s.trans).filter(t => t && t !== 'none'))],
  anims: () => [...new Set(ensure().slides.flatMap(s => s.els.filter(e => e.anim && e.anim.type !== 'none').map(e => e.anim.type)))],
  pics: () => ensure().slides.reduce((n, s) => n + s.els.filter(e => e.type === 'img').length, 0), videos: () => ensure().slides.reduce((n, s) => n + s.els.filter(e => e.type === 'video').length, 0), shapes: () => ensure().slides.reduce((n, s) => n + s.els.filter(e => e.type === 'shape').length, 0),
  formatted: () => ensure().slides.some(s => s.els.some(hasFmt)),
  ran: () => ensure().ran, previewed: () => ensure().prev, show: () => ensure().show, videoPlays: () => ensure().videoPlays,
  dirty: () => !!(ensure() && T.dirty), doc: () => ensure().doc, saved: () => { ensure(); return !!T.doc && !T.dirty; },
  names: { TN, AN },
};
LAB.registerApp('slides', { n: 'PowerPoint', ar: 'مايكروسوفت باوربوينت', ic: 'P', c: '#c43e1c', w: 880, h: 690, open: openSlides, css: `
.slw{background:#f3f2f1}
.sl-tabs{display:flex;gap:2px;background:#c43e1c;padding:0 8px;height:30px;align-items:flex-end;flex:none}
.sl-tabs button{border:0;background:none;color:#fff;font-size:13px;padding:5px 13px;border-radius:4px 4px 0 0}
.sl-tabs button.on{background:#f3f2f1;color:#c43e1c;font-weight:700}.sl-tabs button.file{background:#9c2f12}
.sl-rib{background:#f3f2f1;border-bottom:1px solid #d6d4d2;display:flex;align-items:stretch;padding:4px 6px;height:96px;flex:none;position:relative;z-index:30}
.sl-g{display:flex;flex-direction:column;align-items:center;padding:0 8px;border-left:1px solid #d6d4d2}
.sl-gin{flex:1;display:flex;gap:4px;align-items:center}.sl-gn{font-size:11px;color:#605e5c;padding-top:2px;white-space:nowrap}
.sl-col{display:flex;flex-direction:column;gap:3px}.sl-row{display:flex;gap:3px;align-items:center}
.sl-b{min-width:44px;height:38px;border:1px solid transparent;border-radius:3px;background:none;font-size:11px;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;padding:0 4px;color:#252423;position:relative;line-height:1.15}
.sl-b .sl-i{font-size:16px;line-height:1.1}.sl-b .sl-l{font-size:10.5px;white-space:nowrap}
.sl-b.big{height:72px;min-width:62px;gap:4px}.sl-b.big .sl-i{font-size:28px}
.sl-b:hover{background:#e1dfdd;border-color:#c8c6c4}.sl-b.on{background:#f4c9bb;border-color:#d99a84}
.sl-clr{width:14px;height:3px;position:absolute;bottom:1px;left:50%;margin-left:-7px}
.sl-sel{height:26px;border:1px solid #c8c6c4;border-radius:2px;background:#fff;font-family:inherit;font-size:12px}
.sl-ddw{position:relative}.sl-dd{position:absolute;top:100%;right:0;background:#fff;border:1px solid #c8c6c4;box-shadow:0 6px 18px #0003;padding:8px;z-index:60;display:none;min-width:170px;font-size:12px;text-align:right;color:#222}
.sl-dd.on{display:block}.sl-pal{display:grid;grid-template-columns:repeat(6,26px);gap:4px;margin:6px 0}.sl-pal button{width:26px;height:26px;border:1px solid #0002;border-radius:3px}.sl-pal button:hover{outline:2px solid #c43e1c}
.sl-dl{display:block;width:100%;text-align:right;border:0;background:none;padding:8px;border-radius:3px;font-size:13px}.sl-dl:hover{background:#e1dfdd}
.sl-th{width:64px;height:76px;border:1px solid #d0cecc;background:#fff;border-radius:4px;padding:3px;display:flex;flex-direction:column;gap:3px;align-items:stretch;font-size:11px}
.sl-th span{flex:1;border-radius:3px;display:flex;align-items:center;justify-content:center;border:1px solid #0002;font-size:18px;background:#f4f4f4}.sl-th em{font-style:normal;text-align:center;font-size:11px;color:#333}
.sl-th:hover{border-color:#c43e1c}.sl-th.on{border:2px solid #c43e1c;background:#fde9e2}.sl-tt{width:58px}.sl-tt span b{font-size:20px;color:#c43e1c}
.sl-main{flex:1;min-height:0;display:flex;background:#d9d9d9}
.sl-thumbs{width:150px;flex:none;overflow:auto;background:#ececec;border-left:1px solid #c8c6c4;padding:8px 6px;display:flex;flex-direction:column;gap:10px}
.sl-thumb{display:flex;gap:4px;align-items:flex-start;cursor:pointer;padding:3px;border-radius:4px;border:2px solid transparent}.sl-thumb.on{border-color:#c43e1c;background:#fff}
.sl-tn{font-size:11px;color:#555;width:18px;text-align:center}.sl-tn i{color:#c43e1c;font-style:normal;display:block}
.sl-tv{width:112px;height:63px;position:relative;overflow:hidden;box-shadow:0 0 0 1px #0003;background:#fff;flex:none}
.sl-tv .sl-slide{transform:scale(.175);transform-origin:top left;position:absolute;left:0;top:0;pointer-events:none}
.sl-canvas{flex:1;overflow:auto;display:flex;align-items:center;justify-content:center;padding:14px;min-width:0}
.sl-stagew{position:relative;width:640px;height:360px;flex:none;box-shadow:0 2px 10px #0005;overflow:visible}
.sl-stage{position:absolute;inset:0;overflow:hidden;direction:rtl}
.sl-slide{position:absolute;left:0;top:0;width:640px;height:360px;overflow:hidden;direction:rtl}
.sl-clipbox{position:absolute;inset:0;overflow:hidden;z-index:20;pointer-events:none}
.sl-el{position:absolute;box-sizing:border-box}
.sl-tx{width:100%;height:100%;outline:none;overflow:hidden;line-height:1.45;word-wrap:break-word;position:relative;padding:3px 6px}
.sl-tx.empty:before{content:attr(data-ph);color:#9a9a9a;position:absolute;pointer-events:none;font-weight:400;font-style:normal}
.sl-tx.sl-bul>div:before{content:'•  '}.sl-tx div{min-height:1em}
.sl-stage .sl-el:hover{outline:1px dashed #888}.sl-stage .sl-el.on{outline:2px solid #c43e1c}
.sl-el svg,.sl-el img{display:block;width:100%;height:100%}.sl-img img{object-fit:fill;user-select:none}
.sl-grip,.sl-rs,.sl-bdg{display:none}
.sl-stage .sl-el.on .sl-grip{display:flex;position:absolute;top:-22px;left:50%;margin-left:-14px;width:28px;height:20px;background:#c43e1c;color:#fff;border-radius:4px;align-items:center;justify-content:center;font-size:13px;cursor:move;z-index:5;touch-action:none}
.sl-stage .sl-el.on .sl-rs{display:block;position:absolute;left:-7px;bottom:-7px;width:14px;height:14px;background:#fff;border:2px solid #c43e1c;border-radius:3px;cursor:nesw-resize;z-index:5;touch-action:none}
.sl-stage .sl-bdg{display:flex;position:absolute;right:-8px;top:-8px;min-width:18px;height:18px;border-radius:9px;background:#f59e0b;color:#fff;font-size:11px;font-weight:700;align-items:center;justify-content:center;z-index:4}
.sl-stagew{overflow:visible}.sl-stage{overflow:visible}
.sl-stage .sl-slide-clip{overflow:hidden}
.sl-video{overflow:hidden;border-radius:4px;background:#000}
.sl-vc{position:absolute;left:0;right:0;bottom:0;height:24px;background:#000b;display:flex;align-items:center;gap:6px;padding:0 6px;color:#fff;font-size:10px;direction:ltr}
.sl-vc button{border:0;background:none;color:#fff;font-size:13px;width:22px}.sl-vc i{flex:1;height:4px;background:#ffffff55;border-radius:2px;overflow:hidden;display:block}.sl-vc i b{display:block;height:100%;width:0;background:#f59e0b}
.sl-sbar{height:24px;flex:none;background:#c43e1c;color:#fff;font-size:12px;display:flex;align-items:center;gap:18px;padding:0 12px}
.sl-bs{position:absolute;inset:0;display:none;z-index:70;background:#fff}.sl-bs.on{display:flex}
.sl-bsnav{width:190px;background:#c43e1c;color:#fff;padding:12px 0}.sl-bsnav button{display:block;width:100%;border:0;background:none;color:#fff;text-align:right;padding:12px 22px;font-size:15px}.sl-bsnav button:hover,.sl-bsnav button.on{background:#ffffff26}
.sl-bsm{flex:1;padding:30px 40px;overflow:auto}.sl-bsm h2{margin:0 0 20px;font-weight:400;font-size:30px}
.sl-fld{display:flex;flex-direction:column;gap:6px;max-width:420px;margin-bottom:14px;font-size:14px}.sl-fld input{height:36px;border:1px solid #8a8886;padding:0 10px;font:15px Tajawal,sans-serif}
.sl-ro{padding:8px 10px;background:#f3f2f1;border-radius:4px}
.sl-pb{height:38px;border:0;border-radius:4px;background:#c43e1c;color:#fff;padding:0 22px;font-size:15px;font-weight:700}
.sl-pres{position:absolute;inset:0;background:#000;z-index:2000;outline:none;overflow:hidden;direction:rtl}
.sl-pw{position:absolute;transform-origin:top left;overflow:hidden;background:#000}
.sl-pw .sl-layer{position:absolute;left:0;top:0}
.sl-pbar{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);display:flex;gap:10px;align-items:center;background:#000a;padding:6px 12px;border-radius:20px;color:#fff;font-size:13px;opacity:.35;transition:.2s;z-index:5}.sl-pbar:hover{opacity:1}
.sl-pbar button{border:0;background:#ffffff26;color:#fff;border-radius:14px;padding:4px 12px;font-size:14px}
.sl-pend{position:absolute;inset:0;background:#000;color:#bbb;font-size:26px;align-items:center;justify-content:center;z-index:4;display:none}
` });
})();
