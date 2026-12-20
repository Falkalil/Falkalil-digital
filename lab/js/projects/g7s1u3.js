/* مشروع: الوظائف المستقبلية — الصف الأول المتوسط، الفصل الأول، الوحدة الثالثة «التنسيق المتقدم والدوال» (ص ١١٧) */
(function () {
const { AR, wordsOf } = LAB;
const S0 = LAB.sheet, NOTE = '<p style="font-size:12px;color:#8a6d00;background:#fff8e1;padding:6px 8px;border-radius:6px">محتوى تدريبي مختصر لأغراض المعمل.</p>';
const mk = (url, title, name, kw, desc, html) => ({ url, title, name, kind: 'encyclopedia', trust: 'good', hdr: '#15445a', ic: '💼', updated: '١٤٤٨/٠٧/١٠ هـ', kw, desc, html: html + '<div class="br-ft">المصدر: ' + name + '</div>' });
const W = {
  shortcuts: [['دليل الوظائف', 'www.jobs-guide.org']],
  sites: [
    mk('www.jobs-guide.org', 'دليل الوظائف في المملكة — مزايا وعيوب ورواتب', 'دليل الوظائف (موقع تدريبي)', 'الوظائف مزايا عيوب راتب الراتب السنوي معلم طبيب مهندس مبرمج طيار صيدلي محاسب', 'مزايا وعيوب وتقدير الرواتب السنوية لوظائف مختلفة.',
      `<h1>دليل الوظائف في المملكة</h1>${NOTE}<table border="1" cellpadding="6" style="border-collapse:collapse;width:100%"><tr><th>الوظيفة</th><th>الميزات</th><th>العيوب</th><th>الراتب السنوي التقريبي (ريال)</th></tr><tr><td>معلم</td><td>إجازات طويلة، أثر اجتماعي كبير</td><td>ضغط التصحيح والتحضير</td><td>٧٢٬٠٠٠</td></tr><tr><td>طبيب</td><td>مكانة عالية، دخل مرتفع</td><td>ساعات عمل طويلة</td><td>٢٤٠٬٠٠٠</td></tr><tr><td>مهندس</td><td>مشاريع متنوعة، فرص ترقٍّ</td><td>العمل الميداني أحيانًا</td><td>١٣٢٬٠٠٠</td></tr><tr><td>مبرمج</td><td>عمل عن بُعد، طلب كبير</td><td>الجلوس الطويل</td><td>١٤٤٬٠٠٠</td></tr><tr><td>طيار</td><td>سفر وتنقل، راتب مرتفع</td><td>بُعد عن الأسرة</td><td>٣٠٠٬٠٠٠</td></tr><tr><td>محاسب</td><td>استقرار وظيفي</td><td>ضغط نهاية العام</td><td>٩٦٬٠٠٠</td></tr></table><p>الأرقام تقريبية لأغراض التدريب.</p>`),
  ],
};
const KEYS = [/الاسم الأول/, /(الأخير|العائلة)/, /الوظيف/, /الميز/, /العيب|العيوب/, /الراتب/];
function info() {
  const B = LAB.browser.info(), si = S0.util.main(), cs = S0.cells(si), txt = cs.filter(x => !x.formula && typeof x.val === 'string');
  const rows = {}; txt.forEach(x => (rows[x.r] = rows[x.r] || []).push(x));
  let hr = null, best = 0; Object.keys(rows).forEach(r => { const n = KEYS.filter(k => rows[r].some(x => k.test(x.val))).length; if (n > best) { best = n; hr = +r; } });
  const col = k => { if (hr == null) return null; const x = rows[hr].find(y => k.test(y.val)); return x ? x.c : null; };
  const sc = col(KEYS[5]), pc = col(KEYS[3]), cc = col(KEYS[4]), nc = col(KEYS[0]);
  const below = c => c == null ? [] : cs.filter(x => x.c === c && x.r > hr && !x.formula && x.raw !== '');
  const sal = below(sc).filter(x => x.num), salaries = sal.map(x => x.val);
  const avg = salaries.length ? salaries.reduce((a, b) => a + b, 0) / salaries.length : 0, above = salaries.filter(v => v > avg + 1e-9).length;
  const F = S0.formulas(si), fx = f => F.filter(x => x.fns.includes(f) && x.ok);
  const concat = F.filter(x => (x.fns.includes('CONCAT') || x.fns.includes('CONCATENATE')) && x.ok && typeof x.val === 'string' && x.val.length > 3 && x.refs.length >= 2);
  const avgF = fx('AVERAGE').some(x => x.num && Math.abs(x.val - avg) < 0.01 && salaries.length >= 3);
  const cnt = F.some(x => x.ok && (x.fns.includes('COUNTIF') || x.fns.includes('COUNT') || x.fns.includes('COUNTIFS')) && x.num && x.val === above && above >= 1);
  const now = F.filter(x => x.fns.includes('NOW') && x.ok);
  const nowTop = now.some(x => hr != null && x.r < hr), nowFmt = now.some(x => ['date', 'datel'].includes(x.fmt.nf));
  const sheets = S0.sheets(), icons = S0.objs(si).filter(o => o.kind === 'icon').length;
  return { B, hdr: best, rows: sal.length, salaries, pros: below(pc).length, cons: below(cc).length, names: below(nc).length, cur: sal.length >= 3 && sal.every(x => x.fmt.nf === 'cur'), concat: concat.length, avgF, cnt, above, nowTop, nowFmt, now: now.length,
    nSheets: sheets.length, renamed: sheets.some(s => !S0.util.defaultName(s.name)), sAdd: !!LAB.seen['sheet:add'], sRen: !!LAB.seen['sheet:rename'], sDel: !!LAB.seen['sheet:del'], icons, len: fx('LEN').length, notes: LAB.st('notes', ''), nameOk: !!S0.doc() && !/^مصنف\d*$/.test(S0.doc().name), saved: S0.saved() };
}
LAB.registerProject('g7s1u3', {
  g: 7, s: 1, u: 3, unit: 'الوحدة الثالثة: التنسيق المتقدم والدوال', title: 'مشروع الوحدة: الوظائف التي أرغب فيها', page: 117, pages: [117, 118],
  apps: ['sheet', 'browser', 'notes', 'explorer'],
  web: W,
  intro: 'تعاون مع مجموعة من زملائك للبحث عن الوظائف المحتملة التي ترغب في الحصول عليها بعد الانتهاء من تعليمك الدراسي، ثم نظّم نتائج بحثكم في جدول بيانات في مايكروسوفت إكسل. (ص ١١٧)',
  info,
  steps: [
    { t: '<b>افتحوا مايكروسوفت إكسل وأنشئوا جدولًا</b> يحتوي في كل عمود على: الاسم الأول، الاسم الأخير، الوظيفة المطلوبة، الميزات، العيوب، الراتب السنوي. (ص ١١٧)', app: 'sheet', target: '#xNb',
      hint: 'اكتب العناوين الستة في الصف الأول (أو الثاني إن أردت ترك صف علوي لدالة التاريخ لاحقًا) بالترتيب نفسه، وغمّقها.',
      checks: [['كتبتَ عناوين الأعمدة الستة (٥ منها على الأقل بأسمائها)', I => I.hdr >= 5, 0, I => ` (${AR(I.hdr)} من ٦)`]] },
    { t: '<b>يجب على كل عضو في الفريق</b> كتابة اسمه الأول واسمه الأخير والوظيفة التي يرغب في الحصول عليها. ثم <b>ابحثوا</b> بمساعدة معلمكم في الإنترنت عن ميزتين على الأقل وعيبين لكل وظيفة، إضافة إلى تقدير راتبها السنوي في المملكة، واملؤوا الجدول بنتائج بحثكم. (ص ١١٧)', app: 'browser', target: '#brGo',
      hint: 'افتح «المتصفح» وابحث عن «الوظائف مزايا وعيوب رواتب» وادخل على موقع موثوق، ثم أدخل ثلاث وظائف (٣ صفوف) على الأقل بما فيها من ميزات وعيوب ورواتب.',
      checks: [['زرتَ موقعًا موثوقًا للبحث عن الوظائف', I => I.B.visitedGood >= 1], ['ملأتَ ٣ صفوف على الأقل بالأسماء والميزات والعيوب', I => I.names >= 3 && I.pros >= 3 && I.cons >= 3], ['أدخلتَ ٣ رواتب سنوية رقمية على الأقل', I => I.rows >= 3, 0, I => ` (${AR(Math.min(3, I.rows))} من ٣)`]] },
    { t: '<b>طبّقوا تنسيق العملة (Currency format)</b> في خلايا الرواتب. (ص ١١٧)', app: 'sheet', target: '#xNf', tab: 'home',
      hint: 'حدّد خلايا الرواتب ثم من «الصفحة الرئيسية» افتح قائمة تنسيق الأرقام واختر «عملة».',
      checks: [['طبّقتَ تنسيق العملة على كل خلايا الرواتب', I => I.cur]] },
    { t: '<b>أضيفوا عمودًا جديدًا</b> في الجدول واستخدموا دالة <b dir="ltr">CONCAT</b> لإظهار الميزة والعيب الأكثر أهمية في رأيك. (ص ١١٧)', app: 'sheet', target: '#xFnL', tab: 'formulas',
      hint: 'في عمود جديد اكتب مثلًا <b dir="ltr">=CONCAT(D2," - ",E2)</b> ثم اسحب المقبض لتعميمها على بقية الصفوف.',
      checks: [['استعملتَ CONCAT في عمود جديد على ٢ من الصفوف على الأقل', I => I.concat >= 2, 0, I => ` (${AR(Math.min(2, I.concat))} من ٢)`]] },
    { t: '<b>احسبوا متوسط الرواتب</b> المذكورة في الجدول، واستخدموا دالة <b dir="ltr">COUNT</b> لإظهار عدد الأعضاء الذين اختاروا وظائف ذات رواتب أعلى من المتوسط. (ص ١١٧)', app: 'sheet', target: '#xSum', tab: 'formulas',
      hint: 'اكتب <b dir="ltr">=AVERAGE(F2:F4)</b> للمتوسط، ثم احسب العدد الأعلى منه بـ <b dir="ltr">=COUNTIF(F2:F4,"&gt;"&amp;F6)</b> (حيث F6 خلية المتوسط).',
      checks: [['حسبتَ المتوسط بدالة AVERAGE وقيمته صحيحة', I => I.avgF], ['حسبتَ عدد الرواتب الأعلى من المتوسط وقيمته صحيحة', I => I.cnt, 0, I => ` (المطلوب ${AR(I.above)})`]] },
    { t: '<b>أدرجوا الدالة NOW</b> في الجزء العلوي من جدول البيانات، ثم <b>طبّقوا تنسيق التاريخ المناسب</b> في القيمة التي تم إرجاعها. (ص ١١٧)', app: 'sheet', target: '#xNf', tab: 'home',
      hint: 'في خلية أعلى صف العناوين اكتب <b dir="ltr">=NOW()</b> ثم اختر من تنسيق الأرقام «تاريخ» أو «تاريخ طويل».',
      checks: [['أدرجتَ NOW() فوق صف العناوين', I => I.nowTop], ['طبّقتَ تنسيق التاريخ على قيمتها', I => I.nowFmt]] },
    { t: '<b>أدرجوا الأيقونات</b> وتعاملوا مع <b>أوراق العمل</b> (إدراج ورقة جديدة وإعادة تسميتها وحذف ورقة). (ص ١١٨)', app: 'sheet', target: '#xIcons', tab: 'insert',
      hint: 'من «إدراج ← أيقونات» اختر أيقونة. وبزر «+» بجانب أسماء الأوراق أضف ورقة، وبالنقر المزدوج على اسمها أعد تسميتها (مثل: نتائج). لحذف ورقة اضغط 🗑 في تبويبها.',
      checks: [['أدرجتَ أيقونة', I => I.icons >= 1], ['أضفتَ ورقة عمل جديدة', I => I.sAdd || I.nSheets >= 2], ['أعدتَ تسمية ورقة', I => I.sRen && I.renamed], ['حذفتَ ورقة عمل (اختياري)', I => I.sDel, 1]] },
    { t: '<b>اعرضوا أمام زملائكم</b> نتائج بحثكم ورأيكم في رغبتكم بالحصول على الوظيفة نفسها، وإن تغيّرت رغبتكم فاذكروا الأسباب. (ص ١١٧)', app: 'notes', show: '[data-app="notes"]',
      hint: 'اكتب في «المفكرة» رأيك في وظيفتك المختارة وهل تغيّرت رغبتك ولماذا (٢٥ كلمة فأكثر)، ثم احفظ المصنف باسم مناسب من «ملف ← حفظ».',
      checks: [['كتبتَ رأيك وأسباب تغيّر رغبتك أو ثباتها (٢٥ كلمة فأكثر)', I => wordsOf(I.notes) >= 25], ['حفظتَ المصنف باسم مناسب', I => I.nameOk && I.saved]] },
    { t: '<b>إثراء:</b> استخدم دالة النص <b dir="ltr">LEN</b> لمعرفة عدد أحرف أطول ميزة كتبتها (جدول المهارات ص ١١٨).', app: 'sheet', target: '#xFnL', tab: 'formulas', optional: 1,
      hint: 'اكتب <b dir="ltr">=LEN(D2)</b> ثم اسحبها لأسفل.',
      checks: [['استعملتَ LEN بنجاح', I => I.len >= 1, 1]] },
  ],
});
})();
