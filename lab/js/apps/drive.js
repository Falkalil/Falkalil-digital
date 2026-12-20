/* تطبيق: جوجل درايف (مبسّط) — التخزين السحابي والمشاركة — LAB.drive: واجهة التصحيح
   مجلدات، رفع ملفات من «الملفات» أو الجهاز، مشاركة بصلاحيات عارض/معلّق/محرر، رابط مشاركة، زملاء يضيفون ملفاتهم تلقائيًّا، تنزيل، حذف وسلة.
   بيانات الزملاء من تعريف المشروع: LAB.P.drive = { me, mates: [{ email, name, file: { name, ext, text } }] }    تصميم: أ. فهد الشيخي */
(function () {
const { $, $$, el, AR } = LAB;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const ROLE = { viewer: 'عارض (Viewer)', commenter: 'معلّق (Commenter)', editor: 'محرر (Editor)' };
const EXI = { docx: ['🗎', '#2b579a'], pptx: ['🗎', '#c43e1c'], xlsx: ['🗎', '#217346'], png: ['🖼️', '#0078d4'], jpg: ['🖼️', '#0078d4'], pdf: ['📕', '#d32f2f'], txt: ['📄', '#666'], zip: ['🗜️', '#8a6d3b'], html: ['🌐', '#e44d26'] };
const cfg = () => (LAB.P && LAB.P.drive) || { me: 'student@school.edu.sa', mates: [] };
let D = null, W = null, V = { loc: 'root', sel: null, view: 'my' }, uid = 1, saveT = 0;
function load() { if (D && D._pid === (LAB.P && LAB.P.id)) return D; const d = LAB.st('drive', null); D = d && d.items ? d : { items: [], ev: {}, mateDone: {}, nid: 1, deleted: 0, perma: 0, downloads: 0 }; D._pid = LAB.P && LAB.P.id; return D; }
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => LAB.st('drive', clone(D), 1), 80); LAB.check(); };
const ev = k => { D.ev[k] = (D.ev[k] || 0) + 1; LAB.event('dr:' + k); };
const nid = () => D.nid++;
const byId = id => D.items.find(i => i.id === id);
const kids = (parent, trash) => D.items.filter(i => (i.parent || 'root') === parent && !!i.trash === !!trash);
const path = id => { const r = []; let c = byId(id); while (c) { r.unshift(c); c = byId(c.parent); } return r; };
const fileIcon = i => i.type === 'folder' ? ['📁', i.shares && i.shares.length ? '#5f6368' : '#f2b84b'] : (EXI[i.ext] || ['📄', '#666']);
const mate = email => (cfg().mates || []).find(m => m.email === email.toLowerCase());

/* ═════════ محاكاة الزملاء: يضيفون ملفاتهم إلى المجلد المشترك ═════════ */
function mateTick() { if (!D) return; let changed = false;
  D.items.filter(i => i.type === 'folder' && !i.trash).forEach(f => (f.shares || []).forEach(s => { const m = mate(s.email), k = f.id + '|' + s.email; if (!m || D.mateDone[k] || s.role !== 'editor') return; D.mateDone[k] = 1; changed = true; setTimeout(() => { if (!D || byId(f.id) == null) return; const cur = byId(f.id), sh = (cur.shares || []).find(x => x.email === s.email); if (!sh || sh.role !== 'editor') { D.mateDone[k] = 0; return; } D.items.push({ id: nid(), type: 'file', name: m.file.name, ext: m.file.ext || 'docx', parent: f.id, by: m.name, byEmail: m.email, text: m.file.text || '', t: Date.now() }); ev('mateFile'); save(); LAB.toast('📥 أضاف ' + m.name + ' ملفًا إلى «' + f.name + '»'); LAB.beep(660, .08); if (W) draw(); }, 1200 + Object.keys(D.mateDone).length * 500); })); if (changed) save(); }

