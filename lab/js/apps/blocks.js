/* تطبيق: سكراتش (برمجة بالكتل) + كودو (تصميم الألعاب) — معمل المهارات الرقمية
   LAB.blocks: واجهة التصحيح لسكراتش — LAB.kodu: واجهة التصحيح لكودو
   تصميم: أ. فهد الشيخي */
(function () {
const { $, $$, el, AR } = LAB;
const BL = () => window.Blockly;
const CAT = { motion: '#4c97ff', looks: '#9966ff', sound: '#cf63cf', events: '#ffbf00', control: '#ffab19', sensing: '#5cb1d6', ops: '#59c059', vars: '#ff8c1a', pen: '#0fbd8c' };
const SW = 480, SH = 360;
const rad = d => d * Math.PI / 180;
const num = v => { const n = parseFloat(v); return isNaN(n) ? 0 : n; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const SVG = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const URI = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);

/* ═════════ مكتبة الكائنات والخلفيات والأصوات (ترسمها الشيفرة) ═════════ */
const SPRITES = {
  cat: { ar: 'قطة', en: 'Cat', w: 96, h: 100, tint: null, art: (t, i) => SVG(96, 100, `<path d="M70 70 Q96 60 88 34 Q86 30 82 34 Q86 56 66 62Z" fill="#ff9d1c" stroke="#a65e00" stroke-width="2"/><ellipse cx="46" cy="70" rx="26" ry="22" fill="#ffab19" stroke="#a65e00" stroke-width="2"/><path d="M30 86 q${i ? 6 : -2} 12 -${i ? 0 : 6} 12 h-8 q-2 -8 4 -12z" fill="#ffab19" stroke="#a65e00" stroke-width="2"/><path d="M58 86 q${i ? -2 : 6} 12 ${i ? 4 : 0} 12 h8 q2 -8 -4 -12z" fill="#ffab19" stroke="#a65e00" stroke-width="2"/><path d="M22 28 L26 6 L40 20Z M70 28 L66 6 L52 20Z" fill="#ffab19" stroke="#a65e00" stroke-width="2"/><ellipse cx="46" cy="36" rx="28" ry="24" fill="#ffab19" stroke="#a65e00" stroke-width="2"/><path d="M26 34 Q46 22 66 34 Q60 50 46 50 Q32 50 26 34Z" fill="#fff"/><ellipse cx="36" cy="34" rx="4.5" ry="6" fill="#222"/><ellipse cx="56" cy="34" rx="4.5" ry="6" fill="#222"/><circle cx="37.5" cy="32" r="1.6" fill="#fff"/><circle cx="57.5" cy="32" r="1.6" fill="#fff"/><path d="M43 42 h6 l-3 4z" fill="#d6537a"/><path d="M46 46 q-6 6 -12 2 M46 46 q6 6 12 2" stroke="#222" fill="none" stroke-width="1.5"/><path d="M20 40 h-14 M20 44 l-12 5 M72 40 h14 M72 44 l12 5" stroke="#222" stroke-width="1.2"/>`) },
  cat2: { ar: 'قطة', en: 'Cat2', w: 100, h: 62, tint: null, art: (t, i) => SVG(100, 62, `<path d="M12 30 Q-2 14 10 6 Q4 20 18 26Z" fill="#e8741a" stroke="#8a3d05" stroke-width="2"/><ellipse cx="46" cy="34" rx="34" ry="19" fill="#f08a24" stroke="#8a3d05" stroke-width="2"/><path d="M28 34 q4 -10 8 0 M44 30 q4 -10 8 0 M58 36 q4 -10 8 0" stroke="#8a3d05" fill="none" stroke-width="2.5"/><path d="M${i ? 30 : 26} 48 l-4 12 h9 M${i ? 62 : 66} 48 l4 12 h-9" fill="#f08a24" stroke="#8a3d05" stroke-width="2"/><circle cx="82" cy="28" r="15" fill="#f08a24" stroke="#8a3d05" stroke-width="2"/><path d="M72 18 L74 6 L82 14Z M90 16 L94 5 L96 20Z" fill="#f08a24" stroke="#8a3d05" stroke-width="2"/><circle cx="87" cy="25" r="3" fill="#222"/><circle cx="95" cy="30" r="2.2" fill="#d6537a"/><path d="M92 33 h8 M92 36 l8 3" stroke="#222"/>`) },
  mouse: { ar: 'فأر', en: 'Mouse1', w: 80, h: 50, tint: null, art: (t, i) => SVG(80, 50, `<path d="M12 28 Q0 20 6 8 Q4 22 16 24" fill="none" stroke="#777" stroke-width="3"/><ellipse cx="38" cy="30" rx="26" ry="15" fill="#8f9aa3" stroke="#4c555c" stroke-width="2"/><circle cx="58" cy="26" r="12" fill="#8f9aa3" stroke="#4c555c" stroke-width="2"/><circle cx="52" cy="14" r="7" fill="#c9a0a8" stroke="#4c555c" stroke-width="2"/><circle cx="62" cy="22" r="2.6" fill="#111"/><circle cx="70" cy="28" r="2.4" fill="#d6537a"/><path d="M${i ? 24 : 20} 42 l-2 6 h7 M${i ? 46 : 50} 42 l2 6 h-7" stroke="#4c555c" stroke-width="2" fill="#8f9aa3"/>`) },
  button: { ar: 'زر', en: 'Button', w: 60, h: 60, tint: '#3d7eb9', tintable: 1, art: (t, i) => SVG(60, 60, `<circle cx="30" cy="30" r="27" fill="${t}" stroke="#0004" stroke-width="3"/><circle cx="30" cy="30" r="19" fill="none" stroke="#fff6" stroke-width="3"/><path d="M20 20 L40 40 M40 20 L20 40" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`) },
  ball: { ar: 'كرة سلة', en: 'Basketball', w: 52, h: 52, tint: null, art: () => SVG(52, 52, `<circle cx="26" cy="26" r="24" fill="#f28c28" stroke="#6b2d00" stroke-width="2"/><path d="M2 26 H50 M26 2 V50 M8 8 Q26 26 8 44 M44 8 Q26 26 44 44" fill="none" stroke="#6b2d00" stroke-width="2"/>`) },
  fish: { ar: 'سمكة', en: 'Fish', w: 80, h: 50, tint: null, art: (t, i) => SVG(80, 50, `<path d="M58 25 L${i ? 78 : 76} ${i ? 8 : 12} L${i ? 74 : 72} 25 L${i ? 78 : 76} ${i ? 42 : 38}Z" fill="#ff7a1a" stroke="#a63d00" stroke-width="2"/><ellipse cx="34" cy="25" rx="30" ry="19" fill="#ff8c2a" stroke="#a63d00" stroke-width="2"/><path d="M26 7 Q22 25 26 43 M42 8 Q46 25 42 42" stroke="#fff" stroke-width="6" fill="none"/><path d="M26 7 Q22 25 26 43 M42 8 Q46 25 42 42" stroke="#333" stroke-width="1" fill="none" opacity=".35"/><circle cx="14" cy="21" r="4.5" fill="#fff"/><circle cx="13" cy="21" r="2.2" fill="#111"/>`) },
  jellyfish: { ar: 'قنديل بحر', en: 'Jellyfish', w: 70, h: 90, tint: null, art: (t, i) => SVG(70, 90, `<path d="M8 40 Q8 4 35 4 Q62 4 62 40Z" fill="#f4c6d8" stroke="#c0728f" stroke-width="2"/><path d="${[14, 25, 36, 47, 56].map((x, k) => `M${x} 40 q${(k + i) % 2 ? 8 : -8} 16 0 26 q${(k + i) % 2 ? -8 : 8} 12 0 22`).join(' ')}" stroke="#e08fae" stroke-width="3" fill="none"/><circle cx="26" cy="24" r="3" fill="#c0728f"/><circle cx="44" cy="24" r="3" fill="#c0728f"/>`) },
  key: { ar: 'مفتاح', en: 'Key', w: 90, h: 40, tint: null, art: () => SVG(90, 40, `<circle cx="16" cy="20" r="13" fill="none" stroke="#d9a400" stroke-width="7"/><circle cx="16" cy="20" r="4" fill="#d9a400"/><rect x="27" y="16" width="58" height="8" rx="3" fill="#e8b800" stroke="#a67c00" stroke-width="1.5"/><rect x="62" y="22" width="8" height="14" fill="#e8b800" stroke="#a67c00" stroke-width="1.5"/><rect x="76" y="22" width="8" height="10" fill="#e8b800" stroke="#a67c00" stroke-width="1.5"/>`) },
  diver: { ar: 'غواص', en: 'Diver1', w: 100, h: 50, tint: null, art: (t, i) => SVG(100, 50, `<path d="M4 ${i ? 20 : 14} l22 8 l-22 ${i ? 10 : 14}Z" fill="#2b9fc9" stroke="#145a77" stroke-width="2"/><ellipse cx="46" cy="27" rx="30" ry="9" fill="#6b3fb5" stroke="#3b1c78" stroke-width="2"/><path d="M60 24 l30 ${i ? -4 : 2} M60 30 l28 ${i ? 8 : 4}" stroke="#6b3fb5" stroke-width="7" stroke-linecap="round"/><circle cx="84" cy="25" r="10" fill="#f2c9a0" stroke="#8a5a2b" stroke-width="2"/><rect x="82" y="19" width="14" height="11" rx="5" fill="#bfe9ff" stroke="#145a77" stroke-width="2"/><path d="M34 20 q6 -10 12 0 Z" fill="#2b9fc9"/>`) },
  rocket: { ar: 'صاروخ', en: 'Rocket', w: 44, h: 96, tint: null, art: () => SVG(44, 96, `<path d="M22 2 Q42 26 38 62 H6 Q2 26 22 2Z" fill="#eef2f5" stroke="#6b7a85" stroke-width="2"/><circle cx="22" cy="34" r="8" fill="#4aa8e0" stroke="#2b6a94" stroke-width="2"/><path d="M6 46 L-2 70 L8 62Z M38 46 L46 70 L36 62Z" fill="#e0453a"/><path d="M12 64 h20 l-4 22 q-6 8 -12 0Z" fill="#ffb02e"/>`) },
};
const BACKS = {
  blank: { ar: 'أبيض', en: 'Blank', tint: null, art: () => `<rect width="480" height="360" fill="#fff"/>` },
  basketball1: { ar: 'ملعب كرة سلة', en: 'Basketball 1', tint: null, art: () => `<rect width="480" height="360" fill="#8fd4cc"/><g fill="#6fb9b0"><rect x="10" y="150" width="50" height="110"/><rect x="80" y="110" width="60" height="150"/><rect x="330" y="120" width="70" height="140"/><rect x="420" y="160" width="50" height="100"/></g><g fill="#4f8fa8"><rect x="40" y="190" width="70" height="70"/><rect x="380" y="170" width="60" height="90"/></g><rect y="215" width="480" height="40" fill="#9fb2c0" opacity=".6"/><g stroke="#33414d" stroke-width="1"><path d="M0 232 H480"/>${Array.from({ length: 40 }, (_, k) => `<path d="M${k * 12} 215 V255"/>`).join('')}</g><rect y="258" width="480" height="102" fill="#d2cdbd"/><rect y="252" width="480" height="8" fill="#2d3a45"/><rect x="214" y="130" width="52" height="100" fill="#2b3640"/><rect x="190" y="62" width="100" height="70" fill="#fff" stroke="#2b3640" stroke-width="4"/><rect x="222" y="92" width="36" height="26" fill="none" stroke="#e0453a" stroke-width="3"/><path d="M216 126 h48 l-8 18 h-32z" fill="none" stroke="#e8e8e8" stroke-width="2"/><path d="M130 358 Q130 262 240 262 Q350 262 350 358" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/><ellipse cx="240" cy="270" rx="78" ry="34" fill="#fff" stroke="#fff" stroke-width="3"/>` },
  underwater1: { ar: 'تحت الماء', en: 'Underwater 1', tint: null, art: () => `<defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3f9bb8"/><stop offset="1" stop-color="#14527a"/></linearGradient></defs><rect width="480" height="360" fill="url(#w)"/><g opacity=".18" fill="#fff"><path d="M60 0 L110 0 L190 360 L90 360Z"/><path d="M260 0 L300 0 L400 360 L320 360Z"/></g><path d="M0 300 Q120 270 240 300 T480 295 V360 H0Z" fill="#d9c79a"/><path d="M0 320 Q150 300 300 322 T480 316 V360 H0Z" fill="#c9b684"/><g stroke="#2f7d4f" stroke-width="5" fill="none"><path d="M40 300 q-14 -40 0 -80 M52 300 q10 -30 -2 -60 M410 300 q-12 -46 2 -86 M424 300 q10 -34 -4 -64"/></g><g fill="#e0558a"><ellipse cx="150" cy="288" rx="22" ry="14"/><ellipse cx="320" cy="286" rx="26" ry="16"/></g><g fill="#b44bd0"><ellipse cx="200" cy="292" rx="16" ry="10"/></g>` },
  rays: { ar: 'أشعة', en: 'Rays', tint: '#ffffff', tintable: 1, art: t => `<rect width="480" height="360" fill="${t}"/><g fill="#0000000f">${Array.from({ length: 24 }, (_, k) => { const a1 = k * 15, a2 = a1 + 7.5; const P = a => `${240 + 600 * Math.cos(rad(a))} ${180 + 600 * Math.sin(rad(a))}`; return `<path d="M240 180 L${P(a1)} L${P(a2)}Z"/>`; }).join('')}</g><circle cx="240" cy="180" r="4" fill="#fff"/>` },
  space: { ar: 'فضاء', en: 'Space', tint: null, art: () => `<rect width="480" height="360" fill="#0b1030"/>${Array.from({ length: 70 }, (_, k) => `<circle cx="${(k * 97) % 480}" cy="${(k * 53) % 360}" r="${k % 5 ? 1 : 2}" fill="#fff" opacity="${.5 + (k % 4) / 8}"/>`).join('')}<circle cx="380" cy="80" r="40" fill="#e5703a"/><circle cx="366" cy="70" r="9" fill="#c85a28"/><circle cx="395" cy="95" r="6" fill="#c85a28"/><circle cx="90" cy="290" r="26" fill="#6ab0e8"/><path d="M70 285 q12 -10 24 2 q6 10 -2 16" fill="#4c9a5a"/>` },
  field: { ar: 'ملعب كرة قدم', en: 'Soccer', tint: null, art: () => `<rect width="480" height="360" fill="#4cae56"/>${Array.from({ length: 8 }, (_, k) => `<rect x="${k * 60}" width="30" height="360" fill="#44a24e"/>`).join('')}<g fill="none" stroke="#fff" stroke-width="4"><rect x="20" y="20" width="440" height="320"/><path d="M240 20 V340"/><circle cx="240" cy="180" r="48"/><rect x="20" y="110" width="70" height="140"/><rect x="390" y="110" width="70" height="140"/></g>` },
  sea: { ar: 'بحر وسماء', en: 'Beach', tint: null, art: () => `<rect width="480" height="190" fill="#8fd3f4"/><circle cx="400" cy="60" r="30" fill="#ffd54a"/><rect y="150" width="480" height="110" fill="#2b8fd6"/><path d="M0 170 q30 -10 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" stroke="#fff" fill="none" stroke-width="3" opacity=".6"/><rect y="250" width="480" height="110" fill="#f0d89a"/><path d="M60 250 q40 -50 70 -10" fill="#3a9d4a"/>` },
};
const SOUNDS = {
  'Meow': { ar: 'مواء', dur: .5, play: ac => tone(ac, [[620, 0], [900, .15], [520, .45]], .5, 'sawtooth', .05, 1600) },
  'Basketball bounce': { ar: 'ارتداد كرة السلة', dur: .22, play: ac => tone(ac, [[170, 0], [80, .2]], .22, 'sine', .35) },
  'Pop': { ar: 'فقاعة', dur: .12, play: ac => tone(ac, [[900, 0], [250, .1]], .12, 'sine', .2) },
  'Collect': { ar: 'جمع نقطة', dur: .3, play: ac => { tone(ac, [[660, 0]], .12, 'square', .08); setTimeout(() => tone(ac, [[990, 0]], .18, 'square', .08), 110); } },
  'Boing': { ar: 'نطّة', dur: .45, play: ac => tone(ac, [[220, 0], [560, .12], [260, .4]], .45, 'triangle', .22) },
  'Drum': { ar: 'طبل', dur: .3, play: ac => tone(ac, [[140, 0], [60, .28]], .3, 'triangle', .4) },
};
let AC = null;
function tone(ac, pts, dur, type, vol, lp) { try { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(pts[0][0], ac.currentTime); pts.forEach(p => o.frequency.linearRampToValueAtTime(p[0], ac.currentTime + p[1])); g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + dur); let n = o; if (lp) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); n = f; } n.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur + .02); } catch (e) {} }
function playSound(name) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const s = SOUNDS[name]; if (s) s.play(AC); } catch (e) {} }
const imgCache = {};
function getImg(key, svg, onload) { let c = imgCache[key]; if (!c) { c = imgCache[key] = new Image(); c.src = URI(svg); c.onload = () => onload && onload(); } return c.complete && c.naturalWidth ? c : null; }
const thumb = (svg) => URI(svg);
const backSvg = (kind, tint) => SVG(SW, SH, BACKS[kind].art(tint || BACKS[kind].tint));

