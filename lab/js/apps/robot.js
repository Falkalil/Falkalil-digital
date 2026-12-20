/* تطبيق: محاكي الروبوت (يشبه Open Roberta Lab / ليغو EV3) — لبنات Blockly + ساحة ثنائية الأبعاد
   LAB.robot: واجهة التصحيح (اللبنات المستعملة، الأثر والأشكال، سجل الأوامر، المستشعرات…)
   تصميم: أ. فهد الشيخي */
(function () {
const { $, $$, el, AR } = LAB;
const BL = () => window.Blockly;
/* ═════════ ثوابت الفيزياء (وحدة الطول: سم) ═════════ */
const PX = 3, FW = 200, FH = 140;          // ٣ بكسل لكل سم، الساحة ٢٠٠×١٤٠ سم
const TRACK = 18, RR = 9, KV = 0.6;         // عرض المحورين، نصف قطر الروبوت، سرعة ١٪ = ٠٫٦ سم/ث
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const num = v => { const n = parseFloat(v); return isNaN(n) ? 0 : n; };
const COLS = { black: ['أسود', '#1c1c1c', [28, 28, 28]], blue: ['أزرق', '#1e63d6', [30, 99, 214]], green: ['أخضر', '#1fa83c', [31, 168, 60]], yellow: ['أصفر', '#f4d21e', [244, 210, 30]], red: ['أحمر', '#e0242a', [224, 36, 42]], white: ['أبيض', '#fafafa', [250, 250, 250]], brown: ['بني', '#7b4a22', [123, 74, 34]] };
const PAINT = Object.entries(COLS).map(([k, v]) => [k, v[1]]).concat([['gray', '#8c8c8c']]);
const classify = (r, g, b) => { let best = 'none', bd = 1e9; for (const [k, v] of Object.entries(COLS)) { const d = Math.hypot(r - v[2][0], g - v[2][1], b - v[2][2]); if (d < bd) { bd = d; best = k; } } return bd > 85 ? 'none' : best; };

/* ═════════ الساحات ═════════ */
const SCENES = {
  blank: { ar: 'ساحة فارغة', start: { x: 30, y: 70, th: 0 }, areas: 0, obs: [], floor() {} },
  line: { ar: 'تتبّع الخط الأسود', start: { x: 100, y: 35, th: 0 }, areas: 1, obs: [],
    floor(c) { c.strokeStyle = '#111'; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath(); const x0 = 40, y0 = 35, x1 = 160, y1 = 105, r = 26; c.moveTo(x0 + r, y0); c.lineTo(x1 - r, y0); c.arcTo(x1, y0, x1, y0 + r, r); c.lineTo(x1, y1 - r); c.arcTo(x1, y1, x1 - r, y1, r); c.lineTo(x0 + r, y1); c.arcTo(x0, y1, x0, y1 - r, r); c.lineTo(x0, y0 + r); c.arcTo(x0, y0, x0 + r, y0, r); c.closePath(); c.stroke(); } },
  maze: { ar: 'متاهة', start: { x: 20, y: 22, th: 90 }, areas: 1, goal: { x: 168, y: 112, w: 28, h: 24 },
    obs: [{ k: 'rect', x: 40, y: 0, w: 4, h: 100, c: '#546e7a' }, { k: 'rect', x: 80, y: 40, w: 4, h: 100, c: '#546e7a' }, { k: 'rect', x: 120, y: 0, w: 4, h: 100, c: '#546e7a' }, { k: 'rect', x: 160, y: 40, w: 4, h: 70, c: '#546e7a' }],
    floor(c) { c.fillStyle = '#7ed29a'; c.fillRect(168, 112, 28, 24); c.fillStyle = '#1b6b3a'; c.font = 'bold 9px Tajawal,sans-serif'; c.textAlign = 'center'; c.fillText('الهدف', 182, 126); } },
  colors: { ar: 'مربعات الألوان', start: { x: 14, y: 70, th: 0 }, areas: 7, obs: [{ k: 'rect', x: 192, y: 40, w: 8, h: 60, c: '#546e7a' }],
    floor(c) { ['red', 'yellow', 'green', 'blue', 'black', 'brown'].forEach((k, i) => { c.fillStyle = COLS[k][1]; c.fillRect(32 + i * 26, 52, 26, 36); }); } },
  garden: { ar: 'حديقة المنزل (الحارس)', start: { x: 20, y: 125, th: 0 }, areas: 6,
    obs: [{ k: 'rect', x: 14, y: 30, w: 12, h: 24, c: '#2bb5c8', person: 1 }],
    floor(c) {
      c.fillStyle = '#808080'; c.fillRect(0, 0, FW, FH); c.fillStyle = '#fff'; c.fillRect(38, 28, 124, 84); c.fillStyle = '#6fbf3a'; c.fillRect(41, 31, 118, 78);
      c.fillStyle = '#f2a81d'; c.fillRect(58, 62, 42, 38); c.fillStyle = '#e0242a'; c.beginPath(); c.moveTo(52, 62); c.lineTo(106, 62); c.lineTo(79, 40); c.closePath(); c.fill();
      c.fillStyle = '#5bb5b0'; c.fillRect(64, 70, 10, 9); c.fillRect(84, 70, 10, 9); c.fillStyle = '#8a4b58'; c.fillRect(73, 84, 11, 16);
      c.fillStyle = '#7b4a22'; c.fillRect(129, 74, 5, 30); c.fillStyle = '#4fae7c'; c.beginPath(); c.arc(131.5, 62, 20, 0, 7); c.fill();
      c.fillStyle = '#ffd34d'; c.fillRect(6, 112, 28, 26); c.fillStyle = '#333'; c.font = 'bold 18px Tajawal,sans-serif'; c.textAlign = 'center'; c.fillText('A', 20, 132); } },
};

/* ═════════ ساحات نمط الروبوت الافتراضي (VEXcode VR) — الوحدة بالمليمتر وأصل الإحداثيات org (سم) ═════════ */
const castleSet = (x, y) => [{ k: 'rect', x, y, w: 14, h: 14, c: '#2b2b2b', knock: 1 }, { k: 'rect', x: x + 15, y, w: 14, h: 14, c: '#4a4a4a', knock: 1 }, { k: 'tri', x: x + 4, y: y - 11, w: 20, h: 11, c: '#d4a31a', knock: 1 }];
const CASTLES = [[38, 34], [92, 26], [142, 36], [58, 72], [112, 78], [150, 84]];
const genCastles = rnd => { const L = []; for (const [bx, by] of CASTLES) L.push(...castleSet(rnd ? clamp(bx + (Math.random() - .5) * 26, 22, 150) : bx, rnd ? clamp(by + (Math.random() - .5) * 22, 22, 84) : by)); return L; };
const castleFloor = c => { c.fillStyle = '#e0242a'; c.fillRect(0, 0, FW, FH); c.fillStyle = '#fafafa'; c.fillRect(14, 14, FW - 28, FH - 28); };
const gridFloor = (ox, oy) => c => { c.strokeStyle = '#d6dde6'; c.lineWidth = .3; for (let x = 0; x <= FW; x += 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, FH); c.stroke(); } for (let y = 0; y <= FH; y += 10) { c.beginPath(); c.moveTo(0, y); c.lineTo(FW, y); c.stroke(); } c.strokeStyle = '#8fa3b8'; c.lineWidth = .7; c.beginPath(); c.moveTo(ox, 0); c.lineTo(ox, FH); c.moveTo(0, oy); c.lineTo(FW, oy); c.stroke(); c.fillStyle = '#5d7185'; c.font = '5px Tajawal,sans-serif'; c.textAlign = 'center'; for (let m = 500; m <= 900; m += 500) { c.fillText(String(m), ox + m / 10, oy + 6); c.fillText(String(-m), ox - m / 10, oy + 6); } c.fillText('500', ox + 6, oy - 48); c.fillText('-500', ox + 7, oy + 52); };
SCENES.vxcanvas = { ar: 'ساحة الفن «قماش» (Art Canvas)', vx: 1, org: { x: 100, y: 70 }, start: { x: 100, y: 70, th: -90 }, areas: 0, obs: [], floor: gridFloor(100, 70) };
SCENES.vxgarden = { ar: 'ساحة الفن «قماش» (حديقة الزهور)', vx: 1, org: { x: 100, y: 48 }, start: { x: 100, y: 48, th: -90 }, areas: 0, obs: [], floor: gridFloor(100, 48) };
SCENES.castle = { ar: 'ملعب قلعة المحطِّم (Castle Crasher)', vx: 1, edge: 1, org: { x: 0, y: FH }, start: { x: 100, y: 108, th: -90 }, areas: 2, obs: genCastles(false), floor: castleFloor };
SCENES.castledyn = { ar: 'ملعب قلعة المحطِّم الديناميكي', vx: 1, edge: 1, org: { x: 0, y: FH }, start: { x: 100, y: 108, th: -90 }, areas: 2, obs: genCastles(true), floor: castleFloor };

/* ═════════ حالة المحاكاة ═════════ */
let X = 30, Y = 70, TH = 0, TH0 = 0, M = null, FACTOR = 2, alive = false, tickT = 0, lastT = 0;
const Q = { scene: 'blank', userObs: [], userPaint: [], start: null, pen: false, tool: 'move', color: 'red' };
let EVER = null, ST = null, RUNID = 0, VARS = {}, LOCALS = [], BG = { on: false, vl: 0, vr: 0 }, REFRESHES = 0;
const isVX = () => !!(LAB.P && LAB.P.vex), org = () => SCENES[Q.scene].org || { x: 0, y: 0 };
const STOP = { stop: 1 }, BRK = { brk: 1 };
let ws = null, W0 = null, cv = null, cx = null, floorC = null, floorX = null, trailC = null, trailX = null, snap = { counts: {}, total: 0, starts: 0 };
const ST0 = () => ({ running: false, finished: false, t: 0, log: [], trail: [], curRun: null, texts: [], leds: [], tones: [], hits: 0, goal: false, lineN: 0, lineOn: 0, read: {}, vars: {}, led: 'off', lcd: [], lastBlock: 0, red: [], dist: 0, lastBlockedT: -9, vp: { down: false, color: '#111111', cname: 'black', width: 1.6 }, drvSpeed: 50, trnSpeed: 50, speedLog: [], knocked: 0, redSeen: 0, procCalls: {}, bump: { t: -9, L: false, R: false }, calls: [] });
ST = ST0();
let RUNS = 0, EDITS = 0;
const allBodies = () => (SCENES[Q.scene].obs || []).concat(Q.userObs), bodies = () => allBodies().filter(it => !it.down);
const startPose = () => Q.start || SCENES[Q.scene].start;

function drawFloor() {
  if (!floorC) { floorC = document.createElement('canvas'); floorC.width = FW * PX; floorC.height = FH * PX; floorX = floorC.getContext('2d', { willReadFrequently: true }); trailC = document.createElement('canvas'); trailC.width = FW * PX; trailC.height = FH * PX; trailX = trailC.getContext('2d'); }
  const c = floorX; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, floorC.width, floorC.height); c.setTransform(PX, 0, 0, PX, 0, 0);
  SCENES[Q.scene].floor(c); Q.userPaint.forEach(p => { c.fillStyle = p.c; c.fillRect(p.x, p.y, p.w, p.h); });
}
function redrawTrail() { clearTrail(); if (!trailX) return; trailX.setTransform(PX, 0, 0, PX, 0, 0); trailX.lineCap = 'round'; ST.trail.forEach(r => { trailX.strokeStyle = r.color || '#111'; trailX.lineWidth = r.width || 1.3; trailX.beginPath(); r.forEach((p, i) => i ? trailX.lineTo(p.x, p.y) : trailX.moveTo(p.x, p.y)); trailX.stroke(); }); }
function clearTrail() { if (trailX) { trailX.setTransform(1, 0, 0, 1, 0, 0); trailX.clearRect(0, 0, trailC.width, trailC.height); } }

