/* مشروع: بايثون — الصف الأول المتوسط، الفصل الأول، الوحدة الرابعة «البرمجة مع بايثون» (ص ١٦١) */
(function () {
const { AR } = LAB, PYC = I => (I.py && I.py.cache && I.py.cache.inst) || {};
const nums = s => ((s || '').match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
const CASES = [['2000', '500'], ['3000', '900']];
async function verify(P) {
  const best = { reads: false, conv: false, total: false, down: false, inst: false, labels: false, fn: false, prints: 0, any: false };
  const score = r => +r.reads + r.conv + r.total + r.down + r.inst + r.labels;
  for (const f of P.pyFiles()) {
    const code = f.text || ''; if (!code.trim()) continue;
    const r = { reads: true, conv: /(int|float|eval)\s*\(/.test(code), total: true, down: true, inst: true, labels: false, fn: /^\s*def\s+\w+\s*\(/m.test(code), prints: (code.match(/\bprint\s*\(/g) || []).length, any: true };
    for (const c of CASES) {
      const t = await P.runTest(code, c);
      if (!t.ok || t.consumed < 1) { r.reads = r.reads && t.consumed >= 1; r.total = r.down = r.inst = false; if (!t.ok) r.conv = false; continue; }
      const total = c.slice(0, t.consumed).reduce((a, b) => a + +b, 0), o = nums(t.out.replace(/\d+(?:\.\d+)?\n/g, m => (c.includes(m.trim()) ? '' : m)));
      const has = x => o.some(n => Math.abs(n - x) < 0.02);
      r.total = r.total && has(total); r.down = r.down && has(total * 0.3); r.inst = r.inst && has(total * 0.7 / 6);
    }
    r.labels = r.prints >= 3;
    if (score(r) >= score(best)) Object.assign(best, r);
  }
  return best;
}
LAB.registerProject('g7s1u4', {
  g: 7, s: 1, u: 4, unit: 'الوحدة الرابعة: البرمجة مع بايثون', title: 'مشروع الوحدة: بيع الأجهزة الإلكترونية المستعملة بالتقسيط', page: 161, pages: [161],
  apps: ['python', 'notes', 'explorer'],
  intro: 'فكرتَ مع زميلك بإنشاء مشروع صغير لجمع وبيع الأجهزة الإلكترونية المستعملة وملحقاتها. طريقة السداد: <b>دفع ٣٠٪ من المبلغ مقدّمًا والباقي على ٦ أقساط متساوية</b>. صمّم خوارزمية ومخططًا انسيابيًّا، واكتب مقطعًا برمجيًّا في بايثون ينفّذ ذلك. (ص ١٦١)',
  onStart() { LAB.python.reset(); LAB.python.watch('inst', verify); },
  info() { const i = LAB.python.info(); return { py: i, notes: LAB.st('notes', '') }; },
  steps: [
    { t: '<b>صمّم الخوارزمية والمخطط الانسيابي:</b> اكتب في «المفكرة» خطوات الخوارزمية (ما يُقرأ، ما يُحسب، ما يُعرض)، وصِف المخطط الانسيابي.', app: 'notes', show: '[data-app="notes"]',
      hint: 'افتح «المفكرة» واكتب كل خطوة في سطر، مثل: ١. قراءة سعر الجهاز ٢. قراءة سعر الملحقات ٣. التكلفة الإجمالية = مجموعهما … (٤ أسطر على الأقل).',
      checks: [['كتبتَ الخوارزمية في المفكرة (٤ أسطر على الأقل)', I => I.notes.split('\n').filter(x => x.trim().length > 3).length >= 4, 0, I => ` (${AR(I.notes.split('\n').filter(x => x.trim().length > 3).length)} أسطر)`]] },
    { t: '<b>قراءة سعر الجهاز الإلكتروني وملحقاته</b> من المستخدم.', app: 'python', target: '#pyRun',
      hint: 'افتح PyCharm واكتب في main.py مثلًا: <code>device = float(input("سعر الجهاز: "))</code> ثم سعر الملحقات بالطريقة نفسها. استعمل float أو int لتحويل النص إلى رقم.',
      checks: [['برنامجك يطلب السعر من المستخدم بالدالة input()', I => PYC(I).reads], ['يحوّل المدخل إلى رقم (int أو float) ويعمل دون أخطاء', I => PYC(I).conv && PYC(I).reads]] },
    { t: '<b>احسب واعرض:</b> التكلفة الإجمالية، والمبلغ الواجب دفعه مقدّمًا (٣٠٪)، وقيمة كل قسط (الباقي ÷ ٦).', app: 'python', target: '#pyRun',
      hint: 'مثال: <code>total = device + acc</code> ثم <code>down = total * 0.30</code> ثم <code>inst = (total - down) / 6</code> واعرضها بـ print(). يُختبر برنامجك بأرقام مختلفة.',
      checks: [['التكلفة الإجمالية صحيحة لأي مدخلات', I => PYC(I).total], ['المبلغ المقدّم (٣٠٪) صحيح لأي مدخلات', I => PYC(I).down], ['قيمة القسط الواحد صحيحة لأي مدخلات', I => PYC(I).inst]] },
    { t: '<b>تأكد من أن المقطع البرمجي يتبع الخطوات</b> وفقًا للمخطط الانسيابي: قراءة ثم حساب ثم عرض.', app: 'python', target: '#pyRun',
      hint: 'يجب أن يعرض برنامجك ثلاث نتائج على الأقل بعبارات واضحة، مثل: <code>print("التكلفة الإجمالية:", total)</code>.',
      checks: [['عرض النتائج بثلاث عبارات print() على الأقل', I => PYC(I).labels], ['الخوارزمية في المفكرة تحتوي على كلمة «قسط» أو «مقدم»', I => /قسط|أقساط|مقدم|مقدّم/.test(I.notes)]] },
    { t: '<b>اختبر مقطعك البرمجي:</b> شغّله بقيم من اختيارك، ثم أجرِ العمليات الحسابية على الورق (في المفكرة) بنفس القيم وقارن بين النتيجتين.', app: 'python', target: '#pyRun',
      hint: 'اضغط ▶ Run، اكتب القيمتين في نافذة Run، ثم احسب بنفسك في المفكرة: اكتب أرقام الناتج نفسها (التكلفة، المقدّم، القسط) لتقارنها.',
      checks: [['شغّلت البرنامج في PyCharm بنجاح', I => I.py.okRuns > 0], ['كتبتَ في المفكرة نتائج حسابك التي تطابق ناتج البرنامج', I => { const o = nums(I.py.lastOut), n = nums(I.notes); return I.py.okRuns > 0 && o.filter(x => n.some(y => Math.abs(x - y) < 0.02)).length >= 3; }]] },
    { t: '<b>إثراء:</b> ضع الحساب داخل <b>دالة</b> (def) واستدعها من برنامجك.', app: 'python', target: '#pyRun', optional: 1,
      hint: 'مثل: <code>def installment(total):</code> ثم <code>return …</code>. تبقى النتائج صحيحة.',
      checks: [['عرّفتَ دالة بـ def وما زال البرنامج يحسب صحيحًا', I => PYC(I).fn && PYC(I).inst && PYC(I).total, 1]] },
  ],
});
})();
