/* تطبيق: البريد الإلكتروني (يشبه Outlook) — إرسال وهمي. رسائل المشروع: LAB.P.mail = { me, inbox: [...], replies: [...] }   واجهة: LAB.mail */
(function () {
const { $, $$, el, AR } = LAB;
const toast = LAB.toast;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let M = null;
const FOLD = [['inbox', '📥 الوارد'], ['sent', '📤 العناصر المرسلة'], ['drafts', '📝 المسودات'], ['trash', '🗑️ العناصر المحذوفة']];
function load() { const P = LAB.P; M = LAB.st('mail', null); if (!M) { M = { n: 100, msgs: [] }; ((P && P.mail && P.mail.inbox) || []).forEach(m => M.msgs.push(Object.assign({ id: ++M.n, f: 'inbox', unread: 1, d: '٨:٣٠ ص' }, m))); LAB.st('mail', M, 1); } M._pid = P && P.id; }
const save = () => LAB.st('mail', M, 1);
const me = () => (LAB.P && LAB.P.mail && LAB.P.mail.me) || 'student@school.edu.sa';
const nowT = () => new Date().toLocaleTimeString('ar-SA', { hour: 'numeric', minute: '2-digit' });
LAB.registerApp('mail', { n: 'البريد', ar: 'البريد الإلكتروني (أوتلوك)', ic: 'O', c: '#0f6cbd', w: 880, h: 600, css: `
.ml-w{display:flex;flex:1;min-height:0;position:relative;background:#fff}
.ml-side{width:176px;background:#f3f6fa;border-left:1px solid #dde3ea;padding:10px 6px;flex:none}
.ml-side button{display:flex;width:100%;justify-content:space-between;align-items:center;border:0;background:none;border-radius:6px;padding:9px 10px;font-size:13px;text-align:right}.ml-side button:hover{background:#e3ebf4}.ml-side button.on{background:#d6e6f7;font-weight:700}.ml-side b{background:#0f6cbd;color:#fff;border-radius:10px;font-size:11px;padding:0 6px}
.ml-new{background:#0f6cbd!important;color:#fff!important;font-weight:700;margin-bottom:10px;justify-content:center!important}
.ml-list{width:280px;border-left:1px solid #dde3ea;overflow:auto;flex:none}.ml-q{width:calc(100% - 12px);margin:6px;height:30px;border:1px solid #c5d0dc;border-radius:15px;padding:0 12px;font:13px Tajawal,sans-serif;position:sticky;top:6px;background:#fff}
.ml-it{padding:10px 12px;border-bottom:1px solid #eef1f4;cursor:pointer;font-size:13px}.ml-it:hover{background:#f3f6fa}.ml-it.on{background:#dcebfa}.ml-it.unread .s{font-weight:800;color:#0f6cbd}
.ml-it .f{font-weight:700}.ml-it .s{margin-top:2px}.ml-it .p{color:#778;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ml-read{flex:1;overflow:auto;padding:16px 20px;min-width:0}
.ml-read h3{margin:0 0 8px;color:#15445a;font-size:19px}.ml-meta{font-size:12px;color:#667;border-bottom:1px solid #e5e9ee;padding-bottom:8px;margin-bottom:10px;line-height:1.8}
.ml-body{white-space:pre-wrap;line-height:1.9;font-size:15px}
.ml-att{display:inline-flex;gap:6px;align-items:center;background:#eef3f8;border:1px solid #cfdbe8;border-radius:8px;padding:6px 10px;font-size:13px;margin:8px 6px 0 0;cursor:pointer}
.ml-act{display:flex;gap:6px;margin-bottom:10px}.ml-act button{border:1px solid #cfd8e3;background:#fff;border-radius:6px;padding:5px 12px;font-size:13px}.ml-act button:hover{background:#e6f0fa}
.ml-comp{position:absolute;inset:0;background:#fff;z-index:5;display:flex;flex-direction:column;padding:12px 18px;gap:8px}
.ml-comp input,.ml-comp textarea{width:100%;border:1px solid #b9c4d0;border-radius:6px;padding:8px 10px;font:15px Tajawal,sans-serif}.ml-comp textarea{flex:1;resize:none;line-height:1.8}
.ml-comp .r{display:flex;gap:8px;align-items:center}.ml-comp label{width:64px;font-size:13px;color:#445}
`, open(W) {
  load(); let fold = 'inbox', selId = null;
  W.body.innerHTML = `<div class="ml-w"><div class="ml-side"></div><div class="ml-list"><input id="mlQ" class="ml-q" placeholder="🔍 بحث في الرسائل" aria-label="بحث"><div id="mlL"></div></div><div class="ml-read"></div></div>`;
  const side = $('.ml-side', W.body), list = $('#mlL', W.body), rd = $('.ml-read', W.body), root = $('.ml-w', W.body);
  let qry = ''; const mm = () => M.msgs.filter(m => m.f === fold && (!qry || ((m.subj || '') + ' ' + (m.body || '') + ' ' + (m.from || '') + ' ' + (m.to || '')).toLowerCase().includes(qry))).slice().reverse();
  function ref() {
    side.innerHTML = `<button class="ml-new" id="mlNew">✉️ رسالة جديدة</button>` + FOLD.map(([k, t]) => { const n = M.msgs.filter(m => m.f === k && (k !== 'inbox' || m.unread)).length; return `<button data-f="${k}" class="${fold === k ? 'on' : ''}"><span>${t}</span>${n && (k === 'inbox' || k === 'drafts') ? `<b>${AR(n)}</b>` : ''}</button>`; }).join('') + `<button id="mlSig" title="التوقيع">✍️ التوقيع${M.sig ? ' ✔' : ''}</button><div style="font-size:11px;color:#889;padding:12px 8px;direction:ltr;text-align:right;word-break:break-all">${esc(me())}</div>`;
    $$('[data-f]', side).forEach(b => b.onclick = () => { fold = b.dataset.f; selId = null; ref(); }); $('#mlNew', side).onclick = () => compose(); $('#mlSig', side).onclick = () => LAB.prompt2('اكتب توقيعك (يُضاف تلقائيًّا أسفل رسائلك)', M.sig || '', v => { M.sig = v; save(); LAB.event('mail:sig'); ref(); LAB.check(); });
    $('#mlQ', W.body).oninput = e => { qry = e.target.value.trim().toLowerCase(); if (qry) LAB.event('mail:search'); ref(); };
    const L = mm(); list.innerHTML = L.length ? '' : '<div style="padding:30px;text-align:center;color:#889;font-size:13px">لا توجد رسائل في هذا المجلد.</div>';
    L.forEach(m => { const d = el('div', { class: 'ml-it' + (m.unread ? ' unread' : '') + (m.id === selId ? ' on' : '') }, `<div class="f">${m.flag ? '🚩 ' : ''}${esc(fold === 'sent' || fold === 'drafts' ? 'إلى: ' + (m.to || '—') : m.from)}</div><div class="s">${esc(m.subj || '(بلا موضوع)')}</div><div class="p">${esc((m.body || '').replace(/\n/g, ' ').slice(0, 60))}</div>`); d.onclick = () => { selId = m.id; if (m.unread) { m.unread = 0; save(); LAB.event('mail:read'); } if (fold === 'drafts') return compose(m); ref(); show(m); LAB.check(); }; list.appendChild(d); });
    if (!selId) rd.innerHTML = '<div style="color:#99a;text-align:center;padding-top:90px;font-size:15px">اختر رسالة لقراءتها ✉️</div>';
  }
  function show(m) {
    rd.innerHTML = `<div class="ml-act"><button data-a="reply">↩ رد</button><button data-a="fwd">↪ إعادة توجيه</button><button data-a="flag">${m.flag ? '🚩 إزالة الإشارة' : '⚑ إشارة'}</button><button data-a="del">🗑️ حذف</button></div><h3>${esc(m.subj || '(بلا موضوع)')}</h3><div class="ml-meta"><b>من:</b> ${esc(m.f === 'sent' ? me() : m.from)}<br><b>إلى:</b> ${esc(m.to || me())}<br><b>الوقت:</b> ${esc(m.d || '')}</div><div class="ml-body"></div>${(m.att || []).map((a, i) => `<span class="ml-att" data-i="${i}" title="اضغط لحفظ المرفق في الملفات">📎 ${esc(a.name)}${a.ext ? '.' + a.ext : ''} <small style="color:#0f6cbd">${m.f === 'inbox' ? '(حفظ)' : ''}</small></span>`).join('')}`;
    $('.ml-body', rd).textContent = m.body || '';
    $('[data-a=reply]', rd).onclick = () => compose({ to: m.f === 'sent' ? m.to : (m.from.match(/<([^>]+)>/) || [0, m.from])[1], subj: 'رد: ' + (m.subj || '').replace(/^رد:\s*/, ''), reply: 1 });
    $('[data-a=fwd]', rd).onclick = () => compose({ subj: 'إعادة توجيه: ' + (m.subj || '').replace(/^إعادة توجيه:\s*/, ''), body: '\n\n---------- رسالة محوَّلة ----------\nمن: ' + (m.f === 'sent' ? me() : m.from) + '\n' + (m.body || ''), att: m.att, fwd: 1 });
    $('[data-a=flag]', rd).onclick = () => { m.flag = !m.flag; save(); if (m.flag) LAB.event('mail:flag'); ref(); show(m); LAB.check(); };
    $('[data-a=del]', rd).onclick = () => { if (m.f === 'trash') M.msgs = M.msgs.filter(x => x !== m); else m.f = 'trash'; save(); selId = null; LAB.event('mail:del'); ref(); LAB.check(); };
    $$('.ml-att', rd).forEach(b => b.onclick = () => { const a = m.att[+b.dataset.i]; if (m.f !== 'inbox') return toast('المرفق: ' + a.name); LAB.modal(`<h2>💾 حفظ المرفق «${esc(a.name)}»</h2><div class="fld" style="max-width:none"><label>مكان الحفظ</label>${LAB.files.destSelect('maD')}</div><div style="display:flex;gap:8px;margin-top:12px"><button class="pbtn" id="maOk">حفظ</button><button class="sbtn" onclick="LAB.modal()">إلغاء</button></div>`); $('#maOk').onclick = () => { const d = LAB.files.destOf('maD'); LAB.modal(); LAB.files.add(Object.assign({}, a, { loc: d.loc, folder: d.folder })); LAB.event('mail:attsaved'); toast('✔ حُفظ المرفق'); }; });
  }
  function compose(pre) {
    pre = pre || {}; let att = (pre.att || []).slice(); const draft = pre.id ? pre : null;
    const C = el('div', { class: 'ml-comp' }, `<div class="r"><button class="pbtn" id="cSend" style="height:36px">📤 إرسال</button><button class="sbtn" id="cDraft" style="height:36px">حفظ كمسودة</button><button class="sbtn" id="cX" style="height:36px">✕ تجاهل</button><span style="flex:1"></span><span style="font-size:13px;color:#667">رسالة جديدة</span></div><div class="r"><label>إلى</label><input id="cTo" list="mlC" dir="ltr" style="text-align:left" placeholder="name@school.edu.sa" value="${esc(pre.to || '')}"></div><div class="r"><label>الموضوع</label><input id="cSub" value="${esc(pre.subj || '')}"></div><div class="r"><button class="sbtn" id="cAtt" style="height:34px">📎 إرفاق ملف</button><span id="cAl" style="font-size:13px;color:#0f6cbd"></span></div><textarea id="cBody" placeholder="اكتب رسالتك هنا...">${esc(pre.body != null && (pre.id || pre.fwd || pre.reply) ? pre.body : (pre.body || '') + (M.sig ? '\n\n' + M.sig : ''))}</textarea><datalist id="mlC">${((LAB.P && LAB.P.mail && LAB.P.mail.contacts) || []).map(c => `<option value="${esc(c.e)}">${esc(c.n)}</option>`).join('')}</datalist>`);
    root.appendChild(C); const alist = () => { $('#cAl', C).textContent = att.map(a => '📎 ' + a.name + (a.ext ? '.' + a.ext : '')).join('  '); };
    alist(); $('#cX', C).onclick = () => C.remove();
    $('#cAtt', C).onclick = () => { const L = LAB.files.live().filter(f => f.ext !== 'folder' && f.ext !== 'lnk'); if (!L.length) return toast('لا توجد ملفات محفوظة لإرفاقها. احفظ ملفًا أولًا.'); LAB.modal(`<h2>📎 اختر ملفًا لإرفاقه</h2><div style="max-height:300px;overflow:auto">${L.map((f, i) => `<button class="sbtn" data-i="${i}" style="display:block;width:100%;text-align:right;margin:5px 0">${LAB.files.iconOf(f)[0]} ${esc(LAB.files.label(f))} <small style="color:#889">— ${f.loc === 'desk' ? 'سطح المكتب' : 'المستندات'}${f.folder ? ' ‹ ' + esc(f.folder) : ''}</small></button>`).join('')}</div>`); $$('[data-i]', $('#mbox')).forEach(b => b.onclick = () => { const f = L[+b.dataset.i]; att.push({ name: f.name, ext: f.ext, src: f.src, html: f.html, text: f.text, app: f.app, ref: LAB.files.key(f) }); LAB.modal(); alist(); }); };
    const build = f => ({ id: draft ? draft.id : ++M.n, f, from: me(), to: $('#cTo', C).value.trim(), subj: $('#cSub', C).value.trim(), body: $('#cBody', C).value, att: att.slice(), d: nowT(), reply: pre.reply ? 1 : 0 });
    const put = m => { if (draft) M.msgs = M.msgs.filter(x => x.id !== draft.id); M.msgs.push(m); save(); };
    $('#cDraft', C).onclick = () => { put(build('drafts')); C.remove(); toast('تم حفظ المسودة'); fold = 'drafts'; selId = null; ref(); LAB.check(); };
    $('#cSend', C).onclick = () => { const to = $('#cTo', C).value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return toast('اكتب عنوان بريد صحيح في خانة «إلى» مثل name@school.edu.sa'); if (!$('#cSub', C).value.trim()) return toast('اكتب موضوع الرسالة'); const m = build('sent'); put(m); C.remove(); LAB.beep(740, .1); toast('✔ أُرسلت الرسالة'); LAB.event('mail:sent'); fold = 'sent'; selId = null; ref(); auto(m); LAB.check(); };
    setTimeout(() => $('#cTo', C).focus(), 40);
  }
  function auto(m) { const R = (LAB.P && LAB.P.mail && LAB.P.mail.replies) || []; const r = R.find(x => (!x.to || m.to.toLowerCase().includes(x.to)) && (!x.re || new RegExp(x.re).test(m.subj + ' ' + m.body))) || null; if (!r) return; setTimeout(() => { M.msgs.push({ id: ++M.n, f: 'inbox', unread: 1, from: r.from, subj: r.subj || 'رد: ' + m.subj, body: r.body, d: nowT(), att: r.att }); save(); toast('📥 وصلتك رسالة جديدة'); LAB.event('mail:gotreply'); if (W.el.isConnected) ref(); LAB.check(); }, 1200); }
  W.compose = compose; W.onClose = () => { save(); return true; };
  ref();
} });
LAB.mail = {
  st() { if (!M || M._pid !== (LAB.P && LAB.P.id)) load(); return M; },
  info() { const s = LAB.mail.st(), sent = s.msgs.filter(m => m.f === 'sent'), inb = s.msgs.filter(m => m.f === 'inbox');
    return { sent: sent.length, sentAtt: sent.filter(m => (m.att || []).length).length, sentReply: sent.filter(m => m.reply).length, flagged: s.msgs.filter(m => m.flag).length, fwd: sent.filter(m => /^إعادة توجيه/.test(m.subj || '')).length, sig: !!s.sig, sigUsed: !!s.sig && sent.some(m => (m.body || '').includes(s.sig)), searched: !!LAB.seen['mail:search'], sentSubj: sent.filter(m => m.subj && m.body && m.body.trim().length > 15).length, read: inb.filter(m => !m.unread).length, inbox: inb.length, gotReply: inb.filter(m => m.id > 100 && m.from && /رد|reply/i.test(m.subj || '') ).length, drafts: s.msgs.filter(m => m.f === 'drafts').length, sentTo: sent.map(m => m.to) }; },
};
})();