/* ═════════ تعريف اللبنات ═════════ */
let blocksDefined = false;
const KEYS = [['مسافة', 'space'], ['سهم لأعلى', 'up'], ['سهم لأسفل', 'down'], ['سهم لليمين', 'right'], ['سهم لليسار', 'left']].concat('abcdefghijklmnopqrstuvwxyz0123456789'.split('').map(k => [k, k]));
function soundOpts() { const names = []; const cur = S && S.targets[S.cur]; if (cur) cur.sounds.forEach(n => names.push(n)); S && S.targets.forEach(t => t.sounds.forEach(n => { if (!names.includes(n)) names.push(n); })); return names.length ? names.map(n => [n, n]) : [['—', '—']]; }
function bgOpts() { return S ? S.stage.backdrops.map(b => [b.en, b.en]) : [['—', '—']]; }
function touchOpts() { const o = [['حافة المنصة', '_edge_'], ['مؤشر الفأرة', '_mouse_']]; if (S) S.sprites().forEach(s => o.push([s.name, s.id])); return o; }
function defineBlocks() {
  if (blocksDefined) return; blocksDefined = true; const B = BL();
  const D = [];
  /* صيغة مختصرة: [النوع, النص, الفئة, الشكل, حقول...]  الحقول: n=رقم، s=نص، b=منطقي، d=قائمة، t=نص ثابت، c=لون، S=كتلة داخلية */
  const mk = (type, msg, cat, shape, args = []) => {
    const o = { type, message0: msg, args0: [], style: cat === 'events' && shape === 'hat' ? 'hat_events' : cat + '_blocks' };
    args.forEach(a => { const [k, name, extra] = a; if (k === 'n') o.args0.push({ type: 'input_value', name }); else if (k === 's') o.args0.push({ type: 'input_value', name }); else if (k === 'b') o.args0.push({ type: 'input_value', name, check: 'Boolean' }); else if (k === 'd') o.args0.push({ type: 'field_dropdown', name, options: extra }); else if (k === 't') o.args0.push({ type: 'field_input', name, text: extra }); else if (k === 'c') o.args0.push({ type: 'field_colour', name, colour: extra }); else if (k === 'S') o.args0.push({ type: 'input_statement', name }); else if (k === 'L') o.args0.push({ type: 'input_dummy' }); });
    let i = 1; o.message0 = msg;
    if (shape === 'stack') { o.previousStatement = null; o.nextStatement = null; } else if (shape === 'hat') { o.nextStatement = null; } else if (shape === 'cap') { o.previousStatement = null; } else if (shape === 'rep') { o.output = null; } else if (shape === 'bool') { o.output = 'Boolean'; }
    D.push(o);
  };
  const N = n => ['n', n], Sx = n => ['s', n], Bx = n => ['b', n], St = n => ['S', n];
  const dd = (n, o) => ['d', n, o];
  /* الحركة */
  mk('motion_move', 'تحرّك %1 خطوة', 'motion', 'stack', [N('STEPS')]);
  mk('motion_turnright', 'استدر ⟳ %1 درجة', 'motion', 'stack', [N('DEG')]);
  mk('motion_turnleft', 'استدر ⟲ %1 درجة', 'motion', 'stack', [N('DEG')]);
  mk('motion_goto', 'اذهب إلى x: %1 y: %2', 'motion', 'stack', [N('X'), N('Y')]);
  mk('motion_glide', 'انزلق خلال %1 ثانية إلى x: %2 y: %3', 'motion', 'stack', [N('SECS'), N('X'), N('Y')]);
  mk('motion_point', 'اتجه نحو %1 درجة', 'motion', 'stack', [N('DIR')]);
  mk('motion_changex', 'غيّر x بمقدار %1', 'motion', 'stack', [N('DX')]);
  mk('motion_setx', 'اجعل x يساوي %1', 'motion', 'stack', [N('X')]);
  mk('motion_changey', 'غيّر y بمقدار %1', 'motion', 'stack', [N('DY')]);
  mk('motion_sety', 'اجعل y يساوي %1', 'motion', 'stack', [N('Y')]);
  mk('motion_bounce', 'ارتد إذا لامست الحافة', 'motion', 'stack', []);
  mk('motion_rotstyle', 'اجعل نمط التدوير %1', 'motion', 'stack', [dd('STYLE', [['يمين / يسار', 'lr'], ['لا تدور', 'none'], ['كل الاتجاهات', 'all']])]);
  mk('motion_x', 'الموقع x', 'motion', 'rep'); mk('motion_y', 'الموقع y', 'motion', 'rep'); mk('motion_dir', 'الاتجاه', 'motion', 'rep');
  /* المظاهر */
  mk('looks_say', 'قل %1', 'looks', 'stack', [Sx('MSG')]);
  mk('looks_sayfor', 'قل %1 لمدة %2 ثانية', 'looks', 'stack', [Sx('MSG'), N('SECS')]);
  mk('looks_think', 'فكّر في %1', 'looks', 'stack', [Sx('MSG')]);
  mk('looks_thinkfor', 'فكّر في %1 لمدة %2 ثانية', 'looks', 'stack', [Sx('MSG'), N('SECS')]);
  mk('looks_nextcostume', 'المظهر التالي', 'looks', 'stack', []);
  mk('looks_setbg', 'غيّر الخلفية إلى %1', 'looks', 'stack', [dd('BG', bgOpts)]);
  mk('looks_nextbg', 'الخلفية التالية', 'looks', 'stack', []);
  mk('looks_changesize', 'غيّر الحجم بمقدار %1', 'looks', 'stack', [N('D')]);
  mk('looks_setsize', 'اجعل الحجم %1 %', 'looks', 'stack', [N('S')]);
  mk('looks_show', 'أظهر', 'looks', 'stack', []); mk('looks_hide', 'اختفِ', 'looks', 'stack', []);
  mk('looks_size', 'الحجم', 'looks', 'rep');
  /* الصوت */
  mk('sound_play', 'شغّل الصوت %1', 'sound', 'stack', [dd('SOUND', soundOpts)]);
  mk('sound_playuntil', 'شغّل الصوت %1 حتى ينتهي', 'sound', 'stack', [dd('SOUND', soundOpts)]);
  mk('sound_stopall', 'أوقف كل الأصوات', 'sound', 'stack', []);
  /* الأحداث */
  mk('event_flag', 'عند النقر على 🏴', 'events', 'hat', []);
  mk('event_key', 'عند الضغط على مفتاح %1', 'events', 'hat', [dd('KEY', KEYS)]);
  mk('event_click', 'عند النقر على هذا الكائن', 'events', 'hat', []);
  mk('event_receive', 'عند استلام رسالة %1', 'events', 'hat', [['t', 'MSG', 'رسالة1']]);
  mk('event_broadcast', 'أرسل رسالة %1', 'events', 'stack', [['t', 'MSG', 'رسالة1']]);
  mk('event_broadcastwait', 'أرسل رسالة %1 وانتظر', 'events', 'stack', [['t', 'MSG', 'رسالة1']]);
  /* التحكم */
  mk('control_wait', 'انتظر %1 ثانية', 'control', 'stack', [N('SECS')]);
  mk('control_repeat', 'كرّر %1 مرة %2 %3', 'control', 'stack', [N('TIMES'), ['L'], St('DO')]);
  mk('control_forever', 'كرّر باستمرار %1 %2', 'control', 'cap', [['L'], St('DO')]);
  mk('control_if', 'إذا %1 إذًا %2 %3', 'control', 'stack', [Bx('COND'), ['L'], St('DO')]);
  mk('control_ifelse', 'إذا %1 إذًا %2 %3 وإلا %4 %5', 'control', 'stack', [Bx('COND'), ['L'], St('DO'), ['L'], St('ELSE')]);
  mk('control_until', 'كرّر حتى %1 %2 %3', 'control', 'stack', [Bx('COND'), ['L'], St('DO')]);
  mk('control_waituntil', 'انتظر حتى %1', 'control', 'stack', [Bx('COND')]);
  mk('control_stop', 'أوقف %1', 'control', 'cap', [dd('WHAT', [['الكل', 'all'], ['هذا المقطع', 'this']])]);
  /* الاستشعار */
  mk('sense_touching', 'هل يلامس %1 ؟', 'sensing', 'bool', [dd('OBJ', touchOpts)]);
  mk('sense_key', 'هل المفتاح %1 مضغوط؟', 'sensing', 'bool', [dd('KEY', KEYS)]);
  mk('sense_ask', 'اسأل %1 وانتظر', 'sensing', 'stack', [Sx('Q')]);
  mk('sense_answer', 'الإجابة', 'sensing', 'rep');
  /* العمليات */
  [['add', '+'], ['sub', '−'], ['mul', '×'], ['div', '÷']].forEach(([k, s]) => mk('op_' + k, `%1 ${s} %2`, 'ops', 'rep', [N('A'), N('B')]));
  mk('op_random', 'اختر عددًا عشوائيًا من %1 إلى %2', 'ops', 'rep', [N('A'), N('B')]);
  [['gt', '>'], ['lt', '<'], ['eq', '=']].forEach(([k, s]) => mk('op_' + k, `%1 ${s} %2`, 'ops', 'bool', [Sx('A'), Sx('B')]));
  mk('op_and', '%1 و %2', 'ops', 'bool', [Bx('A'), Bx('B')]); mk('op_or', '%1 أو %2', 'ops', 'bool', [Bx('A'), Bx('B')]); mk('op_not', 'ليس %1', 'ops', 'bool', [Bx('A')]);
  mk('op_join', 'ادمج %1 و %2', 'ops', 'rep', [Sx('A'), Sx('B')]);
  /* القلم */
  mk('pen_down', 'أنزل القلم', 'pen', 'stack', []); mk('pen_up', 'ارفع القلم', 'pen', 'stack', []);
  mk('pen_color', 'اجعل لون القلم %1', 'pen', 'stack', [['c', 'COLOUR', '#0fbd8c']]);
  mk('pen_setsize', 'اجعل حجم القلم %1', 'pen', 'stack', [N('SIZE')]);
  mk('pen_changesize', 'غيّر حجم القلم بمقدار %1', 'pen', 'stack', [N('SIZE')]);
  mk('pen_clear', 'امسح المنصة', 'pen', 'stack', []);
  mk('pen_stamp', 'اطبع الكائن', 'pen', 'stack', []);
  B.common.defineBlocksWithJsonArray(D);
}
function makeTheme() {
  const B = BL(), bs = {};
  Object.entries(CAT).forEach(([k, c]) => { bs[k + '_blocks'] = { colourPrimary: c }; });
  bs.hat_events = { colourPrimary: CAT.events, hat: 'cap' };
  bs.variable_blocks = { colourPrimary: CAT.vars }; bs.variable_dynamic_blocks = { colourPrimary: CAT.vars };
  return B.Theme.defineTheme('scratchlab', { base: B.Themes.Zelos, name: 'scratchlab', blockStyles: bs, fontStyle: { family: 'Tajawal, sans-serif', weight: '700', size: 11 }, componentStyles: { workspaceBackgroundColour: '#f9f9f9', toolboxBackgroundColour: '#fff', flyoutBackgroundColour: '#f9f9f9', scrollbarColour: '#cecdce', insertionMarkerColour: '#000', insertionMarkerOpacity: .2 } });
}
/* قائمة اللبنات */
const sh = (t, f, v) => `<shadow type="${t}"><field name="${f}">${v}</field></shadow>`;
const nb = (type, ins = {}, fld = {}) => `<block type="${type}">${Object.entries(fld).map(([k, v]) => `<field name="${k}">${v}</field>`).join('')}${Object.entries(ins).map(([k, v]) => `<value name="${k}">${typeof v === 'number' ? sh('math_number', 'NUM', v) : typeof v === 'string' ? sh('text', 'TEXT', v) : v.raw}</value>`).join('')}</block>`;
const cat = (name, color, body, extra = '') => `<category name="${name}" colour="${color}" ${extra}>${body}</category>`;
function toolboxXml(isStage) {
  const T = [];
  if (!isStage) T.push(cat('الحركة', CAT.motion, [nb('motion_move', { STEPS: 10 }), nb('motion_turnright', { DEG: 15 }), nb('motion_turnleft', { DEG: 15 }), nb('motion_goto', { X: 0, Y: 0 }), nb('motion_glide', { SECS: 1, X: 0, Y: 0 }), nb('motion_point', { DIR: 90 }), nb('motion_changex', { DX: 10 }), nb('motion_setx', { X: 0 }), nb('motion_changey', { DY: 10 }), nb('motion_sety', { Y: 0 }), nb('motion_bounce'), nb('motion_rotstyle'), nb('motion_x'), nb('motion_y'), nb('motion_dir')].join('')));
  T.push(cat('المظاهر', CAT.looks, [nb('looks_sayfor', { MSG: 'مرحبًا!', SECS: 2 }), nb('looks_say', { MSG: 'مرحبًا!' }), nb('looks_thinkfor', { MSG: 'همم...', SECS: 2 }), nb('looks_think', { MSG: 'همم...' }), !isStage && nb('looks_nextcostume'), nb('looks_setbg'), nb('looks_nextbg'), !isStage && nb('looks_changesize', { D: 10 }), !isStage && nb('looks_setsize', { S: 100 }), !isStage && nb('looks_show'), !isStage && nb('looks_hide'), !isStage && nb('looks_size')].filter(Boolean).join('')));
  T.push(cat('الصوت', CAT.sound, [nb('sound_play'), nb('sound_playuntil'), nb('sound_stopall')].join('')));
  T.push(cat('الأحداث', CAT.events, [nb('event_flag'), nb('event_key', {}, { KEY: 'space' }), !isStage && nb('event_click'), nb('event_receive'), nb('event_broadcast'), nb('event_broadcastwait')].filter(Boolean).join('')));
  T.push(cat('التحكم', CAT.control, [nb('control_wait', { SECS: 1 }), nb('control_repeat', { TIMES: 10 }), nb('control_forever'), nb('control_if'), nb('control_ifelse'), nb('control_waituntil'), nb('control_until'), nb('control_stop')].join('')));
  T.push(cat('الاستشعار', CAT.sensing, [!isStage && nb('sense_touching'), nb('sense_key', {}, { KEY: 'space' }), nb('sense_ask', { Q: 'ما اسمك؟' }), nb('sense_answer')].filter(Boolean).join('')));
  const E = { raw: sh('math_number', 'NUM', '') };
  T.push(cat('العمليات', CAT.ops, [nb('op_add', { A: E, B: E }), nb('op_sub', { A: E, B: E }), nb('op_mul', { A: E, B: E }), nb('op_div', { A: E, B: E }), nb('op_random', { A: 1, B: 10 }), nb('op_gt', { A: '', B: '50' }), nb('op_lt', { A: '', B: '50' }), nb('op_eq', { A: '', B: '50' }), nb('op_and'), nb('op_or'), nb('op_not'), nb('op_join', { A: 'مرحبًا ', B: 'يا صديقي' })].join('')));
  T.push(cat('المتغيرات', CAT.vars, '', 'custom="VARIABLE"'));
  if (!isStage) T.push(cat('القلم', CAT.pen, [nb('pen_clear'), nb('pen_stamp'), nb('pen_down'), nb('pen_up'), nb('pen_color'), nb('pen_changesize', { SIZE: 1 }), nb('pen_setsize', { SIZE: 1 })].join('')));
  return `<xml xmlns="https://developers.google.com/blockly/xml">${T.join('')}</xml>`;
}

