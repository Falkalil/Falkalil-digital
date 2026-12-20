/* مشروع: استبانة وتحليل نتائجها — الصف الثالث المتوسط، الفصل الثاني، الوحدة الثالثة «مهارات أوفيس المتقدمة» (ص ٣٦٨) */
(function () {
const { AR, wordsOf } = LAB;
const S0 = LAB.sheet, NOTE = '<p style="font-size:12px;color:#8a6d00;background:#fff8e1;padding:6px 8px;border-radius:6px">محتوى تدريبي مختصر لأغراض المعمل.</p>';
const mk = (url, title, name, kind, trust, kw, desc, html) => ({ url, title, name, kind, trust, hdr: trust === 'good' ? '#15445a' : '#8a1c1c', ic: kind === 'gov' ? '🏛️' : kind === 'blog' ? '📝' : '📚', updated: '١٤٤٨/٠٧/١٠ هـ', kw, desc, html: html + (trust === 'good' ? '<div class="br-ft">المصدر: ' + name + '</div>' : '') });
const W = {
  shortcuts: [['الإدارة العامة للمرور', 'www.traffic-ksa.gov.sa/safety'], ['موسوعة المعرفة', 'www.knowledge-edu.org/road-safety']],
  sites: [
    mk('www.traffic-ksa.gov.sa/safety', 'السلامة المرورية وأهميتها في الحد من الحوادث — الإدارة العامة للمرور', 'الإدارة العامة للمرور (موقع تدريبي)', 'gov', 'good', 'السلامة المرورية الحوادث الإصابات مرتادي الطرق حزام الأمان السرعة الجوال أثناء القيادة عبور المشاة الاستبانة', 'قواعد السلامة المرورية وأثرها في تقليل الحوادث.',
      `<h1>السلامة المرورية</h1>${NOTE}<ul><li>ربط حزام الأمان يقلل الإصابات الخطيرة بنسبة كبيرة.</li><li>الالتزام بالسرعة المحددة يحمي الأرواح.</li><li>استخدام الجوال أثناء القيادة من أكثر أسباب الحوادث.</li><li>على المشاة العبور من الأماكن المخصصة.</li></ul>`),
    mk('www.knowledge-edu.org/road-safety', 'أسباب الحوادث المرورية وطرق الوقاية — موسوعة المعرفة', 'موسوعة المعرفة', 'encyclopedia', 'good', 'السلامة المرورية أسباب الحوادث المرورية الوقاية الإصابات السرعة الزائدة الإرهاق قطع الإشارة', 'أسباب الحوادث وكيف نقي أنفسنا منها.',
      `<h1>أسباب الحوادث المرورية</h1>${NOTE}<p>من أهم الأسباب: السرعة الزائدة، والتشتت بالجوال، وعدم ربط حزام الأمان، وقطع الإشارة، والإرهاق. وتُقلَّل بالتوعية والالتزام بالأنظمة.</p>`),
    mk('fast-news-4u.blogspot.com', 'الحوادث المرورية كلها مؤامرة! (بدون مصدر)', 'أخبار سريعة', 'blog', 'bad', 'السلامة المرورية الحوادث المرورية الإصابات مؤامرة', 'مدونة بلا مصدر.', `<h1>لا خطر في السرعة!!!</h1><p>لا تصدّقوا حديث الحوادث، السرعة آمنة تمامًا (بلا أي دليل).</p>`),
  ],
};
const inR = (g, r, c) => r >= g.r1 && r <= g.r2 && c >= g.c1 && c <= g.c2;
function info() {
  const B = LAB.browser.info(), Wd = LAB.word.stats(), notes = LAB.st('notes', ''), si = S0.util.main(), sh = S0.sheets()[si], U = S0.util;
  const dv = S0.dv(si).find(d => d.kind === 'list' && d.items && d.items.length >= 2), cs = S0.cells(si), hdr = U.headerRow(si, 3, 4);
  let dvFilled = 0, dvOk = 0; if (dv) { const g = S0.parseRange(dv.a1); cs.filter(x => inR(g, x.r, x.c) && x.raw !== '' && !x.formula).forEach(x => { dvFilled++; if (dv.items.map(String).includes(String(x.val))) dvOk++; }); }
  const unl = S0.unlocked(si), hdrLocked = !!hdr && cs.filter(x => x.r === hdr.r || x.r === hdr).every(x => !unl.includes(x.a)), F = S0.formulas(si);
  const sl = LAB.slides.slides(), sh2 = LAB.slides.show();
  return { B, notes, noteWords: wordsOf(notes), W: Wd, qMarks: (Wd.text.match(/؟/g) || []).length, wordSaved: LAB.word.savedDocs().filter(f => !/^رسائل/.test(f.name)).length,
    hdr: !!hdr, nums: U.numCount(si), txt: U.textCount(si), dv: !!dv, dvItems: dv ? dv.items.length : 0, dvFilled, dvOk, dvBad: LAB.seen['dv:invalid'], prot: S0.prot(si), unl: unl.length, hdrLocked, countif: F.filter(x => x.ok && x.fns.includes('COUNTIF') && x.num).length,
    sx: !!S0.doc() && !/^مصنف\d*$/.test(S0.doc().name), sxSaved: S0.saved(), nSl: sl.length, slTitles: sl.filter(s => s.title.trim()).length, slWords: sl.filter(s => s.words >= 5).length, slCharts: LAB.slides.charts().length, slShown: sh2.runs >= 1 && sh2.ended >= 1, slDoc: !!LAB.slides.doc() && LAB.slides.saved() };
}
LAB.registerProject('g9s2u3', {
  g: 9, s: 2, u: 3, unit: 'الوحدة الثالثة: مهارات أوفيس المتقدمة', title: 'مشروع الوحدة: استبانة وتحليل نتائجها وعرضها', page: 368, pages: [368, 369],
  apps: ['browser', 'word', 'sheet', 'slides', 'notes', 'explorer'],
  web: W,
  intro: 'في هذا المشروع ستشكّل مجموعة مع زملائك للبحث في شبكة الإنترنت العالمية عن معلومات حول موضوعات مثل: التقنيات الحديثة واستخداماتها في التعليم، أو الاستخدام المفرط لجهاز الحاسب الآلي، أو السلامة المرورية وأهميتها في الحد من الحوادث والإصابات لمرتادي الطرق، أو أي موضوع آخر تراه مع معلمك مناسبًا. (ص ٣٦٨)',
  info,
  steps: [
    { t: '<b>أثناء البحث عبر الإنترنت</b> كن مفكرًا ناقدًا، وتحقق مما إذا كان المصدر الذي تستخدمه موثوقًا. وسجّل في «المفكرة» أهم المعلومات التي جمعتها. (ص ٣٦٨)', app: 'browser', target: '#brGo',
      hint: 'ابحث عن «السلامة المرورية» وقارن بين المواقع: ادخل على الموقعين الموثوقين، ولا تعتمد على المدونة التي بلا مصدر. ثم دوّن في المفكرة ٣ معلومات مع المصدر.',
      checks: [['زرتَ موقعين موثوقين على الأقل', I => I.B.visitedGood >= 2, 0, I => ` (${AR(Math.min(2, I.B.visitedGood))} من ٢)`], ['لم تعتمد على موقع غير موثوق', I => I.B.visitedBad === 0], ['دوّنتَ في المفكرة المعلومات والمصدر (٢٥ كلمة فأكثر)', I => I.noteWords >= 25 && /(المصدر|المصادر)/.test(I.notes)]] },
    { t: '<b>أنشئ استبانة باستخدام مايكروسوفت وورد</b> لجمع معلومات تتعلق بموضوع بحثك. (ص ٣٦٨)', app: 'word', target: '.ed',
      hint: 'اكتب عنوان الاستبانة ثم ٤ أسئلة على الأقل (كل سؤال ينتهي بعلامة ؟) وتحت كل سؤال خيارات بمربعات اختيار (من «إدراج ← رمز» اختر ☐). احفظ الملف باسم مناسب.',
      checks: [['كتبتَ عنوانًا و٤ أسئلة على الأقل', I => I.qMarks >= 4 && I.W.blocks >= 5, 0, I => ` (${AR(Math.min(4, I.qMarks))} من ٤ أسئلة)`], ['أضفتَ مربعات اختيار (٨ على الأقل)', I => I.W.checks >= 8, 0, I => ` (${AR(Math.min(8, I.W.checks))} من ٨)`], ['حفظتَ الاستبانة باسم مناسب', I => I.wordSaved >= 1]] },
    { t: '<b>اكتب المعلومات في مايكروسوفت إكسل</b> بعد توزيع الاستبانات على زملائك: أنشئ جدول بيانات يحتوي على بيانات يمكن تحديدها من قائمة باستخدام <b>التحقق من صحة البيانات</b>. (ص ٣٦٨)', app: 'sheet', target: '#xDv', tab: 'data',
      hint: 'اكتب في الصف الأول: الطالب، السؤال ١، السؤال ٢…، ثم ٦ استجابات على الأقل. حدّد عمود إجابات السؤال ١ ثم «بيانات ← التحقق من صحة البيانات ← قائمة» واكتب الخيارات مفصولة بفاصلة (مثل: دائمًا،أحيانًا،أبدًا). جرّب كتابة قيمة خارج القائمة لترى الرفض.',
      checks: [['كتبتَ صف عناوين وتحته ٦ استجابات على الأقل', I => I.hdr && I.txt >= 10], ['أنشأتَ قاعدة تحقق من نوع «قائمة» بخيارين فأكثر', I => I.dv], ['كل الإجابات في الخلايا المقيَّدة من القائمة (٤ فأكثر)', I => I.dvFilled >= 4 && I.dvOk === I.dvFilled, 0, I => ` (${AR(I.dvOk)} من ${AR(I.dvFilled)})`]] },
    { t: '<b>اقفل الخلايا التي تريد حمايتها من التعديل.</b> (ص ٣٦٨)', app: 'sheet', target: '#xProt', tab: 'review',
      hint: 'حدّد خلايا الإجابات وألغِ قفلها («الصفحة الرئيسية ← قفل الخلية»)، ثم من «مراجعة ← حماية الورقة» اكتب كلمة مرور. بذلك تبقى العناوين محمية ويمكن تعبئة الإجابات فقط.',
      checks: [['حمَيتَ الورقة', I => I.prot], ['أبقيتَ خلايا الإجابات غير مقفلة (٣ فأكثر)', I => I.unl >= 3], ['العناوين مقفلة ومحمية', I => I.hdrLocked]] },
    { t: '<b>في النهاية، أنشئ عرضًا تقديميًّا</b> باستخدام مايكروسوفت باوربوينت لإظهار استنتاجاتك للمجموعات الأخرى. (ص ٣٦٨)', app: 'slides', target: '#sChart', tab: 'insert',
      hint: 'اصنع ٤ شرائح: العنوان، والمشكلة، ونتائج الاستبانة (مع مخطط من «إدراج ← مخطط»)، والاستنتاج. ثم شغّل العرض واحفظه.',
      checks: [['أنشأتَ ٤ شرائح على الأقل لكل منها عنوان', I => I.nSl >= 4 && I.slTitles >= 4, 0, I => ` (${AR(I.nSl)} شرائح)`], ['كتبتَ محتوى في ٣ شرائح على الأقل (٥ كلمات فأكثر)', I => I.slWords >= 3], ['أدرجتَ مخططًا يعرض نتائج الاستبانة', I => I.slCharts >= 1], ['شغّلتَ العرض وحفظتَه باسم مناسب', I => I.slShown && I.slDoc]] },
    { t: '<b>أثناء عملك، حاول التعاون مع زملائك</b> في المجموعة باستخدام أدوات الاتصال التي تعلمتها، مثل المكالمات الجماعية ومشاركة الملفات. (ص ٣٦٨) — <b>إثراء:</b> احسب نتائج الاستبانة بدالة COUNTIF لتغذّي المخطط.', app: 'sheet', target: '#xFnL', tab: 'formulas', optional: 1,
      hint: 'اكتب <b dir="ltr">=COUNTIF(B2:B7,"دائمًا")</b> لكل خيار (٢ على الأقل).',
      checks: [['حسبتَ عدد كل خيار بدالة COUNTIF (٢ فأكثر)', I => I.countif >= 2, 1]] },
  ],
});
})();
