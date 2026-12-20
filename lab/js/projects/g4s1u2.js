/* مشروع: مقال عن مدينتي — الصف الرابع، الفصل الأول، الوحدة الثانية «العمل على النص» (ص ٨٣) */
(function () {
const { wordsOf, AR } = LAB;
function analyze() {
  let root = LAB.word && LAB.word.ed(), live = true;
  if (!root) { root = document.createElement('div'); root.innerHTML = LAB.st('draft', '') || ''; live = false; }
  const blocks = [...root.children].filter(b => b.textContent.trim() || b.querySelector('img'));
  const tb = blocks.filter(b => b.textContent.trim()), title = tb[0], body = tb.slice(1);
  const r = { title, body, words: wordsOf(body.map(b => b.textContent).join(' ')), pics: root.querySelectorAll('img').length, titleWords: title ? wordsOf(title.textContent) : 0 };
  if (!live || !title) return r;
  const ts = b => { let mx = 0, bold = 0; const it = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let n; while ((n = it.nextNode())) { if (!n.nodeValue.trim()) continue; const c = getComputedStyle(n.parentElement); mx = Math.max(mx, parseFloat(c.fontSize)); if (+c.fontWeight >= 600) bold++; } return { size: mx, bold: bold > 0 }; };
  const t = ts(title), sizes = body.map(b => ts(b).size).filter(Boolean), base = sizes.length ? Math.min(...sizes) : 21.3;
  r.titleOk = /^H[12]$/.test(title.tagName) || t.size >= base + 3 || (t.bold && !body.every(b => ts(b).bold));
  r.align = body.some(b => (b.style.textAlign && b.style.textAlign !== 'start') || b.style.lineHeight);
  r.fontChange = body.some(b => b.querySelector('span[style*="font"],span[style*="color"],b,strong,i,u'));
  r.list = !!root.querySelector('ul,ol');
  const deco = body.filter(b => { const c = getComputedStyle(b); return c.borderTopStyle !== 'none' && parseFloat(c.borderTopWidth) > 0 && c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== 'transparent'; });
  r.deco = deco.length; r.decoTotal = body.length; r.decoColors = new Set(deco.map(b => getComputedStyle(b).backgroundColor)).size;
  return r;
}
const saved = () => { const W = LAB.word && LAB.word.win(); if (W) return W.doc && !/^مستند\d*$/.test(W.doc.name); return LAB.fs.list().some(f => f.ext === 'docx' && !/^مستند\d*$/.test(f.name)); };
LAB.registerProject('g4s1u2', {
  g: 4, s: 1, u: 2, unit: 'الوحدة الثانية: العمل على النص', title: 'مشروع الوحدة: مقال عن مدينتي', page: 83, pages: [83],
  apps: ['word', 'notes', 'photos', 'explorer'],
  intro: 'شكّل فريقًا مع زملائك لكتابة <b>مقال يتمحور حول مدينتك</b>، وحدّد الأماكن التي يمكن أن يقصدها الزائر أو السائح. ومن الجميل أن يحتوي المقال على بعض <b>الصور</b> لتلك الأماكن. (ص ٨٣)',
  info: analyze,
  steps: [
    { t: '<b>ناقش وجمّع الأفكار:</b> تعاون مع زملائك، واكتب ملاحظات عن الأماكن المهمة في مدينتك في <b>المفكرة</b>.', show: '[data-app="notes"]',
      hint: 'افتح «المفكرة» من سطح المكتب واكتب أسماء ثلاثة أماكن على الأقل وجملة عن كل مكان.',
      checks: [['كتبت ملاحظات (١٠ كلمات على الأقل)', () => wordsOf(LAB.st('notes', '')) >= 10]] },
    { t: '<b>أنشئ المقال:</b> افتح برنامج <b>مايكروسوفت وورد</b>، واختر عنوانًا مناسبًا للمقال وسِمْه بحيث يكون <b>مميزًا</b> عن باقي النص.', app: 'word', target: '#sTitle', show: '[data-app="word"]',
      hint: 'اكتب العنوان في السطر الأول، ثم حدّده واختر النمط «عنوان» من مجموعة الأنماط، أو كبّر حجم الخط واجعله غامقًا (B).',
      checks: [['فتحت برنامج وورد', I => I.seen['open:word']], ['كتبت عنوانًا للمقال', I => I.titleWords >= 2], ['العنوان مميّز (نمط عنوان أو خط أكبر/غامق)', I => I.titleOk]] },
    { t: '<b>اكتب باقي المقال</b> مع التأكد من <b>تنسيق الفقرة</b> بشكل جيد. يمكنك تغيير إعدادات الخط أو إدراج <b>الرموز النقطية</b> لتمييز أجزاء من المقال.', app: 'word', target: '#gPara',
      hint: 'اكتب فقرتين على الأقل عن أماكن مدينتك. اضغط داخل الفقرة ثم اختر «ضبط» ☰ أو «تباعد الأسطر». ولتمييز الأماكن اكتبها في قائمة بالتعداد النقطي ⁝☰.',
      checks: [['كتبت فقرتين على الأقل (٢٥ كلمة فأكثر)', I => I.body && I.body.length >= 2 && I.words >= 25], ['نسّقت الفقرة (محاذاة أو تباعد أسطر)', I => I.align], ['غيّرت إعدادات الخط أو أدرجت تعدادًا نقطيًّا', I => I.fontChange || I.list, 1]] },
    { t: '<b>طبّق الحدود</b> على كل فقرة <b>وظلّلها بألوان مختلفة</b> لتكون كل فقرة مختلفة عن الأخرى.', app: 'word', target: '#bBorder', tab: 'home',
      hint: 'اضغط داخل الفقرة، ثم زر «الحدود» ▦: اختر نوع الحدود، ثم لون التظليل. كرّر مع كل فقرة بلون مختلف.',
      checks: [['كل فقرة لها حدود وتظليل', I => I.decoTotal >= 2 && I.deco >= I.decoTotal, 0, I => I.decoTotal ? ` (${AR(I.deco || 0)} من ${AR(I.decoTotal)})` : ''], ['ألوان التظليل مختلفة', I => I.deco >= 2 && I.decoColors >= 2]] },
    { t: '<b>أضف صورة</b> لأحد الأماكن في مدينتك (إدراج ← صور).', app: 'word', target: '#bPic', tab: 'insert', optional: 1,
      hint: 'من تبويب «إدراج» اضغط «صور» واختر صورة المكان الذي تكتب عنه.',
      checks: [['أدرجت صورة في المقال', I => I.pics >= 1, 1]] },
    { t: '<b>احفظ الملف</b> باسم مناسب، ثم أبلغ معلمك.', app: 'word', target: '.wtabs .file',
      hint: 'اضغط «ملف» ثم اكتب اسمًا مناسبًا مثل «مقال عن مدينتي» واضغط «حفظ». سيظهر الملف في «الملفات».',
      checks: [['حفظت الملف باسم مناسب (غير «مستند1»)', saved], ['آخر تعديلاتك محفوظة', () => !LAB.word.dirty()]] },
  ],
});
})();