/* ═════════ حالة المشروع ═════════ */
let S = null;                       // مشروع سكراتش الحالي
const STAT0 = () => ({ runs: 0, strokes: 0, segs: 0, stamps: 0, sounds: [], said: [], broadcasts: [], received: [], stopAll: 0, varsChanged: {}, placed: {}, travel: {}, asked: [], keysUsed: {}, clicks: 0, startPos: {}, touches: {} });
let STAT = STAT0();
function newProject() {
  const st = { id: 'stage', stage: true, name: 'المنصة', backdrops: [{ kind: 'blank', en: 'Blank', tint: null }], bg: 0, sounds: [], json: null, vars: {} };
  S = { name: 'مشروع سكراتش', saved: false, dirty: false, stage: st, targets: [st], cur: 1, varVals: {}, vars: [], nextId: 1, pid: LAB.P && LAB.P.id, sprites() { return this.targets.filter(t => !t.stage); } };
  addSprite('cat', true); S.cur = 1; STAT = STAT0();
}
function uniqueName(kind) { const base = SPRITES[kind].ar; let n = kind === 'cat2' ? 2 : 1; while (S.targets.some(t => t.name === base + n)) n++; return base + n; }
function addSprite(kind, silent) {
  const k = SPRITES[kind];
  const t = { id: 's' + (S.nextId++), kind, name: uniqueName(kind), x: 0, y: 0, dir: 90, size: 100, visible: true, costume: 0, tint: k.tint, sounds: kind === 'cat' ? ['Meow'] : [], json: null, rot: 'all', say: null, pen: { down: false, color: '#0fbd8c', size: 1, drawn: 0 } };
  if (!silent) { t.x = Math.round((Math.random() - .5) * 200); t.y = Math.round((Math.random() - .5) * 140); }
  S.targets.push(t); if (!silent) { selectTarget(S.targets.length - 1); persist(); LAB.check(); } return t;
}
function serialize() { saveCur(); return { name: S.name, vars: S.vars, varVals: S.varVals, nextId: S.nextId, cur: S.cur, targets: S.targets.map(t => { const c = Object.assign({}, t); delete c.say; delete c.hws; return c; }) }; }
function restore(d) {
  const st = d.targets.find(t => t.stage);
  S = { name: d.name, saved: false, dirty: false, stage: st, targets: d.targets.map(t => Object.assign(t, { say: null })), cur: d.cur || 1, varVals: d.varVals || {}, vars: d.vars || [], nextId: d.nextId, pid: LAB.P && LAB.P.id, sprites() { return this.targets.filter(t => !t.stage); } };
  S.targets.forEach(t => { if (!t.stage) t.pen = Object.assign({ down: false, color: '#0fbd8c', size: 1, drawn: 0 }, t.pen, { down: false }); });
  STAT = STAT0();
}
let persistT = 0;
function persist() { clearTimeout(persistT); persistT = setTimeout(() => { try { if (S && LAB.P) LAB.st('sbdraft', JSON.parse(JSON.stringify(serialize())), 1); } catch (e) { } }, 500); if (S) S.dirty = true; }

/* ═════════ استخراج بنية السكربتات من JSON (للتصحيح) ═════════ */
function normBlock(b) {
  if (!b) return null;
  const o = { type: b.type, fields: b.fields || {}, inputs: {}, next: null, all: [] };
  Object.entries(b.inputs || {}).forEach(([k, v]) => { const x = v.block || v.shadow; o.inputs[k] = normBlock(x); });
  o.next = normBlock(b.next && b.next.block);
  o.all = [o].concat(...Object.values(o.inputs).filter(Boolean).map(x => x.all), o.next ? o.next.all : []);
  return o;
}
function scriptsOf(t) { const j = t.json; if (!j || !j.blocks || !j.blocks.blocks) return []; return j.blocks.blocks.map(normBlock); }
const val = (b, name) => { const i = b && b.inputs[name]; if (!i) return null; if (i.type === 'math_number') return num(i.fields.NUM); if (i.type === 'text') return i.fields.TEXT; return null; };
const has = (s, f) => s.all.some(f);

