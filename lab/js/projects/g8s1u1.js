/* مشروع: إنتاج مقطع فيديو — الصف الثاني المتوسط، الفصل الأول، الوحدة الأولى «إنتاج مقطع فيديو» (ص ٦٤) */
(function () {
const { AR } = LAB;
const S = (b, sky) => LAB.svg(b, sky);
const IMG = {
  city: S('<rect y="240" width="400" height="60" fill="#78909c"/><g fill="#546e7a"><rect x="30" y="120" width="50" height="120"/><rect x="95" y="80" width="60" height="160"/><rect x="170" y="140" width="50" height="100"/><rect x="235" y="60" width="64" height="180"/><rect x="315" y="110" width="55" height="130"/></g><g fill="#4fc3f7"><rect x="105" y="95" width="10" height="10"/><rect x="125" y="95" width="10" height="10"/><rect x="245" y="80" width="10" height="10"/><rect x="265" y="80" width="10" height="10"/><rect x="245" y="110" width="10" height="10"/></g><circle cx="200" cy="40" r="9" fill="#fff"/><path d="M200 40l-30 24M200 40l30 24" stroke="#fff" stroke-width="2"/>', '#16324a'),
  sensors: S('<rect y="235" width="400" height="65" fill="#455a64"/><rect x="60" y="150" width="14" height="85" fill="#90a4ae"/><circle cx="67" cy="140" r="16" fill="#26c6da"/><rect x="190" y="130" width="14" height="105" fill="#90a4ae"/><circle cx="197" cy="120" r="16" fill="#26c6da"/><rect x="320" y="160" width="14" height="75" fill="#90a4ae"/><circle cx="327" cy="150" r="16" fill="#26c6da"/><g stroke="#26c6da" stroke-width="3" fill="none"><path d="M67 124q30-40 65-30M197 104q30-40 65-30"/></g>', '#102a36'),
  traffic: S('<rect y="200" width="400" height="100" fill="#37474f"/><path d="M0 250h400" stroke="#ffd54a" stroke-width="4" stroke-dasharray="26 18"/><rect x="40" y="215" width="70" height="30" rx="8" fill="#e53935"/><rect x="250" y="225" width="80" height="30" rx="8" fill="#1e88e5"/><rect x="330" y="40" width="22" height="64" rx="6" fill="#222"/><circle cx="341" cy="56" r="7" fill="#e53935"/><circle cx="341" cy="72" r="7" fill="#ffd54a"/><circle cx="341" cy="88" r="7" fill="#43a047"/>', '#cfe3ef'),
  bin: S('<rect y="240" width="400" height="60" fill="#9ccc65"/><g><rect x="70" y="140" width="60" height="100" rx="6" fill="#2e8b57"/><rect x="160" y="140" width="60" height="100" rx="6" fill="#3f7ec7"/><rect x="250" y="140" width="60" height="100" rx="6" fill="#e0b020"/></g><g fill="#fff" font-size="34" font-family="Arial" text-anchor="middle"><text x="100" y="205">♻</text><text x="190" y="205">♻</text><text x="280" y="205">♻</text></g>', '#d9f0f8'),
  bottle: S('<rect y="245" width="400" height="55" fill="#a5d6a7"/><rect x="170" y="90" width="50" height="140" rx="12" fill="#64b5f6" opacity=".8"/><rect x="183" y="70" width="24" height="26" rx="4" fill="#1565c0"/><path d="M170 150h50" stroke="#fff" stroke-width="3"/><g fill="#2e7d32"><circle cx="90" cy="215" r="22"/><circle cx="310" cy="220" r="26"/></g>', '#e1f2f7'),
  bus: S('<rect y="230" width="400" height="70" fill="#607d8b"/><rect x="60" y="130" width="250" height="96" rx="12" fill="#2e8b57"/><g fill="#e3f2fd"><rect x="78" y="146" width="44" height="36"/><rect x="132" y="146" width="44" height="36"/><rect x="186" y="146" width="44" height="36"/><rect x="240" y="146" width="56" height="60"/></g><circle cx="110" cy="230" r="18" fill="#222"/><circle cx="260" cy="230" r="18" fill="#222"/>', '#c5e1f5'),
  wall: S('<rect y="240" width="400" height="60" fill="#8d8d8d"/><rect x="30" y="40" width="340" height="200" fill="#d7ccc8"/><g stroke="#bdb1ac" stroke-width="2"><path d="M30 90h340M30 140h340M30 190h340"/></g><path d="M80 200q40-70 90-20t70-40" stroke="#e53935" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M110 120q30-30 60 0" stroke="#1e88e5" stroke-width="9" fill="none" stroke-linecap="round"/>', '#bfe0f2'),
  clean: S('<rect y="235" width="400" height="65" fill="#c8e6c9"/><rect x="60" y="120" width="170" height="110" fill="#d7ccc8"/><path d="M60 120l85-50 85 50z" fill="#8d6e63"/><rect x="130" y="170" width="30" height="60" fill="#6d4c41"/><circle cx="310" cy="190" r="14" fill="#ffcc80"/><rect x="302" y="204" width="16" height="40" fill="#1e88e5"/><path d="M324 200l34 24" stroke="#795548" stroke-width="5"/><rect x="348" y="216" width="24" height="12" fill="#ffd54a"/>', '#bfe6f5'),
};
const W = {
  shortcuts: [['مدن المستقبل (تدريبي)', 'www.smartcity-future.org.sa'], ['البيئة والتدوير', 'www.recycle-ksa.org.sa'], ['شباب بلا تشويه', 'www.youth-awareness.org.sa']],
  sites: [
    { url: 'www.smartcity-future.org.sa', title: 'المدن الذكية والتقنيات الحديثة — مدن المستقبل', name: 'مدن المستقبل (موقع تدريبي)', kind: 'gov', trust: 'good', rank: 6, hdr: '#0b5d6b', ic: '🏙️', updated: '١٤٤٨/٠٦/٠٢ هـ',
      kw: 'المدن الذكية التقنيات الحديثة مدينة ذكية المستشعرات المرور الطاقة صور فيديو', desc: 'ما هي المدينة الذكية؟ وكيف تستخدم التقنيات الحديثة لتسهيل الحياة وإدارة المرور والطاقة؟',
      imgs: [{ n: 'مدينة ذكية', src: IMG.city, kw: 'المدن الذكية مدينة ذكية التقنيات الحديثة صور' }, { n: 'مستشعرات المدينة', src: IMG.sensors, kw: 'المدن الذكية مستشعرات التقنيات الحديثة صور' }, { n: 'إدارة المرور الذكية', src: IMG.traffic, kw: 'المدن الذكية المرور الذكي اشارات صور' }, { n: 'النقل العام الذكي', src: IMG.bus, kw: 'المدن الذكية النقل العام الحافلات صور' }],
      html: `<h1>المدن الذكية</h1><p>المدينة الذكية مدينة تستخدم التقنيات الحديثة وأجهزة الاستشعار وتحليل البيانات لتحسين الخدمات وجودة الحياة، مثل إدارة المرور والإنارة والنفايات واستهلاك الطاقة.</p><figure><img src="${IMG.city}" data-n="مدينة ذكية" alt="مدينة ذكية"><figcaption>مدينة ذكية</figcaption></figure><figure><img src="${IMG.traffic}" data-n="المرور الذكي" alt="المرور الذكي"><figcaption>إدارة المرور الذكية</figcaption></figure><h2>أهم مزايا المدينة الذكية</h2><ul><li>تقليل الازدحام وتوفير الوقت.</li><li>ترشيد الكهرباء والمياه.</li><li>رفع مستوى الأمن والسلامة.</li></ul>` },
    { url: 'www.recycle-ksa.org.sa', title: 'التدوير: فكرة صغيرة لبيئة أفضل — جمعية البيئة', name: 'جمعية البيئة (موقع تدريبي)', kind: 'gov', trust: 'good', hdr: '#2e7d32', ic: '♻️', updated: '١٤٤٨/٠٥/١٠ هـ',
      kw: 'التدوير اعادة التدوير النفايات البلاستيك الورق فرز البيئة صور فيديو', desc: 'تعرّف على التدوير وأهميته وخطواته: الفرز ثم الجمع ثم المعالجة وإعادة التصنيع.',
      imgs: [{ n: 'حاويات الفرز', src: IMG.bin, kw: 'التدوير فرز النفايات حاويات صور' }, { n: 'تدوير البلاستيك', src: IMG.bottle, kw: 'التدوير البلاستيك الزجاجات صور' }],
      html: `<h1>التدوير: فرز، جمع، إعادة تصنيع</h1><p>التدوير هو تحويل المخلفات (الورق والبلاستيك والزجاج والمعادن) إلى مواد صالحة للاستخدام من جديد، ما يقلل النفايات ويحفظ الموارد الطبيعية.</p><figure><img src="${IMG.bin}" data-n="حاويات الفرز" alt="حاويات الفرز"><figcaption>حاويات الفرز</figcaption></figure><figure><img src="${IMG.bottle}" data-n="تدوير البلاستيك" alt="البلاستيك"><figcaption>تدوير البلاستيك</figcaption></figure><h2>خطوات التدوير</h2><ol><li>فرز النفايات من المصدر.</li><li>جمعها ونقلها إلى المصنع.</li><li>معالجتها وتحويلها إلى منتج جديد.</li></ol>` },
    { url: 'www.youth-awareness.org.sa', title: 'الكتابة على الجدران ظاهرة سلبية — شباب بلا تشويه', name: 'شباب بلا تشويه (موقع تدريبي)', kind: 'news', trust: 'good', hdr: '#8a1c1c', ic: '🎨', updated: '١٤٤٨/٠٤/٢٥ هـ',
      kw: 'الكتابة على الجدران ظاهرة سلبية التشويه الممتلكات العامة التوعية صور فيديو', desc: 'لماذا تُعد الكتابة على الجدران سلوكًا سلبيًّا؟ وكيف نحافظ على الممتلكات العامة ونوجّه الموهبة وجهة صحيحة؟',
      imgs: [{ n: 'جدار مشوَّه', src: IMG.wall, kw: 'الكتابة على الجدران ظاهرة سلبية صور' }, { n: 'حملة تنظيف الجدران', src: IMG.clean, kw: 'الكتابة على الجدران تنظيف حملة تطوعية صور' }],
      html: `<h1>الكتابة على الجدران</h1><p>تشوّه الكتابة والرسم على الجدران العامة منظر المدينة وتكلّف الدولة مبالغ كبيرة لإزالتها، وهي اعتداء على الممتلكات العامة.</p><figure><img src="${IMG.wall}" data-n="جدار مشوَّه" alt="جدار مشوَّه"><figcaption>جدار مشوَّه</figcaption></figure><h2>ماذا نفعل؟</h2><ul><li>التوعية بخطورة الظاهرة.</li><li>توجيه الموهوبين إلى جداريات فنية مرخّصة.</li><li>المشاركة في حملات تنظيف الجدران.</li></ul><figure><img src="${IMG.clean}" data-n="حملة تنظيف" alt="حملة تنظيف"><figcaption>حملة تنظيف الجدران</figcaption></figure>` },
  ],
};
const nz = s => LAB.nz(s || '');
const TOPIC = /المدن الذكيه|التقنيات الحديثه|التدوير|الكتابه على الجدران|التسول|التدخين/;
function info() {
  const B = LAB.browser.info(), st = LAB.browser.st(), V = LAB.video.info(), I = Object.assign({}, B, { V }), t = nz(LAB.st('notes', '')), P = LAB.video.proj();
  I.topic = TOPIC.test(t) && LAB.wordsOf(LAB.st('notes', '')) >= 8; I.nwords = LAB.wordsOf(LAB.st('notes', ''));
  I.q = st.searches.some(s => TOPIC.test(nz(s.q)) || /فيديو|صور/.test(nz(s.q)));
  const bySite = {}; st.saved.forEach(s => { bySite[s.site] = (bySite[s.site] || 0) + 1; }); I.sameSite = Math.max(0, ...Object.values(bySite));
  I.dur = P.clips.reduce((s, c) => s + c.dur, 0); I.libN = P.lib.length; return I;
}
LAB.registerProject('g8s1u1', {
  g: 8, s: 1, u: 1, unit: 'الوحدة الأولى: إنتاج مقطع فيديو', title: 'مشروع الوحدة: إنتاج مقطع فيديو', page: 64, pages: [64, 65, 66],
  apps: ['browser', 'files', 'video', 'notes', 'media'], web: W,
  intro: 'كلّفك مدير المدرسة وفريقك بإنشاء <b>مقطع فيديو</b> عن موضوع حديث (التقنيات الحديثة، التدوير، المدن الذكية) أو عن ظاهرة سلبية (التسول، التدخين، الكتابة على الجدران). ابحثوا عن المواد الخاصة بموضوعكم ثم أنتجوا الفيديو وصدّروه. (ص ٦٤)',
  info,
  steps: [
    { t: '<b>اختر موضوع الفيديو</b> مع فريقك، ودوّنه في المفكرة مع جملتين تحدّدان ما سيغطيه الفيديو. (ص ٦٤)', app: 'notes', show: '[data-app="notes"]',
      hint: 'مثال: «موضوعنا: التدوير. سيشرح الفيديو أهمية الفرز وخطوات التدوير». اكتب ٨ كلمات فأكثر.',
      checks: [['دوّنت موضوعًا من المواضيع المقترحة (٨ كلمات فأكثر)', I => I.topic, 0, I => ` (${AR(I.nwords || 0)} كلمة)`]] },
    { t: '<b>ابحث في الشبكة العنكبوتية</b> عن المواد الخاصة بموضوعك (الصور ومقاطع الفيديو والأصوات) واحفظ ٤ صور على الأقل من الموقع نفسه. (ص ٦٤)', app: 'browser', target: '#brA', show: '[data-app="browser"]',
      hint: 'ابحث عن موضوعك (مثل «التدوير صور»)، افتح تبويب «صور»، واضغط كل صورة ← «حفظ الصورة» ← «حفظ». اختر ٤ صور من الموقع نفسه.',
      checks: [['بحثت عن مواد موضوعك', I => I.q], ['حفظت ٤ صور على الأقل من موقع واحد', I => I.sameSite >= 4, 0, I => ` (${AR(Math.min(I.sameSite || 0, 4))} من ٤)`]] },
    { t: '<b>أنشئ مشروع فيديو جديدًا</b> باستخدام برنامج تحرير الفيديو، واستورد الصور إلى مكتبة المشروع ثم أضفها إلى المخطط الزمني. (ص ٦٤)', app: 'video', target: '#vNew', show: '[data-app="video"]',
      hint: 'افتح «محرر الفيديو» ← «مشروع فيديو جديد» وسمِّه. «إضافة ← من هذا الكمبيوتر» وحدّد الصور (Ctrl + A) ثم «فتح»، واضغط «وضع في لوحة العمل».',
      checks: [['أنشأت مشروع فيديو وسمّيته', I => I.V.named], ['استوردت ٤ صور إلى المكتبة', I => I.libN >= 4], ['أضفت ٤ صور على الأقل إلى المخطط الزمني', I => I.V.clips >= 4, 0, I => ` (${AR(Math.min(I.V.clips, 4))} من ٤)`]] },
    { t: '<b>عدّل الصور الرقمية وطبّق عليها المرشحات</b>، ثم أضف تأثيرات حركية وانتقالية على مقاطع الفيديو. (ص ٦٤)', app: 'video', target: '[data-t="filter"]',
      hint: 'اختر صورة من لوحة العمل، ثم «عوامل التصفية» لتغيير مظهرها. وبعدها «حركة» لتقريب الصورة أو تحريكها، و«تأثيرات ثلاثية الأبعاد» لانتقال مميز.',
      checks: [['طبّقت مرشحًا على صورة', I => I.V.filters >= 1], ['أضفت حركة إلى صورة', I => I.V.motions >= 1], ['أضفت تأثيرًا انتقاليًّا ثلاثي الأبعاد', I => I.V.fxs >= 1]] },
    { t: '<b>أدرج النص والصوت:</b> اكتب عنوانًا على إحدى الصور، وأضف موسيقى أو ملفًّا صوتيًّا، وحرّر الفيديو ليكون <b>أقل من ٣٠ ثانية</b> ويغطي جوانب الموضوع. (ص ٦٤)', app: 'video', target: '[data-t="text"]',
      hint: 'اختر الصورة الأولى ← «نص» واكتب عنوان الفيديو. ثم «موسيقى الخلفية» أو «صوت مخصص». من «المدة» قصّر مدة الصور حتى يصبح المجموع ٣٠ ثانية أو أقل.',
      checks: [['أضفت نصًّا (عنوانًا) إلى الفيديو', I => I.V.texts >= 1], ['أضفت موسيقى أو صوتًا', I => I.V.audio], ['مدة الفيديو ٣٠ ثانية أو أقل', I => I.dur > 0 && I.dur <= 30, 0, I => ` (${AR(I.dur || 0)} ث)`]] },
    { t: '<b>في الختام صدّر الفيديو</b> واعرضه أمام زملائك في الفصل. (ص ٦٤)', app: 'video', target: '#vFin',
      hint: 'اضغط «إنهاء الفيديو» واختر الحجم «متوسط» ثم «تصدير» وأعطِ الملف اسمًا. سيبدأ التشغيل تلقائيًّا؛ اضغط «مشاركة» لتعرضه.',
      checks: [['صدّرت الفيديو بصيغة mp4', I => I.V.exported.length >= 1], ['شاهدت الفيديو وشاركته مع الفصل', I => I.V.played && I.V.shared]] },
    { t: '<b>إثراء:</b> قسّم إحدى الصور إلى جزأين (Split) كما في برامج مثل أندروفيد، وغيّر ترتيب مقطعين. (ص ٦٥)', app: 'video', target: '[data-t="split"]', optional: 1,
      hint: 'اختر صورة مدتها ثانيتان فأكثر ثم «تقسيم». ولتغيير الترتيب اسحب مقطعًا أو استعمل «للأمام / للخلف».',
      checks: [['قسّمت مقطعًا', I => I.V.splits >= 2, 1]] },
  ],
});
})();
