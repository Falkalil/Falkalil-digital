/* مشروع: بايثون — الصف الثالث المتوسط، الفصل الأول، الوحدة الرابعة «البرمجة مع بايثون» (ص ٢١٥) */
(function () {
const { AR } = LAB, PYC = I => (I.py && I.py.cache && I.py.cache.gr) || {};
const nums = s => ((s || '').match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
const grades = t => (t || '').split(/[\s,;،]+/).filter(Boolean).map(Number);
const D1 = [[15, 19, 19], [20, 19, 17], [18, 19, 14]], D2 = [[19, 19, 19], [19, 12, 10], [19, 11, 13]], D3 = [[20, 10, 11], [12, 11, 10], [13, 12, 10]];
const avg = a => a.reduce((x, y) => x + y, 0) / a.length, flat = d => [].concat(...d);
const fmt = (orig, row) => { const t = orig || ''; const sep = /\n/.test(t.trim()) ? '\n' : /,/.test(t) ? ',' : ' '; return row.join(sep) + (/\n$/.test(t) ? '\n' : ''); };
const subjFiles = (code, P) => { const seen = [], re = /["']([^"'\n]+\.txt)["']/g; let m; while ((m = re.exec(code))) { const n = m[1].replace(/^\.\//, ''); if (!seen.includes(n) && P.files()[n] !== undefined) seen.push(n); } return seen; };
const rowEq = (a, b) => Array.isArray(a) && a.length === b.length && a.every((x, i) => Math.abs(parseFloat(x) - b[i]) < 1e-9);
const listsOf = g => Object.values(g || {}).filter(Array.isArray);
const hasRows = (lists, d) => d.every(r => lists.some(l => rowEq(l, r)));
const nested = (lists, d) => lists.some(l => l.length === d.length && d.every(r => l.some(x => rowEq(x, r))));
async function verify(P) {
  const best = { files3: 0, read: false, nested: false, avg: false, cnt: false, max: false, opt: false, score: -1 };
  const tx = P.txtFiles().map(f => ({ n: f.name + '.txt', ok: grades(f.text).length === 3 && grades(f.text).every(x => !isNaN(x)) }));
  const files3 = tx.filter(f => f.ok).length;
  for (const f of P.pyFiles()) {
    const code = f.text || ''; if (!code.trim()) continue;
    const r = { files3, read: false, nested: false, avg: false, cnt: false, max: false, opt: false }, sf = subjFiles(code, P);
    if (sf.length >= 3) {
      const run = async d => { const o = {}; sf.slice(0, 3).forEach((n, i) => o[n] = fmt(P.files()[n], d[i])); return P.runTest(code, [], { files: o }); };
      const t1 = await run(D1), t2 = await run(D2), t3 = await run(D3);
      if (t1.ok) {
        const L = listsOf(t1.globals); r.read = hasRows(L, D1); r.nested = nested(L, D1);
        const nv = nums(t1.out), a = avg(flat(D1)); r.avg = nv.some(x => Math.abs(x - a) < 0.06) || D1.every(row => nv.some(x => Math.abs(x - avg(row)) < 0.06));
        r.opt = D1.every(row => nv.some(x => Math.abs(x - avg(row)) < 0.06));
        r.cnt = nv.includes(4) && t2.ok && nums(t2.out).includes(5);
        const stem = n => n.replace(/\.txt$/, '').toLowerCase(), has = (o, n) => o.toLowerCase().includes(stem(n)), o1 = t1.out, o3 = t3.out;
        r.max = has(o1, sf[1]) && !has(o1, sf[0]) && !has(o1, sf[2]) && t3.ok && has(o3, sf[0]) && !has(o3, sf[1]) && !has(o3, sf[2]);
      }
    }
    const sc = Object.values(r).filter(Boolean).length; if (sc > best.score) Object.assign(best, r, { score: sc });
  }
  best.files3 = files3; return best;
}
LAB.registerProject('g9s1u4', {
  g: 9, s: 1, u: 4, unit: 'الوحدة الرابعة: البرمجة مع بايثون', title: 'مشروع الوحدة: حساب الدرجات', page: 215, pages: [215],
  apps: ['python', 'notes', 'explorer'],
  intro: 'لحساب متوسط درجة الطالب، تحتاج إلى معرفة درجاته في مادة الرياضيات والعلوم والدراسات الاجتماعية. تُخزَّن الدرجات في ملفات <b>txt</b>، ولعمل ذلك اتبع الخطوات الآتية. (ص ٢١٥)',
  onStart() { LAB.python.reset(); LAB.python.watch('gr', verify); },
  info() { return { py: LAB.python.info() }; },
  steps: [
    { t: '<b>أنشئ ثلاثة ملفات txt</b>، ملفًّا واحدًا لكل مادة دراسية. يحتوي كل ملف على ثلاث درجات (اختبار، واختبار نصفي، واختبار نهائي).', app: 'python', target: '#pyNewTxt',
      hint: 'في PyCharm اضغط «+ File (txt)» واكتب اسمًا مثل <code>math.txt</code>، ثم اكتب الدرجات الثلاث، كل درجة في سطر (مثل ١٨ ثم ٢٠ ثم ١٩). كرّر للعلوم والدراسات الاجتماعية.',
      checks: [['ثلاثة ملفات txt في كل منها ثلاث درجات', I => PYC(I).files3 >= 3, 0, I => ` (${AR(Math.min(PYC(I).files3 || 0, 3))} من ٣)`]] },
    { t: '<b>اقرأ الدرجات</b> من كل ملف وضعها في قائمة، وأنشئ قائمة لكل مادة دراسية.', app: 'python', target: '#pyRun',
      hint: 'اكتب: <code>f = open("math.txt")</code> ثم <code>math = [int(x) for x in f.read().split()]</code> ثم <code>f.close()</code>. كرّر لكل ملف. يُختبر برنامجك بدرجات مختلفة غير التي كتبتها.',
      checks: [['برنامجك يقرأ الملفات ويُنشئ ثلاث قوائم بدرجاتها', I => PYC(I).read]] },
    { t: '<b>اجمع القوائم الثلاث</b> لإنشاء قائمة متداخلة.', app: 'python', target: '#pyRun',
      hint: 'مثال: <code>grades = [math, science, social]</code>.',
      checks: [['قائمة متداخلة تحوي القوائم الثلاث', I => PYC(I).nested]] },
    { t: '<b>احسب متوسط درجات الطالب</b> واعرضه.', app: 'python', target: '#pyRun',
      hint: 'اجمع كل الدرجات (بحلقتين متداخلتين) واقسمها على عددها (٩)، ثم <code>print("المتوسط:", avg)</code>.',
      checks: [['البرنامج يعرض متوسط الدرجات الصحيح (يُختبر على درجات مختلفة)', I => PYC(I).avg]] },
    { t: '<b>احسب عدد مرات تكرار الدرجة ١٩</b> في المصفوفة.', app: 'python', target: '#pyRun',
      hint: 'بحلقتين متداخلتين: <code>if g == 19: count += 1</code>. أو استعمل <code>row.count(19)</code> لكل قائمة. اعرض العدد بـ print().',
      checks: [['العدد المعروض صحيح لمجموعتين مختلفتين من الدرجات', I => PYC(I).cnt]] },
    { t: '<b>حدد المادة التي حصل فيها الطالب على أكبر درجة.</b> اطبع اسم المادة (اسم ملفها).', app: 'python', target: '#pyRun',
      hint: 'ابحث عن أكبر درجة بـ max() لكل قائمة، وقارن بين المواد، ثم اطبع اسم المادة فقط (مثل math) لا أسماء المواد كلها.',
      checks: [['البرنامج يطبع اسم المادة الصحيحة (يُختبر على درجات مختلفة)', I => PYC(I).max], ['شغّلتَ برنامجك في PyCharm بلا أخطاء', I => I.py.okRuns > 0 && I.py.ok]] },
    { t: '<b>إثراء:</b> اطبع متوسط كل مادة على حدة.', app: 'python', target: '#pyRun', optional: 1,
      hint: 'استعمل <code>sum(math) / len(math)</code> لكل قائمة، أو حلقة على القائمة المتداخلة.',
      checks: [['يعرض البرنامج متوسط كل مادة بشكل صحيح', I => PYC(I).opt, 1]] },
  ],
});
})();