/* ═════════ التطبيق: سكراتش ═════════ */
let ws = null, W0 = null, UI = {}, threads = [], RUNNING = false, keysDown = {}, dirty = true, penCv = null, penCx = null, ctx = null, answer = '', askState = null, fT = 0, tickT = null;
function curT() { return S.targets[S.cur]; }
function saveCur() { if (ws && S) { const t = curT(); if (t) t.json = BL().serialization.workspaces.save(ws); } }
function selectTarget(i) {
  saveCur(); S.cur = i; const t = curT();
  if (ws) { const B = BL(); B.Events.disable(); try { ws.clear(); if (t.json) B.serialization.workspaces.load(t.json, ws); S.vars.forEach(n => { if (!ws.getVariable(n)) ws.createVariable(n); }); ws.updateToolbox(toolboxXml(!!t.stage)); } finally { B.Events.enable(); } B.svgResize(ws); }
  renderSide(); showTab(UI.tab || 'code');
}
function blkCount(t) { return scriptsOf(t).reduce((a, s) => a + s.all.filter(x => x.type !== 'math_number' && x.type !== 'text').length, 0); }
function openScratch(W, arg) {
  W0 = W; W.el.classList.add('sbwin');
  if (!S || (LAB.P && S.pid !== LAB.P.id)) { const d = LAB.st('sbdraft', null); if (d) { try { restore(d); } catch (e) { newProject(); } } else newProject(); }
  if (arg && arg.project) { restore(JSON.parse(JSON.stringify(arg.project))); S.saved = true; }
  W.body.innerHTML = `
  <div class="sb-bar"><b class="sb-logo">🐱 سكراتش</b><button data-m="new">ملف جديد</button><button data-m="open">فتح</button><button data-m="save" id="sbSave">💾 حفظ</button><input class="sb-pname" id="sbName" title="اسم المشروع" value="${S.name}"><span class="sb-sp"></span><span class="sb-tip" id="sbTip"></span></div>
  <div class="sb-main">
    <div class="sb-edit"><div class="sb-tabs"><button data-t="code" class="on">🧩 الأكواد</button><button data-t="costumes" id="sbTabC">👕 المظاهر</button><button data-t="sounds">🔊 الأصوات</button></div>
      <div class="sb-pane" id="sbCode"><div class="sb-ws" id="sbWs"></div></div><div class="sb-pane sb-costumes" id="sbCos" style="display:none"></div><div class="sb-pane sb-sounds" id="sbSnd" style="display:none"></div></div>
    <div class="sb-right"><div class="sb-stagebar"><button id="sbFlag" class="sb-flag" title="العلم الأخضر — تشغيل">🏴</button><button id="sbStop" class="sb-stopb" title="إيقاف">⬣</button></div>
      <div class="sb-stagewrap"><canvas id="sbStage" width="480" height="360" tabindex="0"></canvas><div class="sb-ask" id="sbAsk" style="display:none"><input id="sbAskIn"><button id="sbAskOk">✔</button></div></div>
      <div class="sb-keys" id="sbKeys"><button data-k="left">◀</button><button data-k="up">▲</button><button data-k="down">▼</button><button data-k="right">▶</button><button data-k="space">مسافة</button></div>
      <div class="sb-info" id="sbInfo"></div>
      <div class="sb-side"><div class="sb-sprites" id="sbSprites"></div><div class="sb-stagecard" id="sbStageCard"></div></div></div>
  </div><div class="sb-lib" id="sbLib" style="display:none"></div>`;
  UI = { tab: 'code' }; W.showTab = t => showTab(t);
  const boot = () => {
    const B = BL();
    defineBlocks();
    if (!B.Themes.scratchlab) { B.Themes.scratchlab = makeTheme(); }
    B.dialog.setPrompt((m, d, cb) => LAB.prompt2(m, d, v => cb(v || null)));
    B.dialog.setConfirm((m, cb) => cb(true));
    ws = B.inject($('#sbWs', W.body), { toolbox: B.utils.xml.textToDom(toolboxXml(!!curT().stage)), renderer: 'zelos', rtl: true, media: 'lib/blockly/media/', theme: B.Themes.scratchlab, sounds: false, trashcan: false, zoom: { startScale: .8, controls: false, wheel: false, minScale: .4 }, move: { scrollbars: true, drag: true, wheel: true }, grid: { spacing: 0 } });
    ws.addChangeListener(e => { if (e.isUiEvent) return; if (e.type === B.Events.VAR_CREATE && !S.vars.includes(e.varName)) S.vars.push(e.varName); saveCur(); persist(); LAB.check(); renderSide(true); });
    const t = curT(); B.Events.disable(); try { if (t.json) B.serialization.workspaces.load(t.json, ws); S.vars.forEach(n => { if (!ws.getVariable(n)) ws.createVariable(n); }); } finally { B.Events.enable(); }
    new ResizeObserver(() => { if (ws) BL().svgResize(ws); }).observe($('#sbWs', W.body));
    setTimeout(() => ws && BL().svgResize(ws), 60);
  };
  LAB.loadScript('lib/blockly/blockly_compressed.js').then(() => LAB.loadScript('lib/blockly/blocks_compressed.js')).then(() => LAB.loadScript('lib/blockly/ar.js')).then(boot).catch(e => { console.error(e); $('#sbWs', W.body).textContent = 'تعذّر تحميل اللبنات'; });
  ctx = $('#sbStage', W.body).getContext('2d'); penCv = penCv || document.createElement('canvas'); penCv.width = SW; penCv.height = SH; penCx = penCv.getContext('2d'); penCx.clearRect(0, 0, SW, SH);
  $$('[data-m]', W.body).forEach(b => b.onclick = () => menu(b.dataset.m));
  $$('.sb-tabs [data-t]', W.body).forEach(b => b.onclick = () => showTab(b.dataset.t));
  $('#sbName', W.body).oninput = e => { S.name = e.target.value; S.saved = false; persist(); LAB.check(); };
  $('#sbFlag', W.body).onclick = runFlag; $('#sbStop', W.body).onclick = () => stopAll(true);
  $$('#sbKeys [data-k]', W.body).forEach(b => { const k = b.dataset.k; const dn = e => { e.preventDefault(); pressKey(k, true); }; const up = e => { e.preventDefault(); pressKey(k, false); }; b.addEventListener('pointerdown', dn); b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up); });
  stageEvents(W);
  W.onClose = () => { stopAll(false); clearInterval(tickT); removeEventListener('keydown', onKD); removeEventListener('keyup', onKU); ws && ws.dispose(); ws = null; W0 = null; };
  W.onArg = f => { if (f && f.project) { restore(JSON.parse(JSON.stringify(f.project))); S.saved = true; $('#sbName', W.body).value = S.name; selectTarget(S.cur); renderSide(); LAB.check(); } };
  addEventListener('keydown', onKD); addEventListener('keyup', onKU);
  clearInterval(tickT); tickT = setInterval(frame, 33);
  renderSide(); dirty = true;
}
function showTab(t) {
  UI.tab = t; if (!W0) return; $$('.sb-tabs [data-t]', W0.body).forEach(b => b.classList.toggle('on', b.dataset.t === t));
  $('#sbCode', W0.body).style.display = t === 'code' ? '' : 'none'; $('#sbCos', W0.body).style.display = t === 'costumes' ? '' : 'none'; $('#sbSnd', W0.body).style.display = t === 'sounds' ? '' : 'none';
  $('#sbTabC', W0.body).textContent = curT().stage ? '🖼 الخلفيات' : '👕 المظاهر';
  if (t === 'code' && ws) setTimeout(() => BL().svgResize(ws), 30);
  if (t === 'costumes') renderCostumes(); if (t === 'sounds') renderSounds();
}
const tintHex = ['#ff0000', '#ff8c1a', '#ffd500', '#fff7a8', '#7ed957', '#00a651', '#00b8d4', '#3d7eb9', '#8a3ab8', '#e91e8c', '#8d6e63', '#ffffff', '#222222'];
function renderCostumes() {
  const t = curT(), P = $('#sbCos', W0.body); let h = '';
  if (t.stage) {
    h += `<div class="sb-h">الخلفيات (${AR(t.backdrops.length)}) — اضغط لاختيار الخلفية الحالية</div><div class="sb-grid">${t.backdrops.map((b, i) => `<div class="sb-item ${i === t.bg ? 'on' : ''}" data-i="${i}"><img src="${thumb(backSvg(b.kind, b.tint))}"><span>${b.en}</span></div>`).join('')}</div>`;
    const b = t.backdrops[t.bg]; if (BACKS[b.kind].tintable) h += `<div class="sb-h">تلوين الخلفية «${b.en}»</div>${tintPal(b.tint)}`;
    h += `<div style="margin-top:10px"><button class="sb-add" data-add="bg">➕ اختر خلفية</button></div>`;
  } else {
    const k = SPRITES[t.kind];
    h += `<div class="sb-h">مظاهر «${t.name}»</div><div class="sb-grid">${[0, 1].map(i => `<div class="sb-item ${i === t.costume % 2 ? 'on' : ''}" data-c="${i}"><img src="${thumb(k.art(t.tint, i))}"><span>مظهر ${AR(i + 1)}</span></div>`).join('')}</div>`;
    if (k.tintable) h += `<div class="sb-h">تغيير لون التعبئة</div>${tintPal(t.tint)}`;
  }
  P.innerHTML = h;
  $$('[data-i]', P).forEach(d => d.onclick = () => { t.bg = +d.dataset.i; dirty = true; renderCostumes(); persist(); LAB.check(); });
  $$('[data-c]', P).forEach(d => d.onclick = () => { t.costume = +d.dataset.c; dirty = true; renderCostumes(); });
  $$('[data-tint]', P).forEach(d => d.onclick = () => { setTint(t, d.dataset.tint); });
  const ti = $('#sbTint', P); if (ti) ti.oninput = () => setTint(t, ti.value, true);
  $$('[data-add]', P).forEach(b => b.onclick = () => openLib('bg'));
}
function setTint(t, c, quiet) { if (t.stage) t.backdrops[t.bg].tint = c; else t.tint = c; dirty = true; persist(); LAB.check(); if (!quiet) renderCostumes(); renderSide(true); }
function tintPal(cur) { return `<div class="sb-pal">${tintHex.map(c => `<button data-tint="${c}" style="background:${c}" class="${c === cur ? 'on' : ''}" title="${c}"></button>`).join('')}<input type="color" id="sbTint" value="${/^#[0-9a-f]{6}$/i.test(cur || '') ? cur : '#ffffff'}" title="لون مخصص"></div>`; }
function renderSounds() {
  const t = curT(), P = $('#sbSnd', W0.body);
  P.innerHTML = `<div class="sb-h">أصوات «${t.name}» (${AR(t.sounds.length)})</div><div class="sb-grid">${t.sounds.map(n => `<div class="sb-item" data-p="${n}"><div class="sb-snd">🔊</div><span>${n}</span><button class="sb-x" data-rm="${n}" title="حذف">✕</button></div>`).join('') || '<div style="color:#777;padding:8px">لا توجد أصوات بعد.</div>'}</div><div style="margin-top:10px"><button class="sb-add" data-add="snd">➕ اختر صوتًا</button></div>`;
  $$('[data-p]', P).forEach(d => d.onclick = e => { if (e.target.closest('[data-rm]')) return; playSound(d.dataset.p); });
  $$('[data-rm]', P).forEach(d => d.onclick = () => { t.sounds = t.sounds.filter(x => x !== d.dataset.rm); renderSounds(); persist(); LAB.check(); });
  $('[data-add]', P).onclick = () => openLib('snd');
}
function openLib(kind) {
  const L = $('#sbLib', W0.body); let items;
  if (kind === 'sprite') items = Object.entries(SPRITES).map(([k, v]) => [k, v.ar + ' (' + v.en + ')', thumb(v.art(v.tint, 0))]);
  else if (kind === 'bg') items = Object.entries(BACKS).map(([k, v]) => [k, v.ar + ' (' + v.en + ')', thumb(backSvg(k, v.tint))]);
  else items = Object.entries(SOUNDS).map(([k, v]) => [k, v.ar + ' (' + k + ')', null]);
  const title = { sprite: 'اختر كائنًا', bg: 'اختر خلفية', snd: 'اختر صوتًا' }[kind];
  L.innerHTML = `<div class="sb-libh"><b>${title}</b><button id="sbLibX">✕ إغلاق</button></div><div class="sb-libg">${items.map(([k, n, im]) => `<button class="sb-lt" data-k="${k}">${im ? `<img src="${im}">` : '<div class="sb-snd">🔊</div>'}<span>${n}</span></button>`).join('')}</div>`;
  L.style.display = 'flex'; $('#sbLibX', L).onclick = () => L.style.display = 'none';
  $$('.sb-lt', L).forEach(b => b.onclick = () => {
    const k = b.dataset.k; L.style.display = 'none';
    if (kind === 'sprite') { addSprite(k); }
    else if (kind === 'bg') { const st = S.stage; st.backdrops.push({ kind: k, en: BACKS[k].en, tint: BACKS[k].tint }); st.bg = st.backdrops.length - 1; saveCur(); selectTarget(0); LAB.event('addbg'); }
    else { const t = curT(); if (!t.sounds.includes(k)) t.sounds.push(k); playSound(k); showTab('sounds'); }
    dirty = true; renderSide(); persist(); LAB.check();
  });
}
function renderSide(light) {
  if (!W0 || !S) return;
  const SP = $('#sbSprites', W0.body); if (!SP) return;
  SP.innerHTML = S.sprites().map(t => `<div class="sb-sp-it ${S.targets[S.cur] === t ? 'on' : ''}" data-id="${t.id}"><img src="${thumb(SPRITES[t.kind].art(t.tint, t.costume % 2))}"><span>${t.name}</span>${S.targets[S.cur] === t ? '<button class="sb-x" data-del title="حذف الكائن">🗑</button>' : ''}</div>`).join('') + '<button class="sb-addsp" id="sbAddSp" title="اختر كائنًا">➕</button>';
  $$('.sb-sp-it', SP).forEach(d => d.onclick = e => { const i = S.targets.findIndex(t => t.id === d.dataset.id); if (e.target.closest('[data-del]')) return delSprite(i); selectTarget(i); });
  $('#sbAddSp', SP).onclick = () => openLib('sprite');
  const bd = S.stage.backdrops[S.stage.bg];
  const SC = $('#sbStageCard', W0.body); SC.innerHTML = `<div class="sb-stc ${curT().stage ? 'on' : ''}" id="sbStc"><b>المنصة</b><img src="${thumb(backSvg(bd.kind, bd.tint))}"><span>${AR(S.stage.backdrops.length)} خلفية</span></div><button class="sb-addsp" id="sbAddBg" title="اختر خلفية">➕</button>`;
  $('#sbStc', SC).onclick = () => selectTarget(0); $('#sbAddBg', SC).onclick = () => openLib('bg');
  const t = curT(), I = $('#sbInfo', W0.body);
  if (t.stage) I.innerHTML = `<span>المنصة — الخلفية الحالية: <b>${bd.en}</b></span>`;
  else { I.innerHTML = `<label>الكائن <input value="${t.name}" readonly style="width:64px"></label><label>x <input type="number" id="ix" value="${Math.round(t.x)}"></label><label>y <input type="number" id="iy" value="${Math.round(t.y)}"></label><label>الحجم <input type="number" id="iz" value="${Math.round(t.size)}"></label><label>الاتجاه <input type="number" id="id" value="${Math.round(t.dir)}"></label><label><input type="checkbox" id="iv" ${t.visible ? 'checked' : ''}> إظهار</label>`;
    const ch = (id, f) => { const e = $('#' + id, I); e.onchange = () => { f(e); dirty = true; persist(); checkPlaced(t); LAB.check(); }; };
    ch('ix', e => t.x = num(e.value)); ch('iy', e => t.y = num(e.value)); ch('iz', e => t.size = clamp(num(e.value), 5, 500)); ch('id', e => t.dir = num(e.value)); ch('iv', e => t.visible = e.checked);
  }
  if (!light) showTab(UI.tab || 'code');
}
function delSprite(i) { if (S.sprites().length < 1) return; const t = S.targets[i]; if (!confirmDel(t)) return; S.targets.splice(i, 1); S.cur = Math.min(S.cur, S.targets.length - 1); if (S.cur < 1 && S.targets.length > 1) S.cur = 1; if (ws) { const B = BL(); B.Events.disable(); try { ws.clear(); const c = curT(); if (c.json) B.serialization.workspaces.load(c.json, ws); ws.updateToolbox(toolboxXml(!!c.stage)); } finally { B.Events.enable(); } } LAB.event('delsprite'); dirty = true; renderSide(); persist(); LAB.check(); }
const confirmDel = () => true;
function menu(m) {
  if (m === 'new') { LAB.modal(`<h2>ملف جديد</h2><p>سيُبدأ مشروع جديد ويُحذف عملك الحالي غير المحفوظ. هل أنت متأكد؟</p><div style="display:flex;gap:8px"><button class="pbtn" id="sbNewOk">نعم، ابدأ مشروعًا جديدًا</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`); $('#sbNewOk').onclick = () => { LAB.modal(); stopAll(false); newProject(); penCx.clearRect(0, 0, SW, SH); $('#sbName', W0.body).value = S.name; selectTarget(1); persist(); LAB.event('newproject'); dirty = true; LAB.check(); }; }
  if (m === 'save') { LAB.prompt2('اسم المشروع', S.name, nm => { if (!nm) return; S.name = nm; $('#sbName', W0.body).value = nm; LAB.fs.save({ name: nm, ext: 'sb3', app: 'blocks', project: JSON.parse(JSON.stringify(serialize())) }); S.saved = true; S.dirty = false; LAB.toast('✔ تم حفظ «' + nm + '»'); LAB.beep(880, .1); LAB.check(); }); }
  if (m === 'open') { const L = LAB.fs.list().filter(f => f.ext === 'sb3'); LAB.modal(`<h2>فتح مشروع</h2>${L.length ? L.map((f, i) => `<button class="sbtn" style="display:block;width:100%;margin:6px 0;text-align:right" data-o="${i}">🐱 ${f.name}</button>`).join('') : '<p>لا توجد مشاريع محفوظة بعد.</p>'}<div style="text-align:left"><button class="sbtn" onclick="LAB.modal()">إغلاق</button></div>`); $$('[data-o]', $('#mbox')).forEach(b => b.onclick = () => { LAB.modal(); W0.onArg(L[+b.dataset.o]); }); }
}