/* ═════════ الواجهة ═════════ */
function draw() { if (!W) return; const b = $('#drmain', W.body), inTrash = V.view === 'trash', cur = V.loc === 'root' ? null : byId(V.loc), L = inTrash ? D.items.filter(i => i.trash && (!byId(i.parent) || !byId(i.parent).trash)) : kids(V.loc, false);
  L.sort((a, c) => (c.type === 'folder') - (a.type === 'folder') || a.name.localeCompare(c.name, 'ar'));
  const crumbs = inTrash ? '<b>سلة المهملات</b>' : ['<a data-go="root">ملفاتي (My Drive)</a>'].concat(path(V.loc).map(p => `<a data-go="${p.id}">${esc(p.name)}</a>`)).join(' ‹ ');
  const sel = V.sel && byId(V.sel), used = D.items.filter(i => i.type === 'file' && !i.trash).length;
  $$('[data-v]', W.body).forEach(x => x.classList.toggle('on', x.dataset.v === V.view));
  b.innerHTML = `<div class="dr-bc">${crumbs}${inTrash && D.items.some(i => i.trash) ? ' <button class="dr-b" id="drEmpty">إفراغ سلة المهملات</button>' : ''}</div><div class="dr-tb">${sel ? (inTrash ? `<button class="dr-b" data-ac="restore">↩ استعادة</button><button class="dr-b" data-ac="perma">🗑 حذف نهائي</button>` : `${sel.type === 'folder' ? '<button class="dr-b" data-ac="open">📂 فتح</button>' : '<button class="dr-b" data-ac="open">👁 معاينة</button>'}<button class="dr-b" data-ac="share">👥 مشاركة (Share)</button><button class="dr-b" data-ac="down">⬇ تنزيل (Download)</button><button class="dr-b" data-ac="ren">✏ إعادة تسمية</button><button class="dr-b" data-ac="del">🗑 نقل إلى سلة المهملات</button>`) : '<span style="color:#667;font-size:12.5px">حدّد ملفًا أو مجلدًا لإظهار الأوامر — أو اضغط بزر الفأرة الأيمن عليه</span>'}</div>
  <div class="dr-grid">${L.map(i => { const [ic, c] = fileIcon(i); return `<div class="dr-it ${V.sel === i.id ? 'on' : ''}" data-id="${i.id}" title="${esc(i.name)}"><div class="ic" style="color:${c}">${ic}${i.type === 'folder' && i.shares && i.shares.length ? '<i>👥</i>' : ''}</div><b>${esc(i.name)}${i.type === 'file' && i.ext !== 'docx' ? '.' + esc(i.ext) : ''}</b><small>${i.type === 'file' ? (i.by ? 'أضافه: ' + esc(i.by) : 'أنا') : (i.shares && i.shares.length ? 'مُشارَك مع ' + AR(i.shares.length) : 'مجلد')}</small><button class="dr-dot" data-dot="${i.id}" title="المزيد">⋮</button></div>`; }).join('') || `<div class="dr-empty">${inTrash ? 'سلة المهملات فارغة' : 'المجلد فارغ — اضغط «＋ جديد» لإنشاء مجلد أو رفع ملف'}</div>`}</div>
  <div class="dr-st"><div class="bar"><i style="width:${Math.min(100, 2 + used * 3)}%"></i></div><span>تم استخدام ${AR(used * 12 + 5)} ميجابايت من ١٥ جيجابايت</span></div>`;
  $$('[data-go]', b).forEach(a => a.onclick = () => { V.loc = a.dataset.go; V.sel = null; draw(); });
  $$('.dr-it', b).forEach(d => { const id = +d.dataset.id; d.onclick = e => { if (e.target.closest('.dr-dot')) return; V.sel = id; draw(); }; d.ondblclick = () => act('open', id); d.oncontextmenu = e => { e.preventDefault(); V.sel = id; draw(); menu(e, id); }; });
  $$('[data-dot]', b).forEach(x => x.onclick = e => { e.stopPropagation(); V.sel = +x.dataset.dot; draw(); const r = $(`.dr-it[data-id="${V.sel}"] .dr-dot`, W.body).getBoundingClientRect(); menu({ clientX: r.left, clientY: r.bottom, preventDefault() {} }, V.sel); });
  $$('[data-ac]', b).forEach(x => x.onclick = () => act(x.dataset.ac, V.sel));
  b.onclick = e => { if (e.target === b || e.target.classList.contains('dr-grid')) { V.sel = null; draw(); } };
  const em = $('#drEmpty', b); if (em) em.onclick = () => { D.items = D.items.filter(i => !i.trash); D.perma++; ev('perma'); save(); draw(); };
  W.title.textContent = 'جوجل درايف - ' + (inTrash ? 'سلة المهملات' : cur ? cur.name : 'ملفاتي'); }