/* ═════════ الهندسة: التصادم والأشعة ═════════ */
const polyOf = it => it.k === 'rect' ? [[it.x, it.y], [it.x + it.w, it.y], [it.x + it.w, it.y + it.h], [it.x, it.y + it.h]] : it.k === 'tri' ? [[it.x + it.w / 2, it.y], [it.x + it.w, it.y + it.h], [it.x, it.y + it.h]] : null;
function inPoly(px, py, P) { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { if ((P[i][1] > py) !== (P[j][1] > py) && px < (P[j][0] - P[i][0]) * (py - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) r = !r; } return r; }
function inItem(px, py, it) { if (it.k === 'circle') return Math.hypot(px - (it.x + it.w / 2), py - (it.y + it.w / 2)) <= it.w / 2; return inPoly(px, py, polyOf(it)); }
function segDist(px, py, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy; let t = l ? ((px - a[0]) * dx + (py - a[1]) * dy) / l : 0; t = clamp(t, 0, 1); return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy); }
function hitsRobot(px, py) {
  if (px - RR < 0 || py - RR < 0 || px + RR > FW || py + RR > FH) return true;
  for (const it of bodies()) {
    if (it.knock) continue;
    if (it.k === 'circle') { if (Math.hypot(px - (it.x + it.w / 2), py - (it.y + it.w / 2)) < it.w / 2 + RR) return true; continue; }
    const P = polyOf(it); if (inPoly(px, py, P)) return true;
    for (let i = 0; i < P.length; i++) if (segDist(px, py, P[i], P[(i + 1) % P.length]) < RR) return true;
  }
  return false;
}
function ray(ox, oy, dx, dy) {
  let best = 1e9, who = null;
  const tb = []; if (dx > 1e-9) tb.push((FW - ox) / dx); if (dx < -1e-9) tb.push((0 - ox) / dx); if (dy > 1e-9) tb.push((FH - oy) / dy); if (dy < -1e-9) tb.push((0 - oy) / dy);
  tb.forEach(t => { if (t >= 0 && t < best) { best = t; who = 'border'; } });
  for (const it of bodies()) {
    if (it.k === 'circle') { const cxx = it.x + it.w / 2, cyy = it.y + it.w / 2, r = it.w / 2, fx = ox - cxx, fy = oy - cyy, b = fx * dx + fy * dy, c = fx * fx + fy * fy - r * r; if (c <= 0) { best = 0; who = it; continue; } const disc = b * b - c; if (disc >= 0) { const t = -b - Math.sqrt(disc); if (t >= 0 && t < best) { best = t; who = it; } } continue; }
    const P = polyOf(it); if (inPoly(ox, oy, P)) { best = 0; who = it; continue; }
    for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue; const t = ((p[0] - ox) * ey - (p[1] - oy) * ex) / den, u = ((p[0] - ox) * dy - (p[1] - oy) * dx) / den; if (t >= 0 && u >= 0 && u <= 1 && t < best) { best = t; who = it; } }
  }
  return { d: best, who };
}
/* ═════════ المستشعرات ═════════ */
function readSensors() {
  const dx = Math.cos(TH), dy = Math.sin(TH), r = ray(X + dx * RR, Y + dy * RR, dx, dy), px = X + dx * (RR + .6), py = Y + dy * (RR + .6);
  let touch = px < 0 || py < 0 || px > FW || py > FH || (ST.t - ST.lastBlockedT < .2);
  if (!touch) for (const it of bodies()) if (inItem(px, py, it)) { touch = true; break; }
  const sx = X + dx * 7, sy = Y + dy * 7; let rgb = [255, 255, 255];
  if (floorX && sx >= 0 && sy >= 0 && sx < FW && sy < FH) { const d = floorX.getImageData(Math.floor(sx * PX), Math.floor(sy * PX), 1, 1).data; rgb = [d[0], d[1], d[2]]; }
  const probe = a => { const ag = TH + rad(a), qx = X + Math.cos(ag) * (RR + .8), qy = Y + Math.sin(ag) * (RR + .8); if (qx < 0 || qy < 0 || qx > FW || qy > FH) return true; for (const it of bodies()) if (!it.knock && inItem(qx, qy, it)) return true; return false; };
  let bL = false, bR = false; if (ST.t - ST.bump.t < .4) { bL = ST.bump.L; bR = ST.bump.R; } else { bL = [-50, -38, -26, -14, -3].some(probe); bR = [3, 14, 26, 38, 50].some(probe); }
  const fo = r.who && r.who !== 'border' && r.d <= 25 ? r.who : null;
  return { bumpL: bL, bumpR: bR, found: !!(r.who && (r.who !== 'border' || SCENES[Q.scene].edge)), frontObj: !!fo, frontColor: fo ? hexClass(fo.c) : 'none', dist: Math.min(255, Math.round(r.d)), who: r.who, touch, color: classify(...rgb), light: Math.round((rgb[0] * .299 + rgb[1] * .587 + rgb[2] * .114) / 255 * 100), gyro: Math.round(deg(TH - TH0)) };
}
const hexClass = h => { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(h || ''); return m ? classify(parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)) : 'none'; };
const colorOnFloor = (x, y) => { if (!floorX || x < 0 || y < 0 || x >= FW || y >= FH) return 'white'; const d = floorX.getImageData(Math.floor(x * PX), Math.floor(y * PX), 1, 1).data; return classify(d[0], d[1], d[2]); };

/* ═════════ خطوة المحاكاة ═════════ */
function pushTrail() {
  const vpen = ST.vp.down, col = vpen ? ST.vp.color : '#111', wd = vpen ? ST.vp.width : 1.3;
  if (!Q.pen && !vpen) { ST.curRun = null; return; }
  if (ST.curRun && (ST.curRun.color !== col || ST.curRun.width !== wd)) ST.curRun = null;
  const last = ST.curRun && ST.curRun[ST.curRun.length - 1];
  if (!ST.curRun) { ST.curRun = [{ x: X, y: Y }]; ST.curRun.color = col; ST.curRun.width = wd; ST.curRun.cname = vpen ? ST.vp.cname : 'black'; ST.trail.push(ST.curRun); return; }
  const d = Math.hypot(X - last.x, Y - last.y); if (d < .35) return;
  ST.curRun.push({ x: X, y: Y }); trailX.setTransform(PX, 0, 0, PX, 0, 0); trailX.strokeStyle = col; trailX.lineWidth = wd; trailX.lineCap = 'round'; trailX.beginPath(); trailX.moveTo(last.x, last.y); trailX.lineTo(X, Y); trailX.stroke();
}
function stepSim(dt) {
  const m = M; let woke = false, vl = 0, vr = 0;
  const mv = (m && (m.vl !== undefined || m.vr !== undefined)) ? m : (BG.on ? BG : null);
  if (mv) { vl = mv.vl || 0; vr = mv.vr || 0; }
  const c = (vl + vr) / 2, w = (vl - vr) / TRACK; let f = 1;
  if (m) {
    if (m.type === 'dist') { const p = Math.abs(c) * dt; if (p < 1e-9 || m.done + p >= m.target - 1e-9) { f = p > 1e-9 ? (m.target - m.done) / p : 0; m.fin = true; } }
    else if (m.type === 'turn') { const p = Math.abs(w) * dt; if (p < 1e-9 || m.done + p >= m.target - 1e-9) { f = p > 1e-9 ? (m.target - m.done) / p : 0; m.fin = true; } }
    else if (m.type === 'time') { if (m.done + dt >= m.target - 1e-9) { f = (m.target - m.done) / dt; m.fin = true; } }
    else if (m.type === 'sync') m.fin = true;
  }
  const d = dt * f;
  if (mv && d > 0 && (c || w)) {
    const thm = TH - w * d / 2, nx = X + c * Math.cos(thm) * d, ny = Y + c * Math.sin(thm) * d;
    if (c && hitsRobot(nx, ny)) { let lo = 0, hi = 1; for (let i = 0; i < 7; i++) { const mid = (lo + hi) / 2; if (hitsRobot(X + (nx - X) * mid, Y + (ny - Y) * mid)) hi = mid; else lo = mid; } if (!ST.blockedNow) ST.hits++; ST.blockedNow = true; ST.lastBlockedT = ST.t; X += (nx - X) * lo; Y += (ny - Y) * lo; }
    else { X = nx; Y = ny; ST.blockedNow = false; }
    TH += w * d;
    if (m && m === mv) { m.dsum += c * d; m.dth += w * d; if (m.type === 'dist') m.done += Math.abs(c) * d; else if (m.type === 'turn') m.done += Math.abs(w) * d; else m.done += d; }
    else if (m && m.type === 'time') m.done += d;
    ST.dist += Math.abs(c) * d;
  } else if (m && d > 0) { m.done += m.type === 'time' ? d : 0; }
  ST.t += d;
  if (ST.running) {
    pushTrail();
    const cs = colorOnFloor(X, Y); ST.lineN++; if (cs === 'black') ST.lineOn++;
    if (ST.knockable) checkKnock();
    const g = SCENES[Q.scene].goal; if (g && X >= g.x && X <= g.x + g.w && Y >= g.y && Y <= g.y + g.h) ST.goal = true;
  }
  if (m && m.type === 'cond' && m.fn()) m.fin = true;
  if (m && m.fin) { M = null; m.res(m); woke = true; }
  return woke;
}
function checkKnock() {
  for (const it of allBodies()) {
    if (!it.knock || it.down) continue; const P = polyOf(it); let hit = inPoly(X, Y, P);
    if (!hit) for (let i = 0; i < P.length; i++) if (segDist(X, Y, P[i], P[(i + 1) % P.length]) < RR + .9) { hit = true; break; }
    if (hit) { it.down = true; ST.knocked++; ST.hits++; const cxx = P.reduce((q, p) => q + p[0], 0) / P.length, cyy = P.reduce((q, p) => q + p[1], 0) / P.length; let rel = Math.atan2(cyy - Y, cxx - X) - TH; rel = Math.atan2(Math.sin(rel), Math.cos(rel)); ST.bump = { t: ST.t, L: rel < .12, R: rel > -.12 }; ST.lastBlockedT = ST.t; }
  }
}
function motion(spec) { return new Promise((res, rej) => { M = Object.assign({ done: 0, dsum: 0, dth: 0, res, rej }, spec); }); }
function tick() {
  if (!alive) return;
  const now = performance.now(), real = Math.min(.1, (now - lastT) / 1000); lastT = now; let sim = real * FACTOR, woke = false;
  while (sim > 1e-9 && !woke) { const dt = Math.min(.02, sim); woke = stepSim(dt); sim -= dt; }
  render(); readouts();
  if (ST.running && now - (tick.lc || 0) > 500) { tick.lc = now; LAB.check(); }
  tickT = setTimeout(tick, woke ? 0 : 25);
}

