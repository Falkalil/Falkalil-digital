/* تطبيق: تصميم المواقع الإلكترونية (يشبه «مواقع جوجل») — LAB.webdesign: واجهة التصحيح
   صفحات، رأس بخلفية، نصوص وصور وأزرار وقوائم وجداول، تخطيطات الأعمدة، مظاهر وألوان وخطوط، ارتباطات، تذييل بأيقونات التواصل،
   معاينة (حاسوب/لوحي/جوال)، نشر ومشاركة، حفظ (html)    تصميم: أ. فهد الشيخي */
(function () {
const { $, $$, el, AR } = LAB;
const FONTS = ['Tajawal', 'Arial', 'Tahoma', 'Times New Roman', 'Amiri Quran'];
const THEMES = { simple: ['بسيط', ['#0da9a6', '#1e88e5', '#7b1fa2', '#e65100']], impression: ['انطباع', ['#15445a', '#c2185b', '#2e7d32', '#6d4c41']], vision: ['رؤية', ['#3d7eb9', '#00897b', '#ef6c00', '#8e24aa']], diplomat: ['دبلوماسي', ['#07a869', '#1a237e', '#b71c1c', '#455a64']] };
const SOC = { x: ['X', '#111', 'منصة X'], instagram: ['IG', '#c2185b', 'إنستجرام'], youtube: ['YT', '#d32f2f', 'يوتيوب'], snapchat: ['SC', '#f9a825', 'سناب شات'], whatsapp: ['WA', '#2e7d32', 'واتساب'] };
const BGS = [['g1', 'linear-gradient(135deg,var(--p),#0003)'], ['g2', 'linear-gradient(135deg,#1e88e5,#7e57c2)'], ['g3', 'linear-gradient(135deg,#43a047,#00acc1)'], ['g4', 'linear-gradient(135deg,#fb8c00,#e53935)'], ['g5', 'linear-gradient(135deg,#37474f,#78909c)']];
let S = null, W = null, uid = 1, tgt = null, selB = null, panelTab = 'insert', savedRange = null, curPage = 'p1', draftT = 0;
const nid = p => p + (uid++);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PICS = () => (LAB.P && LAB.P.pics) || LAB.PICS;
const strip = h => String(h || '').replace(/<[^>]+>/g, ' ');
function newSite() { uid = 1; const p = newPage('الصفحة الرئيسية', true); return { name: 'موقع بلا عنوان', theme: 'simple', color: '#0da9a6', font: 'Tajawal', themeChosen: false, pages: [p], footer: { text: '', social: {} }, published: false, pubName: '', shared: false, ev: {} }; }
function newPage(name, home) { return { id: nid('p'), name, home: !!home, header: { title: name, bg: 'g1', pic: null, chosen: false }, sections: [{ id: nid('s'), cols: [[]], ratio: '1' }] }; }
const page = id => S.pages.find(p => p.id === (id || curPage)) || S.pages[0];
const ev = k => { if (S) S.ev[k] = 1; LAB.event('wd:' + k); };
function touch() { clearTimeout(draftT); draftT = setTimeout(() => { LAB.st('draft', JSON.parse(JSON.stringify(S)), 1); }, 150); LAB.check(); }

/* ═════════ توليد الصفحة (للمحرر والمعاينة والتصدير) ═════════ */
const SITE_CSS = `.sw-site{--p:#0da9a6;font-family:var(--f,Tajawal),Tahoma,Arial,sans-serif;direction:rtl;color:#222;background:#fff;min-height:100%;display:flex;flex-direction:column}
.sw-site[data-theme=vision]{background:#f3f7fb}.sw-site[data-theme=impression]{background:#fafafa}.sw-site[data-theme=diplomat]{background:#fffdf8}
.sw-nav{display:flex;gap:4px;flex-wrap:wrap;padding:10px 24px;background:#fff;border-bottom:1px solid #e4e7ea;align-items:center}
.sw-nav b{font-size:17px;color:var(--p);margin-left:18px}.sw-nav a{padding:6px 14px;border-radius:18px;color:#333;text-decoration:none;font-size:14px;cursor:pointer}.sw-nav a:hover{background:#eef2f5}.sw-nav a.on{background:var(--p);color:#fff}
.sw-hd{min-height:170px;display:flex;align-items:flex-end;padding:30px 36px;color:#fff;background-size:cover;background-position:center;position:relative}
.sw-hd:before{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#0008,#0002)}.sw-hd h1{position:relative;margin:0;font-size:38px;font-weight:800;outline:0;text-shadow:0 2px 8px #0006;min-width:60px}
.sw-site[data-theme=impression] .sw-hd{min-height:240px}.sw-site[data-theme=impression] .sw-hd h1{font-size:46px}
.sw-site[data-theme=vision] .sw-sec{background:#fff;border-radius:16px;margin:14px 24px;box-shadow:0 2px 10px #0001}
.sw-site[data-theme=diplomat] .sw-hd{min-height:130px;border-bottom:6px solid #c1b489}.sw-site[data-theme=diplomat] .sw-hd h1,.sw-site[data-theme=diplomat] h1,.sw-site[data-theme=diplomat] h2{font-family:'Amiri Quran',serif}
#pgs{flex:1}.sw-main{padding:8px 0}.sw-sec{display:grid;gap:18px;padding:18px 36px}
.sw-col{min-width:0;display:flex;flex-direction:column;gap:10px}
.sw-t{margin:0;line-height:1.8;font-size:17px;outline:0;word-wrap:break-word}.sw-t h1,h1.sw-t{font-size:32px;color:var(--p)}h2.sw-t{font-size:24px;color:var(--p)}
.sw-img{margin:0;text-align:center;position:relative}.sw-img img{max-width:100%;border-radius:10px;display:inline-block}
.sw-btn{display:inline-block;background:var(--p);color:#fff!important;padding:10px 26px;border-radius:24px;text-decoration:none;font-weight:700;cursor:pointer;font-size:16px}
.sw-site ul.sw-t{padding-right:28px}.sw-site table.sw-t{border-collapse:collapse;width:100%;font-size:15px}.sw-site table.sw-t td{border:1px solid #cfd6dc;padding:8px 10px;min-height:20px}.sw-site table.sw-t tr:first-child td{background:var(--p);color:#fff;font-weight:700}
.sw-site hr{border:0;border-top:2px solid #dfe5ea;width:100%}.sw-site a.lk{color:var(--p);text-decoration:underline;cursor:pointer}
.sw-ft{background:#263238;color:#cfd8dc;padding:22px 36px;display:flex;align-items:center;gap:16px;flex-wrap:wrap}.sw-ft .tx{flex:1;font-size:14px;min-width:120px;outline:0}
.sw-soc{display:flex;gap:8px}.sw-soc a{width:36px;height:36px;border-radius:50%;color:#fff;display:flex;align-items:center;justify-content:center;font:800 12px Arial,sans-serif;text-decoration:none}`;
function blockHTML(b, edit) {
  const st = b.st || {}, sty = `${st.align ? 'text-align:' + st.align + ';' : ''}${st.size ? 'font-size:' + st.size + 'px;' : ''}${st.color ? 'color:' + st.color + ';' : ''}${st.font ? 'font-family:' + st.font + ',Tahoma,sans-serif;' : ''}`; const ce = edit ? ' contenteditable="true" spellcheck="false"' : '';
  switch (b.type) {
    case 'text': { const tg = { h1: 'h1', h2: 'h2', p: 'p' }[st.h || 'p']; return `<${tg} class="sw-t" style="${sty}" data-edit="html"${ce}>${b.html}</${tg}>`; }
    case 'image': return `<figure class="sw-img" style="text-align:${st.align || 'center'}"><img src="${esc(b.src)}" alt="${esc(b.alt || '')}" style="width:${b.w || 60}%">${edit ? '<span class="sw-rz" title="اسحب لتغيير الحجم"></span>' : ''}</figure>`;
    case 'button': return `<div style="text-align:${st.align || 'right'}"><a class="sw-btn" ${b.go ? `data-go="${b.go}" href="#page:${b.go}"` : b.url ? `href="${esc(b.url)}" target="_blank"` : 'href="#"'}>${esc(b.label)}</a></div>`;
    case 'list': return `<ul class="sw-t" style="${sty}" data-edit="html"${ce}>${b.html}</ul>`;
    case 'table': return `<table class="sw-t" data-edit="html"><tbody${ce}>${b.html}</tbody></table>`;
    case 'divider': return '<hr>'; } return ''; }
function pageHTML(p, edit) {
  const h = p.header, bg = h.pic ? `url('${h.pic}')` : (BGS.find(x => x[0] === h.bg) || BGS[0])[1];
  const secs = p.sections.map(s => { const cols = s.cols.map((c, ci) => `<div class="sw-col" data-s="${s.id}" data-c="${ci}">${c.map(b => `<div class="sw-b" data-b="${b.id}">${blockHTML(b, edit)}</div>`).join('')}${edit && !c.length ? '<div class="sw-empty">+ اضغط هنا ثم اختر عنصرًا من «إدراج»</div>' : ''}</div>`).join(''); return `<div class="sw-sec" data-sec="${s.id}" style="grid-template-columns:${{ '1': '1fr', '2': '1fr 1fr', '3': '1fr 1fr 1fr' }[s.ratio]}">${cols}</div>`; }).join('');
  return `<div class="sw-hd" style="background:${bg};background-size:cover;background-position:center"><h1 ${edit ? 'contenteditable="true" spellcheck="false" data-edit="title"' : ''}>${esc(h.title)}</h1></div><div class="sw-main">${secs}</div>`; }
const navHTML = (cp, edit) => `<div class="sw-nav"><b>${esc(S.name)}</b>${S.pages.map(p => `<a data-pg="${p.id}" class="${p.id === cp ? 'on' : ''}" href="#page:${p.id}">${esc(p.name)}</a>`).join('')}</div>`;
const footHTML = edit => `<div class="sw-ft"><div class="tx" ${edit ? 'contenteditable="true" spellcheck="false" data-edit="foot"' : ''}>${esc(S.footer.text) || (edit ? '' : '')}</div><div class="sw-soc">${Object.keys(S.footer.social).map(k => `<a title="${SOC[k][2]}" href="${esc(S.footer.social[k]) || '#'}" ${edit ? '' : 'target="_blank"'} style="background:${SOC[k][1]}">${SOC[k][0]}</a>`).join('')}</div></div>`;
const wrapAttr = () => `class="sw-site" data-theme="${S.theme}" style="--p:${S.color};--f:${S.font}"`;
let fontB64 = null;
async function fontCss() { if (fontB64 === null) { fontB64 = ''; try { for (const w of [400, 700, 800]) { const r = await fetch(new URL('fonts/tajawal-arabic-' + w + '-normal.woff2', document.baseURI).href), u = new Uint8Array(await r.arrayBuffer()); let bin = ''; for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); fontB64 += `@font-face{font-family:Tajawal;font-weight:${w};src:url(data:font/woff2;base64,${btoa(bin)}) format('woff2')}`; } } catch (e) { fontB64 = ''; } } return fontB64; }
function standalone(faces, startPage) { faces = faces || '';
  const pages = S.pages.map(p => `<section data-id="${p.id}" style="display:none">${pageHTML(p, false)}</section>`).join('');
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(S.name)}</title><style>${faces}html,body{margin:0;height:100%}${SITE_CSS}@media(max-width:640px){.sw-sec{grid-template-columns:1fr!important;padding:14px 18px}.sw-hd{padding:20px}.sw-hd h1{font-size:28px!important}.sw-nav{padding:8px 12px}}</style></head><body><div ${wrapAttr()} id="site">${navHTML(startPage)}<div id="pgs">${pages}</div>${footHTML(false)}</div><script>(function(){var home=${JSON.stringify((S.pages.find(p => p.home) || S.pages[0]).id)};function show(id){var ok=false;document.querySelectorAll('#pgs section').forEach(function(s){var on=s.dataset.id===id;s.style.display=on?'block':'none';if(on)ok=true});if(!ok)return show(home);document.querySelectorAll('.sw-nav a').forEach(function(a){a.classList.toggle('on',a.dataset.pg===id)});try{parent.postMessage({sw:'nav',id:id},'*')}catch(e){}window.scrollTo(0,0)}document.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var h=a.getAttribute('href')||'';if(h.indexOf('#page:')===0){e.preventDefault();show(h.slice(6))}else if(h==='#')e.preventDefault()});show(${JSON.stringify(startPage)});})();<\/script></body></html>`; }

/* ═════════ واجهة التطبيق ═════════ */
const CSS = `
.wd{background:#eceff1;font-size:13px;color:#233}
.wd-top{height:44px;flex:none;background:#fff;border-bottom:1px solid #d5dbe1;display:flex;align-items:center;gap:6px;padding:0 10px}
.wd-top input{height:30px;border:1px solid transparent;border-radius:5px;padding:0 8px;font:700 15px Tajawal,sans-serif;width:200px;color:#15445a}.wd-top input:hover,.wd-top input:focus{border-color:#9ab;outline:0}
.wd-top button{height:30px;border:1px solid #cfd6dd;border-radius:6px;background:#f7f9fb;padding:0 11px;font-size:12.5px;white-space:nowrap}.wd-top button:hover{background:#e3eef9}.wd-top .pub{background:#1a73e8;color:#fff;border-color:#1a73e8;font-weight:700}
.wd-main{flex:1;min-height:0;display:flex}
.wd-cv{flex:1;min-width:0;overflow:auto;background:#cfd8dc;padding:14px}
.wd-cv .sw-site{max-width:760px;margin:0 auto;box-shadow:0 2px 14px #0004;min-height:560px;border-radius:4px;overflow:hidden}
.wd-cv .sw-main{flex:1}.wd-cv .sw-col{min-height:46px;border-radius:6px;outline:1px dashed transparent;padding:2px}.wd-cv .sw-col:hover{outline-color:#9bb}.wd-cv .sw-col.tg{outline:2px dashed #1a73e8;background:#1a73e808}
.wd-cv .sw-b{position:relative;border-radius:5px;outline:2px solid transparent;cursor:pointer}.wd-cv .sw-b:hover{outline-color:#1a73e855}.wd-cv .sw-b.sel{outline-color:#1a73e8}
.wd-cv .sw-empty{border:2px dashed #b8c4cc;border-radius:8px;color:#789;text-align:center;padding:14px 6px;font-size:13px;cursor:pointer}
.sw-act{position:absolute;top:-30px;left:0;display:none;gap:2px;background:#1a73e8;border-radius:6px;padding:2px;z-index:5}.sw-b.sel .sw-act{display:flex}.sw-act button{border:0;background:none;color:#fff;font-size:13px;width:26px;height:24px;border-radius:4px}.sw-act button:hover{background:#ffffff33}
.sw-rz{position:absolute;bottom:2px;right:calc(50% - 38%);width:14px;height:14px;background:#1a73e8;border:2px solid #fff;border-radius:50%;cursor:nwse-resize;display:none;touch-action:none}.sw-b.sel .sw-rz{display:block}
.wd-pn{width:236px;flex:none;background:#fff;border-right:1px solid #d5dbe1;display:flex;flex-direction:column}
.wd-pt{display:flex;border-bottom:1px solid #d5dbe1;flex:none}.wd-pt button{flex:1;height:36px;border:0;background:none;font-size:12.5px;border-bottom:3px solid transparent}.wd-pt button.on{border-color:#1a73e8;color:#1a73e8;font-weight:700}
.wd-pb{flex:1;overflow:auto;padding:10px}.wd-pb h4{margin:10px 0 6px;font-size:12.5px;color:#567}.wd-pb h4:first-child{margin-top:0}
.wd-g{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.wd-t{border:1px solid #d5dbe1;border-radius:8px;background:#f7f9fb;padding:8px 2px;font-size:12px;display:flex;flex-direction:column;align-items:center;gap:3px}.wd-t:hover{border-color:#1a73e8;background:#eaf3fd}.wd-t span{font-size:20px}
.wd-pb select,.wd-pb input[type=text]{width:100%;height:28px;border:1px solid #c8d0d8;border-radius:5px;padding:0 6px;font:12.5px Tajawal,sans-serif}
.wd-sw{display:flex;gap:5px;flex-wrap:wrap}.wd-sw button{width:26px;height:26px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #0004;padding:0}.wd-sw button.on{box-shadow:0 0 0 3px #1a73e8}
.wd-th{border:2px solid #d5dbe1;border-radius:8px;padding:8px;margin-bottom:6px;display:flex;align-items:center;gap:8px;background:#fff;width:100%;text-align:right;font-size:13px}.wd-th.on{border-color:#1a73e8;background:#eaf3fd}.wd-th i{width:34px;height:20px;border-radius:4px;display:block}
.wd-pg{display:flex;align-items:center;gap:4px;padding:6px 8px;border:1px solid #d5dbe1;border-radius:6px;margin-bottom:5px;background:#fff}.wd-pg.on{border-color:#1a73e8;background:#eaf3fd}.wd-pg b{flex:1;cursor:pointer;font-weight:600}.wd-pg button{border:0;background:none;font-size:13px;padding:2px 4px}
.wd-fmt{display:flex;gap:3px;flex-wrap:wrap}.wd-fmt button{min-width:28px;height:28px;border:1px solid #c8d0d8;border-radius:5px;background:#fff;font-size:13px}.wd-fmt button:hover,.wd-fmt button.on{background:#cfe4fa;border-color:#1a73e8}
.wd-pv{position:absolute;inset:0;background:#37474f;z-index:40;display:flex;flex-direction:column}
.wd-pv .bar{height:44px;background:#263238;display:flex;gap:6px;align-items:center;padding:0 12px;color:#fff;flex:none}.wd-pv .bar button{height:30px;border:1px solid #607d8b;background:#37474f;color:#fff;border-radius:6px;padding:0 12px;font-size:12.5px}.wd-pv .bar button.on{background:#1a73e8;border-color:#1a73e8}
.wd-pv .stage{flex:1;min-height:0;display:flex;justify-content:center;padding:14px;overflow:auto}.wd-pv iframe{border:0;background:#fff;border-radius:8px;height:100%;box-shadow:0 4px 24px #0008}
.wd-sh{margin-top:10px;background:#f1f5f9;border-radius:8px;padding:10px;font-size:13px;direction:ltr;text-align:left;word-break:break-all}
`;
function openApp(Wn, arg) {
  W = Wn; W.el.classList.add('wd'); if (!S) { const d = LAB.st('draft', null); S = d && d.pages ? d : newSite(); const m = JSON.stringify(S).match(/"id":"[psb](\d+)"/g) || []; uid = Math.max(uid, ...m.map(x => +x.replace(/\D/g, '') + 1)); curPage = S.pages[0].id; }
  if (arg && arg.site) loadFile(arg);
  W.body.innerHTML = `<div class="wd-top"><span style="font-size:20px">🌐</span><input id="wn" value="${esc(S.name)}" title="اسم الموقع"><span style="flex:1"></span><button id="wsave">💾 حفظ</button><button id="wdl">⬇ تنزيل</button><button id="wprev">👁️ معاينة</button><button class="pub" id="wpub">🚀 نشر</button></div>
  <div class="wd-main"><div class="wd-cv" id="wcv"></div><div class="wd-pn"><div class="wd-pt"><button data-pt="insert">إدراج</button><button data-pt="pages">الصفحات</button><button data-pt="theme">المظهر</button></div><div class="wd-pb" id="wpb"></div></div></div>`;
  W.title.textContent = 'تصميم المواقع - ' + S.name; W.onArg = f => { loadFile(f); full(); }; W.onClose = () => { W = null; };
  W.showTab = t => { panelTab = t; panel(); };
  $('#wn', W.body).onchange = e => { S.name = e.target.value.trim() || 'موقع بلا عنوان'; ev('named'); W.title.textContent = 'تصميم المواقع - ' + S.name; full(); touch(); };
  $('#wsave', W.body).onclick = () => save(true); $('#wdl', W.body).onclick = download; $('#wprev', W.body).onclick = preview; $('#wpub', W.body).onclick = publishDlg;
  $$('[data-pt]', W.body).forEach(b => b.onclick = () => { panelTab = b.dataset.pt; panel(); });
  full(); }
function full() { if (!W) return; canvas(); panel(); const n = $('#wn', W.body); if (n && document.activeElement !== n) n.value = S.name; }
/* ── اللوحة ── */
function panel() { if (!W) return; $$('[data-pt]', W.body).forEach(b => b.classList.toggle('on', b.dataset.pt === panelTab)); const P = $('#wpb', W.body), b = selBlock();
  if (panelTab === 'insert') {
    P.innerHTML = `<h4>إدراج عنصر في الصفحة</h4><div class="wd-g">${[['text', '✍️', 'نص'], ['image', '🖼️', 'صورة'], ['button', '🔗', 'زر ارتباط'], ['list', '☰', 'قائمة'], ['table', '▦', 'جدول'], ['divider', '―', 'فاصل']].map(([k, i, t]) => `<button class="wd-t" data-ins="${k}"><span>${i}</span>${t}</button>`).join('')}</div>
    <h4>تخطيط الصفحة (قسم جديد)</h4><div class="wd-g">${[['1', '▭', 'عمود واحد'], ['2', '▯▯', 'عمودان'], ['3', '▯▯▯', 'ثلاثة أعمدة']].map(([k, i, t]) => `<button class="wd-t" data-lay="${k}"><span>${i}</span>${t}</button>`).join('')}</div>
    ${b ? fmtPanel(b) : '<p style="font-size:12px;color:#789;line-height:1.7">اضغط على عنصر في الصفحة لتنسيقه، أو على مكان فارغ لتحديد موضع الإدراج.</p>'}
    <h4>تذييل الموقع — أيقونات التواصل الاجتماعي</h4><div class="wd-sw">${Object.keys(SOC).map(k => `<button data-soc="${k}" class="${S.footer.social[k] !== undefined ? 'on' : ''}" title="${SOC[k][2]}" style="background:${SOC[k][1]};color:#fff;font:800 10px Arial">${SOC[k][0]}</button>`).join('')}</div><p style="font-size:11.5px;color:#789">اضغط أيقونة لإضافتها إلى التذييل، واضغطها مرة أخرى لإزالتها.</p>`;
    $$('[data-ins]', P).forEach(x => x.onclick = () => insertBlock(x.dataset.ins)); $$('[data-lay]', P).forEach(x => x.onclick = () => addSection(x.dataset.lay)); bindFmt(P, b);
    $$('[data-soc]', P).forEach(x => x.onclick = () => { const k = x.dataset.soc; if (S.footer.social[k] !== undefined) delete S.footer.social[k]; else { S.footer.social[k] = '#'; ev('social'); } canvas(); panel(); touch(); });
  } else if (panelTab === 'pages') {
    P.innerHTML = `<h4>صفحات الموقع</h4>${S.pages.map(p => `<div class="wd-pg ${p.id === curPage ? 'on' : ''}"><b data-go="${p.id}">${p.home ? '🏠 ' : '📄 '}${esc(p.name)}</b><button data-ren="${p.id}" title="إعادة تسمية">✏️</button><button data-home="${p.id}" title="جعلها الرئيسية">🏠</button>${S.pages.length > 1 ? `<button data-del="${p.id}" title="حذف">🗑️</button>` : ''}</div>`).join('')}<button class="wd-t" id="addpg" style="width:100%;flex-direction:row;justify-content:center;margin-top:6px"><span style="font-size:16px">+</span> صفحة جديدة</button><p style="font-size:11.5px;color:#789;line-height:1.7">أضف صفحات لموقعك، ثم اربطها بزر أو برابط داخل نص من تبويب «إدراج».</p>`;
    $$('[data-go]', P).forEach(x => x.onclick = () => { curPage = x.dataset.go; selB = null; tgt = null; full(); });
    $$('[data-ren]', P).forEach(x => x.onclick = () => { const p = page(x.dataset.ren); LAB.prompt2('اسم الصفحة', p.name, n => { if (!n) return; if (p.header.title === p.name) p.header.title = n; p.name = n; ev('renamepage'); full(); touch(); }); });
    $$('[data-home]', P).forEach(x => x.onclick = () => { S.pages.forEach(p => p.home = p.id === x.dataset.home); full(); touch(); });
    $$('[data-del]', P).forEach(x => x.onclick = () => { if (!confirm('حذف هذه الصفحة؟')) return; S.pages = S.pages.filter(p => p.id !== x.dataset.del); if (!S.pages.some(p => p.home)) S.pages[0].home = true; if (curPage === x.dataset.del) curPage = S.pages[0].id; full(); touch(); });
    $('#addpg', P).onclick = () => LAB.prompt2('اسم الصفحة الجديدة', 'صفحة ' + AR(S.pages.length + 1), n => { if (!n) return; const p = newPage(n); S.pages.push(p); curPage = p.id; ev('addpage'); full(); touch(); });
  } else {
    P.innerHTML = `<h4>اختر مظهرًا للموقع</h4>${Object.keys(THEMES).map(k => `<button class="wd-th ${S.theme === k ? 'on' : ''}" data-th="${k}"><i style="background:linear-gradient(90deg,${THEMES[k][1][0]},${THEMES[k][1][1]})"></i>${THEMES[k][0]}</button>`).join('')}<h4>لون المظهر</h4><div class="wd-sw">${THEMES[S.theme][1].map(c => `<button data-col="${c}" style="background:${c}" class="${S.color === c ? 'on' : ''}"></button>`).join('')}</div><h4>نوع الخط</h4><select id="wfont">${FONTS.map(f => `<option ${S.font === f ? 'selected' : ''}>${f}</option>`).join('')}</select><h4>خلفية رأس الصفحة</h4><div class="wd-sw">${BGS.map(x => `<button data-bg="${x[0]}" style="background:${x[1].replace('var(--p)', S.color)}" class="${!page().header.pic && page().header.bg === x[0] ? 'on' : ''}"></button>`).join('')}</div><button class="wd-t" id="hpic" style="margin-top:8px;width:100%;flex-direction:row;justify-content:center"><span>🖼️</span> صورة للرأس</button>`;
    $$('[data-th]', P).forEach(x => x.onclick = () => { S.theme = x.dataset.th; S.color = THEMES[S.theme][1][0]; S.themeChosen = true; ev('theme'); full(); touch(); });
    $$('[data-col]', P).forEach(x => x.onclick = () => { S.color = x.dataset.col; S.themeChosen = true; ev('theme'); full(); touch(); });
    $('#wfont', P).onchange = e => { S.font = e.target.value; ev('font'); full(); touch(); };
    $$('[data-bg]', P).forEach(x => x.onclick = () => { const h = page().header; h.bg = x.dataset.bg; h.pic = null; h.chosen = true; ev('headerbg'); full(); touch(); });
    $('#hpic', P).onclick = () => picDlg(src => { const h = page().header; h.pic = src; h.chosen = true; ev('headerbg'); full(); touch(); }); } }
function fmtPanel(b) {
  const st = b.st = b.st || {};
  if (b.type === 'text' || b.type === 'list') return `<h4>تنسيق النص المحدد</h4><div class="wd-fmt"><button data-f="bold"><b>B</b></button><button data-f="italic"><i>I</i></button><button data-f="underline"><u>U</u></button><button data-f="link" title="ارتباط تشعبي">🔗</button></div>
  ${b.type === 'text' ? `<div class="wd-fmt" style="margin-top:6px"><button data-h="h1" class="${st.h === 'h1' ? 'on' : ''}">عنوان</button><button data-h="h2" class="${st.h === 'h2' ? 'on' : ''}">عنوان فرعي</button><button data-h="p" class="${!st.h || st.h === 'p' ? 'on' : ''}">نص عادي</button></div>` : ''}
  <div class="wd-fmt" style="margin-top:6px"><button data-al="right" class="${st.align === 'right' ? 'on' : ''}">⫸</button><button data-al="center" class="${st.align === 'center' ? 'on' : ''}">≡</button><button data-al="left" class="${st.align === 'left' ? 'on' : ''}">⫷</button><button data-sz="-2">A−</button><button data-sz="2">A+</button></div>
  <div style="margin-top:6px"><select data-ff><option value="">الخط: الافتراضي</option>${FONTS.map(f => `<option ${st.font === f ? 'selected' : ''}>${f}</option>`).join('')}</select></div><div class="wd-sw" style="margin-top:6px">${['#222222', '#c62828', '#1565c0', '#2e7d32', '#ef6c00', '#6a1b9a'].map(c => `<button data-fc="${c}" style="background:${c}"></button>`).join('')}</div>`;
  if (b.type === 'image') return `<h4>الصورة</h4><label style="font-size:12px">الحجم: <b id="szv">${AR(b.w || 60)}</b>٪</label><input type="range" min="15" max="100" value="${b.w || 60}" data-iw style="width:100%"><div class="wd-fmt" style="margin-top:6px"><button data-imgch>🖼️ تغيير الصورة</button></div><input type="text" data-alt placeholder="وصف الصورة" value="${esc(b.alt)}" style="margin-top:6px">`;
  if (b.type === 'button') return `<h4>زر الارتباط</h4><input type="text" data-blabel value="${esc(b.label)}" placeholder="نص الزر"><select data-bgo style="margin-top:6px"><option value="">— اربطه بصفحة —</option>${S.pages.map(p => `<option value="${p.id}" ${b.go === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select>`;
  return `<h4>العنصر المحدد</h4><p style="font-size:12px;color:#789">يمكنك نقله أو حذفه من الشريط الأزرق فوقه.</p>`; }
function bindFmt(P, b) { if (!b) return; const el_ = () => $(`[data-b="${b.id}"]`, W.body);
  $$('[data-f]', P).forEach(x => { x.onmousedown = e => e.preventDefault(); x.onclick = () => { if (x.dataset.f === 'link') return linkDlg(b); restoreSel(); document.execCommand(x.dataset.f); syncHtml(b); }; });
  $$('[data-h]', P).forEach(x => x.onclick = () => { b.st.h = x.dataset.h; if (x.dataset.h !== 'p') ev('heading'); canvas(); panel(); touch(); });
  $$('[data-al]', P).forEach(x => x.onclick = () => { b.st.align = x.dataset.al; ev('format'); canvas(); panel(); touch(); });
  $$('[data-sz]', P).forEach(x => x.onclick = () => { b.st.size = Math.max(10, Math.min(60, (b.st.size || 17) + +x.dataset.sz)); ev('format'); canvas(); touch(); });
  const ff = $('[data-ff]', P); if (ff) ff.onchange = () => { b.st.font = ff.value; ev('format'); canvas(); touch(); };
  $$('[data-fc]', P).forEach(x => { x.onmousedown = e => e.preventDefault(); x.onclick = () => { restoreSel(); const s = getSelection(); if (s.rangeCount && !s.isCollapsed) { document.execCommand('foreColor', false, x.dataset.fc); syncHtml(b); } else { b.st.color = x.dataset.fc; canvas(); touch(); } ev('format'); }; });
  const iw = $('[data-iw]', P); if (iw) iw.oninput = () => { b.w = +iw.value; $('#szv', P).textContent = AR(b.w); const im = $('img', el_()); if (im) im.style.width = b.w + '%'; ev('imgsize'); touch(); };
  const ic = $('[data-imgch]', P); if (ic) ic.onclick = () => picDlg(src => { b.src = src; canvas(); touch(); });
  const al = $('[data-alt]', P); if (al) al.onchange = () => { b.alt = al.value; touch(); };
  const bl = $('[data-blabel]', P); if (bl) bl.onchange = () => { b.label = bl.value || 'زر'; canvas(); touch(); };
  const bg = $('[data-bgo]', P); if (bg) bg.onchange = () => { b.go = bg.value || null; if (b.go) ev('link'); canvas(); touch(); }; }
function selBlock() { if (!selB) return null; let r = null; S.pages.forEach(p => p.sections.forEach(s => s.cols.forEach(c => c.forEach(b => { if (b.id === selB) r = b; })))); return r; }
document.addEventListener('selectionchange', () => { if (!W) return; const s = getSelection(); if (s.rangeCount && $('#wcv', W.body) && $('#wcv', W.body).contains(s.anchorNode)) savedRange = s.getRangeAt(0).cloneRange(); });
function restoreSel() { if (savedRange) { const s = getSelection(); s.removeAllRanges(); s.addRange(savedRange); } }
function syncHtml(b) { const e = $(`[data-b="${b.id}"] [data-edit="html"]`, W.body); if (e) { b.html = b.type === 'table' ? e.innerHTML : e.innerHTML; touch(); } }
/* ── الصفحة ── */
function canvas() { if (!W) return; const C = $('#wcv', W.body), p = page(), top = C.scrollTop;
  C.innerHTML = `<div ${wrapAttr()}>${navHTML(curPage, true)}${pageHTML(p, true)}${footHTML(true)}</div>`;
  C.scrollTop = top;
  $$('.sw-nav a', C).forEach(a => a.onclick = e => { e.preventDefault(); curPage = a.dataset.pg; selB = null; tgt = null; full(); });
  $$('.sw-col', C).forEach(c => { c.classList.toggle('tg', !!tgt && c.dataset.s === tgt.s && +c.dataset.c === tgt.c); c.addEventListener('mousedown', e => { if (e.target.closest('.sw-b')) return; tgt = { s: c.dataset.s, c: +c.dataset.c }; selB = null; $$('.sw-col', C).forEach(x => x.classList.toggle('tg', x === c)); $$('.sw-b', C).forEach(x => x.classList.remove('sel')); panel(); }); });
  $$('.sw-b', C).forEach(bd => { const id = bd.dataset.b; bd.addEventListener('mousedown', e => { if (selB !== id) { selB = id; const col = bd.closest('.sw-col'); tgt = { s: col.dataset.s, c: +col.dataset.c }; $$('.sw-b', C).forEach(x => x.classList.toggle('sel', x === bd)); $$('.sw-col', C).forEach(x => x.classList.toggle('tg', x === col)); panel(); } });
    if (id === selB) { bd.classList.add('sel'); } const act = el('div', { class: 'sw-act', contenteditable: 'false' }, '<button data-a="up" title="للأعلى">▲</button><button data-a="down" title="للأسفل">▼</button><button data-a="del" title="حذف">🗑️</button>'); bd.appendChild(act); $$('button', act).forEach(bt => bt.onclick = e => { e.stopPropagation(); moveBlock(id, bt.dataset.a); });
    const ed = $('[data-edit="html"]', bd), b = findB(id); if (ed) { ed.addEventListener('input', () => { b.html = ed.innerHTML; ev('edit'); touch(); }); }
    $$('a[data-go]', bd).forEach(a => a.onclick = e => e.preventDefault());
    const rz = $('.sw-rz', bd); if (rz) rz.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const col = bd.closest('.sw-col'), cw = col.getBoundingClientRect().width, x0 = e.clientX, w0 = b.w || 60; const mv = ev2 => { b.w = Math.max(15, Math.min(100, Math.round(w0 - (ev2.clientX - x0) / cw * 100 * 2))); $('img', bd).style.width = b.w + '%'; }; const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); ev('imgsize'); panel(); touch(); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); }); });
  const h1 = $('[data-edit="title"]', C); h1.addEventListener('input', () => { p.header.title = h1.textContent; ev('title'); touch(); });
  const ft = $('[data-edit="foot"]', C); ft.addEventListener('input', () => { S.footer.text = ft.textContent; touch(); });
  $$('.sw-ft .sw-soc a', C).forEach(a => a.onclick = e => { e.preventDefault(); const k = Object.keys(S.footer.social)[$$('.sw-ft .sw-soc a', C).indexOf(a)]; LAB.prompt2('رابط حسابك في ' + SOC[k][2], S.footer.social[k] === '#' ? '' : S.footer.social[k], v => { S.footer.social[k] = v || '#'; ev('socialurl'); touch(); }); }); }
function findB(id) { let r = null; S.pages.forEach(p => p.sections.forEach(s => s.cols.forEach(c => c.forEach(b => { if (b.id === id) r = b; })))); return r; }
function moveBlock(id, a) { S.pages.forEach(p => p.sections.forEach(s => s.cols.forEach(c => { const i = c.findIndex(b => b.id === id); if (i < 0) return; if (a === 'del') { c.splice(i, 1); selB = null; ev('delblock'); } else if (a === 'up' && i > 0) [c[i - 1], c[i]] = [c[i], c[i - 1]]; else if (a === 'down' && i < c.length - 1) [c[i + 1], c[i]] = [c[i], c[i + 1]]; }))); canvas(); panel(); touch(); }
function targetCol() { const p = page(); if (tgt) { const s = p.sections.find(x => x.id === tgt.s); if (s && s.cols[tgt.c]) return s.cols[tgt.c]; } let s = p.sections[p.sections.length - 1]; if (!s) { s = { id: nid('s'), cols: [[]], ratio: '1' }; p.sections.push(s); } tgt = { s: s.id, c: 0 }; return s.cols[0]; }
function insertBlock(k) { const c = targetCol(), b = { id: nid('b'), type: k, st: {} };
  if (k === 'text') b.html = 'اكتب نصك هنا'; else if (k === 'list') b.html = '<li>العنصر الأول</li><li>العنصر الثاني</li><li>العنصر الثالث</li>'; else if (k === 'table') b.html = [0, 1, 2].map(r => '<tr>' + [0, 1, 2].map(q => `<td>${r === 0 ? 'عمود ' + AR(q + 1) : '&nbsp;'}</td>`).join('') + '</tr>').join('');
  else if (k === 'button') { b.label = 'اذهب إلى الصفحة'; b.go = null; }
  else if (k === 'image') return picDlg(src => { b.src = src; b.w = 60; b.alt = ''; c.push(b); selB = b.id; ev('addblock'); ev('image'); canvas(); panel(); touch(); });
  c.push(b); selB = b.id; ev('addblock'); ev(k); canvas(); panel(); touch(); const e = $(`[data-b="${b.id}"] [data-edit="html"]`, W.body); if (e && k === 'text') { e.focus(); document.execCommand('selectAll'); } }
function addSection(r) { const p = page(), n = +r; p.sections.push({ id: nid('s'), ratio: r, cols: Array.from({ length: n }, () => []) }); tgt = { s: p.sections[p.sections.length - 1].id, c: 0 }; ev('layout'); canvas(); panel(); touch(); }
function picDlg(cb) { LAB.modal(`<h2>🖼️ اختر صورة</h2><div class="picgrid">${PICS().map((p, i) => `<figure data-pi="${i}"><img src="${p[1]}" alt="${p[0]}"><figcaption>${p[0]}</figcaption></figure>`).join('')}</div><div style="text-align:left;margin-top:12px"><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`); $$('[data-pi]', $('#mbox')).forEach(f => f.onclick = () => { const src = PICS()[+f.dataset.pi][1]; LAB.modal(); cb(src); }); }
function linkDlg(b) { const rg = savedRange; const s = getSelection(); if (!rg || rg.collapsed) return LAB.toast('حدّد كلمة أو أكثر في النص أولًا ثم اضغط «ارتباط تشعبي»');
  LAB.modal(`<h2>🔗 ارتباط تشعبي</h2><p style="margin:0 0 8px;font-size:13px">اربط النص المحدد بصفحة من موقعك أو بعنوان خارجي:</p><select id="lkp" style="width:100%;height:34px;margin-bottom:8px"><option value="">— صفحة من الموقع —</option>${S.pages.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select><input id="lku" class="p2" placeholder="https://..." style="direction:ltr"><div style="display:flex;gap:8px;margin-top:12px"><button class="pbtn" id="lkok">تطبيق</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
  $('#lkok').onclick = () => { const pid = $('#lkp').value, u = $('#lku').value.trim(); if (!pid && !u) return LAB.toast('اختر صفحة أو اكتب عنوانًا'); LAB.modal(); const ed = $(`[data-b="${b.id}"] [data-edit="html"]`, W.body); ed.focus(); const se = getSelection(); se.removeAllRanges(); se.addRange(rg); document.execCommand('createLink', false, pid ? '#page:' + pid : u); $$('a', ed).forEach(a => { a.classList.add('lk'); }); syncHtml(b); ev('link'); }; }
/* ── المعاينة والنشر ── */
let pvDevice = 'desktop';
function preview() { if (!W) return; const cp = curPage; const old = $('.wd-pv', W.body); old && old.remove(); const o = el('div', { class: 'wd-pv' });
  o.innerHTML = `<div class="bar"><b>👁️ معاينة الموقع</b><span style="flex:1"></span><button data-d="desktop">🖥️ حاسوب</button><button data-d="tablet">📱 لوحي</button><button data-d="phone">📲 جوال</button><button id="pvtab">↗ فتح في تبويب</button><button id="pvx">✕ العودة للتحرير</button></div><div class="stage"><iframe sandbox="allow-scripts" title="معاينة"></iframe></div>`; W.body.appendChild(o);
  const f = $('iframe', o), dev = d => { pvDevice = d; f.style.width = { desktop: '100%', tablet: '768px', phone: '390px' }[d]; $$('[data-d]', o).forEach(b => b.classList.toggle('on', b.dataset.d === d)); }; dev(pvDevice); fontCss().then(fc => { f.srcdoc = standalone(fc, cp); });
  $$('[data-d]', o).forEach(b => b.onclick = () => dev(b.dataset.d)); $('#pvx', o).onclick = () => { removeEventListener('message', msg); o.remove(); };
  $('#pvtab', o).onclick = async () => { const fc = await fontCss(); window.open(URL.createObjectURL(new Blob([standalone(fc, cp)], { type: 'text/html' })), '_blank'); ev('previewtab'); };
  const msg = e => { if (e.source === f.contentWindow && e.data && e.data.sw === 'nav') { if (e.data.id !== cp || f._navd) { ev('previewnav'); } f._navd = 1; } }; addEventListener('message', msg); ev('preview'); }
function validAddr(a) { return /^[a-z0-9][a-z0-9-]{2,29}$/.test(a); }
function publishDlg() { if (!S.pages.length) return; const url = a => 'https://sites.google.com/view/' + a;
  const show = () => { LAB.modal(`<h2>🚀 نشر الموقع</h2>${S.published ? `<p style="font-size:14px;margin:0">✅ تم نشر موقعك «${esc(S.name)}» (نشر تجريبي داخل المعمل). شارك الرابط مع أصدقائك وعائلتك:</p><div class="wd-sh" id="shl">${url(S.pubName)}</div><div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button class="pbtn" id="shcopy">📋 نسخ الرابط</button><button class="sbtn" id="shdl">⬇ تنزيل الموقع (HTML)</button><button class="sbtn" onclick="LAB.modal()">إغلاق</button></div><p style="font-size:12px;color:#789;margin-top:10px">لنشر موقعك فعلًا على الإنترنت استخدم «مواقع جوجل» بحسابك، أو أرسل ملف HTML المنزَّل لمعلمك.</p>`
    : `<p style="font-size:14px;margin:0 0 8px">اختر <b>عنوان الموقع</b> (أحرف إنجليزية صغيرة وأرقام وشرطة، ٣ أحرف على الأقل):</p><div style="direction:ltr;display:flex;align-items:center;gap:4px;font-size:13px">sites.google.com/view/<input id="paddr" class="p2" style="width:170px;height:34px;direction:ltr" value="${esc(S.pubName)}" placeholder="my-site"></div><div id="perr" style="color:#c62828;font-size:12.5px;min-height:18px;margin-top:4px"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="pbtn" id="pgo">نشر</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`}`);
    if (S.published) { $('#shcopy').onclick = () => { const t = url(S.pubName); try { navigator.clipboard && navigator.clipboard.writeText(t).catch(() => {}); } catch (e) {} S.shared = true; ev('share'); LAB.toast('✔ تم نسخ رابط الموقع'); touch(); }; $('#shdl').onclick = download; }
    else $('#pgo').onclick = () => { const a = $('#paddr').value.trim().toLowerCase(); if (!validAddr(a)) { $('#perr').textContent = 'العنوان غير صالح: استخدم أحرفًا إنجليزية صغيرة وأرقامًا وشرطة (٣ أحرف على الأقل).'; return; } S.published = true; S.pubName = a; ev('publish'); save(false); touch(); show(); }; };
  show(); }
function save(msg) { const nm = S.name; LAB.fs.save({ name: nm, ext: 'html', app: 'webdesign', site: JSON.parse(JSON.stringify(S)) }); S.savedName = nm; ev('save'); if (msg) { LAB.toast('✔ تم حفظ «' + nm + '» في المستندات'); LAB.beep(880, .1); } touch(); }
function download() { const a = el('a', { href: URL.createObjectURL(new Blob(['\ufeff' + standalone('', (S.pages.find(p => p.home) || S.pages[0]).id)], { type: 'text/html' })), download: S.name + '.html' }); document.body.appendChild(a); a.click(); a.remove(); ev('download'); }
function loadFile(f) { const x = f.site ? f : LAB.fs.get(f.name, 'html'); if (!x || !x.site) return; S = JSON.parse(JSON.stringify(x.site)); S.ev = S.ev || {}; curPage = S.pages[0].id; selB = tgt = null; const m = JSON.stringify(S).match(/"id":"[psb](\d+)"/g) || []; uid = Math.max(1, ...m.map(q => +q.replace(/\D/g, '') + 1)); touch(); }

/* ═════════ واجهة التصحيح ═════════ */
const cur = () => { if (S) return S; const d = LAB.st('draft', null); return d && d.pages ? d : null; };
const blocks = s => { const r = []; s.pages.forEach(p => p.sections.forEach(c => c.cols.forEach(col => col.forEach(b => r.push([p, b]))))); return r; };
LAB.webdesign = {
  site: cur, pages: () => (cur() ? cur().pages : []),
  named() { const s = cur(); return !!s && s.name !== 'موقع بلا عنوان' && s.name.trim().length > 1; },
  themeChosen() { const s = cur(); return !!s && s.themeChosen; },
  headerChosen() { const s = cur(); return !!s && s.pages.some(p => p.header.chosen); },
  textWords(p) { return LAB.wordsOf(blocks({ pages: [p] }).filter(([_, b]) => b.type === 'text' || b.type === 'list').map(([_, b]) => strip(b.html)).join(' ')); },
  images() { const s = cur(); return s ? blocks(s).filter(([_, b]) => b.type === 'image').length : 0; },
  links() { const s = cur(); return s ? blocks(s).filter(([_, b]) => (b.type === 'button' && (b.go || b.url)) || ((b.type === 'text' || b.type === 'list') && /href="(#page:|https?:)/.test(b.html || ''))).length : 0; },
  socials() { const s = cur(); return s ? Object.keys(s.footer.social).length : 0; },
  previewed() { const s = cur(); return !!s && !!s.ev.preview; }, previewNav() { const s = cur(); return !!s && !!s.ev.previewnav; },
  published() { const s = cur(); return !!s && s.published && validAddr(s.pubName); }, shared() { const s = cur(); return !!s && !!s.shared; },
  saved() { const s = cur(); return !!s && !!s.savedName && !!LAB.fs.get(s.savedName, 'html'); },
  html: () => (S ? standalone('', S.pages[0].id) : ''), curPage: () => curPage,
};
LAB.registerApp('webdesign', { n: 'مواقع جوجل', ar: 'تصميم المواقع (مواقع جوجل)', ic: 'S', c: '#1a73e8', w: 880, h: 680, css: CSS + SITE_CSS.replace(/\.sw-site/g, '.sw-site'), open: openApp });
})();
