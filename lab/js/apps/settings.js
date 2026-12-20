/* تطبيقات النظام: الإعدادات + مستكشف الملفات الموسّع (سطح المكتب/السلة/ضغط/اختصار/مشاركة) + الرسام + عناصر سطح المكتب
   واجهات: LAB.settings  LAB.files  LAB.paint */
(function () {
const { $, $$, el, AR } = LAB;
const toast = LAB.toast;
const norm = s => (s || '').replace(/[\u064B-\u0652ـ]/g, '').replace(/\s+/g, ' ').trim();
LAB.norm = LAB.norm || norm;

/* ════════ نموذج الملفات ════════ */
const EXI = { docx: ['🗎', '#2b579a'], pptx: ['🗎', '#c43e1c'], xlsx: ['🗎', '#217346'], png: ['🖼️', '#0078d4'], jpg: ['🖼️', '#0078d4'], svg: ['🖼️', '#0078d4'], txt: ['📄', '#666'], html: ['🌐', '#e44d26'], zip: ['🗜️', '#8a6d3b'], lnk: ['📁', '#f2b84b'], folder: ['📁', '#f2b84b'], sb3: ['🐱', '#ff8c1a'], mp3: ['🎵', '#8a3ab8'], mp4: ['🎬', '#c0392b'], pdf: ['📕', '#d32f2f'] };
const LOCN = { desk: 'سطح المكتب', docs: 'المستندات' };
const F = LAB.files = {
  all() { return LAB.fs.list(); },
  put(L) { LAB.fs.put(L); },
  loc(f) { return f.loc || 'docs'; },
  key(f) { return [F.loc(f), f.folder || '', f.name, f.ext || ''].join('|'); },
  live() { return F.all().filter(f => !f.bin); },
  inFolder(loc, folder) { return F.live().filter(f => F.loc(f) === loc && (f.folder || '') === (folder || '')); },
  folders() { return F.live().filter(f => f.ext === 'folder'); },
  path(f) { return (f.folder ? f.folder + '/' : '') + f.name; },
  uniq(loc, folder, name, ext, L) { L = L || F.all(); let n = name, i = 2; const ex = x => L.some(f => !f.bin && F.loc(f) === loc && (f.folder || '') === (folder || '') && f.name === x && (f.ext || '') === (ext || '')); while (ex(n)) n = name + ' (' + AR(i++) + ')'; return n; },
  add(it) { const L = F.all(); it.name = F.uniq(F.loc(it), it.folder, it.name, it.ext, L); it.t = Date.now(); L.push(it); F.put(L); LAB.event('save'); return it; },
  ensureFolder(loc, name) { if (!F.live().some(f => f.ext === 'folder' && F.loc(f) === loc && !f.folder && f.name === name)) { const L = F.all(); L.push({ name, ext: 'folder', loc, folder: '', t: Date.now() }); F.put(L); } },
  dests() { const r = [{ loc: 'desk', folder: '', label: '🖥️ سطح المكتب' }, { loc: 'docs', folder: '', label: '📄 المستندات' }]; F.folders().forEach(f => r.push({ loc: F.loc(f), folder: F.path(f), label: '📁 ' + (F.loc(f) === 'desk' ? 'سطح المكتب' : 'المستندات') + ' ‹ ' + F.path(f).split('/').join(' ‹ ') })); return r; },
  destSelect(id, defFolder) { const D = F.dests(); return `<select id="${id}" class="p2" style="margin:6px 0">${D.map((d, i) => `<option value="${i}" ${(defFolder ? d.folder === defFolder : (d.loc === 'docs' && !d.folder)) ? 'selected' : ''}>${d.label}</option>`).join('')}</select>`; },
  destOf(id) { const s = $('#' + id); return s ? F.dests()[+s.value] : { loc: 'docs', folder: '' }; },
  find(loc, folder, name, ext) { return F.live().find(f => F.loc(f) === loc && (f.folder || '') === (folder || '') && f.name === name && (f.ext || '') === (ext || '')); },
  children(f) { const p = F.path(f); return F.all().filter(x => F.loc(x) === F.loc(f) && ((x.folder || '') === p || (x.folder || '').startsWith(p + '/'))); },
  del(f) { const L = F.all(); const mark = x => { x.bin = 1; x.binT = Date.now(); }; L.forEach(x => { if (x === f || (f.ext === 'folder' && F.loc(x) === F.loc(f) && ((x.folder || '') === F.path(f) || (x.folder || '').startsWith(F.path(f) + '/')))) mark(x); }); const i = L.findIndex(x => F.key(x) === F.key(f)); if (i >= 0) mark(L[i]); F.put(L); LAB.event('delete'); if (f.ext === 'lnk') LAB.st('lnkDel', 1, 1); LAB.st('binUsed', 1, 1); },
  binItems() { const L = F.all().filter(x => x.bin); return L.filter(x => !x.folder || !L.some(y => y.ext === 'folder' && F.loc(y) === F.loc(x) && F.path(y) === x.folder)); },
  restore(f) { const L = F.all(); L.forEach(x => { if (x.bin && (x === f || (f.ext === 'folder' && F.loc(x) === F.loc(f) && ((x.folder || '') === F.path(f) || (x.folder || '').startsWith(F.path(f) + '/'))))) delete x.bin; }); F.put(L); LAB.event('restore'); },
  emptyBin() { const L = F.all().filter(x => !x.bin); const had = F.all().length - L.length; F.put(L); if (had) { LAB.st('binEmptied', 1, 1); LAB.event('emptybin'); } return had; },
  rename(f, nm) { const L = F.all(), it = L.find(x => F.key(x) === F.key(f)); if (!it || !nm) return; if (it.ext === 'folder') { const oldP = F.path(it), newP = (it.folder ? it.folder + '/' : '') + nm; L.forEach(x => { if (F.loc(x) === F.loc(it)) { if ((x.folder || '') === oldP) x.folder = newP; else if ((x.folder || '').startsWith(oldP + '/')) x.folder = newP + (x.folder || '').slice(oldP.length); } }); } it.name = nm; F.put(L); LAB.event('rename'); },
  move(f, d) { const L = F.all(), it = L.find(x => F.key(x) === F.key(f)); if (!it) return; if (it.ext === 'folder') { if (d.loc === F.loc(it) && (d.folder === F.path(it) || d.folder.startsWith(F.path(it) + '/'))) return toast('لا يمكن نقل المجلد إلى داخل نفسه'); const oldP = F.path(it), nl = d.loc, newP = (d.folder ? d.folder + '/' : '') + it.name; L.forEach(x => { if (F.loc(x) === F.loc(it) && x !== it) { if ((x.folder || '') === oldP) { x.folder = newP; x.loc = nl; } else if ((x.folder || '').startsWith(oldP + '/')) { x.folder = newP + x.folder.slice(oldP.length); x.loc = nl; } } }); } it.loc = d.loc; it.folder = d.folder; F.put(L); LAB.event('move'); },
  newFolder(loc, folder, cb) { LAB.prompt2('اسم المجلد الجديد', 'مجلد جديد', nm => { if (!nm) return; if (F.find(loc, folder, nm, 'folder')) return toast('يوجد مجلد بهذا الاسم'); const L = F.all(); L.push({ name: nm, ext: 'folder', loc, folder: folder || '', t: Date.now() }); F.put(L); LAB.event('newfolder'); toast('✔ أُنشئ المجلد «' + nm + '»'); cb && cb(nm); }); },
  shortcut(f) { const t = { loc: F.loc(f), folder: f.folder || '', name: f.name, ext: f.ext || '' }; const L = F.all(); const nm = F.uniq('desk', '', f.name + ' - اختصار', 'lnk', L); L.push({ name: nm, ext: 'lnk', loc: 'desk', folder: '', target: t, t: Date.now() }); F.put(L); LAB.st('lnks', (LAB.st('lnks', []) || []).concat([t.name + '|' + t.ext]), 1); LAB.event('shortcut'); toast('✔ أُنشئ اختصار على سطح المكتب'); },
  zip(f) { const L = F.all(); const n = f.ext === 'folder' ? F.children(f).filter(x => !x.bin).length : 1; const nm = F.uniq(F.loc(f), f.folder, f.name, 'zip', L); L.push({ name: nm, ext: 'zip', app: 'files', loc: F.loc(f), folder: f.folder || '', of: f.name, ofExt: f.ext || '', count: n, t: Date.now() }); F.put(L); LAB.event('zip'); toast('🗜️ تم الضغط: «' + nm + '.zip»'); },
  share(f) { LAB.modal(`<h2>☁️ مشاركة «${f.name}»</h2><div class="fld" style="max-width:none"><label>مع من تريد المشاركة؟ (اكتب اسم زميلك أو بريده)</label><input id="shTo" class="p2" placeholder="مثال: ahmad@school.edu.sa"></div><div class="fld" style="max-width:none"><label>الصلاحية</label><select id="shPm" class="p2"><option value="view">يمكنه العرض فقط</option><option value="edit">يمكنه التعديل</option></select></div><div style="display:flex;gap:8px;margin-top:12px"><button class="pbtn" id="shOk">مشاركة</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`); $('#shOk').onclick = () => { const to = $('#shTo').value.trim(); if (!to) return toast('اكتب اسم من تشاركه'); const L = F.all(), it = L.find(x => F.key(x) === F.key(f)); (it.shared = it.shared || []).push({ to, perm: $('#shPm').value }); F.put(L); LAB.modal(); LAB.event('share'); toast('✔ تمت مشاركة «' + f.name + '» مع ' + to); }; },
  iconOf(f) { if (f.ext === 'lnk') return ['📁', '#f2b84b']; return EXI[f.ext] || ['📄', '#666']; },
  label(f) { return f.name + (f.ext && f.ext !== 'folder' && f.ext !== 'lnk' ? '.' + f.ext : ''); },
  open(f, W) {
    if (f.ext === 'folder') { LAB.launch('files', { go: { loc: F.loc(f), path: F.path(f) } }); return; }
    if (f.ext === 'lnk') { const t = f.target, o = F.find(t.loc, t.folder, t.name, t.ext); if (!o) return toast('تعذّر فتح الاختصار: الوجهة محذوفة'); return F.open(o); }
    if (f.ext === 'zip') { LAB.modal(`<h2>🗜️ ${f.name}.zip</h2><p>ملف مضغوط يحتوي على <b>${AR(f.count || 1)}</b> عنصر من «${f.of}». حجمه أصغر من المجلد الأصلي.</p><div style="text-align:left"><button class="sbtn" onclick="LAB.modal()">إغلاق</button></div>`); return; }
    if (f.app && LAB.APPS[f.app] && f.app !== 'files') return LAB.launch(f.app, f);
    if (['png', 'jpg', 'svg'].includes(f.ext)) { LAB.modal(`<h2>${F.label(f)}</h2><img src="${f.src || ''}" style="width:100%;border-radius:8px;background:#eee" alt="${f.name}">${f.credit ? `<p style="font-size:12px;color:#556">المصدر: ${f.credit}</p>` : ''}<div style="text-align:left;margin-top:8px"><button class="sbtn" onclick="LAB.modal()">إغلاق</button></div>`); LAB.event('viewimg'); return; }
    if (f.ext === 'txt') { const d = document.createElement('div'); d.textContent = f.text || ''; LAB.modal(`<h2>${F.label(f)}</h2><div style="white-space:pre-wrap;line-height:1.8;background:#f7f8fa;padding:10px;border-radius:8px">${d.innerHTML}</div><div style="text-align:left;margin-top:8px"><button class="sbtn" onclick="LAB.modal()">إغلاق</button></div>`); return; }
    toast('لا يوجد برنامج لفتح هذا الملف');
  },
};

/* ════════ سطح المكتب: عناصر + قائمة سياق ════════ */
let deskSel = null;
function deskRefresh() {
  const I = $('#icons'); if (!I || !LAB.P) return; $$('.ditem', I).forEach(x => x.remove());
  F.inFolder('desk', '').forEach(f => {
    const [ic, c] = F.iconOf(f);
    const b = el('button', { class: 'dicon ditem' + (deskSel === F.key(f) ? ' sel' : ''), title: F.label(f) }, `<div class="ic" style="background:#fff3;position:relative;color:${c}">${ic}${f.ext === 'lnk' ? '<i style="position:absolute;left:2px;bottom:0;font-size:16px;background:#fff;color:#0078d4;border-radius:4px;line-height:14px;padding:1px 2px;font-style:normal">↗</i>' : ''}</div><span>${f.name}</span>`);
    const open = () => F.open(f);
    b.onclick = e => { e.stopPropagation(); if (deskSel === F.key(f)) { open(); return; } deskSel = F.key(f); $$('.dicon').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); };
    b.ondblclick = open;
    b.oncontextmenu = e => { e.preventDefault(); e.stopPropagation(); deskSel = F.key(f); ctx(e, [['📂 فتح', open], ['✏️ إعادة تسمية', () => LAB.prompt2('الاسم الجديد', f.name, nm => nm && F.rename(f, nm))], ['🗑️ حذف', () => F.del(f)]].concat(f.ext !== 'lnk' ? [['🔗 إنشاء اختصار', () => F.shortcut(f)]] : [])); };
    I.appendChild(b);
  });
  if (LAB.P.bin) { const full = F.all().some(x => x.bin); const b = el('button', { class: 'dicon ditem', title: 'سلة المحذوفات' }, `<div class="ic" style="background:#fff3">${full ? '🗑️' : '🗑'}</div><span>سلة المحذوفات</span>`); const open = () => LAB.launch('files', { go: { loc: 'bin' } }); b.onclick = () => { if (b.classList.contains('sel')) open(); else { $$('.dicon').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); } }; b.ondblclick = open; I.appendChild(b); }
}
function ctx(e, items) {
  const d = $('#desk'), r = d.getBoundingClientRect(), s = LAB.scaleNow(); $('#dctx') && $('#dctx').remove();
  const m = el('div', { id: 'dctx', class: 'dctx' }); m.style.left = Math.min(1312 - 190, (e.clientX - r.left) / s) + 'px'; m.style.top = Math.min(700 - items.length * 34, (e.clientY - r.top) / s) + 'px';
  items.forEach(([t, fn]) => { const b = el('button', {}, t); b.onclick = ev => { ev.stopPropagation(); m.remove(); fn(); }; m.appendChild(b); }); d.appendChild(m);
}
function bootDesk() {
  const d = $('#desk');
  d.addEventListener('contextmenu', e => { if (e.target.closest('.win,#taskbar,#panel,#startMenu,.dicon,.modal')) return; if (!LAB.P) return; e.preventDefault(); ctx(e, [['📁 مجلد جديد', () => F.newFolder('desk', '')], ['🎨 تخصيص (الإعدادات)', () => LAB.launch('settings')], ['🔄 تحديث', () => { deskRefresh(); toast('تم تحديث سطح المكتب'); }]]); });
  d.addEventListener('mousedown', e => { if (!e.target.closest('#dctx')) { const m = $('#dctx'); m && m.remove(); } if (!e.target.closest('.dicon,.win,#taskbar,#panel,#startMenu')) { deskSel = null; $$('.ditem').forEach(x => x.classList.remove('sel')); } });
  let lp; d.addEventListener('touchstart', e => { if (e.target.closest('.win,#taskbar,#panel,#startMenu,.dicon,.modal')) return; const t = e.touches[0]; lp = setTimeout(() => ctx({ clientX: t.clientX, clientY: t.clientY }, [['📁 مجلد جديد', () => F.newFolder('desk', '')], ['🎨 تخصيص (الإعدادات)', () => LAB.launch('settings')]]), 600); }, { passive: true }); d.addEventListener('touchend', () => clearTimeout(lp)); d.addEventListener('touchmove', () => clearTimeout(lp), { passive: true });
}