/* ═════════ الرسم ═════════ */
function drawItem(c, it, preview) {
  c.save(); if (preview) c.globalAlpha = .6;
  if (it.person) { const cx0 = it.x + it.w / 2; c.fillStyle = '#5b3a29'; c.beginPath(); c.arc(cx0, it.y + 4.5, 4.5, 0, 7); c.fill(); c.fillStyle = it.c; c.fillRect(it.x, it.y + 9, it.w, it.h * .5); c.fillStyle = '#3aa6b9'; c.fillRect(it.x + 2, it.y + 9 + it.h * .5, 3, it.h * .5 - 9); c.fillRect(it.x + it.w - 5, it.y + 9 + it.h * .5, 3, it.h * .5 - 9); c.restore(); return; }
  c.fillStyle = it.c; c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = .8;
  if (it.k === 'circle') { c.beginPath(); c.arc(it.x + it.w / 2, it.y + it.w / 2, it.w / 2, 0, 7); c.fill(); c.stroke(); }
  else { const P = polyOf(it); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.stroke(); }
  c.restore();
}
function render() {
  if (!cx) return; const c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
  c.drawImage(floorC, 0, 0); c.drawImage(trailC, 0, 0); c.setTransform(PX, 0, 0, PX, 0, 0);
  allBodies().forEach(it => { if (it.down) { c.save(); c.globalAlpha = .28; drawItem(c, it); c.restore(); } else drawItem(c, it); }); if (render.pv) drawItem(c, render.pv, true);
  // الروبوت
  const sn = readSensors();
  c.save(); c.translate(X, Y); c.rotate(TH);
  c.strokeStyle = 'rgba(90,90,90,.55)'; c.lineWidth = .35; c.setLineDash([2.5, 2.5]);
  [-24, -16, -8, 0, 8, 16, 24].forEach(a => { const L = Math.min(sn.dist, 70) + 0; c.beginPath(); c.moveTo(RR, 0); c.lineTo(RR + L * Math.cos(rad(a)), L * Math.sin(rad(a))); c.stroke(); }); c.setLineDash([]);
  c.fillStyle = '#222'; c.fillRect(-6, -TRACK / 2 - .5, 12, 3.4); c.fillRect(-6, TRACK / 2 - 2.9, 12, 3.4);
  c.fillStyle = '#f6c20c'; c.strokeStyle = '#8a6a00'; c.lineWidth = .8; c.beginPath(); c.roundRect ? c.roundRect(-8, -7, 17, 14, 2.5) : c.rect(-8, -7, 17, 14); c.fill(); c.stroke();
  c.fillStyle = '#444'; c.fillRect(8, -3, 3, 6); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 2, 0, 7); c.fill(); c.strokeStyle = '#8a6a00'; c.stroke();
  const L = { green: '#2ecc40', red: '#ff3b30', orange: '#ff9500', off: null }[ST.led]; if (L) { c.fillStyle = L; c.beginPath(); c.arc(-3, 0, 2.6, 0, 7); c.fill(); }
  c.restore();
  // إطار التحذير
  c.strokeStyle = '#222'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, FW - 3, FH - 3); c.strokeStyle = '#f5c400'; c.setLineDash([3, 3]); c.strokeRect(1.5, 1.5, FW - 3, FH - 3); c.setLineDash([]);
}
function readouts() {
  if (!W0) return; const s = readSensors(), B = W0.body, set = (id, v) => { const e = $('#' + id, B); if (e && e.textContent !== v) e.textContent = v; };
  set('rbSd', AR(s.dist) + ' سم'); set('rbSt', s.touch ? 'مضغوط' : 'حر'); set('rbSc', s.color === 'none' ? '—' : COLS[s.color][0]); set('rbSl', AR(s.light) + '٪'); set('rbSg', AR(s.gyro) + '°');
  if (isVX()) { const o = org(), vxp = Math.round((X - o.x) * 10), vyp = Math.round((o.y - Y) * 10), hd = (((Math.round(deg(TH)) + 90) % 360) + 360) % 360, bm = s.bumpL || s.bumpR;
    set('rbV1', AR(hd) + '°'); set('rbV2', AR(Math.round(deg(TH - TH0))) + '°'); set('rbV3', (s.frontObj ? 'نعم' : 'لا') + ' · ' + (s.frontColor === 'none' ? '—' : COLS[s.frontColor][0])); set('rbV4', s.color === 'none' ? 'لا شيء' : COLS[s.color][0]);
    set('rbV5', AR(vxp) + '، ' + AR(vyp)); set('rbV6', AR(Math.round(((deg(Math.atan2(vyp, vxp)) % 360) + 360) % 360)) + '°'); set('rbV7', (s.bumpL ? 'يسار ' : '') + (s.bumpR ? 'يمين' : '') || 'حر'); if (!bm) set('rbV7', 'حر'); set('rbV8', AR(Math.min(2000, s.dist * 10)) + ' مم'); }
  const ld = $('#rbLed', B); ld.style.background = { green: '#2ecc40', red: '#ff3b30', orange: '#ff9500', off: '#555' }[ST.led];
  const lcd = $('#rbLcd', B), tx = ST.lcd.slice(-5).join('\n'); if (lcd.dataset.t !== tx) { lcd.dataset.t = tx; lcd.textContent = tx; }
}

/* ═════════ إعادة الضبط ═════════ */
function resetSim(keepRun) {
  if (M) { const m = M; M = null; try { m.rej(STOP); } catch (e) {} }
  const p = startPose(); X = p.x; Y = p.y; TH = rad(p.th); TH0 = TH; ST = Object.assign(ST0(), { running: false }); VARS = {}; LOCALS = []; BG = { on: false, vl: 0, vr: 0 }; allBodies().forEach(it => { if (it.knock) it.down = false; }); ST.knockable = allBodies().some(it => it.knock);
  drawFloor(); clearTrail(); render(); readouts(); LAB.check();
}

