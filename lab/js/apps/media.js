/* تطبيقات الوسائط: محرر الصور (صور مايكروسوفت) + مسجل الصوت + أوداسيتي — محرك صوت مشترك LAB.AE
   واجهات: LAB.media  LAB.recorder  LAB.audio */
(function () {
const { $, $$, el, AR } = LAB;
const toast = LAB.toast;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FS = () => LAB.files;
const SR = 8000, MAXREC = 20;
const fmt = s => { s = Math.max(0, s); const m = Math.floor(s / 60), r = s - m * 60; return AR(String(m).padStart(2, '0') + ':' + r.toFixed(1).padStart(4, '0')); };
const hasApp = a => !!(LAB.P && LAB.P.apps && LAB.P.apps.includes(a));
let AC = null;

/* ════════ محرك الصوت المشترك ════════ */
function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const AE = LAB.AE = {
  SR, MAXREC,
  ctx() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } },
  wavURL(d, sr) {
    sr = sr || SR; const n = d.length, b = new Uint8Array(44 + n * 2), v = new DataView(b.buffer);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) { const x = Math.max(-1, Math.min(1, d[i])); v.setInt16(44 + i * 2, x < 0 ? x * 32768 : x * 32767, true); }
    let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192));
    return 'data:audio/wav;base64,' + btoa(s);
  },
  parse(url) {
    try {
      const bin = atob(url.slice(url.indexOf(',') + 1)), b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
      const v = new DataView(b.buffer); let o = 12, sr = SR;
      while (o + 8 < b.length) { const id = String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]), sz = v.getUint32(o + 4, true); if (id === 'fmt ') sr = v.getUint32(o + 12, true); if (id === 'data') { const n = Math.floor(Math.min(sz, b.length - o - 8) / 2), d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = v.getInt16(o + 8 + i * 2, true) / 32768; return d; } o += 8 + sz; }
    } catch (e) {}
    return new Float32Array(0);
  },
  synth(kind, secs) {
    const n = Math.floor(SR * secs), d = new Float32Array(n), R = rng(kind.length * 977 + 13), TP = Math.PI * 2;
    if (kind === 'voice') { let t = 0; while (t < n) { const len = Math.floor(SR * (.12 + R() * .16)), f = 110 + R() * 110, amp = .35 + R() * .3; for (let i = 0; i < len && t + i < n; i++) { const e = Math.sin(Math.PI * i / len), x = i / SR; let s = 0; for (let h = 1; h <= 5; h++) s += Math.sin(TP * f * h * x * (1 + .04 * Math.sin(x * 9))) / h; d[t + i] = s * e * amp * .5; } t += len + Math.floor(SR * (.03 + R() * .09)); if (R() < .2) t += Math.floor(SR * .2); } }
    else if (kind === 'birds') { let t = 0; while (t < n) { const len = Math.floor(SR * (.08 + R() * .1)), f0 = 1500 + R() * 1500, sw = 800 + R() * 1200; for (let i = 0; i < len && t + i < n; i++) { const e = Math.sin(Math.PI * i / len), x = i / len; d[t + i] = Math.sin(TP * (f0 * x + sw * x * x / 2) * len / SR) * e * .35; } t += len + Math.floor(SR * (.05 + R() * .35)); } }
    else if (kind === 'water') { let a = 0, b = 0; for (let i = 0; i < n; i++) { const w = R() * 2 - 1; a += (w - a) * .08; b += (a - b) * .2; d[i] = b * 1.4 * (.6 + .4 * Math.sin(TP * .7 * i / SR)); } }
    else if (kind === 'wind') { let a = 0; for (let i = 0; i < n; i++) { a += ((R() * 2 - 1) - a) * .02; d[i] = a * 5 * (.5 + .5 * Math.sin(TP * .35 * i / SR)); } }
    else if (kind === 'music') { const nt = [262, 294, 330, 392, 330, 294, 262, 196, 262, 330, 392, 440, 392, 330, 294, 262]; const ns = Math.floor(n / nt.length); for (let k = 0; k < nt.length; k++) for (let i = 0; i < ns && k * ns + i < n; i++) { const e = Math.min(1, i / 200) * Math.exp(-i / (ns * .8)); d[k * ns + i] = (Math.sin(TP * nt[k] * i / SR) + .4 * Math.sin(TP * nt[k] * 2 * i / SR)) * e * .3; } }
    else { for (let i = 0; i < n; i++) d[i] = Math.sin(TP * 440 * i / SR) * .3; }
    return d;
  },
  mix(tracks) { let n = 0; tracks.forEach(t => { if (!t.mute) n = Math.max(n, t.data.length); }); const o = new Float32Array(n); tracks.forEach(t => { if (t.mute) return; const g = t.gain == null ? 1 : t.gain; for (let i = 0; i < t.data.length; i++) o[i] += t.data[i] * g; }); for (let i = 0; i < n; i++) o[i] = Math.max(-1, Math.min(1, o[i])); return o; },
  play(data, o) {
    o = o || {}; const from = o.from || 0, n0 = Math.min(data.length, Math.floor(from * SR)), n1 = Math.min(data.length, o.to == null ? data.length : Math.floor(o.to * SR)), len = n1 - n0;
    if (len <= 0) { o.onEnd && setTimeout(o.onEnd, 0); return { stop() {}, pos() { return from; }, dur: 0 }; }
    const ac = AE.ctx(); let src = null, done = false; const t0 = performance.now();
    if (ac) { try { const b = ac.createBuffer(1, len, SR); b.getChannelData(0).set(data.subarray(n0, n1)); src = ac.createBufferSource(); src.buffer = b; const g = ac.createGain(); g.gain.value = o.gain == null ? 1 : o.gain; src.connect(g); g.connect(ac.destination); src.start(); } catch (e) {} }
    const tm = setTimeout(() => { if (!done) { done = true; o.onEnd && o.onEnd(); } }, len / SR * 1000 + 30);
    LAB.event('audio:played');
    return { stop() { if (done) return; done = true; clearTimeout(tm); try { src && src.stop(); } catch (e) {} }, pos() { return from + Math.min(len / SR, (performance.now() - t0) / 1000); }, dur: len / SR };
  },
  /* تسجيل: ميكروفون حقيقي إن أُذن، وإلا بديل محاكى */
  async startRec() {
    const st = { chunks: [], real: false, level: 0, t0: performance.now() };
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw 0;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), ac = AE.ctx(); if (!ac || !ac.createScriptProcessor) throw 0;
      const src = ac.createMediaStreamSource(stream), pr = ac.createScriptProcessor(4096, 1, 1), z = ac.createGain(); z.gain.value = 0;
      pr.onaudioprocess = e => { const d = e.inputBuffer.getChannelData(0); st.chunks.push(new Float32Array(d)); let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * d[i]; st.level = Math.sqrt(s / (d.length / 4)); };
      src.connect(pr); pr.connect(z); z.connect(ac.destination); Object.assign(st, { real: true, stream, pr, src, z, sr: ac.sampleRate });
    } catch (e) { st.real = false; st.fake = setInterval(() => { st.level = .05 + Math.random() * .25; }, 90); }
    st.t0 = performance.now(); return st;
  },
  stopRec(st) {
    const secs = Math.min(MAXREC, (performance.now() - st.t0) / 1000); let d;
    if (st.real) { try { st.pr.disconnect(); st.src.disconnect(); st.stream.getTracks().forEach(t => t.stop()); } catch (e) {} let n = 0; st.chunks.forEach(c => n += c.length); const all = new Float32Array(n); let o = 0; st.chunks.forEach(c => { all.set(c, o); o += c.length; }); const r = st.sr / SR, m = Math.min(Math.floor(n / r), SR * MAXREC); d = new Float32Array(m); for (let i = 0; i < m; i++) { let s = 0, c = 0; for (let k = Math.floor(i * r); k < Math.floor((i + 1) * r) && k < n; k++) { s += all[k]; c++; } d[i] = c ? s / c : 0; } if (m < SR * .3) d = AE.synth('voice', Math.max(.6, secs)); }
    else { clearInterval(st.fake); d = AE.synth('voice', Math.max(.6, secs)); }
    return d;
  },
  /* رسم الشكل الموجي */
  draw(cv, data, o) {
    o = o || {}; const g = cv.getContext('2d'), w = cv.width, h = cv.height, dur = o.dur || (data.length / SR) || 1;
    g.fillStyle = o.bg || '#fff'; g.fillRect(0, 0, w, h);
    if (o.sel) { g.fillStyle = o.selc || '#c9d9f5'; g.fillRect(o.sel[0] / dur * w, 0, (o.sel[1] - o.sel[0]) / dur * w, h); }
    g.strokeStyle = '#d5d9de'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    g.fillStyle = o.fg || '#2b6cc4'; const per = data.length / w;
    for (let x = 0; x < w; x++) { let mn = 0, mx = 0; const a = Math.floor(x * per), b = Math.min(data.length, Math.max(a + 1, Math.floor((x + 1) * per))); for (let i = a; i < b; i++) { const v = data[i]; if (v < mn) mn = v; if (v > mx) mx = v; } g.fillRect(x, h / 2 - mx * h / 2 * .92, 1, Math.max(1, (mx - mn) * h / 2 * .92)); }
    if (o.pos != null) { g.fillStyle = '#d32f2f'; g.fillRect(Math.min(w - 2, o.pos / dur * w), 0, 2, h); }
  },
};

