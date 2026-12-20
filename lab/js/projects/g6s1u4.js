/* مشروع: الغوص وصيد الأسماك — الصف السادس، الفصل الأول، الوحدة الرابعة «البرمجة باستخدام سكراتش» (ص ١٩١) */
(function () {
const { AR } = LAB, B = () => LAB.blocks;
const of = (I, k) => (I.sprites || []).filter(s => s.kind === k);
const diver = I => of(I, 'diver')[0];
const keysOf = I => { const d = diver(I); if (!d) return []; const ks = new Set(); d.scripts.forEach(s => { if (s.type === 'event_key' && s.next && s.all.some(x => /^motion_/.test(x.type))) ks.add(s.fields.KEY); }); return [...ks]; };
const swimmer = (I, k) => of(I, k).some(s => s.scripts.some(sc => sc.type === 'event_flag' && sc.all.some(x => x.type === 'motion_goto' || x.type === 'motion_setx') && sc.all.some(x => (x.type === 'control_forever' || x.type === 'control_repeat' || x.type === 'control_until') && x.inputs.DO && x.inputs.DO.all.some(m => m.type === 'motion_changex' || m.type === 'motion_move' || m.type === 'motion_glide')) ));
const looksIn = (I, k) => of(I, k).some(s => s.types.some(t => t === 'looks_nextcostume' || t === 'looks_changesize' || t === 'looks_setsize'));
const moved = (I, k) => of(I, k).some(s => s.travel && s.travel.xmax - s.travel.xmin >= 150);
const touches = (I, k) => { const d = diver(I), o = of(I, k)[0]; return !!(d && o && d.scripts.some(sc => sc.all.some(x => x.type === 'sense_touching' && x.fields.OBJ === o.id))); };
LAB.registerProject('g6s1u4', {
  g: 6, s: 1, u: 4, unit: 'الوحدة الرابعة: البرمجة باستخدام سكراتش', title: 'مشروع الوحدة: الغوص وصيد الأسماك', page: 191, pages: [191],
  apps: ['blocks', 'notes', 'explorer'],
  intro: 'صمّم لعبة <b>الغوص وصيد الأسماك</b> في سكراتش: غوّاص يتحرك تحت الماء بلوحة المفاتيح، يجمع المفاتيح ويتجنّب الأسماك وقناديل البحر. (ص ١٩١)',
  info() { return B().info(); },
  steps: [
    { t: 'في البداية <b>أنشئ مشروعًا جديدًا</b> في سكراتش و<b>سمِّه</b>، ثم اختر <b>الخلفية</b> التي ستحتاجها اللعبة.', app: 'blocks', target: '#sbAddBg',
      hint: 'اكتب اسم المشروع في الخانة أعلى النافذة (مثل «الغوص وصيد الأسماك»). ثم ➕ بجانب «المنصة» واختر «تحت الماء (Underwater 1)».',
      checks: [['فتحت برنامج سكراتش', I => I.seen['open:blocks']], ['سمّيت المشروع', I => I.nameChanged], ['اخترت الخلفية Underwater 1', I => I.bg === 'underwater1']] },
    { t: '<b>حدّد الكائنات</b> المناسبة: الغوّاص (Diver1)، المفتاح (Key)، السمكة (Fish)، قنديل البحر (Jellyfish).', app: 'blocks', target: '#sbAddSp',
      hint: 'اضغط ➕ بجانب الكائنات وأضف الكائنات الأربعة من المكتبة. يمكنك حذف القطة.',
      checks: [['أضفت الغوّاص', I => of(I, 'diver').length > 0], ['أضفت المفتاح', I => of(I, 'key').length > 0], ['أضفت السمكة', I => of(I, 'fish').length > 0], ['أضفت قنديل البحر', I => of(I, 'jellyfish').length > 0]] },
    { t: '<b>برمج الغوّاص1</b> (Diver1) ليتحرك حول المنصة باستخدام لوحة المفاتيح، ثم اختر المفاتيح التي تريدها للحركة.', app: 'blocks', target: '.sb-tabs [data-t=code]', tab: 'code',
      hint: 'اختر الغوّاص. استعمل «عند الضغط على مفتاح [سهم لليمين]» ← «غيّر x بمقدار 10»، وكرّر لبقية الأسهم (y للأعلى والأسفل).',
      checks: [['الغوّاص يتحرك بمفتاحين على الأقل', I => keysOf(I).length >= 2, 0, I => ` (${AR(keysOf(I).length)})`], ['جرّبت الضغط على المفاتيح', I => Object.keys(I.keysUsed || {}).length > 0, 1]] },
    { t: '<b>أنشئ المقاطع البرمجية</b> للسمكة والكائن قنديل البحر والمفتاح لتجعلها تتحرك من الجانب الأيمن إلى الجانب الأيسر على المنصة. حاول أن تجعل الحركة واقعية قدر الإمكان، ولا تنسَ تغيير مظاهرها أيضًا.', app: 'blocks', target: '.sb-tabs [data-t=code]', tab: 'code',
      hint: 'لكل كائن: «عند النقر على 🏴» ← «اذهب إلى x: 220 y: …» ← «كرّر باستمرار» ← («غيّر x بمقدار -3» + «المظهر التالي»). استخدم «اختر عددًا عشوائيًا» لـ y لتكون الحركة أكثر واقعية.',
      checks: [['السمكة: تبدأ من اليمين وتتحرك', I => swimmer(I, 'fish')], ['قنديل البحر: يتحرك', I => swimmer(I, 'jellyfish')], ['المفتاح: يتحرك', I => swimmer(I, 'key')], ['غيّرت مظاهرها (المظهر التالي أو الحجم)', I => looksIn(I, 'fish') && looksIn(I, 'jellyfish')], ['شغّلت اللعبة فتحركت الكائنات الثلاثة', I => moved(I, 'fish') && moved(I, 'jellyfish') && moved(I, 'key')]] },
    { t: '<b>أضف المزيد من المقاطع</b> للغوّاص1: تكسب <b>نقاطًا</b> عندما تمسك بمفتاح وتفقدها عندما تلمسها سمكة أو قنديل بحر.', app: 'blocks', target: '.sb-tabs [data-t=code]', tab: 'code',
      hint: 'من «المتغيرات» أنشئ متغيرًا اسمه «نقاط». للغوّاص: «كرّر باستمرار» ← «إذا يلامس المفتاح إذًا غيّر نقاط بمقدار 1» و«إذا يلامس السمكة أو قنديل البحر إذًا غيّر نقاط بمقدار -1».',
      checks: [['أنشأت متغير النقاط', I => I.vars && I.vars.length > 0], ['الغوّاص: يلامس المفتاح ← يكسب نقاطًا', I => { const d = diver(I), k = of(I, 'key')[0]; return !!(d && k && d.scripts.some(sc => sc.all.some(f => f.type === 'control_if' && f.inputs.COND && f.inputs.COND.all.some(x => x.type === 'sense_touching' && x.fields.OBJ === k.id) && f.inputs.DO && f.inputs.DO.all.some(x => x.type === 'math_change' && B().val(x, 'DELTA') > 0)))); }], ['الغوّاص: يلامس سمكة أو قنديلًا ← يفقد نقاطًا', I => { const d = diver(I), ids = of(I, 'fish').concat(of(I, 'jellyfish')).map(s => s.id); return !!(d && d.scripts.some(sc => sc.all.some(f => f.type === 'control_if' && f.inputs.COND && f.inputs.COND.all.some(x => x.type === 'sense_touching' && ids.includes(x.fields.OBJ)) && f.inputs.DO && f.inputs.DO.all.some(x => x.type === 'math_change' && B().val(x, 'DELTA') < 0)))); }]] },
    { t: 'اكتمل المشروع. <b>شغّل المقطع البرمجي واختبره</b>. استمتع باللعبة.', app: 'blocks', target: '#sbFlag',
      hint: 'اضغط 🏴 وحرّك الغوّاص بالأسهم (أو بأزرار الأسهم تحت المنصة) ولاحظ تغيّر النقاط.',
      checks: [['شغّلت اللعبة', I => I.ran > 0], ['تغيّرت قيمة النقاط أثناء اللعب', I => Object.keys(I.varsChanged || {}).length > 0]] },
  ],
});
})();