/* ═════════ لبنات Blockly ═════════ */
let defined = false;
const SPD = 40;
function defineBlocks() {
  if (defined) return; defined = true; const B = BL();
  const act = 'action_blocks', sen = 'sensor_blocks', ctl = 'loop_blocks', ro = { previousStatement: null, nextStatement: null };
  const stack = (type, message0, args0, style) => Object.assign({ type, message0, args0, style, tooltip: '', helpUrl: '' }, ro);
  const val = n => ({ type: 'input_value', name: n });
  B.defineBlocksWithJsonArray([
    { type: 'robot_start', message0: '🏁 عند بدء التشغيل', style: 'hat_blocks', nextStatement: null },
    stack('robot_drive', 'قُد %1 مسافة %2 سم بسرعة %3٪', [{ type: 'field_dropdown', name: 'DIR', options: [['للأمام', 'F'], ['للخلف', 'B']] }, val('DIST'), val('SPEED')], act),
    stack('robot_steer', 'وجّه: يسار %1٪ يمين %2٪ مسافة %3 سم', [val('L'), val('R'), val('DIST')], act),
    stack('robot_turn', 'انعطف %1 زاوية %2° بسرعة %3٪', [{ type: 'field_dropdown', name: 'DIR', options: [['لليمين', 'R'], ['لليسار', 'L']] }, val('DEG'), val('SPEED')], act),
    stack('robot_stop', 'أوقف المحركات', [], act),
    stack('robot_led', 'أضئ ضوء الحالة %1', [{ type: 'field_dropdown', name: 'C', options: [['أخضر', 'green'], ['أحمر', 'red'], ['برتقالي', 'orange'], ['إطفاء', 'off']] }], act),
    stack('robot_tone', 'نغمة بتردد %1 هرتز لمدة %2 م.ث', [val('HZ'), val('MS')], act),
    stack('robot_say', 'اعرض النص %1 على الشاشة', [val('TXT')], act),
    stack('robot_cls', 'امسح شاشة الروبوت', [], act),
    stack('robot_wait', 'انتظر %1 مللي ثانية', [val('MS')], ctl),
    stack('robot_waituntil', 'انتظر حتى %1', [{ type: 'input_value', name: 'COND', check: 'Boolean' }], ctl),
    { type: 'robot_forever', message0: 'كرر باستمرار %1', args0: [{ type: 'input_statement', name: 'DO' }], style: ctl, previousStatement: null, tooltip: '' },
    { type: 'robot_break', message0: 'اخرج من التكرار', style: ctl, previousStatement: null, tooltip: '' },
    { type: 'robot_distance', message0: 'المسافة بالموجات فوق الصوتية (سم)', output: 'Number', style: sen },
    { type: 'robot_touch', message0: 'مستشعر اللمس مضغوط', output: 'Boolean', style: sen },
    { type: 'robot_color', message0: 'لون مستشعر الألوان', output: 'String', style: sen },
    { type: 'robot_light', message0: 'شدة الضوء (٪)', output: 'Number', style: sen },
    { type: 'robot_gyro', message0: 'زاوية الجيروسكوب (درجة)', output: 'Number', style: sen },
    stack('robot_gyroreset', 'صفّر زاوية الجيروسكوب', [], sen),
    stack('vx_drive', 'تحرّك %1 عدد %2 مم', [{ type: 'field_dropdown', name: 'DIR', options: [['إلى الأمام', 'F'], ['إلى الخلف', 'B']] }, val('DIST')], act),
    stack('vx_drivecont', 'تحرّك %1 باستمرار', [{ type: 'field_dropdown', name: 'DIR', options: [['إلى الأمام', 'F'], ['إلى الخلف', 'B']] }], act),
    stack('vx_turn', 'انعطف %1 لمدة %2 درجة', [{ type: 'field_dropdown', name: 'DIR', options: [['يمينًا', 'R'], ['يسارًا', 'L']] }, val('DEG')], act),
    stack('vx_turncont', 'انعطف %1 باستمرار', [{ type: 'field_dropdown', name: 'DIR', options: [['يمينًا', 'R'], ['يسارًا', 'L']] }], act),
    stack('vx_turnto', 'اضبط زاوية المواجهة إلى %1 درجة', [val('DEG')], act),
    stack('vx_stop', 'أوقف الروبوت عن الحركة', [], act),
    stack('vx_setdrv', 'اضبط سرعة القيادة إلى %1 ٪', [val('V')], act),
    stack('vx_settrn', 'اضبط سرعة الانعطاف إلى %1 ٪', [val('V')], act),
    stack('vx_pen', 'اجعل القلم %1', [{ type: 'field_dropdown', name: 'P', options: [['للأسفل (يرسم)', 'down'], ['للأعلى (لا يرسم)', 'up']] }], 'pen_blocks'),
    stack('vx_pencolor', 'اضبط لون القلم إلى %1', [{ type: 'field_dropdown', name: 'C', options: [['أسود', 'black'], ['أحمر', 'red'], ['أخضر', 'green'], ['أزرق', 'blue'], ['أصفر', 'yellow'], ['بني', 'brown']] }], 'pen_blocks'),
    stack('vx_penwidth', 'اضبط عرض القلم إلى %1', [{ type: 'field_dropdown', name: 'W', options: [['نحيف للغاية', 'xthin'], ['نحيف', 'thin'], ['متوسط', 'med'], ['عريض', 'wide']] }], 'pen_blocks'),
    stack('vx_print', 'اطبع %1 في سطر جديد', [val('TXT')], 'display_blocks'),
    stack('vx_clear', 'امسح لوحة العرض', [], 'display_blocks'),
    { type: 'vx_x', message0: 'الموضع X (مم)', output: 'Number', style: sen },
    { type: 'vx_y', message0: 'الموضع Y (مم)', output: 'Number', style: sen },
    { type: 'vx_langle', message0: 'زاوية الموضع (درجة)', output: 'Number', style: sen },
    { type: 'vx_heading', message0: 'زاوية المواجهة (درجة)', output: 'Number', style: sen },
    { type: 'vx_rotation', message0: 'الدوران (درجة)', output: 'Number', style: sen },
    { type: 'vx_dist', message0: 'المسافة بمستشعر المسافة (مم)', output: 'Number', style: sen },
    { type: 'vx_found', message0: 'مستشعر المسافة اكتشف كائنًا؟', output: 'Boolean', style: sen },
    { type: 'vx_bump', message0: 'مستشعر الاصطدام %1 مضغوط؟', args0: [{ type: 'field_dropdown', name: 'S', options: [['الأيسر', 'L'], ['الأيمن', 'R']] }], output: 'Boolean', style: sen },
    { type: 'vx_eyeobj', message0: 'العين الأمامية تكتشف كائنًا؟', output: 'Boolean', style: sen },
    { type: 'vx_eyecol', message0: 'العين %1 تكتشف اللون %2؟', args0: [{ type: 'field_dropdown', name: 'E', options: [['السفلية', 'down'], ['الأمامية', 'front']] }, { type: 'field_dropdown', name: 'C', options: [['أحمر', 'red'], ['أخضر', 'green'], ['أزرق', 'blue'], ['أصفر', 'yellow'], ['أسود', 'black'], ['أبيض', 'white'], ['بني', 'brown']] }], output: 'Boolean', style: sen },
    { type: 'robot_colorpick', message0: '%1', args0: [{ type: 'field_dropdown', name: 'C', options: Object.entries(COLS).map(([k, v]) => ['● ' + v[0], k]) }], output: 'String', style: 'colour_blocks' },
  ]);
}
function makeTheme() {
  const B = BL(), bs = { action_blocks: { colourPrimary: '#4c97ff' }, sensor_blocks: { colourPrimary: '#2eaecb' }, loop_blocks: { colourPrimary: '#ffab19' }, logic_blocks: { colourPrimary: '#59c059' }, math_blocks: { colourPrimary: '#7a6bd6' }, text_blocks: { colourPrimary: '#cf63cf' }, colour_blocks: { colourPrimary: '#e0653d' }, variable_blocks: { colourPrimary: '#f0742b' }, variable_dynamic_blocks: { colourPrimary: '#f0742b' }, hat_blocks: { colourPrimary: '#e6a100', hat: 'cap' }, pen_blocks: { colourPrimary: '#0fa78a' }, display_blocks: { colourPrimary: '#cf63cf' }, procedure_blocks: { colourPrimary: '#e0306a', hat: 'cap' } };
  return B.Theme.defineTheme('robotlab', { base: B.Themes.Zelos, name: 'robotlab', blockStyles: bs, fontStyle: { family: 'Tajawal, sans-serif', weight: '700', size: 11 }, componentStyles: { workspaceBackgroundColour: '#f9f9f9', toolboxBackgroundColour: '#fff', flyoutBackgroundColour: '#f3f6fa', scrollbarColour: '#cecdce', insertionMarkerColour: '#000', insertionMarkerOpacity: .2 } });
}
const nv = (n, v) => `<value name="${n}"><shadow type="math_number"><field name="NUM">${v}</field></shadow></value>`;
const tv = (n, v) => `<value name="${n}"><shadow type="text"><field name="TEXT">${v}</field></shadow></value>`;
const bk = (t, inner = '') => `<block type="${t}">${inner}</block>`;
const cat = (name, color, body, extra = '') => `<category name="${name}" colour="${color}" ${extra}>${body}</category>`;
function toolboxVX() {
  const T = [], sp = (k, v) => cat(k, v[0], v[1]);
  T.push(cat('الحركة', '#4c97ff', [bk('vx_drive', nv('DIST', 200)), bk('vx_drivecont'), bk('vx_turn', nv('DEG', 90)), bk('vx_turncont'), bk('vx_turnto', nv('DEG', 90)), bk('vx_stop'), bk('vx_setdrv', nv('V', 50)), bk('vx_settrn', nv('V', 50))].join('')));
  T.push(cat('القلم', '#0fa78a', [bk('vx_pen'), bk('vx_pencolor'), bk('vx_penwidth')].join('')));
  T.push(cat('العرض', '#cf63cf', [bk('vx_print', tv('TXT', 'مرحبًا')), bk('vx_clear'), bk('text'), '<block type="text_join"><mutation items="2"></mutation></block>'].join('')));
  T.push(cat('المستشعرات', '#2eaecb', [bk('vx_x'), bk('vx_y'), bk('vx_langle'), bk('vx_heading'), bk('vx_rotation'), bk('vx_dist'), bk('vx_found'), bk('vx_bump'), bk('vx_eyeobj'), bk('vx_eyecol')].join('')));
  T.push(cat('التحكم', '#ffab19', [bk('robot_start'), bk('robot_wait', nv('MS', 1000)), bk('robot_waituntil'), bk('controls_repeat_ext', nv('TIMES', 4)), bk('robot_forever'), '<block type="controls_whileUntil"><field name="MODE">UNTIL</field></block>', bk('controls_if'), '<block type="controls_if"><mutation else="1"></mutation></block>', bk('robot_break')].join('')));
  T.push(cat('المنطق', '#59c059', [bk('logic_compare'), bk('logic_operation'), bk('logic_negate'), bk('logic_boolean')].join('')));
  T.push(cat('العمليات', '#7a6bd6', [bk('math_number'), bk('math_arithmetic', nv('A', 1) + nv('B', 1)), bk('math_modulo', nv('DIVIDEND', 5) + nv('DIVISOR', 2)), bk('math_number_property', '<value name="NUMBER_TO_CHECK"><shadow type="math_number"><field name="NUM">0</field></shadow></value>'), bk('math_change', nv('DELTA', 1))].join('')));
  T.push(cat('المتغيرات', '#f0742b', '', 'custom="VARIABLE"'));
  T.push(cat('عناصر البرمجة', '#e0306a', '', 'custom="PROCEDURE"'));
  return `<xml xmlns="https://developers.google.com/blockly/xml">${T.join('')}</xml>`;
}
function toolbox() {
  if (isVX()) return toolboxVX();
  const T = [];
  T.push(cat('الحدث', '#4c97ff', [bk('robot_drive', nv('DIST', 20) + nv('SPEED', 30)), bk('robot_steer', nv('L', 50) + nv('R', 30) + nv('DIST', 30)), bk('robot_turn', nv('DEG', 90) + nv('SPEED', 30)), bk('robot_stop'), bk('robot_led'), bk('robot_tone', nv('HZ', 300) + nv('MS', 500)), bk('robot_say', tv('TXT', 'مرحبًا')), bk('robot_cls')].join('')));
  T.push(cat('المستشعرات', '#2eaecb', [bk('robot_touch'), bk('robot_distance'), bk('robot_color'), bk('robot_light'), bk('robot_gyro'), bk('robot_gyroreset')].join('')));
  T.push(cat('التحكم', '#ffab19', [bk('robot_start'), bk('robot_wait', nv('MS', 1000)), bk('robot_waituntil'), bk('controls_repeat_ext', nv('TIMES', 4)), bk('robot_forever'), bk('controls_if'), '<block type="controls_if"><mutation else="1"></mutation></block>', bk('robot_break')].join('')));
  T.push(cat('المنطق', '#59c059', [bk('logic_compare'), bk('logic_operation'), bk('logic_negate'), bk('logic_boolean')].join('')));
  T.push(cat('الرياضيات', '#7a6bd6', [bk('math_number'), bk('math_arithmetic', nv('A', 1) + nv('B', 1)), bk('math_change', nv('DELTA', 1))].join('')));
  T.push(cat('النص', '#cf63cf', [bk('text'), '<block type="text_join"><mutation items="2"></mutation></block>'].join('')));
  T.push(cat('الألوان', '#e0653d', Object.keys(COLS).map(k => `<block type="robot_colorpick"><field name="C">${k}</field></block>`).join('')));
  T.push(cat('المتغيرات', '#f0742b', '', 'custom="VARIABLE"'));
  return `<xml xmlns="https://developers.google.com/blockly/xml">${T.join('')}</xml>`;
}
const defaultProgram = () => (LAB.P && LAB.P.rbStart) ? JSON.parse(JSON.stringify(LAB.P.rbStart)) : ({ blocks: { languageVersion: 0, blocks: [{ type: 'robot_start', x: 215, y: 24 }] } });
function refreshSnap() {
  if (!ws) return; const bs = ws.getAllBlocks(false).filter(b => !b.isShadow()), counts = {}; bs.forEach(b => counts[b.type] = (counts[b.type] || 0) + 1);
  const total = bs.filter(b => !['math_number', 'text', 'robot_colorpick', 'logic_boolean'].includes(b.type)).length;
  const lit = (x, n) => { const t = x.getInputTargetBlock(n); return t && t.type === 'math_number' ? num(t.getFieldValue('NUM')) : (t && t.type === 'variables_get' ? '$' + varName(t) : null); };
  const descs = b0 => b0.getDescendants(false).map(x => { const o = { t: x.type, lit: {}, f: {} }; ['TIMES', 'DEG', 'DIST', 'V', 'IF0', 'A', 'B'].forEach(n => { if (x.getInput(n)) { const v = lit(x, n); if (v !== null) o.lit[n] = v; } }); ['DIR', 'P', 'C', 'W', 'OP', 'MODE', 'PROPERTY', 'S', 'E'].forEach(n => { const f = x.getField && x.getField(n); if (f) o.f[n] = x.getFieldValue(n); }); if (x.type === 'procedures_callnoreturn') { o.name = x.getFieldValue('NAME'); o.args = []; for (let i = 0; x.getInput('ARG' + i); i++) o.args.push(lit(x, 'ARG' + i)); } return o; });
  const procs = ws.getTopBlocks(false).filter(b => b.type === 'procedures_defnoreturn').map(b => ({ name: b.getFieldValue('NAME'), params: (b.getVars ? b.getVars() : []).slice(), d: descs(b) }));
  const calls = bs.filter(b => b.type === 'procedures_callnoreturn').map(b => b.getFieldValue('NAME'));
  const mainD = ws.getTopBlocks(false).filter(b => b.type === 'robot_start').map(descs).reduce((q, a) => q.concat(a), []);
  snap = { counts, total, procs, calls, mainD, starts: counts.robot_start || 0, chains: ws.getTopBlocks(false).filter(b => b.type === 'robot_start').map(b => { const L = []; let x = b; while (x) { L.push(x.type); x = x.getNextBlock(); } return L; }) };
}
function persistWs() { if (ws) { try { LAB.st('rbws', BL().serialization.workspaces.save(ws), 1); } catch (e) {} } }
const persistMap = () => LAB.st('rbmap', { scene: Q.scene, userObs: Q.userObs, userPaint: Q.userPaint, start: Q.start, pen: Q.pen }, 1);