/* ملفات الصوت في نظام الملفات */
const isAudio = f => f && ['wav', 'mp3', 'm4a'].includes(f.ext) && f.src && !f.bin;
const audioFiles = () => (FS() ? FS().live().filter(isAudio) : []);
function saveAudio(opt) { /* {name, ext, data, app, from, loc, folder, extra} */
  const F = FS(), it = F.add(Object.assign({ name: opt.name, ext: opt.ext, app: opt.app, src: AE.wavURL(opt.data), dur: +(opt.data.length / SR).toFixed(2), from: opt.from, loc: opt.loc || 'docs', folder: opt.folder || '' }, opt.extra || {}));
  return it;
}
function pickAudio(title, cb, exts) {
  const L = audioFiles().filter(f => !exts || exts.includes(f.ext));
  LAB.modal(`<h2>${title}</h2>${L.length ? `<div class="mdl">${L.map((f, i) => `<button class="sbtn mdi" data-i="${i}">🎵 ${esc(f.name)}.${f.ext} <small>${AR(f.dur || 0)} ث</small></button>`).join('')}</div>` : '<p>لا توجد ملفات صوتية في المستندات بعد.</p>'}<div style="text-align:left;margin-top:10px"><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
  $$('.mdi', $('#mbox')).forEach(b => b.onclick = () => { LAB.modal(); cb(L[+b.dataset.i]); });
}
function saveDialog(title, defName, exts, cb, folderDef) {
  LAB.modal(`<h2>${title}</h2><div class="fld" style="max-width:none"><label>اسم الملف</label><input id="svN" class="p2" value="${esc(defName)}"></div>${exts.length > 1 ? `<div class="fld" style="max-width:none"><label>نوع الملف</label><select id="svE" class="p2">${exts.map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select></div>` : ''}<div class="fld" style="max-width:none"><label>مكان الحفظ</label>${FS().destSelect('svD', folderDef)}</div><div style="display:flex;gap:8px;margin-top:12px"><button class="pbtn" id="svOk">حفظ</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
  $('#svOk').onclick = () => { const nm = $('#svN').value.trim().replace(/[\\/:*?"<>|]/g, ''); if (!nm) return toast('اكتب اسمًا للملف'); const e = exts.length > 1 ? $('#svE').value : exts[0][0], d = FS().destOf('svD'); LAB.modal(); cb(nm, e, d); };
}

/* ════════ مسجل الصوت (Voice Recorder) ════════ */
LAB.recorder = { win: () => LAB.wins.recorder || null, info() { const A = audioFiles(), R = A.filter(f => f.from === 'recorder'); return { files: A.length, recs: R.length, trimmed: R.some(f => f.trimmed), played: !!LAB.seen['audio:played'], dur: R.length ? Math.max.apply(null, R.map(f => f.dur || 0)) : 0 }; } };
LAB.registerApp('recorder', { n: 'مسجل الصوت', ar: 'مسجل الصوت (Voice Recorder)', ic: '🎙️', c: '#8a3ab8', w: 700, h: 500, css: `
.md-bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:6px 8px 6px 26px;background:#f3f3f3;border-bottom:1px solid #d6d4d2}
.md-bar .tb{height:32px;min-width:34px;border:1px solid #c8c6c4;border-radius:4px;background:#fff;font-size:13px;padding:0 10px;font-family:inherit}
.md-bar .tb:hover{background:#e6f0fa}.md-bar .tb.on{background:#cde6f7;border-color:#0078d4}.md-bar .tb:disabled{opacity:.45;cursor:default}
.vr{display:flex;flex:1;min-height:0}
.vr-list{width:210px;background:#f7f8fa;border-left:1px solid #e5e7ea;overflow:auto;padding:6px}
.vr-list .it{padding:8px 10px;border-radius:8px;font-size:13px;cursor:pointer;margin-bottom:3px}.vr-list .it small{display:block;color:#667}
.vr-list .it:hover{background:#e6f0fa}.vr-list .it.on{background:#dbe9f7;font-weight:700}
.vr-main{flex:1;display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px;min-width:0}
.vr-main canvas{width:100%;max-width:430px;height:120px;border:1px solid #d5d9de;border-radius:8px;background:#fff;touch-action:none;cursor:col-resize}
.vr-time{font:800 34px/1 Tajawal,sans-serif;color:#222;direction:ltr}
.vr-mic{width:84px;height:84px;border-radius:50%;border:0;background:#d32f2f;color:#fff;font-size:34px;box-shadow:0 4px 14px #d32f2f66}
.vr-mic.on{animation:vrp 1s infinite}@keyframes vrp{50%{box-shadow:0 0 0 14px #d32f2f33}}
.vr-meter{width:100%;max-width:430px;height:8px;background:#e6e9ec;border-radius:6px;overflow:hidden}.vr-meter i{display:block;height:100%;width:0;background:#2e9e5b;transition:width .1s}
.vr-note{font-size:12px;color:#667;text-align:center}
.mdl{display:flex;flex-direction:column;gap:6px;max-height:300px;overflow:auto}.mdi{text-align:right}
`, open(W, file) {
  W.body.innerHTML = `<div class="md-bar"><button class="tb" data-a="play">▶ تشغيل</button><button class="tb" data-a="trim">✂️ قص</button><button class="tb" data-a="save">💾 حفظ نسخة</button><button class="tb" data-a="ren">✏️ إعادة تسمية</button><button class="tb" data-a="del">🗑️ حذف</button></div>
  <div class="vr"><div class="vr-list"></div><div class="vr-main"><div class="vr-time" id="vrT">٠٠:٠٠٫٠</div><canvas width="860" height="240"></canvas><div class="vr-meter"><i id="vrL"></i></div><button class="vr-mic" id="vrMic" title="تسجيل (الميكروفون)">🎤</button><div class="vr-note" id="vrN">اضغط على الميكروفون للبدء بالتسجيل، ثم اضغط «إيقاف التسجيل».</div></div></div>`;
  const cv = $('canvas', W.body); let cur = null, data = new Float32Array(0), sel = null, rec = null, tm = null, pl = null, raf = 0, dirty = false;
  const list = () => audioFiles().filter(f => f.from === 'recorder' || f.app === 'recorder' || f === cur);
  const draw = (pos) => AE.draw(cv, data, { sel, pos, dur: Math.max(1, data.length / SR) });
  function refresh() {
    const L = list(), S = $('.vr-list', W.body);
    S.innerHTML = L.length ? L.map((f, i) => `<div class="it ${cur && f.name === cur.name && f.ext === cur.ext ? 'on' : ''}" data-i="${i}">🎵 ${esc(f.name)}<small>${AR(f.dur || 0)} ثانية · .${f.ext}</small></div>`).join('') : '<div style="padding:14px;color:#889;font-size:13px">لا توجد تسجيلات بعد.</div>';
    $$('.it', S).forEach(d => d.onclick = () => load(L[+d.dataset.i]));
    $('#vrT', W.body).textContent = fmt(data.length / SR); draw();
    $$('[data-a]', W.body).forEach(b => { if (['play', 'trim', 'save', 'ren', 'del'].includes(b.dataset.a)) b.disabled = !cur && !(dirty && data.length); });
  }
  function load(f) { stopPlay(); cur = f; data = f ? AE.parse(f.src) : new Float32Array(0); sel = null; dirty = false; refresh(); if (f) W.title.textContent = f.name + ' - مسجل الصوت'; }
  function stopPlay() { if (pl) { pl.stop(); pl = null; } cancelAnimationFrame(raf); $('[data-a=play]', W.body).textContent = '▶ تشغيل'; draw(); }
  function doPlay() {
    if (pl) return stopPlay(); if (!data.length) return;
    const a = sel ? sel[0] : 0, b = sel ? sel[1] : null; $('[data-a=play]', W.body).textContent = '⏸ إيقاف مؤقت';
    pl = AE.play(data, { from: a, to: b, onEnd: () => { pl = null; stopPlay(); } }); LAB.event('audio:played');
    const loop = () => { if (!pl) return; draw(pl.pos()); $('#vrT', W.body).textContent = fmt(pl.pos()); raf = requestAnimationFrame(loop); }; loop();
  }
  const mic = $('#vrMic', W.body);
  mic.onclick = async () => {
    if (rec) { clearInterval(tm); const d = AE.stopRec(rec); rec = null; mic.classList.remove('on'); mic.textContent = '🎤'; $('#vrL', W.body).style.width = '0'; $('#vrN', W.body).textContent = 'تم حفظ التسجيل تلقائيًّا في «المستندات ‹ تسجيلات الصوت».';
      FS().ensureFolder('docs', 'تسجيلات الصوت'); const n = list().filter(f => f.from === 'recorder').length + 1; const it = saveAudio({ name: 'تسجيل (' + AR(n) + ')', ext: 'wav', data: d, app: 'recorder', from: 'recorder', folder: 'تسجيلات الصوت' }); LAB.event('rec:stop'); load(it); LAB.check(); return; }
    stopPlay(); mic.disabled = true; rec = await AE.startRec(); mic.disabled = false; mic.classList.add('on'); mic.textContent = '⏹'; LAB.event('rec:start');
    $('#vrN', W.body).textContent = rec.real ? 'جارٍ التسجيل… تحدّث بوضوح ثم اضغط «إيقاف التسجيل».' : 'جارٍ التسجيل (ميكروفون تجريبي لعدم توفر ميكروفون) — اضغط «إيقاف التسجيل».';
    tm = setInterval(() => { const s = (performance.now() - rec.t0) / 1000; $('#vrT', W.body).textContent = fmt(s); $('#vrL', W.body).style.width = Math.min(100, rec.level * 260) + '%'; if (s >= MAXREC) mic.onclick(); }, 100);
  };
  const pos = e => { const r = cv.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (data.length / SR); };
  let dr = null; cv.addEventListener('pointerdown', e => { if (!data.length) return; dr = pos(e); sel = [dr, dr]; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
  cv.addEventListener('pointermove', e => { if (dr == null) return; const p = pos(e); sel = [Math.min(dr, p), Math.max(dr, p)]; draw(); });
  cv.addEventListener('pointerup', () => { dr = null; if (sel && sel[1] - sel[0] < .05) sel = null; draw(); });
  $$('[data-a]', W.body).forEach(b => b.onclick = () => {
    const a = b.dataset.a;
    if (a === 'play') return doPlay();
    if (a === 'trim') { if (!sel) return toast('اسحب على الشكل الموجي لتحديد الجزء الذي تريد الاحتفاظ به ثم اضغط «قص»'); stopPlay(); data = data.slice(Math.floor(sel[0] * SR), Math.floor(sel[1] * SR)); sel = null; dirty = true; LAB.event('rec:trim'); refresh(); return toast('✂️ تم قص المقطع — احفظ نسخة منه'); }
    if (a === 'save') { saveDialog('💾 حفظ نسخة من المقطع', (cur ? cur.name : 'مقطعي') + ' - مقصوص', [['wav', 'ملف صوتي WAV (‎*.wav)'], ['mp3', 'ملف صوتي MP3 (‎*.mp3)']], (nm, ext, d) => { const it = saveAudio({ name: nm, ext, data, app: 'recorder', from: 'recorder', loc: d.loc, folder: d.folder, extra: { trimmed: dirty ? 1 : 0 } }); LAB.event('rec:save'); toast('✔ تم حفظ «' + it.name + '»'); load(it); }, 'تسجيلات الصوت'); return; }
    if (a === 'ren' && cur) return LAB.prompt2('الاسم الجديد', cur.name, nm => { if (!nm) return; FS().rename(cur, nm); cur = FS().live().find(f => f.name === nm && f.ext === cur.ext) || cur; refresh(); });
    if (a === 'del' && cur) { FS().del(cur); LAB.event('delete'); load(null); data = new Float32Array(0); refresh(); }
  });
  W.onArg = f => { if (isAudio(f)) { load(f); setTimeout(doPlay, 80); } };
  W.onClose = () => { if (rec) { clearInterval(tm); AE.stopRec(rec); rec = null; } stopPlay(); };
  refresh(); if (file && isAudio(file)) { load(file); } else { const L = list(); if (L.length) load(L[L.length - 1]); }
} });

/* ════════ أوداسيتي ════════ */
let AU = null;
LAB.audio = { win: () => LAB.wins.audio || null, info() { const s = AU ? { tracks: AU.tracks.length } : { tracks: 0 }; const A = audioFiles(); return Object.assign(s, { mp3: A.filter(f => f.ext === 'mp3' && f.from === 'audio'), proj: FS() ? FS().live().filter(f => f.ext === 'aup3') : [], files: A }); } };
LAB.registerApp('audio', { n: 'Audacity', ar: 'برنامج أوداسيتي (Audacity)', ic: '🎚️', c: '#e8590c', w: 840, h: 600, css: `
.au{background:#2a2e36;color:#e8eaed}
.au-menu{display:flex;background:#1e2127;padding:0 6px 0 26px;position:relative;font-size:13px}
.au-menu>button{border:0;background:none;color:#e8eaed;padding:7px 14px;font-size:13px;font-family:inherit}.au-menu>button:hover,.au-menu>button.on{background:#3a3f4a}
.au-dd{position:absolute;top:100%;background:#fff;color:#222;border-radius:4px;box-shadow:0 8px 24px #0006;min-width:230px;z-index:60;padding:4px 0;display:none}
.au-dd.on{display:block}.au-dd button{display:block;width:100%;text-align:right;border:0;background:none;padding:7px 14px;font-size:13px;font-family:inherit;color:#222}.au-dd button:hover{background:#dbe9f7}.au-dd hr{border:0;border-top:1px solid #ddd;margin:4px 0}.au-dd button:disabled{color:#aaa}
.au-tool{display:flex;align-items:center;gap:6px;background:#383d48;padding:6px 10px 6px 26px;flex-wrap:wrap}
.au-tool .ab{width:38px;height:34px;border:1px solid #1e2127;border-radius:6px;background:#4b5160;color:#fff;font-size:17px}.au-tool .ab:hover{background:#5d6577}.au-tool .ab.rec{color:#ff5252}.au-tool .ab.on{background:#2e7d4f}
.au-tool label{font-size:12px;color:#c9cdd4;display:flex;align-items:center;gap:6px}
.au-tool input[type=range]{width:90px}
.au-trk{flex:1;overflow:auto;background:#1a1d23;padding:6px}
.au-t{display:flex;margin-bottom:6px;background:#242831;border-radius:4px;border:2px solid transparent}.au-t.on{border-color:#4aa3ff}
.au-th{width:130px;flex:none;padding:6px 8px;font-size:12px;border-left:1px solid #14161b;display:flex;flex-direction:column;gap:5px}
.au-th b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.au-th button{border:1px solid #1e2127;background:#4b5160;color:#fff;border-radius:4px;font-size:11px;padding:2px 6px}
.au-th input{width:100%}
.au-t canvas{flex:1;min-width:0;height:110px;touch-action:none;cursor:text}
.au-st{display:flex;gap:18px;background:#1e2127;padding:4px 12px;font-size:12px;color:#aab}
.au-empty{color:#889;text-align:center;padding:50px 10px;font-size:15px}
.au-dlg label{display:block;margin:8px 0 2px;font-size:13px}
`, open(W, file) {
  AU = { tracks: [], sel: null, cur: 0, hist: [], redo: [], clip: null, pl: null, rec: null, dirty: false, name: 'بلا عنوان', pos: 0, gain: 1 };
  W.body.classList.add('au');
  W.body.innerHTML = `<div class="au-menu"><button data-m="file">ملف (File)</button><button data-m="edit">تحرير (Edit)</button><button data-m="eff">تأثيرات (Effect)</button>
    <div class="au-dd" id="ddfile" style="right:6px"><button data-c="new">جديد (New)</button><button data-c="open">فتح (Open)…</button><button data-c="import">استيراد (Import) ◂ الصوت (Audio)…</button><hr><button data-c="saveas">حفظ المشروع (Save Project) ◂ حفظ المشروع باسم (Save Project As)…</button><hr><button data-c="mp3">تصدير (Export) ◂ تصدير كملف MP3 (Export as MP3)…</button><button data-c="wav">تصدير (Export) ◂ تصدير كملف WAV (Export as WAV)…</button></div>
    <div class="au-dd" id="ddedit" style="right:104px"><button data-c="undo">تراجع (Undo)</button><button data-c="redo">كرر (Redo)</button><hr><button data-c="cut">قص (Cut)</button><button data-c="copy">نسخ (Copy)</button><button data-c="paste">لصق (Paste)</button><button data-c="del">حذف (Delete)</button><hr><button data-c="all">تحديد الكل (Select All)</button></div>
    <div class="au-dd" id="ddeff" style="right:208px"><button data-c="fadein">التلاشي دخولًا (Fade In)</button><button data-c="fadeout">التلاشي خروجًا (Fade Out)</button><button data-c="speed">تغيير السرعة (Change Speed)…</button><button data-c="amp">تضخيم (Amplify)…</button><button data-c="rev">عكس (Reverse)</button></div></div>
  <div class="au-tool"><button class="ab" data-t="pause" title="إيقاف مؤقت (Pause)">⏸</button><button class="ab" data-t="play" title="شغّل (Play) — مفتاح المسافة">▶</button><button class="ab" data-t="stop" title="توقف (Stop)">⏹</button><button class="ab rec" data-t="rec" title="سجّل (Record)">⏺</button>
    <button class="ab" data-t="undo" title="تراجع (Undo)">↶</button><button class="ab" data-t="redo" title="كرر (Redo)">↷</button><label>مقياس التشغيل <input type="range" id="auVol" min="0" max="100" value="100" title="Playback meter"></label><span style="flex:1"></span><span id="auT" style="font:800 20px Tajawal;direction:ltr">٠٠:٠٠٫٠</span></div>
  <div class="au-trk" id="auTrk"></div><div class="au-st"><span id="auS1">المعدل: ٨٠٠٠ هرتز</span><span id="auS2">التحديد: —</span><span id="auS3">جاهز</span></div>`;
  const dd = n => $('#dd' + n, W.body);
  $$('[data-m]', W.body).forEach(b => b.onclick = e => { e.stopPropagation(); const d = dd(b.dataset.m), on = d.classList.contains('on'); $$('.au-dd', W.body).forEach(x => x.classList.remove('on')); $$('.au-menu>button', W.body).forEach(x => x.classList.remove('on')); if (!on) { d.classList.add('on'); b.classList.add('on'); } });
  W.body.addEventListener('mousedown', e => { if (!e.target.closest('.au-dd,.au-menu>button')) { $$('.au-dd', W.body).forEach(x => x.classList.remove('on')); $$('.au-menu>button', W.body).forEach(x => x.classList.remove('on')); } });
  const T = () => AU.tracks[AU.cur], status = s => $('#auS3', W.body).textContent = s;
  const snap = () => { AU.hist.push(AU.tracks.map(t => ({ name: t.name, data: t.data.slice(), gain: t.gain, mute: t.mute }))); if (AU.hist.length > 20) AU.hist.shift(); AU.redo = []; AU.dirty = true; };
  const restoreS = s => AU.tracks = s.map(t => ({ name: t.name, data: t.data.slice(), gain: t.gain, mute: t.mute }));
  function render() {
    const H = $('#auTrk', W.body); if (!AU.tracks.length) { H.innerHTML = '<div class="au-empty">لا توجد مسارات. من قائمة «ملف» اختر «فتح (Open)» أو «استيراد (Import)»، أو اضغط زر التسجيل ⏺ لتسجيل صوتك.</div>'; $('#auS2', W.body).textContent = 'التحديد: —'; return; }
    H.innerHTML = AU.tracks.map((t, i) => `<div class="au-t ${i === AU.cur ? 'on' : ''}" data-i="${i}"><div class="au-th"><b>${esc(t.name)}</b><label style="font-size:11px">Gain (تضخيم)<input type="range" class="gn" min="0" max="200" value="${Math.round(t.gain * 100)}"></label><button class="mt">${t.mute ? '🔇 مكتوم' : '🔊 كتم (Mute)'}</button></div><canvas width="1400" height="220"></canvas></div>`).join('');
    $$('.au-t', H).forEach(d => { const i = +d.dataset.i, t = AU.tracks[i], cv = $('canvas', d);
      d.addEventListener('pointerdown', e => { if (e.target.closest('.au-th')) { AU.cur = i; $$('.au-t', H).forEach(x => x.classList.toggle('on', +x.dataset.i === AU.cur)); paint(); return; } AU.cur = i; $$('.au-t', H).forEach(x => x.classList.toggle('on', +x.dataset.i === AU.cur)); const r = cv.getBoundingClientRect(), p = ev => Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * durOf(), a = p(e); AU.sel = [a, a]; AU.pos = a; try { cv.setPointerCapture(e.pointerId); } catch (x) {}
        const mv = ev => { const b = p(ev); AU.sel = [Math.min(a, b), Math.max(a, b)]; paint(); }, up = () => { cv.removeEventListener('pointermove', mv); cv.removeEventListener('pointerup', up); if (AU.sel[1] - AU.sel[0] < .03) { AU.pos = AU.sel[0]; AU.sel = null; } render(); LAB.event('audio:select'); };
        cv.addEventListener('pointermove', mv); cv.addEventListener('pointerup', up); paint(); });
      $('.gn', d).oninput = e => { t.gain = e.target.value / 100; }; $('.mt', d).onclick = () => { t.mute = !t.mute; render(); };
    });
    paint();
    $('#auS2', W.body).textContent = AU.sel ? `التحديد: ${fmt(AU.sel[0])} – ${fmt(AU.sel[1])}` : 'التحديد: —';
  }
  const durOf = () => Math.max(1, Math.max.apply(null, AU.tracks.map(t => t.data.length / SR)));
  function paint() { if (!AU) return; const dur = durOf(); $$('.au-t', W.body).forEach(d => { const i = +d.dataset.i, t = AU.tracks[i]; if (t) AE.draw($('canvas', d), t.data, { sel: AU.sel && i === AU.cur ? AU.sel : null, pos: AU.pl ? AU.pos : null, dur, bg: '#fff', selc: '#a9c7f5' }); }); $('#auS2', W.body).textContent = AU.sel ? `التحديد: ${fmt(AU.sel[0])} – ${fmt(AU.sel[1])}` : 'التحديد: —'; }
  const range = () => { const t = T(), a = AU.sel ? Math.floor(AU.sel[0] * SR) : 0, b = AU.sel ? Math.floor(AU.sel[1] * SR) : t.data.length; return [Math.max(0, a), Math.min(t.data.length, b)]; };
  function stopP() { if (AU.pl) { AU.pl.stop(); AU.pl = null; } cancelAnimationFrame(AU.raf); $$('[data-t=play]', W.body).forEach(b => b.classList.remove('on')); paint(); }
  function play(opts) {
    stopP(); if (!AU.tracks.length) return toast('لا يوجد صوت للتشغيل. افتح ملفًا أو سجّل صوتك أولًا.');
    const mixd = AE.mix(AU.tracks), a = AU.sel ? AU.sel[0] : (AU.pos || 0), b = AU.sel ? AU.sel[1] : null;
    AU.pl = AE.play(mixd, { from: a >= mixd.length / SR ? 0 : a, to: b, gain: AU.gain, onEnd: () => { AU.pl = null; AU.pos = 0; stopP(); } }); LAB.event('audio:played'); $('[data-t=play]', W.body).classList.add('on');
    const loop = () => { if (!AU.pl) return; AU.pos = AU.pl.pos(); $('#auT', W.body).textContent = fmt(AU.pos); paint(); AU.raf = requestAnimationFrame(loop); }; loop();
  }
  const addTrack = (name, data) => { snap(); AU.tracks.push({ name, data, gain: 1, mute: false }); AU.cur = AU.tracks.length - 1; AU.sel = null; render(); };
  function editOp(fn, ev, msg) { const t = T(); if (!t) return toast('افتح ملفًا صوتيًّا أولًا'); const [a, b] = range(); if (b - a < 10) return toast('حدّد جزءًا من المقطع بالسحب على الشكل الموجي أولًا'); snap(); fn(t, a, b); LAB.event(ev); render(); status(msg); LAB.check(); }
  const cmds = {
    new() { if (AU.dirty && !confirm('سيُفقد العمل غير المحفوظ. هل تريد البدء بمشروع جديد؟')) return; AU.tracks = []; AU.sel = null; AU.hist = []; AU.redo = []; AU.dirty = false; AU.name = 'بلا عنوان'; render(); },
    open() { pickAudio('📂 فتح (Open) — اختر الملف الصوتي', f => { AU.tracks = []; AU.hist = []; AU.redo = []; AU.sel = null; AU.tracks.push({ name: f.name, data: f.ext === 'aup3' ? new Float32Array(0) : AE.parse(f.src), gain: 1, mute: false }); AU.cur = 0; AU.name = f.name; AU.dirty = false; W.title.textContent = f.name + ' - Audacity'; LAB.event('audio:open'); render(); LAB.check(); }); },
    import() { pickAudio('📥 استيراد (Import) ◂ الصوت (Audio)', f => { const d = AE.parse(f.src); addTrack(f.name, d); LAB.event('audio:import'); status('تم استيراد «' + f.name + '» — يظهر شكل موجة جديد أسفل التسجيل السابق'); LAB.check(); }); },
    saveas() { if (!AU.tracks.length) return toast('لا يوجد ما يُحفظ'); LAB.modal(`<h2>⚠️ حفظ المشروع</h2><p style="line-height:1.8">سيُحفظ مشروع أوداسيتي (aup3) وهو يختلف عن الملف الصوتي. لإنشاء ملف صوتي يمكن مشاركته استخدم «تصدير».</p><div style="display:flex;gap:8px"><button class="pbtn" id="auOk">موافق (OK)</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`); $('#auOk').onclick = () => { FS().ensureFolder('docs', 'الموسيقى'); saveDialog('💾 حفظ المشروع باسم (Save Project As)', AU.name === 'بلا عنوان' ? 'مشروعي الصوتي' : AU.name, [['aup3', 'مشروع أوداسيتي (‎*.aup3)']], (nm, ext, d) => { const mx = AE.mix(AU.tracks); FS().add({ name: nm, ext: 'aup3', app: 'audio', src: AE.wavURL(mx), dur: +(mx.length / SR).toFixed(2), from: 'audio', loc: d.loc, folder: d.folder, tracks: AU.tracks.length }); AU.dirty = false; AU.name = nm; LAB.event('audio:saveproj'); toast('✔ تم حفظ المشروع «' + nm + '»'); W.title.textContent = nm + ' - Audacity'; LAB.check(); }, 'الموسيقى'); }; },
    mp3() { exportAs('mp3'); }, wav() { exportAs('wav'); },
    undo() { if (!AU.hist.length) return toast('لا يوجد ما يُتراجع عنه'); AU.redo.push(AU.tracks.map(t => ({ name: t.name, data: t.data.slice(), gain: t.gain, mute: t.mute }))); restoreS(AU.hist.pop()); AU.cur = Math.min(AU.cur, AU.tracks.length - 1); render(); LAB.event('audio:undo'); },
    redo() { if (!AU.redo.length) return; AU.hist.push(AU.tracks.map(t => ({ name: t.name, data: t.data.slice(), gain: t.gain, mute: t.mute }))); restoreS(AU.redo.pop()); render(); },
    cut() { editOp((t, a, b) => { AU.clip = t.data.slice(a, b); const n = new Float32Array(t.data.length - (b - a)); n.set(t.data.subarray(0, a)); n.set(t.data.subarray(b), a); t.data = n; AU.sel = null; }, 'audio:delete', 'تم القص'); },
    copy() { const t = T(); if (!t) return; const [a, b] = range(); if (b - a < 10) return toast('حدّد جزءًا أولًا'); AU.clip = t.data.slice(a, b); LAB.event('audio:copy'); status('تم نسخ الجزء المحدد'); },
    paste() { const t = T(); if (!t || !AU.clip) return toast('انسخ جزءًا من المقطع أولًا'); snap(); const at = Math.min(t.data.length, Math.floor((AU.sel ? AU.sel[0] : AU.pos || 0) * SR)), n = new Float32Array(t.data.length + AU.clip.length); n.set(t.data.subarray(0, at)); n.set(AU.clip, at); n.set(t.data.subarray(at), at + AU.clip.length); t.data = n; LAB.event('audio:paste'); render(); status('تم اللصق'); },
    del() { const t = T(); if (!t) return; if (!AU.sel) return toast('حدّد الجزء الذي تريد حذفه بالسحب على الشكل الموجي'); editOp((t, a, b) => { const n = new Float32Array(t.data.length - (b - a)); n.set(t.data.subarray(0, a)); n.set(t.data.subarray(b), a); t.data = n; AU.sel = null; }, 'audio:delete', 'تم حذف الجزء المحدد'); },
    all() { const t = T(); if (!t) return; AU.sel = [0, t.data.length / SR]; render(); },
    fadein() { editOp((t, a, b) => { for (let i = a; i < b; i++) t.data[i] *= (i - a) / (b - a); }, 'audio:fade', 'تم تطبيق التلاشي على الجزء المحدد'); },
    fadeout() { editOp((t, a, b) => { for (let i = a; i < b; i++) t.data[i] *= 1 - (i - a) / (b - a); }, 'audio:fade', 'تم تطبيق التلاشي خروجًا'); },
    rev() { editOp((t, a, b) => { const s = t.data.slice(a, b).reverse(); t.data.set(s, a); }, 'audio:rev', 'تم عكس الجزء المحدد'); },
    amp() { const t = T(); if (!t) return toast('افتح ملفًا أولًا'); LAB.modal(`<h2>تضخيم (Amplify)</h2><label>مقدار التضخيم: <b id="amV">٦</b> ديسيبل</label><input type="range" id="amR" min="-12" max="12" value="6" style="width:100%"><div style="display:flex;gap:8px;margin-top:12px"><button class="pbtn" id="amOk">موافق (OK)</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`); $('#amR').oninput = e => $('#amV').textContent = AR(e.target.value); $('#amOk').onclick = () => { const g = Math.pow(10, +$('#amR').value / 20); LAB.modal(); editOp((t, a, b) => { for (let i = a; i < b; i++) t.data[i] = Math.max(-1, Math.min(1, t.data[i] * g)); }, 'audio:amp', 'تم التضخيم'); }; },
    speed() { const t = T(); if (!t) return toast('افتح ملفًا أولًا'); const [a, b] = range(); if (b - a < 10) return toast('حدّد جزءًا من المقطع بالسحب على الشكل الموجي أولًا');
      LAB.modal(`<h2>تغيير السرعة (Change Speed)</h2><label>النسبة المئوية للتغيير: <b id="spV">٥٠</b>٪ (موجب = أسرع، سالب = أبطأ)</label><input type="range" id="spR" min="-50" max="100" value="50" style="width:100%"><div style="display:flex;gap:8px;margin-top:12px"><button class="sbtn" id="spPv">🔈 معاينة (Preview)</button><button class="pbtn" id="spOk">موافق (OK)</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
      const res = pct => { const f = 1 + pct / 100, seg = t.data.subarray(a, b), n = Math.floor(seg.length / f), o = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i * f, k = Math.floor(x), fr = x - k; o[i] = (seg[k] || 0) * (1 - fr) + (seg[k + 1] || 0) * fr; } return o; };
      $('#spR').oninput = e => $('#spV').textContent = AR(e.target.value); $('#spPv').onclick = () => { const o = res(+$('#spR').value); AE.play(o.slice(0, Math.min(o.length, SR * 2)), { gain: AU.gain }); };
      $('#spOk').onclick = () => { const o = res(+$('#spR').value); LAB.modal(); editOp((t, a, b) => { const n = new Float32Array(t.data.length - (b - a) + o.length); n.set(t.data.subarray(0, a)); n.set(o, a); n.set(t.data.subarray(b), a + o.length); t.data = n; AU.sel = [a / SR, (a + o.length) / SR]; }, 'audio:speed', 'تم تغيير سرعة الجزء المحدد'); }; },
  };
  function exportAs(ext) {
    if (!AU.tracks.length) return toast('لا يوجد ما يُصدَّر');
    const go = () => { FS().ensureFolder('docs', 'الموسيقى'); saveDialog('📤 تصدير كملف ' + ext.toUpperCase(), AU.name === 'بلا عنوان' ? 'مقطعي الصوتي' : AU.name, [[ext, ext === 'mp3' ? 'ملف MP3 (‎*.mp3)' : 'ملف WAV (‎*.wav)']], (nm, e, d) => { const mx = AE.mix(AU.tracks.map(t => Object.assign({}, t))); FS().add({ name: nm, ext: e, app: 'audio', src: AE.wavURL(mx), dur: +(mx.length / SR).toFixed(2), from: 'audio', loc: d.loc, folder: d.folder, exported: 1 }); LAB.event('audio:export'); if (e === 'mp3') LAB.event('audio:exportmp3'); toast('✔ تم تصدير «' + nm + '.' + e + '»'); LAB.check(); }, 'الموسيقى'); };
    LAB.modal(`<h2>⚠️ تصدير الصوت</h2><p style="line-height:1.8">ستُدمج جميع المسارات في ملف صوتي واحد بالصيغة ${ext.toUpperCase()} يمكنك تشغيله ومشاركته.</p><div style="display:flex;gap:8px"><button class="pbtn" id="exOk">موافق (OK)</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`); $('#exOk').onclick = () => { LAB.modal(); go(); };
  }
  $$('.au-dd [data-c]', W.body).forEach(b => b.onclick = () => { $$('.au-dd', W.body).forEach(x => x.classList.remove('on')); $$('.au-menu>button', W.body).forEach(x => x.classList.remove('on')); cmds[b.dataset.c](); });
  $$('[data-t]', W.body).forEach(b => b.onclick = async () => {
    const k = b.dataset.t;
    if (k === 'play') return AU.pl ? stopP() : play(); if (k === 'pause') { if (AU.pl) { AU.pos = AU.pl.pos(); stopP(); } return; } if (k === 'stop') { AU.pos = 0; stopP(); return; }
    if (k === 'undo') return cmds.undo(); if (k === 'redo') return cmds.redo();
    if (k === 'rec') { if (AU.rec) { clearInterval(AU.rt); const d = AE.stopRec(AU.rec); AU.rec = null; b.classList.remove('on'); addTrack('تسجيل صوتي ' + AR(AU.tracks.length + 1), d); LAB.event('audio:rec'); status('تم التسجيل'); LAB.check(); return; } stopP(); AU.rec = await AE.startRec(); b.classList.add('on'); status(AU.rec.real ? 'جارٍ التسجيل… اضغط «توقف» لإنهائه' : 'جارٍ التسجيل (ميكروفون تجريبي)… اضغط ⏹ لإنهائه');
      const stopBtn = $('[data-t=stop]', W.body); const onS = () => { stopBtn.removeEventListener('click', onS); if (AU.rec) b.click(); }; stopBtn.addEventListener('click', onS); AU.rt = setInterval(() => { const s = (performance.now() - AU.rec.t0) / 1000; $('#auT', W.body).textContent = fmt(s); if (s >= MAXREC) { stopBtn.removeEventListener('click', onS); b.click(); } }, 100); }
  });
  $('#auVol', W.body).oninput = e => AU.gain = e.target.value / 100;
  W.body.tabIndex = 0; W.body.addEventListener('keydown', e => { if (e.target.closest('input,textarea')) return; if (e.code === 'Space') { e.preventDefault(); AU.pl ? stopP() : play(); } else if (e.key === 'Delete') cmds.del(); else if (e.ctrlKey && e.key === 'z') cmds.undo(); });
  W.onArg = f => { if (isAudio(f)) { AU.tracks = [{ name: f.name, data: AE.parse(f.src), gain: 1, mute: false }]; AU.cur = 0; AU.name = f.name; AU.sel = null; render(); LAB.event('audio:open'); } };
  W.onClose = () => { if (AU.dirty && AU.tracks.length && !confirm('لم تحفظ المشروع. هل تريد إغلاق أوداسيتي؟')) return false; stopP(); if (AU.rec) { clearInterval(AU.rt); AE.stopRec(AU.rec); } AU = null; };
  W.showTab = t => { const b = $(`[data-m="${t}"]`, W.body); b && b.click(); };
  render(); if (file && isAudio(file)) W.onArg(file); W.body.focus();
} });

/* ════════ صور مايكروسوفت: عرض الصور + المحرر ════════ */
const IMGX = ['png', 'jpg', 'svg'];
const isImg = f => f && IMGX.includes(f.ext) && f.src && !f.bin && f.ext !== 'folder';
const imgFiles = () => (FS() ? FS().live().filter(isImg) : []);
const vidFiles = () => (FS() ? FS().live().filter(f => f.ext === 'mp4' && !f.bin) : []);
const keyOf = f => FS().key(f);
const hasOp = (f, op) => (f.edits || []).some(e => e.op === op && (e.n == null || e.n > 0));
const redCount = d => { let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 150 && d[i + 1] < 90 && d[i + 2] < 90 && d[i] > 2.2 * (d[i + 1] + d[i + 2]) / 2) n++; return n; };
LAB.media = {
  FILTERS: null, win: () => LAB.wins.media || null,
  prints() { return LAB.st('mprints', []); }, shares() { return LAB.st('mshares', []); },
  info() {
    const all = imgFiles(), ed = all.filter(f => f.from === 'media'), pr = LAB.st('mprints', []), sh = LAB.st('mshares', []);
    const printedNames = [...new Set([].concat.apply([], pr.map(p => p.names)))], byName = n => all.find(f => f.name === n);
    const redOk = f => hasOp(f, 'redeye') && f.red0 > 20 && f.redNow <= f.red0 * .4;
    return { imgs: all, edited: ed, redfix: ed.filter(redOk), spot: ed.filter(f => hasOp(f, 'spot')), rot: ed.filter(f => hasOp(f, 'rotate')), crop: ed.filter(f => hasOp(f, 'crop')),
      filt: ed.filter(f => hasOp(f, 'filter') || hasOp(f, 'adjust')), printed: printedNames, printedEdited: printedNames.filter(n => { const f = byName(n); return f && f.from === 'media'; }), shared: sh.length, sharedImgs: [...new Set([].concat.apply([], sh.map(p => p.names)))],
      viewed: !!LAB.seen['media:view'], slideshow: !!LAB.seen['media:slideshow'], opened: !!LAB.seen['media:open'], removed: !!LAB.seen['media:delete'] };
  },
};
/* تحويل فتح الملفات من المستكشف إلى التطبيقات المناسبة */
function patchOpen() {
  const F = FS(); if (!F || F._mp) return; const o = F.open; F._mp = 1;
  F.open = function (f, W) {
    if (LAB.P && f && !f.bin) {
      if (isImg(f) && hasApp('media')) return LAB.launch('media', f);
      if (f.ext === 'mp4' && hasApp('video')) return LAB.launch('video', f);
      if (isAudio(f) && f.app && LAB.APPS[f.app] && f.app !== 'files') return LAB.launch(f.app, f);
      if (f.ext === 'aup3' && hasApp('audio')) return LAB.launch('audio', f);
    }
    return o.apply(this, arguments);
  };
}
const _ls = LAB.start; LAB.start = function (id) { patchOpen(); return _ls.apply(this, arguments); };
const clamp = v => v < 0 ? 0 : v > 255 ? 255 : v;
const FILTERS = [
  ['orig', 'الأصلية', null],
  ['gray', 'أبيض وأسود', d => { for (let i = 0; i < d.length; i += 4) { const l = .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]; d[i] = d[i + 1] = d[i + 2] = l; } }],
  ['sepia', 'قديمة (سيبيا)', d => { for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; d[i] = clamp(.393 * r + .769 * g + .189 * b); d[i + 1] = clamp(.349 * r + .686 * g + .168 * b); d[i + 2] = clamp(.272 * r + .534 * g + .131 * b); } }],
  ['warm', 'دافئة', d => { for (let i = 0; i < d.length; i += 4) { d[i] = clamp(d[i] + 28); d[i + 2] = clamp(d[i + 2] - 24); } }],
  ['cool', 'باردة', d => { for (let i = 0; i < d.length; i += 4) { d[i] = clamp(d[i] - 24); d[i + 2] = clamp(d[i + 2] + 30); } }],
  ['vivid', 'ألوان زاهية', d => { for (let i = 0; i < d.length; i += 4) { const l = .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]; for (let k = 0; k < 3; k++) d[i + k] = clamp(l + (d[i + k] - l) * 1.6); } }],
  ['fade', 'باهتة', d => { for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) d[i + k] = clamp(d[i + k] * .75 + 55); }],
  ['contrast', 'تباين عالٍ', d => { for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) d[i + k] = clamp((d[i + k] - 128) * 1.5 + 128); }],
  ['invert', 'عكس الألوان', d => { for (let i = 0; i < d.length; i += 4) { d[i] = 255 - d[i]; d[i + 1] = 255 - d[i + 1]; d[i + 2] = 255 - d[i + 2]; } }],
  ['blur', 'ضبابية', (d, w, h) => boxBlur(d, w, h, 3)],
  ['pixel', 'فسيفساء', (d, w, h) => { const s = Math.max(4, Math.round(w / 60)); for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { let r = 0, g = 0, b = 0, c = 0; for (let j = y; j < Math.min(h, y + s); j++) for (let i = x; i < Math.min(w, x + s); i++) { const k = (j * w + i) * 4; r += d[k]; g += d[k + 1]; b += d[k + 2]; c++; } for (let j = y; j < Math.min(h, y + s); j++) for (let i = x; i < Math.min(w, x + s); i++) { const k = (j * w + i) * 4; d[k] = r / c; d[k + 1] = g / c; d[k + 2] = b / c; } } }],
  ['vignette', 'إطار معتم', (d, w, h) => { const cx = w / 2, cy = h / 2, mx = Math.hypot(cx, cy); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const f = 1 - Math.pow(Math.hypot(x - cx, y - cy) / mx, 2.2) * .95, k = (y * w + x) * 4; d[k] *= f; d[k + 1] *= f; d[k + 2] *= f; } }],
];
LAB.media.FILTERS = FILTERS;
function boxBlur(d, w, h, r) {
  const t = new Float32Array(d.length);
  for (let y = 0; y < h; y++) for (let c = 0; c < 3; c++) { let s = 0, n = 0; for (let x = -r; x <= r; x++) { if (x >= 0 && x < w) { s += d[(y * w + x) * 4 + c]; n++; } } for (let x = 0; x < w; x++) { t[(y * w + x) * 4 + c] = s / n; const a = x - r, b = x + r + 1; if (a >= 0) { s -= d[(y * w + a) * 4 + c]; n--; } if (b < w) { s += d[(y * w + b) * 4 + c]; n++; } } }
  for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { let s = 0, n = 0; for (let y = -r; y <= r; y++) { if (y >= 0 && y < h) { s += t[(y * w + x) * 4 + c]; n++; } } for (let y = 0; y < h; y++) { d[(y * w + x) * 4 + c] = s / n; const a = y - r, b = y + r + 1; if (a >= 0) { s -= t[(a * w + x) * 4 + c]; n--; } if (b < h) { s += t[(b * w + x) * 4 + c]; n++; } } }
}
function adjustPx(src, dst, p) { /* p: b,c,s,w */
  const cf = (259 * (p.c + 255)) / (255 * (259 - p.c)), sf = 1 + p.s / 100;
  for (let i = 0; i < src.length; i += 4) {
    let r = src[i] + p.b * 1.6 + p.w * .8, g = src[i + 1] + p.b * 1.6, b = src[i + 2] + p.b * 1.6 - p.w * .8;
    r = cf * (r - 128) + 128; g = cf * (g - 128) + 128; b = cf * (b - 128) + 128;
    const l = .299 * r + .587 * g + .114 * b; r = l + (r - l) * sf; g = l + (g - l) * sf; b = l + (b - l) * sf;
    dst[i] = clamp(r); dst[i + 1] = clamp(g); dst[i + 2] = clamp(b); dst[i + 3] = src[i + 3];
  }
}
const PCOL = ['#ffffff', '#000000', '#ff3b30', '#ffcc00', '#34c759', '#007aff', '#af52de'];

LAB.registerApp('media', { n: 'الصور', ar: 'الصور (Microsoft Photos)', ic: '🖼️', c: '#0a74c9', w: 860, h: 620, css: `
.ph{}
.pm-top{display:flex;align-items:center;gap:6px;padding:6px 10px 6px 26px;background:#fff;border-bottom:1px solid #e1e4e8;flex-wrap:wrap}
.pm-top .tb{height:32px;min-width:34px;border:1px solid transparent;border-radius:6px;background:none;font-size:13px;padding:0 10px;font-family:inherit;color:#222}
.pm-top .tb:hover{background:#e8f1fb;border-color:#c5d9ef}.pm-top .tb.on{background:#cde6f7;border-color:#0a74c9}.pm-top .tb:disabled{opacity:.4;cursor:default}
.pm-top .sp{flex:1}.pm-top h3{margin:0 4px;font-size:15px;color:#0a74c9}
.pm-grid{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(4,1fr);gap:8px;padding:12px;align-content:start;background:#f6f8fa}
.pm-it{position:relative;border-radius:8px;overflow:hidden;background:#dfe5ea;cursor:pointer;border:3px solid transparent;font-size:12px}
.pm-it img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block}.pm-it .nm{padding:3px 6px;background:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pm-it:hover{border-color:#9cc7ee}.pm-it.sel{border-color:#0a74c9}.pm-it .ck{position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:50%;background:#fff;border:2px solid #0a74c9;color:#fff;display:none;align-items:center;justify-content:center;font-size:14px}
.pm-sel .pm-it .ck{display:flex}.pm-it.sel .ck{background:#0a74c9}
.pm-it .pl{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:34px;color:#fff;background:#0003}
.pm-view{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;background:#202428;position:relative;overflow:auto}
.pm-view img{max-width:100%;max-height:100%;transition:transform .15s}
.pm-nav{position:absolute;top:50%;margin-top:-24px;width:40px;height:48px;border:0;background:#0009;color:#fff;font-size:22px;border-radius:8px}
.pm-edit{flex:1;min-height:0;display:flex}
.pm-side{width:230px;background:#f3f5f7;border-left:1px solid #dde1e5;display:flex;flex-direction:column;min-height:0}
.pm-tabs{display:flex}.pm-tabs button{flex:1;border:0;background:#e5e9ed;padding:9px 2px;font-size:12px;font-family:inherit;border-bottom:3px solid transparent}.pm-tabs button.on{background:#f3f5f7;border-bottom-color:#0a74c9;font-weight:700}
.pm-pan{flex:1;overflow:auto;padding:10px;font-size:13px}.pm-pan h4{margin:10px 0 6px;font-size:13px;color:#456}
.pm-pan .bt{display:block;width:100%;text-align:right;margin-bottom:5px;height:34px;border:1px solid #cfd6dc;border-radius:6px;background:#fff;font-size:13px;font-family:inherit;padding:0 10px}
.pm-pan .bt:hover{background:#e8f1fb}.pm-pan .bt.on{background:#cde6f7;border-color:#0a74c9}
.pm-pan label{display:block;margin:8px 0 2px}.pm-pan input[type=range]{width:100%}
.pm-fl{display:grid;grid-template-columns:1fr 1fr;gap:6px}.pm-fl button{border:2px solid transparent;border-radius:6px;background:#fff;padding:3px;font-size:11px;font-family:inherit}.pm-fl button.on{border-color:#0a74c9}.pm-fl canvas{width:100%;display:block;border-radius:4px}
.pm-stage{flex:1;min-width:0;background:#2b2f34;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative}
.pm-wrap{position:relative;display:inline-block;line-height:0}.pm-wrap canvas{max-width:560px;max-height:420px;display:block;background:#fff;touch-action:none}
.pm-crop{position:absolute;border:2px solid #fff;box-shadow:0 0 0 2000px #0008;cursor:move;display:none;touch-action:none}
.pm-crop i{position:absolute;width:18px;height:18px;background:#fff;border:2px solid #0a74c9;border-radius:50%}
.pm-tip{position:absolute;bottom:8px;left:50%;transform:translateX(-50%);background:#000b;color:#fff;font-size:12px;padding:4px 12px;border-radius:14px;white-space:nowrap}
.pm-ss{position:absolute;inset:0;background:#000;z-index:30;display:flex;align-items:center;justify-content:center}.pm-ss img{max-width:100%;max-height:100%}.pm-ss button{position:absolute;top:10px;right:10px;height:34px;border:0;border-radius:8px;padding:0 14px;font-family:inherit}
.pm-pr{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.pm-pr img{width:90px;height:68px;object-fit:cover;border:1px solid #ccc;border-radius:4px}
`, open(W, file) {
  let mode = 'lib', selMode = false, sel = new Set(), cur = null, zoom = 1, tab = 'all';
  W.body.innerHTML = '';
  const body = W.body;
  const setTitle = t => W.title.textContent = t + ' - الصور';
  /* ── المجموعة ── */
  function lib() {
    mode = 'lib'; cur = null; setTitle('المجموعة');
    const L = imgFiles(), V = vidFiles(), items = tab === 'vid' ? V : tab === 'img' ? L : L.concat(V);
    body.innerHTML = `<div class="pm-top"><h3>🖼️ الصور</h3><button class="tb ${tab === 'all' ? 'on' : ''}" data-tab="all">المجموعة</button><button class="tb ${tab === 'img' ? 'on' : ''}" data-tab="img">الصور (${AR(L.length)})</button><button class="tb ${tab === 'vid' ? 'on' : ''}" data-tab="vid">مقاطع الفيديو (${AR(V.length)})</button><span class="sp"></span>
      <button class="tb ${selMode ? 'on' : ''}" id="pmSel">☑ تحديد (Select)</button><button class="tb" id="pmSlide">▶ عرض الشرائح (Slideshow)</button><button class="tb" id="pmPrint" ${sel.size ? '' : 'disabled'}>🖨️ طباعة</button><button class="tb" id="pmShare" ${sel.size ? '' : 'disabled'}>📤 مشاركة</button><button class="tb" id="pmDel" ${sel.size ? '' : 'disabled'}>🗑️ حذف</button></div>
      <div class="pm-grid ${selMode ? 'pm-sel' : ''}" id="pmG">${items.length ? items.map((f, i) => `<div class="pm-it ${sel.has(keyOf(f)) ? 'sel' : ''}" data-i="${i}" title="${esc(f.name)}"><span class="ck">✓</span><img src="${f.ext === 'mp4' ? (f.thumb || '') : f.src}" alt="${esc(f.name)}">${f.ext === 'mp4' ? '<span class="pl">▶</span>' : ''}<div class="nm">${esc(f.name)}</div></div>`).join('') : '<div style="grid-column:1/-1;text-align:center;color:#778;padding:60px 10px;font-size:15px">لا توجد صور هنا بعد. احفظ صورًا من الإنترنت أو انسخها إلى مجلد المستندات لتظهر هنا.</div>'}</div>`;
    $$('[data-tab]', body).forEach(b => b.onclick = () => { tab = b.dataset.tab; lib(); });
    $$('.pm-it', body).forEach(d => d.onclick = () => { const f = items[+d.dataset.i]; if (selMode) { const k = keyOf(f); sel.has(k) ? sel.delete(k) : sel.add(k); lib(); return; } if (f.ext === 'mp4') return LAB.launch('video', f); view(f); });
    $('#pmSel', body).onclick = () => { selMode = !selMode; if (!selMode) sel.clear(); lib(); };
    $('#pmSlide', body).onclick = () => slide(items.filter(isImg));
    const chosen = () => imgFiles().filter(f => sel.has(keyOf(f)));
    $('#pmPrint', body).onclick = () => printDlg(chosen()); $('#pmShare', body).onclick = () => shareDlg(chosen());
    $('#pmDel', body).onclick = () => { chosen().forEach(f => FS().del(f)); sel.clear(); LAB.event('media:delete'); toast('🗑️ نُقلت الصور إلى سلة المحذوفات'); lib(); };
  }
  /* ── العرض ── */
  function view(f, i) {
    mode = 'view'; cur = f; zoom = 1; setTitle(f.name); LAB.event('media:view');
    const L = imgFiles(); const idx = L.findIndex(x => keyOf(x) === keyOf(f));
    body.innerHTML = `<div class="pm-top"><button class="tb" id="pmBack">→ رجوع</button><b style="font-size:14px">${esc(f.name)}</b><span class="sp"></span><button class="tb" id="pmZI" title="تكبير">🔍＋ تكبير</button><button class="tb" id="pmZO" title="تصغير">🔍－ تصغير</button><button class="tb" id="pmSl">▶ عرض الشرائح</button><button class="tb" id="pmSh">📤 مشاركة</button><button class="tb" id="pmPr">🖨️ طباعة</button><button class="tb" id="pmDl">🗑️ حذف</button>
      <span style="position:relative"><button class="tb on" id="pmEC">✏️ تحرير وإنشاء (Edit & Create) ▾</button><div class="au-dd" id="pmECm" style="right:0;display:none;position:absolute;top:100%;background:#fff;border-radius:6px;box-shadow:0 8px 24px #0005;min-width:210px;z-index:40;padding:4px 0"><button class="bt2" data-e="edit">✏️ تحرير (Edit)</button><button class="bt2" data-e="video">🎬 إنشاء مقطع فيديو</button></div></span></div>
      <div class="pm-view"><img src="${f.src}" alt="${esc(f.name)}" id="pmImg"><button class="pm-nav" id="pmN1" style="right:8px">›</button><button class="pm-nav" id="pmN2" style="left:8px">‹</button></div>`;
    $$('.bt2', body).forEach(b => b.style.cssText = 'display:block;width:100%;text-align:right;border:0;background:none;padding:8px 14px;font:13px Tajawal,sans-serif');
    const go = d => { if (!L.length) return; view(L[(idx + d + L.length) % L.length]); };
    $('#pmN1', body).onclick = () => go(-1); $('#pmN2', body).onclick = () => go(1);
    $('#pmBack', body).onclick = lib; $('#pmZI', body).onclick = () => { zoom = Math.min(4, zoom * 1.3); $('#pmImg', body).style.transform = `scale(${zoom})`; LAB.event('media:zoom'); }; $('#pmZO', body).onclick = () => { zoom = Math.max(.4, zoom / 1.3); $('#pmImg', body).style.transform = `scale(${zoom})`; };
    $('#pmSl', body).onclick = () => slide(L, idx); $('#pmSh', body).onclick = () => shareDlg([f]); $('#pmPr', body).onclick = () => printDlg([f]);
    $('#pmDl', body).onclick = () => { FS().del(f); LAB.event('media:delete'); toast('🗑️ نُقلت إلى سلة المحذوفات — يمكن استعادتها منها'); lib(); };
    const m = $('#pmECm', body); $('#pmEC', body).onclick = e => { e.stopPropagation(); m.style.display = m.style.display === 'block' ? 'none' : 'block'; };
    body.onmousedown = e => { if (!e.target.closest('#pmEC,#pmECm')) m.style.display = 'none'; };
    $$('[data-e]', body).forEach(b => b.onclick = () => { m.style.display = 'none'; if (b.dataset.e === 'edit') edit(f); else LAB.launch('video', { addImage: f }); });
  }
  function slide(L, from) {
    if (!L.length) return toast('لا توجد صور لعرضها'); let i = from || 0; LAB.event('media:slideshow');
    const o = el('div', { class: 'pm-ss' }, `<img src="${L[i].src}" alt=""><button>✕ إنهاء</button>`); body.appendChild(o);
    const tm = setInterval(() => { i = (i + 1) % L.length; $('img', o).src = L[i].src; }, 1800); $('button', o).onclick = () => { clearInterval(tm); o.remove(); };
  }
  function printDlg(L) {
    if (!L.length) return toast('حدّد صورة أولًا');
    LAB.modal(`<h2>🖨️ طباعة (Print)</h2><div class="pm-pr">${L.map(f => `<img src="${f.src}" alt="">`).join('')}</div><div class="fld" style="max-width:none"><label>الطابعة</label><select class="p2" id="prP"><option>طابعة المعمل (HP LaserJet)</option><option>الطباعة إلى ملف PDF</option></select></div><div class="fld" style="max-width:none"><label>عدد النسخ</label><input class="p2" id="prC" type="number" min="1" max="9" value="1"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="pbtn" id="prOk">🖨️ طباعة (${AR(L.length)} صورة)</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
    $('#prOk').onclick = () => { const P = LAB.st('mprints', []); P.push({ names: L.map(f => f.name), t: Date.now(), printer: $('#prP').value }); LAB.st('mprints', P, 1); LAB.modal(); LAB.event('media:print'); toast('🖨️ أُرسلت ' + AR(L.length) + ' صورة إلى الطابعة'); LAB.check(); };
  }
  function shareDlg(L) {
    if (!L.length) return toast('حدّد صورة أولًا');
    LAB.modal(`<h2>📤 مشاركة (Share)</h2><div class="pm-pr">${L.map(f => `<img src="${f.src}" alt="">`).join('')}</div><div class="fld" style="max-width:none"><label>شارك مع</label><select class="p2" id="shT"><option>المجموعات الأخرى في الصف</option><option>المعلم</option><option>بريد إلكتروني</option></select></div><div style="display:flex;gap:8px;margin-top:10px"><button class="pbtn" id="shOk">📤 مشاركة</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
    $('#shOk').onclick = () => { const P = LAB.st('mshares', []); P.push({ names: L.map(f => f.name), to: $('#shT').value, t: Date.now() }); LAB.st('mshares', P, 1); LAB.modal(); LAB.event('media:share'); toast('📤 تمت المشاركة مع «' + $('#shT').value + '»'); LAB.check(); };
  }
  /* ── المحرر ── */
  function edit(f) {
    mode = 'edit'; cur = f; setTitle(f.name + ' (تحرير)');
    body.innerHTML = `<div class="pm-top"><button class="tb" id="pmCancel">✕ إلغاء</button><b style="font-size:14px">${esc(f.name)}</b><span class="sp"></span><button class="tb" id="pmUA">↺ التراجع عن الكل (Undo all)</button><button class="tb" id="pmUn">↶ تراجع</button>
      <button class="tb on" id="pmSave" style="font-weight:700">💾 حفظ نسخة (Save a copy)</button><span style="position:relative"><button class="tb" id="pmSD">▾</button><div id="pmSDm" style="display:none;position:absolute;top:100%;left:0;background:#fff;border-radius:6px;box-shadow:0 8px 24px #0005;min-width:150px;z-index:40;padding:4px 0"><button id="pmSv" style="display:block;width:100%;text-align:right;border:0;background:none;padding:8px 14px;font:13px Tajawal,sans-serif">💾 حفظ (Save)</button></div></span></div>
      <div class="pm-edit"><div class="pm-side"><div class="pm-tabs"><button data-p="crop" class="on">قص وتدوير</button><button data-p="filt">عوامل التصفية</button><button data-p="adj">تعديلات</button></div><div class="pm-pan" id="pmP"></div></div>
      <div class="pm-stage"><div class="pm-wrap" id="pmWr"><canvas id="pmCv"></canvas><div class="pm-crop" id="pmCr"><i style="left:-10px;top:-10px" data-h="tl"></i><i style="right:-10px;top:-10px" data-h="tr"></i><i style="left:-10px;bottom:-10px" data-h="bl"></i><i style="right:-10px;bottom:-10px" data-h="br"></i></div></div><div class="pm-tip" id="pmTip" style="display:none"></div></div></div>`;
    const cv = $('#pmCv', body), g = cv.getContext('2d'), E = { ops: [], und: [], tool: null, color: '#ffffff', text: '' };
    let orig = null, base = null, cropOn = true, crop = [.1, .1, .9, .9], ratio = 0, red0 = 0;
    const log = (op, extra) => { E.ops.push(Object.assign({ op }, extra || {})); LAB.event('media:' + op); LAB.check(); };
    const pushU = () => { E.und.push(g.getImageData(0, 0, cv.width, cv.height)); if (E.und.length > 15) E.und.shift(); };
    const putU = im => { cv.width = im.width; cv.height = im.height; g.putImageData(im, 0, 0); };
    const px = fn => { const im = g.getImageData(0, 0, cv.width, cv.height); fn(im.data, im.width, im.height); g.putImageData(im, 0, 0); };
    const tip = t => { const e = $('#pmTip', body); e.style.display = t ? '' : 'none'; e.textContent = t || ''; };
    const img = new Image(); img.onload = () => { const nw = img.naturalWidth || 400, nh = img.naturalHeight || 300, vec = /^data:image\/svg/.test(f.src), s = vec ? 640 / nw : Math.min(640 / Math.max(nw, nh), 2); cv.width = Math.round(nw * s); cv.height = Math.round(nh * s); g.drawImage(img, 0, 0, cv.width, cv.height); orig = g.getImageData(0, 0, cv.width, cv.height); red0 = f.red0 != null ? f.red0 : redCount(orig.data); showCrop(); }; img.src = f.src;
    function showCrop() { const c = $('#pmCr', body); c.style.display = tabNow === 'crop' && cropOn ? 'block' : 'none'; const [a, b, x, y] = crop; c.style.left = a * 100 + '%'; c.style.top = b * 100 + '%'; c.style.width = (x - a) * 100 + '%'; c.style.height = (y - b) * 100 + '%'; }
    let tabNow = 'crop';
    const rot = () => { pushU(); const t = document.createElement('canvas'); t.width = cv.height; t.height = cv.width; const x = t.getContext('2d'); x.translate(t.width, 0); x.rotate(Math.PI / 2); x.drawImage(cv, 0, 0); cv.width = t.width; cv.height = t.height; g.drawImage(t, 0, 0); log('rotate'); };
    const flip = () => { pushU(); const t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; t.getContext('2d').drawImage(cv, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.save(); g.translate(cv.width, 0); g.scale(-1, 1); g.drawImage(t, 0, 0); g.restore(); log('flip'); };
    const doCrop = () => { const [a, b, x, y] = crop, sx = Math.round(a * cv.width), sy = Math.round(b * cv.height), sw = Math.max(20, Math.round((x - a) * cv.width)), sh = Math.max(20, Math.round((y - b) * cv.height)); if (sw >= cv.width - 2 && sh >= cv.height - 2) return toast('اسحب أركان الإطار لتحديد الجزء الذي تريد الاحتفاظ به'); pushU(); const im = g.getImageData(sx, sy, sw, sh); cv.width = sw; cv.height = sh; g.putImageData(im, 0, 0); crop = [.1, .1, .9, .9]; log('crop', { w: sw, h: sh }); showCrop(); };
    function panel(p) {
      tabNow = p; tip(''); E.tool = null; $$('.pm-tabs button', body).forEach(b => b.classList.toggle('on', b.dataset.p === p)); const P = $('#pmP', body);
      if (p === 'crop') { P.innerHTML = `<h4>قص وتدوير (Crop and rotate)</h4><button class="bt" id="bRot">⟳ تدوير (Rotate) ٩٠°</button><button class="bt" id="bFlip">⇋ قلب أفقي (Flip)</button><h4>القص</h4><div style="display:flex;gap:4px;flex-wrap:wrap" id="rat">${[['حر', 0], ['١:١', 1], ['٤:٣', 4 / 3], ['١٦:٩', 16 / 9]].map(([n, r]) => `<button class="bt" style="width:auto;flex:1;padding:0 6px;text-align:center" data-r="${r}">${n}</button>`).join('')}</div><button class="bt on" id="bCrop" style="margin-top:6px;text-align:center">✂️ تطبيق القص</button><p style="color:#667;font-size:12px;line-height:1.7">اسحب الأركان البيضاء لتحديد الجزء الذي تريد الاحتفاظ به، ثم اضغط «تطبيق القص».</p><h4>تغيير الحجم (Resize)</h4><div style="display:flex;gap:4px">${[['٧٥٪', .75], ['٥٠٪', .5], ['٢٥٪', .25]].map(([n, r]) => `<button class="bt" style="flex:1;text-align:center;padding:0" data-sz="${r}">${n}</button>`).join('')}</div>`;
        $('#bRot', body).onclick = rot; $('#bFlip', body).onclick = flip; $('#bCrop', body).onclick = doCrop;
        $$('[data-r]', body).forEach(b => b.onclick = () => { ratio = +b.dataset.r; if (ratio) { const cw = cv.width, ch = cv.height; let w = .8, h = w * cw / ratio / ch; if (h > .9) { h = .8; w = h * ch * ratio / cw; } crop = [.5 - w / 2, .5 - h / 2, .5 + w / 2, .5 + h / 2]; showCrop(); } });
        $$('[data-sz]', body).forEach(b => b.onclick = () => { pushU(); const k = +b.dataset.sz, im = g.getImageData(0, 0, cv.width, cv.height), t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; t.getContext('2d').putImageData(im, 0, 0); cv.width = Math.round(t.width * k); cv.height = Math.round(t.height * k); g.drawImage(t, 0, 0, cv.width, cv.height); log('resize', { k }); });
      }
      if (p === 'filt') { P.innerHTML = `<h4>عوامل التصفية (Filters)</h4><div class="pm-fl" id="fl">${FILTERS.map(([k, n]) => `<button data-f="${k}"><canvas width="100" height="70"></canvas>${n}</button>`).join('')}</div>`;
        const sm = document.createElement('canvas'); sm.width = 100; sm.height = 70; sm.getContext('2d').drawImage(cv, 0, 0, 100, 70);
        $$('[data-f]', body).forEach(b => { const fl = FILTERS.find(x => x[0] === b.dataset.f), c = $('canvas', b), x = c.getContext('2d'); x.drawImage(sm, 0, 0); if (fl[2]) { const im = x.getImageData(0, 0, 100, 70); fl[2](im.data, 100, 70); x.putImageData(im, 0, 0); }
          b.onclick = () => { if (!fl[2]) return toast('هذه هي الصورة الأصلية — اختر عامل تصفية'); pushU(); px(fl[2]); $$('[data-f]', body).forEach(y => y.classList.toggle('on', y === b)); log('filter', { name: fl[0] }); tip('تم تطبيق «' + fl[1] + '» — اضغط «حفظ نسخة» لحفظ التأثير'); }; }); }
      if (p === 'adj') { P.innerHTML = `<h4>الإضاءة (Light)</h4><label>السطوع <b id="vb">٠</b></label><input type="range" data-a="b" min="-60" max="60" value="0"><label>التباين <b id="vc">٠</b></label><input type="range" data-a="c" min="-60" max="60" value="0"><h4>اللون (Color)</h4><label>التشبع <b id="vs">٠</b></label><input type="range" data-a="s" min="-100" max="100" value="0"><label>الدفء <b id="vw">٠</b></label><input type="range" data-a="w" min="-50" max="50" value="0"><h4>إصلاح الصورة</h4><button class="bt" id="tRed">👁️ العين الحمراء (Red eye)</button><button class="bt" id="tSpot">🔧 إصلاح الأخطاء (Spot fix)</button><button class="bt" id="tTxt">🔤 إضافة نص</button><div style="display:flex;gap:4px;margin-top:4px" id="tcol">${PCOL.map(c => `<button style="width:24px;height:24px;border-radius:50%;border:2px solid ${c === E.color ? '#0a74c9' : '#bbb'};background:${c}" data-c="${c}"></button>`).join('')}</div><p style="color:#667;font-size:12px;line-height:1.7" id="adjH">اختر أداة ثم اضغط على الصورة. لإصلاح العين الحمراء اضغط على العين، ولإزالة البقع اضغط على البقعة.</p>`;
        let snap = null; const params = { b: 0, c: 0, s: 0, w: 0 };
        $$('[data-a]', body).forEach(r => { r.oninput = () => { if (!snap) snap = g.getImageData(0, 0, cv.width, cv.height); params[r.dataset.a] = +r.value; $('#v' + r.dataset.a, body).textContent = AR(r.value); const im = g.createImageData(snap.width, snap.height); adjustPx(snap.data, im.data, params); g.putImageData(im, 0, 0); };
          r.onchange = () => { if (!snap) return; const cur2 = g.getImageData(0, 0, cv.width, cv.height); E.und.push(snap); g.putImageData(cur2, 0, 0); snap = null; log('adjust', { k: r.dataset.a }); $$('[data-a]', body).forEach(x => { x.value = 0; }); ['b', 'c', 's', 'w'].forEach(k => { params[k] = 0; $('#v' + k, body).textContent = '٠'; }); }; });
        const setTool = (t, msg) => { E.tool = E.tool === t ? null : t; ['tRed', 'tSpot', 'tTxt'].forEach(id => $('#' + id, body).classList.toggle('on', E.tool === ({ tRed: 'red', tSpot: 'spot', tTxt: 'text' })[id])); tip(E.tool ? msg : ''); cv.style.cursor = E.tool ? 'crosshair' : ''; };
        $('#tRed', body).onclick = () => setTool('red', 'اضغط على العين الحمراء في الصورة'); $('#tSpot', body).onclick = () => setTool('spot', 'اضغط على البقعة الداكنة لإزالتها');
        $('#tTxt', body).onclick = () => LAB.prompt2('اكتب النص الذي تريد إضافته', E.text, t => { if (!t) return; E.text = t; setTool('text', 'اضغط على المكان الذي تريد وضع النص فيه'); E.tool = 'text'; });
        $$('[data-c]', $('#tcol', body)).forEach(b => b.onclick = () => { E.color = b.dataset.c; $$('[data-c]', $('#tcol', body)).forEach(x => x.style.borderColor = x === b ? '#0a74c9' : '#bbb'); });
      }
      showCrop();
    }
    $$('.pm-tabs button', body).forEach(b => b.onclick = () => panel(b.dataset.p));
    /* مؤشر الفأرة على اللوحة */
    const cpos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    cv.addEventListener('pointerdown', e => {
      if (!E.tool) return; const [x, y] = cpos(e), R = Math.max(12, Math.round(cv.width / 20));
      if (E.tool === 'red') { pushU(); let n = 0; px((d, w, h) => { for (let j = Math.max(0, Math.round(y - R * 2)); j < Math.min(h, y + R * 2); j++) for (let i = Math.max(0, Math.round(x - R * 2)); i < Math.min(w, x + R * 2); i++) { if (Math.hypot(i - x, j - y) > R * 2) continue; const k = (j * w + i) * 4; if (d[k] > 130 && d[k] > 1.8 * Math.max(d[k + 1], d[k + 2])) { const v = (d[k + 1] + d[k + 2]) / 2 * .55; d[k] = d[k + 1] = d[k + 2] = v; n++; } } }); if (!n) { E.und.pop(); return tip('لم تُصَب عين حمراء هنا — اضغط على مركز العين'); } log('redeye', { n }); tip('تم إصلاح العين الحمراء ✔'); return; }
      if (E.tool === 'spot') { pushU(); let n = 0; const Rs = Math.max(10, Math.round(cv.width / 36)); px((d, w, h) => { let r = 0, gg = 0, b = 0, c = 0; for (let a = 0; a < 48; a++) for (const rr of [Rs + 3, Rs + 6]) { const i = Math.round(x + Math.cos(a / 48 * 6.283) * rr), j = Math.round(y + Math.sin(a / 48 * 6.283) * rr); if (i < 0 || j < 0 || i >= w || j >= h) continue; const k = (j * w + i) * 4; r += d[k]; gg += d[k + 1]; b += d[k + 2]; c++; } if (!c) return; r /= c; gg /= c; b /= c; for (let j = Math.max(0, Math.round(y - Rs)); j < Math.min(h, y + Rs); j++) for (let i = Math.max(0, Math.round(x - Rs)); i < Math.min(w, x + Rs); i++) { if (Math.hypot(i - x, j - y) > Rs) continue; const k = (j * w + i) * 4; if (Math.abs(d[k] - r) + Math.abs(d[k + 1] - gg) + Math.abs(d[k + 2] - b) > 90) n++; d[k] = r; d[k + 1] = gg; d[k + 2] = b; } }); if (n < 12) { putU(E.und.pop()); return tip('لا توجد بقعة هنا — اضغط على وسط البقعة الداكنة'); } log('spot', { n }); tip('أُزيلت البقعة ✔'); return; }
      if (E.tool === 'text') { pushU(); const fs = Math.round(cv.width / 14); g.font = `800 ${fs}px Tajawal, sans-serif`; g.textAlign = 'center'; g.lineWidth = fs / 8; g.strokeStyle = E.color === '#ffffff' ? '#000' : '#fff'; g.strokeText(E.text, x, y); g.fillStyle = E.color; g.fillText(E.text, x, y); log('text'); tip('أُضيف النص ✔'); }
    });
    /* سحب إطار القص */
    const cr = $('#pmCr', body);
    cr.addEventListener('pointerdown', e => { e.preventDefault(); const h = e.target.dataset.h, r = $('#pmWr', body).getBoundingClientRect(), c0 = crop.slice(), sx = e.clientX, sy = e.clientY; try { cr.setPointerCapture(e.pointerId); } catch (x) {}
      const mv = ev => { const dx = (ev.clientX - sx) / r.width, dy = (ev.clientY - sy) / r.height; let [a, b, x, y] = c0; const cl = v => Math.max(0, Math.min(1, v));
        if (!h) { const w = x - a, hh = y - b; a = Math.max(0, Math.min(1 - w, a + dx)); b = Math.max(0, Math.min(1 - hh, b + dy)); x = a + w; y = b + hh; } else { if (h.includes('l')) a = Math.min(cl(a + dx), x - .08); else x = Math.max(cl(x + dx), a + .08); if (h.includes('t')) b = Math.min(cl(b + dy), y - .08); else y = Math.max(cl(y + dy), b + .08); if (ratio) { const ww = (x - a) * cv.width; const hh = ww / ratio / cv.height; if (h.includes('t')) b = y - hh; else y = b + hh; if (b < 0 || y > 1) return; } }
        crop = [a, b, x, y]; showCrop(); };
      const up = () => { cr.removeEventListener('pointermove', mv); cr.removeEventListener('pointerup', up); }; cr.addEventListener('pointermove', mv); cr.addEventListener('pointerup', up); });
    $('#pmUn', body).onclick = () => { if (E.und.length) { putU(E.und.pop()); E.ops.pop(); } };
    $('#pmUA', body).onclick = () => { if (orig) { putU(orig); E.und = []; E.ops = []; crop = [.1, .1, .9, .9]; showCrop(); LAB.event('media:undoall'); tip('تم التراجع عن كل التعديلات'); } };
    $('#pmCancel', body).onclick = () => view(f);
    const sd = $('#pmSDm', body); $('#pmSD', body).onclick = e => { e.stopPropagation(); sd.style.display = sd.style.display === 'block' ? 'none' : 'block'; }; body.onmousedown = e => { if (!e.target.closest('#pmSD,#pmSDm')) sd.style.display = 'none'; };
    const out = () => { let s = cv.toDataURL('image/png'); if (s.length > 700000) s = cv.toDataURL('image/jpeg', .82); return s; };
    const meta = () => ({ edits: (f.edits || []).concat(E.ops), red0, redNow: redCount(g.getImageData(0, 0, cv.width, cv.height).data), w: cv.width, h: cv.height });
    $('#pmSave', body).onclick = () => { if (!E.ops.length) return toast('لم تُجرِ أي تعديل بعد'); saveDialog('💾 حفظ نسخة (Save a copy)', f.name + ' (معدّلة)', [['png', 'صورة PNG (‎*.png)']], (nm, ext, d) => { const it = FS().add(Object.assign({ name: nm, ext: 'png', app: 'media', src: out(), loc: d.loc, folder: d.folder, from: 'media', parent: f.name, topic: f.topic }, meta())); LAB.event('media:save'); toast('✔ حُفظت النسخة «' + it.name + '»'); view(it); LAB.check(); }, f.folder || ''); };
    $('#pmSv', body).onclick = () => { sd.style.display = 'none'; if (!E.ops.length) return toast('لم تُجرِ أي تعديل بعد'); const L = FS().all(), it = L.find(x => keyOf(x) === keyOf(f)); if (!it) return; Object.assign(it, { src: out(), from: 'media', t: Date.now() }, meta()); FS().put(L); LAB.event('media:save'); toast('✔ تم حفظ التغييرات في «' + f.name + '»'); view(it); LAB.check(); };
    panel('crop');
  }
  W.onArg = f => { if (f && f.addImage) return; if (isImg(f)) view(f); };
  if (file && isImg(file)) { view(file); } else lib();
  W.showTab = t => { if (mode === 'view' && t === 'edit') edit(cur); };
  W.refresh = () => { if (mode === 'lib') lib(); };
  LAB.media.W = W;
} });
})();