/* ════════ تطبيق: مستكشف الملفات الموسّع ════════ */
LAB.registerApp('files', { n: 'الملفات', ar: 'مستكشف الملفات', ic: '📁', c: '#f2b84b', w: 800, h: 500, css: `
.fx-bar{display:flex;gap:2px;flex-wrap:wrap;align-items:center;padding:5px 8px;border-bottom:1px solid #e5e7ea;background:#fafbfc}
.fx-bar button{border:1px solid transparent;background:none;border-radius:4px;font-size:12px;padding:4px 7px;white-space:nowrap}
.fx-bar button:hover{background:#e6f0fa;border-color:#c9dcf0}
.fx-path{font-size:12px;color:#556;padding:6px 12px;border-bottom:1px solid #e5e7ea;direction:rtl}
.fx-body{display:flex;flex:1;min-height:0}
.fx-side{width:168px;background:#f7f8fa;border-left:1px solid #e5e7ea;padding:10px;font-size:13px}
.fx-side div{padding:7px 8px;border-radius:6px;cursor:pointer;margin-bottom:2px}.fx-side div:hover{background:#e8eef5}.fx-side .on{background:#dbe9f7;font-weight:700}
.fx-main{flex:1;padding:12px;overflow:auto;align-content:start}
.fx-it{display:inline-flex;flex-direction:column;align-items:center;width:112px;margin:5px;padding:8px 4px;border-radius:8px;font-size:calc(12px*var(--ts,1));text-align:center;cursor:pointer;word-break:break-word;vertical-align:top;position:relative}
.fx-it:hover{background:#e6f0fa}.fx-it.sel{background:#cce4f7;outline:1px solid #99c9ef}
.fx-it .fi{font-size:40px;line-height:1.1;position:relative}.fx-it .fi i{position:absolute;left:-2px;bottom:0;font-size:15px;background:#fff;color:#0078d4;border-radius:4px;padding:0 2px;font-style:normal}
.fx-it small{color:#0a7a4a;font-size:10px}
.fx-empty{color:#889;font-size:14px;padding:40px;text-align:center}
.fx-thumb{width:64px;height:48px;object-fit:cover;border-radius:4px;border:1px solid #cfd8dc}
`, open(W, arg) {
  let loc = 'docs', path = '', sel = null;
  const go = g => { if (!g) return; loc = g.loc; path = g.path || ''; sel = null; };
  go(arg && arg.go);
  W.body.innerHTML = `<div class="fx-bar"></div><div class="fx-path"></div><div class="fx-body"><div class="fx-side"></div><div class="fx-main"></div></div>`;
  const bar = $('.fx-bar', W.body);
  const bindBar = () => {
    bar.innerHTML = loc === 'bin'
      ? `<button data-x="restore">♻️ استعادة</button><button data-x="empty">🧹 إفراغ سلة المحذوفات</button>`
      : `<button data-x="up">⬆ أعلى</button><button data-x="open">📂 فتح</button><button data-x="newf">📁+ مجلد جديد</button><button data-x="ren">✏️ إعادة تسمية</button><button data-x="del">🗑️ حذف</button><button data-x="move">➡️ نقل إلى…</button><button data-x="zip">🗜️ ضغط</button><button data-x="lnk">🔗 اختصار على سطح المكتب</button><button data-x="share">☁️ مشاركة</button>`;
    $$('[data-x]', bar).forEach(b => b.onclick = () => act(b.dataset.x));
  };
  const items = () => loc === 'bin' ? F.binItems() : F.inFolder(loc, path);
  W.refresh = () => {
    bindBar();
    const S = $('.fx-side', W.body), nb = F.all().filter(x => x.bin).length;
    S.innerHTML = [['desk', '🖥️ سطح المكتب'], ['docs', '📄 المستندات'], ['dl', '⬇️ التنزيلات'], ['bin', '🗑️ سلة المحذوفات' + (nb ? ' (' + AR(nb) + ')' : '')]].map(([k, t]) => `<div data-l="${k}" class="${(k === loc && !(k === 'docs' && path === 'التنزيلات')) || (k === 'dl' && loc === 'docs' && path === 'التنزيلات') ? 'on' : ''}">${t}</div>`).join('');
    $$('[data-l]', S).forEach(d => d.onclick = () => { const k = d.dataset.l; if (k === 'dl') { F.ensureFolder('docs', 'التنزيلات'); loc = 'docs'; path = 'التنزيلات'; } else { loc = k; path = ''; } sel = null; W.refresh(); });
    $('.fx-path', W.body).textContent = 'هذا الكمبيوتر ‹ ' + (loc === 'bin' ? 'سلة المحذوفات' : LOCN[loc] + (path ? ' ‹ ' + path.split('/').join(' ‹ ') : ''));
    const M = $('.fx-main', W.body), L = items(); M.innerHTML = L.length ? '' : `<div class="fx-empty">${loc === 'bin' ? 'السلة فارغة.' : 'المجلد فارغ.'}</div>`;
    L.slice().sort((a, b) => (b.ext === 'folder') - (a.ext === 'folder')).forEach(f => {
      const [ic, c] = F.iconOf(f), img = ['png', 'jpg', 'svg'].includes(f.ext) && f.src ? `<img class="fx-thumb" src="${f.src}" alt="">` : `<span class="fi" style="color:${c}">${ic}${f.ext === 'lnk' ? '<i>↗</i>' : ''}</span>`;
      const d = el('div', { class: 'fx-it' + (sel && F.key(sel) === F.key(f) ? ' sel' : ''), title: F.label(f) }, `${img}<span>${F.label(f)}</span>${f.shared ? '<small>☁️ مُشارَك</small>' : ''}`);
      d.onclick = () => { if (sel && F.key(sel) === F.key(f)) return act('open'); sel = f; $$('.fx-it', M).forEach(x => x.classList.remove('sel')); d.classList.add('sel'); };
      d.ondblclick = () => act('open'); M.appendChild(d);
    });
  };
  function act(x) {
    if (x === 'up') { path = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : ''; sel = null; return W.refresh(); }
    if (x === 'newf') { if (loc === 'bin') return; return F.newFolder(loc, path, () => W.refresh()); }
    if (x === 'empty') { const n = F.binItems().length; if (!n) return toast('السلة فارغة'); LAB.modal(`<h2>إفراغ سلة المحذوفات؟</h2><p>سيُحذف نهائيًّا <b>${AR(n)}</b> عنصر ولا يمكن استرجاعه.</p><div style="display:flex;gap:8px"><button class="pbtn" id="eb1">نعم، أفرغ السلة</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`); $('#eb1').onclick = () => { LAB.modal(); F.emptyBin(); sel = null; toast('🧹 أُفرغت سلة المحذوفات'); W.refresh(); }; return; }
    if (!sel) return toast('حدّد ملفًا أو مجلدًا أولًا');
    const f = sel;
    if (x === 'open') { if (loc === 'bin') return toast('استعد العنصر أولًا لفتحه'); if (f.ext === 'folder') { path = F.path(f); sel = null; return W.refresh(); } return F.open(f); }
    if (x === 'restore') { F.restore(f); sel = null; return W.refresh(); }
    if (x === 'ren') return LAB.prompt2('الاسم الجديد', f.name, nm => { if (nm && nm !== f.name) { if (F.find(F.loc(f), f.folder, nm, f.ext)) return toast('يوجد عنصر بهذا الاسم'); F.rename(f, nm); sel = null; W.refresh(); } });
    if (x === 'del') { F.del(f); sel = null; toast('🗑️ نُقل إلى سلة المحذوفات'); return W.refresh(); }
    if (x === 'zip') { F.zip(f); return W.refresh(); }
    if (x === 'lnk') { F.shortcut(f); return W.refresh(); }
    if (x === 'share') { if (f.ext === 'folder' || f.ext === 'lnk') return toast('شارك ملفًا من الملفات'); return F.share(f); }
    if (x === 'move') { const D = F.dests().filter(d => !(f.ext === 'folder' && d.loc === F.loc(f) && (d.folder === F.path(f) || d.folder.startsWith(F.path(f) + '/')))); LAB.modal(`<h2>نقل «${f.name}» إلى</h2><div style="max-height:300px;overflow:auto">${D.map((d, i) => `<button class="sbtn" style="display:block;width:100%;margin:5px 0;text-align:right" data-to="${i}">${d.label}</button>`).join('')}</div>`); $$('[data-to]', $('#mbox')).forEach(bt => bt.onclick = () => { F.move(f, D[+bt.dataset.to]); LAB.modal(); sel = null; W.refresh(); }); }
  }
  W.onArg = a => { if (a && a.go) go(a.go); W.refresh(); };
  W.go = o => { go(o); W.refresh(); };
  W.refresh();
} });

