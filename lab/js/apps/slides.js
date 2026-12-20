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
const LAYOUTS = [['title', 'شريحة العنوان', '▀'], ['content', 'العنوان والمحتوى', '☰'], ['two', 'محتوى مزدوج', '▥'], ['titleonly', 'العنوان فقط', '▔'], ['section', 'رأس القسم', '▬'], ['blank', 'فارغة', '▢']];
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
  if (l === 'two') return [mkEl({ type: 'text', role: 'title', x: 30, y: 18, w: 580, h: 62, ph: 'انقر لإضافة العنوان', html: '<div><br></div>', st: { size: 32, bold: 1, align: 'right' } }), mkEl({ type: 'text', role: 'body', x: 330, y: 96, w: 290, h: 240, ph: 'انقر لإضافة نص', html: '<div><br></div>', st: { size: 20, align: 'right' }, bullets: 1 }), mkEl({ type: 'text', role: 'body', x: 20, y: 96, w: 290, h: 240, ph: 'انقر لإضافة نص', html: '<div><br></div>', st: { size: 20, align: 'right' }, bullets: 1 })];
  if (l === 'titleonly') return [mkEl({ type: 'text', role: 'title', x: 30, y: 18, w: 580, h: 62, ph: 'انقر لإضافة العنوان', html: '<div><br></div>', st: { size: 32, bold: 1, align: 'right' } })];
  if (l === 'section') return [mkEl({ type: 'text', role: 'title', x: 40, y: 120, w: 560, h: 80, ph: 'انقر لإضافة عنوان القسم', html: '<div><br></div>', st: { size: 40, bold: 1, align: 'right' } }), mkEl({ type: 'text', role: 'sub', x: 60, y: 210, w: 520, h: 60, ph: 'انقر لإضافة نص', html: '<div><br></div>', st: { size: 22, align: 'right' } })];
  return [];
}
function newSlide(l) { const els = layoutEls(l); els.forEach(e => { e.st0 = JSON.stringify(e.st); e.b0 = e.bullets ? 1 : 0; }); return { layout: l, bg: '', trans: 'none', els }; }
function ensure() {
  if (T && T.tok === LAB.seen) return T;
  const d = LAB.P ? LAB.st('slides_draft', null) : null;
  T = { master: d && d.master || null, size: d && d.size || '169', customs: d && d.customs || [], tok: LAB.seen, slides: d && d.slides && d.slides.length ? d.slides : [newSlide('title')], cur: d && d.cur || 0, theme: d && d.theme || 0, doc: d && d.doc || null, dirty: !!(d && d.dirty), sel: null, undo: [], redo: [], ran: { trans: {}, anim: {} }, prev: { trans: {}, anim: {} }, show: { runs: 0, seen: {}, ended: 0 }, videoPlays: 0, themeChanged: !!(d && d.themeChanged), bgChanged: !!(d && d.bgChanged) };
  if (d) { let m = 0; T.slides.forEach(s => s.els.forEach(e => { const n = +String(e.id).slice(1); if (n > m) m = n; })); uid = Math.max(uid, m + 1); }
  return T;
}
const SWd = () => (ensure().size === '43' ? 480 : 640);
const curS = () => ensure().slides[T.cur];
function persist() { if (!LAB.P) return; clearTimeout(persist.t); persist.t = setTimeout(() => LAB.st('slides_draft', { master: T.master, size: T.size, customs: T.customs, slides: T.slides, cur: T.cur, theme: T.theme, doc: T.doc, dirty: T.dirty, themeChanged: T.themeChanged, bgChanged: T.bgChanged }, 1), 120); }
function snap() { const t = ensure(); t.undo.push(JSON.stringify({ slides: t.slides, cur: t.cur, theme: t.theme })); if (t.undo.length > 50) t.undo.shift(); t.redo = []; }
function changed(full) { const t = ensure(); t.dirty = true; persist(); if (W0 && W0.refresh) W0.refresh(full !== false); LAB.check(); }
const plain = e => (e.html || '').replace(/<br\s*\/?>/g, ' ').replace(/<\/(div|p|li)>/g, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
const hasFmt = e => e.type === 'text' && (/<(b|i|u|strong|em|font)\b|<span[^>]*style/i.test(e.html || '') || JSON.stringify(e.st || {}) !== e.st0 && e.st0 !== undefined || (e.bullets ? 1 : 0) !== (e.b0 || 0) || (e.st0 === undefined && Object.keys(e.st || {}).length > 0));

/* ════════ رسم الشريحة (تحرير / عرض) ════════ */
function tstyle(e) {
  const th = THEMES[T.theme], st = e.st || {}, role = e.role;
  const M = T.master || {}, col = st.color || (role === 'title' ? (M.tc || th.tc) : th.bc);
  return `font-size:${st.size || 20}px;font-weight:${st.bold ? 800 : 400};font-style:${st.italic ? 'italic' : 'normal'};text-decoration:${st.under ? 'underline' : 'none'};text-align:${st.align || 'right'};color:${col};font-family:'${st.font || M.font || 'Tajawal'}',Tajawal,sans-serif`;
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
  const M = T.master || {}, d = el('div', { class: 'sl-slide' }); d.style.background = sl.bg || M.bg || THEMES[T.theme].bg; d.style.width = SWd() + 'px';
  if (M.logo) d.insertAdjacentHTML('beforeend', `<div class="sl-logo">${esc(M.logo)}</div>`);
  sl.els.forEach(e => { const n = elDOM(e, mode); if (n) d.appendChild(n); });
  if (sl.hf && (sl.hf.num || sl.hf.text || sl.hf.date)) { const h = sl.hf, i = ensure().slides.indexOf(sl); d.insertAdjacentHTML('beforeend', `<div class="sl-ft" style="color:${THEMES[T.theme].bc}">${h.num ? `<span>${AR(i + 1)}</span>` : '<span></span>'}<span>${esc(h.text || '')}</span>${h.date ? `<span>${new Date().toLocaleDateString('ar-SA-u-ca-gregory')}</span>` : '<span></span>'}</div>`); }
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

const XT = { chart: 'أدوات المخطط', smart: 'أدوات SmartArt', audio: 'أدوات الصوت' };
/* ── مخططات الشريحة ── */
const PAL1 = [['#4472c4', '#ed7d31', '#a5a5a5', '#ffc000', '#5b9bd5', '#70ad47'], ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#4dabf7', '#9775fa'], ['#1b5e20', '#43a047', '#81c784', '#00796b', '#4db6ac', '#9ccc65']];
const nTxt = v => String(+(+v).toPrecision(5));
function chartSVGs(e) {
  const w = e.w, h = e.h, pal = PAL1[e.pst || 0], cats = e.cats, ser = e.series, n = cats.length, ns = ser.length, ty = e.ctype, tc = THEMES[T.theme].bc;
  const title = e.showTitle !== false ? `<text x="${w / 2}" y="20" text-anchor="middle" font-size="16" font-weight="700" fill="${THEMES[T.theme].tc === '#ffffff' ? '#fff' : '#333'}">${esc(e.ctitle || 'عنوان المخطط')}</text>` : '';
  const lgOn = e.legend !== false, tcol = THEMES[T.theme].bg.includes('gradient') && THEMES[T.theme].tc === '#ffffff' ? '#fff' : '#333';
  const items = ty === 'pie' ? cats.map((c, i) => [c, pal[i % 6]]) : ser.map((s, k) => [s.name, pal[k % 6]]);
  let lg = ''; if (lgOn) { let x = w - 10; items.forEach(([nm, col]) => { const tw = Math.min(nm.length, 12) * 6.8 + 24; x -= tw; lg += `<rect x="${x + tw - 12}" y="${h - 18}" width="10" height="10" fill="${col}"/><text x="${x + tw - 16}" y="${h - 9}" text-anchor="end" font-size="11" fill="${tcol}">${esc(nm.slice(0, 12))}</text>`; x -= 4; }); }
  const Tp = e.showTitle !== false ? 34 : 12, Bt = lgOn ? 56 : 36, L = 12, Rr = 44, pw = w - L - Rr, ph = h - Tp - Bt;
  let o = '';
  if (ty === 'pie') { const s0 = ser[0], tot = s0.vals.reduce((a, b) => a + Math.max(0, b), 0) || 1, cx = w / 2, cy = Tp + ph / 2 + 6, R = Math.min(w / 2 - 30, ph / 2 + 6); let a0 = -Math.PI / 2; s0.vals.forEach((v, i) => { const fr = Math.max(0, v) / tot; if (fr <= 0) return; const a1 = a0 + fr * 2 * Math.PI; o += fr > .9999 ? `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${pal[i % 6]}"/>` : `<path d="M${cx} ${cy}L${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)}A${R} ${R} 0 ${fr > .5 ? 1 : 0} 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)}Z" fill="${pal[i % 6]}" stroke="#fff" stroke-width="1.5"/>`; if (e.labels) { const am = (a0 + a1) / 2; o += `<text x="${cx + R * .62 * Math.cos(am)}" y="${cy + R * .62 * Math.sin(am) + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${Math.round(fr * 100)}%</text>`; } a0 = a1; }); return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="direction:ltr;font-family:Tajawal,sans-serif" data-chart="pie">${title}${o}${lg}</svg>`; }
  const mx = (() => { const m = Math.max(0, ...ser.flatMap(s => s.vals)); if (m <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(m))), f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; })();
  const hz = ty === 'barh';
  if (hz) { for (let i = 0; i <= 4; i++) { const x = L + pw - pw * i / 4; if (e.grid !== false) o += `<line x1="${x}" x2="${x}" y1="${Tp}" y2="${Tp + ph}" stroke="#ddd"/>`; o += `<text x="${x}" y="${Tp + ph + 14}" text-anchor="middle" font-size="10" fill="${tcol}">${nTxt(mx * i / 4)}</text>`; } const gh = ph / n * .7, bh = gh / ns; cats.forEach((c, i) => { const y = Tp + (i + .5) * ph / n; o += `<text x="${L + pw + 6}" y="${y + 4}" font-size="11" fill="${tcol}">${esc(c.slice(0, 9))}</text>`; ser.forEach((s, k) => { const bw = pw * Math.max(0, s.vals[i]) / mx; o += `<rect x="${L + pw - bw}" y="${y - gh / 2 + k * bh}" width="${bw}" height="${bh - 1}" fill="${pal[k % 6]}"/>`; if (e.labels) o += `<text x="${L + pw - bw - 3}" y="${y - gh / 2 + k * bh + bh / 2 + 3}" text-anchor="end" font-size="10" fill="${tcol}">${nTxt(s.vals[i])}</text>`; }); }); return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="direction:ltr;font-family:Tajawal,sans-serif" data-chart="barh">${title}${o}${lg}</svg>`; }
  for (let i = 0; i <= 4; i++) { const y = Tp + ph - ph * i / 4; if (e.grid !== false) o += `<line x1="${L}" x2="${L + pw}" y1="${y}" y2="${y}" stroke="#ddd"/>`; o += `<text x="${L + pw + 6}" y="${y + 4}" font-size="10" fill="${tcol}">${nTxt(mx * i / 4)}</text>`; }
  const px = i => L + pw - (i + .5) * pw / n; cats.forEach((c, i) => { o += `<text x="${px(i)}" y="${Tp + ph + 15}" text-anchor="middle" font-size="11" fill="${tcol}">${esc(c.slice(0, 10))}</text>`; });
  if (ty === 'bar') { const gw = pw / n * .7, bw = gw / ns; ser.forEach((s, k) => s.vals.forEach((v, i) => { const bh = ph * Math.max(0, v) / mx, x = px(i) + gw / 2 - (k + 1) * bw; o += `<rect x="${x}" y="${Tp + ph - bh}" width="${bw - 1}" height="${bh}" fill="${pal[k % 6]}"/>`; if (e.labels) o += `<text x="${x + bw / 2}" y="${Tp + ph - bh - 3}" text-anchor="middle" font-size="10" fill="${tcol}">${nTxt(v)}</text>`; })); }
  else ser.forEach((s, k) => { const pts = s.vals.map((v, i) => [px(i), Tp + ph - ph * Math.max(0, v) / mx]); if (ty === 'area') o += `<polygon points="${pts[0][0]},${Tp + ph} ${pts.map(p => p.join(',')).join(' ')} ${pts[pts.length - 1][0]},${Tp + ph}" fill="${pal[k % 6]}" fill-opacity=".45"/>`; o += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${pal[k % 6]}" stroke-width="2.5"/>` + pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${pal[k % 6]}"/>${e.labels ? `<text x="${p[0]}" y="${p[1] - 7}" text-anchor="middle" font-size="10" fill="${tcol}">${nTxt(s.vals[i])}</text>` : ''}`).join(''); });
  o += `<line x1="${L}" x2="${L + pw}" y1="${Tp + ph}" y2="${Tp + ph}" stroke="#888"/>`;
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="direction:ltr;font-family:Tajawal,sans-serif" data-chart="${ty}">${title}${o}${lg}</svg>`;
}
const SA_C = { blue: '#2b6cc4', green: '#2e9e5b', orange: '#e8790c', purple: '#7b3fb8', red: '#c0392b' };
function smartHTML(e, edit) { return `<div class="sl-sa sl-sa-${e.stype} sl-sast${e.sst || 1}" style="--sa:${SA_C[e.scolor] || '#2b6cc4'}">${e.items.map((t, i) => `<div class="sl-sai" ${edit ? 'contenteditable="true"' : ''} data-i="${i}">${esc(t)}</div>`).join('')}</div>`; }
const CLIPS_A = [['موسيقى هادئة', [523, 659, 784, 659]], ['صوت الطبيعة', [330, 392, 330, 262]], ['نغمة تنبيه', [880, 880, 1175]]];
const audioList = () => CLIPS_A.map(c => [c[0], 'builtin']).concat(LAB.fs.list().filter(f => ['mp3', 'wav'].includes(f.ext)).map(f => [f.name + '.' + f.ext, 'file']));
let actx = null, atimers = [];
function playTone(name, loop) {
  stopTone(); const c = CLIPS_A.find(x => x[0] === name) || CLIPS_A[0], seq = c[1]; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); } catch (x) { return; }
  const run = () => { seq.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.value = .0001; o.connect(g); g.connect(actx.destination); const t0 = actx.currentTime + i * .45; g.gain.exponentialRampToValueAtTime(.12, t0 + .05); g.gain.exponentialRampToValueAtTime(.0001, t0 + .42); o.start(t0); o.stop(t0 + .45); }); if (loop) atimers.push(setTimeout(run, seq.length * 450)); }; run(); T.audioPlays = (T.audioPlays || 0) + 1; LAB.event('audio:play');
}
function stopTone() { atimers.forEach(clearTimeout); atimers = []; }
/* رسم العناصر الجديدة */
const ext0 = elDOM; elDOM = function (e, mode) {
  if (e.type !== 'chart' && e.type !== 'smart' && e.type !== 'audio') return ext0(e, mode);
  const w = el('div', { class: 'sl-el sl-' + e.type, 'data-id': e.id }); w.style.cssText = `left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px`;
  if (e.type === 'chart') w.innerHTML = `<div class="sl-chv">${chartSVGs(e)}</div>`; else if (e.type === 'smart') w.innerHTML = smartHTML(e, mode === 'edit');
  else { if (mode !== 'edit' && e.hide) return null; w.innerHTML = `<div class="sl-aud"><button class="sl-ap" data-ap title="تشغيل الصوت">🔊</button><span>${esc(e.name)}</span></div>`; }
  if (mode === 'edit') { w.insertAdjacentHTML('beforeend', '<div class="sl-grip" title="اسحب لنقل العنصر">✥</div><i class="sl-rs" title="تغيير الحجم"></i>'); if (e.anim) w.insertAdjacentHTML('beforeend', `<span class="sl-bdg" title="حركة: ${AN[e.anim.type]}">${AR(animOrder(e))}</span>`); }
  return w;
};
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
    if ((e.type === 'text' || e.type === 'smart' && ev.target.closest('.sl-sai')) && !rs && !gr) return; // التحرير العادي داخل النص
    ev.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const k = scl(), x0 = ev.clientX, y0 = ev.clientY, a = e.x, b = e.y, w0 = e.w, h0 = e.h; let moved = false;
    const mv = m => { const dx = (m.clientX - x0) / k, dy = (m.clientY - y0) / k; if (!moved && Math.hypot(dx, dy) < 2) return; if (!moved) { snap(); moved = true; } if (rs) { e.w = Math.max(30, Math.round(w0 + dx)); e.h = Math.max(24, Math.round(h0 + dy)); } else { e.x = Math.round(Math.min(600, Math.max(-e.w + 40, a + dx))); e.y = Math.round(Math.min(330, Math.max(0, b + dy))); } n.style.left = e.x + 'px'; n.style.top = e.y + 'px'; n.style.width = e.w + 'px'; n.style.height = e.h + 'px'; };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); if (moved) { changed(!!rs); renderThumbs(); } };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  });
  document.addEventListener('selectionchange', () => { if (!W0 || !stage.isConnected) return; const s = getSelection(); if (s.rangeCount && stage.contains(s.anchorNode)) savedRange = s.getRangeAt(0).cloneRange(); });
  stage.addEventListener('keydown', ev => { if ((ev.key === 'Delete') && T.sel && !(ev.target.classList && (ev.target.classList.contains('sl-tx') || ev.target.classList.contains('sl-sai')))) { doAct('delEl'); } });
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
  /* ════════ ملحق المتوسط: مخططات، SmartArt، صوت، ملاحظات، رأس وتذييل، الشريحة الرئيسية، حجم الشريحة، فرز، عروض مخصصة، تصدير ════════ */
  const tabsBar = $('.sl-tabs', W.body), ribIns = $('[data-r="insert"]', W.body), ribDes = $('[data-r="design"]', W.body), ribShow = $('[data-r="show"]', W.body), ribHome = $('[data-r="home"]', W.body);
  const sB = (act, ic, lb, tip, extra = '') => `<button class="sl-b" data-act="${act}" title="${tip || lb}" ${extra}><span class="sl-i">${ic}</span><span class="sl-l">${lb}</span></button>`;
  const sBig = (act, ic, lb, tip, extra = '') => sB(act, ic, lb, tip, extra).replace('class="sl-b"', 'class="sl-b big"');
  const sG = (inner, name, cls = '') => `<div class="sl-g ${cls}"><div class="sl-gin">${inner}</div><div class="sl-gn">${name}</div></div>`;
  const sD = (id, ic, lb, body, big, bid) => `<span class="sl-ddw"><button class="sl-b ${big ? 'big' : ''}" data-dd="${id}" ${bid ? `id="${bid}"` : ''} title="${lb}"><span class="sl-i">${ic}</span><span class="sl-l">${lb} ▾</span></button><div class="sl-dd" id="${id}">${body}</div></span>`;
  const sDl = (act, v, lb, id) => `<button class="sl-dl" data-act="${act}" ${v != null ? `data-v="${v}"` : ''} ${id ? `id="${id}"` : ''}>${lb}</button>`;
  const palS = act => `<div class="sl-pal">${COLORS.map(c => `<button style="background:${c}" data-act="${act}" data-v="${c}"></button>`).join('')}</div>`;
  tabsBar.insertAdjacentHTML('beforeend', '<button data-t="view">عرض</button><button class="ctx" data-t="xobj" id="sTx" style="display:none">تنسيق</button>');
  /* الصفحة الرئيسية: تخطيط */
  ribHome.querySelector('.sl-g').insertAdjacentHTML('afterend', sG(`<div class="sl-col">${sD('ddLay', '▤', 'تخطيط', LAYOUTS.map(l => sDl('layout', l[0], l[2] + ' ' + l[1], 'sLay_' + l[0])).join(''), false, 'sLay')}</div>`, 'شرائح'));
  /* إدراج */
  ribIns.insertAdjacentHTML('beforeend', sG(`${sBig('chartDlg', '📊', 'مخطط', 'إدراج مخطط بياني في الشريحة', 'id="sChart"')}${sBig('smartDlg', '🔷', 'SmartArt', 'إدراج رسم SmartArt', 'id="sSmart"')}`, 'رسوم توضيحية') + sG(`${sBig('audioDlg', '🔊', 'صوت', 'إدراج مقطع صوتي', 'id="sAudio"')}`, 'وسائط صوتية') + sG(`${sBig('hfDlg', '🔖', 'رأس وتذييل', 'رقم الشريحة والتذييل والتاريخ', 'id="sHF"')}`, 'نص'));
  /* تصميم: الشريحة الرئيسية وحجم الشريحة */
  ribDes.insertAdjacentHTML('beforeend', sG(`${sBig('sizeDlg', '⬜', 'حجم الشريحة', 'تغيير حجم الشريحة (عريض أو قياسي)', 'id="sSize2"')}${sBig('masterDlg', '🧩', 'الشريحة الرئيسية', 'تنسيق مشترك لكل الشرائح', 'id="sMaster"')}`, 'تخصيص'));
  /* عرض الشرائح: شرائح محددة وعرض مخصص */
  ribShow.insertAdjacentHTML('afterbegin', '');
  ribShow.insertAdjacentHTML('beforeend', sG(`${sBig('rangeDlg', '🎞', 'إعداد العرض', 'عرض شرائح محددة: من… إلى…', 'id="sRange"')}${sD('ddCustom', '📑', 'عرض مخصص', '<div id="sCustomList"></div>' + sDl('customNew', null, '＋ عرض مخصص جديد…', 'sCustomNew'), true, 'sCustom')}`, 'إعداد'));
  /* تبويب عرض */
  tabsBar.insertAdjacentHTML('afterend', `<div class="sl-rib" data-r="view" style="display:none">${sG(`${sBig('viewNormal', '▣', 'عادي', 'العودة إلى العرض العادي', 'id="sVNormal"')}${sBig('viewSorter', '▦', 'فارز الشرائح', 'عرض الشرائح مصغّرة لإعادة ترتيبها', 'id="sVSorter"')}${sBig('viewNotes', '📝', 'الملاحظات', 'إظهار/إخفاء ملاحظات المتحدث', 'id="sVNotes"')}`, 'طرق عرض العرض التقديمي')}${sG(`${sBig('masterDlg', '🧩', 'الشريحة الرئيسية', 'عرض الشريحة الرئيسية', 'id="sMaster2"')}`, 'طرق عرض الأصل')}${sG(`${sBig('grid', '▥', 'خطوط الشبكة', 'إظهار خطوط الشبكة', 'id="sGrid"')}`, 'إظهار')}</div>`);
  /* تبويب السياق */
  $('#sTx', W.body).insertAdjacentHTML('afterend', '');
  ribDes.parentNode.insertAdjacentHTML('beforeend', `<div class="sl-rib" data-r="xobj" style="display:none">
    <div class="sl-g sx-chart">${'' }<div class="sl-gin">${sB('chartData', '▦', 'تحرير البيانات', 'تحرير بيانات المخطط', 'id="sCData"')}${sD('ddCType', '📊', 'تغيير نوع المخطط', ['bar:أعمدة', 'barh:أشرطة', 'line:خطي', 'pie:دائري', 'area:مساحي'].map(x => sDl('ctype', x.split(':')[0], x.split(':')[1], 'sCT_' + x.split(':')[0])).join(''), false, 'sCType')}${sD('ddCEl', '➕', 'إضافة عنصر', [['title', 'عنوان المخطط'], ['labels', 'تسميات البيانات'], ['legend', 'وسيلة الإيضاح'], ['grid', 'خطوط الشبكة']].map(x => sDl('celem', x[0], '▪ ' + x[1], 'sCE_' + x[0])).join(''), false, 'sCEl')}${sD('ddCSty', '🎨', 'ألوان المخطط', [0, 1, 2].map(i => sDl('cstyle', i, ['افتراضي', 'ألوان زاهية', 'ألوان خضراء'][i], 'sCS' + i)).join(''), false, 'sCSty')}</div><div class="sl-gn">أدوات المخطط</div></div>
    <div class="sl-g sx-smart"><div class="sl-gin">${sD('ddSaT', '🔷', 'تغيير الرسم', ['process:عملية', 'list:قائمة', 'cycle:دورة', 'pyramid:هرم'].map(x => sDl('satype', x.split(':')[0], x.split(':')[1])).join(''), false, 'sSaT')}${sD('ddSaC', '🎨', 'تغيير الألوان', `<b>اللون</b>${['blue:أزرق', 'green:أخضر', 'orange:برتقالي', 'purple:بنفسجي', 'red:أحمر'].map(x => sDl('sacolor', x.split(':')[0], x.split(':')[1], 'sSaC_' + x.split(':')[0])).join('')}`, false, 'sSaC')}${sD('ddSaS', '✨', 'نمط SmartArt', [['1', 'بسيط'], ['2', 'ظل'], ['3', 'إطار']].map(x => sDl('sastyle', x[0], x[1], 'sSaS' + x[0])).join(''), false, 'sSaS')}${sB('saadd', '➕', 'إضافة عنصر', 'إضافة عنصر إلى الرسم', 'id="sSaAdd"')}</div><div class="sl-gn">أدوات SmartArt</div></div>
    <div class="sl-g sx-audio"><div class="sl-gin">${sB('aplay', '▶', 'تشغيل', 'تشغيل المقطع الصوتي', 'id="sAPlay"')}${sB('aauto', '⏩', 'تلقائيًّا', 'يبدأ المقطع تلقائيًّا عند ظهور الشريحة في العرض', 'id="sAAuto"')}${sB('aloop', '🔁', 'تكرار', 'تكرار المقطع حتى يُوقَف', 'id="sALoop"')}${sB('ahide', '🙈', 'إخفاء أثناء العرض', 'إخفاء أيقونة الصوت أثناء العرض', 'id="sAHide"')}</div><div class="sl-gn">أدوات الصوت</div></div>
    <div class="sl-g"><div class="sl-gin">${sB('xdel', '🗑', 'حذف', 'حذف العنصر', 'id="sXDel"')}</div><div class="sl-gn">تحرير</div></div></div>`);
  const addX = o => { snap(); const n0 = sl().els.filter(x => ['chart', 'smart'].includes(x.type)).length; if (o.type !== 'audio') { o.x = Math.max(10, o.x - n0 * 40); o.y = Math.min(360 - o.h - 8, o.y + n0 * 30); } const e = mkEl(o); sl().els.push(e); T.sel = e.id; changed(true); selectEl(e.id); return e; };
  /* السياق */
  function xCtx() { const e = selEl(), b = $('#sTx', W.body), k = e && ['chart', 'smart', 'audio'].includes(e.type) ? e.type : null; b.style.display = k ? '' : 'none'; if (k) { b.textContent = XT[k]; $$('.sl-g.sx-chart,.sl-g.sx-smart,.sl-g.sx-audio', W.body).forEach(g => g.style.display = g.classList.contains('sx-' + k) ? '' : 'none'); $('#sAAuto', W.body).classList.toggle('on', !!e.auto); $('#sALoop', W.body).classList.toggle('on', !!e.loop); $('#sAHide', W.body).classList.toggle('on', !!e.hide); } else if (b.classList.contains('on')) { const h = $('.sl-tabs [data-t="home"]', W.body); h && h.click(); } }
  const uU = updateUI; updateUI = function () { uU(); xCtx(); };
  const rS = renderStage; renderStage = function () { rS(); wireX(); };
  function wireX() {
    $$('.sl-sai', stage).forEach(t => { const e = sl().els.find(x => x.id === t.closest('.sl-el').dataset.id); t.addEventListener('focus', () => { if (T.sel !== e.id) selectEl(e.id, true); }); t.addEventListener('input', () => { e.items[+t.dataset.i] = t.textContent; T.dirty = true; persist(); clearTimeout(t._t); t._t = setTimeout(() => { renderThumbs(); LAB.check(); }, 200); LAB.check(); }); });
    $$('[data-ap]', stage).forEach(b => { b.onclick = ev => { ev.stopPropagation(); const e = sl().els.find(x => x.id === b.closest('.sl-el').dataset.id); playTone(e.name, false); }; });
    $$('.sl-chart', stage).forEach(n => n.addEventListener('dblclick', () => A.chartData()));
  }
  /* ── الأوامر ── */
  const NUMX = s => String(s).replace(/[\u0660-\u0669]/g, d => d.charCodeAt(0) - 1632).replace(/٫/g, '.');
  const selX = (t) => { const e = selEl(); if (!e || e.type !== t) { toast('انقر على العنصر لتحديده أولًا'); return null; } return e; };
  function dataDlg(e, isNew, then) {
    const cats = e.cats.slice(), ser = e.series.map(s => ({ name: s.name, vals: s.vals.slice() }));
    const draw = () => { LAB.modal(`<h2>▦ ${isNew ? 'بيانات المخطط' : 'تحرير بيانات المخطط'}</h2><p style="font-size:13px;margin:0 0 8px;color:#555">غيّر الأسماء والأرقام ثم اضغط «موافق».</p><div style="max-height:290px;overflow:auto"><table class="slt"><tr><th></th>${ser.map((s, k) => `<th><input data-sn="${k}" value="${esc(s.name)}"></th>`).join('')}</tr>${cats.map((c, i) => `<tr><td><input data-cn="${i}" value="${esc(c)}"></td>${ser.map((s, k) => `<td><input data-v="${i}_${k}" value="${s.vals[i]}" dir="ltr"></td>`).join('')}</tr>`).join('')}</table></div><div style="display:flex;gap:8px;margin-top:10px"><button class="sl-sbtn" id="cdR">＋ فئة</button><button class="sl-sbtn" id="cdS">＋ سلسلة</button><span style="flex:1"></span><button class="sl-pb" id="cdOk">موافق</button><button class="sl-sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
      const sync = () => { $$('[data-sn]', $('#mbox')).forEach(i => ser[+i.dataset.sn].name = i.value); $$('[data-cn]', $('#mbox')).forEach(i => cats[+i.dataset.cn] = i.value); $$('[data-v]', $('#mbox')).forEach(i => { const [a, b] = i.dataset.v.split('_').map(Number); const n = parseFloat(NUMX(i.value)); ser[b].vals[a] = isNaN(n) ? 0 : n; }); };
      $('#cdR').onclick = () => { sync(); cats.push('فئة ' + AR(cats.length + 1)); ser.forEach(s => s.vals.push(0)); draw(); }; $('#cdS').onclick = () => { sync(); ser.push({ name: 'سلسلة ' + AR(ser.length + 1), vals: cats.map(() => 0) }); draw(); };
      $('#cdOk').onclick = () => { sync(); if (cats.some(c => !c.trim()) || ser.some(s => !s.name.trim())) return toast('اكتب اسمًا لكل فئة وسلسلة'); LAB.modal(); snap(); e.cats = cats.map(c => c.trim()); e.series = ser.map(s => ({ name: s.name.trim(), vals: s.vals.slice() })); if (e.ctype === 'pie') e.series = e.series.slice(0, 1).concat(e.series.slice(1)); changed(true); LAB.event('chart:data'); then && then(e); }; };
    draw();
  }
  const rangeDlgSl = (title, cb) => { const n = T.slides.length; LAB.modal(`<h2>🎞 ${title}</h2><div class="sl-fld"><label>من الشريحة</label><input id="rgA" type="number" min="1" max="${n}" value="1" style="height:36px;border:1px solid #8a8886;padding:0 10px;font:15px Tajawal"></div><div class="sl-fld"><label>إلى الشريحة</label><input id="rgB" type="number" min="1" max="${n}" value="${n}" style="height:36px;border:1px solid #8a8886;padding:0 10px;font:15px Tajawal"></div><div style="display:flex;gap:8px"><button class="sl-pb" id="rgOk">عرض</button><button class="sl-sbtn" onclick="LAB.modal()">إلغاء</button></div>`); $('#rgOk').onclick = () => { const a = Math.max(1, Math.min(n, +NUMX($('#rgA').value) || 1)), b = Math.max(1, Math.min(n, +NUMX($('#rgB').value) || n)); if (a > b) return toast('الرقم الأول يجب ألّا يزيد على الثاني'); LAB.modal(); cb(a - 1, b - 1); }; };
  function renderCustomList() { const c = $('#sCustomList', W.body); if (!c) return; c.innerHTML = (T.customs || []).map((x, i) => sDl('customRun', i, '▶ ' + esc(x.name) + ' (' + AR(x.list.length) + ')')).join(''); }
  function sorter() { LAB.event('view:sorter'); const ov = el('div', { class: 'sl-sorter' }); const draw = () => { ov.innerHTML = `<div class="sl-sh"><b>فارز الشرائح</b><span style="flex:1"></span><button data-sx="left">◀ نقل لليسار</button><button data-sx="right">نقل لليمين ▶</button><button data-sx="dup">⧉ تكرار</button><button data-sx="del">🗑 حذف</button><button data-sx="close">✕ إغلاق</button></div><div class="sl-sg">${T.slides.map((s, i) => `<div class="sl-sc${i === T.cur ? ' on' : ''}" data-i="${i}"><div class="sl-tv" style="width:168px;height:94px"></div><span>${AR(i + 1)}</span></div>`).join('')}</div>`; $$('.sl-sc', ov).forEach((d, i) => { const sd = slideDOM(T.slides[i], 'static'); sd.style.transform = 'scale(.2625)'; sd.style.transformOrigin = 'top left'; sd.style.position = 'absolute'; sd.style.pointerEvents = 'none'; $('.sl-tv', d).style.position = 'relative'; $('.sl-tv', d).style.overflow = 'hidden'; $('.sl-tv', d).appendChild(sd); d.onclick = () => { T.cur = i; T.sel = null; draw(); }; });
      $$('[data-sx]', ov).forEach(b => b.onclick = () => { const k = b.dataset.sx; if (k === 'close') { ov.remove(); W.refresh(true); return; } if (k === 'left' || k === 'right') { const j = T.cur + (k === 'left' ? 1 : -1); if (j < 0 || j >= T.slides.length) return; snap(); const s = T.slides[T.cur]; T.slides[T.cur] = T.slides[j]; T.slides[j] = s; T.cur = j; T.dirty = true; persist(); LAB.event('slide:move'); draw(); LAB.check(); } else if (k === 'dup') { snap(); const c = JSON.parse(JSON.stringify(sl())); c.els.forEach(e => e.id = nid()); T.slides.splice(T.cur + 1, 0, c); T.cur++; T.dirty = true; persist(); draw(); LAB.check(); } else if (k === 'del') { if (T.slides.length < 2) return toast('لا يمكن حذف الشريحة الوحيدة'); snap(); T.slides.splice(T.cur, 1); T.cur = Math.min(T.cur, T.slides.length - 1); T.dirty = true; persist(); draw(); LAB.check(); } }); };
    W.body.appendChild(ov); draw(); }
  function masterDlg() {
    const M = T.master || {}; LAB.event('master:open');
    LAB.modal(`<h2>🧩 الشريحة الرئيسية</h2><p style="font-size:13px;margin:0 0 8px;color:#555">أي تغيير هنا يُطبَّق على <b>كل الشرائح</b> دفعة واحدة.</p><div class="sl-fld"><label>لون خلفية كل الشرائح</label><div class="sl-pal" id="mBg">${['#ffffff', '#fff2cc', '#e2efda', '#ddebf7', '#fce4d6', '#e4dfec', '#d9f2f2', '#15445a'].map(c => `<button style="background:${c}" data-c="${c}" class="${M.bg === c ? 'on' : ''}"></button>`).join('')}<button data-c="" title="بلا">✕</button></div></div><div class="sl-fld"><label>لون العناوين</label><div class="sl-pal" id="mTc">${['#1f3864', '#c00000', '#00b050', '#7030a0', '#ffc000', '#000000', '#ffffff'].map(c => `<button style="background:${c}" data-c="${c}" class="${M.tc === c ? 'on' : ''}"></button>`).join('')}<button data-c="" title="بلا">✕</button></div></div><div class="sl-fld"><label>الخط</label><select id="mFont" class="sl-sel" style="height:34px;font-size:14px"><option value="">(حسب السمة)</option>${FONTS.map(f => `<option ${M.font === f ? 'selected' : ''}>${f}</option>`).join('')}</select></div><div class="sl-fld"><label>شعار / نص ثابت في أعلى كل شريحة</label><input id="mLogo" value="${esc(M.logo || '')}" placeholder="مثل: مدرستي المتوسطة" style="height:36px;border:1px solid #8a8886;padding:0 10px;font:15px Tajawal"></div><div style="display:flex;gap:8px"><button class="sl-pb" id="mOk">إغلاق العرض الرئيسي</button><button class="sl-sbtn" id="mClr">مسح التنسيق</button></div>`);
    const m = Object.assign({}, M); $$('#mBg button,#mTc button', $('#mbox')).forEach(b => b.onclick = () => { const k = b.parentNode.id === 'mBg' ? 'bg' : 'tc'; m[k] = b.dataset.c; $$('button', b.parentNode).forEach(x => x.classList.toggle('on', x === b)); });
    $('#mOk').onclick = () => { m.font = $('#mFont').value; m.logo = $('#mLogo').value.trim(); LAB.modal(); snap(); T.master = (m.bg || m.tc || m.font || m.logo) ? m : null; T.dirty = true; changed(true); LAB.event('master:edit'); LAB.event('master:close'); toast('✔ طُبّق تنسيق الشريحة الرئيسية على كل الشرائح'); };
    $('#mClr').onclick = () => { LAB.modal(); snap(); T.master = null; changed(true); LAB.event('master:edit'); };
  }
  Object.assign(A, {
    chartDlg: () => { LAB.modal(`<h2>📊 إدراج مخطط</h2><div class="sl-icg">${[['bar', 'أعمدة', '📊'], ['line', 'خطي', '📈'], ['pie', 'دائري', '🥧'], ['barh', 'أشرطة', '☰'], ['area', 'مساحي', '◭']].map(([k, n, i]) => `<button data-ck="${k}"><span style="font-size:30px">${i}</span>${n}</button>`).join('')}</div>`); $$('[data-ck]', $('#mbox')).forEach(b => b.onclick = () => { LAB.modal(); const e = { type: 'chart', ctype: b.dataset.ck, ctitle: '', x: 120, y: 60, w: 400, h: 250, cats: ['الفئة ١', 'الفئة ٢', 'الفئة ٣', 'الفئة ٤'], series: [{ name: 'السلسلة ١', vals: [4.3, 2.5, 3.5, 4.5] }, { name: 'السلسلة ٢', vals: [2.4, 4.4, 1.8, 2.8] }], legend: true, labels: false, showTitle: true, grid: true }; if (e.ctype === 'pie') e.series = [e.series[0]]; const ne = addX(e); LAB.event('chart:insert'); LAB.event('chart:' + e.ctype); dataDlg(ne, true); }); },
    chartData: () => { const e = selX('chart'); if (e) dataDlg(e, false); },
    ctype: v => { const e = selX('chart'); if (!e) return; snap(); e.ctype = v; if (v === 'pie' && e.series.length > 1) toast('المخطط الدائري يعرض السلسلة الأولى فقط'); changed(true); LAB.event('chart:type'); LAB.event('chart:' + v); },
    celem: v => { const e = selX('chart'); if (!e) return; snap(); if (v === 'title') { e.showTitle = e.showTitle === false; if (e.showTitle && !e.ctitle) LAB.prompt2('عنوان المخطط', '', t => { snap(); e.ctitle = t.trim(); changed(true); LAB.event('chart:title'); }); } else if (v === 'labels') e.labels = !e.labels; else if (v === 'legend') e.legend = e.legend === false; else if (v === 'grid') e.grid = e.grid === false; changed(true); LAB.event('chart:elem'); LAB.event('chart:' + v); },
    cstyle: v => { const e = selX('chart'); if (!e) return; snap(); e.pst = +v; changed(true); LAB.event('chart:style'); },
    smartDlg: () => { const TT = [['process', 'عملية', '➜'], ['list', 'قائمة', '☰'], ['cycle', 'دورة', '⟳'], ['pyramid', 'هرم', '▲']]; LAB.modal(`<h2>🔷 اختيار رسم SmartArt</h2><div class="sl-icg" style="grid-template-columns:repeat(4,1fr)">${TT.map(([k, n, i]) => `<button data-sk="${k}"><span style="font-size:30px;color:#2b6cc4">${i}</span>${n}</button>`).join('')}</div>`); $$('[data-sk]', $('#mbox')).forEach(b => b.onclick = () => { LAB.modal(); addX({ type: 'smart', stype: b.dataset.sk, scolor: 'blue', sst: 1, items: ['النص ١', 'النص ٢', 'النص ٣'], x: 100, y: 100, w: 440, h: 170 }); LAB.event('smart:insert'); toast('✔ أُدرج رسم SmartArt — انقر على النص لتعديله'); }); },
    satype: v => { const e = selX('smart'); if (!e) return; snap(); e.stype = v; changed(true); LAB.event('smart:type'); }, sacolor: v => { const e = selX('smart'); if (!e) return; snap(); e.scolor = v; changed(true); LAB.event('smart:color'); }, sastyle: v => { const e = selX('smart'); if (!e) return; snap(); e.sst = +v; changed(true); LAB.event('smart:style'); },
    saadd: () => { const e = selX('smart'); if (!e) return; snap(); e.items.push('نص جديد'); changed(true); LAB.event('smart:add'); },
    audioDlg: () => { const L = audioList(); LAB.modal(`<h2>🔊 إدراج صوت</h2><p style="font-size:14px;margin-top:0">اختر المقطع الصوتي:</p><div class="picgrid" style="grid-template-columns:1fr">${L.map((a, i) => `<button class="sl-sbtn" data-au="${i}" style="height:44px;text-align:right">🔊 ${esc(a[0])} ${a[1] === 'file' ? '<small style="color:#888">(من جهازك)</small>' : ''}</button>`).join('')}</div>`); $$('[data-au]', $('#mbox')).forEach(b => b.onclick = () => { LAB.modal(); const a = L[+b.dataset.au]; addX({ type: 'audio', name: a[0].replace(/\.(mp3|wav)$/, ''), src: a[1], x: 470, y: 305, w: 150, h: 46 }); LAB.event('audio:insert'); toast('✔ أُدرج الصوت — اضغط 🔊 لتجربته'); }); },
    aplay: () => { const e = selX('audio'); if (e) playTone(e.name, false); }, aauto: () => { const e = selX('audio'); if (!e) return; snap(); e.auto = !e.auto; changed(false); xCtx(); LAB.event('audio:auto'); }, aloop: () => { const e = selX('audio'); if (!e) return; snap(); e.loop = !e.loop; changed(false); xCtx(); LAB.event('audio:loop'); }, ahide: () => { const e = selX('audio'); if (!e) return; snap(); e.hide = !e.hide; changed(false); xCtx(); LAB.event('audio:hide'); },
    xdel: () => A.delEl(),
    hfDlg: () => { const h = sl().hf || {}; LAB.modal(`<h2>🔖 رأس وتذييل</h2><label class="sl-ck"><input type="checkbox" id="hfN" ${h.num ? 'checked' : ''}> رقم الشريحة</label><label class="sl-ck"><input type="checkbox" id="hfD" ${h.date ? 'checked' : ''}> التاريخ</label><label class="sl-ck"><input type="checkbox" id="hfT" ${h.text ? 'checked' : ''}> التذييل</label><div class="sl-fld"><input id="hfTx" value="${esc(h.text || '')}" placeholder="نص التذييل" style="height:36px;border:1px solid #8a8886;padding:0 10px;font:15px Tajawal"></div><div style="display:flex;gap:8px"><button class="sl-pb" id="hfAll">تطبيق على الكل</button><button class="sl-sbtn" id="hfOne">تطبيق</button><button class="sl-sbtn" onclick="LAB.modal()">إلغاء</button></div>`); const get = () => ({ num: $('#hfN').checked, date: $('#hfD').checked, text: $('#hfT').checked ? $('#hfTx').value.trim() : '' }); const go = all => { const v = get(); LAB.modal(); snap(); (all ? T.slides : [sl()]).forEach(s => { s.hf = v.num || v.date || v.text ? Object.assign({}, v) : null; }); changed(true); LAB.event('hf:set'); if (all) LAB.event('hf:all'); }; $('#hfAll').onclick = () => go(true); $('#hfOne').onclick = () => go(false); },
    sizeDlg: () => { LAB.modal(`<h2>⬜ حجم الشريحة</h2><div class="sl-icg" style="grid-template-columns:1fr 1fr"><button data-sz="169" class="${(T.size || '169') === '169' ? 'on' : ''}"><span style="font-size:30px">▭</span>عريض (١٦:٩)</button><button data-sz="43" class="${T.size === '43' ? 'on' : ''}"><span style="font-size:30px">▯</span>قياسي (٤:٣)</button></div>`); $$('[data-sz]', $('#mbox')).forEach(b => b.onclick = () => { const to = b.dataset.sz; LAB.modal(); if ((T.size || '169') === to) return; snap(); const k = to === '43' ? .75 : 1 / .75; T.slides.forEach(s => s.els.forEach(e => { e.x = Math.round(e.x * k); e.w = Math.round(e.w * k); })); T.size = to; changed(true); LAB.event('size:set'); LAB.event('size:' + to); toast('✔ تغيّر حجم الشريحة'); }); },
    masterDlg, layout: v => { snap(); const s = sl(), old = s.els, txt = r => { const e = old.find(x => x.type === 'text' && x.role === r); return e && plain(e) ? e.html : null; }; const keep = old.filter(e => e.type !== 'text' || !e.role); const ne = layoutEls(v); ne.forEach(e => { e.st0 = JSON.stringify(e.st); e.b0 = e.bullets ? 1 : 0; const t = txt(e.role) || (e.role === 'body' && txt('sub')) || (e.role === 'sub' && txt('body')); if (t) e.html = t; }); s.layout = v; s.els = ne.concat(keep); T.sel = null; changed(true); LAB.event('layout:set'); LAB.event('layout:' + v); },
    viewNormal: () => { const o = $('.sl-sorter', W.body); if (o) { o.remove(); W.refresh(true); } LAB.event('view:normal'); }, viewSorter: sorter, viewNotes: () => { const n = $('#sNotes', W.body); n.style.display = n.style.display === 'none' ? '' : 'none'; LAB.event('view:notes'); },
    grid: () => { stage.parentNode.classList.toggle('sl-gridon'); $('#sGrid', W.body).classList.toggle('on'); LAB.event('view:grid'); },
    rangeDlg: () => rangeDlgSl('إعداد عرض الشرائح (من… إلى…)', (a, b) => { LAB.event('show:range'); showFrom(0, Array.from({ length: b - a + 1 }, (_, i) => a + i)); }),
    customNew: () => { const n = T.slides.length; LAB.modal(`<h2>📑 عرض مخصص جديد</h2><div class="sl-fld"><label>اسم العرض المخصص</label><input id="csN" placeholder="مثل: عرض الصف" style="height:36px;border:1px solid #8a8886;padding:0 10px;font:15px Tajawal"></div><p style="font-size:13px;margin:6px 0">اختر الشرائح بالترتيب الذي تريده:</p><div class="sl-csl">${T.slides.map((s, i) => `<label class="sl-ck"><input type="checkbox" data-cs="${i}"> شريحة ${AR(i + 1)}: ${esc(summary(s).title || '(بلا عنوان)')}</label>`).join('')}</div><div style="display:flex;gap:8px;margin-top:10px"><button class="sl-pb" id="csOk">موافق</button><button class="sl-sbtn" onclick="LAB.modal()">إلغاء</button></div>`); $('#csOk').onclick = () => { const nm = $('#csN').value.trim(), list = $$('[data-cs]', $('#mbox')).filter(c => c.checked).map(c => +c.dataset.cs); if (!nm) return toast('اكتب اسمًا للعرض'); if (!list.length) return toast('اختر شريحة واحدة على الأقل'); LAB.modal(); snap(); T.customs = (T.customs || []).concat([{ name: nm, list }]); T.dirty = true; persist(); renderCustomList(); LAB.event('show:custom:new'); toast('✔ أُنشئ العرض المخصص «' + nm + '»'); LAB.check(); }; },
    customRun: v => { const c = (T.customs || [])[+v]; if (!c) return; LAB.event('show:custom'); showFrom(0, c.list.filter(i => T.slides[i])); },
  });
  /* ملاحظات المتحدث */
  $('.sl-main', W.body).insertAdjacentHTML('afterend', '<div class="sl-notes" id="sNotes"><textarea id="sNoteTx" placeholder="انقر لإضافة ملاحظات المتحدث"></textarea></div>');
  const nt = $('#sNoteTx', W.body); nt.oninput = () => { sl().notes = nt.value; T.dirty = true; persist(); LAB.event('notes:edit'); LAB.check(); };
  const uU2 = updateUI; updateUI = function () { uU2(); if (document.activeElement !== nt) nt.value = sl().notes || ''; renderCustomList(); const sw = SWd(); const sg = $('.sl-stagew', W.body); if (sg) sg.style.width = sw + 'px'; };
  /* التصدير في ملف */
  const bsEl = $('#sBs', W.body); $('.sl-bsnav', bsEl).insertAdjacentHTML('beforeend', '<button data-act="bsExport" id="sBsExp">تصدير</button>');
  bsEl.insertAdjacentHTML('beforeend', `<div class="sl-bsm" id="sExp" style="display:none"><h2>تصدير</h2><p style="font-size:14px;color:#555">أنشئ نسخة من العرض بصيغة أخرى:</p><div class="sl-icg" style="grid-template-columns:repeat(3,1fr);max-width:520px"><button data-exp="pdf" id="sExpPdf"><span style="font-size:30px">📄</span>إنشاء مستند PDF</button><button data-exp="mp4" id="sExpMp4"><span style="font-size:30px">🎬</span>إنشاء فيديو</button><button data-exp="png" id="sExpPng"><span style="font-size:30px">🖼</span>حفظ الشرائح كصور</button></div><div id="sExpMsg" style="margin-top:14px;font-size:14px;color:#0a7a4a"></div></div>`);
  $$('[data-exp]', bsEl).forEach(b => b.onclick = () => { const k = b.dataset.exp; const nm0 = T.doc ? T.doc.name : 'عرض تقديمي1'; const nm = k === 'png' ? nm0 + ' (صور)' : nm0; LAB.fs.save({ name: nm, ext: k, app: 'slides', slides: JSON.parse(JSON.stringify(T.slides)), theme: T.theme, exported: T.slides.length }); LAB.event('export'); LAB.event('export:' + k); $('#sExpMsg', bsEl).textContent = '✔ تم إنشاء «' + nm + '.' + k + '» في المستندات (' + AR(T.slides.length) + ' شرائح)'; toast('✔ تم التصدير'); LAB.check(); });
  const showPane = k => { $$('.sl-bsm', bsEl).forEach(x => x.style.display = (x.id === 'sExp') === (k === 'exp') ? '' : 'none'); $$('.sl-bsnav button', bsEl).forEach(x => x.classList.toggle('on', k === 'exp' ? x.id === 'sBsExp' : x.id !== 'sBsExp' && /حفظ/.test(x.textContent))); };
  A.bsExport = () => showPane('exp'); $$('.sl-bsnav button', bsEl).forEach(x => { if (x.id !== 'sBsExp') x.addEventListener('click', () => showPane('save')); });
  /* القوائم المنسدلة خارج الشريط */
  W.body.addEventListener('click', ev => { const b = ev.target.closest('[data-dd]'); if (!b) return; const d = $('#' + b.dataset.dd, W.body); if (!d) return; if (d.parentNode !== W.body) W.body.appendChild(d); const br = b.getBoundingClientRect(), wr = W.body.getBoundingClientRect(), k = scl(); d.style.position = 'absolute'; d.style.top = ((br.bottom - wr.top) / k) + 'px'; d.style.right = 'auto'; d.style.left = Math.max(2, Math.min((br.left - wr.left) / k, W.body.clientWidth - 200)) + 'px'; d.style.maxHeight = '340px'; d.style.overflow = 'auto'; }, true);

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
  function showFrom(i, subset) {
    commitText(); const tx = subset ? subset.map(k => T.slides[k]) : T.slides; let idx = i, P = { step: 0, busy: false, ended: false }; T.show.runs++; LAB.event('show');
    const scr = $('#screen'), ov = el('div', { class: 'sl-pres', tabindex: '0' }), ws = Math.min(1312 / SWd(), 784 / 360), host = el('div', { class: 'sl-pw' });
    host.style.cssText = `width:${SWd()}px;height:360px;transform:scale(${ws});left:${(1312 - SWd() * ws) / 2}px;top:${(784 - 360 * ws) / 2}px`;
    ov.appendChild(host); ov.insertAdjacentHTML('beforeend', `<div class="sl-pbar"><button data-p="prev" title="السابق">❯</button><span id="sPn"></span><button data-p="next" title="التالي">❮</button><button data-p="esc" title="إنهاء العرض (Esc)">✕ إنهاء</button></div><div class="sl-pend" style="display:none">انتهى عرض الشرائح — انقر للخروج</div>`);
    scr.appendChild(ov); ov.focus();
    let cur = null;
    const setN = () => { $('#sPn', ov).textContent = AR(idx + 1) + ' / ' + AR(tx.length); };
    function enter(n, dir) {
      idx = n; P.step = 0; P.busy = true; setN(); T.show.seen[n] = 1;
      const s = tx[n], layer = slideDOM(s, 'static'); layer.classList.add('sl-layer'); const old = cur; host.appendChild(layer); cur = layer;
      animEls(s).forEach(e => { const nd = $(`.sl-el[data-id="${e.id}"]`, layer); if (nd) nd.style.opacity = '0'; });
      $$('svg.sl-clip', layer).forEach(v => { try { v.unpauseAnimations(); } catch (x) {} T.videoPlays++; }); stopTone(); (tx[idx] || { els: [] }).els.filter(e => e.type === 'audio' && e.auto).forEach(e => playTone(e.name, e.loop));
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
    function exit() { stopTone(); document.removeEventListener('keydown', key, true); ov.remove(); LAB.check(); W.el.classList.contains('min') || 0; }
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
  return { layout: s.layout, title: ti ? plain(ti) : '', texts, words, pics: s.els.filter(e => e.type === 'img').length, picNames: s.els.filter(e => e.type === 'img').map(e => e.name), shapes: s.els.filter(e => e.type === 'shape').length, videos: s.els.filter(e => e.type === 'video').length, trans: s.trans || 'none', anims: s.els.filter(e => e.anim && e.anim.type !== 'none').map(e => e.anim.type), bg: s.bg || '', fmt: s.els.some(hasFmt), bullets: s.els.some(e => e.bullets && plain(e)), els: s.els.length, charts: s.els.filter(e => e.type === 'chart').length, smarts: s.els.filter(e => e.type === 'smart').length, audios: s.els.filter(e => e.type === 'audio').length, notes: (s.notes || '').trim(), hf: s.hf || null };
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
  charts: () => ensure().slides.flatMap((s, i) => s.els.filter(e => e.type === 'chart').map(e => ({ slide: i, type: e.ctype, title: e.ctitle || '', cats: e.cats.slice(), series: e.series.map(x => ({ name: x.name, vals: x.vals.slice() })), legend: e.legend, labels: e.dl, w: e.w, h: e.h }))),
  smarts: () => ensure().slides.flatMap((s, i) => s.els.filter(e => e.type === 'smart').map(e => ({ slide: i, type: e.stype, items: e.items.slice(), color: e.scolor, style: e.sst }))),
  audios: () => ensure().slides.flatMap((s, i) => s.els.filter(e => e.type === 'audio').map(e => ({ slide: i, name: e.name, auto: !!e.auto, loop: !!e.loop, hide: !!e.hide }))),
  notes: () => ensure().slides.map(s => s.notes || ''), hf: () => ensure().slides.map(s => s.hf || null),
  master: () => ensure().master, size: () => ensure().size, customs: () => ensure().customs || [],
  layouts: () => ensure().slides.map(s => s.layout),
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

.sl-rib{overflow-x:auto}
.sl-chv{width:100%;height:100%;background:#fff;border:1px solid #d0d0d0}.sl-chv svg{width:100%;height:100%;display:block}
.sl-sa{display:flex;gap:6px;width:100%;height:100%;align-items:stretch;direction:rtl;font-size:15px}
.sl-sai{background:var(--sa,#2b6cc4);color:#fff;border-radius:8px;flex:1;display:flex;align-items:center;justify-content:center;text-align:center;padding:6px;outline:0;min-width:0;word-break:break-word}
.sl-sa-list{flex-direction:column}.sl-sa-cycle{flex-wrap:wrap;justify-content:center}.sl-sa-cycle .sl-sai{flex:0 0 40%;border-radius:50px}
.sl-sa-process .sl-sai{clip-path:polygon(0 0,88% 0,100% 50%,88% 100%,0 100%,12% 50%);border-radius:0}
.sl-sa-pyramid{flex-direction:column;align-items:center}.sl-sa-pyramid .sl-sai{width:100%;flex:1}.sl-sa-pyramid .sl-sai:nth-child(1){width:35%}.sl-sa-pyramid .sl-sai:nth-child(2){width:65%}
.sl-sast2 .sl-sai{background:#fff;color:var(--sa);border:3px solid var(--sa)}.sl-sast3 .sl-sai{background:linear-gradient(var(--sa),#000a);box-shadow:0 3px 6px #0005}
.sl-aud{display:flex;align-items:center;gap:8px;background:#f3f2f1;border:1px solid #8a8886;border-radius:23px;height:100%;padding:0 10px;font-size:13px;direction:rtl}
.sl-ap{border:0;background:#c43e1c;color:#fff;border-radius:50%;width:30px;height:30px;font-size:15px}
.sl-notes{flex:none;height:62px;background:#f3f2f1;border-top:1px solid #c8c6c4}.sl-notes textarea{width:100%;height:100%;border:0;resize:none;background:transparent;padding:6px 10px;font:13px Tajawal;direction:rtl;outline:0}
.sl-sorter{position:absolute;inset:0;background:#e9e9e9;z-index:30;display:flex;flex-direction:column}.sl-sh{display:flex;gap:6px;align-items:center;padding:8px 12px;background:#fff;border-bottom:1px solid #ccc}.sl-sh button{border:1px solid #bbb;background:#f6f6f6;border-radius:4px;padding:4px 10px;font:13px Tajawal}
.sl-sg{display:flex;flex-wrap:wrap;gap:12px;padding:14px;overflow:auto;align-content:flex-start}.sl-sc{border:3px solid transparent;background:#fff;padding:4px;text-align:center;font-size:12px}.sl-sc.on{border-color:#c43e1c}
.sl-icg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.sl-icg button{border:1px solid #bbb;background:#fafafa;border-radius:6px;padding:10px;font:13px Tajawal;display:flex;flex-direction:column;align-items:center;gap:4px}
.sl-ck{display:block;padding:3px 0;font-size:14px}.sl-csl{max-height:220px;overflow:auto}
.sl-ft{position:absolute;left:0;right:0;bottom:0;height:26px;display:flex;justify-content:space-between;align-items:center;padding:0 16px;font-size:13px;opacity:.8;pointer-events:none}
.sl-logo{position:absolute;left:12px;top:8px;font-size:15px;font-weight:700;opacity:.8}
.sl-bsm{padding:20px}
` });
})();