function menu(e, id) { const it = byId(id), r = W.body.getBoundingClientRect(), s = LAB.scaleNow(); $('.dr-ctx', W.body) && $('.dr-ctx', W.body).remove();
  const L = V.view === 'trash' ? [['↩ استعادة', 'restore'], ['🗑 حذف نهائي', 'perma']] : [[it.type === 'folder' ? '📂 فتح' : '👁 معاينة', 'open'], ['👥 مشاركة (Share)', 'share'], ['⬇ تنزيل (Download)', 'down'], ['✏ إعادة تسمية', 'ren'], ['🗑 نقل إلى سلة المهملات', 'del']];
  const m = el('div', { class: 'dr-ctx' }, L.map(x => `<button data-ac="${x[1]}">${x[0]}</button>`).join('')); m.style.left = Math.min(r.width / s - 190, (e.clientX - r.left) / s) + 'px'; m.style.top = Math.min(r.height / s - 190, (e.clientY - r.top) / s) + 'px'; W.body.appendChild(m);
  $$('button', m).forEach(b => b.onclick = ev2 => { ev2.stopPropagation(); m.remove(); act(b.dataset.ac, id); }); setTimeout(() => document.addEventListener('mousedown', function f(x) { if (!x.target.closest('.dr-ctx')) m.remove(); document.removeEventListener('mousedown', f); }), 10); }
function act(a, id) { const it = byId(id); if (!it) return;
  if (a === 'open') { if (it.type === 'folder') { if (it.trash) return; V.loc = it.id; V.view = 'my'; V.sel = null; draw(); } else preview(it); return; }
  if (a === 'share') return shareDlg(it);
  if (a === 'ren') return LAB.prompt2('إعادة تسمية', it.name, nm => { if (!nm) return; it.name = nm; ev('rename'); save(); draw(); });
  if (a === 'del') { it.trash = Date.now(); D.items.forEach(x => { if (x.parent === it.id) x.trash = Date.now(); }); D.deleted++; ev('deleted'); V.sel = null; save(); draw(); return LAB.toast('🗑 نُقل «' + it.name + '» إلى سلة المهملات'); }
  if (a === 'restore') { delete it.trash; D.items.forEach(x => { if (x.parent === it.id) delete x.trash; }); if (it.parent && byId(it.parent) && byId(it.parent).trash) it.parent = 'root'; ev('restore'); V.sel = null; save(); draw(); return; }
  if (a === 'perma') { D.items = D.items.filter(x => x.id !== it.id && x.parent !== it.id); D.perma++; ev('perma'); V.sel = null; save(); draw(); return; }
  if (a === 'down') { if (it.type === 'folder') return LAB.toast('يتم تنزيل المجلدات مضغوطة (ZIP) — اختر ملفًا لتنزيله هنا'); const body = it.html || '<p>' + esc(it.text || it.name).replace(/\n/g, '<br>') + '</p>'; const a2 = el('a', { href: URL.createObjectURL(new Blob(['\ufeff<html dir="rtl"><meta charset="utf-8"><body>' + body + '</body></html>'], { type: 'text/html' })), download: it.name + '.html' }); document.body.appendChild(a2); a2.click(); setTimeout(() => { a2.remove(); URL.revokeObjectURL(a2.href); }, 500); D.downloads++; ev('download'); save(); return LAB.toast('⬇ تم تنزيل «' + it.name + '» في مجلد التنزيلات'); } }
function preview(it) { LAB.modal(`<h2>${esc(it.name)}.${esc(it.ext)}</h2><div style="background:#f7f8fa;border-radius:8px;padding:12px;line-height:1.9;max-height:300px;overflow:auto">${it.html ? it.html : esc(it.text || 'لا توجد معاينة لهذا النوع من الملفات.').replace(/\n/g, '<br>')}</div><p style="font-size:12.5px;color:#667">${it.by ? 'أضافه: ' + esc(it.by) : 'أضفته أنت'}</p><div style="text-align:left"><button class="sbtn" onclick="LAB.modal()">إغلاق</button></div>`); ev('preview'); }