/* ════════ تطبيق: الرسام ════════ */
const PCOL = ['#000000', '#7f7f7f', '#c00000', '#ff0000', '#ff8c1a', '#ffd400', '#7cc36a', '#00a651', '#00b0f0', '#0070c0', '#7030a0', '#ffffff'];
LAB.paint = { win: () => LAB.wins.paint || null, ink: 0, saved: () => F.live().filter(f => f.app === 'paint' && f.ext === 'png') };
LAB.registerApp('paint', { n: 'الرسام', ar: 'الرسام (Paint)', ic: '🎨', c: '#e8590c', w: 720, h: 640, css: `
.pt-bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:6px 8px;background:#f3f3f3;border-bottom:1px solid #d6d4d2}
.pt-bar .tb{height:32px;min-width:34px;border:1px solid #c8c6c4;border-radius:4px;background:#fff;font-size:14px;padding:0 8px}
.pt-bar .tb.on{background:#cde6f7;border-color:#0078d4}.pt-bar .tb:hover{background:#e6f0fa}
.pt-pal{display:flex;gap:3px}.pt-pal button{width:22px;height:22px;border:1px solid #0003;border-radius:50%}.pt-pal button.on{outline:2px solid #0078d4;outline-offset:1px}
.pt-wrap{flex:1;overflow:auto;background:#cfd4d8;padding:12px;display:flex;justify-content:center;align-items:flex-start}
.pt-wrap canvas{background:#fff;box-shadow:0 2px 8px #0004;touch-action:none;cursor:crosshair;max-width:100%}
.pt-ic{display:flex;flex-wrap:wrap;gap:4px;padding:5px 8px;background:#fafafa;border-bottom:1px solid #d6d4d2}.pt-ic button{width:34px;height:34px;border:1px solid #c8c6c4;border-radius:6px;background:#fff;font-size:20px}.pt-ic button.on{background:#cde6f7;border-color:#0078d4}.pt-ic .sep{flex-basis:100%;font-size:12px;color:#556;margin-top:2px}
.pt-st{height:24px;background:#2b579a;color:#fff;font-size:12px;display:flex;gap:16px;align-items:center;padding:0 12px}
`, open(W, file) {
  W.body.innerHTML = `<div class="pt-bar"><button class="tb" data-m="new">📄 جديد</button><button class="tb" data-m="save">💾 حفظ</button><button class="tb" data-m="wall">🖼️ تعيين كخلفية</button><span style="width:1px;height:24px;background:#ccc"></span><button class="tb on" data-t="pen" title="قلم">✏️ قلم</button><button class="tb" data-t="eraser" title="ممحاة">🧽 ممحاة</button><button class="tb" data-t="line" title="خط">╱ خط</button><button class="tb" data-t="rect" title="مستطيل">▭ مستطيل</button><button class="tb" data-t="oval" title="دائرة">◯ دائرة</button><button class="tb" data-t="rrect" title="مستطيل مستدير">▢ مستدير</button><button class="tb" data-t="tri" title="مثلث">△ مثلث</button><label class="tb" style="display:inline-flex;align-items:center;gap:4px" title="تعبئة الأشكال بالألوان"><input type="checkbox" id="ptFillSh"> ملء</label><button class="tb" data-t="stamp" id="ptIc" title="إدراج أيقونة (اضغط ثم انقر على الرسم)">⭐ أيقونة</button><button class="tb" data-t="img" id="ptImg" title="إدراج صورة">🖼 صورة</button><button class="tb" data-t="fill" title="تعبئة بالألوان">🪣 تعبئة</button><button class="tb" data-t="text" title="نص">🅰️ نص</button><select class="tb" id="ptSz" title="حجم الفرشاة"><option value="2">رفيع</option><option value="5" selected>متوسط</option><option value="10">سميك</option><option value="18">سميك جدًا</option></select><div class="pt-pal"></div><button class="tb" data-m="undo">↩ تراجع</button></div><div class="pt-ic" id="ptIcs" style="display:none"></div><div class="pt-wrap"><canvas width="640" height="400"></canvas></div><div class="pt-st"><span id="ptName">رسم جديد</span><span id="ptInk"></span></div>`;
  const cv = $('canvas', W.body), g = cv.getContext('2d'); let tool = 'pen', col = '#000000', hist = [], drawing = null, snap = null, stampIc = '⭐', imgSel = null; if (!LAB.paint.stats || LAB.paint.stats._tok !== LAB.seen) LAB.paint.stats = { _tok: LAB.seen, shapes: {}, filled: 0, icons: 0, images: 0, text: 0, maxArea: 0 }; const PST = LAB.paint.stats;
  const white = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 640, 400); };
  const inkCount = () => { const d = g.getImageData(0, 0, 640, 400).data; let n = 0; for (let i = 0; i < d.length; i += 16) if (d[i] < 245 || d[i + 1] < 245 || d[i + 2] < 245) n++; return n; };
  const upd = () => { LAB.paint.ink = inkCount(); $('#ptInk', W.body).textContent = LAB.paint.ink > 30 ? 'تم الرسم ✔' : 'ابدأ الرسم'; LAB.check(); };
  const pushH = () => { hist.push(g.getImageData(0, 0, 640, 400)); if (hist.length > 20) hist.shift(); };
  white(); W.file = null;
  if (file && file.src) { const im = new Image(); im.onload = () => { g.drawImage(im, 0, 0, 640, 400); W.file = file; $('#ptName', W.body).textContent = file.name; upd(); }; im.src = file.src; }
  W.onArg = f => { if (f && f.src) { const im = new Image(); im.onload = () => { white(); g.drawImage(im, 0, 0, 640, 400); W.file = f; $('#ptName', W.body).textContent = f.name; upd(); }; im.src = f.src; } };
  $('.pt-pal', W.body).innerHTML = PCOL.map(c => `<button data-c="${c}" style="background:${c}" class="${c === col ? 'on' : ''}" title="لون"></button>`).join('');
  $$('[data-c]', W.body).forEach(b => b.onclick = () => { col = b.dataset.c; $$('[data-c]', W.body).forEach(x => x.classList.toggle('on', x === b)); });
  $$('[data-t]', W.body).forEach(b => b.onclick = () => { tool = b.dataset.t; palette(tool); $$('[data-t]', W.body).forEach(x => x.classList.toggle('on', x === b)); });
  const ICS = ['🖥️','💻','📁','📂','🗑️','📄','🖼️','🎵','🎬','⚙️','🌐','📧','🔍','🕒','🔊','📶','🔋','🔒','🏠','⭐','❤️','✅','❌','⚠️'];
  const palette = t => { const bx = $('#ptIcs', W.body); if (t === 'stamp') { bx.style.display = ''; bx.innerHTML = '<span class="sep">اختر أيقونة ثم انقر على الرسم لوضعها:</span>' + ICS.map(c => `<button data-ic="${c}" class="${c === stampIc ? 'on' : ''}">${c}</button>`).join(''); $$('[data-ic]', bx).forEach(b => b.onclick = () => { stampIc = b.dataset.ic; $$('[data-ic]', bx).forEach(x => x.classList.toggle('on', x === b)); }); } else if (t === 'img') { const L = (LAB.PICS || []).map(p => [p[0], p[1]]).concat(F.live().filter(f => ['png', 'jpg'].includes(f.ext) && f.src).map(f => [F.label ? f.name : f.name, f.src])); bx.style.display = ''; bx.innerHTML = '<span class="sep">اختر صورة ثم انقر على الرسم لوضعها (تُوضع في مكان النقر):</span>' + L.map((p, i) => `<button data-im="${i}" title="${p[0]}" style="width:56px;height:40px;padding:0;overflow:hidden"><img src="${p[1]}" style="width:100%;height:100%;object-fit:cover" alt="${p[0]}"></button>`).join(''); $$('[data-im]', bx).forEach(b => b.onclick = () => { const p = L[+b.dataset.im]; const im = new Image(); im.onload = () => { imgSel = im; imgSel.nm = p[0]; $$('[data-im]', bx).forEach(x => x.classList.toggle('on', x === b)); toast('انقر على الرسم لوضع الصورة'); }; im.src = p[1]; }); } else bx.style.display = 'none'; };
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 640 / r.width, (e.clientY - r.top) * 400 / r.height]; };
  const sz = () => +$('#ptSz', W.body).value;
  function fill(x, y, c) { const im = g.getImageData(0, 0, 640, 400), d = im.data, W2 = 640, H2 = 400; x = Math.round(x); y = Math.round(y); const i0 = (y * W2 + x) * 4, t = [d[i0], d[i0 + 1], d[i0 + 2]]; const r = parseInt(c.slice(1, 3), 16), gg = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16); if (t[0] === r && t[1] === gg && t[2] === b) return; const near = i => Math.abs(d[i] - t[0]) < 40 && Math.abs(d[i + 1] - t[1]) < 40 && Math.abs(d[i + 2] - t[2]) < 40; const st = [[x, y]]; while (st.length) { const [px, py] = st.pop(); let xx = px; while (xx >= 0 && near((py * W2 + xx) * 4)) xx--; xx++; let up = false, dn = false; while (xx < W2 && near((py * W2 + xx) * 4)) { const i = (py * W2 + xx) * 4; d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255; if (py > 0) { const nu = near(((py - 1) * W2 + xx) * 4); if (nu && !up) { st.push([xx, py - 1]); up = true; } else if (!nu) up = false; } if (py < H2 - 1) { const nd = near(((py + 1) * W2 + xx) * 4); if (nd && !dn) { st.push([xx, py + 1]); dn = true; } else if (!nd) dn = false; } xx++; } } g.putImageData(im, 0, 0); }
  cv.addEventListener('pointerdown', e => { e.preventDefault(); const p = pos(e); if (tool === 'fill') { pushH(); fill(p[0], p[1], col); upd(); LAB.event('paint:fill'); return; } if (tool === 'stamp') { pushH(); g.font = `${Math.max(28, sz() * 8)}px 'Segoe UI Emoji','Noto Color Emoji',sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(stampIc, p[0], p[1]); g.textBaseline = 'alphabetic'; PST.icons++; upd(); LAB.event('paint:icon'); return; } if (tool === 'img') { if (!imgSel) return toast('اختر صورة من الشريط أولًا'); pushH(); const wd = Math.max(80, sz() * 24), r = imgSel.naturalHeight / imgSel.naturalWidth || .66; g.drawImage(imgSel, p[0] - wd / 2, p[1] - wd * r / 2, wd, wd * r); PST.images++; upd(); LAB.event('paint:image'); return; } if (tool === 'text') { LAB.prompt2('اكتب النص', '', t => { if (!t) return; pushH(); g.fillStyle = col; g.font = `bold ${Math.max(18, sz() * 4)}px Tajawal,Arial`; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText(t, p[0], p[1]); PST.text++; upd(); LAB.event('paint:text'); }); return; } cv.setPointerCapture(e.pointerId); pushH(); drawing = p; snap = g.getImageData(0, 0, 640, 400); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = tool === 'eraser' ? sz() * 3 : sz(); g.strokeStyle = tool === 'eraser' ? '#fff' : col; if (tool === 'pen' || tool === 'eraser') { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + .1, p[1] + .1); g.stroke(); } });
  let lastP = null; cv.addEventListener('pointermove', e => { if (!drawing) return; const p = pos(e); lastP = p; if (tool === 'pen' || tool === 'eraser') { g.lineTo(p[0], p[1]); g.stroke(); } else { g.putImageData(snap, 0, 0); g.beginPath(); const [x0, y0] = drawing; if (tool === 'line') { g.moveTo(x0, y0); g.lineTo(p[0], p[1]); } else if (tool === 'rect') g.rect(x0, y0, p[0] - x0, p[1] - y0); else if (tool === 'rrect') { const rx = Math.min(x0, p[0]), ry = Math.min(y0, p[1]), rw = Math.abs(p[0] - x0), rh = Math.abs(p[1] - y0), rr = Math.min(18, rw / 2, rh / 2); g.moveTo(rx + rr, ry); g.arcTo(rx + rw, ry, rx + rw, ry + rh, rr); g.arcTo(rx + rw, ry + rh, rx, ry + rh, rr); g.arcTo(rx, ry + rh, rx, ry, rr); g.arcTo(rx, ry, rx + rw, ry, rr); g.closePath(); } else if (tool === 'tri') { g.moveTo((x0 + p[0]) / 2, y0); g.lineTo(p[0], p[1]); g.lineTo(x0, p[1]); g.closePath(); } else if (tool === 'oval') g.ellipse((x0 + p[0]) / 2, (y0 + p[1]) / 2, Math.abs(p[0] - x0) / 2, Math.abs(p[1] - y0) / 2, 0, 0, 7); if (['rect', 'oval', 'rrect', 'tri'].includes(tool) && $('#ptFillSh', W.body).checked) { g.fillStyle = col; g.fill(); } g.stroke(); } });
  const up = () => { if (drawing) { const st0 = drawing; drawing = null; if (['rect', 'oval', 'rrect', 'tri', 'line'].includes(tool)) { if (lastP && tool !== 'line') PST.maxArea = Math.max(PST.maxArea, Math.abs(lastP[0] - st0[0]) * Math.abs(lastP[1] - st0[1])); PST.shapes[tool] = (PST.shapes[tool] || 0) + 1; const fl = tool !== 'line' && $('#ptFillSh', W.body).checked; if (fl) PST.filled++; LAB.event('paint:shape'); LAB.event('paint:shape:' + tool); if (fl) LAB.event('paint:filled'); } upd(); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  function saveFile(wall) {
    const doSave = (d, nm) => { const src = cv.toDataURL('image/png'); LAB.paint.ink = inkCount(); let it; if (W.file && !nm) { const L = F.all(), x = L.find(y => F.key(y) === F.key(W.file)); if (x) { x.src = src; x.ink = LAB.paint.ink; x.t = Date.now(); F.put(L); it = x; } } if (!it) it = F.add({ name: nm, ext: 'png', app: 'paint', src, ink: LAB.paint.ink, loc: d.loc, folder: d.folder }); W.file = it; $('#ptName', W.body).textContent = it.name; LAB.event('paintsave'); toast('✔ حُفظ الرسم «' + it.name + '»'); LAB.beep(880, .1); if (wall) LAB.settings.setWallFile(it); LAB.check(); };
    if (W.file) return doSave(null, null);
    LAB.modal(`<h2>💾 حفظ الرسم</h2><div class="fld" style="max-width:none"><label>اسم الملف</label><input id="ptN" class="p2" value="رسم" placeholder="اسم الرسم"></div><div class="fld" style="max-width:none"><label>مكان الحفظ</label>${F.destSelect('ptD')}</div><div style="display:flex;gap:8px;margin-top:12px"><button class="pbtn" id="ptOk">حفظ</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
    $('#ptOk').onclick = () => { const nm = $('#ptN').value.trim().replace(/[\\/:*?"<>|]/g, ''); if (!nm) return toast('اكتب اسمًا للرسم'); const d = F.destOf('ptD'); LAB.modal(); doSave(d, nm); };
  }
  $$('[data-m]', W.body).forEach(b => b.onclick = () => { const m = b.dataset.m; if (m === 'new') { pushH(); white(); W.file = null; $('#ptName', W.body).textContent = 'رسم جديد'; upd(); } if (m === 'save') saveFile(); if (m === 'undo') { const h = hist.pop(); if (h) { g.putImageData(h, 0, 0); upd(); } } if (m === 'wall') { if (LAB.paint.ink < 30) return toast('ارسم شيئًا أولًا'); saveFile(true); } });
  W.onClose = () => true; upd();
} });

/* ════════ تطبيق: الإعدادات ════════ */
const wsvg = (inner, bg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">${bg}</linearGradient></defs><rect width="1600" height="900" fill="url(#g)"/>${inner}</svg>`);
const WALLS = [
  { n: 'الافتراضية', k: 'def' },
  { n: 'غروب على البحر', k: 'w1', src: wsvg('<circle cx="800" cy="520" r="140" fill="#ffd166"/><rect y="520" width="1600" height="380" fill="#0b6e99"/><g stroke="#ffe6a8" stroke-width="6" opacity=".7"><path d="M650 560h300M690 600h220M720 640h160"/></g>', '<stop offset="0" stop-color="#ff7e5f"/><stop offset="1" stop-color="#feb47b"/>') },
  { n: 'كثبان الصحراء', k: 'w2', src: wsvg('<circle cx="1250" cy="200" r="90" fill="#fff3b0"/><path d="M0 600Q300 420 650 560T1300 520T1600 600V900H0Z" fill="#e0a458"/><path d="M0 720Q400 580 800 700T1600 680V900H0Z" fill="#c8843b"/>', '<stop offset="0" stop-color="#7fd3f7"/><stop offset="1" stop-color="#fbe9c6"/>') },
  { n: 'المدينة ليلًا', k: 'w3', src: wsvg('<g fill="#10243a"><rect x="80" y="420" width="140" height="480"/><rect x="260" y="300" width="120" height="600"/><rect x="420" y="480" width="160" height="420"/><rect x="620" y="200" width="110" height="700"/><rect x="780" y="380" width="180" height="520"/><rect x="1000" y="260" width="130" height="640"/><rect x="1170" y="460" width="150" height="440"/><rect x="1360" y="340" width="160" height="560"/></g><g fill="#ffd166" opacity=".9"><rect x="290" y="340" width="20" height="28"/><rect x="330" y="420" width="20" height="28"/><rect x="650" y="260" width="20" height="28"/><rect x="690" y="340" width="20" height="28"/><rect x="1030" y="320" width="20" height="28"/><rect x="1060" y="420" width="20" height="28"/><rect x="1390" y="400" width="20" height="28"/></g><circle cx="1400" cy="110" r="46" fill="#fffbe6"/>', '<stop offset="0" stop-color="#0b1d3a"/><stop offset="1" stop-color="#3a5a8c"/>') },
  { n: 'الفضاء', k: 'w4', src: wsvg('<g fill="#fff"><circle cx="200" cy="140" r="3"/><circle cx="520" cy="80" r="2"/><circle cx="900" cy="170" r="3"/><circle cx="1300" cy="90" r="2"/><circle cx="1480" cy="260" r="3"/><circle cx="360" cy="360" r="2"/><circle cx="1100" cy="400" r="2"/></g><circle cx="1150" cy="560" r="170" fill="#e86a33"/><ellipse cx="1150" cy="560" rx="270" ry="40" fill="none" stroke="#ffd7a8" stroke-width="10" transform="rotate(-18 1150 560)"/><circle cx="380" cy="640" r="90" fill="#4aa3df"/>', '<stop offset="0" stop-color="#05071a"/><stop offset="1" stop-color="#2a1a5e"/>') },
  { n: 'التلال الخضراء', k: 'w5', src: wsvg('<circle cx="260" cy="170" r="80" fill="#fff6a8"/><path d="M0 560Q400 360 800 520T1600 440V900H0Z" fill="#5fbf6a"/><path d="M0 700Q500 560 900 680T1600 620V900H0Z" fill="#3a9d4f"/>', '<stop offset="0" stop-color="#8fd3f4"/><stop offset="1" stop-color="#e3f6ff"/>') },
];
const RES = [['١٠٢٤ × ٧٦٨', 1.25], ['١٢٨٠ × ٧٢٠', 1.1], ['١٣٦٦ × ٧٦٨ (موصى بها)', 1], ['١٩٢٠ × ١٠٨٠', .85]];
const TXT = [['١٠٠٪ (افتراضي)', 1], ['١٢٥٪', 1.25], ['١٥٠٪', 1.5]];
const DEF = { wall: 'def', theme: 'light', res: 2, text: 0, bright: 100, vol: 50, mute: false, h24: false, off: 0, auto: true, user: '', ch: {} };
let S = Object.assign({}, DEF, { ch: {} });
const load = () => { S = Object.assign({}, DEF, LAB.st('settings', {})); S.ch = S.ch || {}; };
const save = () => LAB.st('settings', S, 1);
const wallSrc = k => { if (k.startsWith('file:')) { const f = F.all().find(x => 'file:' + F.key(x) === k); return f && f.src; } const w = WALLS.find(x => x.k === k); return w && w.src; };
function renderClock() { const c = $('#clock'); if (!c || !(S.off || S.h24)) return; const d = new Date(Date.now() + S.off); c.innerHTML = d.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit', hour12: !S.h24 }) + '<br>' + d.toLocaleDateString('ar-SA-u-ca-gregory', { day: 'numeric', month: 'numeric', year: 'numeric' }); }
function apply() {
  const d = $('#desk'); if (!d) return;
  const src = wallSrc(S.wall || 'def'); d.style.background = src ? `url("${src}") center/cover no-repeat` : '';
  d.classList.toggle('dark', S.theme === 'dark');
  d.style.setProperty('--ts', TXT[S.text][1]); const I = $('#icons'); if (I) I.style.zoom = RES[S.res][1];
  $('#screen').style.filter = S.bright < 100 ? `brightness(${S.bright / 100})` : '';
  const sp = $('#tray span'); if (sp) sp.textContent = (S.mute || S.vol === 0) ? '🔇' : '🔊';
  const u = $('#uname'); if (u) u.textContent = S.user || LAB.store.get('uname', '') || 'الطالب';
  renderClock();
}
setInterval(renderClock, 1000);
const mark = k => { S.ch[k] = 1; save(); apply(); LAB.event('set:' + k); LAB.check(); };
LAB.settings = {
  get s() { return S; }, apply, WALLS,
  setWallFile(f) { S.wall = 'file:' + F.key(f); mark('wall'); toast('🖼️ تم تعيين «' + f.name + '» خلفيةً لسطح المكتب'); },
  info() { return { wall: S.wall, wallIsFile: String(S.wall).startsWith('file:'), wallChanged: S.wall !== 'def', theme: S.theme, themeChanged: !!S.ch.theme, resChanged: !!S.ch.res, textChanged: !!S.ch.text, brightChanged: !!S.ch.bright, volChanged: !!S.ch.vol, timeChanged: !!S.ch.time, h24: S.h24, userChanged: !!S.ch.user, pwStrong: !!S.pwStrong, pwChecked: !!S.ch.pw, anySetting: Object.keys(S.ch).length > 0, vol: S.vol, res: S.res, off: S.off }; },
};
LAB.registerApp('settings', { n: 'الإعدادات', ar: 'الإعدادات', ic: '⚙️', c: '#5b6b7a', w: 800, h: 560, css: `
.st-w{display:flex;flex:1;min-height:0;background:#f3f4f6}
.st-nav{width:190px;background:#eceef1;padding:10px;overflow:auto}
.st-nav button{display:block;width:100%;text-align:right;border:0;background:none;border-radius:8px;padding:10px 12px;font-size:14px;margin-bottom:3px;color:#222}
.st-nav button:hover{background:#dfe3e8}.st-nav button.on{background:#fff;font-weight:700;box-shadow:0 1px 3px #0002}
.st-main{flex:1;overflow:auto;padding:18px 24px}
.st-main h2{margin:0 0 14px;font-size:22px;color:#15445a}
.st-card{background:#fff;border-radius:10px;padding:14px 16px;margin-bottom:12px;box-shadow:0 1px 3px #0001;font-size:14px}
.st-card h4{margin:0 0 8px;font-size:15px}
.st-row{display:flex;align-items:center;gap:10px;margin:8px 0;flex-wrap:wrap}.st-row label{min-width:120px}
.st-row select,.st-row input[type=text],.st-row input[type=password],.st-row input[type=date],.st-row input[type=time]{height:34px;border:1px solid #8a8886;border-radius:4px;padding:0 8px;font:14px Tajawal,sans-serif}
.st-walls{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.st-walls figure{margin:0;border:3px solid transparent;border-radius:10px;overflow:hidden;cursor:pointer;background:#e8eef2;text-align:center;font-size:12px}
.st-walls figure.on{border-color:#0078d4}.st-walls figure img,.st-walls figure .dw{width:100%;height:84px;object-fit:cover;display:block}
.st-walls .dw{background:linear-gradient(135deg,#0c5c7a,#0da9a6 55%,#7fd1c4)}
.st-tog{display:inline-flex;align-items:center;gap:8px}.st-tog input{width:20px;height:20px}
.st-meter{height:8px;border-radius:5px;background:#e3e6ea;overflow:hidden;width:220px}.st-meter i{display:block;height:100%;transition:width .2s}
.st-pc li{font-size:13px;color:#667;list-style:none}.st-pc li.ok{color:#0a7a4a}.st-pc li:before{content:"○ "}.st-pc li.ok:before{content:"✔ "}
#desk.dark .wtitle{background:#2b2f35;color:#eee}#desk.dark .wctl button{color:#eee}
#desk.dark .wbody{filter:invert(.9) hue-rotate(180deg)}
#desk.dark .wbody img,#desk.dark .wbody canvas,#desk.dark .wbody svg{filter:invert(1) hue-rotate(180deg)}
.dctx{position:absolute;z-index:960;background:#fff;border-radius:8px;box-shadow:0 8px 28px #0006;padding:4px;min-width:170px;direction:rtl}
.dctx button{display:block;width:100%;text-align:right;border:0;background:none;padding:8px 12px;font-size:13px;border-radius:5px}.dctx button:hover{background:#e6f0fa}
`, open(W) {
  const secs = [['display', '🖥️ الشاشة'], ['sound', '🔊 الصوت'], ['personal', '🎨 التخصيص'], ['time', '🕒 التاريخ والوقت'], ['account', '👤 الحساب والأمان'], ['about', 'ℹ️ حول']];
  let cur = 'display';
  W.body.innerHTML = `<div class="st-w"><div class="st-nav"></div><div class="st-main"></div></div>`;
  const nav = $('.st-nav', W.body), main = $('.st-main', W.body);
  const show = k => { cur = k; $$('button', nav).forEach(b => b.classList.toggle('on', b.dataset.k === k)); main.innerHTML = PG[k](); bindPg[k] && bindPg[k](); LAB.event('settings:page:' + k); };
  W.showTab = k => show(k === 'wall' || k === 'theme' ? 'personal' : k);
  nav.innerHTML = secs.map(([k, t]) => `<button data-k="${k}">${t}</button>`).join(''); $$('button', nav).forEach(b => b.onclick = () => show(b.dataset.k));
  const sel = (id, opts, v) => `<select id="${id}">${opts.map((o, i) => `<option value="${i}" ${i === v ? 'selected' : ''}>${o[0]}</option>`).join('')}</select>`;
  const PG = {
    about: () => `<h2>حول النظام</h2><div class="st-card"><h4>مواصفات الجهاز</h4><div style="font-size:14px;line-height:2"><div>اسم الجهاز: <b>معمل-الطالب</b></div><div>نظام التشغيل: <b>نظام تعليمي افتراضي (محاكاة)</b></div><div>الإصدار: <b>١.٠</b></div><div>المعالج: <b>معالج افتراضي ٤ أنوية</b></div><div>الذاكرة (RAM): <b>٨ جيجابايت</b></div><div>التخزين: <b>٢٥٦ جيجابايت</b></div><div>نوع النظام: <b>٦٤ بت</b></div></div></div><p style="font-size:12px;color:#667">هذه بيانات افتراضية لأغراض التعلّم.</p>`,
    display: () => `<h2>الشاشة</h2><div class="st-card"><h4>دقة الشاشة</h4><div class="st-row"><label>دقة العرض</label>${sel('sRes', RES, S.res)}</div><p style="margin:4px 0 0;font-size:12px;color:#667">كلما قلّت الدقة كبرت الأيقونات والعناصر على الشاشة.</p></div><div class="st-card"><h4>الحجم والسطوع</h4><div class="st-row"><label>حجم النص</label>${sel('sTxt', TXT, S.text)}</div><div class="st-row"><label>السطوع</label><input type="range" id="sBr" min="40" max="100" value="${S.bright}" style="width:220px"><span id="sBrv">${AR(S.bright)}٪</span></div></div>`,
    sound: () => `<h2>الصوت</h2><div class="st-card"><h4>مستوى الصوت</h4><div class="st-row"><label>مستوى الصوت</label><input type="range" id="sVol" min="0" max="100" value="${S.vol}" style="width:240px"><span id="sVolv">${AR(S.vol)}</span></div><div class="st-row"><label class="st-tog"><input type="checkbox" id="sMute" ${S.mute ? 'checked' : ''}> كتم الصوت</label><button class="sbtn" id="sTest" style="height:34px">🔔 تجربة الصوت</button></div></div>`,
    personal: () => `<h2>التخصيص</h2><div class="st-card"><h4>الخلفية — صورة سطح المكتب</h4><div class="st-walls" id="sWalls">${WALLS.map(w => `<figure data-k="${w.k}" class="${S.wall === w.k ? 'on' : ''}">${w.src ? `<img src="${w.src}" alt="${w.n}">` : '<div class="dw"></div>'}${w.n}</figure>`).join('')}</div>${LAB.paint.saved().length ? `<h4 style="margin-top:12px">رسوماتك</h4><div class="st-walls">${LAB.paint.saved().map(f => `<figure data-k="file:${F.key(f)}" class="${S.wall === 'file:' + F.key(f) ? 'on' : ''}"><img src="${f.src}" alt="${f.name}">${f.name}</figure>`).join('')}</div>` : '<p style="font-size:12px;color:#667">ارسم صورة في «الرسام» واحفظها لتظهر هنا.</p>'}</div><div class="st-card"><h4>السمة</h4><div class="st-row"><label class="st-tog"><input type="radio" name="th" value="light" ${S.theme === 'light' ? 'checked' : ''}> فاتح ☀️</label><label class="st-tog"><input type="radio" name="th" value="dark" ${S.theme === 'dark' ? 'checked' : ''}> داكن 🌙</label></div></div>`,
    time: () => { const d = new Date(Date.now() + S.off), p = n => String(n).padStart(2, '0'); return `<h2>التاريخ والوقت</h2><div class="st-card"><h4>الوقت الحالي: <span id="sNow" style="color:#0a7a4a">${d.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit', hour12: !S.h24 })} — ${d.toLocaleDateString('ar-SA-u-ca-gregory')}</span></h4><div class="st-row"><label class="st-tog"><input type="checkbox" id="sAuto" ${S.auto ? 'checked' : ''}> ضبط الوقت تلقائيًّا</label></div><div class="st-row"><label>التاريخ</label><input type="date" id="sDate" value="${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}" ${S.auto ? 'disabled' : ''}></div><div class="st-row"><label>الوقت</label><input type="time" id="sTime" value="${p(d.getHours())}:${p(d.getMinutes())}" ${S.auto ? 'disabled' : ''}><button class="pbtn" id="sSetT" style="height:34px;padding:0 14px" ${S.auto ? 'disabled' : ''}>تغيير</button></div><div class="st-row"><label class="st-tog"><input type="checkbox" id="s24" ${S.h24 ? 'checked' : ''}> استخدام تنسيق ٢٤ ساعة</label></div></div>`; },
    account: () => `<h2>الحساب والأمان</h2><div class="st-card"><h4>الحساب</h4><div class="st-row"><label>اسم المستخدم</label><input type="text" id="sUser" value="${S.user || LAB.store.get('uname', '')}" placeholder="اسمك"><button class="pbtn" id="sUserOk" style="height:34px;padding:0 14px">حفظ</button></div></div><div class="st-card"><h4>كلمة المرور</h4><div class="st-row"><label>كلمة مرور جديدة</label><input type="password" id="sPw" autocomplete="off" placeholder="اكتب كلمة مرور للتجربة"><button class="pbtn" id="sPwOk" style="height:34px;padding:0 14px">تعيين</button></div><div class="st-meter"><i id="sPwM"></i></div><ul class="st-pc" id="sPwC" style="padding:0;margin:8px 0 0"><li data-r="len">٨ أحرف أو أكثر</li><li data-r="up">حرف كبير (A-Z)</li><li data-r="low">حرف صغير (a-z)</li><li data-r="num">رقم واحد على الأقل</li><li data-r="sym">رمز خاص مثل ! @ #</li></ul><p style="font-size:12px;color:#667;margin:6px 0 0">هذه تجربة تعليمية: لا تُخزَّن كلمة المرور، ويحذَّر من استعمال كلمة مرورك الحقيقية.</p></div>`,
  };
  const bindPg = {
    display() { $('#sRes').onchange = e => { S.res = +e.target.value; mark('res'); }; $('#sTxt').onchange = e => { S.text = +e.target.value; mark('text'); }; $('#sBr').oninput = e => { S.bright = +e.target.value; $('#sBrv').textContent = AR(S.bright) + '٪'; mark('bright'); }; },
    sound() { const t = () => { const ac = new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), gn = ac.createGain(); o.frequency.value = 660; gn.gain.value = S.mute ? 0 : S.vol / 100 * .3; o.connect(gn); gn.connect(ac.destination); o.start(); o.stop(ac.currentTime + .25); }; $('#sVol').oninput = e => { S.vol = +e.target.value; S.mute = false; $('#sMute').checked = false; $('#sVolv').textContent = AR(S.vol); mark('vol'); }; $('#sVol').onchange = () => { try { t(); } catch (e) {} }; $('#sMute').onchange = e => { S.mute = e.target.checked; mark('vol'); }; $('#sTest').onclick = () => { try { t(); } catch (e) {} LAB.event('testsound'); }; },
    personal() { $$('#sWalls [data-k], .st-walls [data-k]', W.body).forEach(f => f.onclick = () => { S.wall = f.dataset.k; mark('wall'); show('personal'); }); $$('[name=th]', W.body).forEach(r => r.onchange = () => { S.theme = r.value; mark('theme'); }); },
    time() { $('#sAuto').onchange = e => { S.auto = e.target.checked; if (S.auto) { S.off = 0; mark('time'); } else save(); show('time'); }; $('#s24').onchange = e => { S.h24 = e.target.checked; mark('h24'); show('time'); }; $('#sSetT').onclick = () => { const dv = $('#sDate').value, tv = $('#sTime').value; if (!dv || !tv) return toast('اكتب التاريخ والوقت'); const t = new Date(dv + 'T' + tv + ':00').getTime(); if (isNaN(t)) return; S.off = t - Date.now(); mark('time'); toast('✔ تم تغيير التاريخ والوقت'); show('time'); }; },
    account() { $('#sUserOk').onclick = () => { const v = $('#sUser').value.trim(); if (!v) return toast('اكتب اسمًا'); S.user = v; LAB.store.set('uname', v); mark('user'); toast('✔ تم حفظ اسم المستخدم'); }; const chk = () => { const v = $('#sPw').value, r = { len: v.length >= 8, up: /[A-Z]/.test(v), low: /[a-z]/.test(v), num: /\d/.test(v), sym: /[^A-Za-z0-9\u0600-\u06FF\s]/.test(v) }; $$('#sPwC li').forEach(li => li.classList.toggle('ok', r[li.dataset.r])); const n = Object.values(r).filter(Boolean).length; const m = $('#sPwM'); m.style.width = n * 20 + '%'; m.style.background = n >= 5 ? '#07a869' : n >= 3 ? '#f4b400' : '#d93025'; return n >= 5; }; $('#sPw').oninput = chk; $('#sPwOk').onclick = () => { if (!chk()) { S.pwStrong = false; mark('pw'); return toast('كلمة المرور ضعيفة: حقّق كل الشروط'); } S.pwStrong = true; $('#sPw').value = ''; mark('pw'); toast('💪 كلمة مرور قوية!'); }; },
  };
  show('display');
  const tm = setInterval(() => { if (!W.el.isConnected) clearInterval(tm); else if (cur === 'time' && $('#sNow')) { const d = new Date(Date.now() + S.off); $('#sNow').textContent = d.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit', hour12: !S.h24 }) + ' — ' + d.toLocaleDateString('ar-SA-u-ca-gregory'); } }, 2000);
} });

/* ربط النظام: عند بدء أي مشروع وعند أي تغيير في الملفات */
const op = LAB.fs.put; LAB.fs.put = function (L) { op.call(this, L); deskRefresh(); const w = LAB.wins.files; w && w.refresh && w.refresh(); };
const os = LAB.start; LAB.start = function (id) { deskSel = null; os.call(LAB, id); load(); apply(); deskRefresh(); };
bootDesk(); load();
})();
