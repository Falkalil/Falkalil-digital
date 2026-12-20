/* تطبيق: المتصفح (يشبه Edge) مع محرك بحث ومواقع وهمية آمنة — بلا اتصال حقيقي بالإنترنت
   مواقع المشروع: LAB.P.web = { sites: [...], shortcuts?: [...] }   واجهة: LAB.browser */
(function () {
const { $, $$, el, AR } = LAB;
const toast = LAB.toast;
const nu = u => (u || '').trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '').toLowerCase();
const nz = s => (s || '').replace(/[\u064B-\u0652ـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').toLowerCase();
const strip = h => nz((h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' '));
const stem = w => w.replace(/^(وال|بال|لل|ال)/, '').replace(/(ات|ون|ين|ان|ها|ه|ي)$/, '');
LAB.nz = nz; LAB.strip = strip;
const ENG = { bing: { n: 'بينج', d: 'www.bing.com', c: '#0f6cbd' }, google: { n: 'جوجل', d: 'www.google.com', c: '#ea4335' }, ddg: { n: 'دك دك جو', d: 'duckduckgo.com', c: '#de5833' } };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let S = null;
const load = () => { S = Object.assign({ favs: [], visited: [], searches: [], copied: [], saved: [], ratings: [], badClick: 0, popClosed: 0, engines: {}, adv: 0, tabsMax: 1, backUsed: 0, linkClicks: 0, eng: 'bing', acts: {}, shops: [] }, LAB.st('web', {})); S._pid = LAB.P && LAB.P.id; };
const save = () => LAB.st('web', S, 1);
const sites = () => ((LAB.P && LAB.P.web && LAB.P.web.sites) || []).map(s => { if (!s._t) { s._t = strip(s.title + ' ' + (s.kw || '') + ' ' + (s.desc || '') + ' ' + s.html); s._u = nu(s.url); } return s; });
function findPage(addr) {
  const a = nu(addr); if (!a) return null;
  for (const s of sites()) { if (s._u === a) return { site: s, title: s.title, html: s.html, url: s.url }; if (s.pages) for (const k in s.pages) if (s._u + k === a) { const p = s.pages[k]; return { site: s, title: p.title, html: p.html, url: s.url + k }; } }
  return null;
}
function parseQ(q) {
  const r = { phrases: [], neg: [], site: null, words: [] }; let rest = q.replace(/"([^"]+)"/g, (m, p) => { r.phrases.push(nz(p)); return ' '; });
  rest.split(/\s+/).filter(Boolean).forEach(w => { if (/^site:/i.test(w)) r.site = w.slice(5).toLowerCase(); else if (/^-.+/.test(w)) r.neg.push(nz(w.slice(1))); else if (/^filetype:/i.test(w)) {} else r.words.push(nz(w)); });
  return r;
}
function search(q, eng) {
  const p = parseQ(q), ws = p.words.map(stem).filter(w => w.length > 1), out = [];
  sites().forEach(s => {
    if (s.hidden) return; const t = s._t; if (p.site && !s._u.includes(p.site.replace(/^www\./, ''))) return; if (p.neg.some(n => n && t.includes(n))) return; if (p.phrases.some(ph => !t.includes(ph))) return;
    let hits = ws.filter(w => t.includes(w)).length; const need = ws.length ? Math.ceil(ws.length / 2) : 0; if (ws.length && hits < need) return; if (!ws.length && !p.phrases.length && !p.site) return;
    let sc = hits * 10 + p.phrases.length * 8 + (s.rank || 0); sc += (eng === 'google' && s.trust === 'good') ? 6 : 0; sc += (eng === 'bing' && s.kind === 'news') ? 4 : 0; sc += (eng === 'ddg' && s.kind === 'encyclopedia') ? 5 : 0; sc += s.eb && s.eb[eng] ? s.eb[eng] : 0;
    out.push({ s, sc });
  });
  return out.sort((a, b) => b.sc - a.sc).map(x => x.s);
}
function imgSearch(q, eng) { const p = parseQ(q), ws = p.words.map(stem).filter(w => w.length > 1), out = []; sites().forEach(s => (s.imgs || []).forEach(im => { const t = nz(im.n + ' ' + (im.kw || '') + ' ' + s.title); const hits = ws.filter(w => t.includes(w)).length; if (ws.length && hits >= Math.ceil(ws.length / 2) && !p.neg.some(n => n && t.includes(n))) out.push({ im, s, hits }); })); return out.sort((a, b) => b.hits - a.hits); }

LAB.registerApp('browser', { n: 'Edge', ar: 'متصفح الإنترنت (إيدج)', ic: 'e', c: '#0f7bd5', w: 880, h: 640, css: `
.br-tabs{display:flex;align-items:flex-end;gap:2px;background:#dfe6ee;padding:6px 8px 0;flex:none}
.br-tab{min-width:120px;max-width:190px;height:30px;border-radius:8px 8px 0 0;background:#c9d4df;display:flex;align-items:center;gap:6px;padding:0 10px;font-size:12px;cursor:pointer;border:0;color:#222}
.br-tab.on{background:#fff;font-weight:700}.br-tab span{flex:1;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-align:right}.br-tab b{width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center}.br-tab b:hover{background:#0002}
.br-new{width:28px;height:28px;border:0;background:none;font-size:18px;border-radius:6px;margin-bottom:2px}.br-new:hover{background:#0001}
.br-tool{display:flex;align-items:center;gap:4px;padding:5px 8px;background:#fff;border-bottom:1px solid #e1e5ea;flex:none}
.br-tool button{width:30px;height:30px;border:0;background:none;border-radius:50%;font-size:15px}.br-tool button:hover{background:#0001}.br-tool button:disabled{opacity:.3}
.br-addr{flex:1;display:flex;align-items:center;gap:6px;height:32px;border-radius:16px;background:#eef2f6;padding:0 10px;border:1px solid transparent}
.br-addr:focus-within{background:#fff;border-color:#0f7bd5}
.br-addr input{flex:1;border:0;background:none;outline:none;font:14px Arial,sans-serif;direction:ltr;text-align:left;min-width:0}
.br-lock{border:0;background:none;font-size:12px;padding:0 4px;border-radius:10px;white-space:nowrap}.br-lock.ok{color:#0a7a4a}.br-lock.bad{color:#c0392b;font-weight:700;background:#fde8e6}
.br-favs{display:flex;gap:4px;padding:3px 8px;background:#fff;border-bottom:1px solid #e1e5ea;font-size:12px;flex:none;min-height:28px;align-items:center;overflow:hidden}
.br-favs button{border:0;background:none;border-radius:6px;padding:3px 8px;font-size:12px;white-space:nowrap}.br-favs button:hover{background:#e6f0fa}
.br-view{flex:1;overflow:auto;background:#fff;position:relative;direction:rtl}
.br-pop{position:absolute;z-index:30;background:#fff;border-radius:10px;box-shadow:0 8px 28px #0005;padding:12px;font-size:13px;width:290px;direction:rtl}
.br-pg{padding:22px 34px 40px;font:16px/1.9 Tajawal,sans-serif;color:#1b2a33;max-width:760px;margin:0 auto}
.br-pg h1{font-size:28px;margin:6px 0 10px;color:#15445a}.br-pg h2{font-size:21px;color:#2b579a;margin:18px 0 6px}
.br-pg a[data-go],.br-pg a.lnk{color:#0b57d0;text-decoration:underline;cursor:pointer}
.br-pg img{max-width:100%;border-radius:8px;cursor:pointer}.br-pg figure{margin:10px 0;display:inline-block;width:46%;vertical-align:top;margin-left:2%}.br-pg figcaption{font-size:12px;color:#667}
.br-ft{margin-top:26px;border-top:1px solid #dde3e8;padding-top:8px;font-size:12px;color:#667}
.br-hdr{background:var(--hc,#15445a);color:#fff;padding:12px 34px;display:flex;align-items:center;gap:12px;font-weight:800;font-size:18px}
.br-eng{text-align:center;padding:50px 20px}
.br-eng .lg{font-size:54px;font-weight:800;margin-bottom:18px}
.br-sb{display:flex;gap:0;max-width:560px;margin:0 auto;border:2px solid #b8c4d0;border-radius:26px;overflow:hidden;background:#fff}
.br-sb input{flex:1;border:0;outline:none;padding:0 18px;height:46px;font:17px Tajawal,sans-serif}.br-sb button{border:0;background:var(--ec,#0f6cbd);color:#fff;width:64px;font-size:20px}
.br-res{padding:14px 26px 40px;max-width:780px;margin:0 auto}
.br-rtabs{display:flex;gap:14px;border-bottom:1px solid #e1e5ea;padding:8px 0 0;margin-bottom:6px}.br-rtabs button{border:0;background:none;padding:6px 4px;font-size:14px;color:#556;border-bottom:3px solid transparent}.br-rtabs button.on{color:#0f6cbd;font-weight:700;border-color:#0f6cbd}
.br-r{margin:16px 0}.br-r .u{font-size:12px;color:#0a7a4a;direction:ltr;text-align:right}.br-r a{font-size:19px;color:#1a0dab;text-decoration:none;cursor:pointer}.br-r a:hover{text-decoration:underline}.br-r p{margin:3px 0 0;font-size:14px;color:#445;line-height:1.7}
.br-cnt{font-size:12px;color:#778}
.br-ig{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:10px}.br-ig figure{margin:0;border-radius:8px;overflow:hidden;background:#f1f4f7;cursor:pointer;text-align:center;font-size:12px;border:2px solid transparent}.br-ig figure:hover{border-color:#0f6cbd}.br-ig img{width:100%;aspect-ratio:4/3;display:block;object-fit:cover}
.br-ctx{position:absolute;z-index:40;background:#fff;border-radius:8px;box-shadow:0 8px 24px #0006;padding:4px;min-width:150px;direction:rtl}.br-ctx button{display:block;width:100%;text-align:right;border:0;background:none;padding:8px 12px;font-size:13px;border-radius:5px}.br-ctx button:hover{background:#e6f0fa}
.br-ad{position:absolute;inset:0;z-index:20;background:#0008;display:flex;align-items:center;justify-content:center}.br-ad>div{background:#fffbe6;border:4px dashed #e65100;border-radius:12px;padding:22px;width:380px;text-align:center;position:relative}
`, open(W) {
  load(); let tabs = [], act = 0, tid = 0;
  W.body.innerHTML = `<div class="br-tabs"></div><div class="br-tool"><button data-b="back" title="رجوع">➡️</button><button data-b="fwd" title="تقدّم">⬅️</button><button data-b="ref" title="تحديث">⟳</button><button data-b="home" title="الصفحة الرئيسة">🏠</button><div class="br-addr"><button class="br-lock ok" data-b="lock">🔒</button><input id="brA" dir="ltr" placeholder="ابحث أو اكتب عنوان موقع" aria-label="شريط العنوان"></div><button data-b="fav" title="إضافة إلى المفضلة">☆</button><button data-b="shop" title="فحص أمان المتجر" style="display:none;width:auto;padding:0 10px;border-radius:15px;font-size:12px;background:#fff1d6">🛒 فحص المتجر</button><button data-b="rate" title="تقييم المصدر" style="width:auto;padding:0 10px;border-radius:15px;font-size:12px;background:#e8f4ff">🛡️ تقييم المصدر</button></div><div class="br-favs"></div><div class="br-view"></div>`;
  const view = $('.br-view', W.body), A = $('#brA', W.body);
  const T = () => tabs[act];
  const cur = () => { const t = T(); return t && t.h[t.i]; };
  function newTab(e) { tabs.push({ id: ++tid, h: [], i: -1 }); act = tabs.length - 1; S.tabsMax = Math.max(S.tabsMax, tabs.length); save(); LAB.event('newtab'); push(e || { k: 'home', e: S.eng }); }
  function push(e) { const t = T(); t.h = t.h.slice(0, t.i + 1); t.h.push(e); t.i = t.h.length - 1; render(); }
  function titleOf(e) { if (e.k === 'home') return ENG[e.e].n; if (e.k === 'res') return e.q + ' - ' + ENG[e.e].n; if (e.k === 'err') return 'تعذّر الوصول'; if (e.k === 'site') return (findPage(e.u) || {}).title || e.u; return ''; }
  function addrOf(e) { if (e.k === 'home') return ENG[e.e].d; if (e.k === 'res') return ENG[e.e].d + '/search?q=' + e.q + (e.t === 'img' ? '&tab=images' : ''); if (e.k === 'err') return e.u; return e.u; }
  function renderTabs() { const B = $('.br-tabs', W.body); B.innerHTML = ''; tabs.forEach((t, i) => { const e = t.h[t.i], b = el('div', { class: 'br-tab' + (i === act ? ' on' : ''), role: 'tab' }, `<span>${esc(e ? titleOf(e) : 'علامة تبويب جديدة')}</span><b data-x title="إغلاق">✕</b>`); b.onclick = ev => { if (ev.target.closest('[data-x]')) { if (tabs.length > 1) { tabs.splice(i, 1); act = Math.min(act, tabs.length - 1); render(); } return; } act = i; render(); }; B.appendChild(b); }); const n = el('button', { class: 'br-new', title: 'علامة تبويب جديدة' }, '+'); n.onclick = () => { if (tabs.length >= 6) return toast('أغلق بعض علامات التبويب أولًا'); newTab(); }; B.appendChild(n); }
  function renderFavs() { const F = $('.br-favs', W.body); F.innerHTML = S.favs.length ? '<span style="color:#889">⭐</span>' : '<span style="color:#9aa;font-size:11px">المفضلة فارغة — اضغط ☆ لإضافة موقع</span>'; S.favs.forEach(f => { const b = el('button', {}, '🌐 ' + esc(f.title.slice(0, 22))); b.onclick = () => nav(f.url); F.appendChild(b); }); }
  function visit(e) { if (e.k !== 'site') return; const p = findPage(e.u); if (!p) return; const key = nu(p.url); if (!S.visited.some(v => v.u === key)) S.visited.push({ u: key, title: p.title, trust: p.site.trust || 'good', host: p.site._u }); S.cur = key; save(); LAB.event('visit'); }
  function render() {
    const e = cur(); if (!e) return; const t = T();
    renderTabs(); A.value = addrOf(e); const pg = e.k === 'site' ? findPage(e.u) : null, lock = $('[data-b=lock]', W.body);
    const sec = pg ? pg.site.secure !== false : true; lock.className = 'br-lock ' + (sec ? 'ok' : 'bad'); lock.textContent = sec ? '🔒' : '⚠ غير آمن';
    $('[data-b=back]', W.body).disabled = t.i <= 0; $('[data-b=fwd]', W.body).disabled = t.i >= t.h.length - 1;
    const shopB = $('[data-b=shop]', W.body); if (shopB) shopB.style.display = pg && pg.site.shop ? '' : 'none';
    const isFav = pg && S.favs.some(f => f.url === pg.url); $('[data-b=fav]', W.body).textContent = isFav ? '★' : '☆'; $('[data-b=fav]', W.body).style.color = isFav ? '#f4b400' : '';
    view.innerHTML = ''; view.scrollTop = 0; ctxClose(); popClose();
    if (e.k === 'home') renderHome(e); else if (e.k === 'res') renderRes(e); else if (e.k === 'site') renderSite(e, pg); else renderErr(e);
    renderFavs(); visit(e); LAB.check();
  }
  function engLogo(id) { const E = ENG[id]; if (id === 'google') return `<div class="lg" dir="rtl">${[...'جوجل'].map((c, i) => `<span style="color:${['#4285f4', '#ea4335', '#fbbc05', '#34a853'][i]}">${c}</span>`).join('')}</div>`; return `<div class="lg" style="color:${E.c}">${E.n}</div>`; }
  function sbox(q, id) { return `<div class="br-sb" style="--ec:${ENG[id].c}"><input id="brQ" value="${esc(q || '')}" placeholder="اكتب كلمات البحث هنا" aria-label="مربع البحث"><button id="brGo" aria-label="بحث">🔍</button></div>`; }
  function bindSb(id) { const q = $('#brQ', view); const go = () => { const v = q.value.trim(); if (v) doSearch(v, id); }; $('#brGo', view).onclick = go; q.onkeydown = ev => { if (ev.key === 'Enter') go(); }; setTimeout(() => q.focus(), 30); }
  function renderHome(e) {
    S.eng = e.e; const sh = (LAB.P && LAB.P.web && LAB.P.web.shortcuts) || [];
    view.innerHTML = `<div class="br-eng">${engLogo(e.e)}${sbox('', e.e)}<div style="margin-top:22px;font-size:13px;color:#667">محرك البحث: ${['bing', 'google', 'ddg'].map(k => `<a class="lnk" data-eng="${k}" style="margin:0 6px;color:${k === e.e ? '#000' : '#0b57d0'};font-weight:${k === e.e ? 800 : 400};cursor:pointer">${ENG[k].n}</a>`).join('')}</div>${sh.length ? `<div style="margin-top:26px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap">${sh.map(s => `<button class="sbtn" data-sh="${esc(s[1])}" style="height:auto;padding:10px 16px">🌐 ${esc(s[0])}</button>`).join('')}</div>` : ''}</div>`;
    bindSb(e.e); $$('[data-eng]', view).forEach(a => a.onclick = () => push({ k: 'home', e: a.dataset.eng })); $$('[data-sh]', view).forEach(b => b.onclick = () => nav(b.dataset.sh));
  }
  function doSearch(q, id, tab) { S.searches.push({ q, e: id, t: Date.now() }); S.engines[id] = 1; if (/"|\bsite:|(^|\s)-\S/i.test(q)) { S.adv++; LAB.event('advsearch'); } save(); LAB.event('search'); push({ k: 'res', q, e: id, t: tab || 'all' }); }
  function renderRes(e) {
    const E = ENG[e.e]; let body = '';
    if (e.t === 'img') { const R = imgSearch(e.q, e.e); body = R.length ? `<div class="br-cnt">نحو ${AR(R.length)} صورة</div><div class="br-ig">${R.map((r, i) => `<figure data-i="${i}"><img src="${r.im.src}" alt="${esc(r.im.n)}"><figcaption>${esc(r.im.n)}</figcaption></figure>`).join('')}</div>` : '<p>لا توجد صور مطابقة.</p>'; view.innerHTML = `<div class="br-res"><div class="br-rtabs" style="--ec:${E.c}"></div>${sbox(e.q, e.e)}${body}</div>`; tabsBar(e); bindSb(e.e); $$('.br-ig figure', view).forEach(f => f.onclick = () => imgPrev(R[+f.dataset.i])); return; }
    const R = search(e.q, e.e).filter(s => e.t !== 'news' || s.kind === 'news');
    body = R.length ? `<div class="br-cnt">نحو ${AR(R.length * 1830 + 12)} نتيجة (${AR((.2 + R.length * .03).toFixed(2))} ثانية)</div>` + R.map(s => `<div class="br-r"><div class="u">${s.secure === false ? 'http://' : 'https://'}${esc(s.url)}</div><a data-u="${esc(s.url)}">${esc(s.title)}</a><p>${esc(s.desc || '')}</p></div>`).join('') : `<p style="margin-top:20px">لم نعثر على نتائج لـ «${esc(e.q)}». جرّب كلمات أخرى أو تأكد من الإملاء.</p>`;
    view.innerHTML = `<div class="br-res"><div class="br-rtabs"></div>${sbox(e.q, e.e)}${body}</div>`; tabsBar(e); bindSb(e.e); $$('[data-u]', view).forEach(a => a.onclick = () => { S.linkClicks++; nav(a.dataset.u); });
  }
  function tabsBar(e) { const B = $('.br-rtabs', view); B.innerHTML = [['all', '🔎 الكل'], ['img', '🖼️ صور'], ['news', '📰 أخبار']].map(([k, t]) => `<button data-t="${k}" class="${(e.t || 'all') === k ? 'on' : ''}">${t}</button>`).join('') + `<span style="flex:1"></span><span style="font-size:12px;color:#889;align-self:center">${ENG[e.e].n}</span>`; $$('button', B).forEach(b => b.onclick = () => { if (b.dataset.t !== (e.t || 'all')) push({ k: 'res', q: e.q, e: e.e, t: b.dataset.t }); }); }
  function imgPrev(r) { popClose(); const p = el('div', { class: 'br-pop', id: 'brPop', style: 'top:60px;right:30px;width:340px' }, `<img src="${r.im.src}" style="width:100%;border-radius:8px" alt="${esc(r.im.n)}"><h4 style="margin:8px 0 2px">${esc(r.im.n)}</h4><div style="font-size:12px;color:#667;direction:ltr;text-align:right">${esc(r.s.url)}</div><div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap"><button class="pbtn" data-a="save" style="height:34px;padding:0 12px;font-size:13px">💾 حفظ الصورة</button><button class="sbtn" data-a="visit" style="height:34px;padding:0 12px;font-size:13px">🌐 زيارة الصفحة</button><button class="sbtn" data-a="x" style="height:34px;padding:0 12px;font-size:13px">✕</button></div>`); view.appendChild(p); $('[data-a=save]', p).onclick = () => saveImg(r.im, r.s); $('[data-a=visit]', p).onclick = () => nav(r.s.url); $('[data-a=x]', p).onclick = popClose; }
  function popClose() { const p = $('#brPop', view); p && p.remove(); }
  function ctxClose() { const c = $('.br-ctx', view); c && c.remove(); }
  function saveImg(im, s) {
    popClose(); LAB.modal(`<h2>💾 حفظ الصورة</h2><img src="${im.src}" style="width:150px;border-radius:6px;float:left;margin-right:10px" alt=""><div class="fld" style="max-width:none"><label>اسم الصورة</label><input id="siN" class="p2" value="${esc(im.n)}"></div><div class="fld" style="max-width:none"><label>مكان الحفظ</label>${LAB.files.destSelect('siD')}</div><div style="display:flex;gap:8px;margin-top:12px;clear:both"><button class="pbtn" id="siOk">حفظ</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
    $('#siOk').onclick = () => { const nm = $('#siN').value.trim().replace(/[\\/:*?"<>|]/g, ''); if (!nm) return toast('اكتب اسمًا'); const d = LAB.files.destOf('siD'); LAB.modal(); const f = LAB.files.add({ name: nm, ext: 'png', app: 'files', src: im.src, loc: d.loc, folder: d.folder, credit: s ? s.url : '', from: 'browser', topic: im.kw || im.n }); S.saved.push({ name: f.name, loc: d.loc, folder: d.folder, site: s ? s.url : '', n: im.n }); save(); LAB.event('saveimg'); toast('✔ حُفظت الصورة في ' + (d.folder || (d.loc === 'desk' ? 'سطح المكتب' : 'المستندات'))); LAB.check(); };
  }
  function renderErr(e) { view.innerHTML = `<div class="br-pg" style="text-align:center;padding-top:70px"><div style="font-size:60px">😕</div><h1>تعذّر الوصول إلى هذا الموقع</h1><p>لا يمكن العثور على «<bdi dir="ltr">${esc(e.u)}</bdi>». تأكد من كتابة العنوان بشكل صحيح، أو ابحث عنه بمحرك البحث.</p><p style="font-size:13px;color:#889">هذا المعمل يعمل دون إنترنت حقيقي، ويحتوي مواقع تدريبية فقط.</p></div>`; }
  function renderSite(e, pg) {
    if (!pg) return renderErr(e); const s = pg.site;
    const hdr = s.hdr ? `<div class="br-hdr" style="--hc:${s.hdr}"><span style="font-size:26px">${s.ic || '🌐'}</span>${esc(s.name || s.title)}</div>` : '';
    view.innerHTML = `${hdr}<div class="br-pg">${pg.html}<div class="br-ft">${s.updated ? `آخر تحديث للصفحة: <b>${s.updated}</b> · ` : ''}${esc(s.name || s.title)} · موقع تجريبي للتدريب <span dir="ltr" style="float:left">${s.secure === false ? 'http://' : 'https://'}${esc(pg.url)}</span></div></div>`;
    $$('a[data-go]', view).forEach(a => a.onclick = ev => { ev.preventDefault(); S.linkClicks++; LAB.event('link'); nav(a.dataset.go); });
    $$('img', view).forEach((im, i) => im.onclick = ev => { ev.stopPropagation(); const nm = im.dataset.n || im.alt || 'صورة'; ctxMenu(ev, [['💾 حفظ الصورة باسم…', () => saveImg({ n: nm, src: im.src, kw: im.dataset.kw || '' }, s)]]); });
    $$('[data-bad]', view).forEach(b => b.addEventListener('click', ev => { ev.preventDefault(); S.badClick++; save(); LAB.event('badclick'); LAB.modal(`<h2>⚠️ احذر!</h2><p>ضغطتَ على عنصر مشبوه (${esc(b.dataset.bad)}). في الواقع قد يؤدي هذا إلى تنزيل فيروس أو سرقة معلوماتك. <b>لا تضغط على الإعلانات المنبثقة ولا تنزّل ملفات من مواقع غير موثوقة</b>، وأخبر معلمك أو والديك.</p><div style="text-align:left"><button class="pbtn" onclick="LAB.modal()">فهمت</button></div>`); LAB.check(); }));
    $$('[data-act]', view).forEach(b => b.addEventListener('click', ev => { ev.preventDefault(); const k = b.dataset.act; S.acts[k] = (S.acts[k] || 0) + 1; save(); LAB.event('act:' + k); if (b.dataset.toast) toast(b.dataset.toast); LAB.check(); }));
    $$('[data-closepop]', view).forEach(b => b.onclick = () => { const o = b.closest('.br-ad'); o && o.remove(); S.popClosed++; save(); LAB.event('closepop'); LAB.check(); });
  }
  view.addEventListener('copy', () => onCopy());
  function onCopy() { const t = String(getSelection()).trim(); if (!t) return; S.copied.push({ text: t, u: S.cur || '' }); save(); LAB.event('copytext'); toast('📋 نُسخ النص'); LAB.check(); }
  function ctxMenu(ev, items) { ctxClose(); popClose(); const r = view.getBoundingClientRect(), sc = LAB.scaleNow(); const m = el('div', { class: 'br-ctx' }); m.style.left = Math.max(4, (ev.clientX - r.left) / sc - 150) + 'px'; m.style.top = ((ev.clientY - r.top) / sc + view.scrollTop) + 'px'; items.forEach(([t, fn]) => { const b = el('button', {}, t); b.onclick = e2 => { e2.stopPropagation(); ctxClose(); fn(); }; m.appendChild(b); }); view.appendChild(m); }
  view.addEventListener('contextmenu', ev => { const sel = String(getSelection()).trim(); const im = ev.target.closest('img'); if (im && !ev.target.closest('.br-ig')) return; if (!sel) return; ev.preventDefault(); ctxMenu(ev, [['📋 نسخ', () => { const n = S.copied.length; try { document.execCommand('copy'); } catch (e) {} if (S.copied.length === n) { S.copied.push({ text: sel, u: S.cur || '' }); save(); LAB.event('copytext'); toast('📋 نُسخ النص'); LAB.check(); } }]]); });
  view.addEventListener('mousedown', e => { if (!e.target.closest('.br-ctx')) ctxClose(); });
  function nav(addr) {
    const a = nu(addr); if (!a) return; const pg = findPage(a);
    if (pg) return push({ k: 'site', u: pg.url });
    for (const k in ENG) if (nu(ENG[k].d) === a) return push({ k: 'home', e: k });
    const m = a.match(/^(?:bing\.com|google\.com|duckduckgo\.com)\/search\?q=(.+)$/); if (m) return doSearch(decodeURIComponent(m[1]), 'bing');
    if (/^[^\s]+\.[a-z]{2,}(\/.*)?$/i.test(a) && !/\s/.test(addr)) return push({ k: 'err', u: addr.trim() });
    doSearch(addr.trim(), S.eng);
  }
  A.onkeydown = e => { if (e.key === 'Enter') { nav(A.value); } }; A.onfocus = () => A.select();
  $$('[data-b]', W.body).forEach(b => b.onclick = () => {
    const k = b.dataset.b, t = T();
    if (k === 'back' && t.i > 0) { t.i--; S.backUsed++; save(); LAB.event('back'); render(); }
    if (k === 'fwd' && t.i < t.h.length - 1) { t.i++; render(); }
    if (k === 'ref') { render(); toast('تم تحديث الصفحة'); LAB.event('refresh'); }
    if (k === 'home') { push({ k: 'home', e: S.eng }); }
    if (k === 'fav') { const e = cur(), pg = e.k === 'site' ? findPage(e.u) : null; if (!pg) return toast('افتح موقعًا أولًا لإضافته إلى المفضلة'); const i = S.favs.findIndex(f => f.url === pg.url); if (i >= 0) S.favs.splice(i, 1); else { S.favs.push({ url: pg.url, title: pg.title }); LAB.event('fav'); toast('⭐ أُضيف إلى المفضلة'); } save(); render(); }
    if (k === 'lock') { const e = cur(), pg = e.k === 'site' ? findPage(e.u) : null; popClose(); const sec = !pg || pg.site.secure !== false; const p = el('div', { class: 'br-pop', id: 'brPop', style: 'top:6px;right:60px' }, `<b>${sec ? '🔒 الاتصال آمن' : '⚠ الاتصال غير آمن'}</b><p style="margin:6px 0">${sec ? 'عنوان الموقع يبدأ بـ <bdi>https</bdi>، وهذا يعني أن البيانات بينك وبين الموقع مشفّرة.' : 'عنوان الموقع يبدأ بـ <bdi>http</bdi> فقط. لا تكتب معلوماتك الشخصية في مواقع كهذه.'}</p>${pg ? `<div style="direction:ltr;text-align:right;font-size:12px;color:#556">${esc(pg.site.url)}</div>` : ''}`); view.appendChild(p); }
    if (k === 'shop') { const e = cur(), pg = e.k === 'site' ? findPage(e.u) : null; if (!pg || !pg.site.shop) return toast('افتح صفحة متجر إلكتروني أولًا'); shopCheck(pg); }
    if (k === 'rate') { const e = cur(), pg = e.k === 'site' ? findPage(e.u) : null; if (!pg) return toast('افتح موقعًا أولًا لتقييم مصدره'); rate(pg); }
  });
  function shopCheck(pg) {
    const s = pg.site, sh = s.shop, good = (s.trust || 'good') === 'good', https = s.secure !== false;
    const CR = [['https', 'الاتصال آمن: العنوان يبدأ بـ https ويظهر قفل 🔒'], ['trust', 'توجد إشارات ثقة (سجل تجاري، شهادة، عنوان وهاتف، تقييمات حقيقية)'], ['warn', 'توجد علامات تحذير من الاحتيال (خصومات مبالغ فيها، عدّاد ضغط، دفع بالتحويل فقط…)'], ['pay', 'توجد طرق دفع آمنة (بوابة دفع معتمدة، مدى، الدفع عند الاستلام)']];
    const truth = { https, trust: !!(sh.trust && sh.trust.length), warn: !!(sh.warn && sh.warn.length), pay: !!(sh.pay && sh.pay.some(p => p.ok)) };
    LAB.modal(`<h2>🛒 فحص أمان المتجر</h2><p style="margin:0 0 6px;font-size:14px">المتجر: <b>${esc(s.name || s.title)}</b> <bdi dir="ltr" style="color:#556">(${esc(s.url)})</bdi></p><p style="font-size:13px;color:#445;margin:4px 0">حدّد ما لاحظته في الصفحة قبل الشراء:</p>${CR.map(c => `<label style="display:block;font-size:14px;margin:5px 0"><input type="checkbox" data-c="${c[0]}"> ${c[1]}</label>`).join('')}<p style="font-size:14px;margin:10px 0 4px"><b>حكمك على المتجر:</b></p><div style="display:flex;gap:8px"><button class="pbtn" data-v="good" style="background:#07a869">✔ آمن للشراء</button><button class="pbtn" data-v="bad" style="background:#c0392b">✘ غير آمن</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
    $$('[data-v]', $('#mbox')).forEach(b => b.onclick = () => { const v = b.dataset.v, flags = {}; $$('[data-c]', $('#mbox')).forEach(c => flags[c.dataset.c] = c.checked); const obs = Object.keys(truth).every(k => truth[k] === flags[k]), ok = (v === 'good') === good; S.shops.push({ u: nu(pg.url), said: v, ok, obs, t: Date.now() }); save(); LAB.event('shopcheck');
      LAB.modal(`<h2>${ok && obs ? '🎉 أحسنت!' : '🤔 راجع ملاحظاتك'}</h2><p style="font-size:15px;line-height:1.9">${ok ? 'حكمك على المتجر صحيح.' : `الصحيح أن هذا المتجر <b>${good ? 'آمن' : 'غير آمن'}</b>.`}${obs ? ' وملاحظاتك دقيقة.' : ' لكن بعض ملاحظاتك لم تطابق الصفحة، أعد النظر في: ' + CR.filter(c => truth[c[0]] !== flags[c[0]]).map(c => '«' + c[1].split(':')[0].split('(')[0].trim() + '»').join('، ') + '.'}</p><div style="font-size:13px;line-height:1.9;background:#f4f7f9;border-radius:8px;padding:8px 12px">${https ? '🔒 الاتصال آمن (https).' : '⚠ الاتصال غير آمن (http).'}<br>${truth.trust ? '✔ إشارات الثقة: ' + sh.trust.map(esc).join('، ') : '✘ لا توجد إشارات ثقة.'}<br>${truth.warn ? '⚠ علامات التحذير: ' + sh.warn.map(esc).join('، ') : '✔ لا توجد علامات تحذير.'}<br>طرق الدفع: ${(sh.pay || []).map(p => (p.ok ? '✔ ' : '✘ ') + esc(p.n)).join('، ') || '—'}</div><div style="text-align:left;margin-top:10px"><button class="pbtn" onclick="LAB.modal()">حسنًا</button></div>`); LAB.check(); });
  }
  function rate(pg) {
    const s = pg.site, good = (s.trust || 'good') === 'good';
    const CR = [['dom', 'عنوان الموقع ينتهي بـ .gov أو .edu أو .org أو جهة معروفة'], ['upd', 'يظهر تاريخ آخر تحديث حديث'], ['src', 'يذكر مصدر المعلومات أو الجهة المسؤولة'], ['ads', 'فيه إعلانات منبثقة أو عروض مبالغ فيها (علامة تحذير)'], ['err', 'فيه أخطاء كثيرة أو يطلب معلوماتك الشخصية (علامة تحذير)']];
    LAB.modal(`<h2>🛡️ هل هذا مصدر موثوق؟</h2><p style="margin:0 0 6px;font-size:14px">الموقع: <b>${esc(s.name || s.title)}</b> <bdi dir="ltr" style="color:#556">(${esc(s.url)})</bdi></p><p style="font-size:13px;color:#445;margin:4px 0">حدّد ما لاحظته في الموقع:</p>${CR.map(c => `<label style="display:block;font-size:14px;margin:4px 0"><input type="checkbox" data-c="${c[0]}"> ${c[1]}</label>`).join('')}<p style="font-size:14px;margin:10px 0 4px"><b>حكمك:</b></p><div style="display:flex;gap:8px"><button class="pbtn" data-v="good" style="background:#07a869">✔ موثوق</button><button class="pbtn" data-v="bad" style="background:#c0392b">✘ غير موثوق</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
    $$('[data-v]', $('#mbox')).forEach(b => b.onclick = () => { const v = b.dataset.v, ok = (v === 'good') === good; S.ratings.push({ u: nu(pg.url), said: v, ok, t: Date.now() }); save(); LAB.event('rate'); LAB.modal(`<h2>${ok ? '🎉 أحسنت!' : '🤔 راجع مرة أخرى'}</h2><p style="font-size:15px;line-height:1.9">${ok ? 'حكمك صحيح.' : `الصحيح أن هذا المصدر <b>${good ? 'موثوق' : 'غير موثوق'}</b>.`} ${good ? 'هذا موقع جهة رسمية/معتمدة، وعنوانه مناسب وفيه تاريخ تحديث ومصدر للمعلومات.' : 'لاحظ العلامات: لا مصدر للمعلومات ولا تاريخ تحديث، وفيه عروض مبالغ فيها أو أخطاء أو يطلب معلوماتك.'}</p><div style="text-align:left"><button class="pbtn" onclick="LAB.modal()">حسنًا</button></div>`); LAB.check(); });
  }
  W.onArg = a => { if (a && a.url) nav(a.url); };
  W.go = nav; W.searchFor = (q, id) => doSearch(q, id || S.eng);
  newTab(); LAB.browser.win = W;
  const first = LAB.P && LAB.P.web && LAB.P.web.start; if (first) nav(first);
  W.onClose = () => { save(); return true; };
} });
LAB.browser = {
  st() { if (!S || S._pid !== (LAB.P && LAB.P.id)) load(); return S; }, reload: load, win: null,
  nu, findPage, search, imgSearch,
  info() { if (!S || S._pid !== (LAB.P && LAB.P.id)) load(); const v = S.visited, trust = t => v.filter(x => x.trust === t);
    return { visited: v.length, visitedGood: trust('good').length, visitedBad: trust('bad').length + trust('warn').length, searches: S.searches.length, engines: Object.keys(S.engines).length, adv: S.adv, favs: S.favs.length, copied: S.copied.length, savedImgs: S.saved.length, ratedOk: S.ratings.filter(r => r.ok).length, ratedGoodOk: S.ratings.filter(r => r.ok && r.said === 'good').length, ratedBadOk: S.ratings.filter(r => r.ok && r.said === 'bad').length, badClick: S.badClick, popClosed: S.popClosed, acts: S.acts || {}, shopChecked: (S.shops || []).length, shopOk: (S.shops || []).filter(r => r.ok && r.obs).length, shopGoodOk: (S.shops || []).filter(r => r.ok && r.obs && r.said === 'good').length, shopBadOk: (S.shops || []).filter(r => r.ok && r.obs && r.said === 'bad').length, tabsMax: S.tabsMax, backUsed: S.backUsed, linkClicks: S.linkClicks }; },
};
})();