/* ═════════ المفسّر ═════════ */
const varName = b => { const f = b.getField('VAR'); const m = b.workspace.getVariableById(f.getValue()); return m ? m.name : f.getText(); };
const ev = b => {
  if (!b) return 0; const v = n => ev(b.getInputTargetBlock(n)), nn = n => num(v(n));
  switch (b.type) {
    case 'math_number': return num(b.getFieldValue('NUM')); case 'text': return b.getFieldValue('TEXT'); case 'logic_boolean': return b.getFieldValue('BOOL') === 'TRUE';
    case 'text_join': { let s = ''; for (let i = 0; b.getInput('ADD' + i); i++) s += fmt(v('ADD' + i)); return s; }
    case 'logic_compare': { const A = v('A'), Bv = v('B'), op = b.getFieldValue('OP'); const x = parseFloat(A), y = parseFloat(Bv), numeric = !isNaN(x) && !isNaN(y) && typeof A !== 'string' || (!isNaN(x) && !isNaN(y) && String(A).trim() !== '' && String(Bv).trim() !== '' && !isNaN(Number(A)) && !isNaN(Number(Bv))); const a = numeric ? x : A, c = numeric ? y : Bv; return { EQ: a == c, NEQ: a != c, LT: a < c, LTE: a <= c, GT: a > c, GTE: a >= c }[op]; }
    case 'logic_operation': return b.getFieldValue('OP') === 'AND' ? !!v('A') && !!v('B') : !!v('A') || !!v('B');
    case 'logic_negate': return !v('BOOL');
    case 'math_arithmetic': { const a = nn('A'), c = nn('B'); return { ADD: a + c, MINUS: a - c, MULTIPLY: a * c, DIVIDE: c ? a / c : 0, POWER: Math.pow(a, c) }[b.getFieldValue('OP')]; }
    case 'variables_get': { const k = varName(b), L = LOCALS[LOCALS.length - 1]; if (L && k in L) return L[k]; return VARS[k] === undefined ? 0 : VARS[k]; }
    case 'math_modulo': { const a = nn('DIVIDEND'), c = nn('DIVISOR'); return c ? ((a % c) + c) % c : 0; }
    case 'math_number_property': { const a = nn('NUMBER_TO_CHECK'), p = b.getFieldValue('PROPERTY'); return { EVEN: a % 2 === 0, ODD: Math.abs(a % 2) === 1, WHOLE: a % 1 === 0, POSITIVE: a > 0, NEGATIVE: a < 0, PRIME: a > 1 && Array.from({ length: Math.floor(Math.sqrt(a)) - 1 }, (_, i) => i + 2).every(d => a % d), DIVISIBLE_BY: (() => { const d = nn('DIVISOR'); return d !== 0 && a % d === 0; })() }[p]; }
    case 'vx_x': return vexPose().x; case 'vx_y': return vexPose().y; case 'vx_langle': return vexPose().la; case 'vx_heading': return vexPose().h; case 'vx_rotation': return vexPose().rot;
    case 'vx_dist': ST.read.dist = (ST.read.dist || 0) + 1; return Math.min(2000, readSensors().dist * 10);
    case 'vx_found': ST.read.found = (ST.read.found || 0) + 1; return readSensors().found;
    case 'vx_bump': { ST.read.bump = (ST.read.bump || 0) + 1; const q = readSensors(); return b.getFieldValue('S') === 'L' ? q.bumpL : q.bumpR; }
    case 'vx_eyeobj': ST.read.eye = (ST.read.eye || 0) + 1; return readSensors().frontObj;
    case 'vx_eyecol': { ST.read.eye = (ST.read.eye || 0) + 1; const q = readSensors(), c = b.getFieldValue('C'), r = b.getFieldValue('E') === 'down' ? q.color === c : q.frontColor === c; if (r && c === 'red' && b.getFieldValue('E') === 'down') ST.redSeen++; return r; }
    case 'robot_colorpick': return b.getFieldValue('C');
    case 'robot_distance': ST.read.dist = (ST.read.dist || 0) + 1; return readSensors().dist;
    case 'robot_touch': ST.read.touch = (ST.read.touch || 0) + 1; return readSensors().touch;
    case 'robot_color': ST.read.color = (ST.read.color || 0) + 1; return readSensors().color;
    case 'robot_light': ST.read.light = (ST.read.light || 0) + 1; return readSensors().light;
    case 'robot_gyro': ST.read.gyro = (ST.read.gyro || 0) + 1; return readSensors().gyro;
  }
  return 0;
};
function vexPose() { const o = org(), x = Math.round((X - o.x) * 10), y = Math.round((o.y - Y) * 10); return { x, y, h: (((Math.round(deg(TH)) + 90) % 360) + 360) % 360, rot: Math.round(deg(TH - TH0)), la: Math.round(((deg(Math.atan2(y, x)) % 360) + 360) % 360) }; }
const PENC = { black: '#111111', red: '#e0242a', green: '#1fa83c', blue: '#1e63d6', yellow: '#e6b800', brown: '#7b4a22' }, PENW = { xthin: 1.1, thin: 1.8, med: 2.6, wide: 4 };
const fmt = x => typeof x === 'number' ? String(Math.round(x * 100) / 100) : typeof x === 'boolean' ? (x ? 'صح' : 'خطأ') : String(x);
function entry(o) { o.t = Math.round(ST.t * 100) / 100; o.pen = Q.pen || ST.vp.down; o.pc = ST.vp.down ? ST.vp.cname : (Q.pen ? 'black' : null); ST.log.push(o); return o; }
async function exec(b, my) {
  if (my !== RUNID) throw STOP;
  const v = n => ev(b.getInputTargetBlock(n)), nn = n => num(v(n));
  switch (b.type) {
    case 'robot_drive': { const sp = clamp(nn('SPEED'), 0, 100), d = Math.max(0, nn('DIST')), s = b.getFieldValue('DIR') === 'B' ? -1 : 1, e = entry({ k: 'drive', dir: s > 0 ? 'F' : 'B', dist: d, speed: sp }); const m = motion({ type: 'dist', vl: s * sp * KV, vr: s * sp * KV, target: d }); const r = await m; e.real = Math.abs(r.dsum); e.dth = deg(r.dth); break; }
    case 'robot_steer': { const l = clamp(nn('L'), -100, 100), r = clamp(nn('R'), -100, 100), d = Math.max(0, nn('DIST')), e = entry({ k: 'steer', l, r, dist: d, speed: Math.max(Math.abs(l), Math.abs(r)) }); const q = await motion({ type: 'dist', vl: l * KV, vr: r * KV, target: d }); e.dth = deg(q.dth); e.real = Math.abs(q.dsum); break; }
    case 'robot_turn': { const sp = clamp(nn('SPEED'), 1, 100), a = Math.max(0, nn('DEG')), s = b.getFieldValue('DIR') === 'R' ? 1 : -1, e = entry({ k: 'turn', dir: s > 0 ? 'R' : 'L', angle: a, speed: sp }); const q = await motion({ type: 'turn', vl: s * sp * KV, vr: -s * sp * KV, target: rad(a) }); e.dth = deg(q.dth); break; }
    case 'robot_stop': entry({ k: 'stop' }); break;
    case 'robot_led': { const c = b.getFieldValue('C'); ST.led = c; const s = readSensors(); const e = entry({ k: 'led', c, dist: s.dist, hitPerson: !!(s.who && s.who !== 'border' && s.who.person), hitObj: !!(s.who && s.who !== 'border'), moving: false }); ST.leds.push(c); if (c === 'red') ST.red.push({ dist: s.dist, obj: e.hitObj, person: e.hitPerson, t: ST.t }); break; }
    case 'robot_tone': { const hz = clamp(nn('HZ'), 20, 8000), ms = clamp(nn('MS'), 0, 5000); entry({ k: 'tone', hz, ms }); ST.tones.push([hz, ms]); beep(hz, ms / 1000); await motion({ type: 'time', target: ms / 1000 }); break; }
    case 'robot_say': { const t = fmt(v('TXT')); ST.texts.push(t); ST.lcd.push(t); entry({ k: 'text', v: t }); break; }
    case 'robot_cls': ST.lcd = []; entry({ k: 'cls' }); break;
    case 'robot_wait': { const ms = clamp(nn('MS'), 0, 600000); entry({ k: 'wait', ms }); await motion({ type: 'time', target: ms / 1000 }); break; }
    case 'robot_waituntil': { await motion({ type: 'cond', fn: () => !!ev(b.getInputTargetBlock('COND')) }); break; }
    case 'robot_gyroreset': TH0 = TH; break;
    case 'variables_set': { const k = varName(b), L = LOCALS[LOCALS.length - 1], val = v('VALUE'); if (L && k in L) L[k] = val; else VARS[k] = val; ST.vars = Object.assign({}, VARS); break; }
    case 'math_change': { const k = varName(b), L = LOCALS[LOCALS.length - 1]; if (L && k in L) L[k] = num(L[k]) + nn('DELTA'); else VARS[k] = num(VARS[k]) + nn('DELTA'); ST.vars = Object.assign({}, VARS); break; }
    case 'controls_repeat_ext': { const n = Math.floor(nn('TIMES')); try { for (let i = 0; i < n; i++) { await chain(b.getInputTargetBlock('DO'), my); await sync(my); } } catch (e) { if (e !== BRK) throw e; } break; }
    case 'robot_forever': { try { for (;;) { await chain(b.getInputTargetBlock('DO'), my); await sync(my); } } catch (e) { if (e !== BRK) throw e; } break; }
    case 'robot_break': throw BRK;
    case 'vx_drive': { const s = b.getFieldValue('DIR') === 'B' ? -1 : 1, d = Math.max(0, nn('DIST')) / 10, sp = ST.drvSpeed; BG.on = false; const e = entry({ k: 'vdrive', dir: s > 0 ? 'F' : 'B', mm: Math.round(d * 10), speed: sp }); if (sp > 0) { const r = await motion({ type: 'dist', vl: s * sp * KV, vr: s * sp * KV, target: d }); e.real = Math.round(Math.abs(r.dsum) * 10); } break; }
    case 'vx_drivecont': { const s = b.getFieldValue('DIR') === 'B' ? -1 : 1, sp = ST.drvSpeed; BG = { on: true, vl: s * sp * KV, vr: s * sp * KV }; entry({ k: 'vcont', dir: s > 0 ? 'F' : 'B', speed: sp }); break; }
    case 'vx_turn': { const s = b.getFieldValue('DIR') === 'R' ? 1 : -1, a = Math.max(0, nn('DEG')), sp = ST.trnSpeed; BG.on = false; const e = entry({ k: 'vturn', dir: s > 0 ? 'R' : 'L', angle: a, speed: sp }); if (sp > 0 && a > 0) { const q = await motion({ type: 'turn', vl: s * sp * KV, vr: -s * sp * KV, target: rad(a) }); e.dth = deg(q.dth); } break; }
    case 'vx_turncont': { const s = b.getFieldValue('DIR') === 'R' ? 1 : -1, sp = ST.trnSpeed; BG = { on: true, vl: s * sp * KV, vr: -s * sp * KV }; entry({ k: 'vspin', dir: s > 0 ? 'R' : 'L', speed: sp }); break; }
    case 'vx_turnto': { const tg = nn('DEG'), cur = vexPose().h; let dl = ((tg - cur) % 360 + 540) % 360 - 180, sp = ST.trnSpeed; BG.on = false; const e = entry({ k: 'vturnto', to: tg, from: cur }); if (sp > 0 && Math.abs(dl) > .01) { const s = dl > 0 ? 1 : -1; const q = await motion({ type: 'turn', vl: s * sp * KV, vr: -s * sp * KV, target: rad(Math.abs(dl)) }); e.dth = deg(q.dth); } break; }
    case 'vx_stop': BG.on = false; entry({ k: 'vstop' }); break;
    case 'vx_setdrv': ST.drvSpeed = clamp(nn('V'), 0, 100); ST.speedLog.push(['drv', ST.drvSpeed]); break;
    case 'vx_settrn': ST.trnSpeed = clamp(nn('V'), 0, 100); ST.speedLog.push(['trn', ST.trnSpeed]); break;
    case 'vx_pen': ST.vp.down = b.getFieldValue('P') === 'down'; entry({ k: 'vpen', down: ST.vp.down }); break;
    case 'vx_pencolor': { const c = b.getFieldValue('C'); ST.vp.color = PENC[c]; ST.vp.cname = c; entry({ k: 'vpencolor', c }); break; }
    case 'vx_penwidth': { const w = b.getFieldValue('W'); ST.vp.width = PENW[w]; ST.vp.wname = w; entry({ k: 'vpenwidth', w }); break; }
    case 'vx_print': { const t = fmt(v('TXT')); ST.texts.push(t); ST.lcd.push(t); entry({ k: 'text', v: t }); break; }
    case 'vx_clear': ST.lcd = []; entry({ k: 'cls' }); break;
    case 'controls_whileUntil': { const until = b.getFieldValue('MODE') === 'UNTIL'; try { for (;;) { const c = !!ev(b.getInputTargetBlock('BOOL')); if (until ? c : !c) break; await chain(b.getInputTargetBlock('DO'), my); await sync(my); } } catch (e) { if (e !== BRK) throw e; } break; }
    case 'procedures_callnoreturn': {
      const nm = b.getFieldValue('NAME'), def = ws.getTopBlocks(false).find(x => x.type === 'procedures_defnoreturn' && x.getFieldValue('NAME') === nm); if (!def) break;
      const names = def.getVars ? def.getVars() : [], loc = {}; names.forEach((n, i) => { loc[n] = ev(b.getInputTargetBlock('ARG' + i)); });
      ST.procCalls[nm] = (ST.procCalls[nm] || 0) + 1; ST.calls.push({ name: nm, args: names.map(n => loc[n]), t: ST.t }); entry({ k: 'call', name: nm });
      if (LOCALS.length > 40) break; LOCALS.push(loc); try { await chain(def.getInputTargetBlock('STACK'), my); } finally { LOCALS.pop(); } break; }
    case 'controls_if': { const n = (b.getInput('ELSE') ? 1 : 0), cnt = (() => { let i = 0; while (b.getInput('IF' + i)) i++; return i; })(); let did = false; for (let i = 0; i < cnt; i++) { if (ev(b.getInputTargetBlock('IF' + i))) { await chain(b.getInputTargetBlock('DO' + i), my); did = true; break; } } if (!did && n) await chain(b.getInputTargetBlock('ELSE'), my); break; }
  }
}
const sync = async my => { if (my !== RUNID) throw STOP; await motion({ type: 'sync' }); if (my !== RUNID) throw STOP; };
async function chain(b, my) { while (b) { await exec(b, my); b = b.getNextBlock(); } }
function beep(hz, s) { try { const AC = beep.ac = beep.ac || new (window.AudioContext || window.webkitAudioContext)(), o = AC.createOscillator(), g = AC.createGain(); o.type = 'square'; o.frequency.value = hz; g.gain.value = .04; o.connect(g); g.connect(AC.destination); o.start(); g.gain.setValueAtTime(.04, AC.currentTime + Math.max(.03, s - .02)); g.gain.exponentialRampToValueAtTime(.0001, AC.currentTime + Math.max(.05, s)); o.stop(AC.currentTime + Math.max(.06, s)); } catch (e) {} }

