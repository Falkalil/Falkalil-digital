/* مشروع: سكراتش — الصف الرابع، الفصل الأول، الوحدة الرابعة «العمل مع البرمجة باستخدام سكراتش» (ص ١٥٧) */
(function () {
const { AR } = LAB, B = () => LAB.blocks, val = (b, n) => B().val(b, n);
const cat = I => (I.sprites || []).find(s => s.kind === 'cat');
const dotted = s => s.all.some(r => r.type === 'control_repeat' && val(r, 'TIMES') === 20 && r.inputs.DO && r.inputs.DO.all.some(m => m.type === 'motion_move' && val(m, 'STEPS') === 10) && ((r.inputs.DO.all.some(x => x.type === 'pen_down') && r.inputs.DO.all.some(x => x.type === 'pen_up')) || r.inputs.DO.all.some(x => x.type === 'pen_stamp')));
const loops = I => { const c = cat(I); return c ? c.scripts.filter(dotted) : []; };
LAB.registerProject('g4s1u4', {
  g: 4, s: 1, u: 4, unit: 'الوحدة الرابعة: العمل مع البرمجة باستخدام سكراتش', title: 'مشروع الوحدة: القطة في ملعب كرة السلة', page: 157, pages: [157],
  apps: ['blocks', 'notes', 'explorer'],
  intro: 'أنشئ مشروعًا جديدًا في <b>سكراتش</b> يحتوي على رسوم متحركة صغيرة، وتكون القطة في ملعبٍ كرة سلة تتحرك وترسم وتصدر صوتًا. اتبع الخطوات الآتية لإكمال المشروع. (ص ١٥٧)',
  info() { return B().info(); },
  steps: [
    { t: '<b>أضف الخلفية</b> «Basketball 1».', app: 'blocks', target: '#sbAddBg',
      hint: 'افتح «سكراتش»، ثم اضغط زر ➕ بجانب «المنصة» (اختر خلفية) واختر «ملعب كرة سلة (Basketball 1)».',
      checks: [['فتحت برنامج سكراتش', I => I.seen['open:blocks']], ['أضفت الخلفية Basketball 1 وهي الخلفية الحالية', I => I.backdrops && I.backdrops.includes('basketball1') && I.bg === 'basketball1']] },
    { t: '<b>أضف المقطع الصوتي</b> «Basketball bounce».', app: 'blocks', target: '.sb-tabs [data-t=sounds]', tab: 'sounds',
      hint: 'اختر القطة من قائمة الكائنات، ثم تبويب «الأصوات» ← «➕ اختر صوتًا» ← «ارتداد كرة السلة (Basketball bounce)».',
      checks: [['القطة تملك الصوت Basketball bounce', I => cat(I) && cat(I).sounds.includes('Basketball bounce')]] },
    { t: '<b>ضع القطة</b> في منتصف الدائرة على المنصة.', app: 'blocks', target: '#sbStage',
      hint: 'اسحب القطة بالفأرة (أو بإصبعك) إلى منتصف الدائرة البيضاء في أسفل الملعب، أو اكتب إحداثياتها في خانتي x وy.',
      checks: [['القطة في منتصف الدائرة', I => { const c = cat(I); return c && (c.placed || (Math.abs(c.x) <= 48 && Math.abs(c.y + 90) <= 38)); }]] },
    { t: '<b>اجعل القطة تتحرك 20 مرة</b>، عشر خطوات في كل مرة، بحيث تترك <b>خطًّا مُنقطًا</b> أثناء حركتها.', app: 'blocks', target: '.sb-tabs [data-t=code]', tab: 'code',
      hint: 'ابدأ بـ «عند النقر على 🏴» ثم «كرّر 20 مرة». داخل التكرار ضع: «أنزل القلم» ← «تحرّك 10 خطوة» ← «ارفع القلم» ← «تحرّك 10 خطوة». اضغط 🏴 للتجربة.',
      checks: [['برنامج: كرّر 20 مرة، تحرّك 10 خطوات، والقلم ينزل ويرتفع داخل التكرار', I => loops(I).length > 0], ['شغّلت البرنامج وظهر الخط المنقّط', I => I.ran > 0 && I.penStrokes >= 15, 0, I => ` (${AR(I.penStrokes || 0)} شرطة)`]] },
    { t: '<b>شغّل الصوت</b> أثناء تحرّك القطة.', app: 'blocks', target: '.sb-tabs [data-t=code]', tab: 'code',
      hint: 'من فئة «الصوت» اسحب «شغّل الصوت Basketball bounce» إلى داخل التكرار (مع لبنة التحرّك)، ثم اضغط 🏴.',
      checks: [['لبنة الصوت داخل التكرار', I => loops(I).some(s => s.all.some(r => r.type === 'control_repeat' && r.inputs.DO && r.inputs.DO.all.some(x => x.type === 'sound_play' && x.fields.SOUND === 'Basketball bounce')))], ['سُمع الصوت أثناء التشغيل', I => (I.soundsPlayed || []).includes('Basketball bounce')]] },
    { t: '<b>احفظ المشروع</b> باسم مناسب.', app: 'blocks', target: '#sbSave', optional: 1,
      hint: 'اضغط «💾 حفظ» واكتب اسمًا مثل «القطة والكرة».',
      checks: [['حفظت المشروع (ملف sb3)', I => I.savedFile && I.nameChanged !== undefined && I.saved, 1]] },
  ],
});
})();
