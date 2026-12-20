/* مشروع: بايثون — الصف الثاني المتوسط، الفصل الأول، الوحدة الثالثة «البرمجة مع بايثون» (ص ١٨٣) */
(function () {
const { AR } = LAB, PYC = I => (I.py && I.py.cache && I.py.cache.hg) || {};
const rowsA = w => { const r = []; for (let k = w; k >= 1; k -= 2) r.push(k); for (let k = 3; k <= w; k += 2) r.push(k); return r; };
const norm = s => s.split('\n').map(x => x.replace(/\s+$/, '')).filter(x => x.length);
const stars = l => l.filter(x => /^\s*\*+$/.test(x));
const exact = (out, w) => { const o = norm(out), e = rowsA(w).map(k => ' '.repeat((w - k) / 2) + '*'.repeat(k)); return o.length >= e.length && o.slice(o.length - e.length).join('\n') === e.join('\n'); };
const cnt = (out, w) => { const o = stars(norm(out)).map(x => x.trim().length), r = rowsA(w), m = (r.length - 1) / 2; return { top: o.length >= m + 1 && r.slice(0, m + 1).every((k, i) => o[i] === k), bot: o.length >= m + 1 && r.slice(m).every((k, i) => o[o.length - (m + 1) + i] === k), all: o.join() === r.join() }; };
const W = n => [n, 2 * n - 1]; /* تفسيران لحجم الساعة: العرض الأكبر = n أو ٢n−١ */
function fnBlock(code) {
  const L = code.split('\n'); const i = L.findIndex(x => /^def\s+\w+\s*\(/.test(x)); if (i < 0) return null;
  const m = L[i].match(/^def\s+(\w+)\s*\(([^)]*)\)/); let j = i + 1; while (j < L.length && (!L[j].trim() || /^\s/.test(L[j]))) j++;
  return { name: m[1], params: m[2].split(',').filter(x => x.trim()).length, src: L.slice(i, j).join('\n'), calls: L.slice(j).some(x => new RegExp('^\\s*(?:print\\s*\\()?\\s*' + m[1] + '\\s*\\(').test(x)) || L.slice(j).some(x => /^\S/.test(x) && x.includes(m[1] + '('))};
}
async function verify(P) {
  const best = { def: false, fors: false, top: false, bot: false, input: false, call: false, full5: false, full9: false, opt: false, score: -1 };
  for (const f of P.pyFiles()) {
    const code = f.text || ''; if (!code.trim()) continue;
    const r = { def: false, fors: /\bfor\b/.test(code), top: false, bot: false, input: false, call: false, full5: false, full9: false, opt: false };
    const b = fnBlock(code);
    if (b && b.params >= 1) {
      r.def = true; let t = await P.runTest(b.src + '\n' + b.name + '(5)', []); if (!t.ok) t = await P.runTest(b.src + '\n' + b.name + '(5, "*")', []);
      if (t.ok) { const a = cnt(t.out, 5), c = cnt(t.out, 9); r.top = a.top || c.top; r.bot = a.bot || c.bot; }
    }
    const t5 = await P.runTest(code, ['5', '*']), t9 = await P.runTest(code, ['9', '*']);
    r.input = t5.consumed >= 1 && /int\s*\(/.test(code); r.call = !!(b && b.calls) && t5.ok;
    r.full5 = t5.ok && W(5).some(w => exact(t5.out, w)); r.full9 = t9.ok && W(9).some(w => exact(t9.out, w));
    const to = await P.runTest(code, ['5', '#']); r.opt = to.ok && to.consumed >= 2 && norm(to.out).filter(x => /^\s*#+$/.test(x)).length >= 5 && !norm(to.out).some(x => /^\s*\*+$/.test(x));
    const sc = Object.values(r).filter(Boolean).length; if (sc > best.score) Object.assign(best, r, { score: sc });
  }
  return best;
}
LAB.registerProject('g8s1u3', {
  g: 8, s: 1, u: 3, unit: 'الوحدة الثالثة: البرمجة مع بايثون', title: 'مشروع الوحدة: نمط الساعة الرملية بالنجوم', page: 183, pages: [183],
  apps: ['python', 'notes', 'explorer'],
  intro: 'أنشئ <b>دالة</b> بايثون تصمّم <b>نمط الساعة الرملية</b> باستخدام النجوم، ويُعطى حجم الساعة كمدخل في المقطع الرئيس. النمط من نموذجين: هرم يشير للأسفل وهرم يشير للأعلى، وبجمعهما تنشئ الساعة الرملية. (ص ١٨٣)',
  onStart() { LAB.python.reset(); LAB.python.watch('hg', verify); },
  info() { return { py: LAB.python.info() }; },
  steps: [
    { t: '<b>أنشئ دالة</b> تأخذ رقمًا كإدخال ثم ترسم النمط — <b>(أ)</b> استخدم حلقات <b>for</b> لرسم نمط هرم يشير للأسفل.', app: 'python', target: '#pyNewPy',
      hint: 'في PyCharm اكتب: <code>def hourglass(n):</code> ثم حلقة <code>for i in range(...)</code> تطبع <code>" " * i + "*" * (n - 2*i)</code>. الحجم ٥ يعني أعرض صف فيه ٥ نجوم.',
      checks: [['عرّفتَ دالة بـ def لها معامل (رقم)', I => PYC(I).def], ['تستعمل حلقات for', I => PYC(I).fors], ['الدالة ترسم هرمًا يشير للأسفل (عدد النجوم يتناقص حتى نجمة واحدة)', I => PYC(I).top]] },
    { t: '<b>(ب)</b> استخدم حلقات <b>for</b> من أجل رسم نمط هرم يشير للأعلى (بعد الأول مباشرة) لتكتمل الساعة الرملية.', app: 'python', target: '#pyRun',
      hint: 'أضف حلقة for ثانية داخل الدالة تبدأ من ٣ نجوم وتزيد بمقدار ٢ حتى الحجم المطلوب (النجمة الوسطى تُرسم مرة واحدة فقط).',
      checks: [['الدالة ترسم الهرم الثاني (من نجمة واحدة صعودًا إلى الحجم)', I => PYC(I).bot]] },
    { t: '<b>أنشئ مقطعًا برمجيًّا بلغة بايثون:</b> اطلب من المستخدم إعطاء رقم صحيح (حجم الساعة الرملية).', app: 'python', target: '#pyRun',
      hint: 'خارج الدالة اكتب: <code>size = int(input("أدخل حجم الساعة الرملية: "))</code>.',
      checks: [['يطلب البرنامج رقمًا بـ input() ويحوّله إلى عدد صحيح int()', I => PYC(I).input]] },
    { t: '<b>استدعِ الدالة</b> لإنشاء النمط.', app: 'python', target: '#pyRun',
      hint: 'بعد قراءة الحجم اكتب في سطر جديد بلا مسافة بادئة: <code>hourglass(size)</code>. تُختبر الساعة بحجمين مختلفين (٥ و٩).',
      checks: [['استدعيتَ الدالة في المقطع الرئيس', I => PYC(I).call], ['الساعة الرملية كاملة ومتناسقة للحجم ٥ (مع المسافات)', I => PYC(I).full5], ['الساعة الرملية صحيحة للحجم ٩ أيضًا', I => PYC(I).full9]] },
    { t: '<b>شغّل المقطع البرمجي</b> وتحقق من صحته وعدم وجود أخطاء.', app: 'python', target: '#pyRun',
      hint: 'اضغط ▶ Run في PyCharm واكتب الحجم (مثل ٩) في نافذة Run ثم Enter. يجب أن تظهر الساعة الرملية ولا تظهر رسالة خطأ حمراء.',
      checks: [['شغّلتَ البرنامج في PyCharm بلا أخطاء', I => I.py.okRuns > 0 && I.py.ok], ['ظهرت الساعة الرملية في نافذة Run', I => I.py.lastOut.split('\n').filter(x => /^\s*\*+\s*$/.test(x)).length >= 3]] },
    { t: '<b>إثراء:</b> اجعل المستخدم يختار <b>الرمز</b> المستعمل في الرسم (مثل # بدل *) بإدخال ثانٍ.', app: 'python', target: '#pyRun', optional: 1,
      hint: 'أضف معاملًا ثانيًا للدالة <code>def hourglass(n, ch):</code> واستعمل <code>ch * k</code>، واقرأ الرمز بـ input().',
      checks: [['يرسم البرنامج الساعة بالرمز الذي يدخله المستخدم', I => PYC(I).opt, 1]] },
  ],
});
})();