/* ═════════ المشاركة ═════════ */
const track = f => { f.maxS = Math.max(f.maxS || 0, (f.shares || []).length); f.maxE = Math.max(f.maxE || 0, (f.shares || []).filter(s => s.role === 'editor').length); };
function shareDlg(it) { const sh = () => it.shares || (it.shares = []), me = cfg().me, mates = cfg().mates || [];
  const html = () => `<h2>👥 مشاركة «${esc(it.name)}»</h2><div class="dr-sh"><label>إضافة أشخاص (اكتب الأسماء أو عناوين البريد الإلكتروني)</label><div style="display:flex;gap:6px"><input id="shE" list="shL" dir="ltr" placeholder="name@school.edu.sa" style="flex:1"><select id="shR">${Object.keys(ROLE).map(k => `<option value="${k}" ${k === 'viewer' ? 'selected' : ''}>${ROLE[k]}</option>`).join('')}</select></div><datalist id="shL">${mates.map(m => `<option value="${m.email}">${esc(m.name)}</option>`).join('')}</datalist><label>رسالة (اختياري)</label><input id="shM" placeholder="أضفت لكم مجلد المشروع…"><p id="shEr" style="color:#c62828;font-size:12.5px;margin:4px 0;min-height:14px"></p><button class="pbtn" id="shSend">إرسال (Send)</button>
  <h4>الأشخاص الذين لديهم حق الوصول</h4><div class="dr-pp"><div><b>${esc(me)}</b> (أنت) <span style="color:#667">— المالك</span></div>${sh().map((s, i) => { const m = mate(s.email); return `<div><span>${m ? esc(m.name) + ' — ' : ''}<b dir="ltr">${esc(s.email)}</b></span><select data-sr="${i}">${Object.keys(ROLE).map(k => `<option value="${k}" ${s.role === k ? 'selected' : ''}>${ROLE[k]}</option>`).join('')}<option value="remove">إزالة الوصول (Remove access)</option></select></div>`; }).join('')}</div>
  <h4>الوصول العام (General access)</h4><div class="dr-lk"><select id="shLk"><option value="off" ${!(it.link && it.link.on) ? 'selected' : ''}>مقيّد: الأشخاص المضافون فقط</option><option value="on" ${it.link && it.link.on ? 'selected' : ''}>أي شخص لديه الرابط</option></select> ${it.link && it.link.on ? `<select id="shLr">${Object.keys(ROLE).map(k => `<option value="${k}" ${it.link.role === k ? 'selected' : ''}>${ROLE[k]}</option>`).join('')}</select>` : ''}<button class="sbtn" id="shCopy" ${it.link && it.link.on ? '' : 'disabled'}>🔗 نسخ الرابط (Copy link)</button></div></div><div style="text-align:left;margin-top:10px"><button class="pbtn" id="shDone">تم (Done)</button></div>`;
  const bind = () => { const bx = $('#mbox');
    $('#shSend', bx).onclick = () => { const e = $('#shE', bx).value.trim().toLowerCase(), r = $('#shR', bx).value; if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return $('#shEr', bx).textContent = 'اكتب عنوان بريد إلكتروني صحيحًا (مثل name@school.edu.sa)'; if (e === me.toLowerCase()) return $('#shEr', bx).textContent = 'أنت مالك المجلد بالفعل'; const x = sh().find(s => s.email === e); if (x) x.role = r; else sh().push({ email: e, role: r, msg: $('#shM', bx).value.trim() }); ev('share'); if (r === 'editor') ev('shareEditor'); track(it); LAB.toast('✔ تمت مشاركة «' + it.name + '» مع ' + e); LAB.beep(740, .06); save(); mateTick(); modal(); draw(); };
    $$('[data-sr]', bx).forEach(s => s.onchange = () => { const i = +s.dataset.sr; if (s.value === 'remove') { const gone = sh().splice(i, 1)[0]; D.mateDone[it.id + '|' + gone.email] = D.mateDone[it.id + '|' + gone.email] || 0; ev('unshare'); } else { sh()[i].role = s.value; ev('roleChange'); if (s.value === 'editor') { ev('shareEditor'); } } track(it); save(); mateTick(); modal(); draw(); });
    $('#shLk', bx).onchange = e => { it.link = { on: e.target.value === 'on', role: (it.link && it.link.role) || 'viewer' }; if (it.link.on) ev('linkOn'); save(); modal(); draw(); }; const lr = $('#shLr', bx); if (lr) lr.onchange = e => { it.link.role = e.target.value; save(); };
    $('#shCopy', bx).onclick = () => { const u = 'https://drive.google.com/drive/folders/' + btoa(unescape(encodeURIComponent('lab' + it.id))).replace(/=/g, '').slice(0, 24) + '?usp=sharing'; try { navigator.clipboard && navigator.clipboard.writeText(u).catch(() => {}); } catch (e) {} ev('linkCopied'); save(); LAB.toast('✔ تم نسخ الرابط'); };
    $('#shDone', bx).onclick = () => LAB.modal(); };
  const modal = () => { LAB.modal(html()); bind(); }; modal(); }