/* ═════════ المنصة: الرسم والتفاعل ═════════ */
function costImg(t) { const k = SPRITES[t.kind]; return getImg(t.kind + (t.costume % 2) + (t.tint || ''), k.art(t.tint, t.costume % 2), () => dirty = true); }
function drawBack(c) { const b = S.stage.backdrops[S.stage.bg], im = getImg('bg' + b.kind + (b.tint || ''), backSvg(b.kind, b.tint), () => dirty = true); if (im) c.drawImage(im, 0, 0, SW, SH); else { c.fillStyle = '#fff'; c.fillRect(0, 0, SW, SH); } }
function sprDims(t) { const k = SPRITES[t.kind], f = t.size / 100; return [k.w * f, k.h * f]; }
function drawSprite(c, t) {
  const im = costImg(t); if (!im) return; const [w, h] = sprDims(t);
  c.save(); c.translate(SW / 2 + t.x, SH / 2 - t.y);
  if (t.rot === 'all') c.rotate(rad(t.dir - 90)); else if (t.rot === 'lr' && Math.cos(rad(t.dir - 90)) < 0 && Math.sin(rad(t.dir)) < 0) c.scale(-1, 1);
  c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
}
function bubble(c, t) {
  const [w, h] = sprDims(t); c.font = '700 14px Tajawal, sans-serif'; c.direction = 'rtl';
  const txt = String(t.say.text), tw = Math.min(200, c.measureText(txt).width + 22), bh = 30;
  let bx = SW / 2 + t.x - tw / 2, by = SH / 2 - t.y - h / 2 - bh - 10; bx = clamp(bx, 4, SW - tw - 4); by = clamp(by, 4, SH - bh - 4);
  c.fillStyle = '#fff'; c.strokeStyle = '#999'; c.lineWidth = 2; c.beginPath(); c.roundRect ? c.roundRect(bx, by, tw, bh, 14) : c.rect(bx, by, tw, bh); c.fill(); c.stroke();
  c.beginPath(); const tx = clamp(SW / 2 + t.x, bx + 14, bx + tw - 14); c.moveTo(tx - 6, by + bh - 1); c.lineTo(tx - 2, by + bh + 9); c.lineTo(tx + 6, by + bh - 1); c.fillStyle = '#fff'; c.fill();
  c.fillStyle = '#444'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt.length > 24 ? txt.slice(0, 23) + '…' : txt, bx + tw / 2, by + bh / 2 + 1);
  if (t.say.think) { c.fillStyle = '#fff'; c.strokeStyle = '#999'; [[tx, by + bh + 7, 4], [tx - 4, by + bh + 14, 2.6]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); }); }
}
function draw() {
  if (!ctx || !S) return; const c = ctx; c.clearRect(0, 0, SW, SH); drawBack(c); c.drawImage(penCv, 0, 0);
  S.sprites().forEach(t => { if (t.visible) drawSprite(c, t); });
  S.sprites().forEach(t => { if (t.visible && t.say) bubble(c, t); });
  const names = S.vars; c.font = '700 13px Tajawal, sans-serif'; c.direction = 'rtl'; c.textAlign = 'right'; c.textBaseline = 'middle';
  names.forEach((n, i) => { const v = S.varVals[n] === undefined ? 0 : S.varVals[n], txt = `${n}: ${typeof v === 'number' ? Math.round(v * 100) / 100 : v}`, w = c.measureText(txt).width + 14; c.fillStyle = '#e6f0ff'; c.strokeStyle = '#a0b8d8'; c.lineWidth = 1.5; c.fillRect(SW - 8 - w, 8 + i * 24, w, 20); c.strokeRect(SW - 8 - w, 8 + i * 24, w, 20); c.fillStyle = '#c05a00'; c.fillText(txt, SW - 15, 18 + i * 24); });
}
let lastChk = 0;
function frame() { if (!W0 || !S) return; if (RUNNING) { step(); if (performance.now() - lastChk > 400) { lastChk = performance.now(); LAB.check(); } } if (dirty || RUNNING) { dirty = false; draw(); } }
function stagePt(e) { const r = $('#sbStage', W0.body).getBoundingClientRect(), s = r.width / SW; return [(e.clientX - r.left) / s - SW / 2, SH / 2 - (e.clientY - r.top) / s]; }
function hit(t, px, py) { const [w, h] = sprDims(t), d = Math.hypot(px - t.x, py - t.y); return Math.abs(px - t.x) <= w / 2 && Math.abs(py - t.y) <= h / 2 && d <= Math.hypot(w, h) / 2; }
function stageEvents(W) {
  const cv = $('#sbStage', W.body); let drag = null;
  cv.onpointerdown = e => {
    cv.focus(); const [px, py] = stagePt(e); mouse.x = px; mouse.y = py; mouse.down = true;
    const t = S.sprites().filter(s => s.visible && hit(s, px, py)).pop();
    if (t) { drag = { t, dx: t.x - px, dy: t.y - py, moved: false, sx: px, sy: py }; cv.setPointerCapture(e.pointerId); }
  };
  cv.onpointermove = e => { const [px, py] = stagePt(e); mouse.x = px; mouse.y = py; if (drag) { if (Math.hypot(px - drag.sx, py - drag.sy) > 3) drag.moved = true; if (drag.moved) { drag.t.x = Math.round(clamp(px + drag.dx, -300, 300)); drag.t.y = Math.round(clamp(py + drag.dy, -240, 240)); dirty = true; } } };
  cv.onpointerup = e => { mouse.down = false; if (drag) { const t = drag.t; if (drag.moved) { checkPlaced(t); persist(); renderSide(true); LAB.check(); } else { STAT.clicks++; startHats(h => h.type === 'event_click', t); } drag = null; } };
}
const mouse = { x: 0, y: 0, down: false };
function checkPlaced(t) { if (t.kind === 'cat' && Math.abs(t.x) <= 48 && Math.abs(t.y + 90) <= 38) STAT.placed[t.id] = true; }
function mapKey(e) { const k = e.key; const m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', ' ': 'space' }; return m[k] || (k.length === 1 ? k.toLowerCase() : null); }
function onKD(e) { if (!S || e.target.closest && e.target.closest('input,textarea,[contenteditable="true"],select')) return; const k = mapKey(e); if (!k) return; if (/^(up|down|left|right|space)$/.test(k) && e.target.tagName === 'CANVAS') e.preventDefault(); pressKey(k, true); }
function onKU(e) { const k = mapKey(e); if (k) pressKey(k, false); }
function pressKey(k, down) { if (down) { keysDown[k] = true; STAT.keysUsed[k] = (STAT.keysUsed[k] || 0) + 1; LAB.check(); startHats(h => h.type === 'event_key' && h.getFieldValue('KEY') === k, null, true); } else delete keysDown[k]; }

/* ═════════ المفسّر ═════════ */
const STOPPED = { stop: 1 };
function compile() {
  const B = BL(); saveCur();
  S.targets.forEach(t => { if (t.hws) t.hws.dispose(); t.hws = new B.Workspace(); if (t.json) { B.Events.disable(); try { B.serialization.workspaces.load(t.json, t.hws); } finally { B.Events.enable(); } } });
}
function startHats(pred, only, noRestart) {
  if (!S) return; if (!RUNNING && !threads.length) { compile(); }
  let started = 0;
  S.targets.forEach(t => { if (only && t !== only) return; if (!t.hws) return; t.hws.getTopBlocks(true).forEach(h => { if (!h.type.startsWith('event_') || !pred(h)) return; const nx = h.getNextBlock(); if (!nx) return; const old = threads.find(x => x.hat === h); if (old) { if (noRestart) return; old.dead = true; } threads.push({ t, hat: h, gen: runChain(t, nx) }); started++; }); });
  if (started) RUNNING = true; return started;
}
function runFlag() {
  stopAll(false); compile(); STAT.runs++; S.sprites().forEach(t => { STAT.startPos[t.id] = { x: t.x, y: t.y }; checkPlaced(t); });
  startHats(h => h.type === 'event_flag'); RUNNING = threads.length > 0; setFlag(); LAB.event('run'); LAB.check();
}
function stopAll(manual) {
  threads = []; RUNNING = false; S && S.sprites().forEach(t => { t.say = null; endStroke(t); t.pen.down = false; }); S && S.targets.forEach(t => { if (t.hws) { t.hws.dispose(); t.hws = null; } }); askState = null; if (W0) $('#sbAsk', W0.body).style.display = 'none'; setFlag(); dirty = true; if (manual) STAT.manualStop = (STAT.manualStop || 0) + 1; LAB.check();
}
function setFlag() { if (W0) $('#sbFlag', W0.body).classList.toggle('on', RUNNING); }
function step() {
  const now = performance.now(); fT = now;
  for (const th of threads.slice()) { if (th.dead) continue; try { const r = th.gen.next(); if (r.done) th.dead = true; } catch (e) { th.dead = true; if (e !== STOPPED) console.error(e); } }
  threads = threads.filter(x => !x.dead); if (!threads.length || !RUNNING) { RUNNING = false; setFlag(); LAB.check(); }
  dirty = true;
}
const ev = (t, b) => { if (!b) return 0; switch (b.type) {
  case 'math_number': return num(b.getFieldValue('NUM')); case 'text': return b.getFieldValue('TEXT');
  case 'motion_x': return Math.round(t.x * 100) / 100; case 'motion_y': return Math.round(t.y * 100) / 100; case 'motion_dir': return t.dir; case 'looks_size': return t.size;
  case 'sense_answer': return answer;
  case 'sense_touching': return touching(t, b.getFieldValue('OBJ')); case 'sense_key': return !!keysDown[b.getFieldValue('KEY')];
  case 'op_add': return n(t, b, 'A') + n(t, b, 'B'); case 'op_sub': return n(t, b, 'A') - n(t, b, 'B'); case 'op_mul': return n(t, b, 'A') * n(t, b, 'B'); case 'op_div': { const d = n(t, b, 'B'); return d ? n(t, b, 'A') / d : 0; }
  case 'op_random': { let a = n(t, b, 'A'), c = n(t, b, 'B'); if (a > c) [a, c] = [c, a]; return Number.isInteger(a) && Number.isInteger(c) ? a + Math.floor(Math.random() * (c - a + 1)) : a + Math.random() * (c - a); }
  case 'op_gt': return cmp(v(t, b, 'A'), v(t, b, 'B')) > 0; case 'op_lt': return cmp(v(t, b, 'A'), v(t, b, 'B')) < 0; case 'op_eq': return cmp(v(t, b, 'A'), v(t, b, 'B')) === 0;
  case 'op_and': return !!v(t, b, 'A') && !!v(t, b, 'B'); case 'op_or': return !!v(t, b, 'A') || !!v(t, b, 'B'); case 'op_not': return !v(t, b, 'A');
  case 'op_join': return String(v(t, b, 'A')) + String(v(t, b, 'B'));
  case 'variables_get': return varGet(b);
  default: return 0; } };
const v = (t, b, name) => ev(t, b.getInputTargetBlock(name)), n = (t, b, name) => num(v(t, b, name));
const cmp = (a, b) => { const x = parseFloat(a), y = parseFloat(b); if (!isNaN(x) && !isNaN(y) && String(a).trim() !== '' && String(b).trim() !== '') return x - y; return String(a).toLowerCase() < String(b).toLowerCase() ? -1 : String(a).toLowerCase() > String(b).toLowerCase() ? 1 : 0; };
function varName(b) { const f = b.getField('VAR'); const m = b.workspace.getVariableById(f.getValue()); return m ? m.name : f.getText(); }
function varGet(b) { const nm = varName(b); return S.varVals[nm] === undefined ? 0 : S.varVals[nm]; }
function bbox(t) { const [w, h] = sprDims(t), k = .8; return { l: t.x - w * k / 2, r: t.x + w * k / 2, b: t.y - h * k / 2, t: t.y + h * k / 2 }; }
function touching(t, what) {
  if (!t.visible) return false; const a = bbox(t);
  if (what === '_edge_') return a.l <= -SW / 2 || a.r >= SW / 2 || a.b <= -SH / 2 || a.t >= SH / 2;
  if (what === '_mouse_') return mouse.x >= a.l && mouse.x <= a.r && mouse.y >= a.b && mouse.y <= a.t;
  const o = S.targets.find(x => x.id === what); if (!o || o === t || !o.visible || o.stage) return false; const c = bbox(o);
  const r = a.l < c.r && a.r > c.l && a.b < c.t && a.t > c.b; if (r) STAT.touches[t.kind + '>' + o.kind] = (STAT.touches[t.kind + '>' + o.kind] || 0) + 1; return r;
}
function setPos(t, x, y) {
  const [w, h] = sprDims(t), ix = 15; x = clamp(x, -SW / 2 - w / 2 + ix, SW / 2 + w / 2 - ix); y = clamp(y, -SH / 2 - h / 2 + ix, SH / 2 + h / 2 - ix);
  if (t.pen.down) { penCx.strokeStyle = t.pen.color; penCx.lineWidth = t.pen.size; penCx.lineCap = 'round'; penCx.beginPath(); penCx.moveTo(SW / 2 + t.x, SH / 2 - t.y); penCx.lineTo(SW / 2 + x, SH / 2 - y); penCx.stroke(); STAT.segs++; t.pen.drawn++; }
  t.x = x; t.y = y; trk(t);
}
function trk(t) { const r = STAT.travel[t.id] = STAT.travel[t.id] || { kind: t.kind, xmin: t.x, xmax: t.x, ymin: t.y, ymax: t.y }; r.xmin = Math.min(r.xmin, t.x); r.xmax = Math.max(r.xmax, t.x); r.ymin = Math.min(r.ymin, t.y); r.ymax = Math.max(r.ymax, t.y); }
function endStroke(t) { if (t.pen && t.pen.down && t.pen.drawn > 0) STAT.strokes++; if (t.pen) t.pen.drawn = 0; }
function move(t, s) { setPos(t, t.x + s * Math.sin(rad(t.dir)), t.y + s * Math.cos(rad(t.dir))); }
function wrapDir(d) { d = ((d + 180) % 360 + 360) % 360 - 180; return d === -180 ? 180 : d; }
function* wait(ms) { const end = performance.now() + ms; while (performance.now() < end) yield; }
function* runChain(t, b) { while (b) { yield* exec(t, b); b = b.getNextBlock(); } }
function say(t, text, think) { t.say = { text, think }; if (text !== '' && text !== undefined) STAT.said.push({ by: t.kind, name: t.name, text: String(text) }); else t.say = null; dirty = true; }
function* exec(t, b) {
  switch (b.type) {
    case 'motion_move': move(t, n(t, b, 'STEPS')); break;
    case 'motion_turnright': t.dir = wrapDir(t.dir + n(t, b, 'DEG')); break; case 'motion_turnleft': t.dir = wrapDir(t.dir - n(t, b, 'DEG')); break;
    case 'motion_goto': setPos(t, n(t, b, 'X'), n(t, b, 'Y')); checkPlaced(t); break;
    case 'motion_glide': { const secs = Math.max(.02, n(t, b, 'SECS')), x0 = t.x, y0 = t.y, x1 = n(t, b, 'X'), y1 = n(t, b, 'Y'), st = performance.now(); let f = 0; while (f < 1) { f = Math.min(1, (performance.now() - st) / (secs * 1000)); setPos(t, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f); yield; } break; }
    case 'motion_point': t.dir = wrapDir(n(t, b, 'DIR')); break;
    case 'motion_changex': setPos(t, t.x + n(t, b, 'DX'), t.y); break; case 'motion_setx': setPos(t, n(t, b, 'X'), t.y); break;
    case 'motion_changey': setPos(t, t.x, t.y + n(t, b, 'DY')); break; case 'motion_sety': setPos(t, t.x, n(t, b, 'Y')); break;
    case 'motion_rotstyle': t.rot = b.getFieldValue('STYLE'); break;
    case 'motion_bounce': { const a = bbox(t); let dx = Math.sin(rad(t.dir)), dy = Math.cos(rad(t.dir)), hit = false; if (a.l <= -SW / 2 && dx < 0) { dx = -dx; hit = true; } if (a.r >= SW / 2 && dx > 0) { dx = -dx; hit = true; } if (a.b <= -SH / 2 && dy < 0) { dy = -dy; hit = true; } if (a.t >= SH / 2 && dy > 0) { dy = -dy; hit = true; } if (hit) { t.dir = wrapDir(Math.atan2(dx, dy) * 180 / Math.PI); const [w, h] = sprDims(t); t.x = clamp(t.x, -SW / 2 + w * .4 + 1, SW / 2 - w * .4 - 1); t.y = clamp(t.y, -SH / 2 + h * .4 + 1, SH / 2 - h * .4 - 1); STAT.bounces = (STAT.bounces || 0) + 1; } break; }
    case 'looks_say': say(t, v(t, b, 'MSG')); break; case 'looks_think': say(t, v(t, b, 'MSG'), 1); break;
    case 'looks_sayfor': case 'looks_thinkfor': { say(t, v(t, b, 'MSG'), b.type === 'looks_thinkfor'); const me = t.say; yield* wait(n(t, b, 'SECS') * 1000); if (t.say === me) { t.say = null; dirty = true; } break; }
    case 'looks_nextcostume': t.costume = (t.costume + 1) % 2; STAT.costumeChanges = (STAT.costumeChanges || 0) + 1; break;
    case 'looks_setbg': { const i = S.stage.backdrops.findIndex(x => x.en === b.getFieldValue('BG')); if (i >= 0) { S.stage.bg = i; STAT.bgChanged = (STAT.bgChanged || 0) + 1; } break; }
    case 'looks_nextbg': S.stage.bg = (S.stage.bg + 1) % S.stage.backdrops.length; STAT.bgChanged = (STAT.bgChanged || 0) + 1; break;
    case 'looks_changesize': t.size = clamp(t.size + n(t, b, 'D'), 5, 500); STAT.sizeChanges = (STAT.sizeChanges || 0) + 1; break; case 'looks_setsize': t.size = clamp(n(t, b, 'S'), 5, 500); STAT.sizeChanges = (STAT.sizeChanges || 0) + 1; break;
    case 'looks_show': t.visible = true; break; case 'looks_hide': t.visible = false; break;
    case 'sound_play': case 'sound_playuntil': { const nm = b.getFieldValue('SOUND'); playSound(nm); STAT.sounds.push({ by: t.kind, name: nm }); if (b.type === 'sound_playuntil') yield* wait(((SOUNDS[nm] || { dur: .3 }).dur) * 1000); break; }
    case 'sound_stopall': break;
    case 'event_broadcast': case 'event_broadcastwait': { const m = b.getFieldValue('MSG'); STAT.broadcasts.push(m); const hs = []; S.targets.forEach(x => x.hws && x.hws.getTopBlocks(true).forEach(h => { if (h.type === 'event_receive' && h.getFieldValue('MSG') === m && h.getNextBlock()) { const old = threads.find(q => q.hat === h); if (old) old.dead = true; const th = { t: x, hat: h, gen: (function* () { STAT.received.push({ by: x.kind, msg: m }); yield* runChain(x, h.getNextBlock()); })() }; threads.push(th); hs.push(th); } })); if (b.type === 'event_broadcastwait') while (hs.some(h => !h.dead)) yield; break; }
    case 'control_wait': yield* wait(n(t, b, 'SECS') * 1000); break;
    case 'control_repeat': { const k = Math.round(n(t, b, 'TIMES')), body = b.getInputTargetBlock('DO'); for (let i = 0; i < k; i++) { yield* runChain(t, body); yield; } break; }
    case 'control_forever': { const body = b.getInputTargetBlock('DO'); for (;;) { yield* runChain(t, body); yield; } }
    case 'control_if': if (v(t, b, 'COND')) yield* runChain(t, b.getInputTargetBlock('DO')); break;
    case 'control_ifelse': yield* runChain(t, b.getInputTargetBlock(v(t, b, 'COND') ? 'DO' : 'ELSE')); break;
    case 'control_until': { const body = b.getInputTargetBlock('DO'); while (!v(t, b, 'COND')) { yield* runChain(t, body); yield; } break; }
    case 'control_waituntil': while (!v(t, b, 'COND')) yield; break;
    case 'control_stop': if (b.getFieldValue('WHAT') === 'all') { STAT.stopAll++; threads.forEach(x => x.dead = true); RUNNING = false; throw STOPPED; } throw STOPPED;
    case 'sense_ask': { const q = String(v(t, b, 'Q')); STAT.asked.push(q); say(t, q); askState = { done: false }; const A = $('#sbAsk', W0.body); A.style.display = 'flex'; const inp = $('#sbAskIn', A); inp.value = ''; setTimeout(() => inp.focus(), 30); const fin = () => { answer = inp.value; A.style.display = 'none'; askState.done = true; }; $('#sbAskOk', A).onclick = fin; inp.onkeydown = e => { if (e.key === 'Enter') fin(); }; const st = askState; while (!st.done) yield; t.say = null; break; }
    case 'variables_set': S.varVals[varName(b)] = v(t, b, 'VALUE'); STAT.varsChanged[varName(b)] = (STAT.varsChanged[varName(b)] || 0) + 1; break;
    case 'math_change': { const nm = varName(b), d = n(t, b, 'DELTA'); S.varVals[nm] = num(S.varVals[nm]) + d; STAT.varsChanged[nm] = (STAT.varsChanged[nm] || 0) + 1; STAT.lastDelta = STAT.lastDelta || {}; STAT.lastDelta[nm] = d; break; }
    case 'pen_down': if (!t.pen.down) { t.pen.down = true; t.pen.drawn = 0; penCx.fillStyle = t.pen.color; penCx.beginPath(); penCx.arc(SW / 2 + t.x, SH / 2 - t.y, t.pen.size / 2, 0, 7); penCx.fill(); t.pen.drawn++; } break;
    case 'pen_up': endStroke(t); t.pen.down = false; break;
    case 'pen_color': t.pen.color = b.getFieldValue('COLOUR'); STAT.penColors = (STAT.penColors || 0) + 1; break;
    case 'pen_setsize': t.pen.size = clamp(n(t, b, 'SIZE'), 1, 60); STAT.penSizes = (STAT.penSizes || 0) + 1; break; case 'pen_changesize': t.pen.size = clamp(t.pen.size + n(t, b, 'SIZE'), 1, 60); STAT.penSizes = (STAT.penSizes || 0) + 1; break;
    case 'pen_clear': penCx.clearRect(0, 0, SW, SH); STAT.clears = (STAT.clears || 0) + 1; break;
    case 'pen_stamp': drawSprite(penCx, t); STAT.stamps++; break;
    default: break;
  }
}

/* ═════════ واجهة التصحيح LAB.blocks ═════════ */
LAB.blocks = {
  S: () => S, STAT: () => STAT, ws: () => ws, scripts: t => scriptsOf(t), val, has, normBlock,
  target(kind) { return S && S.targets.find(t => t.kind === kind || t.id === kind || t.name === kind); },
  info() {
    if (!S) return { ready: false, sprites: [], kinds: [] };
    if (ws) saveCur();
    const sprites = S.sprites().map(t => ({ id: t.id, kind: t.kind, name: t.name, x: t.x, y: t.y, dir: t.dir, size: t.size, visible: t.visible, tint: t.tint, sounds: t.sounds.slice(), scripts: scriptsOf(t), types: [...new Set(scriptsOf(t).flatMap(s => s.all.map(x => x.type)))], nblocks: blkCount(t), travel: STAT.travel[t.id] || null, start: STAT.startPos[t.id] || null, placed: !!STAT.placed[t.id] }));
    const st = S.stage, sS = scriptsOf(st), bd = st.backdrops[st.bg];
    return { ready: true, name: S.name, nameChanged: S.name !== 'مشروع سكراتش', saved: S.saved, savedFile: LAB.fs.list().some(f => f.ext === 'sb3'), spriteCount: sprites.length, sprites, kinds: sprites.map(s => s.kind), backdrops: st.backdrops.map(b => b.kind), bg: bd.kind, bgTint: bd.tint, stageScripts: sS, stageTypes: [...new Set(sS.flatMap(s => s.all.map(x => x.type)))],
      vars: S.vars.slice(), varVals: Object.assign({}, S.varVals), ran: STAT.runs, running: RUNNING, penStrokes: STAT.strokes, penSegs: STAT.segs, stamps: STAT.stamps, soundsPlayed: STAT.sounds.map(x => x.name), said: STAT.said, broadcasts: STAT.broadcasts, received: STAT.received, asked: STAT.asked, dialogs: STAT.said.length + STAT.asked.length, stopAll: STAT.stopAll, varsChanged: STAT.varsChanged, bounces: STAT.bounces || 0, costumeChanges: STAT.costumeChanges || 0, touches: STAT.touches, clicks: STAT.clicks, keysUsed: STAT.keysUsed, deltas: STAT.lastDelta || {} };
  },
  addSprite: k => addSprite(k), select: i => selectTarget(i), flag: runFlag, stop: () => stopAll(true), press: pressKey,
  hue(hex) { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return null; const r = parseInt(m[1].slice(0, 2), 16) / 255, g = parseInt(m[1].slice(2, 4), 16) / 255, b = parseInt(m[1].slice(4), 16) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return { h, s: mx ? d / mx : 0, l: (mx + mn) / 2, v: mx }; },
};

LAB.registerApp('blocks', { n: 'سكراتش', ar: 'سكراتش — البرمجة بالكتل', ic: 'S', c: '#ff8c1a', w: 880, h: 700, open: openScratch, css: `
.sbwin{background:#e5f0ff}
.sb-bar{height:38px;flex:none;background:#855cd6;color:#fff;display:flex;align-items:center;gap:6px;padding:0 8px;direction:rtl}
.sb-logo{font-size:17px;margin-left:8px;background:#ff8c1a;padding:2px 10px;border-radius:14px}
.sb-bar button{height:28px;border:0;border-radius:5px;background:#ffffff26;color:#fff;font-size:13px;padding:0 10px;font-weight:700}.sb-bar button:hover{background:#ffffff44}
.sb-pname{height:26px;border:0;border-radius:4px;padding:0 8px;width:160px;font:13px Tajawal,sans-serif}.sb-sp{flex:1}.sb-tip{font-size:12px;opacity:.9}
.sb-main{flex:1;min-height:0;display:flex;direction:rtl;position:relative}
.sb-edit{flex:1;min-width:0;display:flex;flex-direction:column;background:#fff}
.sb-tabs{display:flex;background:#e9eef2;border-bottom:2px solid #d9e3f2;flex:none}
.sb-tabs button{border:0;background:none;padding:7px 16px;font-size:13px;font-weight:700;color:#575e75;border-bottom:3px solid transparent}.sb-tabs button.on{color:#855cd6;border-bottom-color:#855cd6;background:#fff}
.sb-pane{flex:1;min-height:0;position:relative;direction:rtl}
.sb-ws{position:absolute;inset:0}
.sb-costumes,.sb-sounds{padding:10px;overflow:auto;background:#f9f9f9}
.sb-h{font-weight:800;color:#575e75;margin:6px 0;font-size:13px}
.sb-grid{display:flex;flex-wrap:wrap;gap:8px}
.sb-item{position:relative;width:104px;border:3px solid #d9e3f2;border-radius:8px;background:#fff;padding:4px;text-align:center;font-size:12px;cursor:pointer}.sb-item.on{border-color:#855cd6;background:#ece6fb}
.sb-item img{width:92px;height:70px;object-fit:contain;display:block;margin:0 auto 2px}
.sb-snd{height:60px;font-size:34px;display:flex;align-items:center;justify-content:center}
.sb-x{position:absolute;top:2px;left:2px;border:0;background:#ff4d4d;color:#fff;border-radius:50%;width:20px;height:20px;font-size:11px;line-height:1;padding:0}
.sb-add{border:0;background:#855cd6;color:#fff;border-radius:20px;padding:8px 18px;font-weight:700;font-size:13px}
.sb-pal{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.sb-pal button{width:30px;height:30px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #0004}.sb-pal button.on{box-shadow:0 0 0 3px #855cd6}.sb-pal input{width:36px;height:32px;padding:0;border:0;background:none}
.sb-right{width:352px;flex:none;display:flex;flex-direction:column;padding:6px 6px 0;background:#e5f0ff;border-right:1px solid #cfdcf0}
.sb-stagebar{display:flex;gap:6px;justify-content:flex-end;height:32px;align-items:center;direction:ltr}
.sb-stagebar button{width:34px;height:30px;border:2px solid #cfdcf0;background:#fff;border-radius:6px;font-size:18px;line-height:1;padding:0}
.sb-flag{color:#0a0}.sb-flag.on{background:#c9f2c9;border-color:#4c4}.sb-stopb{color:#d33}
.sb-stagewrap{position:relative;width:340px;height:255px;border:2px solid #cfdcf0;border-radius:4px;background:#fff;overflow:hidden}
.sb-stagewrap canvas{width:100%;height:100%;display:block;outline:0;touch-action:none}
.sb-ask{position:absolute;left:6px;right:6px;bottom:6px;background:#fff;border:2px solid #4c97ff;border-radius:18px;padding:3px 8px;gap:6px;align-items:center}.sb-ask input{flex:1;border:0;outline:0;font:14px Tajawal,sans-serif;height:26px}.sb-ask button{border:0;background:#4c97ff;color:#fff;border-radius:50%;width:26px;height:26px}
.sb-keys{display:flex;gap:4px;margin:4px 0;justify-content:center;direction:ltr}.sb-keys button{height:26px;min-width:34px;border:1px solid #bcd;background:#fff;border-radius:5px;font-size:12px;color:#456;touch-action:none}.sb-keys button:active{background:#d7e6ff}
.sb-info{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;background:#fff;border:1px solid #cfdcf0;border-radius:6px;padding:4px 6px;font-size:11px;color:#575e75}.sb-info input[type=number]{width:44px;height:20px;border:1px solid #cfdcf0;border-radius:4px;font-size:11px}.sb-info input:not([type]){height:20px;border:1px solid #cfdcf0;border-radius:4px;font-size:11px}
.sb-side{flex:1;min-height:0;display:flex;gap:6px;margin-top:6px}
.sb-sprites{flex:1;background:#fff;border:1px solid #cfdcf0;border-radius:6px;padding:5px;display:flex;flex-wrap:wrap;gap:5px;align-content:flex-start;overflow:auto}
.sb-sp-it{position:relative;width:62px;border:3px solid #e1e8f2;border-radius:7px;background:#f7faff;text-align:center;font-size:10px;padding:2px;cursor:pointer}.sb-sp-it.on{border-color:#855cd6;background:#ece6fb}
.sb-sp-it img{width:48px;height:40px;object-fit:contain;display:block;margin:0 auto}.sb-sp-it .sb-x{top:-8px;left:-8px}
.sb-addsp{width:62px;height:56px;border:2px dashed #855cd6;background:#f4efff;color:#855cd6;font-size:22px;border-radius:7px}
.sb-stagecard{width:78px;display:flex;flex-direction:column;gap:5px;align-items:center}
.sb-stc{width:78px;border:3px solid #e1e8f2;border-radius:7px;background:#fff;text-align:center;font-size:11px;padding:3px;cursor:pointer}.sb-stc.on{border-color:#855cd6;background:#ece6fb}.sb-stc img{width:66px;height:50px;display:block;margin:2px auto}
.sb-lib{position:absolute;inset:38px 0 0 0;background:#fff;z-index:500;flex-direction:column;direction:rtl}
.sb-libh{display:flex;justify-content:space-between;align-items:center;padding:8px 14px;background:#855cd6;color:#fff;font-size:15px}.sb-libh button{border:0;background:#ffffff33;color:#fff;border-radius:6px;padding:5px 12px}
.sb-libg{flex:1;overflow:auto;padding:12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;align-content:start}
.sb-lt{border:3px solid #d9e3f2;background:#f7faff;border-radius:10px;padding:6px;font-size:12px;display:flex;flex-direction:column;align-items:center;gap:4px;color:#333}.sb-lt:hover{border-color:#855cd6;background:#ece6fb}.sb-lt img{width:112px;height:84px;object-fit:contain}
.sbwin .blocklyToolboxDiv{direction:rtl;font-family:Tajawal,sans-serif;width:84px;padding-top:2px;background:#fff;border-left:1px solid #ddd;overflow-y:auto}
.sbwin .blocklyToolboxCategory{height:auto;margin:0;padding:0}
.sbwin .blocklyTreeRow{height:auto!important;min-height:0;border:0!important;padding:5px 0!important;margin:0;display:flex;justify-content:center;line-height:1.1;cursor:pointer}
.sbwin .blocklyTreeRowContentContainer{display:flex;flex-direction:column;align-items:center;gap:2px}
.sbwin .blocklyTreeRowContentContainer:before{content:"";width:24px;height:24px;border-radius:50%;background:var(--cc,#999);display:block}
.sbwin .blocklyTreeIcon{display:none!important}
.sbwin .blocklyTreeLabel{font-size:11px;font-weight:700;font-family:Tajawal,sans-serif;color:#575e75;margin:0!important}
.sbwin .blocklyTreeSelected,.sbwin .blocklyToolboxSelected .blocklyTreeRow{background-color:#e9eef2!important}
.sbwin .blocklyTreeSelected .blocklyTreeLabel{color:#000!important}
.sbwin .blocklyToolboxSelected .blocklyTreeLabel{color:#000!important}
` });

/* ═════════ تحميل ألوان فئات الأدوات (دائرة ملونة) بعد الحقن ═════════ */
const colorizeObs = new MutationObserver(() => { $$('.sbwin .blocklyTreeRow').forEach(r => { if (r.dataset.cc) return; const c = r.style.borderRightColor; if (c) { r.style.setProperty('--cc', c); r.dataset.cc = 1; } }); });
colorizeObs.observe(document.body, { childList: true, subtree: true });
})();