async function runProgram() {
  if (!ws) return; if (ST.running) return;
  const starts = ws.getTopBlocks(true).filter(b => b.type === 'robot_start');
  if (!starts.length) { LAB.toast('ضع لبنة «عند بدء التشغيل» أولًا'); return; }
  resetSim(); const my = ++RUNID; ST.running = true; RUNS++; ST.runNo = RUNS; setBtns(); refreshSnap();
  try { await chain(starts[0].getNextBlock(), my); ST.completed = true; } catch (e) { if (e !== STOP && e !== BRK) console.error(e); }
  if (my === RUNID) { ST.running = false; ST.finished = true; M = null; BG.on = false; setBtns(); }
  LAB.check();
}
function stopRun(manual) { BG.on = false; if (!ST.running && !M) return; RUNID++; const m = M; M = null; if (m) { try { m.rej(STOP); } catch (e) {} } ST.running = false; setBtns(); LAB.check(); }
function setBtns() { if (!W0) return; const r = ST.running; $('#rbRun', W0.body).disabled = r; $('#rbStop', W0.body).disabled = !r; $$('.rb-tools button', W0.body).forEach(b => b.disabled = r); }

/* ═════════ تحليل الأثر والأشكال ═════════ */
function rdp(P, eps) {
  if (P.length < 3) return P.slice(); const a = P[0], z = P[P.length - 1], dx = z.x - a.x, dy = z.y - a.y, L = Math.hypot(dx, dy); let mx = 0, mi = -1;
  for (let i = 1; i < P.length - 1; i++) { const d = L < 1e-9 ? Math.hypot(P[i].x - a.x, P[i].y - a.y) : Math.abs(dy * P[i].x - dx * P[i].y + z.x * a.y - z.y * a.x) / L; if (d > mx) { mx = d; mi = i; } }
  if (mx > eps) { const l = rdp(P.slice(0, mi + 1), eps), r = rdp(P.slice(mi), eps); return l.slice(0, -1).concat(r); } return [a, z];
}
function shapeOf(run) {
  const len = run.reduce((s, p, i) => i ? s + Math.hypot(p.x - run[i - 1].x, p.y - run[i - 1].y) : 0, 0);
  const V = rdp(run, 1.1), closed = run.length > 3 && Math.hypot(run[0].x - run[run.length - 1].x, run[0].y - run[run.length - 1].y) <= 4 && len >= 30;
  if (closed) V[V.length - 1] = V[0];
  const sides = V.length - 1, lens = [], ang = [];
  for (let i = 0; i < sides; i++) lens.push(Math.hypot(V[i + 1].x - V[i].x, V[i + 1].y - V[i].y));
  const hd = i => Math.atan2(V[i + 1].y - V[i].y, V[i + 1].x - V[i].x);
  for (let i = 0; i < (closed ? sides : sides - 1); i++) { let d = deg(hd((i + 1) % sides) - hd(i)); d = ((d + 540) % 360) - 180; ang.push(Math.round(d)); }
  const mn = Math.min(...lens), mx = Math.max(...lens);
  const res = { closed, sides, len: Math.round(len), lens: lens.map(Math.round), angles: ang };
  res.square = closed && sides === 4 && mn >= 15 && mx / mn <= 1.12 && ang.every(a => Math.abs(Math.abs(a) - 90) <= 10);
  res.triangle = closed && sides === 3 && mn >= 12 && mx / mn <= 1.15;
  res.rect = closed && sides === 4 && mn >= 10 && ang.every(a => Math.abs(Math.abs(a) - 90) <= 10);
  res.eqSides = closed && sides >= 3 && mx / Math.max(mn, 1e-9) <= 1.12;
  return res;
}
function ensureProject() {
  const id = LAB.P ? LAB.P.id : 'x'; if (Q._pid === id) return; Q._pid = id;
  if (M) { const m = M; M = null; try { m.rej(STOP); } catch (e) {} } RUNID++;
  Object.assign(Q, { scene: (LAB.P && LAB.P.scene) || 'blank', userObs: [], userPaint: [], start: null, pen: false, tool: 'move', color: 'red' }); Q._pid = id;
  EVER = null; ST = ST0(); RUNS = 0; EDITS = 0; REFRESHES = 0; BG = { on: false, vl: 0, vr: 0 }; LOCALS = []; snap = { counts: {}, total: 0, starts: 0, chains: [], procs: [], calls: [], mainD: [] }; FACTOR = 2;
  const sv = LAB.st('rbmap', null); if (sv) { Q.scene = SCENES[sv.scene] ? sv.scene : Q.scene; Q.userObs = sv.userObs || []; Q.userPaint = sv.userPaint || []; Q.start = sv.start || null; Q.pen = !!sv.pen; }
  const p = startPose(); X = p.x; Y = p.y; TH = TH0 = rad(p.th);
}
function info() {
  ensureProject();
  const log = ST.log, moves = log.filter(e => e.k === 'drive' || e.k === 'steer' || e.k === 'turn');
  const shapes = ST.trail.filter(r => r.length > 2).map(shapeOf), best = shapes.slice().sort((a, b) => (b.closed - a.closed) || b.len - a.len)[0] || null;
  const turns = log.filter(e => e.k === 'turn' && e.dth !== undefined).map(e => Math.round(e.dth)), rights = turns.filter(a => Math.abs(a - 90) <= 3).length;
  const drawn = ST.trail.reduce((s, r) => s + r.reduce((q, p, i) => i ? q + Math.hypot(p.x - r[i - 1].x, p.y - r[i - 1].y) : q, 0), 0);
  // أجزاء الرسالة (g5): الحركات بين رسالتين
  const segs = []; let cur = null; log.forEach(e => { if (e.k === 'text') { cur = { text: e.v, moves: [] }; segs.push(cur); } else if (cur && (e.k === 'drive' || e.k === 'steer' || e.k === 'turn')) cur.moves.push(e); });
  const turnsIn = (s, a) => s.moves.filter(e => e.k === 'turn' && Math.abs(Math.abs(e.dth || 0) - a) <= 6).length;
  const arcIn = s => s.moves.filter(e => e.k === 'steer').reduce((q, e) => q + Math.abs(e.dth || 0), 0);
  const penMoves = moves.filter(e => e.pen);
  const s = readSensors();
  const o = org(), P2 = p => ({ x: Math.round((p.x - o.x) * 10), y: Math.round((o.y - p.y) * 10) });
  const runs = ST.trail.filter(r => r.length > 1).map(r => ({ c: r.cname || 'black', len: Math.round(r.reduce((q, pt, i) => i ? q + Math.hypot(pt.x - r[i - 1].x, pt.y - r[i - 1].y) : 0, 0) * 10), a: P2(r[0]), b: P2(r[r.length - 1]) }));
  const lenBy = {}; runs.forEach(r => lenBy[r.c] = (lenBy[r.c] || 0) + r.len);
  if (!EVER) EVER = LAB.st('rbever', { knocked: 0, redSeen: 0, calls: {} }); let chg = false;
  if (ST.knocked > EVER.knocked) { EVER.knocked = ST.knocked; chg = true; } if (ST.redSeen > EVER.redSeen) { EVER.redSeen = ST.redSeen; chg = true; }
  Object.entries(ST.procCalls).forEach(([k, n]) => { if (n > (EVER.calls[k] || 0)) { EVER.calls[k] = n; chg = true; } }); if (chg) LAB.st('rbever', EVER, 1);
  const vx = { ever: EVER, pose: vexPose(), runs, lenBy, procs: snap.procs || [], callNames: snap.calls || [], mainD: snap.mainD || [], procCalls: ST.procCalls, calls: ST.calls, knocked: ST.knocked, knockTotal: allBodies().filter(i => i.knock).length / 3, redSeen: ST.redSeen, refreshes: REFRESHES, speedLog: ST.speedLog, drvSpeed: ST.drvSpeed, trnSpeed: ST.trnSpeed, penDown: ST.vp.down, vlog: log.filter(e => /^v/.test(e.k) || e.k === 'call' || e.k === 'text'), proc: n => (snap.procs || []).find(q => String(q.name).trim().toLowerCase() === String(n).toLowerCase()) };
  return { vx, ready: !!ws, running: ST.running, finished: !!ST.finished, completed: !!ST.completed, runs: RUNS, runNo: ST.runNo || 0, time: Math.round(ST.t * 10) / 10,
    counts: snap.counts, total: snap.total, starts: snap.starts, chains: snap.chains || [], has: t => !!snap.counts[t], n: t => snap.counts[t] || 0,
    log, moves, texts: ST.texts, leds: ST.leds, tones: ST.tones, red: ST.red, read: ST.read, vars: ST.vars, led: ST.led, hits: ST.hits, goal: ST.goal, lineRatio: ST.lineN ? ST.lineOn / ST.lineN : 0,
    pen: Q.pen, penUsed: ST.trail.length > 0, drawn: Math.round(drawn), shapes, shape: best, turns, rights, segs, turnsIn, arcIn, maxPenSpeed: penMoves.length ? Math.max(...penMoves.map(e => e.speed)) : null,
    scene: Q.scene, obstacles: (SCENES[Q.scene].obs || []).length + Q.userObs.length, userObstacles: Q.userObs.length, areas: SCENES[Q.scene].areas + Q.userPaint.length, userPaint: Q.userPaint.length, persons: bodies().filter(o => o.person).length,
    pose: { x: Math.round(X * 10) / 10, y: Math.round(Y * 10) / 10, th: Math.round(deg(TH)) }, sensors: s, moving: !!M && (M.type === 'dist' || M.type === 'turn'), edits: EDITS,
    saved: LAB.fs.list().some(f => f.ext === 'robot') };
}
LAB.robot = { info, refreshCastles: () => refreshCastles(), ws: () => ws, ST: () => ST, Q: () => Q, run: () => runProgram(), stop: () => stopRun(true), reset: () => resetSim(), setSpeed: n => { FACTOR = n; if (W0) { const s = $('#rbSpeed', W0.body); if (s) s.value = String(n); } }, readSensors, SCENES, shapeOf, scene: k => setScene(k), refreshSnap };