/* ═════════ الجديد والرفع ═════════ */
function newMenu(b) { $('.dr-ctx', W.body) && $('.dr-ctx', W.body).remove(); const m = el('div', { class: 'dr-ctx', style: 'right:12px;top:98px;left:auto' }, '<button data-n="f">📁 مجلد جديد (New folder)</button><button data-n="u">⬆ رفع ملف من «الملفات» في المعمل</button><button data-n="d">💻 رفع ملف من الجهاز</button>'); W.body.appendChild(m);
  $('[data-n="f"]', m).onclick = () => { m.remove(); LAB.prompt2('مجلد جديد', 'مجلد بلا عنوان', nm => { if (!nm) return; D.items.push({ id: nid(), type: 'folder', name: nm, parent: V.loc, shares: [], t: Date.now() }); ev('newFolder'); save(); draw(); LAB.toast('✔ أُنشئ المجلد «' + nm + '»'); }); };
  $('[data-n="u"]', m).onclick = () => { m.remove(); const L = LAB.files.live().filter(f => f.ext !== 'folder' && f.ext !== 'lnk' && f.ext !== 'zip'); if (!L.length) return LAB.toast('لا توجد ملفات محفوظة في «الملفات». احفظ ملفًا أولًا من برنامج آخر.'); LAB.modal(`<h2>⬆ رفع ملف إلى «${V.loc === 'root' ? 'ملفاتي' : esc(byId(V.loc).name)}»</h2><div style="max-height:300px;overflow:auto">${L.map((f, i) => `<button class="sbtn" data-i="${i}" style="display:block;width:100%;text-align:right;margin:5px 0">${LAB.files.iconOf(f)[0]} ${esc(LAB.files.label(f))}</button>`).join('')}</div><div style="text-align:left"><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`);
    $$('[data-i]', $('#mbox')).forEach(x => x.onclick = () => { const f = L[+x.dataset.i]; D.items.push({ id: nid(), type: 'file', name: f.name, ext: f.ext, parent: V.loc, html: f.html || '', text: f.text || '', fromLab: 1, t: Date.now() }); ev('upload'); if (V.loc !== 'root') { ev('uploadFolder'); byId(V.loc).ownUp = 1; } save(); LAB.modal(); draw(); LAB.toast('✔ تم رفع «' + f.name + '» (رسالة تأكيد)'); mateTick(); }); };
  $('[data-n="d"]', m).onclick = () => { m.remove(); const fi = el('input', { type: 'file', style: 'display:none' }); fi.onchange = () => { const f = fi.files[0]; if (!f) return; D.items.push({ id: nid(), type: 'file', name: f.name.replace(/\.[^.]+$/, ''), ext: (f.name.split('.').pop() || 'txt').toLowerCase(), parent: V.loc, text: '', t: Date.now() }); ev('upload'); if (V.loc !== 'root') ev('uploadFolder'); save(); draw(); LAB.toast('✔ تم رفع «' + f.name + '»'); }; document.body.appendChild(fi); fi.click(); setTimeout(() => fi.remove(), 60000); };
  setTimeout(() => document.addEventListener('mousedown', function f(x) { if (!x.target.closest('.dr-ctx')) m.remove(); document.removeEventListener('mousedown', f); }), 10); }
