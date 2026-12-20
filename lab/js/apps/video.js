/* تطبيق: محرر الفيديو (يشبه محرر الفيديو في تطبيق صور مايكروسوفت) — لوحة عمل، حركة، تأثيرات، نص، صوت، تصدير
   واجهة: LAB.video */
(function () {
const { $, $$, el, AR } = LAB;
const toast = LAB.toast;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FS = () => LAB.files, AEn = () => LAB.AE;
const keyOf = f => FS().key(f);
const imgOk = f => f && ['png', 'jpg', 'svg'].includes(f.ext) && f.src && !f.bin;
const audOk = f => f && ['wav', 'mp3', 'm4a'].includes(f.ext) && f.src && !f.bin;
const SIZES = [['صغير (Small)', 'small', '٤٨٠ × ٢٧٠'], ['متوسط (Medium)', 'medium', '٧٢٠ × ٤٠٥'], ['كبير (Large)', 'large', '١٠٨٠ × ٦٠٧']];
const MOTIONS = [['none', 'بلا حركة'], ['zin', 'تقريب (Zoom in)'], ['zout', 'تبعيد (Zoom out)'], ['panr', 'تحريك لليمين (Pan right)'], ['panl', 'تحريك لليسار (Pan left)'], ['ken', 'تقريب مع تحريك']];
const FX3D = [['none', 'بلا تأثير'], ['fade', 'ظهور تدريجي'], ['flip', 'انقلاب'], ['slide', 'انزلاق'], ['spin', 'دوران'], ['cube', 'مكعب'], ['burst', 'انفجار']];
const TSTYLES = [['plain', 'عادي'], ['bold', 'عريض بإطار'], ['bar', 'شريط ملوّن'], ['gold', 'ذهبي']];
const BGM = [['music', 'لحن هادئ'], ['birds', 'أصوات الطيور'], ['water', 'خرير الماء']];
let VP = null; /* مشروع الفيديو الحالي */
const defProj = () => ({ name: 'مشروع فيديو جديد', lib: [], clips: [], audio: null, vol: .8 });
const loadProj = () => { const p = LAB.st('vproj', null); VP = p ? Object.assign(defProj(), p) : defProj(); VP._pid = LAB.P && LAB.P.id; return VP; };
const curP = () => (VP && VP._pid === (LAB.P && LAB.P.id) ? VP : loadProj());
const saveProj = () => LAB.st('vproj', VP, 1);
const find = fk => FS() && FS().live().find(f => keyOf(f) === fk);
const cache = {};
function getImg(src, cb) { let c = cache[src]; if (!c) { c = cache[src] = new Image(); c.onload = () => { c._ok = 1; cb && cb(); }; c.src = src; } return c._ok ? c : null; }
const filtCache = {};
function filtered(im, src, fl) {
  if (!fl || fl === 'orig') return im; const k = src.length + ':' + src.slice(-40) + fl; if (filtCache[k]) return filtCache[k];
  const F = LAB.media && LAB.media.FILTERS && LAB.media.FILTERS.find(x => x[0] === fl); if (!F || !F[2]) return im;
  const c = document.createElement('canvas'); c.width = 480; c.height = Math.round(480 * (im.naturalHeight || 300) / (im.naturalWidth || 400)); const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height); const d = g.getImageData(0, 0, c.width, c.height); F[2](d.data, c.width, c.height); g.putImageData(d, 0, 0); return filtCache[k] = c;
}
const totalDur = P => P.clips.reduce((s, c) => s + c.dur, 0);
function drawFrame(cv, P, t, redraw) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height; g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  if (!P.clips.length) { g.fillStyle = '#9aa3ad'; g.font = `${W / 22}px Tajawal, sans-serif`; g.textAlign = 'center'; g.fillText('ضع الصور في لوحة العمل لتظهر هنا', W / 2, H / 2); return; }
  let acc = 0, idx = P.clips.length - 1, lt = P.clips[idx].dur;
  for (let i = 0; i < P.clips.length; i++) { if (t < acc + P.clips[i].dur) { idx = i; lt = t - acc; break; } acc += P.clips[i].dur; }
  const c = P.clips[idx], f = find(c.fk), p = Math.max(0, Math.min(1, lt / c.dur));
  const base = f && getImg(f.src, redraw);
  if (!base) { g.fillStyle = '#333'; g.fillRect(0, 0, W, H); return; }
  const im = filtered(base, f.src, c.filter), iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, s0 = Math.max(W / iw, H / ih);
  let s = s0, ox = 0, oy = 0;
  if (c.motion === 'zin') s = s0 * (1 + .3 * p); else if (c.motion === 'zout') s = s0 * (1.3 - .3 * p); else if (c.motion === 'panr') { s = s0 * 1.25; ox = (p - .5) * W * .18; } else if (c.motion === 'panl') { s = s0 * 1.25; ox = (.5 - p) * W * .18; } else if (c.motion === 'ken') { s = s0 * (1 + .25 * p); ox = (p - .5) * W * .1; }
  const tt = Math.min(1, lt / .9), k = (c.fxp == null ? 60 : c.fxp) / 100; let a = 1, sx = 1, sy = 1, rot = 0, tx = 0, sc = 1;
  if (c.fx === 'fade') a = tt; else if (c.fx === 'flip') sx = Math.max(.02, Math.abs(Math.cos((1 - tt) * Math.PI / 2 * (.5 + k)))); else if (c.fx === 'slide') tx = (1 - tt) * W * (.4 + k); else if (c.fx === 'spin') { rot = (1 - tt) * Math.PI * 2 * k; sc = .2 + .8 * tt; } else if (c.fx === 'cube') { sx = Math.max(.05, tt); sy = .85 + .15 * tt; } else if (c.fx === 'burst') { sc = 1 + (1 - tt) * 1.6 * k; a = tt; }
  g.save(); g.globalAlpha = a; g.translate(W / 2 + tx, H / 2); g.rotate(rot); g.scale(sx * sc, sy * sc); g.drawImage(im, -iw * s / 2 + ox, -ih * s / 2 + oy, iw * s, ih * s); g.restore();
  if (c.text && c.text.t) {
    const T = c.text, fs = Math.round(H / 8); g.save(); g.font = `800 ${fs}px Tajawal, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const y = T.pos === 'top' ? H * .16 : T.pos === 'mid' ? H * .5 : H * .84; g.globalAlpha = Math.min(1, lt / .5);
    if (T.style === 'bar') { const w = Math.min(W * .94, g.measureText(T.t).width + 50); g.fillStyle = '#0a74c9cc'; g.fillRect(W / 2 - w / 2, y - fs * .75, w, fs * 1.5); g.fillStyle = '#fff'; g.fillText(T.t, W / 2, y); }
    else if (T.style === 'bold') { g.lineWidth = fs / 6; g.strokeStyle = '#000'; g.lineJoin = 'round'; g.strokeText(T.t, W / 2, y); g.fillStyle = '#fff'; g.fillText(T.t, W / 2, y); }
    else if (T.style === 'gold') { const gr = g.createLinearGradient(0, y - fs / 2, 0, y + fs / 2); gr.addColorStop(0, '#fff2a8'); gr.addColorStop(1, '#d4a017'); g.shadowColor = '#000a'; g.shadowBlur = 8; g.fillStyle = gr; g.fillText(T.t, W / 2, y); }
    else { g.shadowColor = '#0009'; g.shadowBlur = 6; g.fillStyle = '#fff'; g.fillText(T.t, W / 2, y); }
    g.restore();
  }
}
function audioFor(P) {
  if (!P.audio) return null; const AE = AEn(); let d = null;
  if (P.audio.type === 'file') { const f = find(P.audio.fk); d = f ? AE.parse(f.src) : null; } else d = AE.synth(P.audio.id, 8);
  if (!d || !d.length) return null; const n = Math.floor(totalDur(P) * AE.SR), o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = d[i % d.length] * (P.vol == null ? .8 : P.vol); return o;
}
/* مشغّل مشترك: يرسم ويشغّل الصوت */
function makePlayer(cv, getP, tick) {
  let t = 0, run = false, raf = 0, t0 = 0, aud = null;
  const draw = () => drawFrame(cv, getP(), t, draw);
  const loop = () => { if (!run) return; t = (performance.now() - t0) / 1000; const D = totalDur(getP()); if (t >= D) { t = D; stop(); tick && tick(t, D, true); draw(); return; } draw(); tick && tick(t, D); raf = requestAnimationFrame(loop); };
  function play() { const P = getP(); if (!P.clips.length) return false; if (t >= totalDur(P) - .05) t = 0; run = true; t0 = performance.now() - t * 1000; const a = audioFor(P); if (a) aud = AEn().play(a, { from: t }); LAB.event('video:played'); loop(); return true; }
  function stop() { run = false; cancelAnimationFrame(raf); if (aud) { aud.stop(); aud = null; } }
  return { play, stop, draw, seek(x) { t = x; draw(); }, get t() { return t; }, get running() { return run; } };
}
const fmtT = s => AR(Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'));

LAB.video = { win: () => LAB.wins.video || null, proj: curP,
  info() {
    const P = curP(), ex = FS() ? FS().live().filter(f => f.ext === 'mp4' && f.from === 'video') : [];
    return { lib: P.lib.length, clips: P.clips.length, motions: P.clips.filter(c => c.motion && c.motion !== 'none').length, fxs: P.clips.filter(c => c.fx && c.fx !== 'none').length, texts: P.clips.filter(c => c.text && c.text.t).length, splits: P.clips.filter(c => c.sp).length, filters: P.clips.filter(c => c.filter && c.filter !== 'orig').length, audio: !!P.audio, audioFile: !!(P.audio && P.audio.type === 'file'), exported: ex, played: !!LAB.seen['video:played'], shared: !!LAB.seen['video:share'], named: P.name && P.name !== 'مشروع فيديو جديد' };
  } };
LAB.registerApp('video', { n: 'محرر الفيديو', ar: 'محرر الفيديو (صور مايكروسوفت)', ic: '🎬', c: '#7b3fb8', w: 880, h: 650, css: `
.vd-top{display:flex;gap:6px;align-items:center;padding:6px 10px 6px 26px;background:#fff;border-bottom:1px solid #e1e4e8;flex-wrap:wrap}
.vd-top .tb,.vd-tool .tb{height:32px;border:1px solid transparent;border-radius:6px;background:none;font-size:13px;padding:0 10px;font-family:inherit;color:#222}
.vd-top .tb:hover,.vd-tool .tb:hover{background:#efe6f8;border-color:#cdb6e6}.vd-top .tb.pri{background:#7b3fb8;color:#fff;font-weight:700}.vd-top .tb:disabled,.vd-tool .tb:disabled{opacity:.4;cursor:default}
.vd-top h3{margin:0 4px;font-size:15px;color:#7b3fb8}.vd-top .sp{flex:1}
.vd-mid{display:flex;flex:1;min-height:0;background:#f4f1f8}
.vd-lib{width:210px;background:#fff;border-left:1px solid #e1e4e8;display:flex;flex-direction:column;min-height:0}
.vd-lib h4{margin:0;padding:8px 10px;font-size:13px;background:#efe6f8;color:#5a2d8c}
.vd-libl{flex:1;overflow:auto;padding:6px;display:grid;grid-template-columns:1fr 1fr;gap:6px;align-content:start}
.vd-li{position:relative;border:2px solid transparent;border-radius:6px;overflow:hidden;background:#eee;cursor:pointer;font-size:11px}.vd-li img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block}.vd-li.on{border-color:#7b3fb8}
.vd-li .ck{position:absolute;top:3px;right:3px;width:18px;height:18px;border-radius:50%;background:#fff;border:2px solid #7b3fb8;font-size:11px;color:#fff;display:flex;align-items:center;justify-content:center}.vd-li.on .ck{background:#7b3fb8}
.vd-prev{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:10px}
.vd-prev canvas{width:100%;max-width:520px;aspect-ratio:16/9;background:#000;border-radius:8px;box-shadow:0 4px 16px #0004}
.vd-ctl{display:flex;gap:8px;align-items:center;width:100%;max-width:520px}.vd-ctl input{flex:1}.vd-ctl button{width:38px;height:34px;border:0;border-radius:8px;background:#7b3fb8;color:#fff;font-size:16px}.vd-ctl span{font-size:12px;direction:ltr;min-width:80px;text-align:center}
.vd-tool{display:flex;gap:4px;align-items:center;padding:4px 8px;background:#fff;border-top:1px solid #e1e4e8;border-bottom:1px solid #e1e4e8;flex-wrap:wrap}
.vd-tool .tb{border-color:#e1d6ee}.vd-tool .sep{width:1px;height:22px;background:#ddd;margin:0 4px}
.vd-sb{height:138px;background:#e9e3f1;overflow-x:auto;overflow-y:hidden;display:flex;gap:8px;padding:8px 10px;align-items:flex-start;direction:rtl;flex:none}
.vd-c{width:124px;flex:none;background:#fff;border-radius:8px;border:3px solid transparent;overflow:hidden;position:relative;touch-action:none;cursor:grab;user-select:none}
.vd-c img,.vd-c canvas{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;pointer-events:none}.vd-c.on{border-color:#7b3fb8}.vd-c.drag{opacity:.6;z-index:5;cursor:grabbing}
.vd-c .m{padding:3px 6px;font-size:11px;display:flex;justify-content:space-between;gap:2px;color:#456}.vd-c .tg{position:absolute;top:3px;left:3px;font-size:11px;background:#7b3fb8;color:#fff;border-radius:8px;padding:0 5px}
.vd-c .n{position:absolute;top:3px;right:3px;background:#0008;color:#fff;border-radius:50%;width:18px;height:18px;font-size:11px;display:flex;align-items:center;justify-content:center}
.vd-empty{margin:auto;color:#7a6a90;font-size:14px;text-align:center;padding:10px}
.vd-dlg label{display:block;margin:8px 0 3px;font-size:13px}
.vd-opts{display:grid;grid-template-columns:1fr 1fr;gap:6px}.vd-opts button{height:38px;border:2px solid #d8dde2;border-radius:8px;background:#fff;font-family:inherit;font-size:13px}.vd-opts button.on{border-color:#7b3fb8;background:#efe6f8}
.vd-pl{position:absolute;inset:0;background:#000d;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
.vd-pl canvas{width:min(94%,640px);aspect-ratio:16/9;background:#000;border-radius:8px}.vd-pl .row{display:flex;gap:8px}
.vd-prog{height:12px;background:#e3e6ea;border-radius:8px;overflow:hidden}.vd-prog i{display:block;height:100%;width:0;background:#7b3fb8}
`, open(W, arg) {
  curP(); let sel = -1, libSel = new Set(), pl = null;
  W.body.innerHTML = `<div class="vd-top"><h3>🎬 محرر الفيديو</h3><button class="tb" id="vNew">➕ مشروع فيديو جديد (New video project)</button><span style="position:relative"><button class="tb" id="vAdd">📥 إضافة (Add) ▾</button><div id="vAddM" style="display:none;position:absolute;top:100%;right:0;background:#fff;border-radius:6px;box-shadow:0 8px 24px #0005;min-width:200px;z-index:40;padding:4px 0"><button id="vPC" style="display:block;width:100%;text-align:right;border:0;background:none;padding:8px 14px;font:13px Tajawal,sans-serif">💻 من هذا الكمبيوتر (From this PC)</button></div></span><span class="sp"></span><b id="vName" style="font-size:13px;cursor:pointer" title="اضغط لتغيير الاسم"></b><button class="tb pri" id="vFin">✅ إنهاء الفيديو (Finish video)</button></div>
  <div class="vd-mid"><div class="vd-lib"><h4>مكتبة المشروع (Project library)</h4><div class="vd-libl" id="vLib"></div><div style="padding:6px;border-top:1px solid #e1e4e8"><button class="tb" id="vPlace" style="width:100%;height:34px;border:1px solid #cdb6e6;border-radius:6px;background:#efe6f8;font:700 13px Tajawal,sans-serif">⬇ وضع في لوحة العمل (Place in storyboard)</button></div></div>
  <div class="vd-prev"><canvas width="640" height="360" id="vCv"></canvas><div class="vd-ctl"><button id="vPlay">▶</button><input type="range" id="vSeek" min="0" max="1000" value="0"><span id="vTm">٠:٠٠ / ٠:٠٠</span></div></div></div>
  <div class="vd-tool" id="vTool"><b style="font-size:12px;color:#5a2d8c">لوحة العمل (Storyboard)</b><button class="tb" data-t="dur">⏱ المدة (Duration)</button><button class="tb" data-t="split">✂ تقسيم (Split)</button><button class="tb" data-t="text">🔤 نص (Text)</button><button class="tb" data-t="motion">🎞 حركة (Motion)</button><button class="tb" data-t="fx">🧊 تأثيرات ثلاثية الأبعاد (3D effects)</button><button class="tb" data-t="filter">🎨 عوامل التصفية (Filters)</button><span class="sep"></span><button class="tb" data-t="left">▶ للأمام</button><button class="tb" data-t="right">◀ للخلف</button><button class="tb" data-t="del">🗑 إزالة</button><span class="sep"></span><button class="tb" data-t="audio">🎵 صوت مخصص (Custom audio)</button><button class="tb" data-t="bgm">🎼 موسيقى الخلفية (Background music)</button></div>
  <div class="vd-sb" id="vSb"></div>`;
  const cv = $('#vCv', W.body), tools = $$('#vTool [data-t]', W.body);
  const P = () => VP, chg = () => { saveProj(); LAB.check(); };
  const player = makePlayer(cv, P, (t, D, end) => { $('#vSeek', W.body).value = D ? Math.round(t / D * 1000) : 0; $('#vTm', W.body).textContent = fmtT(t) + ' / ' + fmtT(D); if (end) $('#vPlay', W.body).textContent = '▶'; });
  const redraw = () => { player.draw(); const D = totalDur(P()); $('#vTm', W.body).textContent = fmtT(player.t) + ' / ' + fmtT(D); };
  function libR() {
    const L = P().lib.map(find).filter(Boolean); P().lib = L.map(keyOf);
    $('#vLib', W.body).innerHTML = L.length ? L.map(f => `<div class="vd-li ${libSel.has(keyOf(f)) ? 'on' : ''}" data-k="${esc(keyOf(f))}" title="${esc(f.name)}"><span class="ck">✓</span><img src="${f.src}" alt="${esc(f.name)}"><div style="padding:2px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(f.name)}</div></div>`).join('') : '<div style="grid-column:1/-1;color:#7a6a90;font-size:12px;text-align:center;padding:16px 4px;line-height:1.8">المكتبة فارغة. اضغط «إضافة ← من هذا الكمبيوتر» لإضافة صور المشروع.</div>';
    $$('.vd-li', W.body).forEach(d => d.onclick = () => { const k = d.dataset.k; libSel.has(k) ? libSel.delete(k) : libSel.add(k); libR(); });
  }
  let drag = null;
  function sbR() {
    const S = $('#vSb', W.body), C = P().clips; $('#vName', W.body).textContent = '✏️ ' + P().name;
    S.innerHTML = C.length ? C.map((c, i) => { const f = find(c.fk); return `<div class="vd-c ${i === sel ? 'on' : ''}" data-i="${i}"><span class="n">${AR(i + 1)}</span>${c.text && c.text.t ? '<span class="tg">نص</span>' : ''}${f ? `<img src="${f.src}" alt="">` : '<div style="aspect-ratio:16/9;background:#ccc"></div>'}<div class="m"><span>${AR(c.dur)} ث</span><span>${c.motion && c.motion !== 'none' ? '🎞' : ''}${c.fx && c.fx !== 'none' ? '🧊' : ''}${c.filter && c.filter !== 'orig' ? '🎨' : ''}</span></div></div>`; }).join('') : '<div class="vd-empty">لوحة العمل فارغة — اختر صورًا من المكتبة ثم اضغط «وضع في لوحة العمل».</div>';
    $$('.vd-c', S).forEach(d => {
      d.addEventListener('pointerdown', e => { const i = +d.dataset.i, x0 = e.clientX; let moved = false; sel = i; $$('.vd-c', S).forEach(x => x.classList.toggle('on', x === d)); tb(); const cards = $$('.vd-c', S);
        const mv = ev => { if (Math.abs(ev.clientX - x0) > 8) { moved = true; d.classList.add('drag'); d.style.transform = `translateX(${ev.clientX - x0}px)`; } };
        const up = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); d.style.transform = ''; d.classList.remove('drag'); if (!moved) { const D0 = P().clips.slice(0, i).reduce((s, c) => s + c.dur, 0); player.seek(D0); return; }
          let to = i, best = 1e9; cards.forEach((c2, j) => { const r = c2.getBoundingClientRect(), cx = (r.left + r.right) / 2, dd = Math.abs(cx - ev.clientX); if (dd < best) { best = dd; to = j; } });
          if (to !== i) { const a = P().clips.splice(i, 1)[0]; P().clips.splice(to, 0, a); sel = to; LAB.event('video:reorder'); chg(); } sbR(); redraw(); };
        addEventListener('pointermove', mv); addEventListener('pointerup', up); });
    });
  }
  function tb() { tools.forEach(b => { const k = b.dataset.t; b.disabled = ['dur', 'split', 'text', 'motion', 'fx', 'filter', 'left', 'right', 'del'].includes(k) ? sel < 0 : (k === 'audio' || k === 'bgm') ? !P().clips.length : false; }); }
  const startOf = i => P().clips.slice(0, i).reduce((s, c) => s + c.dur, 0);
  function modalOpts(title, opts, curv, apply, extra, extraApply) {
    const c = P().clips[sel], old = c ? Object.assign({}, c) : null;
    LAB.modal(`<h2>${title}</h2><div class="vd-opts" id="vOp">${opts.map(([k, n]) => `<button data-k="${k}" class="${curv === k ? 'on' : ''}">${n}</button>`).join('')}</div>${extra || ''}<div style="display:flex;gap:8px;margin-top:14px"><button class="pbtn" id="vDone">تم (Done)</button><button class="sbtn" id="vCancel">إلغاء</button></div>`);
    let v = curv; $$('#vOp button', $('#mbox')).forEach(b => b.onclick = () => { v = b.dataset.k; $$('#vOp button', $('#mbox')).forEach(x => x.classList.toggle('on', x === b)); if (c) { apply(c, v, true); player.seek(startOf(sel) + .5); } });
    $('#vCancel').onclick = () => { if (c && old) Object.assign(c, old); LAB.modal(); redraw(); };
    $('#vDone').onclick = () => { LAB.modal(); const c2 = P().clips[sel]; if (c2) apply(c2, v); extraApply && c2 && extraApply(c2); chg(); sbR(); redraw(); };
  }
  const cur = () => P().clips[sel];
  const actions = {
    dur() { const c = cur(); LAB.modal(`<h2>المدة (Duration)</h2><label>مدة عرض الصورة بالثواني: <b id="dV">${AR(c.dur)}</b></label><input type="range" id="dR" min="1" max="10" value="${c.dur}" style="width:100%"><div style="display:flex;gap:8px;margin-top:12px"><button class="pbtn" id="dOk">تم (Done)</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`); $('#dR').oninput = e => $('#dV').textContent = AR(e.target.value); $('#dOk').onclick = () => { c.dur = +$('#dR').value; LAB.modal(); LAB.event('video:dur'); chg(); sbR(); redraw(); }; },
    text() { const c = cur(), T = c.text || { t: '', style: 'plain', pos: 'bot' }; LAB.modal(`<h2>نص (Text)</h2><label>اكتب النص الذي سيظهر فوق الصورة</label><input class="p2" id="tT" value="${esc(T.t)}" placeholder="مثال: حدائق الملك عبدالله العالمية"><label>نمط النص</label><div class="vd-opts" id="tS">${TSTYLES.map(([k, n]) => `<button data-k="${k}" class="${T.style === k ? 'on' : ''}">${n}</button>`).join('')}</div><label>الموضع</label><div class="vd-opts" id="tP">${[['top', 'أعلى'], ['mid', 'الوسط'], ['bot', 'أسفل']].map(([k, n]) => `<button data-k="${k}" class="${T.pos === k ? 'on' : ''}">${n}</button>`).join('')}</div><div style="display:flex;gap:8px;margin-top:14px"><button class="pbtn" id="tOk">تم (Done)</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`); let st = T.style, ps = T.pos; ['tS', 'tP'].forEach(id => $$('#' + id + ' button', $('#mbox')).forEach(b => b.onclick = () => { if (id === 'tS') st = b.dataset.k; else ps = b.dataset.k; $$('#' + id + ' button', $('#mbox')).forEach(x => x.classList.toggle('on', x === b)); }));
      $('#tOk').onclick = () => { const t = $('#tT').value.trim(); c.text = t ? { t, style: st, pos: ps } : null; LAB.modal(); if (t) LAB.event('video:text'); chg(); sbR(); player.seek(Math.min(.8, c.dur) + P().clips.slice(0, sel).reduce((s, x) => s + x.dur, 0)); }; },
    motion() { modalOpts('حركة (Motion)', MOTIONS, cur().motion || 'none', (c, v, prev) => { c.motion = v; if (!prev) LAB.event('video:motion'); }); },
    fx() { const c = cur(); modalOpts('تأثيرات ثلاثية الأبعاد (3D effects)', FX3D, c.fx || 'none', (c, v, prev) => { c.fx = v; if (!prev && v !== 'none') LAB.event('video:fx'); }, `<label>قوة التأثير: <b id="fxV">${AR(c.fxp == null ? 60 : c.fxp)}</b></label><input type="range" id="fxR" min="10" max="100" value="${c.fxp == null ? 60 : c.fxp}" style="width:100%">`, c2 => { c2.fxp = +$('#fxR').value; }); const r = $('#fxR'); if (r) r.oninput = e => $('#fxV').textContent = AR(e.target.value); },
    filter() { const F = (LAB.media && LAB.media.FILTERS) || []; modalOpts('عوامل التصفية (Filters)', F.map(x => [x[0], x[1]]), cur().filter || 'orig', (c, v, prev) => { c.filter = v; if (!prev && v !== 'orig') LAB.event('video:filter'); }); },
    split() { const c = cur(); if (c.dur < 2) return toast('المقطع أقصر من أن يُقسَّم — زد مدته أولًا'); const a = Math.floor(c.dur / 2), b = c.dur - a, c2 = JSON.parse(JSON.stringify(c)); c.dur = a; c.sp = 1; c2.dur = b; c2.sp = 1; c2.text = null; c2.fx = 'none'; P().clips.splice(sel + 1, 0, c2); LAB.event('video:split'); toast('✂ قُسِّم المقطع إلى جزأين'); chg(); sbR(); redraw(); },
    left() { const i = sel; if (i < P().clips.length - 1) { const a = P().clips.splice(i, 1)[0]; P().clips.splice(i + 1, 0, a); sel = i + 1; LAB.event('video:reorder'); chg(); sbR(); } },
    right() { const i = sel; if (i > 0) { const a = P().clips.splice(i, 1)[0]; P().clips.splice(i - 1, 0, a); sel = i - 1; LAB.event('video:reorder'); chg(); sbR(); } },
    del() { P().clips.splice(sel, 1); sel = Math.min(sel, P().clips.length - 1); chg(); sbR(); tb(); redraw(); },
    audio() { const A = FS().live().filter(audOk);
      LAB.modal(`<h2>صوت مخصص (Custom audio)</h2>${P().audio && P().audio.type === 'file' ? `<p style="font-size:13px">الصوت الحالي: <b>${esc((find(P().audio.fk) || {}).name || '—')}</b></p>` : ''}<p style="font-size:13px;margin:4px 0">اضغط «إضافة ملف صوتي (Add audio file)» ثم حدّد الملف الذي تريده:</p>${A.length ? `<div class="mdl" id="vA">${A.map((f, i) => `<button class="sbtn mdi" data-i="${i}">🎵 ${esc(f.name)}.${f.ext} <small>${AR(f.dur || 0)} ث</small></button>`).join('')}</div>` : '<p style="color:#a33">لا توجد ملفات صوتية في المستندات. سجّل صوتك أولًا ثم عد إلى هنا.</p>'}<label>مستوى الصوت: <b id="aV">${AR(Math.round(P().vol * 100))}</b></label><input type="range" id="aR" min="0" max="100" value="${Math.round(P().vol * 100)}" style="width:100%"><div style="display:flex;gap:8px;margin-top:12px">${P().audio ? '<button class="sbtn" id="aRm">إزالة الصوت</button>' : ''}<button class="pbtn" id="aOk">تم (Done)</button></div>`);
      let ch = null; $$('#vA .mdi', $('#mbox')).forEach(b => b.onclick = () => { ch = A[+b.dataset.i]; $$('#vA .mdi', $('#mbox')).forEach(x => x.style.outline = x === b ? '3px solid #7b3fb8' : ''); }); $('#aR').oninput = e => $('#aV').textContent = AR(e.target.value);
      const rm = $('#aRm'); if (rm) rm.onclick = () => { P().audio = null; LAB.modal(); chg(); };
      $('#aOk').onclick = () => { P().vol = +$('#aR').value / 100; if (ch) { P().audio = { type: 'file', fk: keyOf(ch) }; LAB.event('video:audio'); } LAB.modal(); chg(); redraw(); toast(ch ? '🎵 أُضيف الصوت إلى الفيديو' : 'تم ضبط مستوى الصوت'); }; },
    bgm() { modalOpts('موسيقى الخلفية (Background music)', [['', 'بلا موسيقى']].concat(BGM), P().audio && P().audio.type === 'bgm' ? P().audio.id : '', (c, v, prev) => { if (prev) return; if (!v) { if (P().audio && P().audio.type === 'bgm') P().audio = null; } else { P().audio = { type: 'bgm', id: v }; LAB.event('video:bgm'); } }); },
  };
  tools.forEach(b => b.onclick = () => { if (b.dataset.t !== 'audio' && b.dataset.t !== 'bgm' && sel < 0) return toast('اختر صورة من لوحة العمل أولًا'); actions[b.dataset.t](); });
  const am = $('#vAddM', W.body); $('#vAdd', W.body).onclick = e => { e.stopPropagation(); am.style.display = am.style.display === 'block' ? 'none' : 'block'; }; W.body.onmousedown = e => { if (!e.target.closest('#vAdd,#vAddM')) am.style.display = 'none'; };
  $('#vPC', W.body).onclick = () => { am.style.display = 'none'; const L = FS().live().filter(imgOk); const picked = new Set();
    LAB.modal(`<h2>📂 فتح — من هذا الكمبيوتر (From this PC)</h2>${L.length ? `<div style="display:flex;gap:6px;margin-bottom:8px"><button class="sbtn" id="vAll">تحديد الكل (Ctrl + A)</button></div><div class="picgrid" id="vPg">${L.map((f, i) => `<figure data-i="${i}" style="position:relative"><img src="${f.src}" alt="${esc(f.name)}"><figcaption>${esc(f.name)}</figcaption></figure>`).join('')}</div>` : '<p>لا توجد صور في المستندات. احفظ صورًا من الإنترنت أولًا.</p>'}<div style="display:flex;gap:8px;margin-top:12px"><button class="pbtn" id="vOpen">فتح (Open)</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
    const mark = () => $$('#vPg figure', $('#mbox')).forEach(f => f.style.outline = picked.has(+f.dataset.i) ? '4px solid #7b3fb8' : '');
    $$('#vPg figure', $('#mbox')).forEach(f => f.onclick = () => { const i = +f.dataset.i; picked.has(i) ? picked.delete(i) : picked.add(i); mark(); });
    const all = $('#vAll'); if (all) all.onclick = () => { L.forEach((x, i) => picked.add(i)); mark(); };
    $('#vOpen').onclick = () => { if (!picked.size) return toast('حدّد صورة واحدة على الأقل'); picked.forEach(i => { const k = keyOf(L[i]); if (!P().lib.includes(k)) P().lib.push(k); libSel.add(k); }); LAB.modal(); LAB.event('video:add'); chg(); libR(); }; };
  $('#vPlace', W.body).onclick = () => { if (!libSel.size) return toast('حدّد صورة من المكتبة أولًا'); const ks = P().lib.filter(k => libSel.has(k)); ks.forEach(k => P().clips.push({ fk: k, dur: 3, motion: 'none', fx: 'none', filter: 'orig', text: null })); libSel.clear(); LAB.event('video:place'); chg(); libR(); sel = P().clips.length - 1; sbR(); tb(); redraw(); };
  $('#vNew', W.body).onclick = () => LAB.prompt2('اكتب اسمًا للفيديو', '', nm => { if (!nm) return; player.stop(); VP = Object.assign(defProj(), { name: nm, _pid: LAB.P && LAB.P.id }); sel = -1; libSel.clear(); LAB.event('video:new'); chg(); libR(); sbR(); tb(); redraw(); $('#vPlay', W.body).textContent = '▶'; });
  $('#vName', W.body).onclick = () => LAB.prompt2('اسم الفيديو', P().name, nm => { if (!nm) return; P().name = nm; LAB.event('video:new'); chg(); sbR(); });
  $('#vPlay', W.body).onclick = () => { if (player.running) { player.stop(); $('#vPlay', W.body).textContent = '▶'; } else if (player.play()) $('#vPlay', W.body).textContent = '⏸'; else toast('ضع صورة واحدة على الأقل في لوحة العمل'); };
  $('#vSeek', W.body).oninput = e => { player.stop(); $('#vPlay', W.body).textContent = '▶'; player.seek(e.target.value / 1000 * totalDur(P())); redraw(); };
  /* إنهاء الفيديو وتصديره */
  $('#vFin', W.body).onclick = () => {
    if (!P().clips.length) return toast('ضع صورة واحدة على الأقل في لوحة العمل أولًا'); player.stop();
    LAB.modal(`<h2>إنهاء الفيديو (Finish video)</h2><p style="font-size:14px;margin:0 0 8px">اختر حجم الملف الذي تريد حفظه، وليكن متوسط (Medium) لحفظه بحجم مناسب للمشاركة:</p><div class="vd-opts" id="fsz">${SIZES.map(([n, k, d], i) => `<button data-k="${k}" class="${k === 'medium' ? 'on' : ''}" style="height:52px">${n}<br><small>${d}</small></button>`).join('')}</div><div style="display:flex;gap:8px;margin-top:14px"><button class="pbtn" id="fxp">تصدير (Export)</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
    let sz = 'medium'; $$('#fsz button', $('#mbox')).forEach(b => b.onclick = () => { sz = b.dataset.k; $$('#fsz button', $('#mbox')).forEach(x => x.classList.toggle('on', x === b)); });
    $('#fxp').onclick = () => { LAB.modal(`<h2>تصدير الفيديو</h2><div class="fld" style="max-width:none"><label>اكتب اسم ملف لمقطع الفيديو</label><input class="p2" id="fxN" value="${esc(P().name === 'مشروع فيديو جديد' ? 'فيديو مشروعي' : P().name)}"></div><div class="fld" style="max-width:none"><label>مكان الحفظ</label>${FS().destSelect('fxD')}</div><div style="display:flex;gap:8px;margin-top:12px"><button class="pbtn" id="fxGo">تصدير (Export)</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
      $('#fxGo').onclick = () => { const nm = $('#fxN').value.trim().replace(/[\\/:*?"<>|]/g, ''); if (!nm) return toast('اكتب اسمًا للملف'); const d = FS().destOf('fxD');
        LAB.modal(`<h2>⏳ جارٍ تصدير «${esc(nm)}»…</h2><div class="vd-prog"><i id="fxBar"></i></div><p style="font-size:13px;color:#667" id="fxT">تجميع الصور والتأثيرات والصوت…</p>`); let k = 0; const iv = setInterval(() => { k += 8 + Math.random() * 10; $('#fxBar').style.width = Math.min(100, k) + '%'; if (k >= 100) { clearInterval(iv); done(nm, d, sz); } }, 120); }; };
  };
  let dtry = 0;
  function done(nm, d, sz) {
    const f0 = find(P().clips[0].fk); if (f0 && !getImg(f0.src) && dtry++ < 10) return setTimeout(() => done(nm, d, sz), 150); dtry = 0;
    const th = document.createElement('canvas'); th.width = 160; th.height = 90; drawFrame(th, P(), .2); const D = totalDur(P()), mb = Math.max(1, Math.round(D * (sz === 'large' ? 3.2 : sz === 'small' ? .8 : 1.6) * 10) / 10);
    const snap = JSON.parse(JSON.stringify(P())); snap.name = nm;
    const it = FS().add({ name: nm, ext: 'mp4', app: 'video', loc: d.loc, folder: d.folder, from: 'video', proj: snap, thumb: th.toDataURL('image/jpeg', .7), dur: D, size: sz, mb, src: '' });
    LAB.event('video:export'); LAB.modal(); toast('✔ تم تصدير «' + it.name + '.mp4»'); LAB.check(); playFile(it, true);
  }
  function playFile(f, fresh) {
    pl && pl.remove(); const o = el('div', { class: 'vd-pl' }, `<canvas width="640" height="360"></canvas><div class="row"><button class="pbtn" id="pP">⏸ إيقاف مؤقت</button>${fresh ? '<button class="sbtn" id="pS">⋯ مشاهدة المزيد (See more) ◂ مشاركة (Share)</button>' : '<button class="sbtn" id="pS">📤 مشاركة</button>'}<button class="sbtn" id="pX">✕ إغلاق</button></div><div style="color:#fff;font-size:13px">${esc(f.name)}.mp4 — ${AR(Math.round(f.dur))} ثانية — ${AR(f.mb || 1)} ميغابايت</div>`); W.body.appendChild(o); pl = o;
    const pc = $('canvas', o), pp = makePlayer(pc, () => f.proj, (t, D, end) => { if (end) $('#pP', o).textContent = '▶ تشغيل'; });
    pp.play(); $('#pP', o).onclick = () => { if (pp.running) { pp.stop(); $('#pP', o).textContent = '▶ تشغيل'; } else { pp.play(); $('#pP', o).textContent = '⏸ إيقاف مؤقت'; } };
    $('#pX', o).onclick = () => { pp.stop(); o.remove(); pl = null; };
    $('#pS', o).onclick = () => { LAB.modal(`<h2>📤 مشاركة (Share)</h2><p style="font-size:14px">شارك مقطع الفيديو «${esc(f.name)}» مع زملائك في الفصل:</p><div class="fld" style="max-width:none"><label>شارك مع</label><select class="p2" id="vsT"><option>زملائي في الفصل (حسب تعليمات المعلم)</option><option>المعلم</option><option>بريد إلكتروني</option></select></div><div style="display:flex;gap:8px;margin-top:10px"><button class="pbtn" id="vsOk">📤 مشاركة</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`); $('#vsOk').onclick = () => { LAB.modal(); LAB.event('video:share'); toast('📤 تمت مشاركة الفيديو'); LAB.check(); }; };
  }
  W.onArg = a => { if (!a) return; if (a.addImage) { const k = keyOf(a.addImage); if (!P().lib.includes(k)) P().lib.push(k); libSel.add(k); chg(); libR(); toast('أُضيفت الصورة إلى مكتبة المشروع'); return; } if (a.ext === 'mp4' && a.proj) playFile(a); };
  W.onClose = () => { player.stop(); return true; };
  libR(); sbR(); tb(); redraw();
  if (arg) W.onArg(arg);
} });
})();