/* ═════════ الساحة: الأدوات والتحرير ═════════ */
function refreshCastles() { if (Q.scene !== 'castledyn') return; stopRun(); SCENES.castledyn.obs = genCastles(true); REFRESHES++; EDITS++; resetSim(); }
function setScene(k) { if (!SCENES[k]) return; stopRun(); Q.scene = k; Q.userObs = []; Q.userPaint = []; Q.start = null; EDITS++; persistMap(); resetSim(); if (W0) $('#rbScene', W0.body).value = k; }
function canvasPt(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * FW, y: (e.clientY - r.top) / r.height * FH }; }
function bindCanvas() {
  let drag = null;
  cv.addEventListener('pointerdown', e => {
    if (ST.running) { LAB.toast('أوقف التشغيل أولًا لتعديل الساحة'); return; } e.preventDefault(); cv.setPointerCapture(e.pointerId); const p = canvasPt(e), t = Q.tool;
    if (t === 'move') { const it = Q.userObs.slice().reverse().find(o => inItem(p.x, p.y, o)); if (it) drag = { mode: 'item', it, dx: p.x - it.x, dy: p.y - it.y }; else if (Math.hypot(p.x - X, p.y - Y) < 16) drag = { mode: 'robot', dx: p.x - X, dy: p.y - Y }; return; }
    if (t === 'erase') { let i = -1; for (let j = Q.userObs.length - 1; j >= 0; j--) if (inItem(p.x, p.y, Q.userObs[j])) { i = j; break; } if (i >= 0) { Q.userObs.splice(i, 1); } else { let k = -1; for (let j = Q.userPaint.length - 1; j >= 0; j--) { const a = Q.userPaint[j]; if (p.x >= a.x && p.x <= a.x + a.w && p.y >= a.y && p.y <= a.y + a.h) { k = j; break; } } if (k >= 0) Q.userPaint.splice(k, 1); else { LAB.toast('لا يوجد شيء هنا يمكن حذفه'); return; } } mapChanged(); return; }
    drag = { mode: 'draw', x0: p.x, y0: p.y, x1: p.x, y1: p.y };
  });
  cv.addEventListener('pointermove', e => {
    if (!drag) return; const p = canvasPt(e);
    if (drag.mode === 'item') { drag.it.x = clamp(p.x - drag.dx, 0, FW - drag.it.w); drag.it.y = clamp(p.y - drag.dy, 0, FH - drag.it.h); render(); }
    else if (drag.mode === 'robot') { X = clamp(p.x - drag.dx, RR, FW - RR); Y = clamp(p.y - drag.dy, RR, FH - RR); render(); }
    else { drag.x1 = p.x; drag.y1 = p.y; const it = mkItem(drag); if (Q.tool === 'paint') { render.pv = { k: 'rect', x: it.x, y: it.y, w: it.w, h: it.h, c: colorHex() }; } else render.pv = it; render(); }
  });
  const up = e => {
    if (!drag) return; const d = drag; drag = null; render.pv = null;
    if (d.mode === 'item') { mapChanged(); } else if (d.mode === 'robot') { Q.start = { x: Math.round(X), y: Math.round(Y), th: Math.round(deg(TH)) }; mapChanged(); }
    else { const it = mkItem(d); if (Q.tool === 'paint') { Q.userPaint.push({ x: it.x, y: it.y, w: it.w, h: it.h, c: colorHex() }); } else Q.userObs.push(it); mapChanged(); }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
}
const colorHex = () => (PAINT.find(c => c[0] === Q.color) || PAINT[0])[1];
function mkItem(d) {
  const t = Q.tool; let x = Math.min(d.x0, d.x1), y = Math.min(d.y0, d.y1), w = Math.abs(d.x1 - d.x0), h = Math.abs(d.y1 - d.y0);
  const tiny = w < 6 && h < 6;
  if (t === 'person') { w = 12; h = 24; x = d.x1 - 6; y = d.y1 - 12; }
  else { if (tiny) { w = h = 24; x = d.x0 - 12; y = d.y0 - 12; } w = Math.max(w, 8); h = Math.max(h, 8); if (t === 'circle') w = h = Math.max(w, h); }
  x = clamp(x, 0, FW - w); y = clamp(y, 0, FH - h);
  return { k: t === 'person' ? 'rect' : t === 'paint' ? 'rect' : t, x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), c: t === 'person' ? '#2bb5c8' : colorHex(), person: t === 'person' ? 1 : 0 };
}
function mapChanged() { EDITS++; drawFloor(); persistMap(); render(); readouts(); LAB.check(); }

/* ═════════ الملفات ═════════ */
function saveFile() { LAB.prompt2('اسم المقطع البرمجي', LAB.st('rbname', 'مقطع الروبوت'), nm => { if (!nm) return; LAB.st('rbname', nm, 1); persistWs(); LAB.fs.save({ name: nm, ext: 'robot', app: 'robot', prog: BL().serialization.workspaces.save(ws), map: { scene: Q.scene, userObs: Q.userObs, userPaint: Q.userPaint, start: Q.start } }); LAB.toast('تم حفظ «' + nm + '» في الملفات'); }); }
function openFile(f) { if (!f || !f.prog) return; const B = BL(); stopRun(); B.Events.disable(); try { ws.clear(); B.serialization.workspaces.load(JSON.parse(JSON.stringify(f.prog)), ws); } finally { B.Events.enable(); } if (f.map) { Q.scene = f.map.scene || 'blank'; Q.userObs = JSON.parse(JSON.stringify(f.map.userObs || [])); Q.userPaint = JSON.parse(JSON.stringify(f.map.userPaint || [])); Q.start = f.map.start || null; if (W0) $('#rbScene', W0.body).value = Q.scene; } LAB.st('rbname', f.name, 1); refreshSnap(); persistWs(); resetSim(); }
function openDlg() { const L = LAB.fs.list().filter(f => f.ext === 'robot'); LAB.modal(`<h2>فتح مقطع برمجي</h2>${L.length ? L.map((f, i) => `<button class="rb-fo" data-i="${i}" style="display:block;width:100%;margin:4px 0;padding:8px;font:700 14px Tajawal;text-align:right">🤖 ${f.name}</button>`).join('') : '<p>لا توجد مقاطع محفوظة بعد.</p>'}<button onclick="LAB.modal()" style="margin-top:8px">إغلاق</button>`); $$('.rb-fo').forEach(b => b.onclick = () => { LAB.modal(); openFile(L[+b.dataset.i]); }); }