function openApp(Wn) {
  W = Wn; load(); W.el.classList.add('drw'); const me = cfg().me;
  W.body.innerHTML = `<div class="dr-top"><span class="dr-lg">▲</span><b>Drive</b><input class="dr-q" placeholder="البحث في Drive" disabled><span style="flex:1"></span><span class="dr-av" title="${esc(me)}">${esc(me[0].toUpperCase())}</span></div><div class="dr-body"><div class="dr-side"><button class="dr-new" id="drNew">＋ جديد (New)</button><a data-v="my" class="on">📁 ملفاتي (My Drive)</a><a data-v="trash">🗑 سلة المهملات (Trash)</a><div class="dr-me" dir="ltr">${esc(me)}</div></div><div class="dr-main" id="drmain"></div></div>`;
  $('#drNew', W.body).onclick = e => { e.stopPropagation(); newMenu(); };
  $$('[data-v]', W.body).forEach(a => a.onclick = () => { V.view = a.dataset.v; V.loc = 'root'; V.sel = null; draw(); });
  W.onClose = () => { W = null; }; W.onArg = () => {}; ev('open'); V = { loc: 'root', sel: null, view: 'my' }; draw(); mateTick(); }
document.addEventListener('keydown', e => { if (!W || LAB.front !== 'drive' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === 'Delete' && V.sel) act('del', V.sel); });

