/* تطبيق: نماذج مايكروسوفت (Microsoft Forms) — إنشاء استطلاع، معاينة، مشاركة رابط وهمي، استجابات وهمية من «الزملاء»، ملخص بمخططات، تصدير إلى إكسل
   إعدادات المشروع (اختيارية): LAB.P.forms = { count: 12, text: ['إجابة نصية', ...], names: [...] }   واجهة: LAB.forms
   تصميم: أ. فهد الشيخي */
(function () {
const { $, $$, el, AR } = LAB;
const toast = LAB.toast;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TYPES = { choice: ['🔘', 'اختيار'], text: ['✏️', 'نص'], rating: ['⭐', 'تقييم'], date: ['📅', 'تاريخ'] };
const NAMES = ['أحمد', 'سلمان', 'فيصل', 'خالد', 'محمد', 'عبدالله', 'ناصر', 'يوسف', 'سعد', 'راكان', 'تركي', 'بدر', 'فهد', 'ماجد', 'رياض', 'عمر'];
const TEXTS = ['أتمنى توفير عدد أكبر من الكتب', 'التنظيم ممتاز وأقترح تمديد وقت الاستعارة', 'أحتاج كتبًا عن الفضاء والعلوم', 'المكان هادئ ومناسب للقراءة', 'أقترح إضافة قسم للقصص المصورة', 'الخدمة جيدة وسريعة', 'أرجو توفير كتب إلكترونية أيضًا', 'أفضل أن تكون ساعات العمل أطول'];
let F = null;
const nowT = () => new Date().toLocaleTimeString('ar-SA', { hour: 'numeric', minute: '2-digit' });
function load() { F = LAB.st('forms', null) || { n: 0, list: [] }; F._pid = LAB.P && LAB.P.id; F.ev = F.ev || {}; }
const st = () => { if (!F || F._pid !== (LAB.P && LAB.P.id)) load(); return F; };
const save = () => LAB.st('forms', F, 1);
const ev = k => { st().ev[k] = 1; save(); LAB.event('forms:' + k); };
const cfg = () => (LAB.P && LAB.P.forms) || {};
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function fakeResp(f, k) {
  const r = rng(k * 7919 + f.id * 31 + 5), names = cfg().names || NAMES, tx = cfg().text || TEXTS, a = {};
  f.qs.forEach((q, i) => {
    if (q.t === 'choice') { const o = q.opts.filter(x => x.trim()); if (!o.length) { a[q.id] = ''; return; } const pick = () => o[Math.floor(Math.pow(r(), 1.5) * o.length)]; a[q.id] = q.multi ? [...new Set([pick(), pick()])] : pick(); }
    else if (q.t === 'rating') a[q.id] = 2 + Math.floor(r() * 4);
    else if (q.t === 'date') { const d = new Date(2026, 11, 1 + Math.floor(r() * 25)); a[q.id] = d.toISOString().slice(0, 10); }
    else a[q.id] = tx[Math.floor(r() * tx.length)];
  });
  return { who: names[k % names.length] + (k >= names.length ? ' ' + AR(Math.floor(k / names.length) + 1) : ''), at: nowT(), a };
}
let timer = null;
function startAuto(f) {
  clearTimeout(timer); const target = cfg().count || 12; f.auto = target; save();
  const pid = LAB.P && LAB.P.id; let first = true;
  const step = () => { if (!LAB.P || LAB.P.id !== pid) return; if (f.resps.length >= f.auto) return; f.resps.push(fakeResp(f, f.resps.length + 1)); save(); if (LAB.wins.forms && LAB.wins.forms.refresh) LAB.wins.forms.refresh(); if (first) { first = false; toast('📥 وصلت أول استجابة على نموذجك'); } LAB.event('forms:resp'); timer = setTimeout(step, 450); };
  timer = setTimeout(step, 700);
}
const qOk = q => q.q.trim() && (q.t !== 'choice' || q.opts.filter(o => o.trim()).length >= 2);

LAB.forms = {
  st, win: () => LAB.wins.forms || null,
  info() { const s = st(), L = s.list, f = L.slice().sort((a, b) => b.qs.length - a.qs.length)[0] || null;
    const mx = L.reduce((m, x) => Math.max(m, x.resps.length), 0);
    return { has: L.length > 0, form: f, titled: L.some(x => x.title.trim() && x.title !== 'نموذج بدون عنوان'), qn: f ? f.qs.filter(qOk).length : 0, types: f ? new Set(f.qs.filter(qOk).map(q => q.t)).size : 0, choiceQ: f ? f.qs.filter(q => q.t === 'choice' && qOk(q)).length : 0, textQ: f ? f.qs.filter(q => q.t === 'text' && qOk(q)).length : 0, ratingQ: f ? f.qs.filter(q => q.t === 'rating' && qOk(q)).length : 0, dateQ: f ? f.qs.filter(q => q.t === 'date' && qOk(q)).length : 0, reqQ: f ? f.qs.filter(q => q.req).length : 0,
      previewed: !!s.ev.previewed, shared: L.some(x => x.shared), resps: mx, summary: !!s.ev.summary, exported: !!s.ev.exported, forms: L };
  },
};

LAB.registerApp('forms', { n: 'النماذج', ar: 'نماذج مايكروسوفت (Forms)', ic: 'F', c: '#0f7b6c', w: 860, h: 650, css: `
.fm{background:#f3f2f1;font-size:14px}
.fm-top{display:flex;align-items:center;gap:8px;background:#0f7b6c;color:#fff;padding:8px 12px 8px 26px;flex:none;flex-wrap:wrap}
.fm-top b{font-size:15px}.fm-top .sp{flex:1}
.fm-top button{height:32px;border:1px solid #ffffff88;background:#ffffff22;color:#fff;border-radius:6px;padding:0 12px;font-size:13px}.fm-top button:hover{background:#ffffff44}.fm-top button:disabled{opacity:.45}
.fm-tabs{display:flex;gap:2px;background:#fff;border-bottom:1px solid #d6d4d2;padding:0 12px;flex:none}
.fm-tabs button{border:0;background:none;padding:10px 18px;font-size:14px;border-bottom:3px solid transparent;color:#444}.fm-tabs button.on{border-color:#0f7b6c;color:#0f7b6c;font-weight:800}
.fm-main{flex:1;overflow:auto;padding:16px 0}
.fm-card{background:#fff;border-radius:8px;box-shadow:0 1px 4px #0002;max-width:640px;margin:0 auto 12px;padding:14px 18px;position:relative}
.fm-card.on{border-right:5px solid #0f7b6c}
.fm-card input[type=text],.fm-card textarea,.fm-card select,.fm-card input[type=date]{width:100%;border:0;border-bottom:1px solid #bbb;padding:7px 4px;font:15px Tajawal,sans-serif;background:transparent;outline:none}
.fm-card input[type=text]:focus,.fm-card textarea:focus{border-color:#0f7b6c;border-bottom-width:2px}
.fm-title{font-size:24px!important;font-weight:800}
.fm-q .row{display:flex;gap:8px;align-items:center;margin-bottom:6px}.fm-q select{width:auto!important;border:1px solid #ccc!important;border-radius:5px;padding:5px!important}
.fm-opt{display:flex;gap:6px;align-items:center;margin:3px 0}.fm-opt span{width:16px;color:#888}.fm-opt button{border:0;background:none;color:#a33;font-size:15px}
.fm-bt{border:1px solid #0f7b6c;background:#fff;color:#0f7b6c;border-radius:6px;padding:6px 14px;font-size:13px}.fm-bt.p{background:#0f7b6c;color:#fff}
.fm-foot{display:flex;gap:12px;align-items:center;margin-top:10px;font-size:13px;color:#555;border-top:1px solid #eee;padding-top:8px}
.fm-sw{display:inline-flex;align-items:center;gap:5px}
.fm-bar{height:22px;background:#e6f2f0;border-radius:4px;overflow:hidden;position:relative;margin:3px 0}.fm-bar i{display:block;height:100%;background:#8fd3c7}.fm-bar span{position:absolute;inset:0;display:flex;align-items:center;padding:0 8px;font-size:12px;justify-content:space-between}
.fm-stat{display:flex;gap:10px;max-width:640px;margin:0 auto 12px}.fm-stat div{flex:1;background:#fff;border-radius:8px;box-shadow:0 1px 4px #0002;text-align:center;padding:10px}.fm-stat b{display:block;font-size:26px;color:#0f7b6c}
.fm-list{max-height:140px;overflow:auto;font-size:13px;line-height:1.8;background:#f7faf9;border-radius:6px;padding:6px 10px}
.fm-prev{position:absolute;inset:0;background:#0f7b6c;z-index:20;overflow:auto;padding:22px 0}
.fm-rate{display:flex;gap:6px;direction:ltr;justify-content:flex-end}.fm-rate button{border:0;background:none;font-size:28px;color:#ccc}.fm-rate button.on{color:#f4b400}
`, open(W, arg) {
  st(); let cur = null, tab = 'q', selQ = null; const S = () => st();
  const form = () => S().list.find(f => f.id === cur);
  W.body.innerHTML = '<div class="fm" style="display:flex;flex-direction:column;flex:1;min-height:0;position:relative"></div>';
  const root = $('.fm', W.body);
  W.refresh = () => { if (cur && tab === 'r') respView(); else if (!cur) home(); };
  W.showTab = t => { if (cur) { tab = t === 'الاستجابات' ? 'r' : 'q'; editor(); } };
  function home() {
    cur = null; const L = S().list;
    root.innerHTML = `<div class="fm-top"><b>📋 نماذج مايكروسوفت</b><span class="sp"></span></div><div class="fm-main"><div class="fm-card" style="text-align:center"><div style="font-size:40px">📋</div><h2 style="margin:4px 0;color:#0f7b6c">نماذج مايكروسوفت</h2><p style="color:#556;margin:4px 0 12px">أنشئ استطلاعات واختبارات قصيرة، وشارك رابطها واجمع الإجابات وحلّلها.</p><button class="fm-bt p" id="fmNew" style="height:42px;font-size:15px">➕ نموذج جديد</button></div>${L.length ? `<div class="fm-card"><b>نماذجي</b>${L.map(f => `<button class="fm-bt" data-o="${f.id}" style="display:block;width:100%;margin-top:8px;text-align:right">📋 ${esc(f.title)} <small style="color:#888">— ${AR(f.qs.length)} أسئلة · ${AR(f.resps.length)} استجابات</small></button>`).join('')}</div>` : ''}</div>`;
    $('#fmNew', root).onclick = () => { const s = S(); const f = { id: ++s.n, title: 'نموذج بدون عنوان', desc: '', qs: [], shared: false, resps: [], auto: 0 }; s.list.push(f); ev('new'); cur = f.id; tab = 'q'; selQ = null; editor(); };
    $$('[data-o]', root).forEach(b => b.onclick = () => { cur = +b.dataset.o; tab = 'q'; editor(); });
  }
  function editor() {
    const f = form(); if (!f) return home();
    root.innerHTML = `<div class="fm-top"><button id="fmBack" title="نماذجي">◀ نماذجي</button><b>${esc(f.title)}</b><span class="sp"></span><button id="fmPreview">👁️ معاينة</button><button id="fmShare">🔗 مشاركة</button></div><div class="fm-tabs"><button data-t="q" class="${tab === 'q' ? 'on' : ''}">الأسئلة</button><button data-t="r" class="${tab === 'r' ? 'on' : ''}">الاستجابات (${AR(f.resps.length)})</button></div><div class="fm-main" id="fmMain"></div>`;
    $('#fmBack', root).onclick = () => { save(); home(); };
    $$('.fm-tabs [data-t]', root).forEach(b => b.onclick = () => { tab = b.dataset.t; editor(); });
    $('#fmPreview', root).onclick = () => preview(f); $('#fmShare', root).onclick = () => share(f);
    tab === 'q' ? qView(f) : respView();
  }
  function qView(f) {
    const M = $('#fmMain', root);
    const qHtml = (q, i) => `<div class="fm-card fm-q ${selQ === q.id ? 'on' : ''}" data-q="${q.id}"><div style="font-size:12px;color:#888;margin-bottom:2px">${AR(i + 1)}. ${TYPES[q.t][0]} ${TYPES[q.t][1]}</div>
      <div class="row"><input type="text" data-f="q" placeholder="اكتب السؤال هنا" value="${esc(q.q)}">${selQ === q.id ? `<select data-f="t">${Object.keys(TYPES).map(k => `<option value="${k}" ${q.t === k ? 'selected' : ''}>${TYPES[k][0]} ${TYPES[k][1]}</option>`).join('')}</select>` : ''}</div>
      ${q.t === 'choice' ? `<div>${q.opts.map((o, j) => `<div class="fm-opt"><span>${q.multi ? '☐' : '○'}</span><input type="text" data-o="${j}" placeholder="خيار ${AR(j + 1)}" value="${esc(o)}">${selQ === q.id && q.opts.length > 2 ? `<button data-do="${j}" title="حذف الخيار">✕</button>` : ''}</div>`).join('')}${selQ === q.id ? '<button class="fm-bt" data-ao style="margin-top:6px">➕ إضافة خيار</button>' : ''}</div>` : ''}
      ${q.t === 'text' ? '<div style="color:#999;border-bottom:1px dotted #bbb;padding:6px 4px">سيكتب المجيب إجابته هنا</div>' : ''}${q.t === 'rating' ? '<div style="color:#f4b400;font-size:22px;direction:ltr;text-align:right">☆☆☆☆☆</div>' : ''}${q.t === 'date' ? '<div style="color:#999;border-bottom:1px dotted #bbb;padding:6px 4px">📅 يوم / شهر / سنة</div>' : ''}
      ${selQ === q.id ? `<div class="fm-foot">${q.t === 'choice' ? `<label class="fm-sw"><input type="checkbox" data-f="multi" ${q.multi ? 'checked' : ''}> عدة إجابات</label>` : ''}<label class="fm-sw"><input type="checkbox" data-f="req" ${q.req ? 'checked' : ''}> مطلوب</label><span style="flex:1"></span><button class="fm-bt" data-dq>🗑️ حذف السؤال</button></div>` : ''}</div>`;
    M.innerHTML = `<div class="fm-card on"><input type="text" id="fmTitle" class="fm-title" value="${esc(f.title)}" placeholder="نموذج بدون عنوان" aria-label="عنوان النموذج"><input type="text" id="fmDesc" value="${esc(f.desc)}" placeholder="أضف وصفًا للنموذج (اختياري)" style="margin-top:6px"></div>${f.qs.map(qHtml).join('')}<div style="max-width:640px;margin:0 auto"><button class="fm-bt p" id="fmAddQ" style="width:100%;height:44px;font-size:15px">➕ إضافة سؤال جديد</button></div>`;
    $('#fmTitle', M).oninput = e => { f.title = e.target.value; save(); $('.fm-top b', root).textContent = f.title || 'نموذج بدون عنوان'; if (f.title.trim() && f.title !== 'نموذج بدون عنوان') ev('titled'); LAB.check(); };
    $('#fmDesc', M).oninput = e => { f.desc = e.target.value; save(); };
    $('#fmAddQ', M).onclick = () => { const q = { id: Date.now() % 1e9 + f.qs.length, t: 'choice', q: '', opts: ['', ''], multi: false, req: false }; f.qs.push(q); selQ = q.id; save(); ev('addq'); qView(f); const i = $(`[data-q="${q.id}"] [data-f=q]`, M); i && i.focus(); };
    $$('.fm-q', M).forEach(c => {
      const q = f.qs.find(x => x.id === +c.dataset.q);
      c.addEventListener('click', e => { if (selQ !== q.id && !e.target.closest('button')) { selQ = q.id; qView(f); const i = $(`[data-q="${q.id}"] ${e.target.dataset.o !== undefined ? `[data-o="${e.target.dataset.o}"]` : '[data-f=q]'}`, M); i && i.focus(); } });
      const q1 = $('[data-f=q]', c); q1.oninput = () => { q.q = q1.value; save(); LAB.check(); };
      const sel = $('[data-f=t]', c); if (sel) sel.onchange = () => { q.t = sel.value; if (q.t === 'choice' && q.opts.length < 2) q.opts = ['', '']; save(); ev('type:' + q.t); qView(f); };
      $$('[data-o]', c).forEach(i => i.oninput = () => { q.opts[+i.dataset.o] = i.value; save(); LAB.check(); });
      $$('[data-do]', c).forEach(b => b.onclick = () => { q.opts.splice(+b.dataset.do, 1); save(); qView(f); });
      const ao = $('[data-ao]', c); if (ao) ao.onclick = () => { q.opts.push(''); save(); qView(f); const o = $$('[data-o]', $(`[data-q="${q.id}"]`, M)); o[o.length - 1].focus(); };
      const rq = $('[data-f=req]', c); if (rq) rq.onchange = () => { q.req = rq.checked; save(); ev('req'); LAB.check(); };
      const mu = $('[data-f=multi]', c); if (mu) mu.onchange = () => { q.multi = mu.checked; save(); qView(f); };
      const dq = $('[data-dq]', c); if (dq) dq.onclick = () => { f.qs = f.qs.filter(x => x !== q); selQ = null; save(); qView(f); LAB.check(); };
      if (selQ === q.id) ev('type:' + q.t);
    });
  }
  /* عرض المجيب: معاينة أو تعبئة */
  function respForm(f, host, onSubmit) {
    const ans = {};
    host.innerHTML = `<div class="fm-card on"><h2 style="margin:0 0 4px;color:#0f7b6c">${esc(f.title)}</h2><div style="color:#556">${esc(f.desc)}</div>${f.qs.some(q => q.req && qOk(q)) ? '<div style="color:#a33;font-size:12px;margin-top:6px">* مطلوب</div>' : ''}</div>${f.qs.filter(qOk).map((q, i) => `<div class="fm-card" data-r="${q.id}"><div style="font-weight:700;margin-bottom:6px">${AR(i + 1)}. ${esc(q.q)} ${q.req ? '<span style="color:#a33">*</span>' : ''}</div>${q.t === 'choice' ? q.opts.filter(o => o.trim()).map(o => `<label style="display:block;margin:4px 0"><input type="${q.multi ? 'checkbox' : 'radio'}" name="q${q.id}" value="${esc(o)}"> ${esc(o)}</label>`).join('') : q.t === 'text' ? `<input type="text" data-x placeholder="أدخل إجابتك">` : q.t === 'rating' ? `<div class="fm-rate">${[5, 4, 3, 2, 1].map(n => `<button data-n="${n}">★</button>`).join('')}</div>` : '<input type="date" data-x>'}</div>`).join('')}<div style="max-width:640px;margin:0 auto"><button class="fm-bt p" id="fmSend" style="height:42px;padding:0 30px">إرسال</button> <button class="fm-bt" id="fmClose" style="height:42px;background:#fff">إغلاق المعاينة</button></div>`;
    $$('[data-r]', host).forEach(c => { const q = f.qs.find(x => x.id === +c.dataset.r);
      if (q.t === 'rating') $$('[data-n]', c).forEach(b => b.onclick = () => { ans[q.id] = +b.dataset.n; $$('[data-n]', c).forEach(x => x.classList.toggle('on', +x.dataset.n <= +b.dataset.n)); });
      else if (q.t === 'choice') $$('input', c).forEach(i => i.onchange = () => { ans[q.id] = q.multi ? $$('input:checked', c).map(x => x.value) : i.value; });
      else $('[data-x]', c).oninput = e => { ans[q.id] = e.target.value; }; });
    $('#fmSend', host).onclick = () => { const miss = f.qs.filter(q => qOk(q) && q.req && (ans[q.id] == null || ans[q.id] === '' || (Array.isArray(ans[q.id]) && !ans[q.id].length))); if (miss.length) return toast('أجب عن الأسئلة المطلوبة (*) أولًا'); onSubmit(ans); };
  }
  function preview(f) {
    if (!f.qs.filter(qOk).length) return toast('أضف سؤالًا واحدًا على الأقل (مع نصّه وخيارين للاختيار) قبل المعاينة');
    ev('previewed'); const o = el('div', { class: 'fm-prev' }); root.appendChild(o);
    respForm(f, o, () => { toast('✔ هذه معاينة فقط — لم تُحفَظ إجابتك'); }); $('#fmClose', o).onclick = () => o.remove();
  }
  function share(f) {
    if (!f.qs.filter(qOk).length) return toast('أضف أسئلتك أولًا ثم شارك النموذج');
    const link = 'https://forms.office.com/r/' + (f.id * 7919 + 482913).toString(36).slice(0, 6).padEnd(6, 'k');
    LAB.modal(`<h2>🔗 مشاركة «${esc(f.title)}»</h2><p style="font-size:14px;margin:4px 0">أي شخص لديه الرابط يمكنه الإجابة:</p><input class="p2" id="fmLnk" readonly dir="ltr" value="${link}" style="direction:ltr;text-align:left"><div style="display:flex;gap:8px;margin-top:12px"><button class="pbtn" id="fmCopy">📋 نسخ الرابط</button><button class="sbtn" onclick="LAB.modal()">إغلاق</button></div>`);
    $('#fmCopy').onclick = () => { try { $('#fmLnk').select(); document.execCommand('copy'); } catch (e) {} f.shared = true; f.link = link; save(); ev('shared'); LAB.modal(); toast('✔ نُسخ الرابط — الزملاء يجيبون الآن'); if (!f.auto) startAuto(f); editor(); LAB.check(); };
  }
  function respView() {
    const f = form(); if (!f) return; const M = $('#fmMain', root); if (!M) return; const R = f.resps, tb = $('.fm-tabs [data-t=r]', root); if (tb) tb.textContent = 'الاستجابات (' + AR(R.length) + ')';
    if (!f.shared && !R.length) { M.innerHTML = '<div class="fm-card" style="text-align:center;color:#667;padding:40px">لا توجد استجابات بعد.<br>اضغط «🔗 مشاركة» وانسخ الرابط ليبدأ زملاؤك بالإجابة.</div>'; return; }
    ev('summary');
    const qs = f.qs.filter(qOk);
    M.innerHTML = `<div class="fm-stat"><div><b>${AR(R.length)}</b>استجابة</div><div><b>${AR(qs.length)}</b>سؤال</div><div><b>${R.length < f.auto ? '…' : '✔'}</b>${R.length < f.auto ? 'جارٍ الاستقبال' : 'اكتمل الاستقبال'}</div></div><div style="max-width:640px;margin:0 auto 10px;text-align:left"><button class="fm-bt p" id="fmExport" ${R.length ? '' : 'disabled'}>📊 فتح النتائج في إكسل</button></div>` + qs.map((q, i) => {
      const vals = R.map(r => r.a[q.id]).filter(v => v != null && v !== '');
      let body = '';
      if (q.t === 'choice') { const cnt = {}; q.opts.filter(o => o.trim()).forEach(o => cnt[o] = 0); vals.forEach(v => (Array.isArray(v) ? v : [v]).forEach(o => { if (o in cnt) cnt[o]++; })); const mx = Math.max(1, ...Object.values(cnt)); body = Object.keys(cnt).map(o => `<div class="fm-bar"><i style="width:${cnt[o] / mx * 100}%"></i><span><b>${esc(o)}</b><b>${AR(cnt[o])}</b></span></div>`).join(''); }
      else if (q.t === 'rating') { const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0; body = `<div style="font-size:30px;color:#0f7b6c;font-weight:800">${AR(avg.toFixed(1))} <small style="font-size:14px;color:#667">من ٥ (متوسط التقييم)</small></div>` + [5, 4, 3, 2, 1].map(n => { const c = vals.filter(v => v === n).length; return `<div class="fm-bar"><i style="width:${vals.length ? c / vals.length * 100 : 0}%"></i><span><b>${AR(n)} ★</b><b>${AR(c)}</b></span></div>`; }).join(''); }
      else body = `<div class="fm-list">${vals.slice(-12).map(v => '• ' + esc(v)).join('<br>') || 'لا إجابات'}</div>`;
      return `<div class="fm-card"><div style="font-weight:700;margin-bottom:6px">${AR(i + 1)}. ${esc(q.q)} <small style="color:#888">— ${AR(vals.length)} إجابة</small></div>${body}</div>`;
    }).join('');
    const ex = $('#fmExport', M); if (ex) ex.onclick = () => exportXl(f);
    LAB.check();
  }
  function exportXl(f) {
    const qs = f.qs.filter(qOk), col = i => String.fromCharCode(65 + i), cells = {}, hd = ['المعرّف', 'الاسم', 'وقت الإكمال'].concat(qs.map(q => q.q));
    hd.forEach((h, i) => cells[col(i) + '1'] = { v: h });
    f.resps.forEach((r, k) => { const row = [k + 1, r.who, r.at].concat(qs.map(q => { const v = r.a[q.id]; return Array.isArray(v) ? v.join('؛ ') : v == null ? '' : v; })); row.forEach((v, i) => { if (v !== '') cells[col(i) + (k + 2)] = { v: String(v) }; }); });
    const nm = f.title.replace(/[\\/:*?"<>|]/g, '').trim() || 'استجابات';
    const sheet = { name: 'ورقة1', cells, colW: {}, merges: [], charts: [], hidden: {}, nr: Math.max(30, f.resps.length + 6), nc: Math.max(12, hd.length + 1), cf: [], spark: [], dv: [], objs: [], prot: false };
    const it = LAB.files.add({ name: nm + ' (استجابات)', ext: 'xlsx', app: 'sheet', loc: 'docs', folder: '', sheets: [sheet], from: 'forms', rows: f.resps.length });
    ev('exported'); toast('✔ حُفظ ملف إكسل «' + it.name + '» في المستندات'); LAB.check();
    if (LAB.APPS.sheet) LAB.launch('sheet', it);
  }
  W.onClose = () => { save(); return true; };
  if (arg && arg.openId) { cur = arg.openId; editor(); } else home();
} });
})();
