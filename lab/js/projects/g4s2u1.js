/* مشروع: عرض تقديمي عن المكان المفضل للعطلة — الصف الرابع، الفصل الثاني، الوحدة الأولى «عرضي التقديمي» (ص ٢١٣) */
(function () {
const { wordsOf, AR } = LAB;
function info() {
  const S = LAB.slides, sl = S.slides(), n = sl.length, ran = S.ran(), sh = S.show();
  const titled = sl.filter(s => s.title && LAB.wordsOf(s.title) >= 1).length;
  const words = sl.reduce((a, s) => a + s.words, 0);
  return { n, titled, words, pics: S.pics(), videos: S.videos(), formatted: S.formatted() || S.themeChanged() || S.bgChanged(), transAll: n > 0 && sl.every(s => s.trans !== 'none'), transAny: S.trans().length, anims: S.anims().length,
    seenAll: n > 0 && Object.keys(sh.seen).length >= n && sh.ended > 0, ranTrans: Object.keys(ran.trans).length, ranAnim: Object.keys(ran.anim).length, noteWords: wordsOf(LAB.st('notes', '')),
    nameOk: !!S.doc() && !/^عرض تقديمي\d*$/.test(S.doc().name), saved: S.saved() };
}
LAB.registerProject('g4s2u1', {
  g: 4, s: 2, u: 1, unit: 'الوحدة الأولى: عرضي التقديمي', title: 'مشروع الوحدة: عرض تقديمي عن مكاني المفضل للعطلة', page: 213, pages: [213, 214, 215],
  apps: ['slides', 'notes', 'photos', 'explorer'],
  intro: 'شكّل فريقًا من مجموعة من زملائك لإعداد <b>عرض تقديمي حول مكان العطلة المفضل</b> لديكم. سينشئ كل عضو في الفريق <b>شريحتين</b> حول المكان المفضل. ضعوا في اعتباركم أن العرض التقديمي يجب أن يكون في حدود <b>١٠ إلى ١٥ دقيقة</b>. (ص ٢١٣)',
  info,
  steps: [
    { t: '<b>أولًا:</b> ابحثوا عن معلومات وصور ومقاطع فيديو للمكان المفضل.', show: '[data-app="photos"]',
      hint: 'افتح «الصور» لتتصفح صور الأماكن الجاهزة، ثم افتح «المفكرة» واكتب اسم المكان وجملتين أو ثلاثًا عنه (ما يميزه، وماذا يفعل الزائر فيه).',
      checks: [['تصفحت الصور في برنامج «الصور»', I => I.seen['open:photos']], ['كتبت معلومات عن المكان في «المفكرة» (١٢ كلمة فأكثر)', I => I.noteWords >= 12]] },
    { t: '<b>بعد ذلك أضيفوها إلى الشرائح:</b> افتح <b>باوربوينت</b>، وأنشئ <b>شريحتين</b> على الأقل عن المكان، واكتب عنوانًا ونصًّا في كل شريحة، ثم أدرج <b>صورة</b> ومقطع <b>فيديو</b>.', app: 'slides', target: '#sNew', tab: 'home', show: '[data-app="slides"]',
      hint: '«الصفحة الرئيسية ← شريحة جديدة» واختر «العنوان والمحتوى». انقر داخل المربعات واكتب. ثم من تبويب «إدراج» اضغط «صور» واختر صورة، و«فيديو» واختر مقطعًا.',
      checks: [['أنشأت شريحتين على الأقل لكل منهما عنوان', I => I.n >= 2 && I.titled >= 2, 0, I => ` (${AR(I.titled || 0)} من ${AR(I.n || 0)})`], ['كتبت نصًّا في الشرائح (١٢ كلمة فأكثر)', I => I.words >= 12, 0, I => ` (${AR(I.words || 0)} كلمة)`], ['أدرجت صورة', I => I.pics >= 1], ['أدرجت مقطع فيديو', I => I.videos >= 1]] },
    { t: '<b>نسّقوا العرض وأضيفوا تأثيرات حركية وانتقالية</b> ليظهر العرض التقديمي بشكل جذاب.', app: 'slides', target: '#sTrans', tab: 'trans',
      hint: 'غيّر السمة من «تصميم» أو نسّق الخط (حجم/لون/غامق). ثم من «انتقالات» اختر انتقالًا لكل شريحة (أو «تطبيق على الكل»). ثم حدّد صورة أو نصًّا واختر له تأثيرًا من «حركات».',
      checks: [['نسّقت النص أو غيّرت السمة/الخلفية', I => I.formatted], ['أضفت انتقالًا إلى كل الشرائح', I => I.transAll], ['أضفت تأثير حركة لعنصر واحد على الأقل', I => I.anims >= 1]] },
    { t: '<b>أخيرًا قدّموا العرض القصير في الفصل.</b>', app: 'slides', target: '#sShowStart', tab: 'show',
      hint: 'من تبويب «عرض الشرائح» اضغط «من البداية». انقر الشاشة أو اضغط السهم ← للتقدم حتى تظهر الحركات والانتقالات وتصل لنهاية العرض.',
      checks: [['شغّلت العرض من أول شريحة حتى نهايته', I => I.seenAll], ['شاهدت الانتقالات والحركات أثناء العرض', I => I.ranTrans >= 1 && (I.anims === 0 || I.ranAnim >= 1)]] },
    { t: '<b>إثراء:</b> احفظ العرض التقديمي باسم مناسب (مثل «مكاني المفضل»).', app: 'slides', target: '.sl-tabs .file', optional: 1,
      hint: 'اضغط «ملف» واكتب اسمًا يدل على المكان ثم «حفظ».',
      checks: [['حفظت العرض باسم مناسب', I => I.nameOk && I.saved, 1]] },
  ],
});
})();