/* ═════════ فتح التطبيق ═════════ */
function openRobot(W, arg) {
  W0 = W; W.el.classList.add('rbwin');
  ensureProject();
  W.body.innerHTML = `
  <div class="rb-bar"><b class="rb-logo">🤖 روبوت</b><button id="rbRun" class="rb-go">▶ تشغيل</button><button id="rbStop" class="rb-stp">■ إيقاف</button><button id="rbReset">↺ إعادة</button><span class="rb-sp"></span><label>السرعة <select id="rbSpeed"><option value="1">١×</option><option value="2">٢×</option><option value="5">٥×</option><option value="20">٢٠×</option></select></label><button id="rbNew">ملف جديد</button><button id="rbOpen">فتح</button><button id="rbSave">💾 حفظ</button></div>
  <div class="rb-main">
    <div class="rb-code"><div class="rb-ws" id="rbWs"></div></div>
    <div class="rb-sim">
      <div class="rb-row"><label>الساحة <select id="rbScene">${Object.entries(SCENES).filter(([k, v]) => !v.vx).map(([k, v]) => `<option value="${k}">${v.ar}</option>`).join('')}</select></label><button id="rbPen" class="rb-toggle" title="تشغيل/إيقاف رسم مسار الروبوت">✏️ رسم المسار</button><button id="rbRotL" title="تدوير الروبوت لليسار">⟲</button><button id="rbRotR" title="تدوير الروبوت لليمين">⟳</button><button id="rbRefresh" title="تحديث الملعب: تتغير مواضع القلاع" style="display:none">🔄 تحديث (Refresh)</button></div>
      <canvas id="rbCv" width="${FW * PX}" height="${FH * PX}"></canvas>
      <div class="rb-tools"><button data-t="move" class="on" title="تحريك العناصر أو الروبوت">✋ تحريك</button><button data-t="rect" title="إضافة عائق مربع">▭ مربع</button><button data-t="circle" title="إضافة عائق دائري">◯ دائرة</button><button data-t="tri" title="إضافة عائق مثلث">△ مثلث</button><button data-t="person" title="إضافة شخص">👤 شخص</button><button data-t="paint" title="تلوين منطقة">▨ تلوين</button><button data-t="erase" title="حذف عائق أو منطقة ملونة">🗑 حذف</button></div>
      <div class="rb-pal" id="rbPal">${PAINT.map(([k, h]) => `<button data-c="${k}" style="background:${h}" title="${(COLS[k] || ['رمادي'])[0]}" class="${k === 'red' ? 'on' : ''}"></button>`).join('')}</div>
      <div class="rb-info"><div class="rb-lcd" id="rbLcd"></div>${isVX() ? `<div class="rb-sens rb-vxs"><div><span>الاتجاه</span><b id="rbV1">٠°</b></div><div><span>الدوران</span><b id="rbV2">٠°</b></div><div><span>العين الأمامية</span><b id="rbV3">—</b></div><div><span>العين السفلية</span><b id="rbV4">—</b></div><div><span>الموضع (X، Y)</span><b id="rbV5">٠</b></div><div><span>زاوية الموضع</span><b id="rbV6">٠°</b></div><div><span>الاصطدام</span><b id="rbV7">حر</b></div><div><span>المسافة</span><b id="rbV8">—</b></div><div><span>ضوء الحالة</span><i id="rbLed"></i></div></div>` : ''}${isVX() ? '' : `<div class="rb-sens"><div>📏 <span>المسافة</span><b id="rbSd">٠</b></div><div>👆 <span>اللمس</span><b id="rbSt">—</b></div><div>🎨 <span>اللون</span><b id="rbSc">—</b></div><div>💡 <span>الضوء</span><b id="rbSl">—</b></div><div>🧭 <span>الجيروسكوب</span><b id="rbSg">٠</b></div><div>🚦 <span>ضوء الحالة</span><i id="rbLed"></i></div></div>`}</div>
    </div></div>`;
  if (isVX()) { const vs = Object.keys(SCENES).filter(k => SCENES[k].vx), one = LAB.P.scene && vs.length && !/^castle/.test(LAB.P.scene); $$('.rb-tools,.rb-pal,#rbPen,#rbRotL,#rbRotR', W.body).forEach(e => e.style.display = 'none'); if (one) $('#rbScene', W.body).parentNode.style.display = 'none'; else { const sc = $('#rbScene', W.body); sc.innerHTML = vs.filter(k => /^castle/.test(k)).map(k => `<option value="${k}">${SCENES[k].ar}</option>`).join(''); } const rf = $('#rbRefresh', W.body); rf.style.display = one ? 'none' : ''; rf.onclick = () => refreshCastles(); }
  cv = $('#rbCv', W.body); cx = cv.getContext('2d'); drawFloor(); bindCanvas();
  $('#rbScene', W.body).value = Q.scene; $('#rbSpeed', W.body).value = String(FACTOR);
  $('#rbRun', W.body).onclick = () => runProgram(); $('#rbStop', W.body).onclick = () => stopRun(true); $('#rbReset', W.body).onclick = () => { stopRun(); resetSim(); };
  $('#rbSpeed', W.body).onchange = e => FACTOR = +e.target.value; $('#rbScene', W.body).onchange = e => setScene(e.target.value);
  const pen = $('#rbPen', W.body); pen.classList.toggle('on', Q.pen); pen.onclick = () => { Q.pen = !Q.pen; pen.classList.toggle('on', Q.pen); persistMap(); LAB.check(); };
  const rot = d => { if (ST.running) return; const p = startPose(); Q.start = { x: p.x, y: p.y, th: (p.th + d + 360) % 360 }; persistMap(); resetSim(); };
  $('#rbRotL', W.body).onclick = () => rot(-90); $('#rbRotR', W.body).onclick = () => rot(90);
  $$('.rb-tools [data-t]', W.body).forEach(b => b.onclick = () => { Q.tool = b.dataset.t; $$('.rb-tools [data-t]', W.body).forEach(x => x.classList.toggle('on', x === b)); }); $$('.rb-tools [data-t]', W.body).forEach(x => x.classList.toggle('on', x.dataset.t === Q.tool));
  $$('#rbPal [data-c]', W.body).forEach(b => b.onclick = () => { Q.color = b.dataset.c; $$('#rbPal [data-c]', W.body).forEach(x => x.classList.toggle('on', x === b)); });
  $('#rbSave', W.body).onclick = saveFile; $('#rbOpen', W.body).onclick = openDlg;
  $('#rbNew', W.body).onclick = () => { if (!confirm('سيُمسح المقطع الحالي. هل تريد البدء بملف جديد؟')) return; stopRun(); const B = BL(); B.Events.disable(); try { ws.clear(); B.serialization.workspaces.load(defaultProgram(), ws); } finally { B.Events.enable(); } refreshSnap(); persistWs(); resetSim(); };
  W.onArg = f => openFile(f);
  const boot = () => {
    const B = BL(); defineBlocks(); if (!B.Themes.robotlab) B.Themes.robotlab = makeTheme();
    B.dialog.setPrompt((m, d, cb) => LAB.prompt2(m, d, v => cb(v || null))); B.dialog.setConfirm((m, cb) => cb(true));
    ws = B.inject($('#rbWs', W.body), { toolbox: B.utils.xml.textToDom(toolbox()), renderer: 'zelos', rtl: true, media: 'lib/blockly/media/', theme: B.Themes.robotlab, sounds: false, trashcan: true, zoom: { startScale: .68, controls: false, wheel: false, minScale: .4 }, move: { scrollbars: true, drag: true, wheel: true }, grid: { spacing: 0 } });
    ws.addChangeListener(e => { if (e.isUiEvent) return; refreshSnap(); persistWs(); LAB.check(); });
    const saved = LAB.st('rbws', null); B.Events.disable(); try { B.serialization.workspaces.load(saved || defaultProgram(), ws); } catch (e) { ws.clear(); B.serialization.workspaces.load(defaultProgram(), ws); } finally { B.Events.enable(); }
    refreshSnap(); new ResizeObserver(() => { if (ws) BL().svgResize(ws); }).observe($('#rbWs', W.body)); setTimeout(() => ws && BL().svgResize(ws), 60); LAB.check();
  };
  LAB.loadScript('lib/blockly/blockly_compressed.js').then(() => LAB.loadScript('lib/blockly/blocks_compressed.js')).then(() => LAB.loadScript('lib/blockly/ar.js')).then(boot).catch(e => { console.error(e); $('#rbWs', W.body).textContent = 'تعذّر تحميل اللبنات'; });
  W.onClose = () => { stopRun(); alive = false; clearTimeout(tickT); ws && ws.dispose(); ws = null; W0 = null; cv = cx = null; };
  alive = true; lastT = performance.now(); clearTimeout(tickT); tickT = setTimeout(tick, 25);
  if (!ST.running && !ST.log.length && !ST.trail.length) resetSim(); else { drawFloor(); redrawTrail(); render(); readouts(); }
  setBtns();
  if (arg && arg.prog) setTimeout(() => openFile(arg), 300);
}

LAB.registerApp('robot', { n: 'الروبوت', ar: 'محاكي الروبوت — برمجة بالكتل', ic: '🤖', c: '#2e7d9a', w: 880, h: 690, open: openRobot, css: `
.rbwin{background:#eef3f8}
.rb-bar{height:38px;flex:none;background:#2e7d9a;color:#fff;display:flex;align-items:center;gap:6px;padding:0 8px;direction:rtl}
.rb-logo{font-size:15px;background:#f5a623;padding:2px 10px;border-radius:14px;margin-left:6px}
.rb-bar button{height:28px;border:0;border-radius:5px;background:#ffffff26;color:#fff;font:700 13px Tajawal,sans-serif;padding:0 10px}.rb-bar button:hover:not(:disabled){background:#ffffff44}.rb-bar button:disabled{opacity:.45}
.rb-bar .rb-go{background:#2fb344}.rb-bar .rb-go:hover:not(:disabled){background:#27a03b}.rb-bar .rb-stp{background:#d63a3a}.rb-bar .rb-stp:hover:not(:disabled){background:#c02f2f}
.rb-bar label{font-size:12px}.rb-bar select{height:26px;border-radius:4px;border:0;font:13px Tajawal,sans-serif;width:56px}.rb-sp{flex:1}
.rb-main{flex:1;min-height:0;display:flex;direction:rtl}
.rb-code{flex:1;min-width:0;position:relative;background:#fff}.rb-ws{position:absolute;inset:0}
.rb-sim{width:392px;flex:none;display:flex;flex-direction:column;gap:5px;padding:6px 7px;background:#e3ebf3;border-right:1px solid #c5d3e2;overflow:hidden}
.rb-row{display:flex;gap:5px;align-items:center;font-size:12px;font-weight:700;color:#2b4357}.rb-row select{height:26px;border-radius:4px;border:1px solid #9db3c8;font:12px Tajawal,sans-serif;max-width:118px}.rb-row label{white-space:nowrap;display:flex;align-items:center;gap:4px}
.rb-row button,.rb-tools button{height:26px;border:1px solid #9db3c8;border-radius:5px;background:#fff;font:700 11.5px Tajawal,sans-serif;padding:0 5px;color:#2b4357;white-space:nowrap}
.rb-toggle.on{background:#2e7d9a;color:#fff;border-color:#2e7d9a}
#rbCv{width:100%;aspect-ratio:600/420;border:2px solid #5d7185;border-radius:4px;background:#fff;touch-action:none;display:block}
.rb-tools{display:flex;gap:3px;flex-wrap:nowrap}.rb-tools button{flex:1;min-width:0;padding:0 2px!important;font-size:10.5px!important}.rb-tools button.on{background:#f5a623;border-color:#d58a0f;color:#fff}.rb-tools button:disabled{opacity:.5}
.rb-pal{display:flex;gap:5px;align-items:center}.rb-pal button{width:24px;height:24px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #0005;padding:0}.rb-pal button.on{box-shadow:0 0 0 3px #f5a623}
.rb-info{display:flex;gap:6px;flex:1;min-height:0}
.rb-lcd{flex:1;background:#b7c9a0;border:3px solid #55604a;border-radius:6px;font:700 13px/1.4 Tajawal,monospace;color:#20301a;padding:5px 7px;white-space:pre-wrap;overflow:hidden;direction:rtl;min-height:70px}
.rb-sens{width:140px;display:grid;grid-template-columns:1fr;gap:2px;font-size:11.5px;color:#2b4357}.rb-sens div{display:flex;align-items:center;gap:4px;background:#fff;border-radius:4px;padding:1px 6px}.rb-sens span{flex:1}.rb-sens b{font-weight:800;color:#1a5a73}.rb-vxs{width:178px!important;gap:1px!important;font-size:11px!important}.rb-vxs div{padding:0 6px!important}.rb-sens i{width:14px;height:14px;border-radius:50%;background:#555;display:inline-block;border:2px solid #fff;box-shadow:0 0 0 1px #0005}
` });
})();
