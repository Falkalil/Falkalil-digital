/* مشروع: أجهزة التخزين — الصف الخامس، الفصل الأول، الوحدة الأولى «تعلم الأساسيات» (ص ٥٥) */
(function () {
const { AR } = LAB;
const S = (b, sky) => LAB.svg(b, sky);
const IMG = {
  floppy: S('<rect x="100" y="40" width="200" height="210" rx="10" fill="#2d3e50"/><rect x="150" y="40" width="100" height="78" fill="#cfd8dc"/><rect x="214" y="50" width="24" height="56" fill="#546e7a"/><rect x="128" y="150" width="144" height="100" fill="#fafafa"/><path d="M140 175h120M140 195h120M140 215h80" stroke="#90a4ae" stroke-width="4"/>', '#e3f2fd'),
  cassette: S('<rect x="60" y="80" width="280" height="150" rx="14" fill="#455a64"/><rect x="90" y="105" width="220" height="70" rx="8" fill="#eceff1"/><circle cx="145" cy="140" r="22" fill="#37474f"/><circle cx="255" cy="140" r="22" fill="#37474f"/><rect x="110" y="190" width="180" height="30" fill="#263238"/>', '#fff3e0'),
  cd: S('<circle cx="200" cy="150" r="115" fill="#b0bec5"/><circle cx="200" cy="150" r="100" fill="#cfd8dc"/><path d="M200 150L300 110A110 110 0 0 1 300 190Z" fill="#7e57c2" opacity=".5"/><path d="M200 150L110 220A110 110 0 0 1 100 150Z" fill="#26c6da" opacity=".5"/><circle cx="200" cy="150" r="28" fill="#fff"/><circle cx="200" cy="150" r="10" fill="#90a4ae"/>', '#ede7f6'),
  usb: S('<rect x="40" y="115" width="80" height="70" fill="#b0bec5"/><rect x="55" y="130" width="14" height="14" fill="#546e7a"/><rect x="55" y="156" width="14" height="14" fill="#546e7a"/><rect x="110" y="95" width="220" height="110" rx="22" fill="#1565c0"/><circle cx="295" cy="150" r="14" fill="#bbdefb"/><rect x="150" y="135" width="90" height="30" rx="6" fill="#0d47a1"/>', '#e8f5e9'),
  hdd: S('<rect x="60" y="60" width="280" height="190" rx="12" fill="#78909c"/><circle cx="170" cy="150" r="66" fill="#cfd8dc"/><circle cx="170" cy="150" r="14" fill="#546e7a"/><path d="M170 150L290 90" stroke="#263238" stroke-width="8" stroke-linecap="round"/><rect x="300" y="70" width="28" height="170" fill="#607d8b"/>', '#eceff1'),
  cloud: S('<path d="M110 200a50 50 0 0 1 8-100 70 70 0 0 1 134-12 55 55 0 0 1 20 112Z" fill="#fff" stroke="#90caf9" stroke-width="6"/><path d="M200 190V120M170 148l30-30 30 30" stroke="#1e88e5" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', '#bbdefb'),
  dna: S('<path d="M130 30C300 90 100 140 270 200S130 250 150 280M270 30C100 90 300 140 130 200S270 250 250 280" stroke="#e91e63" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M165 62h70M150 100h100M165 140h70M150 180h100M165 220h70" stroke="#26a69a" stroke-width="7"/>', '#f3e5f5'),
  ssd: S('<rect x="50" y="90" width="300" height="130" rx="12" fill="#37474f"/><rect x="75" y="110" width="60" height="40" fill="#111"/><rect x="155" y="110" width="60" height="40" fill="#111"/><rect x="235" y="110" width="60" height="40" fill="#111"/><rect x="75" y="170" width="220" height="30" fill="#ffd54f"/>', '#e0f7fa'),
};
const FOOT = 'الصور في هذا الموقع مخصصة للاستخدام التعليمي مع ذكر المصدر.';
const W = {
  sites: [
    { url: 'www.knowledge-edu.org/storage-past', title: 'أجهزة التخزين في الماضي — موسوعة المعرفة', name: 'موسوعة المعرفة', kind: 'encyclopedia', trust: 'good', hdr: '#2b579a', ic: '📚', updated: '١٤٤٨/٠٥/٢٠ هـ',
      kw: 'اجهزة التخزين السابقة الماضي قديمة قرص مرن اسطوانة شريط كاسيت فلاش القرص الصلب تخزين البيانات', desc: 'تعرّف على أجهزة التخزين التي كانت تُستخدم في الماضي: القرص المرن، الشريط، القرص المدمج، وذاكرة الفلاش.',
      imgs: [{ n: 'قرص مرن', src: IMG.floppy, kw: 'اجهزة التخزين السابقة الماضي قرص مرن' }, { n: 'شريط كاسيت', src: IMG.cassette, kw: 'اجهزة التخزين السابقة الماضي شريط' }, { n: 'قرص مدمج CD', src: IMG.cd, kw: 'اجهزة التخزين السابقة الماضي قرص مدمج اسطوانة' }, { n: 'ذاكرة فلاش USB', src: IMG.usb, kw: 'اجهزة التخزين السابقة الماضي فلاش' }, { n: 'قرص صلب HDD', src: IMG.hdd, kw: 'اجهزة التخزين السابقة الماضي قرص صلب' }],
      html: `<h1>أجهزة التخزين في الماضي</h1><p>تُستخدم <b>أجهزة التخزين</b> لحفظ الملفات والبيانات حتى بعد إغلاق الحاسب. وقد تطورت عبر السنين، فكانت في الماضي صغيرة السعة وبطيئة، ثم صارت أصغر حجمًا وأكبر سعة.</p><h2>أشهر أجهزة التخزين السابقة</h2><figure><img src="${IMG.floppy}" data-n="قرص مرن" alt="قرص مرن"><figcaption>القرص المرن</figcaption></figure><figure><img src="${IMG.cassette}" data-n="شريط كاسيت" alt="شريط كاسيت"><figcaption>شريط الكاسيت</figcaption></figure><figure><img src="${IMG.cd}" data-n="قرص مدمج CD" alt="قرص مدمج"><figcaption>القرص المدمج (CD)</figcaption></figure><figure><img src="${IMG.usb}" data-n="ذاكرة فلاش USB" alt="ذاكرة فلاش"><figcaption>ذاكرة الفلاش (USB)</figcaption></figure><p>كان <b>القرص المرن</b> يحفظ كمية صغيرة جدًّا من الملفات، ثم جاءت الأقراص المدمجة وذاكرات الفلاش والأقراص الصلبة بسعات أكبر.</p><p style="font-size:12px;color:#667">${FOOT}</p>` },
    { url: 'www.tech-today.com/future-storage', title: 'مستقبل التخزين: السحابة والحمض النووي — تقنية اليوم', name: 'تقنية اليوم', kind: 'news', trust: 'good', hdr: '#0d6b6b', ic: '📰', updated: '١٤٤٨/٠٦/٠٢ هـ',
      kw: 'اجهزة التخزين المستقبلية المستقبل التخزين السحابي سحابة الحمض النووي DNA ssd مستقبليه', desc: 'كيف سيكون تخزين البيانات في المستقبل؟ التخزين السحابي، الأقراص السريعة SSD، وأبحاث التخزين في الحمض النووي.',
      imgs: [{ n: 'التخزين السحابي', src: IMG.cloud, kw: 'اجهزة التخزين المستقبلية المستقبل سحابة' }, { n: 'التخزين في الحمض النووي DNA', src: IMG.dna, kw: 'اجهزة التخزين المستقبلية المستقبل الحمض النووي' }, { n: 'قرص SSD سريع', src: IMG.ssd, kw: 'اجهزة التخزين المستقبلية المستقبل ssd قرص سريع' }],
      html: `<h1>مستقبل أجهزة التخزين</h1><p>يتوقع الباحثون أن يعتمد التخزين في المستقبل على <b>السحابة</b>، حيث تُحفظ الملفات على خوادم بعيدة ويمكن الوصول إليها عبر الإنترنت من أي جهاز.</p><figure><img src="${IMG.cloud}" data-n="التخزين السحابي" alt="التخزين السحابي"><figcaption>التخزين السحابي</figcaption></figure><figure><img src="${IMG.ssd}" data-n="قرص SSD سريع" alt="قرص SSD"><figcaption>قرص SSD</figcaption></figure><p>كما تجري أبحاث على <b>تخزين البيانات في الحمض النووي (DNA)</b> بوصفه وسيلة قد تحفظ كميات هائلة في حيز صغير جدًّا.</p><figure><img src="${IMG.dna}" data-n="التخزين في الحمض النووي DNA" alt="DNA"><figcaption>أبحاث التخزين في الحمض النووي</figcaption></figure><p style="font-size:12px;color:#667">${FOOT}</p>` },
    { url: 'free-pics-4u.info', title: 'صور مجانية!! حمّل كل الصور بلا حقوق', name: 'صور للجميع', kind: 'ad', trust: 'warn', secure: false, kw: 'اجهزة التخزين صور مجانية حقوق', desc: 'صور مجانية لكل شيء! حمّل الآن بدون ذكر أي مصدر.',
      html: `<h1 style="color:#c62828">صور مجانية للجميع!!!</h1><p>خذ أي صورة بدون ذكر المصدر وبدون إذن أصحابها!</p><button class="pbtn" data-bad="تنزيل صور مجانية" style="background:#e65100">⬇ حمّل الآن</button>` },
  ],
};
const folders = () => LAB.files.inFolder('desk', '').filter(f => f.ext === 'folder');
const pastF = () => folders().find(f => LAB.norm(f.name).includes('السابقة'));
const futF = () => folders().find(f => LAB.norm(f.name).includes('المستقبلية'));
const imgsIn = f => { if (!f) return 0; const F = LAB.files, p = F.path(f); return F.live().filter(x => x.from === 'browser' && F.loc(x) === 'desk' && ((x.folder || '') === p || (x.folder || '').startsWith(p + '/'))).length; };
function info() {
  const F = LAB.files, p = pastF(), f = futF(), all = F.all();
  const I = { p: !!p, f: !!f, pi: imgsIn(p), fi: imgsIn(f) };
  I.zip = !!p && F.live().some(x => x.ext === 'zip' && x.ofExt === 'folder' && x.of === p.name);
  I.lnk = !!f && (LAB.st('lnks', []) || []).includes(f.name + '|folder');
  I.lnkGone = !F.live().some(x => x.ext === 'lnk');
  I.lnkDel = !!LAB.st('lnkDel', 0); I.binEmpty = !all.some(x => x.bin) && !!LAB.st('binEmptied', 0);
  I.futOk = !!f && I.lnkDel; I.noteW = LAB.wordsOf(LAB.st('notes', ''));
  return I;
}
LAB.registerProject('g5s1u1', {
  g: 5, s: 1, u: 1, unit: 'الوحدة الأولى: تعلم الأساسيات', title: 'مشروع الوحدة: أجهزة التخزين', page: 55, pages: [55, 56, 57],
  apps: ['files', 'browser', 'notes'], bin: true, web: W,
  intro: 'شكِّل فريقًا وابحث في الإنترنت عن <b>أجهزة التخزين</b> التي كانت تُستخدم في الماضي وماذا ستكون عليه في المستقبل. <small>(بعض الصور في الإنترنت لها حقوق ملكية؛ ليس من الصواب استعمالها دون إذن من أنشأها.) (ص ٥٥)</small>',
  info,
  steps: [
    { t: '<b>أنشئ مجلدين على سطح المكتب</b>، وسمِّ الأول «أجهزة التخزين السابقة» والثاني «أجهزة التخزين المستقبلية». (ص ٥٥)', app: 'files', target: '[data-x=newf]', show: '[data-app="files"]',
      hint: 'اضغط بزر الفأرة الأيمن على سطح المكتب ← «مجلد جديد»، أو من «الملفات» ← «سطح المكتب» ← «مجلد جديد».',
      checks: [['مجلد «أجهزة التخزين السابقة» على سطح المكتب', I => I.p], ['مجلد «أجهزة التخزين المستقبلية» على سطح المكتب', I => I.f]] },
    { t: '<b>ابحث عن الصور</b> المتعلقة بموضوعك <b>واحفظ كل صورة في المجلد الخاص بها</b>. (ص ٥٥)', app: 'browser', target: '#brA', show: '[data-app="browser"]',
      hint: 'افتح المتصفح واكتب «أجهزة التخزين» في البحث، ثم اضغط تبويب «صور». اضغط الصورة ← «حفظ الصورة» واختر المجلد المناسب (السابقة أو المستقبلية). احفظ صورتين على الأقل لكل مجلد.',
      checks: [['صور محفوظة في مجلد السابقة (٢ على الأقل)', I => I.pi >= 2, 0, I => ' (' + AR(I.pi || 0) + ')'], ['صور محفوظة في مجلد المستقبلية (٢ على الأقل)', I => I.fi >= 2, 0, I => ' (' + AR(I.fi || 0) + ')']] },
    { t: '<b>اضغط المجلد</b> (أي اضغط محتوياته في ملف مضغوط) الذي يحتوي على صور أجهزة التخزين من الماضي. (ص ٥٥)', app: 'files', target: '[data-x=zip]',
      hint: 'في «الملفات» ← «سطح المكتب» حدّد مجلد «أجهزة التخزين السابقة» ثم اضغط «🗜️ ضغط».',
      checks: [['ضغطت مجلد أجهزة التخزين السابقة', I => I.zip]] },
    { t: '<b>أنشئ اختصارًا</b> على سطح المكتب للمجلد الذي يحتوي على صور أجهزة التخزين المستقبلية. (ص ٥٥)', app: 'files', target: '[data-x=lnk]',
      hint: 'حدّد مجلد «أجهزة التخزين المستقبلية» ثم اضغط «🔗 اختصار على سطح المكتب». سيظهر الاختصار بسهم صغير ↗.',
      checks: [['اختصار للمجلد المستقبلي على سطح المكتب', I => I.lnk]] },
    { t: '<b>احذف الاختصار وأفرغ سلة المحذوفات.</b> (ص ٥٥)', show: '.ditem',
      hint: 'اضغط بزر الفأرة الأيمن على الاختصار ← «حذف». ثم افتح «سلة المحذوفات» من سطح المكتب واضغط «إفراغ سلة المحذوفات».',
      checks: [['حذفت الاختصار', I => I.lnkDel && I.lnkGone], ['أفرغت سلة المحذوفات', I => I.binEmpty], ['المجلد الأصلي ما زال موجودًا', I => I.f && I.lnkDel]] },
    { t: '<b>اطلع معلمك</b> على نتيجة مشروعك وناقش معه نتيجة ضغط المجلد وتأثير حذف اختصار المجلد. اكتب خلاصة نقاشك في المفكرة. (ص ٥٥)', app: 'notes', show: '[data-app="notes"]',
      hint: 'افتح «المفكرة» واكتب: ماذا حدث لحجم المجلد بعد الضغط؟ وهل حُذف المجلد الأصلي عندما حذفت الاختصار؟',
      checks: [['كتبت خلاصة النقاش (٨ كلمات فأكثر)', I => I.noteW >= 8]] },
  ],
});
})();
