/* مشروع: طلب أجهزة معمل الحاسب — الصف الثاني المتوسط، الفصل الثاني، الوحدة الثانية «تحليل البيانات» (ص ٢٦٨) */
(function () {
const { AR, wordsOf } = LAB;
const S0 = LAB.sheet, NOTE = '<p style="font-size:12px;color:#8a6d00;background:#fff8e1;padding:6px 8px;border-radius:6px">أسعار تقريبية لأغراض التدريب في المعمل.</p>';
const row = (n, code, p) => `<tr><td>${n}-${code}</td><td>${p}</td></tr>`;
const mk = (url, title, name, kw, desc, html) => ({ url, title, name, kind: 'news', trust: 'good', hdr: '#15445a', ic: '🛒', updated: '١٤٤٨/٠٧/١٠ هـ', kw, desc, html: html + '<div class="br-ft">المصدر: ' + name + '</div>' });
const W = {
  shortcuts: [['متجر التقنية', 'www.tech-store.com.sa/lab']],
  sites: [
    mk('www.tech-store.com.sa/lab', 'أجهزة الحاسب والأجهزة الملحقة لمعامل الحاسب — متجر التقنية', 'متجر التقنية (موقع تدريبي)', 'أجهزة الحاسب الأجهزة الملحقة معمل الحاسب شاشة طابعة راوتر لوحة مفاتيح ماوس أسعار طلب شراء الضمان', 'أسعار أجهزة الحاسب والأجهزة الملحقة ورموز المنتجات.',
      `<h1>أجهزة معمل الحاسب</h1>${NOTE}<table border="1" cellpadding="6" style="border-collapse:collapse;width:100%"><tr><th>اسم المنتج - الرمز</th><th>السعر (ريال)</th></tr>${row('حاسب مكتبي', 'DX100', '٢٬٥٠٠')}${row('شاشة ٢٤ بوصة', 'MN240', '٦٠٠')}${row('طابعة ليزر', 'PR550', '٩٠٠')}${row('لوحة مفاتيح', 'KB010', '٦٠')}${row('ماوس', 'MS005', '٤٠')}${row('راوتر', 'RT300', '٣٥٠')}</table><p>خصم الكميات: ١٠٪ فأكثر عند طلب ٢٠ قطعة. الضمان لمدة سنتين من تاريخ الشراء.</p>`),
  ],
};
const N = (x, y) => Math.abs(x - y) < 0.011;
function info() {
  const B = LAB.browser.info(), si = S0.util.main(), cs = S0.cells(si), notes = LAB.st('notes', ''), F = S0.formulas(si);
  const byRow = {}; cs.forEach(x => (byRow[x.r] = byRow[x.r] || []).push(x));
  let calc = 0, totals = [], codes = 0, dates = 0, dayF = 0, monF = 0, yrF = 0;
  Object.values(byRow).forEach(cells => {
    const K = cells.filter(x => !x.formula && x.num && !(x.fmt.nf === 'date' || x.fmt.nf === 'datel') && x.val < 30000).map(x => x.val), fv = cells.filter(x => x.formula && x.num && !x.err).map(x => x.val);
    if (K.length < 3 || fv.length < 2) return;
    const perms = []; K.forEach((a, i) => K.forEach((b, j) => K.forEach((c, k) => { if (i !== j && j !== k && i !== k) perms.push([a, b, c]); })));
    const fin = perms.some(([a, b]) => fv.some(v => N(v, a - b) || N(v, a * (1 - b)) || N(v, a * (1 - b / 100))));
    const tot = perms.flatMap(([a, b, c]) => [(a - b) * c, a * (1 - b) * c, a * (1 - b / 100) * c]).concat(perms.flatMap(([a, b, c]) => fv.map(f => f * c)));
    const tv = fv.find(v => tot.some(t => N(v, t)) && !perms.some(([a, b]) => N(v, a - b) || N(v, a * (1 - b)) || N(v, a * (1 - b / 100))));
    if (fin && tv != null) { calc++; totals.push(tv); }
  });
  const txtF = F.filter(x => x.ok && typeof x.val === 'string' && x.val.trim() && x.fns.some(f => ['SUBSTITUTE', 'LEFT', 'RIGHT', 'MID', 'REPLACE'].includes(f)));
  codes = txtF.filter(x => { const r = cs.filter(y => y.r === x.r && !y.formula && typeof y.val === 'string'); return r.length && r.every(y => y.val !== x.val); }).length;
  dates = cs.filter(x => !x.formula && x.num && ['date', 'datel'].includes(x.fmt.nf) && x.val > 40000).length;
  const fx = f => F.filter(x => x.ok && x.fns.includes(f) && x.num);
  dayF = fx('DAY').filter(x => x.val >= 1 && x.val <= 31).length; monF = fx('MONTH').filter(x => x.val >= 1 && x.val <= 12).length; yrF = fx('YEAR').filter(x => x.val >= 2000).length;
  const sumT = totals.reduce((a, b) => a + b, 0), grand = F.some(x => x.ok && x.fns.includes('SUM') && x.num && totals.length >= 3 && N(x.val, sumT));
  const dollar = F.filter(x => x.ok && /\$[A-Z]+\$?\d|[A-Z]\$\d/.test(x.raw)).length;
  return { B, notes, noteWords: wordsOf(notes), nums: S0.util.numCount(si), txt: S0.util.textCount(si), calc, grand, codes, dates, dayF, monF, yrF, dollar, valid: F.length > 0 && F.every(x => x.ok), cf: S0.sheets()[si].cf > 0 || S0.sheets()[si].spark > 0, hdr: !!S0.util.headerRow(si, 4, 3), nameOk: !!S0.doc() && !/^مصنف\d*$/.test(S0.doc().name), saved: S0.saved() };
}
LAB.registerProject('g8s2u2', {
  g: 8, s: 2, u: 2, unit: 'الوحدة الثانية: تحليل البيانات', title: 'مشروع الوحدة: طلب أجهزة معمل الحاسب الجديد', page: 268, pages: [268, 269],
  apps: ['browser', 'notes', 'sheet', 'explorer'],
  web: W,
  intro: 'كلّفك مدير المدرسة أنت وفريقك بإنشاء طلب لأجهزة الحاسب والأجهزة الملحقة لمعمل الحاسب الجديد الذي سيتم إنشاؤه في المدرسة. فكّر مع فريقك وقرّر ما يحتاجه المعمل، ثم أجرِ استطلاعًا عبر الإنترنت حول الأجهزة اللازمة، وأنشئ جدول بيانات في إكسل لإرساله إلى مدير المدرسة للموافقة عليه. (ص ٢٦٨)',
  info,
  steps: [
    { t: '<b>فكّر مع فريقك وقرّر ما يحتاجه معمل الحاسب</b>، ثم أجرِ استطلاعًا عبر الإنترنت حول أجهزة الحاسب والأجهزة الملحقة اللازمة. (ص ٢٦٨)', app: 'browser', target: '#brGo',
      hint: 'ابحث في المتصفح عن «أجهزة معمل الحاسب» وادخل على موقع المتجر، ثم دوّن في «المفكرة» الأجهزة التي اخترتها (٤ أجهزة على الأقل) وأسعارها وسبب اختيارك.',
      checks: [['زرتَ موقع متجر موثوقًا', I => I.B.visitedGood >= 1], ['دوّنتَ في المفكرة الأجهزة التي اخترتها (٢٠ كلمة فأكثر)', I => I.noteWords >= 20]] },
    { t: '<b>أنشئ جدول البيانات:</b> تكلفة العنصر، ومقدار الخصم، والعدد الذي تريد طلبه، والسعر النهائي، والسعر الإجمالي النهائي لكل منتج. (ص ٢٦٨)', app: 'sheet', target: '#xNb',
      hint: 'اكتب العناوين: المنتج، التكلفة، الخصم، العدد، السعر النهائي، الإجمالي. وأدخل ٤ منتجات على الأقل (التكلفة والخصم والعدد أرقام). مثال: التكلفة ٢٥٠٠ والخصم ١٠٠ والعدد ٢٠.',
      checks: [['كتبتَ صف عناوين و٤ صفوف بيانات على الأقل', I => I.hdr], ['أدخلتَ التكلفة والخصم والعدد لأربعة منتجات (١٢ رقمًا على الأقل)', I => I.nums >= 12, 0, I => ` (${AR(Math.min(12, I.nums))} من ١٢)`]] },
    { t: '<b>احسب السعر النهائي والسعر الإجمالي</b> لكل منتج بصيغ تستعمل مراجع الخلايا، ثم احسب <b>الإجمالي النهائي</b> للطلب كله. (ص ٢٦٨)', app: 'sheet', target: '#xSum', tab: 'formulas',
      hint: 'السعر النهائي = التكلفة − الخصم، مثل <b dir="ltr">=B2-C2</b>. والإجمالي = السعر النهائي × العدد، مثل <b dir="ltr">=E2*D2</b>. ثم اسحب المقبض لبقية الصفوف، واجمع عمود الإجمالي بـ <b dir="ltr">=SUM(F2:F5)</b>.',
      checks: [['حسبتَ السعر النهائي والإجمالي لأربعة منتجات (والقيم صحيحة)', I => I.calc >= 4, 0, I => ` (${AR(Math.min(4, I.calc))} من ٤)`], ['حسبتَ الإجمالي النهائي بدالة SUM وقيمته صحيحة', I => I.grand], ['كل الصيغ تعمل بلا أخطاء', I => I.valid]] },
    { t: '<b>أضف عمودًا يُستبدل فيه اسم المنتج برمزه</b> من المتجر الذي ستختار منه. (ص ٢٦٨)', app: 'sheet', target: '#xFnL', tab: 'formulas',
      hint: 'اسم المنتج في المتجر بالشكل «حاسب مكتبي-DX100». استعمل <b dir="ltr">=RIGHT(A2,5)</b> أو <b dir="ltr">=MID(A2,FIND("-",A2)+1,10)</b> أو <b dir="ltr">=SUBSTITUTE(A2,"حاسب مكتبي-","")</b> لاستخراج الرمز، ثم اسحبها لبقية الصفوف.',
      checks: [['استعملتَ دالة نص (RIGHT أو MID أو LEFT أو SUBSTITUTE) لاستخراج الرمز في ٣ صفوف', I => I.codes >= 3, 0, I => ` (${AR(Math.min(3, I.codes))} من ٣)`]] },
    { t: '<b>أضف تاريخ انتهاء صلاحية الضمان</b> لكل منتج، ثم افصله إلى <b>يوم وشهر وسنة</b> في أعمدة منفصلة. (ص ٢٦٨)', app: 'sheet', target: '#xNf', tab: 'home',
      hint: 'اكتب التاريخ مثل <b dir="ltr">2028/06/15</b> (يتحول إلى تاريخ)، ثم استعمل <b dir="ltr">=DAY(H2)</b> و<b dir="ltr">=MONTH(H2)</b> و<b dir="ltr">=YEAR(H2)</b> في ثلاثة أعمدة.',
      checks: [['أدخلتَ تاريخ ضمان لثلاثة منتجات (بتنسيق تاريخ)', I => I.dates >= 3, 0, I => ` (${AR(Math.min(3, I.dates))} من ٣)`], ['فصلتَ اليوم بدالة DAY', I => I.dayF >= 3], ['فصلتَ الشهر والسنة بدالتي MONTH وYEAR', I => I.monF >= 3 && I.yrF >= 3]] },
    { t: '<b>استخدم مراجع الخلايا النسبية أو المختلطة أو المطلقة عند الحاجة.</b> مثلًا احسب «السعر شاملًا الضريبة» بنسبة ١٥٪ مكتوبة في خلية واحدة ثابتة. (ص ٢٦٨)', app: 'sheet', target: '#xNb',
      hint: 'اكتب النسبة <b dir="ltr">0.15</b> في خلية (مثل K1)، ثم في عمود جديد: <b dir="ltr">=F2*(1+$K$1)</b> واسحبها لبقية الصفوف؛ علامة $ تثبّت الخلية عند النسخ.',
      checks: [['استعملتَ مرجعًا مطلقًا أو مختلطًا ($) في ٣ خلايا على الأقل', I => I.dollar >= 3, 0, I => ` (${AR(Math.min(3, I.dollar))} من ٣)`], ['الصيغ كلها سليمة', I => I.valid]] },
    { t: '<b>أرسل الجدول إلى مدير المدرسة:</b> احفظ المصنف باسم مناسب، واكتب في المفكرة خلاصة الطلب (الإجمالي النهائي وعدد المنتجات). (ص ٢٦٨)', app: 'sheet', target: '.xl-tabs .file',
      hint: 'من «ملف ← حفظ باسم» اكتب اسمًا مثل «طلب معمل الحاسب».',
      checks: [['حفظتَ المصنف باسم مناسب (غير «مصنف١»)', I => I.nameOk && I.saved]] },
    { t: '<b>إثراء:</b> لوّن بالتنسيق الشرطي الإجماليات التي تزيد على المتوسط لتبرز الأغلى للمدير.', app: 'sheet', target: '#xCf', tab: 'home', optional: 1,
      hint: 'حدّد عمود الإجمالي ثم «تنسيق شرطي» ← «أكبر من…».',
      checks: [['طبّقتَ تنسيقًا شرطيًّا', I => I.cf, 1]] },
  ],
});
})();