/* ═════════ واجهة التصحيح ═════════ */
const cur = () => { if (D && D._pid === (LAB.P && LAB.P.id)) return D; const d = LAB.st('drive', null); return d && d.items ? d : null; };
const norm = s => LAB.nz ? LAB.nz(s || '') : (s || '');
const folderBy = re => { const d = cur(); return d ? d.items.find(i => i.type === 'folder' && !i.trash && re.test(norm(i.name))) : null; };
LAB.drive = {
  data: cur, ev: k => { const d = cur(); return !!d && !!d.ev[k]; },
  folders: () => { const d = cur(); return d ? d.items.filter(i => i.type === 'folder' && !i.trash) : []; },
  folderBy, folderOf: (re) => folderBy(re),
  ownUp: f => !!(f && f.ownUp), maxShares: f => (f && f.maxS) || 0, maxEditors: f => (f && f.maxE) || 0, evn: k => { const d = cur(); return d ? (d.ev[k] || 0) : 0 },
  editors: f => (f && f.shares ? f.shares.filter(s => s.role === 'editor').length : 0), shares: f => (f && f.shares ? f.shares.length : 0),
  files: f => { const d = cur(); return d && f ? d.items.filter(i => i.type === 'file' && !i.trash && i.parent === f.id) : []; },
  deleted: () => { const d = cur(); return d ? d.deleted : 0; }, downloads: () => { const d = cur(); return d ? d.downloads : 0; },
  linkOn: () => { const d = cur(); return !!d && d.items.some(i => i.link && i.link.on); },
};
LAB.registerApp('drive', { n: 'جوجل درايف', ar: 'جوجل درايف (التخزين السحابي)', ic: '▲', c: '#1a73e8', w: 880, h: 640, open: openApp, css: `
.drw .dr-top{height:48px;flex:none;background:#fff;border-bottom:1px solid #dadce0;display:flex;align-items:center;gap:10px;padding:0 14px}.drw .dr-lg{font-size:26px;color:#1a73e8;line-height:1}.drw .dr-top b{font:700 18px Arial;color:#5f6368}
.drw .dr-q{width:300px;height:34px;border:0;border-radius:18px;background:#f1f3f4;padding:0 16px;font:14px Tajawal,sans-serif}.drw .dr-av{width:30px;height:30px;border-radius:50%;background:#1a73e8;color:#fff;display:flex;align-items:center;justify-content:center;font:700 14px Arial}
.drw .dr-body{flex:1;min-height:0;display:flex;background:#fff;position:relative}.drw .dr-side{width:200px;flex:none;padding:12px 8px;border-left:1px solid #e8eaed;display:flex;flex-direction:column;gap:2px}
.drw .dr-new{height:44px;border:0;border-radius:22px;background:#fff;box-shadow:0 1px 3px #0005;font:700 14px Tajawal,sans-serif;margin-bottom:10px}.drw .dr-new:hover{background:#f1f3f4}
.drw .dr-side a{padding:9px 14px;border-radius:0 20px 20px 0;cursor:pointer;font-size:13.5px;color:#3c4043}.drw .dr-side a:hover{background:#f1f3f4}.drw .dr-side a.on{background:#e8f0fe;color:#1967d2;font-weight:700}.drw .dr-me{margin-top:auto;font-size:11.5px;color:#80868b;padding:8px;word-break:break-all}
.drw .dr-main{flex:1;min-width:0;display:flex;flex-direction:column;padding:10px 16px}.drw .dr-bc{font-size:17px;color:#3c4043;padding:4px 0 8px;display:flex;align-items:center;gap:6px;flex-wrap:wrap}.drw .dr-bc a{cursor:pointer}.drw .dr-bc a:hover{background:#f1f3f4;border-radius:6px}
.drw .dr-tb{min-height:38px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;border-bottom:1px solid #e8eaed;padding-bottom:8px}.drw .dr-b{height:30px;border:1px solid #dadce0;border-radius:15px;background:#fff;padding:0 12px;font:12.5px Tajawal,sans-serif;white-space:nowrap}.drw .dr-b:hover{background:#f1f3f4}
.drw .dr-grid{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;align-content:start;padding:12px 2px}
.drw .dr-it{position:relative;border:1px solid #dadce0;border-radius:10px;padding:12px 8px 8px;text-align:center;cursor:pointer;user-select:none;background:#fff}.drw .dr-it:hover{background:#f8f9fa}.drw .dr-it.on{background:#e8f0fe;border-color:#1a73e8}
.drw .dr-it .ic{font-size:44px;line-height:1.1;position:relative;display:inline-block}.drw .dr-it .ic i{position:absolute;right:-8px;bottom:-4px;font-size:16px;font-style:normal}.drw .dr-it b{display:block;font-size:13px;margin-top:6px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.drw .dr-it small{display:block;color:#80868b;font-size:11.5px;margin-top:2px}
.drw .dr-dot{position:absolute;left:4px;top:4px;border:0;background:none;font-size:17px;border-radius:50%;width:26px;height:26px;color:#5f6368}.drw .dr-dot:hover{background:#0001}
.drw .dr-empty{grid-column:1/-1;text-align:center;color:#80868b;padding:60px 10px;font-size:15px}
.drw .dr-st{flex:none;border-top:1px solid #e8eaed;padding-top:8px;font-size:12px;color:#5f6368;display:flex;align-items:center;gap:10px}.drw .dr-st .bar{width:160px;height:6px;border-radius:3px;background:#e8eaed;overflow:hidden}.drw .dr-st .bar i{display:block;height:100%;background:#1a73e8}
.drw .dr-ctx{position:absolute;z-index:60;background:#fff;border-radius:8px;box-shadow:0 4px 18px #0005;padding:6px 0;min-width:190px}.drw .dr-ctx button{display:block;width:100%;text-align:right;border:0;background:none;padding:8px 16px;font:13px Tajawal,sans-serif}.drw .dr-ctx button:hover{background:#f1f3f4}
#mbox .dr-sh label{display:block;font-weight:700;font-size:13px;margin:8px 0 3px}#mbox .dr-sh input,#mbox .dr-sh select{height:34px;border:1px solid #c8d0d8;border-radius:6px;padding:0 8px;font:13.5px Tajawal,sans-serif;width:100%}#mbox .dr-sh #shR{width:175px;flex:none}#mbox .dr-sh h4{margin:14px 0 6px;font-size:14px}
#mbox .dr-pp>div{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #eceff1;font-size:13px}#mbox .dr-pp select{width:auto;min-width:150px;height:30px}#mbox .dr-lk{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#mbox .dr-lk select{width:auto}
` });
})();
