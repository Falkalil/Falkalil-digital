/* مشروع: تحرير صور المنتخب السعودي — الصف الرابع، الفصل الثاني، الوحدة الثالثة «استخدام الوسائط المتعددة» (ص ٢٧٠) */
(function () {
const { AR } = LAB;
/* صور لاعبين برسم SVG: مع عيوب يصلحها الطالب (عين حمراء، بقع داكنة، دوران جانبي، إضاءة ضعيفة) */
function scene(o) {
  o = o || {}; const eye = o.red ? '#e01b16' : '#2b1b10';
  const P = (x, num, s) => { s = s || 1; return `<g transform="translate(${x} 0) scale(${s})" ><rect x="-22" y="150" width="44" height="62" rx="10" fill="#0b7a43"/><rect x="-22" y="150" width="44" height="12" fill="#fff" opacity=".85"/><text x="0" y="196" font-size="24" font-weight="800" text-anchor="middle" fill="#fff" font-family="Arial">${num}</text><rect x="-18" y="210" width="36" height="34" fill="#fff"/><rect x="-16" y="244" width="12" height="30" fill="#e0b48a"/><rect x="4" y="244" width="12" height="30" fill="#e0b48a"/><rect x="-18" y="268" width="14" height="10" fill="#fff"/><rect x="4" y="268" width="14" height="10" fill="#fff"/><circle cx="0" cy="118" r="30" fill="#e0b48a"/><path d="M-30 112 Q0 70 30 112 Q10 96 -30 112Z" fill="#2a1a10"/><ellipse cx="-11" cy="118" rx="8" ry="6" fill="#fff"/><ellipse cx="11" cy="118" rx="8" ry="6" fill="#fff"/><circle cx="-11" cy="118" r="${o.red ? 4.6 : 3.4}" fill="${eye}"/><circle cx="11" cy="118" r="${o.red ? 4.6 : 3.4}" fill="${eye}"/><path d="M-9 136 Q0 143 9 136" stroke="#7a3b22" stroke-width="3" fill="none"/></g>`; };
  const g = `<rect y="215" width="400" height="85" fill="#4cae4f"/><path d="M0 215 L400 215" stroke="#fff" stroke-width="3"/><rect y="0" width="400" height="95" fill="${o.dark ? '#1a2a38' : '#9fd6f2'}"/><g fill="${o.dark ? '#2e3b47' : '#7e8f9c'}"><rect x="0" y="70" width="400" height="32"/></g>${o.fans ? '<g fill="#c6d3de">' + Array.from({ length: 30 }, (_, i) => `<circle cx="${i * 14 + 6}" cy="${80 + (i % 3) * 5}" r="5"/>`).join('') + '</g>' : ''}${P(o.x1 || 140, o.n1 || 10)}${o.two === false ? '' : P(o.x2 || 260, o.n2 || 7)}<circle cx="${o.bx || 200}" cy="262" r="12" fill="#fff" stroke="#222" stroke-width="2"/><path d="M${(o.bx || 200) - 6} 258l6-5 6 5-3 7h-6z" fill="#222"/>`;
  const dark = o.dark ? '<rect width="400" height="300" fill="#000" opacity=".5"/>' : '';
  const spots = (o.spots || []).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2f2f33" opacity=".92"/>`).join('');
  const body = `<g>${g}${dark}${spots}</g>`;
  if (o.side) return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="#222"/><g transform="translate(0 400) rotate(-90)">${body}</g></svg>`);
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">${body}</svg>`);
}
const cup = LAB.svg('<rect y="230" width="400" height="70" fill="#4cae4f"/><path d="M150 90h100v50q0 40-50 50-50-10-50-50z" fill="#f2c230" stroke="#c99a10" stroke-width="3"/><rect x="190" y="190" width="20" height="30" fill="#f2c230"/><rect x="165" y="218" width="70" height="14" rx="4" fill="#0b7a43"/><path d="M150 100q-30 0-30 25t32 25M250 100q30 0 30 25t-32 25" fill="none" stroke="#f2c230" stroke-width="8"/><g fill="#fff"><circle cx="60" cy="50" r="3"/><circle cx="330" cy="70" r="3"/><circle cx="300" cy="30" r="2"/></g>', '#16415c');
const IMG = {
  a: scene({ red: 1, x1: 130, x2: 270, n1: 9, n2: 14 }),
  b: scene({ red: 1, x1: 160, x2: 250, n1: 10, n2: 7, bx: 205, two: true }),
  c: scene({ spots: [[60, 30, 8], [330, 55, 9], [200, 18, 7]], x1: 150, x2: 250, n1: 1, n2: 5 }),
  d: scene({ side: 1, x1: 140, x2: 260, n1: 6, n2: 11 }),
  e: scene({ dark: 1, fans: 1, spots: [[40, 40, 8]], x1: 150, x2: 250, n1: 8, n2: 3 }),
  f: cup,
};
const W = {
  shortcuts: [['اتحاد القدم السعودي', 'www.sfa-gallery.org.sa']],
  sites: [
    { url: 'www.sfa-gallery.org.sa', title: 'معرض صور المنتخب السعودي لكرة القدم — الاتحاد السعودي لكرة القدم', name: 'معرض الاتحاد السعودي لكرة القدم', kind: 'gov', trust: 'good', rank: 6, hdr: '#0b7a43', ic: '⚽', updated: '١٤٤٨/٠٦/٠٢ هـ',
      kw: 'المنتخب السعودي لكرة القدم صور الأخضر لاعبي المنتخب مباراة كأس البطولة', desc: 'معرض صور رسمي للمنتخب السعودي لكرة القدم في المباريات والتدريبات.',
      imgs: [{ n: 'لاعبو المنتخب السعودي قبل المباراة', src: IMG.a, kw: 'المنتخب السعودي لكرة القدم لاعبي الأخضر صور' }, { n: 'احتفال لاعبي المنتخب بالهدف', src: IMG.b, kw: 'المنتخب السعودي لكرة القدم احتفال هدف صور' }, { n: 'المنتخب السعودي في المران', src: IMG.c, kw: 'المنتخب السعودي لكرة القدم تدريب مران صور' }, { n: 'لاعبا المنتخب السعودي (صورة جانبية)', src: IMG.d, kw: 'المنتخب السعودي لكرة القدم لاعبين صور' }, { n: 'جماهير المنتخب في المدرج', src: IMG.e, kw: 'المنتخب السعودي لكرة القدم جماهير مدرج صور' }, { n: 'كأس البطولة', src: IMG.f, kw: 'المنتخب السعودي لكرة القدم كأس بطولة صور' }],
      html: `<h1>معرض صور المنتخب السعودي لكرة القدم</h1><p>يضم هذا المعرض صورًا للاعبي المنتخب السعودي في المباريات والتدريبات. يمكنك حفظ الصور واستخدامها في مشاريعك المدرسية مع ذكر المصدر.</p><figure><img src="${IMG.a}" data-n="لاعبو المنتخب السعودي قبل المباراة" alt="لاعبو المنتخب"><figcaption>لاعبو المنتخب السعودي قبل المباراة</figcaption></figure><figure><img src="${IMG.f}" data-n="كأس البطولة" alt="كأس البطولة"><figcaption>كأس البطولة</figcaption></figure>` },
    { url: 'www.sports-news.com.sa/national-team', title: 'أخبار المنتخب السعودي لكرة القدم — الرياضة اليوم', name: 'الرياضة اليوم', kind: 'news', trust: 'good', hdr: '#8a1c1c', ic: '📰', updated: '١٤٤٨/٠٦/٠٤ هـ',
      kw: 'المنتخب السعودي لكرة القدم اخبار الاخضر مباراة صور', desc: 'آخر أخبار المنتخب السعودي لكرة القدم وصور من المباريات.',
      imgs: [{ n: 'المنتخب السعودي يستعد للمباراة', src: IMG.c, kw: 'المنتخب السعودي لكرة القدم استعداد صور' }, { n: 'لقطة من مباراة المنتخب', src: IMG.b, kw: 'المنتخب السعودي لكرة القدم مباراة صور' }],
      html: `<h1>أخبار المنتخب السعودي</h1><p>يواصل المنتخب السعودي لكرة القدم تحضيراته للمباريات القادمة، ويحضر الجماهير التدريبات لدعم اللاعبين.</p>` },
  ],
};
/* التصحيح: قراءة الحالة */
function nums(t) { return (String(t || '').replace(/[\u0660-\u0669]/g, d => d.charCodeAt(0) - 1632).match(/\d+/g) || []).map(Number); }
function voted(t) { const n = nums(t); for (let i = 5; i < n.length; i++) { const f = n.slice(i - 5, i); if (f.every(v => v >= 1 && v <= 10) && f.reduce((a, b) => a + b, 0) === n[i]) return true; } return false; }
function info() {
  const B = LAB.browser.info(), st = LAB.browser.st(), M = LAB.media.info(), R = LAB.recorder.info();
  return Object.assign({}, B, { bing: st.searches.some(s => s.e === 'bing'), team: st.searches.some(s => /منتخب|المنتخب/.test(LAB.nz(s.q)) || /منتخب/.test(s.q)), M, R, voted: voted(LAB.st('notes', '')) });
}
LAB.registerProject('g4s2u3', {
  g: 4, s: 2, u: 3, unit: 'الوحدة الثالثة: استخدام الوسائط المتعددة', title: 'مشروع الوحدة: تحرير صور المنتخب السعودي', page: 270, pages: [270, 271, 272],
  apps: ['browser', 'media', 'files', 'notes', 'recorder'], web: W,
  intro: '<b>وسِّع معرفتك حول تحرير الصور.</b> شكّل فريقًا من زملائك، وابحثوا في الشبكة العنكبوتية عن صور المنتخب السعودي لكرة القدم، وحرِّر مع الفريق تلك الصور لتبدو أفضل. (ص ٢٧٠)',
  info,
  steps: [
    { t: '<b>افتح متصفحك</b> وانتقل إلى محرك البحث <b>بينج</b>. (ص ٢٧٠)', app: 'browser', target: '#brGo', show: '[data-app="browser"]',
      hint: 'افتح «Edge» من سطح المكتب. ستجد مربع البحث في صفحة «بينج». اكتب كلمات البحث ثم اضغط 🔍.',
      checks: [['فتحت المتصفح', I => I.seen['open:browser']], ['بحثت باستخدام محرك البحث بينج', I => I.bing]] },
    { t: '<b>اعثر على صور</b> المنتخب السعودي لكرة القدم، واحفظ خمس صور على الأقل في جهازك. (ص ٢٧٠)', app: 'browser', target: '.br-view',
      hint: 'ابحث عن «صور المنتخب السعودي لكرة القدم» ثم افتح تبويب «صور». اضغط الصورة لتكبيرها ثم «حفظ الصورة» واختر مجلد «المستندات».',
      checks: [['بحثت عن صور المنتخب السعودي', I => I.team], ['حفظت ٥ صور على الأقل في جهازك', I => I.savedImgs >= 5, 0, I => ` (${AR(Math.min(I.savedImgs || 0, 5))} من ٥)`]] },
    { t: '<b>حرِّر تلك الصور</b> مع الفريق، وأصلح العيوب مثل <b>العيون الحمراء</b> وغيرها. (ص ٢٧٠)', app: 'media', target: '.pm-grid', show: '[data-app="media"]',
      hint: 'افتح «الصور»، اضغط صورة ثم «تحرير وإنشاء ← تحرير». من تبويب «تعديلات» اختر «العين الحمراء» واضغط على العين، وجرّب «إصلاح الأخطاء» لإزالة البقع الداكنة، أو «قص وتدوير». ثم اضغط «حفظ نسخة».',
      checks: [['فتحت برنامج «الصور»', I => I.seen['open:media']], ['أصلحت العين الحمراء في صورة وحفظتها', I => I.M.redfix.length >= 1], ['أصلحت عيبًا آخر (بقعة داكنة أو تدوير أو قص) وحفظت الصورة', I => I.M.spot.length + I.M.rot.length + I.M.crop.length >= 1]] },
    { t: '<b>أضف بعض التأثيرات</b> على الصور. (ص ٢٧٠)', app: 'media', target: '.pm-tabs', tab: 'filt',
      hint: 'في وضع التحرير اختر تبويب «عوامل التصفية» وجرّب تأثيرًا مثل «قديمة» أو «أبيض وأسود»، أو عدّل السطوع من «تعديلات»، ثم «حفظ نسخة». طبّق تأثيرًا على صورتين.',
      checks: [['طبّقت تأثيرًا على صورتين وحفظتهما', I => I.M.filt.length >= 2, 0, I => ` (${AR(Math.min(I.M.filt.length, 2))} من ٢)`]] },
    { t: '<b>اختاروا أفضل خمس صور</b> واطبعوها وشاركوها مع المجموعات الأخرى في الصف. (ص ٢٧٠)', app: 'media', target: '#pmSel',
      hint: 'في «المجموعة» اضغط «تحديد»، ثم اختر خمس صور (يفضّل المعدّلة)، واضغط «طباعة» ثم «مشاركة».',
      checks: [['طبعت خمس صور مختلفة (٣ منها معدّلة على الأقل)', I => I.M.printed.length >= 5 && I.M.printedEdited.length >= 3, 0, I => ` (${AR(Math.min(I.M.printed.length, 5))} من ٥)`], ['شاركت الصور مع المجموعات الأخرى', I => I.M.sharedImgs.length >= 5]] },
    { t: '<b>صوّتوا على الصور:</b> أعطِ كل صورة من الصور الخمس درجة من ١ إلى ١٠، ثم اجمع النقاط وسجّل المجموع في المفكرة. (ص ٢٧٠)', app: 'notes', optional: 1, show: '[data-app="notes"]',
      hint: 'افتح «المفكرة» واكتب الدرجات الخمس ثم المجموع، مثل: ٨ ٩ ٧ ٩ ١٠ والمجموع ٤٣.',
      checks: [['كتبت خمس درجات (١ إلى ١٠) ثم مجموعها في المفكرة', I => I.voted, 1]] },
    { t: '<b>إثراء:</b> سجّل بصوتك تعليقًا قصيرًا تعرّف فيه بالصور باستخدام «مسجل الصوت»، ثم استمع إليه. (ص ٢٧٢: مهارة تسجيل مقاطع الصوت وتشغيلها)', app: 'recorder', target: '#vrMic', show: '[data-app="recorder"]', optional: 1,
      hint: 'افتح «مسجل الصوت»، اضغط الميكروفون وتحدث ثم اضغط «إيقاف التسجيل». سيُحفظ التسجيل تلقائيًّا؛ اضغط «تشغيل» لتسمعه.',
      checks: [['سجّلت مقطعًا صوتيًّا', I => I.R.recs >= 1, 1], ['شغّلت المقطع الصوتي', I => I.R.played, 1]] },
  ],
});
})();
