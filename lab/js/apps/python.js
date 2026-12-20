/* تطبيق «بايثون» (PyCharm) — محرر وتشغيل بايثون بمحرك Skulpt المحلي
   تصميم: أ. فهد الشيخي */
(function () {
const { $, $$, el } = LAB;
const KW = new Set('and as assert break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield'.split(' '));
const BI = new Set('print input int float str len range list dict set tuple abs sum min max round open type bool sorted enumerate zip map append'.split(' '));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const TOK = /(#[^\n]*)|("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;
function hl(t) {
  let o = '', i = 0, m, prev = '';
  TOK.lastIndex = 0;
  while ((m = TOK.exec(t))) {
    o += esc(t.slice(i, m.index)); i = m.index + m[0].length;
    const s = esc(m[0]);
    if (m[1]) o += `<i class="py-pc">${s}</i>`;
    else if (m[2]) o += `<i class="py-ps">${s}</i>`;
    else if (m[3]) o += `<i class="py-pn">${s}</i>`;
    else if (KW.has(m[4])) { o += `<i class="py-pk">${s}</i>`; prev = m[4]; continue; }
    else if (prev === 'def' || prev === 'class') o += `<i class="py-pf">${s}</i>`;
    else if (BI.has(m[4])) o += `<i class="py-pb">${s}</i>`;
    else o += s;
    prev = '';
  }
  return o + esc(t.slice(i));
}
const split = n => { const k = n.lastIndexOf('.'); return k > 0 ? [n.slice(0, k), n.slice(k + 1).toLowerCase()] : [n, '']; };
const fl = () => LAB.fs.list().filter(f => f.ext && f.ext !== 'folder' && !f.folder && (f.app === 'python' || f.ext === 'py' || f.ext === 'txt'));
const fname = f => f.name + '.' + f.ext;
const find = full => { const [n, e] = split(full.replace(/^\.\//, '')); return LAB.fs.list().find(f => f.name === n && f.ext === e && !f.folder); };
function putText(f, text) { const L = LAB.fs.list(), i = L.findIndex(x => x.name === f.name && x.ext === f.ext && (x.folder || '') === (f.folder || '')); if (i < 0) return; L[i].text = text; L[i].t = Date.now(); LAB.fs.put(L); }
function createFile(full, text) { const [n, e] = split(full); const f = { name: n, ext: e || 'py', app: 'python', text: text || '', t: Date.now() }; const L = LAB.fs.list(); L.push(f); LAB.fs.put(L); return f; }

/* ── محرك Skulpt ── */
let skReady = null;
const loadSk = () => skReady || (skReady = LAB.loadScript('lib/skulpt/skulpt.min.js').then(() => LAB.loadScript('lib/skulpt/skulpt-stdlib.js')).then(() => {
  const Sk = window.Sk, VF = { cur: null }; Sk.inBrowser = false;
  Sk.builtins.open = new Sk.builtin.func(function (fn, mode, b) {
    const n = Sk.ffi.remapToJs(fn), m = mode ? Sk.ffi.remapToJs(mode) : 'r', v = VF.cur;
    if (v) { if (m[0] === 'w') v.write(n, '', 1); else if (m[0] === 'a') { if (!v.has(n)) v.write(n, '', 1); } else if (!v.has(n)) throw new Sk.builtin.IOError("[Errno 2] No such file or directory: '" + n + "'"); }
    return new Sk.builtin.file(fn, mode || new Sk.builtin.str('r'), b);
  });
  Sk.PYVF = VF; return Sk;
}));

let queue = Promise.resolve();
const enqueue = fn => { const p = queue.then(fn, fn); queue = p.catch(() => {}); return p; };
let canvasRec = null, patched = false;
function patchCanvas() {
  if (patched) return; patched = true;
  const P = CanvasRenderingContext2D.prototype, S = P.stroke, F = P.fill;
  P.stroke = function () { if (canvasRec && this.canvas.dataset.pyrec !== 'x' && canvasRec.ok(this.canvas)) canvasRec.lines.push({ c: String(this.strokeStyle), w: this.lineWidth }); return S.apply(this, arguments); };
  P.fill = function () { if (canvasRec && canvasRec.ok(this.canvas)) canvasRec.fills.push(String(this.fillStyle)); return F.apply(this, arguments); };
}
function fmtErr(e, file) {
  let s = (e && e.toString) ? e.toString() : String(e);
  if (/STOPPED/.test(s)) return 'KeyboardInterrupt';
  let line = e && e.traceback && e.traceback[0] ? e.traceback[0].lineno : 0;
  const m = s.match(/^(.*?)(?: on line (\d+))?$/s); let msg = m ? m[1] : s; if (m && m[2]) line = +m[2];
  if (/^ExternalError: /.test(msg)) msg = msg.replace(/^ExternalError: /, '');
  if (/TimeLimitError|Program exceeded run time limit/.test(s)) msg = 'TimeoutError: البرنامج استغرق وقتًا طويلًا (حلقة لا نهائية؟)';
  return 'Traceback (most recent call last):\n  File "' + file + '", line ' + (line || '?') + ', in <module>\n' + msg;
}
/* تنفيذ شيفرة: opt = {out, err, input(prompt)->Promise<string>, vfs, turtleDiv, limit, stopped(), file} */
function exec(code, opt) {
  return loadSk().then(Sk => {
    const rec = { lines: [], fills: [], ok: c => true };
    const vfs = opt.vfs; Sk.PYVF.cur = vfs;
    const read = x => { x = String(x).replace(/^\.\//, ''); if (vfs && vfs.has(x)) return vfs.read(x); if (Sk.builtinFiles && Sk.builtinFiles.files[x] !== undefined) return Sk.builtinFiles.files[x]; throw new Error("File not found: '" + x + "'"); };
    Sk.configure({ output: opt.out, read, __future__: Sk.python3, inputfunTakesPrompt: true, inputfun: p => opt.input(p), yieldLimit: 200, execLimit: opt.limit || null,
      filewrite: (f, s) => { vfs.write(f.name, (vfs.read(f.name) || '') + Sk.ffi.remapToJs(s)); } });
    Sk.inBrowser = false;
    if (opt.turtleDiv) { Sk.TurtleGraphics = { target: opt.turtleDiv, width: opt.turtleDiv.clientWidth || 340, height: opt.turtleDiv.clientHeight || 300 }; rec.ok = c => opt.turtleDiv.contains(c) && c !== opt.turtleDiv.lastElementChild; } else delete Sk.TurtleGraphics;
    patchCanvas(); canvasRec = rec;
    const res = { ok: true, err: '', globals: null, turtle: rec };
    return Sk.misceval.asyncToPromise(() => Sk.importMainWithBody('<stdin>', false, code, true), { '*': () => { if (opt.stopped && opt.stopped()) throw new Error('STOPPED'); } })
      .then(m => { res.globals = m.$d; }, e => { res.ok = false; res.err = fmtErr(e, opt.file || 'main.py'); res.errLine = +((res.err.match(/line (\d+)/) || [])[1]) || 0; })
      .then(() => { canvasRec = null; Sk.PYVF.cur = null; return res; });
  });
}
function jsGlobals(Sk, d) {
  const o = {}; if (!d) return o;
  for (const k in d) { if (k.startsWith('__')) continue; try { const v = d[k]; if (v && (v instanceof Sk.builtin.func || v instanceof Sk.builtin.module || v.sk$object === undefined && v.tp$call)) continue; o[k] = Sk.ffi.remapToJs(v); } catch (e) {} }
  return o;
}

const PY = LAB.python = {
  watchers: {}, cache: {}, runs: 0, okRuns: 0, lastOut: '', lastErr: '', lastOk: false, lastFile: '', written: {}, turtle: { lines: 0, colors: [], shapes: 0 }, inputs: 0, win: null,
  files() { const o = {}; fl().forEach(f => o[fname(f)] = f.text || ''); return o; },
  text(n) { const f = find(n); return f ? f.text || '' : ''; },
  pyFiles() { return fl().filter(f => f.ext === 'py'); },
  txtFiles() { return fl().filter(f => f.ext === 'txt'); },
  /* تشغيل شيفرة بمدخلات مجهّزة دون تغيير واجهة المستخدم. opts: {files:{اسم:نص}, turtle:true} */
  runTest(code, inputs, opts) {
    opts = opts || {}; inputs = (inputs || []).slice();
    return enqueue(async () => {
      const Sk = await loadSk(); let out = '', consumed = 0; const files = Object.assign({}, PY.files(), opts.files || {}), wrote = {};
      const vfs = { has: n => files[n.replace(/^\.\//, '')] !== undefined, read: n => files[n.replace(/^\.\//, '')], write: (n, s, create) => { files[n] = s; wrote[n] = s; } };
      let div = null; if (opts.turtle || /turtle/.test(code)) { div = el('div'); div.style.cssText = 'position:fixed;left:-2000px;top:0;width:340px;height:300px'; document.body.appendChild(div); }
      const r = await exec(code, { out: t => out += t, input: p => { out += p; if (!inputs.length) return Promise.reject(new Sk.builtin.EOFError('EOF when reading a line')); consumed++; const v = String(inputs.shift()); out += v + '\n'; return Promise.resolve(v); }, vfs, turtleDiv: div, limit: opts.limit || 3000, file: 'test.py' });
      if (div) div.remove();
      const lines = r.turtle.lines;
      return { out, ok: r.ok, err: r.err, consumed, globals: jsGlobals(Sk, r.globals), files: wrote, turtle: { lines: lines.length, colors: [...new Set(lines.map(l => l.c))], shapes: r.turtle.fills.length } };
    });
  },
  /* مدقّق غير متزامن يُعاد تشغيله عند كل تعديل: النتيجة في PY.cache[id] */
  watch(id, fn) { this.watchers[id] = fn; schedule(); },
  reset() { this.watchers = {}; this.cache = {}; this.runs = this.okRuns = this.inputs = 0; this.lastOut = this.lastErr = this.lastFile = ''; this.lastOk = false; this.written = {}; this.turtle = { lines: 0, colors: [], shapes: 0 }; },
  info() { return { files: this.files(), lastOut: this.lastOut, lastErr: this.lastErr, lastFile: this.lastFile, ok: this.lastOk, runs: this.runs, okRuns: this.okRuns, turtle: this.turtle, written: Object.keys(this.written), cache: this.cache }; },
};
let wt = 0, gen = 0;
function schedule() { if (!Object.keys(PY.watchers).length) return; clearTimeout(wt); wt = setTimeout(async () => { const g = ++gen; const W = PY.watchers; for (const id in W) { let v; try { v = await W[id](PY); } catch (e) { console.error(e); v = null; } if (g !== gen) return; PY.cache[id] = v; } LAB.check(); }, 450); }
const _put = LAB.fs.put; LAB.fs.put = function (L) { const r = _put.call(this, L); schedule(); return r; };

/* ── الواجهة ── */
LAB.registerApp('python', { n: 'PyCharm', ar: 'بايثون — PyCharm', ic: '🐍', c: '#21d789', w: 880, h: 690,
  css: `.py-w{direction:ltr;font-family:'JetBrains Mono',Consolas,'Courier New',monospace;background:#2b2d30;color:#bcbec4;flex:1;display:flex;flex-direction:column;min-height:0;font-size:13px}
.py-w *{box-sizing:border-box}
.py-menu{display:flex;gap:2px;background:#2b2d30;padding:2px 6px;border-bottom:1px solid #1e1f22;font:12px Arial,sans-serif;flex:none}
.py-menu span{padding:3px 8px;border-radius:4px;cursor:default}.py-menu span:hover{background:#393b40}
.py-tool{display:flex;align-items:center;gap:6px;padding:4px 8px;background:#2b2d30;border-bottom:1px solid #1e1f22;flex:none;font:12px Arial,sans-serif}
.py-tool button{background:#393b40;color:#dfe1e5;border:1px solid #4e5157;border-radius:5px;padding:4px 10px;cursor:pointer;font:12px Arial,sans-serif;min-height:26px}
.py-tool button:hover{background:#4e5157}.py-tool .run{background:#2d6a3e;border-color:#3d8a50;color:#fff;font-weight:700;padding:4px 14px}.py-tool .run:hover{background:#3a8250}.py-tool .stop{color:#ff6b68}.py-tool .stop[disabled]{opacity:.35;cursor:default}
.py-cfg{background:#1e1f22;border:1px solid #4e5157;border-radius:5px;padding:4px 10px;color:#dfe1e5;min-width:110px}
.py-main{flex:1;display:flex;min-height:0}
.py-tree{width:190px;flex:none;background:#2b2d30;border-right:1px solid #1e1f22;overflow:auto;font:12px Arial,sans-serif;display:flex;flex-direction:column}
.py-tree h4{margin:0;padding:6px 8px;font-size:11px;color:#8a8d94;font-weight:600;letter-spacing:.3px}
.py-tree .tr{padding:4px 8px 4px 18px;cursor:pointer;display:flex;gap:6px;align-items:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:26px}
.py-tree .tr:hover{background:#393b40}.py-tree .tr.on{background:#2e436e;color:#fff}.py-tree .root{padding-left:8px;font-weight:700;color:#dfe1e5}.py-tree .ind{padding-left:30px}
.py-tree .tact{display:flex;gap:4px;padding:6px 8px;margin-top:auto;border-top:1px solid #1e1f22}.py-tree .tact button{flex:1;background:#393b40;color:#dfe1e5;border:1px solid #4e5157;border-radius:5px;padding:5px 2px;font:11px Arial,sans-serif;cursor:pointer;min-height:28px}.py-tree .tact button:hover{background:#4e5157}
.py-col{flex:1;display:flex;flex-direction:column;min-width:0;position:relative}
.py-tabs{display:flex;background:#2b2d30;border-bottom:1px solid #1e1f22;flex:none;overflow-x:auto;min-height:30px;font:12px Arial,sans-serif}
.py-tabs .tb{padding:6px 10px;cursor:pointer;border-bottom:2px solid transparent;display:flex;gap:8px;align-items:center;white-space:nowrap;color:#9da0a8}
.py-tabs .tb.on{background:#1e1f22;color:#dfe1e5;border-bottom-color:#3574f0}.py-tabs .tb b{font-weight:400;opacity:.6;padding:0 3px}.py-tabs .tb b:hover{opacity:1;background:#4e5157;border-radius:3px}
.py-ed{flex:1;display:flex;background:#1e1f22;min-height:0;position:relative;overflow:hidden}
.py-gut{width:46px;flex:none;background:#1e1f22;color:#6f737a;text-align:right;padding:8px 8px 8px 0;overflow:hidden;line-height:20px;font-size:13px;border-right:1px solid #2b2d30;user-select:none;white-space:pre}
.py-gut .er{color:#ff6b68;font-weight:700}
.py-cw{flex:1;position:relative;overflow:hidden}
.py-cw pre,.py-cw textarea{position:absolute;left:0;top:0;margin:0;padding:8px 12px;font:13px/20px 'JetBrains Mono',Consolas,'Courier New',monospace;tab-size:4;white-space:pre;border:0;letter-spacing:0}
.py-cw pre{pointer-events:none;color:#bcbec4;min-width:100%}
.py-cw textarea{width:100%;height:100%;background:transparent;color:transparent;caret-color:#fff;resize:none;outline:none;overflow:auto;direction:ltr;text-align:left;-webkit-text-fill-color:transparent}
.py-cw textarea.plain{-webkit-text-fill-color:#bcbec4;color:#bcbec4}
.py-cw textarea::selection{background:#214283;-webkit-text-fill-color:transparent}
.py-cw i{font-style:normal}.py-pk{color:#cf8e6d}.py-ps{color:#6aab73}.py-pc{color:#7a7e85;font-style:italic!important}.py-pn{color:#2aacb8}.py-pf{color:#56a8f5}.py-pb{color:#8888c6}
.py-empty{flex:1;display:flex;align-items:center;justify-content:center;color:#6f737a;font:14px Tajawal,Arial,sans-serif;direction:rtl}
.py-run{height:240px;flex:none;display:flex;flex-direction:column;border-top:2px solid #1e1f22;background:#1e1f22}
.py-run .rh{display:flex;align-items:center;gap:8px;background:#2b2d30;padding:3px 8px;font:12px Arial,sans-serif;color:#dfe1e5;flex:none}
.py-run .rh b{margin-left:auto;cursor:pointer;opacity:.7;padding:0 6px}
.py-run .rh .rt{background:#1e1f22;padding:3px 10px;border-bottom:2px solid #3574f0}
.py-out{flex:1;overflow:auto;padding:6px 10px;font:13px/1.5 'JetBrains Mono',Consolas,'Courier New',monospace;white-space:pre-wrap;word-break:break-all;color:#bcbec4;cursor:text}
.py-out .e{color:#ff6b68}.py-out .g{color:#6f737a}.py-out .i{color:#6aab73}
.py-out input{background:transparent;border:0;outline:0;color:#6aab73;font:inherit;padding:0;margin:0;width:2ch;caret-color:#fff;border-bottom:1px solid #4e5157}
.py-status{display:flex;gap:14px;padding:2px 10px;background:#2b2d30;border-top:1px solid #1e1f22;font:11px Arial,sans-serif;color:#9da0a8;flex:none}
.py-turtle{position:absolute;right:14px;top:44px;width:372px;height:348px;background:#fff;border-radius:6px;box-shadow:0 8px 30px #000a;display:none;flex-direction:column;overflow:hidden;z-index:6;border:1px solid #888}
.py-turtle.on{display:flex}.py-turtle .th{background:#e8e8e8;color:#222;font:12px Arial,sans-serif;padding:4px 8px;display:flex;justify-content:space-between;flex:none}.py-turtle .th b{cursor:pointer;padding:0 6px}
.py-turtle .tv{flex:1;position:relative;background:#fff;overflow:hidden}` ,
  open(W, arg) {
    PY.win = W; W.title.textContent = 'MyProject — PyCharm';
    W.body.innerHTML = `<div class="py-w">
<div class="py-menu"><span>File</span><span>Edit</span><span>View</span><span>Code</span><span>Run</span><span>Tools</span><span>Help</span></div>
<div class="py-tool"><span class="py-cfg" id="pyCfg">main</span><button class="run" id="pyRun" title="تشغيل (Shift+F10)">▶ Run</button><button class="stop" id="pyStop" disabled title="إيقاف">■ Stop</button><button id="pySave" title="حفظ (Ctrl+S)">💾 Save</button></div>
<div class="py-main"><div class="py-tree" id="pyTree"></div>
<div class="py-col"><div class="py-tabs" id="pyTabs"></div><div class="py-ed" id="pyEd"></div>
<div class="py-run" id="pyRunP"><div class="rh"><span style="color:#6aab73">▶</span><span class="rt" id="pyRT">Run</span><b id="pyClr" title="مسح">🗑</b></div><div class="py-out" id="pyOut"></div></div>
<div class="py-turtle" id="pyTurtle"><div class="th"><span>Python Turtle Graphics</span><b id="pyTx">✕</b></div><div class="tv" id="pyTv"></div></div></div></div>
<div class="py-status"><span id="pyStat">Python 3.12</span><span id="pyPos">1:1</span><span>UTF-8</span></div></div>`;
    const B = W.body, tree = $('#pyTree', B), tabs = $('#pyTabs', B), edBox = $('#pyEd', B), out = $('#pyOut', B), turt = $('#pyTurtle', B), tv = $('#pyTv', B);
    let tabsOpen = [], cur = null, stopFlag = false, running = false, ta = null, pre = null, gut = null, errLine = 0;
    const key = f => f.name + '.' + f.ext;
    const FI = f => f.ext === 'py' ? '🐍' : '📄';
    if (!PY.pyFiles().length && !fl().length) createFile('main.py', '# MyProject — main.py\n');
    const renderTree = () => {
      const L = fl().sort((a, b) => (a.ext === 'py' ? 0 : 1) - (b.ext === 'py' ? 0 : 1) || a.name.localeCompare(b.name));
      tree.innerHTML = `<h4>Project</h4><div class="tr root">📁 MyProject</div>` + L.map(f => `<div class="tr ind${cur && key(cur) === key(f) ? ' on' : ''}" data-k="${key(f)}">${FI(f)} ${key(f)}</div>`).join('') + `<div class="tact"><button id="pyNewPy">+ Python File</button><button id="pyNewTxt">+ File (txt)</button><button id="pyDel" title="حذف الملف المحدد">🗑</button></div>`;
      $$('.tr[data-k]', tree).forEach(d => d.onclick = () => openTab(find(d.dataset.k)));
      $('#pyNewPy', tree).onclick = () => newFile('py'); $('#pyNewTxt', tree).onclick = () => newFile('txt');
      $('#pyDel', tree).onclick = () => { if (!cur) return; const k = key(cur); LAB.modal(`<h2>حذف «${k}»؟</h2><div style="display:flex;gap:8px;margin-top:12px"><button class="pbtn" id="pyDy">حذف</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`); $('#pyDy').onclick = () => { LAB.modal(); const L2 = LAB.fs.list().filter(x => !(x.name === cur.name && x.ext === cur.ext && !x.folder)); tabsOpen = tabsOpen.filter(t => t !== k); cur = null; LAB.fs.put(L2); const n = tabsOpen[tabsOpen.length - 1]; if (n && find(n)) openTab(find(n)); else renderAll(); }; };
      $('#pyCfg', B).textContent = cur && cur.ext === 'py' ? cur.name : (PY.pyFiles()[0] ? PY.pyFiles()[0].name : 'main');
    };
    const newFile = ext => LAB.prompt2(ext === 'py' ? 'New Python file — اسم الملف' : 'New File — اسم الملف (مثال: data.txt)', ext === 'py' ? 'main2' : 'data.txt', nm => { if (!nm) return; let full = nm; if (!/\.[A-Za-z0-9]+$/.test(full)) full += '.' + ext; if (find(full)) return LAB.toast('يوجد ملف بهذا الاسم'); const f = createFile(full, ''); LAB.event('pynew'); openTab(f); });
    const renderTabs = () => { tabs.innerHTML = tabsOpen.map(k => `<div class="tb${cur && key(cur) === k ? ' on' : ''}" data-k="${k}">${k.endsWith('.py') ? '🐍' : '📄'} ${k}<b data-x="${k}">✕</b></div>`).join(''); $$('.tb', tabs).forEach(d => d.onclick = e => { const x = e.target.closest('[data-x]'); if (x) { tabsOpen = tabsOpen.filter(t => t !== x.dataset.x); if (cur && key(cur) === x.dataset.x) { const n = tabsOpen[tabsOpen.length - 1]; cur = n ? find(n) : null; } renderAll(); } else openTab(find(d.dataset.k)); }); };
    const syncGut = () => { const n = (ta.value.match(/\n/g) || []).length + 1; let s = ''; for (let i = 1; i <= Math.max(n, 30); i++) s += (i === errLine ? `<span class="er">${i}</span>` : i) + '\n'; gut.innerHTML = s; gut.scrollTop = ta.scrollTop; };
    const draw = () => { const isPy = cur && cur.ext === 'py'; pre.innerHTML = isPy ? hl(ta.value) + '\n' : ''; ta.classList.toggle('plain', !isPy); pre.style.transform = `translate(${-ta.scrollLeft}px,${-ta.scrollTop}px)`; syncGut(); const p = ta.value.slice(0, ta.selectionStart).split('\n'); $('#pyPos', B).textContent = p.length + ':' + (p[p.length - 1].length + 1); };
    const buildEd = () => {
      edBox.innerHTML = '';
      if (!cur) { edBox.innerHTML = '<div class="py-empty">افتح ملفًا من شجرة المشروع (Project) أو أنشئ ملفًا جديدًا</div>'; ta = pre = gut = null; return; }
      gut = el('div', { class: 'py-gut' }); const cw = el('div', { class: 'py-cw' }); pre = el('pre'); ta = el('textarea', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', wrap: 'off', 'aria-label': 'code editor' });
      cw.append(pre, ta); edBox.append(gut, cw); ta.value = cur.text || ''; errLine = 0; draw();
      ta.oninput = () => { errLine = 0; putText(cur, ta.value); cur.text = ta.value; draw(); LAB.python.dirty = 1; };
      ta.onscroll = draw; ta.onkeyup = ta.onclick = draw;
      ta.onkeydown = e => {
        const s = ta.selectionStart, en = ta.selectionEnd, v = ta.value;
        const ins = t => { if (!document.execCommand('insertText', false, t)) { ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')); } };
        if (e.key === 'Tab') { e.preventDefault(); if (s === en && !e.shiftKey) return ins('    ');
          const a = v.lastIndexOf('\n', s - 1) + 1, seg = v.slice(a, en), nv = e.shiftKey ? seg.replace(/^ {1,4}/gm, '') : seg.replace(/^/gm, '    ');
          ta.setSelectionRange(a, en); ins(nv); ta.setSelectionRange(a, a + nv.length); return; }
        if (e.key === 'Enter' && !e.ctrlKey && !e.shiftKey && cur.ext === 'py') { e.preventDefault(); const ls = v.lastIndexOf('\n', s - 1) + 1, line = v.slice(ls, s), ind = line.match(/^ */)[0]; return ins('\n' + ind + (/:\s*(#.*)?$/.test(line.trimEnd()) && line.trim() ? '    ' : '')); }
        if (e.key === 'Backspace' && s === en && s > 3) { const ls = v.lastIndexOf('\n', s - 1) + 1, bef = v.slice(ls, s); if (bef.length >= 4 && /^ +$/.test(bef) && bef.length % 4 === 0) { e.preventDefault(); ta.setSelectionRange(s - 4, s); return ins(''); } }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); doSave(); }
        if (e.shiftKey && e.key === 'F10') { e.preventDefault(); run(); }
      };
    };
    const renderAll = () => { renderTree(); renderTabs(); buildEd(); };
    function openTab(f) { if (!f) return; const k = key(f); if (!tabsOpen.includes(k)) tabsOpen.push(k); cur = f; renderAll(); setTimeout(() => ta && ta.focus(), 20); }
    const doSave = () => { if (cur && ta) { putText(cur, ta.value); } LAB.event('pysave'); LAB.toast('✔ تم حفظ الملف'); };
    $('#pySave', B).onclick = doSave;
    W.onArg = f => { if (f && f.name) openTab(find(f.name + '.' + f.ext) || f); };
    W.showTab = () => {};
    /* ── التشغيل ── */
    const wr = (t, cls) => { const sp = el('span'); if (cls) sp.className = cls; sp.textContent = t; out.appendChild(sp); out.scrollTop = out.scrollHeight; return sp; };
    const uiInput = p => new Promise((ok, no) => {
      if (p) wr(p); const i = el('input', { type: 'text', 'aria-label': 'console input' }); out.appendChild(i); i.focus(); out.scrollTop = out.scrollHeight;
      i.oninput = () => { i.style.width = Math.max(2, i.value.length + 1) + 'ch'; };
      i.onkeydown = e => { if (e.key === 'Enter') { const v = i.value; i.replaceWith(el('span', { class: 'i' }, esc(v))); wr('\n'); PY.inputs++; ok(v); } else if (e.key === 'c' && e.ctrlKey) { i.remove(); no(new Error('STOPPED')); } };
    });
    out.onclick = () => { const i = $('input', out); if (i) i.focus(); };
    const vfs = { has: n => !!find(n), read: n => (find(n) || {}).text || '', write: (n, s, create) => { let f = find(n); if (!f) f = createFile(n, s); else putText(f, s); PY.written[n] = 1; renderTree(); } };
    const run = () => {
      if (running) return; const f = cur && cur.ext === 'py' ? cur : PY.pyFiles()[0]; if (!f) return LAB.toast('اختر ملف بايثون (.py) لتشغيله');
      if (cur && ta) putText(cur, ta.value); const code = (find(key(f)) || f).text || '';
      running = true; stopFlag = false; $('#pyStop', B).disabled = false; $('#pyRun', B).disabled = true; out.innerHTML = ''; $('#pyRT', B).textContent = 'Run: ' + f.name; errLine = 0;
      wr('python ' + key(f) + '\n', 'g'); PY.lastFile = key(f);
      const useT = /turtle/.test(code); tv.innerHTML = ''; turt.classList.toggle('on', useT);
      let buf = ''; const d0 = Date.now();
      return enqueue(() => exec(code, { out: t => { buf += t; wr(t); }, input: uiInput, vfs, turtleDiv: useT ? tv : null, stopped: () => stopFlag, file: key(f) })).then(r => {
        PY.runs++; PY.lastOut = buf; PY.lastOk = r.ok; PY.lastErr = r.err;
        if (r.ok) PY.okRuns++;
        if (useT) { const ln = r.turtle.lines; PY.turtle = { lines: ln.length, colors: [...new Set(ln.map(l => l.c))], shapes: r.turtle.fills.length }; }
        if (!r.ok) { if (r.err === 'KeyboardInterrupt') wr('\nKeyboardInterrupt\n', 'e'); else { wr((buf && !buf.endsWith('\n') ? '\n' : '') + r.err + '\n', 'e'); errLine = r.errLine; if (ta) draw(); } }
        wr('\nProcess finished with exit code ' + (r.ok ? 0 : 1) + '\n', 'g');
        running = false; $('#pyStop', B).disabled = true; $('#pyRun', B).disabled = false; LAB.event('pyrun'); if (r.ok) LAB.event('pyrun:ok'); LAB.check(); schedule();
      });
    };
    $('#pyRun', B).onclick = run;
    $('#pyStop', B).onclick = () => { stopFlag = true; const i = $('input', out); if (i) i.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', ctrlKey: true })); };
    $('#pyClr', B).onclick = () => { out.innerHTML = ''; };
    $('#pyTx', B).onclick = () => turt.classList.remove('on');
    const first = (arg && arg.name && find(arg.name + '.' + arg.ext)) || PY.pyFiles()[0];
    renderAll(); if (first) openTab(first);
    wr('Run / Console - press Run to start the program\n', 'g');
    loadSk().then(() => { $('#pyStat', B).textContent = 'Python 3 (Skulpt)'; schedule(); });
    W.onClose = () => { if (cur && ta) putText(cur, ta.value); PY.win = null; return true; };
    PY.run = run; PY.openFile = n => openTab(find(n));
  } });
})();