/* ═════════ تطبيق: كودو — تصميم ألعاب ثلاثية الأبعاد (مبسّط) ═════════ */
(function () {
const { $, $$, AR } = LAB;
const GW = 20, GH = 14, CS = 32, CW = GW * CS, CHH = GH * CS;
let K = null, W1 = null, tool = null, brush = { shape: 'soft', size: 2 }, tm = null, play = null, keys = {}, selObj = null, drag = false, t0 = 0;
const OBJN = { fish: 'سمكة (fish)', seagrass: 'عشب بحري (seagrass)', starfish: 'نجم البحر (starfish)' };
function fresh() { return { created: false, h: [], lake: [], water: [], objs: [], rules: {}, nid: 1, raisedAll: false, soft: false, lakeDug: 0, saved: false, name: 'لعبة تحت سطح الماء', played: 0, moved: 0, scoreMax: 0, scoreChanged: false, events: { add: 0, sub: 0 }, pid: LAB.P && LAB.P.id }; }
function newWorld() { K.created = true; K.h = Array.from({ length: GH }, () => Array(GW).fill(0)); K.lake = Array.from({ length: GH }, () => Array(GW).fill(false)); K.water = Array.from({ length: GH }, () => Array(GW).fill(false)); K.objs = []; K.rules = {}; K.raisedAll = false; K.lakeDug = 0; K.h[GH >> 1][GW >> 1] = -1; K.lake[GH >> 1][GW >> 1] = true; K.water[GH >> 1][GW >> 1] = true; save(); }
function save() { try { LAB.st('kodudraft', K, 1); } catch (e) {} }
function cells(cx, cy) { const r = brush.size >= 99 ? 99 : brush.size === 1 ? .5 : brush.size === 2 ? 1.6 : 3.2, o = []; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const d = brush.shape === 'soft' ? Math.hypot(x - cx, y - cy) : Math.max(Math.abs(x - cx), Math.abs(y - cy)); if (r >= 99 || d <= r) o.push([x, y]); } return o; }
function apply(cx, cy) {
  if (!K.created || !tool) return;
  if (tool === 'hill') { cells(cx, cy).forEach(([x, y]) => { if (K.h[y][x] < 1) { K.h[y][x] = 1; K.lake[y][x] = false; K.water[y][x] = false; } }); if (brush.shape === 'soft') K.soft = true; if (K.h.every(r => r.every(v => v >= 1))) K.raisedAll = true; }
  else if (tool === 'lake') { cells(cx, cy).forEach(([x, y]) => { K.h[y][x] = 0; K.lake[y][x] = true; }); }
  else if (tool === 'water') { if (!K.lake[cy] || !K.lake[cy][cx]) return; const q = [[cx, cy]]; while (q.length) { const [x, y] = q.pop(); if (x < 0 || y < 0 || x >= GW || y >= GH || !K.lake[y][x] || K.water[y][x]) continue; K.water[y][x] = true; q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); } }
  else if (tool === 'erase') { const i = K.objs.findIndex(o => Math.hypot(o.x - cx, o.y - cy) < .8); if (i >= 0) K.objs.splice(i, 1); }
  else if (OBJN[tool]) { if (K.objs.some(o => Math.round(o.x) === cx && Math.round(o.y) === cy)) return; K.objs.push({ id: K.nid++, kind: tool, x: cx, y: cy }); }
  else if (tool === 'prog') { const o = K.objs.find(o => Math.hypot(o.x - cx, o.y - cy) < .8); selObj = o || null; renderSide(); }
  K.lakeDug = K.lake.flat().filter(Boolean).length; draw(); save(); LAB.check();
}
const tile = (x, y, h, w) => ({ x: x * CS, y: y * CS - Math.max(0, h) * 8 + 8 });
function draw() {
  if (!W1) return; const cv = $('#kdCv', W1.body), c = cv.getContext('2d'); c.clearRect(0, 0, CW, CHH);
  c.fillStyle = '#9ad7ee'; c.fillRect(0, 0, CW, CHH);
  if (!K.created) { c.fillStyle = '#2a6f8a'; c.font = '700 26px Tajawal'; c.direction = 'rtl'; c.textAlign = 'center'; c.fillText('اضغط «عالم جديد» لتبدأ تصميم لعبتك', CW / 2, CHH / 2); return; }
  const now = performance.now() / 1000;
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    const h = K.h[y][x], lake = K.lake[y][x], hh = lake ? 0 : h, p = tile(x, y, hh);
    if (!lake) { c.fillStyle = h >= 1 ? '#6bc04a' : '#58a63b'; c.fillRect(p.x, p.y, CS, CS); c.fillStyle = '#00000010'; if ((x + y) % 2) c.fillRect(p.x, p.y, CS, CS); }
    const south = y < GH - 1 ? (K.lake[y + 1][x] ? 0 : K.h[y + 1][x]) : 0;
    if (!lake && hh > Math.max(0, south) - 0 && h >= 1) { c.fillStyle = '#7a5a36'; c.fillRect(p.x, p.y + CS, CS, 8); c.fillStyle = '#5e4326'; c.fillRect(p.x, p.y + CS + 5, CS, 3); }
  }
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
    if (!K.lake[y][x]) continue; const p = tile(x, y, 0);
    c.fillStyle = K.water[y][x] ? '#3aa0d8' : '#6b5a44'; c.fillRect(p.x, p.y, CS, CS);
    if (K.water[y][x]) { c.strokeStyle = '#ffffff88'; c.lineWidth = 1.5; c.beginPath(); const o = Math.sin(now * 2 + x + y) * 4; c.moveTo(p.x + 4, p.y + 12 + o / 2); c.quadraticCurveTo(p.x + 16, p.y + 6 + o, p.x + 28, p.y + 12 + o / 2); c.stroke(); }
    const n = y > 0 && !K.lake[y - 1][x]; if (n) { c.fillStyle = '#00000033'; c.fillRect(p.x, p.y, CS, 5); }
    if (x > 0 && !K.lake[y][x - 1]) { c.fillStyle = '#00000022'; c.fillRect(p.x, p.y, 4, CS); }
  }
  K.objs.slice().sort((a, b) => a.y - b.y).forEach(o => obj(c, o));
  if (play) { c.fillStyle = '#fff'; c.strokeStyle = '#15445a'; c.lineWidth = 4; c.font = '800 24px Tajawal'; c.direction = 'rtl'; c.textAlign = 'right'; const t = 'النقاط ' + play.score; c.strokeText(t, CW - 12, 30); c.fillText(t, CW - 12, 30); }
  if (selObj && tool === 'prog') { c.strokeStyle = '#ff0'; c.lineWidth = 3; c.strokeRect(selObj.x * CS - 2, selObj.y * CS - 2, CS + 4, CS + 4); }
}
function obj(c, o) {
  const x = o.x * CS + CS / 2, y = o.y * CS + CS / 2; c.save(); c.translate(x, y);
  if (o.kind === 'fish') { if (o.dir < 0) c.scale(-1, 1); c.fillStyle = '#7fd6d0'; c.strokeStyle = '#2c8a85'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 14, 10, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(12, 0); c.lineTo(22, -9); c.lineTo(22, 9); c.closePath(); c.fillStyle = '#e0457b'; c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-6, -3, 3.2, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(-6.5, -3, 1.5, 0, 7); c.fill(); }
  else if (o.kind === 'seagrass') { c.strokeStyle = '#1f8f55'; c.lineWidth = 5; c.lineCap = 'round'; [-6, 0, 6].forEach((d, i) => { c.beginPath(); c.moveTo(d, 14); c.quadraticCurveTo(d + (i - 1) * 8 + Math.sin(performance.now() / 500 + i) * 3, 0, d, -14 + i * 3); c.stroke(); }); }
  else { c.fillStyle = '#f08a3c'; c.strokeStyle = '#a14f12'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 15, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); }
  c.restore();
}
function startPlay() {
  if (!K.created) return; stopPlay(); const f = K.objs.find(o => o.kind === 'fish'); if (!f) { LAB.toast('أضف سمكة أولًا'); return; }
  play = { score: 0, fish: { x: f.x, y: f.y, dir: 1 }, cd: {}, t: performance.now(), orig: K.objs.map(o => Object.assign({}, o)) }; K.played++; $('#kdCv', W1.body).focus(); $('#kdScore', W1.body).textContent = 'اللعبة تعمل — حرّك السمكة بمفاتيح الأسهم'; LAB.event('kodu-play'); tm = setInterval(tick, 33);
}
function stopPlay() { clearInterval(tm); tm = null; if (play) { K.objs = play.orig; play = null; } if (W1) $('#kdScore', W1.body).textContent = ''; draw(); LAB.check(); }
function tick() {
  const f = K.objs.find(o => o.kind === 'fish'); if (!f || !play) return; const dt = Math.min(.1, (performance.now() - play.t) / 1000); play.t = performance.now();
  const rs = K.rules[f.id] || [], mv = rs.some(r => r.when === 'keys' && r.do === 'move');
  if (mv) { let dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0); if (dx || dy) { const l = Math.hypot(dx, dy), nx = f.x + dx / l * 4 * dt, ny = f.y + dy / l * 4 * dt; const ok = (x, y) => { const cx = Math.floor(x + .5), cy = Math.floor(y + .5); return K.water[cy] && K.water[cy][cx]; }; if (ok(nx, f.y)) f.x = nx; if (ok(f.x, ny)) f.y = ny; if (dx) f.dir = dx; K.moved += dt; } }
  K.objs.forEach(o => { if (o === f) return; if (Math.hypot(o.x - f.x, o.y - f.y) < .85) { const key = 'bump:' + o.kind; if ((play.cd[o.id] || 0) > performance.now()) return; play.cd[o.id] = performance.now() + 900; rs.filter(r => r.when === key).forEach(r => { if (r.do === 'add') { play.score += r.n; K.events.add++; LAB.beep(880, .1); } else if (r.do === 'sub') { play.score -= r.n; K.events.sub++; LAB.beep(220, .15, 'triangle'); } }); K.scoreMax = Math.max(K.scoreMax, play.score); if (play.score !== 0) K.scoreChanged = true; } });
  draw(); if (Math.round(performance.now() / 500) % 2 === 0) LAB.check();
}
function renderSide() {
  if (!W1) return; const R = $('#kdRules', W1.body);
  if (tool !== 'prog') { R.innerHTML = '<div class="kd-note">اختر أداة «برمجة» ثم اضغط على السمكة لتحرير قواعدها.</div>'; return; }
  if (!selObj) { R.innerHTML = '<div class="kd-note">اضغط على الكائن الذي تريد برمجته.</div>'; return; }
  if (selObj.kind !== 'fish') { R.innerHTML = `<div class="kd-note">«${OBJN[selObj.kind]}» لا يحتاج إلى برمجة في هذه اللعبة.</div>`; return; }
  const rs = K.rules[selObj.id] = K.rules[selObj.id] || [];
  const WH = [['keys', 'لوحة المفاتيح: الأسهم'], ['bump:starfish', 'يصطدم بنجم البحر'], ['bump:seagrass', 'يصطدم بالعشب البحري']], DO = [['move', 'تحرّك'], ['add', 'أضف نقاطًا'], ['sub', 'اخصم نقاطًا']];
  R.innerHTML = `<b>قواعد السمكة</b>` + rs.map((r, i) => `<div class="kd-rule"><span>عندما</span><select data-i="${i}" data-f="when">${WH.map(([v, t]) => `<option value="${v}" ${r.when === v ? 'selected' : ''}>${t}</option>`).join('')}</select><span>افعل</span><select data-i="${i}" data-f="do">${DO.map(([v, t]) => `<option value="${v}" ${r.do === v ? 'selected' : ''}>${t}</option>`).join('')}</select>${r.do === 'move' ? '' : `<input type="number" min="1" max="9" value="${r.n}" data-i="${i}" data-f="n">`}<button data-del="${i}">✕</button></div>`).join('') + `<button class="kd-b" id="kdAddRule">➕ قاعدة جديدة</button>`;
  $$('[data-f]', R).forEach(e => e.onchange = () => { const r = rs[+e.dataset.i], f = e.dataset.f; r[f] = f === 'n' ? Math.max(1, Math.round(+e.value || 1)) : e.value; if (f === 'do' && r.do === 'move') r.when = 'keys'; if (f === 'when' && r.when !== 'keys' && r.do === 'move') r.do = 'add'; save(); renderSide(); LAB.check(); });
  $$('[data-del]', R).forEach(e => e.onclick = () => { rs.splice(+e.dataset.del, 1); save(); renderSide(); LAB.check(); });
  $('#kdAddRule', R).onclick = () => { rs.push({ when: 'keys', do: 'move', n: 1 }); save(); renderSide(); LAB.check(); };
}
function setTool(t) { tool = t; $$('[data-tool]', W1.body).forEach(b => b.classList.toggle('on', b.dataset.tool === t)); $('#kdBrush', W1.body).style.display = (t === 'hill' || t === 'lake') ? '' : 'none'; if (t !== 'prog') selObj = null; renderSide(); draw(); }
function open1(W, arg) {
  W1 = W; if (!K || (LAB.P && K.pid !== LAB.P.id)) K = LAB.st('kodudraft', null) || fresh(); if (arg && arg.kodu) { K = JSON.parse(JSON.stringify(arg.kodu)); K.pid = LAB.P && LAB.P.id; }
  W.body.innerHTML = `<div class="kd-bar"><b class="kd-logo">🎮 كودو</b><span>تصميم الألعاب</span><span style="flex:1"></span><input id="kdName" class="kd-name" value="${K.name}"><button class="kd-b" id="kdSave">💾 حفظ</button></div>
  <div class="kd-main"><div class="kd-tools">
    <div class="kd-g"><b>العالم</b><button class="kd-b" id="kdNew">🌍 عالم جديد (New World)</button></div>
    <div class="kd-g"><b>التضاريس (Terrain)</b><button data-tool="hill">⛰️ إنشاء تل (Create a hill)</button><button data-tool="lake">🕳️ بحيرة (Lake)</button><button data-tool="water">💧 ماء (Water)</button>
      <div id="kdBrush" style="display:none"><small>الفرشاة</small><select id="kdShape"><option value="soft">مستديرة ناعمة (soft round brush)</option><option value="hard">مربعة (square brush)</option></select><select id="kdSize"><option value="1">صغيرة</option><option value="2" selected>متوسطة</option><option value="3">كبيرة</option><option value="99">العالم كله</option></select></div></div>
    <div class="kd-g"><b>الكائنات (Objects)</b><button data-tool="fish">🐟 سمكة (fish)</button><button data-tool="seagrass">🌿 أعشاب بحرية (seagrass)</button><button data-tool="starfish">⭐ نجم البحر (starfish)</button><button data-tool="erase">🧽 مسح كائن</button></div>
    <div class="kd-g"><b>البرمجة</b><button data-tool="prog">🧠 برمجة كائن</button></div>
    <div class="kd-g"><button class="kd-play" id="kdPlay">▶ شغّل اللعبة</button><button class="kd-b" id="kdStop">⏹ إيقاف</button></div></div>
  <div class="kd-center"><canvas id="kdCv" width="${CW}" height="${CHH}" tabindex="0"></canvas><div id="kdScore" class="kd-score"></div><div class="kd-keys" id="kdKeys"><button data-k="left">◀</button><button data-k="up">▲</button><button data-k="down">▼</button><button data-k="right">▶</button></div><div id="kdRules" class="kd-rules"></div></div></div>`;
  W.showTab = () => {};
  $('#kdNew', W.body).onclick = () => { newWorld(); LAB.event('kodu-new'); draw(); LAB.check(); };
  $$('[data-tool]', W.body).forEach(b => b.onclick = () => setTool(b.dataset.tool));
  $('#kdShape', W.body).onchange = e => brush.shape = e.target.value === 'soft' ? 'soft' : 'hard'; $('#kdSize', W.body).onchange = e => brush.size = +e.target.value;
  $('#kdPlay', W.body).onclick = startPlay; $('#kdStop', W.body).onclick = stopPlay;
  $('#kdName', W.body).oninput = e => { K.name = e.target.value; };
  $('#kdSave', W.body).onclick = () => LAB.prompt2('اسم اللعبة', K.name, nm => { if (!nm) return; K.name = nm; $('#kdName', W.body).value = nm; if (play) stopPlay(); LAB.fs.save({ name: nm, ext: 'kodu', app: 'kodu', kodu: JSON.parse(JSON.stringify(K)) }); K.saved = true; LAB.toast('✔ تم حفظ «' + nm + '»'); LAB.beep(880, .1); LAB.check(); });
  const cv = $('#kdCv', W.body), pt = e => { const r = cv.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * GW), Math.floor((e.clientY - r.top) / r.height * GH)]; };
  cv.onpointerdown = e => { cv.focus(); drag = true; cv.setPointerCapture(e.pointerId); const [x, y] = pt(e); apply(x, y); };
  cv.onpointermove = e => { if (drag && (tool === 'hill' || tool === 'lake')) { const [x, y] = pt(e); apply(x, y); } }; cv.onpointerup = () => drag = false;
  $$('#kdKeys [data-k]', W.body).forEach(b => { const k = b.dataset.k; b.onpointerdown = e => { e.preventDefault(); keys[k] = true; }; b.onpointerup = b.onpointerleave = () => keys[k] = false; });
  const kd = e => { const m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (m && play) { keys[m] = e.type === 'keydown'; e.preventDefault(); } };
  addEventListener('keydown', kd); addEventListener('keyup', kd);
  W.onClose = () => { stopPlay(); removeEventListener('keydown', kd); removeEventListener('keyup', kd); W1 = null; };
  if (!tool) tool = null; renderSide(); draw(); const ani = setInterval(() => { if (!W1) clearInterval(ani); else if (!play) draw(); }, 200);
}
LAB.kodu = { info() {
  if (!K) return { ready: false }; const cnt = k => K.objs.filter(o => o.kind === k).length, inW = o => K.water[Math.round(o.y)] && K.water[Math.round(o.y)][Math.round(o.x)];
  const lakeC = []; K.lake.forEach((r, y) => r.forEach((v, x) => { if (v) lakeC.push([x, y]); })); const fish = K.objs.find(o => o.kind === 'fish'), rs = fish ? (K.rules[fish.id] || []) : [];
  const cx = lakeC.length ? lakeC.reduce((a, c) => a + c[0], 0) / lakeC.length : 0, cy = lakeC.length ? lakeC.reduce((a, c) => a + c[1], 0) / lakeC.length : 0;
  return { ready: true, created: K.created, raisedAll: K.raisedAll, soft: K.soft, lake: lakeC.length, lakeCentered: lakeC.length > 0 && Math.abs(cx - GW / 2) <= 3 && Math.abs(cy - GH / 2) <= 3, water: K.water.flat().filter(Boolean).length, fish: cnt('fish'), seagrass: cnt('seagrass'), starfish: cnt('starfish'), allInWater: K.objs.length > 0 && K.objs.every(inW), rMove: rs.some(r => r.when === 'keys' && r.do === 'move'), rStar: rs.some(r => r.when === 'bump:starfish' && r.do === 'add' && r.n === 2), rGrass: rs.some(r => r.when === 'bump:seagrass' && r.do === 'sub' && r.n === 1), saved: K.saved && LAB.fs.list().some(f => f.ext === 'kodu'), played: K.played, moved: K.moved, scoreChanged: K.scoreChanged, scoreMax: K.scoreMax, events: K.events, playing: !!play };
}, K: () => K, newWorld };
LAB.registerApp('kodu', { n: 'كودو', ar: 'كودو — تصميم الألعاب', ic: 'K', c: '#3b8f3b', w: 880, h: 680, open: open1, css: `
.kd-bar{height:36px;flex:none;background:#3b8f3b;color:#fff;display:flex;align-items:center;gap:10px;padding:0 10px}.kd-logo{background:#ffd54a;color:#1f4d1f;padding:2px 10px;border-radius:14px}
.kd-name{height:26px;border:0;border-radius:4px;padding:0 8px;width:170px;font:13px Tajawal,sans-serif}
.kd-main{flex:1;min-height:0;display:flex;direction:rtl;background:#dff1d8}
.kd-tools{width:210px;flex:none;padding:8px;overflow:auto;background:#f4faf0;border-left:1px solid #b9d8ae;display:flex;flex-direction:column;gap:8px}
.kd-g{display:flex;flex-direction:column;gap:5px;background:#fff;border:1px solid #cfe5c6;border-radius:8px;padding:6px}.kd-g b{font-size:13px;color:#2d6b2d}
.kd-g button,.kd-b{border:2px solid #cfe5c6;background:#fff;border-radius:7px;padding:6px 8px;font-size:12px;text-align:right;color:#234}
.kd-g button.on{border-color:#3b8f3b;background:#e2f5da;font-weight:700}.kd-g button:hover,.kd-b:hover{background:#eef9e9}
.kd-g select{height:26px;font:12px Tajawal,sans-serif;border:1px solid #bcd;border-radius:5px;margin-top:3px}
.kd-play{background:#3b8f3b!important;color:#fff!important;font-weight:800;font-size:14px!important;text-align:center!important}
.kd-center{flex:1;min-width:0;padding:8px;display:flex;flex-direction:column;gap:6px;overflow:auto;align-items:center}
.kd-center canvas{width:100%;max-width:640px;aspect-ratio:20/14;border:3px solid #6aa55c;border-radius:8px;background:#9ad7ee;outline:0;touch-action:none}
.kd-score{font-weight:800;color:#2d6b2d;font-size:13px;min-height:18px}
.kd-keys{display:flex;gap:4px;direction:ltr}.kd-keys button{width:40px;height:28px;border:1px solid #9c9;background:#fff;border-radius:6px;touch-action:none}
.kd-rules{width:100%;max-width:640px;background:#fff;border:1px solid #cfe5c6;border-radius:8px;padding:8px;font-size:13px}
.kd-rule{display:flex;gap:6px;align-items:center;margin:6px 0;flex-wrap:wrap}.kd-rule select,.kd-rule input{height:28px;font:12px Tajawal,sans-serif;border:1px solid #bcd;border-radius:5px}.kd-rule input{width:44px}.kd-rule button{border:0;background:#ff5d5d;color:#fff;border-radius:50%;width:22px;height:22px}
.kd-note{color:#555}
` });
})();
