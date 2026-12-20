/* مشروع: متجر إلكتروني — الصف الثالث المتوسط، الفصل الثاني، الوحدة الأولى «المتاجر الإلكترونية» (ص ٢٧٦) */
(function () {
const { AR, wordsOf, svg } = LAB;
const PICS = [
  ['علبة هدايا', svg('<ellipse cx="200" cy="262" rx="120" ry="14" fill="#0002"/><rect x="95" y="130" width="210" height="125" rx="8" fill="#e53935"/><rect x="85" y="100" width="230" height="40" rx="8" fill="#c62828"/><rect x="185" y="100" width="30" height="155" fill="#ffd54a"/><path d="M200 100 q-50 -55 -70 -20 q20 30 70 20 q50 10 70 -20 q-20 -35 -70 20z" fill="#ffca28"/>', '#fbe9e7')],
  ['علبة تمر', svg('<ellipse cx="200" cy="262" rx="115" ry="12" fill="#0002"/><rect x="100" y="140" width="200" height="115" rx="10" fill="#6d4c41"/><rect x="100" y="140" width="200" height="30" fill="#4e342e"/><g fill="#3e2723"><ellipse cx="150" cy="205" rx="22" ry="12"/><ellipse cx="200" cy="215" rx="22" ry="12"/><ellipse cx="250" cy="205" rx="22" ry="12"/><ellipse cx="175" cy="235" rx="22" ry="11"/><ellipse cx="228" cy="237" rx="22" ry="11"/></g><path d="M145 100 q10 -30 20 0 M200 90 q10 -34 20 0" stroke="#2e7d32" stroke-width="6" fill="none"/>', '#fff3e0')],
  ['عسل طبيعي', svg('<ellipse cx="200" cy="268" rx="90" ry="10" fill="#0002"/><rect x="130" y="110" width="140" height="150" rx="22" fill="#f9a825"/><rect x="145" y="75" width="110" height="40" rx="8" fill="#6d4c41"/><rect x="150" y="150" width="100" height="70" rx="10" fill="#fff8e1"/><path d="M175 180 l15 -18 l15 18 l15 -18 v30 h-45z" fill="#f9a825"/>', '#fffde7')],
  ['حقيبة يدوية', svg('<ellipse cx="200" cy="270" rx="100" ry="10" fill="#0002"/><path d="M140 130 q0 -70 60 -70 t60 70" stroke="#5d4037" stroke-width="12" fill="none"/><rect x="100" y="125" width="200" height="140" rx="16" fill="#8d6e63"/><rect x="100" y="150" width="200" height="14" fill="#6d4c41"/><circle cx="200" cy="190" r="14" fill="#ffd54a"/>', '#efebe9')],
  ['عطر', svg('<ellipse cx="200" cy="268" rx="90" ry="10" fill="#0002"/><rect x="150" y="120" width="100" height="140" rx="14" fill="#ab47bc" opacity=".9"/><rect x="175" y="85" width="50" height="38" rx="6" fill="#ffd54a"/><rect x="188" y="62" width="24" height="26" rx="5" fill="#6a1b9a"/><rect x="165" y="160" width="70" height="40" rx="6" fill="#f3e5f5"/>', '#f3e5f5')],
  ['شمعة معطّرة', svg('<ellipse cx="200" cy="268" rx="90" ry="10" fill="#0002"/><rect x="140" y="140" width="120" height="120" rx="14" fill="#ffccbc"/><rect x="140" y="140" width="120" height="22" fill="#ffab91"/><rect x="197" y="110" width="6" height="32" fill="#333"/><path d="M200 70 q-22 28 0 42 q22 -14 0 -42z" fill="#ffa000"/><path d="M200 88 q-9 12 0 20 q9 -8 0 -20z" fill="#ffee58"/>', '#fff3e0')],
  ['قهوة', svg('<ellipse cx="200" cy="270" rx="110" ry="10" fill="#0002"/><path d="M110 130 h150 v70 q0 60 -75 60 t-75 -60z" fill="#fff"/><path d="M260 150 h25 q25 0 25 30 t-30 30 h-20" stroke="#fff" stroke-width="14" fill="none"/><rect x="110" y="130" width="150" height="26" fill="#6d4c41"/><path d="M150 110 q-10 -22 0 -42 M190 110 q-10 -22 0 -42 M230 110 q-10 -22 0 -42" stroke="#bbb" stroke-width="6" fill="none"/>', '#efebe9')],
  ['أدوات رياضية', svg('<ellipse cx="200" cy="260" rx="130" ry="10" fill="#0002"/><rect x="120" y="150" width="160" height="16" fill="#546e7a"/><rect x="95" y="115" width="26" height="86" rx="6" fill="#263238"/><rect x="73" y="130" width="22" height="56" rx="6" fill="#37474f"/><rect x="279" y="115" width="26" height="86" rx="6" fill="#263238"/><rect x="305" y="130" width="22" height="56" rx="6" fill="#37474f"/>', '#e0f2f1')],
  ['لافتة المتجر', svg('<rect y="230" width="400" height="70" fill="#cfd8dc"/><rect x="60" y="90" width="280" height="140" fill="#fff3e0"/><path d="M50 90 h300 l-20 -40 h-260z" fill="#e53935"/><g fill="#fff"><rect x="60" y="90" width="40" height="14"/><rect x="140" y="90" width="40" height="14"/><rect x="220" y="90" width="40" height="14"/><rect x="300" y="90" width="40" height="14"/></g><rect x="90" y="130" width="90" height="100" fill="#6aa9c9"/><rect x="215" y="150" width="90" height="80" fill="#8d6e63"/>', '#bbdefb')],
  ['هدايا وبالونات', svg('<rect y="240" width="400" height="60" fill="#c5e1a5"/><g><ellipse cx="110" cy="110" rx="36" ry="46" fill="#ef5350"/><ellipse cx="200" cy="90" rx="36" ry="46" fill="#42a5f5"/><ellipse cx="290" cy="115" rx="36" ry="46" fill="#ffca28"/></g><path d="M110 156 L190 245 M200 136 L200 245 M290 161 L210 245" stroke="#555" stroke-width="2"/><rect x="170" y="225" width="60" height="40" fill="#ab47bc"/>', '#e1f5fe')],
];
const nz = s => LAB.nz(s || '');
const info = () => {
  const w = LAB.wordpress, I = {}; if (!w) return I; const t = nz(LAB.st('notes', ''));
  Object.assign(I, { plan: wordsOf(LAB.st('notes', '')) >= 8, imported: w.imported(), domain: w.domainChanged(), title: w.titleChanged(), home: w.homeEdited(), about: w.aboutWords() >= 10, contact: w.contactInfo(), theme: w.themeCustom(), cats: w.cats(), full: w.fullProducts(), prods: w.products(), visited: w.ev('shopVisited'), cart: w.ev('cartAdd'), order: w.orders() >= 1, orderView: w.ev('orderViewed'), exported: w.exported(), tagline: w.tagline(), sale: w.ev('saleSet'), upd: w.ev('orderUpdated') || w.ev('orderNote'), aboutTitle: w.aboutTitle() });
  I.sentFile = ((LAB.st('mail', { msgs: [] }) || {}).msgs || []).some(m => m.f === 'sent' && (m.att || []).some(a => a.ext === 'zip' && a.name !== 'My Project')); return I;
};
LAB.registerProject('g9s2u1', {
  g: 9, s: 2, u: 1, unit: 'الوحدة الأولى: المتاجر الإلكترونية', title: 'مشروع الوحدة: إنشاء متجر إلكتروني', page: 276, pages: [276, 277, 278],
  apps: ['wordpress', 'notes', 'mail', 'photos', 'files'],
  pics: PICS,
  files: [{ name: 'My Project', ext: 'zip', app: 'wordpress', loc: 'docs', folder: '' }],
  mail: { me: 'student@school.edu.sa', inbox: [{ from: 'أ. معلم الحاسب <teacher@school.edu.sa>', subj: 'مشروع المتجر الإلكتروني', body: 'السلام عليكم ورحمة الله،\nأنشئ متجرًا إلكترونيًّا لمنتجات تختارها (صحة ولياقة، منتجات غذائية، منتجات يدوية…) باستخدام برنامج ووردبريس المحلي. عند الانتهاء صدّر المتجر وأرسله إليّ مرفقًا بهذه الرسالة.' }], replies: [{ to: 'teacher', subj: 'رد: استلام المتجر', body: 'وصلني متجرك، سأراجعه وأرسل ملاحظاتي. بارك الله فيك.' }] },
  intro: 'ستنشئ في هذا المشروع <b>متجرًا إلكترونيًّا</b> لمنتجات مثل: منتجات الصحة واللياقة البدنية، أو منتجات غذائية، أو منتجات يدوية، أو أي منتجات أخرى باستخدام أداة <b>ووردبريس المحلي (LocalWP)</b>، وستطوّر مهاراتك في تصميم موقع المتجر وتطويره. (ص ٢٧٦) — ملف البداية <b>My Project.zip</b> في «الملفات».',
  info,
  steps: [
    { t: '<b>خطّط لمتجرك:</b> اختر نوع المنتجات التي سيبيعها المتجر الإلكتروني. (ص ٢٧٦)', show: '[data-app="notes"]',
      hint: 'افتح «المفكرة» واكتب نوع منتجات متجرك (مثل: منتجات يدوية) واسمًا مقترحًا للمتجر وأسماء ثلاثة منتجات على الأقل.',
      checks: [['كتبت خطة المتجر في المفكرة (٨ كلمات على الأقل)', I => I.plan]] },
    { t: '<b>افتح ووردبريس المحلي واستورد الملف المضغوط My Project.zip:</b> ثم أجرِ التغييرات المناسبة على اسم المتجر واسم المجال. (ص ٢٧٦)', app: 'wordpress', target: '#lcNew, #lcAdm', tab: 'local',
      hint: 'في Local اضغط «إنشاء موقع جديد» ثم «اختيار ملف مضغوط» واختر My Project، وغيّر اسم المجال (مثل my-giftshop.local)، ثم «متابعة» و«استيراد الموقع». بعدها اضغط «WP Admin» وسجّل الدخول، ومن «الإعدادات ‹ عام» غيّر اسم الموقع واضغط «حفظ التغييرات».',
      checks: [['استوردت الموقع في Local', I => I.imported], ['غيّرت اسم المجال', I => I.domain], ['غيّرت اسم المتجر من الإعدادات وحفظته', I => I.title]] },
    { t: '<b>غيّر مظهر صفحات الموقع:</b> لجعلها جذابة للعملاء بإضافة نصوص وصور مرتبطة بمنتجاتك ومعلومات مهمة مثل معلومات الاتصال. (ص ٢٧٦)', app: 'wordpress', target: '[data-m="pages"]', tab: 'admin',
      hint: 'من «الصفحات» حرّر الصفحة الرئيسية: اضغط الغلاف ثم «استبدال الصورة» وغيّر العنوان. ثم غيّر اسم «الصفحة النموذجية» إلى «حول» واكتب فيها معلومات عن المتجر ورقم جوالك أو بريدك. ومن «المظهر ‹ تخصيص» غيّر اللون أو أضف شعارًا وانشر.',
      checks: [['عدّلت الصفحة الرئيسية (صورة الغلاف وعنوانه)', I => I.home], ['كتبت صفحة «حول» (١٠ كلمات على الأقل) وفيها معلومات اتصال', I => I.about && I.contact], ['خصّصت المظهر (لونًا أو شعارًا أو قالبًا)', I => I.theme]] },
    { t: '<b>أضف التصنيفات المناسبة:</b> إلى المتجر الإلكتروني حسب نوع المنتجات المباعة. (ص ٢٧٦)', app: 'wordpress', target: '[data-m="cats"]', tab: 'admin',
      hint: 'من «المنتجات ‹ التصنيفات» اكتب اسم التصنيف واضغط «إضافة تصنيف جديد». كرّر العملية لتضيف تصنيفين على الأقل.',
      checks: [['أضفت تصنيفين على الأقل', I => I.cats >= 2, 0, I => ' (' + AR(Math.min(2, I.cats || 0)) + ' من ٢)']] },
    { t: '<b>أضف المنتجات للمتجر:</b> وأضف وصفًا لكل منتج وسعره وصورًا وتفاصيل أخرى مثل التصنيف الذي ينتمي إليه كل منتج. (ص ٢٧٦)', app: 'wordpress', target: '[data-m="pnew"]', tab: 'admin',
      hint: 'من «المنتجات ‹ إضافة جديد»: اكتب الاسم والوصف (٣ كلمات على الأقل) والسعر، واختر تصنيفًا، ثم «تعيين صورة المنتج» واضغط «نشر». أضف ثلاثة منتجات.',
      checks: [['نشرت ٣ منتجات مكتملة (اسم ووصف وسعر وصورة وتصنيف)', I => I.full >= 3, 0, I => ' (' + AR(Math.min(3, I.full || 0)) + ' من ٣)']] },
    { t: '<b>اختبر المتجر:</b> للتأكد من عمل كل شيء بشكل صحيح: أضف منتجًا إلى السلة وتحقق من عملية الدفع وأن الطلب المكتمل يظهر في قسم الطلبات. (ص ٢٧٦)', app: 'wordpress', target: '[data-md="store"]', tab: 'store',
      hint: 'اضغط «زيارة الموقع»، وادخل «المتجر»، وأضف منتجًا إلى السلة ثم «إتمام الطلب» واملأ بياناتك وأكّد. ثم ارجع للوحة التحكم وافتح «الطلبات» واضغط رقم طلبك.',
      checks: [['زرت صفحة المتجر وأضفت منتجًا إلى السلة', I => I.visited && I.cart], ['أتممت طلبًا من المتجر', I => I.order], ['فتحت تفاصيل الطلب في قسم الطلبات', I => I.orderView]] },
    { t: '<b>صدّر المتجر الإلكتروني:</b> من خلال إعدادات أداة ووردبريس المحلي وأرسله إلى معلمك. (ص ٢٧٦)', app: 'wordpress', target: '#lcExp', tab: 'local',
      hint: 'في تبويب Local اضغط «تصدير الموقع (Export)»، ثم افتح «البريد» وردّ على رسالة المعلم وأرفق ملف المتجر المُصدَّر.',
      checks: [['صدّرت المتجر من Local', I => I.exported], ['أرسلت الملف المصدَّر إلى المعلم بالبريد', I => I.sentFile]] },
    { t: '<b>إثراء (تحسين الظهور في محركات البحث وإدارة الطلب):</b> اكتب وصفًا مختصرًا للموقع، وأضف سعر تخفيض لمنتج، وحدّث حالة طلب أو أضف ملاحظة عليه.', app: 'wordpress', target: '[data-m="settings"]', tab: 'admin', optional: 1,
      hint: 'من «الإعدادات ‹ عام» اكتب «الوصف المختصر (Tagline)» واحفظ. حرّر منتجًا وأضف «سعر التخفيض». وفي الطلب غيّر الحالة إلى «مكتمل» أو أضف ملاحظة.',
      checks: [['كتبت وصفًا مختصرًا للموقع', I => I.tagline, 1], ['أضفت سعر تخفيض لمنتج', I => I.sale, 1], ['حدّثت حالة طلب أو أضفت ملاحظة', I => I.upd, 1]] },
  ],
});
})();
