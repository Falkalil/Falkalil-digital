/* تطبيق: جداول البيانات (يشبه مايكروسوفت إكسل) — صيغ حقيقية، تنسيق، مخططات، أوراق متعددة
   واجهة التصحيح: LAB.sheet  — تصميم: أ. فهد الشيخي */
(function () {
const { $, $$, el, AR } = LAB;
const toast = LAB.toast;

/* ════════ أدوات العناوين ════════ */
const colName = c => { let s = ''; c++; while (c > 0) { const m = (c - 1) % 26; s = String.fromCharCode(65 + m) + s; c = Math.floor((c - 1) / 26); } return s; };
const colIdx = s => { let n = 0; for (const ch of s.toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
const addr = (r, c) => colName(c) + (r + 1);
const parseAddr = a => { const m = /^\$?([A-Za-z]{1,3})\$?(\d+)$/.exec((a || '').trim()); return m ? { r: +m[2] - 1, c: colIdx(m[1]) } : null; };
const parseRange = t => { t = (t || '').trim(); const p = t.split(':'); const a = parseAddr(p[0]), b = parseAddr(p[1] || p[0]); if (!a || !b || p.length > 2) return null; return { r1: Math.min(a.r, b.r), c1: Math.min(a.c, b.c), r2: Math.max(a.r, b.r), c2: Math.max(a.c, b.c) }; };
const rangeA1 = g => g.r1 === g.r2 && g.c1 === g.c2 ? addr(g.r1, g.c1) : addr(g.r1, g.c1) + ':' + addr(g.r2, g.c2);
const D = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.');
function parseNum(raw) {
  let s = D(raw).trim(); if (!s) return null;
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return +s;
  return null;
}

/* ════════ محرك الصيغ ════════ */
class FE { constructor(c) { this.c = c; } }
class FV { constructor(c) { this.err = c; } }
const TK = /\s*(?:(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+)|("(?:[^"]|"")*")|(\$?[A-Za-z]{1,3}\$?\d+(?::\$?[A-Za-z]{1,3}\$?\d+)?)(?![A-Za-z0-9_(])|([A-Za-z_\u0600-\u06FF][A-Za-z0-9_.\u0600-\u06FF]*)|(<>|<=|>=|[-+*\/^&=<>%(),;])|(#[A-Z0\/!?]+))/y;
function tokenize(src) {
  const out = []; TK.lastIndex = 0; let p = 0; src = D(src).replace(/،/g, ',').replace(/؛/g, ';');
  while (p < src.length) {
    if (/^\s*$/.test(src.slice(p))) break;
    TK.lastIndex = p; const m = TK.exec(src); if (!m) throw new FE('#NAME?'); p = TK.lastIndex;
    if (m[1] !== undefined) out.push(['n', +m[1]]); else if (m[2]) out.push(['s', m[2].slice(1, -1).replace(/""/g, '"')]);
    else if (m[3]) out.push(['r', m[3]]); else if (m[4]) out.push(['id', m[4].toUpperCase()]); else if (m[5]) out.push(['o', m[5]]); else out.push(['e', m[6]]);
  }
  return out;
}
const AST = new Map();
function parseF(src) {
  if (AST.has(src)) { const a = AST.get(src); if (a instanceof FE) throw a; return a; }
  try {
    const t = tokenize(src); let i = 0; const pk = () => t[i], nx = () => t[i++], isO = (...o) => t[i] && t[i][0] === 'o' && o.includes(t[i][1]);
    const cmp = () => { let a = cat(); while (isO('=', '<>', '<', '>', '<=', '>=')) { const o = nx()[1]; a = ['b', o, a, cat()]; } return a; };
    const cat = () => { let a = add(); while (isO('&')) { nx(); a = ['b', '&', a, add()]; } return a; };
    const add = () => { let a = mul(); while (isO('+', '-')) { const o = nx()[1]; a = ['b', o, a, mul()]; } return a; };
    const mul = () => { let a = pow(); while (isO('*', '/')) { const o = nx()[1]; a = ['b', o, a, pow()]; } return a; };
    const pow = () => { let a = un(); while (isO('^')) { nx(); a = ['b', '^', a, un()]; } return a; };
    const un = () => { if (isO('-', '+')) { const o = nx()[1]; const x = un(); return o === '-' ? ['u', x] : x; } return post(); };
    const post = () => { let a = prim(); while (isO('%')) { nx(); a = ['b', '/', a, ['n', 100]]; } return a; };
    const prim = () => {
      const k = nx(); if (!k) throw new FE('#NAME?');
      if (k[0] === 'n') return ['n', k[1]]; if (k[0] === 's') return ['s', k[1]]; if (k[0] === 'e') return ['e', k[1]];
      if (k[0] === 'r') { const g = parseRange(k[1].replace(/\$/g, '')); if (!g) throw new FE('#REF!'); return ['r', g, k[1].includes(':')]; }
      if (k[0] === 'o' && k[1] === '(') { const e = cmp(); if (!isO(')')) throw new FE('#NAME?'); nx(); return e; }
      if (k[0] === 'id') {
        if (isO('(')) { nx(); const args = []; if (isO(')')) { nx(); return ['f', k[1], args]; } for (;;) { args.push(cmp()); if (isO(',', ';')) { nx(); continue; } if (isO(')')) { nx(); break; } throw new FE('#NAME?'); } return ['f', k[1], args]; }
        if (k[1] === 'TRUE') return ['bo', true]; if (k[1] === 'FALSE') return ['bo', false];
      }
      throw new FE('#NAME?');
    };
    const a = cmp(); if (i < t.length) throw new FE('#NAME?');
    AST.set(src, a); return a;
  } catch (e) { const f = e instanceof FE ? e : new FE('#NAME?'); AST.set(src, f); throw f; }
}
const isErr = v => v instanceof FV;
const num = v => { if (isErr(v)) throw new FE(v.err); if (v === null || v === '') return 0; if (typeof v === 'number') return v; if (typeof v === 'boolean') return v ? 1 : 0; const n = parseNum(v); if (n === null) throw new FE('#VALUE!'); return n; };
const txt = v => { if (isErr(v)) throw new FE(v.err); if (v === null) return ''; if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE'; return String(v); };
const truthy = v => { if (isErr(v)) throw new FE(v.err); if (typeof v === 'string') { if (v.toUpperCase() === 'TRUE') return true; if (v.toUpperCase() === 'FALSE') return false; throw new FE('#VALUE!'); } return !!num(v); };
function cmpv(a, b) { if (a === null) a = typeof b === 'string' ? '' : 0; if (b === null) b = typeof a === 'string' ? '' : 0; const ta = typeof a, tb = typeof b; if (ta === tb) return ta === 'string' ? a.toLowerCase().localeCompare(b.toLowerCase()) : (a < b ? -1 : a > b ? 1 : 0); const rank = x => typeof x === 'number' ? 0 : typeof x === 'string' ? 1 : 2; return rank(a) - rank(b); }
function evalAst(a, si, ctx) {
  const E = x => evalAst(x, si, ctx);
  switch (a[0]) {
    case 'n': return a[1]; case 's': return a[1]; case 'bo': return a[1]; case 'e': throw new FE(a[1]);
    case 'r': { if (!a[2]) { const v = ctx.val(si, a[1].r1, a[1].c1); if (isErr(v)) throw new FE(v.err); return v; } return { rng: a[1], si }; }
    case 'u': return -num(scalar(E(a[1])));
    case 'b': { const o = a[1]; const x = scalar(E(a[2])), y = scalar(E(a[3]));
      if (o === '&') return txt(x) + txt(y);
      if (o === '+') return num(x) + num(y); if (o === '-') return num(x) - num(y); if (o === '*') return num(x) * num(y);
      if (o === '/') { const d = num(y); if (d === 0) throw new FE('#DIV/0!'); return num(x) / d; }
      if (o === '^') return Math.pow(num(x), num(y));
      if (isErr(x)) throw new FE(x.err); if (isErr(y)) throw new FE(y.err);
      const c = cmpv(x, y); return o === '=' ? c === 0 : o === '<>' ? c !== 0 : o === '<' ? c < 0 : o === '>' ? c > 0 : o === '<=' ? c <= 0 : c >= 0; }
    case 'f': return callF(a[1], a[2], si, ctx);
  }
  throw new FE('#NAME?');
}
function scalar(v) { if (v && v.rng) { const g = v.rng; if (g.r1 === g.r2 && g.c1 === g.c2) return rangeVals(v)[0]; throw new FE('#VALUE!'); } return v; }
function rangeVals(v, ctx) { const g = v.rng, out = []; const C = ctx || CTX; for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) { const x = C.val(v.si, r, c); if (isErr(x)) throw new FE(x.err); out.push(x); } return out; }
let CTX = null;
function nums(args, si, ctx) { const out = []; args.forEach(a => { const v = evalAst(a, si, ctx); if (v && v.rng) rangeVals(v, ctx).forEach(x => { if (typeof x === 'number') out.push(x); }); else out.push(num(v)); }); return out; }
function crit(c) { if (typeof c === 'number') return x => typeof x === 'number' && x === c; const s = txt(c); const m = /^(<>|<=|>=|=|<|>)?(.*)$/.exec(s); const op = m[1] || '=', rhs = m[2], n = parseNum(rhs); return x => { if (x === null) return false; let c0; if (n !== null && typeof x === 'number') c0 = x < n ? -1 : x > n ? 1 : 0; else c0 = String(x).toLowerCase().localeCompare(rhs.toLowerCase()); if (n !== null && typeof x !== 'number' && op !== '<>') return false; return op === '=' ? c0 === 0 : op === '<>' ? c0 !== 0 : op === '<' ? c0 < 0 : op === '>' ? c0 > 0 : op === '<=' ? c0 <= 0 : c0 >= 0; }; }
function callF(n, args, si, ctx) {
  const E = x => evalAst(x, si, ctx), need = (a, b) => { if (args.length < a || args.length > b) throw new FE('#NAME?'); };
  switch (n) {
    case 'SUM': return nums(args, si, ctx).reduce((s, x) => s + x, 0);
    case 'AVERAGE': { const v = nums(args, si, ctx); if (!v.length) throw new FE('#DIV/0!'); return v.reduce((s, x) => s + x, 0) / v.length; }
    case 'MAX': { const v = nums(args, si, ctx); return v.length ? Math.max(...v) : 0; }
    case 'MIN': { const v = nums(args, si, ctx); return v.length ? Math.min(...v) : 0; }
    case 'COUNT': return nums(args, si, ctx).length;
    case 'COUNTA': { let k = 0; args.forEach(a => { const v = E(a); if (v && v.rng) rangeVals(v, ctx).forEach(x => { if (x !== null && x !== '') k++; }); else k++; }); return k; }
    case 'PRODUCT': return nums(args, si, ctx).reduce((s, x) => s * x, 1);
    case 'MEDIAN': { const v = nums(args, si, ctx).sort((a, b) => a - b); if (!v.length) throw new FE('#NUM!'); const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; }
    case 'ROUND': { need(1, 2); const x = num(scalar(E(args[0]))), d = args[1] ? num(scalar(E(args[1]))) : 0, f = Math.pow(10, d); return Math.sign(x) * Math.round(Math.abs(x) * f + 1e-9) / f; }
    case 'ABS': need(1, 1); return Math.abs(num(scalar(E(args[0]))));
    case 'INT': need(1, 1); return Math.floor(num(scalar(E(args[0]))));
    case 'SQRT': { need(1, 1); const x = num(scalar(E(args[0]))); if (x < 0) throw new FE('#NUM!'); return Math.sqrt(x); }
    case 'POWER': need(2, 2); return Math.pow(num(scalar(E(args[0]))), num(scalar(E(args[1]))));
    case 'MOD': { need(2, 2); const d = num(scalar(E(args[1]))); if (!d) throw new FE('#DIV/0!'); const x = num(scalar(E(args[0]))); return x - d * Math.floor(x / d); }
    case 'IF': { need(2, 3); const c = truthy(scalar(E(args[0]))); if (c) return scalar(E(args[1])); return args[2] ? scalar(E(args[2])) : false; }
    case 'IFERROR': { need(2, 2); try { const v = scalar(E(args[0])); return v; } catch (e) { if (e instanceof FE) return scalar(E(args[1])); throw e; } }
    case 'AND': { let r = true; args.forEach(a => { if (!truthy(scalar(E(a)))) r = false; }); return r; }
    case 'OR': { let r = false; args.forEach(a => { if (truthy(scalar(E(a)))) r = true; }); return r; }
    case 'NOT': need(1, 1); return !truthy(scalar(E(args[0])));
    case 'CONCAT': case 'CONCATENATE': return args.map(a => { const v = E(a); return v && v.rng ? rangeVals(v, ctx).map(txt).join('') : txt(v); }).join('');
    case 'LEN': need(1, 1); return txt(scalar(E(args[0]))).length;
    case 'COUNTIF': { need(2, 2); const g = E(args[0]); if (!g.rng) throw new FE('#VALUE!'); const f = crit(scalar(E(args[1]))); return rangeVals(g, ctx).filter(f).length; }
    case 'SUMIF': { need(2, 3); const g = E(args[0]); if (!g.rng) throw new FE('#VALUE!'); const f = crit(scalar(E(args[1]))), vals = rangeVals(g, ctx); const sg = args[2] ? E(args[2]) : g; const sv = rangeVals(sg, ctx); let s = 0; vals.forEach((x, i) => { if (f(x) && typeof sv[i] === 'number') s += sv[i]; }); return s; }
  }
  throw new FE('#NAME?');
}
const FN_NAMES = ['SUM', 'AVERAGE', 'MAX', 'MIN', 'COUNT', 'COUNTA', 'PRODUCT', 'MEDIAN', 'ROUND', 'ABS', 'INT', 'SQRT', 'POWER', 'MOD', 'IF', 'IFERROR', 'AND', 'OR', 'NOT', 'CONCAT', 'CONCATENATE', 'LEN', 'COUNTIF', 'SUMIF'];

/* ════════ تعديل المراجع (نسخ/تعبئة/إدراج/حذف) ════════ */
const REFRE = /(^|[^A-Za-z0-9_.$#])(\$?)([A-Za-z]{1,3})(\$?)(\d+)(?::(\$?)([A-Za-z]{1,3})(\$?)(\d+))?(?![A-Za-z0-9_(])/g;
function mapNonStr(f, fn) { return f.split(/("(?:[^"]|"")*")/).map((p, i) => i % 2 ? p : fn(p)).join(''); }
function shiftRefs(f, dr, dc) {
  return mapNonStr(f, p => p.replace(REFRE, (m, pre, ca, cl, ra, rn, cb, cl2, rb, rn2) => {
    const one = (a, l, b, n) => { let c = colIdx(l), r = +n - 1; if (!a) c += dc; if (!b) r += dr; if (c < 0 || r < 0) return null; return (a || '') + colName(c) + (b || '') + (r + 1); };
    const x = one(ca, cl, ra, rn); if (!x) return pre + '#REF!';
    if (cl2 === undefined) return pre + x;
    const y = one(cb, cl2, rb, rn2); if (!y) return pre + '#REF!'; return pre + x + ':' + y;
  }));
}
function adjustIns(f, kind, at, n) { // n=+1 إدراج، -1 حذف
  return mapNonStr(f, p => p.replace(REFRE, (m, pre, ca, cl, ra, rn, cb, cl2, rb, rn2) => {
    const pt = (l, n0, isEnd, range) => { let c = colIdx(l), r = +n0 - 1; const v = kind === 'r' ? r : c;
      let nv = v; if (n > 0) { if (v >= at) nv = v + n; } else { if (v === at) { if (!range) return null; nv = isEnd ? v - 1 : v; if (isEnd && nv < 0) return null; } else if (v > at) nv = v - 1; }
      if (kind === 'r') r = nv; else c = nv; return { c, r }; };
    const rg = cl2 !== undefined, a = pt(cl, rn, false, rg); if (!a) return pre + '#REF!';
    let s = (ca || '') + colName(a.c) + (ra || '') + (a.r + 1);
    if (rg) { const b = pt(cl2, rn2, true, true); if (!b) return pre + '#REF!'; s += ':' + (cb || '') + colName(b.c) + (rb || '') + (b.r + 1); }
    return pre + s;
  }));
}
const normF = f => mapNonStr(f, p => p.toUpperCase());

/* ════════ حالة المصنف ════════ */
let S = null, W0 = null;
const newSheet = name => ({ name, cells: {}, colW: {}, merges: [], charts: [], hidden: {}, nr: 30, nc: 12 });
function ensure() {
  if (S && S.tok === LAB.seen) return S;
  const d = LAB.P ? LAB.st('sheet_draft', null) : null;
  S = { tok: LAB.seen, sheets: d && d.sheets ? d.sheets : [newSheet('ورقة1')], cur: d && d.cur || 0, doc: d && d.doc || null, dirty: !!(d && d.dirty), cache: {}, stack: new Set(), undo: [], redo: [], chartId: 1 };
  S.sheets.forEach(sh => { sh.nr = sh.nr || 30; sh.nc = sh.nc || 12; sh.hidden = sh.hidden || {}; sh.charts = sh.charts || []; sh.merges = sh.merges || []; sh.colW = sh.colW || {}; });
  return S;
}
const SH = () => ensure().sheets[S.cur];
function persist() { if (!LAB.P) return; clearTimeout(persist.t); persist.t = setTimeout(() => LAB.st('sheet_draft', { sheets: S.sheets, cur: S.cur, doc: S.doc, dirty: S.dirty }, 1), 120); }
CTX = { val: (si, r, c) => val(si, r, c) };
function val(si, r, c) {
  const k = si + ':' + r + ':' + c, C = S.cache; if (k in C) return C[k];
  const sh = S.sheets[si]; if (!sh) return null; const cell = sh.cells[addr(r, c)]; let v;
  if (!cell || cell.v === '' || cell.v == null) v = null;
  else { const raw = String(cell.v);
    if (raw[0] === '=' && raw.length > 1) { if (S.stack.has(k)) return new FV('#REF!'); S.stack.add(k); try { v = evalAst(parseF(raw.slice(1)), si, CTX); if (v && v.rng) v = scalar(v); if (typeof v === 'number' && !isFinite(v)) v = new FV('#NUM!'); } catch (e) { v = e instanceof FE ? new FV(e.c) : new FV('#VALUE!'); } S.stack.delete(k); }
    else { const n = parseNum(raw); v = n !== null ? n : raw; } }
  C[k] = v; return v;
}
const rawOf = (sh, r, c) => { const x = sh.cells[addr(r, c)]; return x && x.v != null ? String(x.v) : ''; };
function fmtNum(n, cell) {
  const nf = cell && cell.nf || 'gen', d = cell && cell.dec;
  if (nf === 'num') return n.toLocaleString('en-US', { minimumFractionDigits: d != null ? d : 2, maximumFractionDigits: d != null ? d : 2 });
  if (nf === 'cur') return n.toLocaleString('en-US', { minimumFractionDigits: d != null ? d : 2, maximumFractionDigits: d != null ? d : 2 }) + ' ر.س';
  if (nf === 'pct') return (n * 100).toFixed(d != null ? d : 0) + '%';
  if (d != null) return n.toFixed(d);
  if (Number.isInteger(n)) return String(n); return String(+n.toPrecision(10));
}
function disp(v, cell) { if (v === null) return ''; if (isErr(v)) return v.err; if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE'; if (typeof v === 'number') return fmtNum(v, cell); return v; }
function getCell(sh, r, c, mk) { const a = addr(r, c); let x = sh.cells[a]; if (!x && mk) x = sh.cells[a] = { v: '' }; return x; }
function snap() { const s = ensure(); s.undo.push(JSON.stringify({ sheets: s.sheets, cur: s.cur })); if (s.undo.length > 60) s.undo.shift(); s.redo = []; }
function changed(noPaint) { const s = ensure(); s.cache = {}; s.dirty = true; persist(); if (!noPaint && W0 && W0.paint) W0.paint(); LAB.check(); }
function setRaw(sh, r, c, raw) {
  raw = String(raw);
  if (raw === '') { const x = sh.cells[addr(r, c)]; if (x) { x.v = ''; if (!Object.keys(x).some(k => k !== 'v')) delete sh.cells[addr(r, c)]; } return; }
  const x = getCell(sh, r, c, true);
  if (raw[0] === '=' && raw.length > 1) raw = normF(D(raw).replace(/،/g, ',')); else { const t = raw.trim(); if (/^-?[\d٠-٩.٫,]+%$/.test(t)) { const n = parseNum(t.slice(0, -1)); if (n !== null) { raw = String(n / 100); if (!x.nf) { x.nf = 'pct'; } } } else if (parseNum(t) !== null) raw = D(t).trim().replace(/,/g, ''); }
  x.v = raw; if (sh.nr < r + 1) sh.nr = r + 1; if (sh.nc < c + 1) sh.nc = c + 1;
}
const mergeAt = (sh, r, c) => sh.merges.find(m => r >= m[0] && r <= m[2] && c >= m[1] && c <= m[3]);
function usedRange(sh) { let r2 = -1, c2 = -1; Object.keys(sh.cells).forEach(a => { const x = sh.cells[a]; if (x.v === '' && !x.bg && !x.bd) return; const p = parseAddr(a); r2 = Math.max(r2, p.r); c2 = Math.max(c2, p.c); }); return { r2, c2 }; }

/* ════════ مخططات ════════ */
const CH_COL = ['#4472c4', '#ed7d31', '#a5a5a5', '#ffc000', '#5b9bd5', '#70ad47', '#9e480e', '#7030a0'];
function chartData(si, g) {
  const sh = S.sheets[si], isNum = v => typeof v === 'number', get = (r, c) => val(si, r, c);
  const rows = g.r2 - g.r1 + 1, cols = g.c2 - g.c1 + 1;
  const bodyFirst = []; for (let r = g.r1 + 1; r <= g.r2; r++) { const v = get(r, g.c1); if (v !== null) bodyFirst.push(v); }
  let labelCol = cols >= 2 && bodyFirst.length > 0 && bodyFirst.every(v => !isNum(v) && !isErr(v));
  const tl = get(g.r1, g.c1); let header;
  const firstRowVals = []; for (let c = g.c1 + (labelCol ? 1 : 0); c <= g.c2; c++) firstRowVals.push(get(g.r1, c));
  const yl = v => isNum(v) && Number.isInteger(v) && v >= 1900 && v <= 2100;
  if (labelCol && (tl === null || !isNum(tl))) header = rows >= 2 && (tl === null || firstRowVals.some(v => v !== null && !isNum(v)) || (firstRowVals.length > 0 && firstRowVals.every(yl))); else header = firstRowVals.some(v => v !== null && !isNum(v) && !isErr(v));
  if (!labelCol && cols >= 2 && !header) { const f = []; for (let r = g.r1; r <= g.r2; r++) { const v = get(r, g.c1); if (v !== null) f.push(v); } labelCol = f.length > 0 && f.every(v => !isNum(v)); }
  const r0 = g.r1 + (header ? 1 : 0), c0 = g.c1 + (labelCol ? 1 : 0), cats = [], series = [];
  for (let r = r0; r <= g.r2; r++) { const v = labelCol ? get(r, g.c1) : null; cats.push(v === null ? String(r - r0 + 1) : disp(v, sh.cells[addr(r, g.c1)])); }
  for (let c = c0; c <= g.c2; c++) { const nm = header ? get(g.r1, c) : null; const vals = []; for (let r = r0; r <= g.r2; r++) { const v = get(r, c); vals.push(isNum(v) ? v : 0); } series.push({ name: nm === null ? 'سلسلة ' + (c - c0 + 1) : disp(nm, sh.cells[addr(g.r1, c)]), vals }); }
  return { cats, series, header, labelCol };
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function niceMax(m) { if (m <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(m))); const f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }
function chartSVG(ch, si) {
  const w = ch.w, h = ch.h, d = chartData(si, ch.rng), n = d.cats.length, ns = d.series.length;
  const T = `<text x="${w / 2}" y="20" text-anchor="middle" font-size="15" font-weight="700" fill="#333">${esc(ch.title || 'عنوان المخطط')}</text>`;
  if (!n || !ns) return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="direction:ltr">${T}<text x="${w / 2}" y="${h / 2}" text-anchor="middle" fill="#888" font-size="13">لا توجد بيانات رقمية</text></svg>`;
  const lg = (items) => { let y = h - 12, x = w - 12, o = ''; items.forEach(([nm, col]) => { const tw = nm.length * 6.5 + 26; x -= tw; o += `<rect x="${x + tw - 12}" y="${y - 9}" width="10" height="10" fill="${col}"/><text x="${x + tw - 16}" y="${y}" text-anchor="end" font-size="11" fill="#444">${esc(nm)}</text>`; x -= 4; }); return o; };
  if (ch.type === 'pie') {
    const s = d.series[0], tot = s.vals.reduce((a, b) => a + Math.max(0, b), 0) || 1, cx = w / 2 - 40, cy = h / 2 + 8, R = Math.min(w / 2 - 70, h / 2 - 40); let a0 = -Math.PI / 2, o = '';
    s.vals.forEach((v, i) => { const fr = Math.max(0, v) / tot; if (fr <= 0) return; const a1 = a0 + fr * 2 * Math.PI, col = CH_COL[i % 8]; if (fr > .9999) o += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${col}"/>`; else o += `<path d="M${cx} ${cy}L${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)}A${R} ${R} 0 ${fr > .5 ? 1 : 0} 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)}Z" fill="${col}" stroke="#fff" stroke-width="1.5"/>`; const am = (a0 + a1) / 2; if (fr > .04) o += `<text x="${cx + R * .65 * Math.cos(am)}" y="${cy + R * .65 * Math.sin(am) + 4}" text-anchor="middle" font-size="11" fill="#fff" font-weight="700">${Math.round(fr * 100)}%</text>`; a0 = a1; });
    const leg = d.cats.map((c, i) => `<rect x="${w - 22}" y="${40 + i * 18}" width="10" height="10" fill="${CH_COL[i % 8]}"/><text x="${w - 27}" y="${49 + i * 18}" text-anchor="end" font-size="11" fill="#444">${esc(c)}</text>`).join('');
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="direction:ltr">${T}${o}${leg}</svg>`;
  }
  const L = 14, Rr = 46, Tp = 34, Bt = 54, pw = w - L - Rr, ph = h - Tp - Bt; const mx = niceMax(Math.max(...d.series.flatMap(s => s.vals), 0)); let o = '';
  for (let i = 0; i <= 4; i++) { const y = Tp + ph - ph * i / 4, v = mx * i / 4; o += `<line x1="${L}" x2="${L + pw}" y1="${y}" y2="${y}" stroke="#ddd"/><text x="${L + pw + 6}" y="${y + 4}" font-size="10" fill="#555">${+v.toPrecision(3)}</text>`; }
  const px = i => L + pw - (i + .5) * pw / n; // الاتجاه من اليمين لليسار
  d.cats.forEach((c, i) => { o += `<text x="${px(i)}" y="${Tp + ph + 15}" text-anchor="middle" font-size="10" fill="#444">${esc(c.length > 11 ? c.slice(0, 10) + '…' : c)}</text>`; });
  if (ch.type === 'bar') { const gw = pw / n * .7, bw = gw / ns; d.series.forEach((s, k) => s.vals.forEach((v, i) => { const bh = ph * Math.max(0, v) / mx, x = px(i) + gw / 2 - (k + 1) * bw; o += `<rect x="${x}" y="${Tp + ph - bh}" width="${bw - 1}" height="${bh}" fill="${CH_COL[k % 8]}"/>`; })); }
  else d.series.forEach((s, k) => { const pts = s.vals.map((v, i) => [px(i), Tp + ph - ph * Math.max(0, v) / mx]); o += `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${CH_COL[k % 8]}" stroke-width="2.5"/>` + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${CH_COL[k % 8]}"/>`).join(''); });
  o += `<line x1="${L}" x2="${L + pw}" y1="${Tp + ph}" y2="${Tp + ph}" stroke="#888"/>`;
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="direction:ltr">${T}${o}${lg(d.series.map((s, k) => [s.name, CH_COL[k % 8]]))}</svg>`;
}

/* ════════ النافذة ════════ */
const PAL = ['#000000', '#7f7f7f', '#c00000', '#ff0000', '#ffc000', '#ffff00', '#92d050', '#00b050', '#00b0f0', '#0070c0', '#002060', '#7030a0', '#ffffff', '#f2dcdb', '#fde9d9', '#fff2cc', '#e2efda', '#ddebf7', '#e4dfec', '#d9e1f2', '#fce4d6', '#ededed', '#c6e0b4', '#bdd7ee'];
function openSheet(W, file) {
  ensure(); W0 = W; W.el.classList.add('xlw');
  const palH = (act) => `<div class="xl-pal">${PAL.map(c => `<button style="background:${c}" data-act="${act}" data-v="${c}"></button>`).join('')}</div>`;
  const B = (act, ic, lb, tip, extra = '') => `<button class="xl-b" data-act="${act}" title="${tip || lb}" ${extra}><span class="xl-i">${ic}</span><span class="xl-l">${lb}</span></button>`;
  W.body.innerHTML = `
  <div class="xl-tabs"><button class="file" data-t="file">ملف</button><button class="on" data-t="home">الصفحة الرئيسية</button><button data-t="insert">إدراج</button><button data-t="formulas">الصيغ</button><button data-t="data">بيانات</button></div>
  <div class="xl-rib" data-r="home">
    <div class="xl-g"><div class="xl-gin"><div class="xl-col">${B('paste', '📋', 'لصق')}</div><div class="xl-col">${B('cut', '✂️', 'قص')}${B('copy', '⧉', 'نسخ')}</div></div><div class="xl-gn">الحافظة</div></div>
    <div class="xl-g"><div class="xl-gin"><div class="xl-col"><div class="xl-row">${B('bold', '<b>B</b>', 'غامق', 'غامق (Ctrl+B)', 'id="xBold"')}${B('italic', '<i style="font-family:serif">I</i>', 'مائل', 'مائل')}</div><div class="xl-row"><span class="xl-ddw"><button class="xl-b" data-dd="ddFill" title="لون التعبئة" id="xFill"><span class="xl-i">🪣</span><span class="xl-l">تعبئة</span><span class="xl-clr" style="background:#ffff00"></span></button><div class="xl-dd" id="ddFill"><b>لون التعبئة</b>${palH('fill')}<button class="xl-dl" data-act="fill" data-v="">بلا تعبئة</button></div></span>
      <span class="xl-ddw"><button class="xl-b" data-dd="ddFont" title="لون الخط" id="xFont"><span class="xl-i"><b style="font-family:serif">A</b></span><span class="xl-l">لون الخط</span><span class="xl-clr" style="background:#c00000"></span></button><div class="xl-dd" id="ddFont"><b>لون الخط</b>${palH('fcolor')}</div></span>
      <span class="xl-ddw"><button class="xl-b" data-dd="ddBord" title="الحدود" id="xBord"><span class="xl-i">▦</span><span class="xl-l">الحدود</span></button><div class="xl-dd" id="ddBord"><b>الحدود</b><button class="xl-dl" data-act="border" data-v="all">▦ كل الحدود</button><button class="xl-dl" data-act="border" data-v="out">▢ حدود خارجية</button><button class="xl-dl" data-act="border" data-v="none">✕ بلا حدود</button></div></span></div></div></div><div class="xl-gn">الخط</div></div>
    <div class="xl-g"><div class="xl-gin"><div class="xl-col"><div class="xl-row">${B('alR', '⫸', 'يمين', 'محاذاة لليمين')}${B('alC', '≡', 'توسيط', 'توسيط')}${B('alL', '⫷', 'يسار', 'محاذاة لليسار')}</div><div class="xl-row">${B('merge', '⊞', 'دمج وتوسيط', 'دمج وتوسيط الخلايا', 'id="xMerge"')}</div></div></div><div class="xl-gn">محاذاة</div></div>
    <div class="xl-g"><div class="xl-gin"><div class="xl-col"><select class="xl-sel" id="xNf" title="تنسيق الأرقام"><option value="gen">عام</option><option value="num">رقم</option><option value="cur">عملة</option><option value="pct">نسبة مئوية</option></select><div class="xl-row">${B('decUp', '.0←', 'زيادة', 'زيادة المنازل العشرية')}${B('decDn', '←.0', 'إنقاص', 'إنقاص المنازل العشرية')}</div></div></div><div class="xl-gn">رقم</div></div>
    <div class="xl-g"><div class="xl-gin"><div class="xl-col"><div class="xl-row">${B('insRow', '⤓', 'إدراج صف', 'إدراج صف', 'id="xInsRow"')}${B('insCol', '⤒', 'إدراج عمود', 'إدراج عمود', 'id="xInsCol"')}${B('colW', '↔', 'عرض العمود', 'عرض العمود')}</div><div class="xl-row">${B('delRow', '✕', 'حذف صف', 'حذف الصف', 'id="xDelRow"')}${B('delCol', '✕', 'حذف عمود', 'حذف العمود')}${B('fitW', '⇔', 'ملاءمة', 'ملاءمة عرض العمود تلقائيًّا')}</div></div></div><div class="xl-gn">خلايا</div></div>
    <div class="xl-g"><div class="xl-gin"><div class="xl-col"><div class="xl-row">${B('undo', '↶', 'تراجع', 'تراجع (Ctrl+Z)')}${B('redo', '↷', 'إعادة', 'إعادة')}${B('clear', '🧽', 'مسح', 'مسح محتوى الخلايا')}${B('extend', '☑', 'تمديد التحديد', 'للّمس: اضغط ثم اضغط خليتين لتحديد نطاق', 'id="xExt"')}</div></div></div><div class="xl-gn">تحرير</div></div>
  </div>
  <div class="xl-rib" data-r="insert" style="display:none">
    <div class="xl-g"><div class="xl-gin"><div class="xl-col"><div class="xl-row">${B('chart:bar', '📊', 'مخطط أعمدة', 'إدراج مخطط أعمدة', 'id="xChBar"')}${B('chart:line', '📈', 'مخطط خطي', 'إدراج مخطط خطي', 'id="xChLine"')}${B('chart:pie', '🥧', 'مخطط دائري', 'إدراج مخطط دائري', 'id="xChPie"')}</div></div></div><div class="xl-gn">مخططات</div></div>
    <div class="xl-g"><div class="xl-gin" style="font-size:12px;color:#666;max-width:330px;padding:0 8px">حدّد الخلايا التي فيها البيانات (مع العناوين) ثم اختر نوع المخطط.</div><div class="xl-gn">تعليمات</div></div>
  </div>
  <div class="xl-rib" data-r="formulas" style="display:none">
    <div class="xl-g"><div class="xl-gin"><div class="xl-col"><div class="xl-row"><span class="xl-ddw"><button class="xl-b" data-dd="ddSum" id="xSum" title="جمع تلقائي"><span class="xl-i">Σ</span><span class="xl-l">جمع تلقائي ▾</span></button><div class="xl-dd" id="ddSum"><button class="xl-dl" data-act="autosum" data-v="SUM">Σ جمع (SUM)</button><button class="xl-dl" data-act="autosum" data-v="AVERAGE">متوسط (AVERAGE)</button><button class="xl-dl" data-act="autosum" data-v="COUNT">عدّ الأرقام (COUNT)</button><button class="xl-dl" data-act="autosum" data-v="MAX">أكبر قيمة (MAX)</button><button class="xl-dl" data-act="autosum" data-v="MIN">أصغر قيمة (MIN)</button></div></span></div></div></div><div class="xl-gn">مكتبة الدوال</div></div>
    <div class="xl-g"><div class="xl-gin" style="font-size:12px;color:#555;max-width:520px;padding:0 8px;line-height:1.7">اكتب الصيغة في الخلية وابدأها بعلامة <b>=</b> مثل <b dir="ltr">=A1+B1</b> أو <b dir="ltr">=SUM(B2:B6)</b> أو <b dir="ltr">=AVERAGE(B2:F2)</b>. يمكنك الضغط على الخلايا لإدراج عناوينها.</div><div class="xl-gn">الصيغ</div></div>
  </div>
  <div class="xl-rib" data-r="data" style="display:none">
    <div class="xl-g"><div class="xl-gin"><div class="xl-col"><div class="xl-row">${B('sortA', '↑ أ-ي', 'ترتيب تصاعدي', 'ترتيب تصاعدي حسب العمود', 'id="xSortA"')}${B('sortD', '↓ ي-أ', 'ترتيب تنازلي', 'ترتيب تنازلي حسب العمود', 'id="xSortD"')}</div></div></div><div class="xl-gn">فرز</div></div>
    <div class="xl-g"><div class="xl-gin"><div class="xl-col"><div class="xl-row">${B('filter', '⛛', 'تصفية', 'تصفية الصفوف', 'id="xFilter"')}${B('unfilter', '✕', 'إزالة التصفية', 'إظهار كل الصفوف')}</div></div></div><div class="xl-gn">تصفية</div></div>
  </div>
  <div class="xl-fb"><input class="xl-nb" id="xNb" value="A1" title="مربع الاسم" aria-label="مربع الاسم"><span class="xl-fxl">fx</span><input class="xl-fx" id="xFx" dir="auto" spellcheck="false" title="شريط الصيغة" aria-label="شريط الصيغة"></div>
  <div class="xl-grid" id="xGrid"><input class="xl-sink" id="xSink" inputmode="none" autocomplete="off" aria-label="الشبكة"><div class="xl-inner" id="xInner"></div></div>
  <div class="xl-sb"><button class="xl-add" data-act="addSheet" title="ورقة جديدة" id="xAdd">＋</button><div class="xl-tabs2" id="xSheets"></div><span style="flex:1"></span><span id="xStat"></span></div>
  <div class="xl-bs" id="xBs"><div class="xl-bsnav"><button data-act="bsBack">→ رجوع</button><button class="on">حفظ باسم</button><button data-act="newBook">جديد</button><button data-act="download">تنزيل نسخة</button></div>
    <div class="xl-bsm"><h2>حفظ باسم</h2><div class="xl-fld"><label>المكان</label><div class="xl-ro">📄 هذا الكمبيوتر ‹ المستندات</div></div><div class="xl-fld"><label for="xFnm">اسم الملف</label><input id="xFnm" value="مصنف1"></div><div class="xl-fld"><label>نوع الملف</label><div class="xl-ro">مصنف Excel (‎*.xlsx)</div></div>
    <div style="display:flex;gap:10px"><button class="xl-pb" id="xBtnSave" data-act="save">💾 حفظ</button><button class="xl-sbtn" data-act="download">⬇️ تنزيل نسخة (.csv)</button></div><p style="font-size:13px;color:#666;margin-top:24px">💡 اختر اسمًا يدل على المحتوى، مثل: «سكان القارة».</p></div></div>
  <input class="xl-ed" id="xEd" dir="auto" spellcheck="false" style="display:none" aria-label="تحرير الخلية">`;
  const grid = $('#xGrid', W.body), sink = $('#xSink', W.body), inner = $('#xInner', W.body), nb = $('#xNb', W.body), fx = $('#xFx', W.body), ed = $('#xEd', W.body);
  const scl = () => LAB.scaleNow();
  let sel = { r1: 0, c1: 0, r2: 0, c2: 0 }, act = { r: 0, c: 0 }, anchor = { r: 0, c: 0 }, editing = null, draft = '', point = null, extend = false, clip = null, tds = {}, handle = null, table = null;
  W.getSel = () => ({ sel, act });
  const sh = () => S.sheets[S.cur];
  const setTitle = () => { W.title.textContent = (S.doc ? S.doc.name : 'مصنف1') + (S.dirty ? ' •' : '') + ' - Excel'; };
  W.showTab = t => { const b = $(`.xl-tabs [data-t="${t}"]`, W.body); if (b) b.click(); };

  /* ── بناء الشبكة ── */
  function colW(c) { return sh().colW[c] || 100; }
  function build() {
    const s = sh(); tds = {}; let h = '<colgroup><col style="width:40px">';
    for (let c = 0; c < s.nc; c++) h += `<col style="width:${colW(c)}px">`;
    h += '</colgroup><thead><tr><th class="xl-corner" data-all="1"></th>'; for (let c = 0; c < s.nc; c++) h += `<th class="xl-colh" data-ch="${c}">${colName(c)}<i class="xl-rz" data-rz="${c}"></i></th>`;
    h += '</tr></thead><tbody>'; for (let r = 0; r < s.nr; r++) { h += `<tr data-row="${r}"${s.hidden[r] ? ' style="display:none"' : ''}><th class="xl-rh" data-rh="${r}">${r + 1}</th>`; for (let c = 0; c < s.nc; c++) h += `<td data-r="${r}" data-c="${c}"></td>`; h += '</tr>'; }
    inner.innerHTML = `<table class="xl-t">${h}</tbody></table><div class="xl-fh" id="xFh" title="مقبض التعبئة"></div><div id="xCharts"></div>`;
    table = $('table', inner); table.style.width = (40 + Array.from({ length: s.nc }, (_, c) => colW(c)).reduce((a, b) => a + b, 0)) + 'px'; handle = $('#xFh', inner);
    $$('td', table).forEach(td => tds[td.dataset.r + ',' + td.dataset.c] = td);
    paint();
  }
  function paintCell(td, r, c) {
    const s = sh(), cell = s.cells[addr(r, c)], m = mergeAt(s, r, c); const v = val(S.cur, r, c);
    if (m && (m[0] !== r || m[1] !== c)) { td.style.display = 'none'; td.removeAttribute('colspan'); td.removeAttribute('rowspan'); return; }
    td.style.display = ''; if (m) { td.colSpan = m[3] - m[1] + 1; td.rowSpan = m[2] - m[0] + 1; } else { td.removeAttribute('colspan'); td.removeAttribute('rowspan'); }
    td.textContent = disp(v, cell); const isN = typeof v === 'number';
    td.style.fontWeight = cell && cell.b ? '700' : ''; td.style.fontStyle = cell && cell.i ? 'italic' : ''; td.style.color = cell && cell.c || ''; td.style.backgroundColor = cell && cell.bg || '';
    td.style.textAlign = cell && cell.al ? cell.al : isN ? 'left' : ''; td.style.direction = isN && !(cell && cell.al) ? 'ltr' : ''; td.classList.toggle('xl-err', isErr(v));
    td.style.border = cell && cell.bd ? '1px solid #111' : '';
  }
  function paint() {
    const s = sh(); table.style.width = (40 + Array.from({ length: s.nc }, (_, c) => colW(c)).reduce((a, b) => a + b, 0)) + 'px';
    $$('col', table).forEach((cl, i) => { if (i) cl.style.width = colW(i - 1) + 'px'; });
    $$('tr[data-row]', table).forEach(tr => tr.style.display = s.hidden[tr.dataset.row] ? 'none' : '');
    for (let r = 0; r < s.nr; r++) for (let c = 0; c < s.nc; c++) { const td = tds[r + ',' + c]; if (td) paintCell(td, r, c); }
    paintSel(); renderCharts(); renderSheets(); setTitle(); updateBar();
  }
  function paintSel() {
    const s = sh(); $$('.xl-sel', table).forEach(x => x.classList.remove('xl-sel', 'xl-act')); $$('th.on', table).forEach(x => x.classList.remove('on'));
    for (let r = sel.r1; r <= sel.r2; r++) for (let c = sel.c1; c <= sel.c2; c++) { const td = tds[r + ',' + c]; if (td) td.classList.add('xl-sel'); }
    const a = tds[act.r + ',' + act.c]; if (a) a.classList.add('xl-act');
    for (let c = sel.c1; c <= sel.c2; c++) { const h = $(`[data-ch="${c}"]`, table); h && h.classList.add('on'); } for (let r = sel.r1; r <= sel.r2; r++) { const h = $(`[data-rh="${r}"]`, table); h && h.classList.add('on'); }
    nb.value = rangeA1(sel); placeHandle(); updateBar();
  }
  function placeHandle() {
    const td = tds[sel.r2 + ',' + sel.c2]; if (!td || td.style.display === 'none') { handle.style.display = 'none'; return; }
    const ir = inner.getBoundingClientRect(), tr = td.getBoundingClientRect(), k = scl();
    handle.style.display = 'block'; handle.style.left = ((tr.left - ir.left) / k - 4) + 'px'; handle.style.top = ((tr.bottom - ir.top) / k - 4) + 'px';
  }
  function updateBar() {
    const s = sh(); if (!editing) fx.value = rawOf(s, act.r, act.c);
    const cell = s.cells[addr(act.r, act.c)]; const bb = $('#xBold', W.body); bb && bb.classList.toggle('on', !!(cell && cell.b)); const nf = $('#xNf', W.body); if (nf) nf.value = cell && cell.nf || 'gen';
    const mg = $('#xMerge', W.body); mg && mg.classList.toggle('on', !!mergeAt(s, act.r, act.c));
    const nums = []; for (let r = sel.r1; r <= sel.r2; r++) for (let c = sel.c1; c <= sel.c2; c++) { const v = val(S.cur, r, c); if (typeof v === 'number') nums.push(v); }
    const st = $('#xStat', W.body); if (st) st.textContent = nums.length > 1 ? `المتوسط: ${+(nums.reduce((a, b) => a + b, 0) / nums.length).toPrecision(8)}   العدد: ${nums.length}   المجموع: ${+nums.reduce((a, b) => a + b, 0).toPrecision(10)}` : 'جاهز';
    $('#xExt', W.body) && $('#xExt', W.body).classList.toggle('on', extend);
  }
  function renderSheets() {
    const T = $('#xSheets', W.body); T.innerHTML = '';
    S.sheets.forEach((x, i) => { const b = el('button', { class: 'xl-st' + (i === S.cur ? ' on' : ''), 'data-si': i, title: 'انقر مرتين لإعادة تسمية الورقة' }, esc(x.name) + (i === S.cur ? ' <span class="xl-pen" data-act="renSheet" title="إعادة تسمية الورقة">✏️</span>' : '')); b.onclick = e => { if (e.target.closest('[data-act="renSheet"]')) return renSheet(); if (S.cur !== i) { commit(); S.cur = i; persist(); build(); selectCell(0, 0); LAB.check(); } }; b.ondblclick = renSheet; T.appendChild(b); });
  }
  function renSheet() { commit(); LAB.prompt2('اسم الورقة', sh().name, nm => { if (!nm) return; if (S.sheets.some((x, i) => i !== S.cur && x.name === nm)) return toast('يوجد ورقة بهذا الاسم'); snap(); sh().name = nm; changed(); LAB.event('sheet:rename'); }); }
  function renderCharts() {
    const box = $('#xCharts', inner); if (!box) return; box.innerHTML = '';
    sh().charts.forEach(ch => {
      const d = el('div', { class: 'xl-cht', 'data-cid': ch.id }); d.style.cssText = `left:${ch.x}px;top:${ch.y}px;width:${ch.w}px;height:${ch.h + 22}px`;
      d.innerHTML = `<div class="xl-chh"><span>⠿ ${esc(ch.title || 'مخطط')}</span><span><button data-ctitle title="تعديل العنوان">✏️</button><button data-cdel title="حذف المخطط">✕</button></span></div><div class="xl-chb">${chartSVG(ch, S.cur)}</div><i class="xl-chr"></i>`;
      box.appendChild(d);
      $('[data-cdel]', d).onclick = () => { snap(); sh().charts = sh().charts.filter(x => x !== ch); changed(); };
      $('[data-ctitle]', d).onclick = () => LAB.prompt2('عنوان المخطط', ch.title, t => { snap(); ch.title = t; changed(); });
      dragBox($('.xl-chh', d), ch, d, false); dragBox($('.xl-chr', d), ch, d, true);
    });
  }
  function dragBox(h, ch, d, resize) {
    h.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; e.preventDefault(); const k = scl(), x0 = e.clientX, y0 = e.clientY, a = ch.x, b = ch.y, w0 = ch.w, h0 = ch.h; let moved = false;
      const mv = ev => { moved = true; const dx = (ev.clientX - x0) / k, dy = (ev.clientY - y0) / k; if (resize) { ch.w = Math.max(220, Math.round(w0 + dx)); ch.h = Math.max(150, Math.round(h0 + dy)); d.style.width = ch.w + 'px'; d.style.height = (ch.h + 22) + 'px'; $('.xl-chb', d).innerHTML = chartSVG(ch, S.cur); } else { ch.x = Math.max(0, Math.round(a + dx)); ch.y = Math.max(0, Math.round(b + dy)); d.style.left = ch.x + 'px'; d.style.top = ch.y + 'px'; } };
      const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); if (moved) { S.dirty = true; persist(); LAB.check(); } }; addEventListener('pointermove', mv); addEventListener('pointerup', up); });
  }

  /* ── التحديد ── */
  function grow(r, c) { const s = sh(); let ch = false; while (r >= s.nr) { s.nr += 10; ch = true; } while (c >= s.nc) { s.nc += 4; ch = true; } if (ch) { build(); } }
  function selectCell(r, c, ext) {
    const s = sh(); r = Math.max(0, r); c = Math.max(0, c); grow(r, c);
    if (ext) { sel = { r1: Math.min(anchor.r, r), c1: Math.min(anchor.c, c), r2: Math.max(anchor.r, r), c2: Math.max(anchor.c, c) }; act = { r: anchor.r, c: anchor.c }; }
    else { const m = mergeAt(s, r, c); if (m) { r = m[0]; c = m[1]; } anchor = { r, c }; act = { r, c }; sel = m ? { r1: m[0], c1: m[1], r2: m[2], c2: m[3] } : { r1: r, c1: c, r2: r, c2: c }; }
    s.merges.forEach(m => { if (!(sel.r2 < m[0] || sel.r1 > m[2] || sel.c2 < m[1] || sel.c1 > m[3])) { sel.r1 = Math.min(sel.r1, m[0]); sel.c1 = Math.min(sel.c1, m[1]); sel.r2 = Math.max(sel.r2, m[2]); sel.c2 = Math.max(sel.c2, m[3]); } });
    paintSel(); const td = tds[act.r + ',' + act.c]; if (td && !ext) scrollTo(td);
  }
  function scrollTo(td) { const g = grid.getBoundingClientRect(), t = td.getBoundingClientRect(); if (t.bottom > g.bottom - 10) grid.scrollTop += (t.bottom - g.bottom + 30) / scl(); if (t.top < g.top + 28) grid.scrollTop -= (g.top + 28 - t.top + 10) / scl(); if (t.left < g.left + 4) grid.scrollLeft -= (g.left - t.left + 30) / scl(); if (t.right > g.right - 4) grid.scrollLeft += (t.right - g.right + 30) / scl(); }
  function setSelRange(g) { grow(g.r2, g.c2); anchor = { r: g.r1, c: g.c1 }; act = { r: g.r1, c: g.c1 }; sel = Object.assign({}, g); paintSel(); const td = tds[act.r + ',' + act.c]; if (td) scrollTo(td); }

  /* ── التحرير ── */
  function startEdit(init, src) {
    if (editing) return; editing = { src: src || 'cell' }; draft = init !== undefined ? init : rawOf(sh(), act.r, act.c); point = null;
    syncDraft(); const td = tds[act.r + ',' + act.c];
    if (editing.src === 'cell' && td) { const ir = inner.getBoundingClientRect(), tr = td.getBoundingClientRect(), k = scl(); ed.style.cssText = `display:block;left:${(tr.left - ir.left) / k}px;top:${(tr.top - ir.top) / k}px;width:${Math.max(100, tr.width / k)}px;height:${tr.height / k}px`; if (ed.parentNode !== inner) inner.appendChild(ed); ed.focus(); try { ed.setSelectionRange(ed.value.length, ed.value.length); } catch (e) {} }
    else fx.focus();
  }
  function syncDraft() { ed.value = draft; fx.value = draft; }
  function commit(move) {
    if (!editing) return; const raw = draft; editing = null; point = null; ed.style.display = 'none';
    const s = sh(); if (raw !== rawOf(s, act.r, act.c)) { snap(); setRaw(s, act.r, act.c, raw); changed(); } else paint();
    if (move) selectCell(act.r + (move.dr || 0), act.c + (move.dc || 0)); sink.focus({ preventScroll: true });
  }
  function cancelEdit() { if (!editing) return; editing = null; point = null; ed.style.display = 'none'; updateBar(); sink.focus({ preventScroll: true }); }
  const canPoint = d => /^=/.test(d) && /[=+\-*\/^&(,;<>:]$/.test(d);
  [ed, fx].forEach(inp => {
    inp.addEventListener('input', () => { if (!editing) { if (inp === fx) { editing = { src: 'bar' }; } else return; } draft = inp.value; syncDraft2(inp); });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); if (!editing) { startEdit(undefined, 'bar'); } commit({ dr: e.shiftKey ? -1 : 1 }); }
      else if (e.key === 'Tab') { e.preventDefault(); commit({ dc: e.shiftKey ? -1 : 1 }); }
      else if (e.key === 'Escape') { e.preventDefault(); cancelEdit(); }
    });
    inp.addEventListener('blur', e => { setTimeout(() => { if (editing && document.activeElement !== ed && document.activeElement !== fx && !point) commit(); }, 120); });
  });
  fx.addEventListener('focus', () => { if (!editing) { editing = { src: 'bar' }; draft = rawOf(sh(), act.r, act.c); } else if (editing.src === 'cell') editing.src = 'cell'; });
  function syncDraft2(src) { if (src !== ed) ed.value = draft; if (src !== fx) fx.value = draft; if (editing && editing.src === 'bar' && ed.style.display !== 'none') ed.style.display = 'none'; }
  nb.addEventListener('keydown', e => { if (e.key === 'Enter') { const g = parseRange(nb.value); if (g) { commit(); setSelRange(g); } else { toast('عنوان غير صحيح'); nb.value = rangeA1(sel); } sink.focus({ preventScroll: true }); } });

  /* ── الماوس / اللمس ── */
  let drag = null;
  const tdAt = (x, y) => { const e = document.elementsFromPoint(x, y).find(n => n.matches && n.matches('td[data-r]')); return e; };
  grid.addEventListener('mousedown', e => { if (editing && e.target.closest('td,th')) e.preventDefault(); });
  grid.addEventListener('pointerdown', e => {
    if (e.target.closest('.xl-cht') || e.target.closest('#xEd')) return;
    if (e.target.id === 'xFh') { startFill(e); return; }
    const rz = e.target.closest('[data-rz]');
    if (rz) { e.preventDefault(); const c = +rz.dataset.rz, k = scl(), x0 = e.clientX, w0 = colW(c); const mv = ev => { sh().colW[c] = Math.max(24, Math.round(w0 - (ev.clientX - x0) / k)); paint(); }; const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); S.dirty = true; persist(); LAB.check(); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); return; }
    const td = e.target.closest('td[data-r]'), s = sh();
    if (td) {
      const r = +td.dataset.r, c = +td.dataset.c;
      if (editing && (canPoint(draft) || (point && point.on))) {
        e.preventDefault(); const base = point && point.on ? point.base : draft; point = { on: true, base, a: { r, c } }; draft = base + addr(r, c); syncDraft(); const inp = editing.src === 'bar' ? fx : ed; inp.focus(); drag = { type: 'point' }; return;
      }
      if (editing) commit();
      const was = act.r === r && act.c === c && sel.r1 === sel.r2 && sel.c1 === sel.c2;
      if (e.shiftKey || extend) selectCell(r, c, true); else selectCell(r, c);
      drag = { type: 'sel', was, touch: e.pointerType === 'touch', x: e.clientX, y: e.clientY }; sink.focus({ preventScroll: true }); return;
    }
    const ch = e.target.closest('[data-ch]'), rh = e.target.closest('[data-rh]');
    if (editing) commit();
    if (ch) { const c = +ch.dataset.ch; grow(0, c); anchor = { r: 0, c }; act = { r: 0, c }; sel = { r1: 0, c1: e.shiftKey ? Math.min(sel.c1, c) : c, r2: s.nr - 1, c2: e.shiftKey ? Math.max(sel.c2, c) : c }; paintSel(); drag = { type: 'col', c0: c }; }
    else if (rh) { const r = +rh.dataset.rh; anchor = { r, c: 0 }; act = { r, c: 0 }; sel = { r1: r, c1: 0, r2: r, c2: s.nc - 1 }; paintSel(); drag = { type: 'row', r0: r }; }
    else if (e.target.closest('[data-all]')) { anchor = { r: 0, c: 0 }; act = { r: 0, c: 0 }; sel = { r1: 0, c1: 0, r2: s.nr - 1, c2: s.nc - 1 }; paintSel(); }
    sink.focus({ preventScroll: true });
  });
  addEventListener('pointermove', e => {
    if (!drag) return;
    if (drag.type === 'sel' || drag.type === 'point') { const td = tdAt(e.clientX, e.clientY); if (!td) return; const r = +td.dataset.r, c = +td.dataset.c;
      if (drag.type === 'sel') { if (e.pointerType === 'touch') return; selectCell(r, c, true); }
      else if (point && point.on) { const a = point.a, g = { r1: Math.min(a.r, r), c1: Math.min(a.c, c), r2: Math.max(a.r, r), c2: Math.max(a.c, c) }; draft = point.base + rangeA1(g); syncDraft(); } }
    else if (drag.type === 'col') { const th = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.dataset && n.dataset.ch !== undefined); if (th) { const c = +th.dataset.ch; sel = { r1: 0, c1: Math.min(drag.c0, c), r2: sh().nr - 1, c2: Math.max(drag.c0, c) }; paintSel(); } }
    else if (drag.type === 'row') { const th = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.dataset && n.dataset.rh !== undefined); if (th) { const r = +th.dataset.rh; sel = { r1: Math.min(drag.r0, r), c1: 0, r2: Math.max(drag.r0, r), c2: sh().nc - 1 }; paintSel(); } }
  });
  addEventListener('pointerup', e => { if (!drag) return; const d = drag; drag = null; if (d.type === 'sel' && d.touch && d.was && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) startEdit(); if (d.type === 'point') { setTimeout(() => { const inp = editing && editing.src === 'bar' ? fx : ed; inp.focus(); }, 0); } });
  grid.addEventListener('dblclick', e => { const td = e.target.closest('td[data-r]'); if (td && !editing) { selectCell(+td.dataset.r, +td.dataset.c); startEdit(); } const rz = e.target.closest('[data-rz]'); if (rz) { autoFit(+rz.dataset.rz); } });
  function autoFit(c) { const s = sh(); let mx = 0; for (let r = 0; r < s.nr; r++) { const v = disp(val(S.cur, r, c), s.cells[addr(r, c)]); let w = 0; for (const ch of v) w += /[\u0600-\u06FF]/.test(ch) ? 8.5 : 7.4; mx = Math.max(mx, w); } snap(); s.colW[c] = Math.max(40, Math.ceil(mx + 18)); changed(); }

  /* ── مقبض التعبئة ── */
  function startFill(e) {
    e.preventDefault(); const src = Object.assign({}, sel); let tgt = Object.assign({}, sel);
    const mv = ev => { const td = tdAt(ev.clientX, ev.clientY); if (!td) return; const r = +td.dataset.r, c = +td.dataset.c;
      const dv = r > src.r2 ? r - src.r2 : r < src.r1 ? src.r1 - r : 0, dh = c > src.c2 ? c - src.c2 : c < src.c1 ? src.c1 - c : 0;
      tgt = Object.assign({}, src); if (dv >= dh && dv > 0) { if (r > src.r2) tgt.r2 = r; else tgt.r1 = r; } else if (dh > 0) { if (c > src.c2) tgt.c2 = c; else tgt.c1 = c; }
      sel = tgt; paintSel(); };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); if (tgt.r1 !== src.r1 || tgt.r2 !== src.r2 || tgt.c1 !== src.c1 || tgt.c2 !== src.c2) fillRange(src, tgt); else paintSel(); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  }
  function fillRange(src, tgt) {
    const s = sh(); snap();
    const vert = tgt.r1 !== src.r1 || tgt.r2 !== src.r2, rev = vert ? tgt.r1 < src.r1 : tgt.c1 < src.c1;
    const nSrc = vert ? src.r2 - src.r1 + 1 : src.c2 - src.c1 + 1, lines = vert ? src.c2 - src.c1 + 1 : src.r2 - src.r1 + 1;
    for (let ln = 0; ln < lines; ln++) {
      const at = i => vert ? { r: src.r1 + i, c: src.c1 + ln } : { r: src.r1 + ln, c: src.c1 + i };
      const cellsSrc = Array.from({ length: nSrc }, (_, i) => { const p = at(i); return { p, x: s.cells[addr(p.r, p.c)] }; });
      const allNum = cellsSrc.every(o => o.x && o.x.v !== '' && parseNum(String(o.x.v)) !== null);
      const step = allNum && nSrc >= 2 ? (parseNum(String(cellsSrc[nSrc - 1].x.v)) - parseNum(String(cellsSrc[0].x.v))) / (nSrc - 1) : 0;
      const total = vert ? (tgt.r2 - tgt.r1 + 1) : (tgt.c2 - tgt.c1 + 1);
      for (let k = 1; k <= total - nSrc; k++) {
        const idx = rev ? -k : nSrc - 1 + k; const dst = vert ? { r: src.r1 + (rev ? -k : nSrc - 1 + k), c: src.c1 + ln } : { r: src.r1 + ln, c: src.c1 + (rev ? -k : nSrc - 1 + k) };
        if (dst.r < 0 || dst.c < 0) continue; const si = ((idx % nSrc) + nSrc) % nSrc, o = cellsSrc[si]; const dr = dst.r - o.p.r, dc = dst.c - o.p.c; grow(dst.r, dst.c);
        if (!o.x || o.x.v === '') { const x = s.cells[addr(dst.r, dst.c)]; if (x) setRaw(s, dst.r, dst.c, ''); continue; }
        let raw = String(o.x.v); if (raw[0] === '=') raw = shiftRefs(raw, dr, dc); else if (allNum && nSrc >= 2) { const base = parseNum(String(cellsSrc[0].x.v)); raw = String(+(base + step * (idx)).toPrecision(12)); }
        const x = getCell(s, dst.r, dst.c, true); const keep = Object.assign({}, o.x); delete keep.v; Object.assign(x, keep); x.v = raw;
      }
    }
    sel = tgt; changed(); LAB.event('fill');
  }

  /* ── لوحة المفاتيح ── */
  sink.addEventListener('keydown', e => {
    if (editing) return; const k = e.key, ctrl = e.ctrlKey || e.metaKey; const s = sh();
    const mv = (dr, dc) => { e.preventDefault(); const base = e.shiftKey ? { r: sel.r1 === anchor.r ? sel.r2 : sel.r1, c: sel.c1 === anchor.c ? sel.c2 : sel.c1 } : act; selectCell(base.r + dr, base.c + dc, e.shiftKey); };
    if (k === 'ArrowDown') mv(1, 0); else if (k === 'ArrowUp') mv(-1, 0); else if (k === 'ArrowRight') mv(0, -1); else if (k === 'ArrowLeft') mv(0, 1);
    else if (k === 'Enter') { e.preventDefault(); selectCell(act.r + (e.shiftKey ? -1 : 1), act.c); } else if (k === 'Tab') { e.preventDefault(); selectCell(act.r, act.c + (e.shiftKey ? -1 : 1)); }
    else if (k === 'F2') { e.preventDefault(); startEdit(); }
    else if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); doAct('clear'); }
    else if (ctrl && /^[cxv]$/i.test(k)) { e.preventDefault(); doAct({ c: 'copy', x: 'cut', v: 'paste' }[k.toLowerCase()]); }
    else if (ctrl && /^b$/i.test(k)) { e.preventDefault(); doAct('bold'); } else if (ctrl && /^i$/i.test(k)) { e.preventDefault(); doAct('italic'); }
    else if (ctrl && /^z$/i.test(k)) { e.preventDefault(); doAct('undo'); } else if (ctrl && /^y$/i.test(k)) { e.preventDefault(); doAct('redo'); }
    else if (ctrl && /^s$/i.test(k)) { e.preventDefault(); bs(true); }
  });
  sink.addEventListener('input', () => { const v = sink.value; sink.value = ''; if (!v || editing) return; startEdit(v); });
  grid.addEventListener('mousedown', e => { if (!e.target.closest('input')) setTimeout(() => { if (!editing) sink.focus({ preventScroll: true }); }, 0); });

  /* ── الأوامر ── */
  const eachSel = fn => { const s = sh(); for (let r = sel.r1; r <= sel.r2; r++) for (let c = sel.c1; c <= sel.c2; c++) fn(r, c, s); };
  const patch = p => { snap(); eachSel((r, c, s) => { const x = getCell(s, r, c, true); Object.keys(p).forEach(k => { if (p[k] === '' || p[k] === null) delete x[k]; else x[k] = p[k]; }); }); changed(); };
  function copySel(cut) { const s = sh(); clip = { src: Object.assign({}, sel), cut: !!cut, cells: [] }; for (let r = sel.r1; r <= sel.r2; r++) { const row = []; for (let c = sel.c1; c <= sel.c2; c++) { const x = s.cells[addr(r, c)]; row.push(x ? JSON.parse(JSON.stringify(x)) : null); } clip.cells.push(row); } LAB.event(cut ? 'cut' : 'copy'); toast(cut ? 'تم القص — اختر خلية ثم «لصق»' : 'تم النسخ — اختر خلية ثم «لصق»'); }
  function pasteAt() { if (!clip) return toast('لا يوجد شيء منسوخ'); const s = sh(); snap(); const dr = act.r - clip.src.r1, dc = act.c - clip.src.c1;
    if (clip.cut) { for (let r = clip.src.r1; r <= clip.src.r2; r++) for (let c = clip.src.c1; c <= clip.src.c2; c++) delete s.cells[addr(r, c)]; }
    clip.cells.forEach((row, i) => row.forEach((x, j) => { const r = act.r + i, c = act.c + j; grow(r, c); delete s.cells[addr(r, c)]; if (x) { const y = JSON.parse(JSON.stringify(x)); if (String(y.v)[0] === '=') y.v = clip.cut ? y.v : shiftRefs(String(y.v), dr, dc); s.cells[addr(r, c)] = y; if (s.nr < r + 1) s.nr = r + 1; if (s.nc < c + 1) s.nc = c + 1; } }));
    if (clip.cut) clip = null; sel = { r1: act.r, c1: act.c, r2: act.r, c2: act.c }; changed(); LAB.event('paste'); }
  function structure(kind, at, n) {
    const s = sh(); snap(); const mv = v => n > 0 ? (v >= at ? v + n : v) : (v === at ? null : v > at ? v - 1 : v);
    const out = {}; Object.keys(s.cells).forEach(a => { const p = parseAddr(a); const nv = mv(kind === 'r' ? p.r : p.c); if (nv === null) return; out[kind === 'r' ? addr(nv, p.c) : addr(p.r, nv)] = s.cells[a]; });
    s.cells = out; S.sheets.forEach(w => Object.keys(w.cells).forEach(a => { const x = w.cells[a]; if (String(x.v)[0] === '=') x.v = adjustIns(String(x.v), kind, at, n); }));
    const i1 = kind === 'r' ? 0 : 1, i2 = i1 + 2;
    s.merges = s.merges.map(m => { const q = m.slice(); if (n > 0) { if (q[i1] >= at) q[i1]++; if (q[i2] >= at) q[i2]++; } else { if (q[i1] > at) q[i1]--; if (q[i2] >= at) q[i2]--; } return q[i2] < q[i1] ? null : q; }).filter(Boolean);
    if (kind === 'r') { s.nr = Math.max(10, s.nr + n); const h = {}; Object.keys(s.hidden).forEach(k => { const nv = mv(+k); if (nv !== null) h[nv] = 1; }); s.hidden = h; }
    else { s.nc = Math.max(6, s.nc + n); const w = {}; Object.keys(s.colW).forEach(k => { const nv = mv(+k); if (nv !== null) w[nv] = s.colW[k]; }); s.colW = w; }
    s.charts.forEach(ch => { const k1 = kind === 'r' ? 'r1' : 'c1', k2 = kind === 'r' ? 'r2' : 'c2'; if (n > 0) { if (ch.rng[k1] >= at) ch.rng[k1]++; if (ch.rng[k2] >= at) ch.rng[k2]++; } else { if (ch.rng[k1] > at) ch.rng[k1]--; if (ch.rng[k2] >= at && ch.rng[k2] > ch.rng[k1]) ch.rng[k2]--; } });
    build(); changed();
  }
  function region(s) { // النطاق المستخدم المحيط بالخلية النشطة
    if (sel.r1 !== sel.r2 || sel.c1 !== sel.c2) return Object.assign({}, sel);
    const has = (r, c) => { const x = s.cells[addr(r, c)]; return x && x.v !== ''; }; if (!has(act.r, act.c)) return null;
    let g = { r1: act.r, r2: act.r, c1: act.c, c2: act.c }, ch = true;
    const rowHas = (r, a, b) => { for (let c = a; c <= b; c++) if (has(r, c)) return true; return false; }, colHas = (c, a, b) => { for (let r = a; r <= b; r++) if (has(r, c)) return true; return false; };
    while (ch) { ch = false; if (g.r1 > 0 && rowHas(g.r1 - 1, g.c1 - 1 < 0 ? 0 : g.c1 - 1, g.c2 + 1)) { g.r1--; ch = true; } if (rowHas(g.r2 + 1, Math.max(0, g.c1 - 1), g.c2 + 1)) { g.r2++; ch = true; } if (g.c1 > 0 && colHas(g.c1 - 1, g.r1, g.r2)) { g.c1--; ch = true; } if (colHas(g.c2 + 1, g.r1, g.r2)) { g.c2++; ch = true; } }
    return g; }
  function sortSel(asc) {
    const s = sh(); const g = region(s); if (!g || g.r2 - g.r1 < 1) return toast('حدّد البيانات التي تريد ترتيبها');
    const key = Math.min(Math.max(act.c, g.c1), g.c2); let r0 = g.r1;
    const strHead = []; for (let c = g.c1; c <= g.c2; c++) strHead.push(val(S.cur, g.r1, c)); const body = []; for (let r = g.r1 + 1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) body.push(val(S.cur, r, c));
    const yearLike = v => typeof v === 'number' && Number.isInteger(v) && v >= 1900 && v <= 2100, hv = strHead.filter(v => v !== null), boldHead = Array.from({ length: g.c2 - g.c1 + 1 }, (_, j) => s.cells[addr(g.r1, g.c1 + j)]).some(x => x && x.b);
    if (body.some(v => typeof v === 'number') && (hv.every(v => typeof v === 'string') || boldHead || (hv.some(v => typeof v === 'string') && hv.filter(v => typeof v === 'number').every(yearLike) && hv.some(yearLike)))) r0 = g.r1 + 1;
    const rows = []; for (let r = r0; r <= g.r2; r++) { const cs = []; for (let c = g.c1; c <= g.c2; c++) { const x = s.cells[addr(r, c)]; cs.push(x ? JSON.parse(JSON.stringify(x)) : null); } rows.push({ r, cs, k: val(S.cur, r, key) }); }
    snap(); rows.sort((a, b) => { const x = a.k, y = b.k, c0 = cmpv(x, y); return (asc ? c0 : -c0) || a.r - b.r; });
    rows.forEach((o, i) => { const r = r0 + i; o.cs.forEach((x, j) => { const c = g.c1 + j; delete s.cells[addr(r, c)]; if (x) { if (String(x.v)[0] === '=') x.v = shiftRefs(String(x.v), r - o.r, 0); s.cells[addr(r, c)] = x; } }); });
    changed(); LAB.event('sort'); toast(asc ? '✔ تم الترتيب تصاعديًّا' : '✔ تم الترتيب تنازليًّا');
  }
  function filterDlg() {
    const s = sh(); const g = region(s); if (!g || g.r2 - g.r1 < 1) return toast('حدّد جدول البيانات أولًا');
    const cols = []; for (let c = g.c1; c <= g.c2; c++) cols.push([c, disp(val(S.cur, g.r1, c), null) || colName(c)]);
    LAB.modal(`<h2>⛛ تصفية البيانات</h2><div class="xl-fld"><label>العمود</label><select id="xfC" class="xl-sel" style="height:34px;font-size:14px">${cols.map(([c, n]) => `<option value="${c}">${esc(n)}</option>`).join('')}</select></div><div class="xl-fld"><label>الشرط</label><select id="xfO" class="xl-sel" style="height:34px;font-size:14px"><option value="=">يساوي</option><option value=">">أكبر من</option><option value="<">أصغر من</option><option value="has">يحتوي على</option></select></div><div class="xl-fld"><label>القيمة</label><input id="xfV" style="height:34px;border:1px solid #8a8886;padding:0 8px;font:15px Tajawal"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="pbtn" id="xfOk">تطبيق</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
    $('#xfOk').onclick = () => { const c = +$('#xfC').value, o = $('#xfO').value, v = $('#xfV').value.trim(); LAB.modal(); snap(); s.hidden = {}; const n = parseNum(v);
      for (let r = g.r1 + 1; r <= g.r2; r++) { const x = val(S.cur, r, c), t = typeof x === 'number' ? String(x) : String(x === null ? '' : disp(x, null)); let ok; if (o === 'has') ok = t.toLowerCase().includes(v.toLowerCase()); else if (o === '=') ok = n !== null && typeof x === 'number' ? x === n : t.toLowerCase() === v.toLowerCase(); else ok = typeof x === 'number' && n !== null && (o === '>' ? x > n : x < n); if (!ok) s.hidden[r] = 1; }
      changed(); LAB.event('filter'); toast('✔ تمت التصفية — الصفوف المخفية: ' + AR(Object.keys(s.hidden).length)); };
  }
  function autoSum(fn) {
    const s = sh(); snap(); const isN = (r, c) => typeof val(S.cur, r, c) === 'number';
    const put = (r, c, f) => { grow(r, c); setRaw(s, r, c, f); };
    const used = (r, c) => { const x = s.cells[addr(r, c)]; return x && x.v !== ''; };
    if (sel.r1 !== sel.r2 || sel.c1 !== sel.c2) {
      if (sel.c1 === sel.c2) { let r = sel.r2 + 1; while (used(r, sel.c1)) r++; put(r, sel.c1, `=${fn}(${rangeA1(sel)})`); selectCell(r, sel.c1); }
      else if (sel.r1 === sel.r2) { let c = sel.c2 + 1; while (used(sel.r1, c)) c++; put(sel.r1, c, `=${fn}(${rangeA1(sel)})`); selectCell(sel.r1, c); }
      else { let r = sel.r2 + 1, busy = true; while (busy) { busy = false; for (let c = sel.c1; c <= sel.c2; c++) if (used(r, c)) busy = true; if (busy) r++; } for (let c = sel.c1; c <= sel.c2; c++) put(r, c, `=${fn}(${rangeA1({ r1: sel.r1, c1: c, r2: sel.r2, c2: c })})`); selectCell(r, sel.c1); }
    } else {
      let r = act.r - 1; while (r >= 0 && isN(r, act.c)) r--;
      if (r < act.r - 1) put(act.r, act.c, `=${fn}(${addr(r + 1, act.c)}:${addr(act.r - 1, act.c)})`);
      else { let c = act.c - 1; while (c >= 0 && isN(act.r, c)) c--; if (c < act.c - 1) put(act.r, act.c, `=${fn}(${addr(act.r, c + 1)}:${addr(act.r, act.c - 1)})`); else { setRaw(s, act.r, act.c, `=${fn}()`); changed(); startEdit(); return; } }
    }
    changed(); LAB.event('autosum');
  }
  function chartDlg(type) {
    const g = Object.assign({}, sel); if (g.r1 === g.r2 && g.c1 === g.c2) return toast('حدّد الخلايا التي فيها البيانات أولًا (مع العناوين)');
    const nm = { bar: 'أعمدة', line: 'خطي', pie: 'دائري' }[type];
    LAB.modal(`<h2>${nm === 'أعمدة' ? '📊' : nm === 'خطي' ? '📈' : '🥧'} إدراج مخطط ${nm}</h2><p style="margin-top:0;font-size:14px">النطاق المحدد: <b dir="ltr">${rangeA1(g)}</b></p><div class="xl-fld"><label>عنوان المخطط</label><input id="xcT" style="height:36px;border:1px solid #8a8886;padding:0 10px;font:15px Tajawal" value="${esc(S.doc ? S.doc.name : sh().name)}"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="pbtn" id="xcOk">إدراج المخطط</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
    setTimeout(() => { const i = $('#xcT'); i && i.select(); }, 30);
    $('#xcOk').onclick = () => { const t = $('#xcT').value.trim(); LAB.modal(); const s = sh(); snap(); const n = s.charts.length;
      s.charts.push({ id: S.chartId++, type, title: t, rng: g, x: Math.max(0, (table ? table.offsetWidth : 900) - 400 - n * 26), y: 22 + (g.r2 + 2) * 24 + n * 22, w: 380, h: 250 }); changed(); LAB.event('chart:' + type); LAB.event('chart');
      setTimeout(() => { const c = $('#xCharts .xl-cht:last-child', inner); c && c.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, 60); };
  }
  const A = {
    paste: pasteAt, cut: () => copySel(true), copy: () => copySel(false),
    bold: () => { const x = sh().cells[addr(act.r, act.c)]; patch({ b: x && x.b ? '' : 1 }); }, italic: () => { const x = sh().cells[addr(act.r, act.c)]; patch({ i: x && x.i ? '' : 1 }); },
    fill: v => { patch({ bg: v }); const b = $('#xFill .xl-clr', W.body); if (v) b.style.background = v; }, fcolor: v => { patch({ c: v }); $('#xFont .xl-clr', W.body).style.background = v; },
    border: v => { snap(); const s = sh(); if (v === 'all' || v === 'none') eachSel((r, c) => { const x = getCell(s, r, c, true); if (v === 'all') x.bd = 1; else delete x.bd; }); else eachSel((r, c) => { if (r === sel.r1 || r === sel.r2 || c === sel.c1 || c === sel.c2) getCell(s, r, c, true).bd = 1; }); changed(); LAB.event('border'); },
    alR: () => patch({ al: 'right' }), alC: () => patch({ al: 'center' }), alL: () => patch({ al: 'left' }),
    merge: () => { const s = sh(); const m = mergeAt(s, act.r, act.c); snap(); if (m) s.merges = s.merges.filter(x => x !== m); else if (sel.r1 !== sel.r2 || sel.c1 !== sel.c2) { s.merges = s.merges.filter(x => x[2] < sel.r1 || x[0] > sel.r2 || x[3] < sel.c1 || x[1] > sel.c2); eachSel((r, c) => { if (r !== sel.r1 || c !== sel.c1) { const x = s.cells[addr(r, c)]; if (x) { x.v = ''; } } }); s.merges.push([sel.r1, sel.c1, sel.r2, sel.c2]); const x = getCell(s, sel.r1, sel.c1, true); x.al = 'center'; } else toast('حدّد أكثر من خلية للدمج'); changed(); LAB.event('merge'); },
    decUp: () => { const x = sh().cells[addr(act.r, act.c)] || {}; patch({ dec: Math.min(8, (x.dec != null ? x.dec : (x.nf ? 2 : 0)) + 1) }); }, decDn: () => { const x = sh().cells[addr(act.r, act.c)] || {}; patch({ dec: Math.max(0, (x.dec != null ? x.dec : (x.nf ? 2 : 0)) - 1) }); },
    insRow: () => structure('r', sel.r1, 1), insCol: () => structure('c', sel.c1, 1), delRow: () => { if (sel.r1 === 0 && sel.r2 >= sh().nr - 1) return; for (let i = sel.r2; i >= sel.r1; i--) structure('r', i, -1); selectCell(Math.min(act.r, sh().nr - 1), act.c); }, delCol: () => { for (let i = sel.c2; i >= sel.c1; i--) structure('c', i, -1); selectCell(act.r, Math.min(act.c, sh().nc - 1)); },
    colW: () => LAB.prompt2('عرض العمود (بالبكسل)', String(colW(act.c)), v => { const n = parseInt(D(v)); if (!n || n < 20 || n > 400) return toast('اكتب رقمًا بين ٢٠ و٤٠٠'); snap(); for (let c = sel.c1; c <= sel.c2; c++) sh().colW[c] = n; changed(); LAB.event('colw'); }),
    fitW: () => { for (let c = sel.c1; c <= sel.c2; c++) autoFit(c); LAB.event('colw'); },
    clear: () => { snap(); const s = sh(); eachSel((r, c) => { delete s.cells[addr(r, c)]; }); changed(); },
    undo: () => { if (!S.undo.length) return; S.redo.push(JSON.stringify({ sheets: S.sheets, cur: S.cur })); const o = JSON.parse(S.undo.pop()); S.sheets = o.sheets; S.cur = o.cur; build(); changed(); },
    redo: () => { if (!S.redo.length) return; S.undo.push(JSON.stringify({ sheets: S.sheets, cur: S.cur })); const o = JSON.parse(S.redo.pop()); S.sheets = o.sheets; S.cur = o.cur; build(); changed(); },
    extend: () => { extend = !extend; updateBar(); toast(extend ? 'تمديد التحديد مفعّل: اضغط الخلية الأولى ثم الأخيرة' : 'تم إيقاف تمديد التحديد'); },
    autosum: fn => autoSum(fn), sortA: () => sortSel(true), sortD: () => sortSel(false), filter: filterDlg, unfilter: () => { snap(); sh().hidden = {}; changed(); },
    addSheet: () => { commit(); snap(); let n = S.sheets.length + 1; while (S.sheets.some(x => x.name === 'ورقة' + n)) n++; S.sheets.push(newSheet('ورقة' + n)); S.cur = S.sheets.length - 1; build(); selectCell(0, 0); changed(); LAB.event('sheet:add'); },
    renSheet, save: () => save(), bsBack: () => bs(false), newBook: () => { if (S.dirty && !confirm('هل تريد بدء مصنف جديد؟ ستفقد التغييرات غير المحفوظة.')) return; S.sheets = [newSheet('ورقة1')]; S.cur = 0; S.doc = null; S.dirty = false; S.undo = []; build(); selectCell(0, 0); bs(false); changed(); S.dirty = false; setTitle(); },
    download: () => { const s = sh(); const u = usedRange(s); const rows = []; for (let r = 0; r <= u.r2; r++) { const row = []; for (let c = 0; c <= u.c2; c++) row.push('"' + disp(val(S.cur, r, c), s.cells[addr(r, c)]).replace(/"/g, '""') + '"'); rows.push(row.join(',')); } const nm = ($('#xFnm', W.body).value || 'مصنف').trim(); const a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + rows.join('\n')], { type: 'text/csv' })), download: nm + '.csv' }); document.body.appendChild(a); a.click(); a.remove(); },
  };
  function doAct(a, v) { if (editing) commit(); if (a.startsWith('chart:')) return chartDlg(a.slice(6)); const f = A[a]; if (f) f(v); }
  W.body.addEventListener('mousedown', e => { if (e.target.closest('.xl-b,.xl-dl,.xl-pal button,.xl-tabs button')) e.preventDefault(); if (!e.target.closest('.xl-dd,[data-dd]')) $$('.xl-dd', W.body).forEach(x => x.classList.remove('on')); });
  W.body.addEventListener('click', e => {
    const dd = e.target.closest('[data-dd]'); if (dd) { e.stopPropagation(); const d = $('#' + dd.dataset.dd, W.body), on = d.classList.contains('on'); $$('.xl-dd', W.body).forEach(x => x.classList.remove('on')); if (!on) d.classList.add('on'); return; }
    const b = e.target.closest('[data-act]'); if (!b) return; $$('.xl-dd', W.body).forEach(x => x.classList.remove('on')); if (b.dataset.act === 'renSheet') return; doAct(b.dataset.act, b.dataset.v);
  });
  $('#xNf', W.body).onchange = e => { if (editing) commit(); patch({ nf: e.target.value === 'gen' ? '' : e.target.value, dec: '' }); LAB.event('numfmt'); };
  $$('.xl-tabs button', W.body).forEach(b => b.onclick = () => { if (b.dataset.t === 'file') return bs(true); $$('.xl-tabs button', W.body).forEach(x => x.classList.toggle('on', x === b)); $$('.xl-rib', W.body).forEach(r => r.style.display = r.dataset.r === b.dataset.t ? '' : 'none'); LAB.event('tab:' + b.dataset.t); });
  function bs(on) { const b = $('#xBs', W.body); b.classList.toggle('on', !!on); if (on) { commit(); const i = $('#xFnm', W.body); i.value = S.doc ? S.doc.name : 'مصنف1'; setTimeout(() => { i.focus(); i.select(); }, 50); LAB.event('file'); } }
  function save() { const nm = $('#xFnm', W.body).value.trim().replace(/[\/:*?"<>|]/g, ''); if (!nm) return toast('اكتب اسمًا للملف'); LAB.fs.save({ name: nm, ext: 'xlsx', app: 'sheet', sheets: JSON.parse(JSON.stringify(S.sheets)) }); S.doc = { name: nm }; S.dirty = false; persist(); setTitle(); bs(false); toast('✔ تم حفظ «' + nm + '» في المستندات'); LAB.beep(880, .1); LAB.check(); }
  W.onArg = f => loadFile(f);
  function loadFile(f) { const x = LAB.fs.get(f.name, 'xlsx'); if (!x || !x.sheets) return; if (S.dirty && !confirm('لم تحفظ التغييرات. هل تريد فتح الملف؟')) return; snap(); S.sheets = JSON.parse(JSON.stringify(x.sheets)); S.sheets.forEach(w => { w.nr = w.nr || 30; w.nc = w.nc || 12; w.hidden = w.hidden || {}; w.charts = w.charts || []; w.merges = w.merges || []; w.colW = w.colW || {}; }); S.cur = 0; S.doc = { name: x.name }; build(); selectCell(0, 0); S.cache = {}; paint(); S.dirty = false; persist(); setTitle(); LAB.check(); }
  W.paint = paint;
  W.onClose = () => { if (editing) commit(); if (S.dirty && S.doc === null && Object.keys(sh().cells).length && !confirm('لم تحفظ التغييرات. هل تريد إغلاق إكسل دون حفظ؟')) return false; if (S.dirty && S.doc && !confirm('لم تحفظ التغييرات. هل تريد إغلاق إكسل دون حفظ؟')) return false; W0 = null; };
  build(); if (file && file.sheets) loadFile(file); else selectCell(0, 0);
  setTimeout(() => { sink.focus({ preventScroll: true }); LAB.check(); }, 60);
}

/* ════════ واجهة التصحيح ════════ */
function allCells(si) {
  ensure(); const sh = S.sheets[si == null ? S.cur : si], k = si == null ? S.cur : si, out = [];
  Object.keys(sh.cells).forEach(a => { const x = sh.cells[a]; if (x.v === '' || x.v == null) return; const p = parseAddr(a), v = val(k, p.r, p.c), raw = String(x.v); out.push({ a, r: p.r, c: p.c, raw, val: v, num: typeof v === 'number', err: isErr(v), disp: disp(v, x), formula: raw[0] === '=' && raw.length > 1, fmt: { b: !!x.b, i: !!x.i, c: x.c || '', bg: x.bg || '', al: x.al || '', nf: x.nf || '', bd: !!x.bd } }); });
  return out;
}
function refsOf(raw) { const out = []; mapNonStr(raw, p => { p.replace(REFRE, (m, pre, ca, cl, ra, rn, cb, cl2, rb, rn2) => { const a = parseAddr(cl + rn), b = cl2 !== undefined ? parseAddr(cl2 + rn2) : a; out.push({ r1: Math.min(a.r, b.r), c1: Math.min(a.c, b.c), r2: Math.max(a.r, b.r), c2: Math.max(a.c, b.c) }); return m; }); return p; }); return out; }
LAB.sheet = {
  win: () => W0, dirty: () => !!(ensure() && S.dirty), doc: () => ensure().doc, saved: () => { ensure(); return !!S.doc && !S.dirty; },
  sheets: () => { ensure(); return S.sheets.map((s, i) => ({ name: s.name, cells: allCells(i), merges: s.merges.slice(), charts: s.charts.length, colW: Object.assign({}, s.colW) })); },
  cur: () => ensure().cur, cells: allCells,
  get: (a, si) => { ensure(); const p = parseAddr(a); if (!p) return null; const v = val(si == null ? S.cur : si, p.r, p.c); return isErr(v) ? v.err : v; },
  raw: (a, si) => { ensure(); const p = parseAddr(a); return p ? rawOf(S.sheets[si == null ? S.cur : si], p.r, p.c) : ''; },
  formulas: si => allCells(si).filter(x => x.formula).map(x => { const m = x.raw.slice(1).toUpperCase().match(/[A-Z][A-Z0-9.]*(?=\()/g) || []; return Object.assign({ fns: m, refs: refsOf(x.raw), ok: !x.err }, x); }),
  charts: () => { ensure(); const out = []; S.sheets.forEach((s, i) => s.charts.forEach(ch => { const d = chartData(i, ch.rng); out.push({ sheet: i, type: ch.type, title: ch.title, rng: ch.rng, a1: rangeA1(ch.rng), cats: d.cats, series: d.series }); })); return out; },
  merges: si => { ensure(); return S.sheets[si == null ? S.cur : si].merges.slice(); },
  hiddenRows: si => { ensure(); return Object.keys(S.sheets[si == null ? S.cur : si].hidden).length; },
  numRange: (g, si) => { ensure(); const out = []; for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) out.push(val(si == null ? S.cur : si, r, c)); return out; },
  addr, colName, parseAddr, parseRange, rangeA1, engine: { shiftRefs, adjustIns, parseF, FN_NAMES },
};


/* أدوات مساعدة تستعملها المشاريع في التصحيح */
const isYear = v => typeof v === 'number' && v >= 2018 && v <= 2022 && Number.isInteger(v);
LAB.sheet.util = {
  main() { ensure(); let b = 0, m = -1; S.sheets.forEach((s, i) => { const n = Object.keys(s.cells).length; if (n > m) { m = n; b = i; } }); return b; },
  defaultName: n => /^(ورقة|Sheet)\s*\d*$/i.test(n || ''),
  isYear,
  headerRow(si, minText, minBelow) { // صف عناوين: نصوص متجاورة وتحتها بيانات
    const yl = v => typeof v === 'number' && Number.isInteger(v) && v >= 1900 && v <= 2100; const cs = allCells(si).filter(x => !x.formula && !x.err && (!x.num || yl(x.val))), rows = {}; cs.forEach(x => (rows[x.r] = rows[x.r] || []).push(x));
    const all = allCells(si);
    for (const r of Object.keys(rows).map(Number).sort((a, b) => a - b)) { const h = rows[r]; if (h.length < minText) continue; const cols = h.map(x => x.c); let below = 0; for (let k = r + 1; k <= r + 40; k++) { const n = all.filter(x => x.r === k && cols.includes(x.c)).length; if (n >= Math.min(minText, 3)) below++; } if (below >= minBelow) return { r, cols }; }
    return null;
  },
  numCols(si, min) { const cnt = {}; allCells(si).forEach(x => { if (x.num && !x.formula) cnt[x.c] = (cnt[x.c] || 0) + 1; }); return Object.keys(cnt).filter(c => cnt[c] >= min).length; },
  textCount(si) { return allCells(si).filter(x => !x.formula && !x.num && !x.err).length; },
  numCount(si) { return allCells(si).filter(x => x.num && !x.formula).length; },
  fnCount(fn, minCells, si) { // صيغ صحيحة تستعمل الدالة على نطاق من الأرقام (ليس عناوين سنوات)
    const sis = si == null ? S.sheets.map((_, i) => i) : [si]; let n = 0;
    sis.forEach(i => allCells(i).filter(x => x.formula && !x.err && x.num).forEach(x => { const fns = (x.raw.slice(1).toUpperCase().match(/[A-Z][A-Z0-9.]*(?=\()/g) || []); if (!fns.includes(fn)) return; const ok = refsOf(x.raw).some(g => { const v = LAB.sheet.numRange(g, i); const nums = v.filter(q => typeof q === 'number'); return nums.length >= minCells && nums.length >= v.filter(q => q !== null).length - 0 && !nums.every(isYear); }); if (ok) n++; }));
    return n;
  },
  fnKinds(si) { const k = new Set(); allCells(si).forEach(x => { if (x.formula && !x.err) (x.raw.slice(1).toUpperCase().match(/[A-Z][A-Z0-9.]*(?=\()/g) || []).forEach(f => k.add(f)); }); return k; },
  formatted(si) { return allCells(si).some(x => x.fmt.b || x.fmt.bg || x.fmt.c || x.fmt.bd); },
  years(si) { const ys = allCells(si).filter(x => x.num && !x.formula && isYear(x.val)); const byR = {}, byC = {}; ys.forEach(x => { (byR[x.r] = byR[x.r] || new Set()).add(x.val); (byC[x.c] = byC[x.c] || new Set()).add(x.val); }); return Math.max(0, ...Object.values(byR).map(s => s.size), ...Object.values(byC).map(s => s.size)); },
  yearCells(si) { return new Set(allCells(si).filter(x => x.num && !x.formula && isYear(x.val)).map(x => x.a)); },
};

LAB.registerApp('sheet', { n: 'Excel', ar: 'مايكروسوفت إكسل', ic: 'X', c: '#217346', w: 880, h: 690, open: openSheet, css: `
.xlw{background:#f3f2f1}
.xl-tabs{display:flex;gap:2px;background:#217346;padding:0 8px;height:30px;align-items:flex-end;flex:none}
.xl-tabs button{border:0;background:none;color:#fff;font-size:13px;padding:5px 14px;border-radius:4px 4px 0 0}
.xl-tabs button.on{background:#f3f2f1;color:#217346;font-weight:700}.xl-tabs button.file{background:#185c37}
.xl-rib{background:#f3f2f1;border-bottom:1px solid #d6d4d2;display:flex;align-items:stretch;padding:4px 6px;height:92px;flex:none;overflow:visible;position:relative;z-index:30}
.xl-g{display:flex;flex-direction:column;align-items:center;padding:0 7px;border-left:1px solid #d6d4d2}
.xl-gin{flex:1;display:flex;gap:4px;align-items:center}.xl-gn{font-size:11px;color:#605e5c;padding-top:2px}
.xl-col{display:flex;flex-direction:column;gap:3px}.xl-row{display:flex;gap:2px;align-items:flex-start}
.xl-b{min-width:44px;height:36px;border:1px solid transparent;border-radius:3px;background:none;font-size:11px;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;padding:0 3px;color:#252423;position:relative;line-height:1.15}
.xl-b .xl-i{font-size:15px;line-height:1.1}.xl-b .xl-l{font-size:10.5px;white-space:nowrap}
.xl-b:hover{background:#e1dfdd;border-color:#c8c6c4}.xl-b.on{background:#c6dfd0;border-color:#8fbfa3}
.xl-clr{width:14px;height:3px;position:absolute;bottom:1px;left:50%;margin-left:-7px}
.xl-sel{height:26px;border:1px solid #c8c6c4;border-radius:2px;background:#fff;font-family:inherit;font-size:12px}
.xl-ddw{position:relative}.xl-dd{position:absolute;top:100%;right:0;background:#fff;border:1px solid #c8c6c4;box-shadow:0 6px 18px #0003;padding:8px;z-index:60;display:none;min-width:150px;font-size:12px;text-align:right;color:#222}
.xl-dd.on{display:block}.xl-pal{display:grid;grid-template-columns:repeat(6,22px);gap:4px;margin:6px 0}.xl-pal button{width:22px;height:22px;border:1px solid #0002;border-radius:3px}.xl-pal button:hover{outline:2px solid #217346}
.xl-dl{display:block;width:100%;text-align:right;border:0;background:none;padding:7px;border-radius:3px;font-size:12px}.xl-dl:hover{background:#e1dfdd}
.xl-fb{display:flex;align-items:center;gap:6px;padding:3px 6px;background:#fff;border-bottom:1px solid #d6d4d2;flex:none}
.xl-nb{width:84px;height:26px;border:1px solid #c8c6c4;text-align:center;font:13px Tajawal,sans-serif;direction:ltr}
.xl-fxl{font:italic 700 14px serif;color:#217346;padding:0 4px}.xl-fx{flex:1;height:26px;border:1px solid #c8c6c4;padding:0 8px;font:14px Tajawal,sans-serif}
.xl-grid{flex:1;min-height:0;overflow:auto;background:#fff;position:relative;outline:none;direction:rtl}
.xl-inner{position:relative;display:inline-block;min-width:100%;min-height:100%;vertical-align:top}
table.xl-t{border-collapse:collapse;table-layout:fixed;direction:rtl;font:13px Tajawal,sans-serif;background:#fff}
.xl-t td{border:1px solid #d9d9d9;height:24px;padding:0 5px;overflow:hidden;white-space:nowrap;text-overflow:clip;cursor:cell;user-select:none;-webkit-user-select:none;max-width:0}
.xl-t th{background:#eaeaea;border:1px solid #c6c6c6;font-weight:500;font-size:12px;color:#444;position:sticky;z-index:3;user-select:none;-webkit-user-select:none;height:22px;padding:0}
.xl-t thead th{top:0}.xl-t .xl-rh{right:0;z-index:2;text-align:center;cursor:pointer}.xl-t .xl-corner{right:0;z-index:4;cursor:pointer}
.xl-t th.on{background:#cfe3d6;color:#185c37;font-weight:700}
.xl-t th.xl-colh{cursor:pointer;position:sticky}.xl-rz{position:absolute;left:-3px;top:0;bottom:0;width:7px;cursor:col-resize;z-index:5}
.xl-t td.xl-sel{box-shadow:inset 0 0 0 100px rgba(33,115,70,.15)}
.xl-t td.xl-act{outline:2px solid #217346;outline-offset:-2px;box-shadow:none}
.xl-t td.xl-err{color:#c00000}
.xl-sink{position:absolute;right:0;top:0;width:1px;height:1px;opacity:0;border:0;padding:0;pointer-events:none}
.xl-fh{position:absolute;width:8px;height:8px;background:#217346;border:1px solid #fff;cursor:crosshair;z-index:6;display:none;touch-action:none}
.xl-ed{position:absolute;z-index:8;border:2px solid #217346;background:#fff;font:13px Tajawal,sans-serif;padding:0 4px;outline:none;box-sizing:border-box}
.xl-sb{height:28px;flex:none;background:#f3f2f1;border-top:1px solid #d6d4d2;display:flex;align-items:center;gap:4px;padding:0 8px;font-size:12px;color:#444}
.xl-tabs2{display:flex;gap:2px}.xl-st{height:24px;border:1px solid #c6c6c6;border-top:0;background:#e6e6e6;padding:0 14px;font-size:12px;border-radius:0 0 4px 4px}
.xl-st.on{background:#fff;color:#185c37;font-weight:700;border-bottom:3px solid #217346}.xl-pen{font-size:11px;margin-right:4px;cursor:pointer}
.xl-add{width:26px;height:24px;border:1px solid #c6c6c6;background:#fff;border-radius:50%;font-weight:700;color:#217346}
.xl-cht{position:absolute;background:#fff;border:1px solid #9aa;box-shadow:0 3px 12px #0003;z-index:7;border-radius:3px}
.xl-chh{height:22px;background:#e9efe9;border-bottom:1px solid #cdd;display:flex;justify-content:space-between;align-items:center;padding:0 6px;font-size:11px;cursor:move;touch-action:none}
.xl-chh button{border:0;background:none;font-size:11px;padding:0 3px}.xl-chb{overflow:hidden}.xl-chb svg{display:block;font-family:Tajawal,sans-serif}
.xl-chr{position:absolute;right:0;bottom:0;width:14px;height:14px;cursor:nwse-resize;background:linear-gradient(135deg,transparent 50%,#217346 50%);touch-action:none}
.xl-bs{position:absolute;inset:0;display:none;z-index:70;background:#fff}.xl-bs.on{display:flex}
.xl-bsnav{width:190px;background:#217346;color:#fff;padding:12px 0}.xl-bsnav button{display:block;width:100%;border:0;background:none;color:#fff;text-align:right;padding:12px 22px;font-size:15px}.xl-bsnav button:hover,.xl-bsnav button.on{background:#ffffff26}
.xl-bsm{flex:1;padding:30px 40px;overflow:auto}.xl-bsm h2{margin:0 0 20px;font-weight:400;font-size:30px}
.xl-fld{display:flex;flex-direction:column;gap:6px;max-width:420px;margin-bottom:14px;font-size:14px}.xl-fld input{height:36px;border:1px solid #8a8886;padding:0 10px;font:15px Tajawal,sans-serif}
.xl-ro{padding:8px 10px;background:#f3f2f1;border-radius:4px}
.xl-pb{height:38px;border:0;border-radius:4px;background:#217346;color:#fff;padding:0 22px;font-size:15px;font-weight:700}.xl-sbtn{height:38px;border:1px solid #8a8886;border-radius:4px;background:#fff;color:#222;padding:0 18px;font-size:14px}
` });
})();
