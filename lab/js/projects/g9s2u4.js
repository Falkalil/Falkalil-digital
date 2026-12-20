/* مشروع: قلعة المحطِّم — الصف الثالث المتوسط، الفصل الثاني، الوحدة الرابعة «مستشعرات الروبوت» (ص ٤٢٣) */
(function () {
const { AR } = LAB;
const has = (d, t, f) => d.some(x => x.t === t && (!f || f(x)));
const corr = I => I.vx.proc('corrections of route');
const starter = { blocks: { languageVersion: 0, blocks: [{ type: 'robot_start', x: 215, y: 24, next: { block: { type: 'vx_setdrv', inputs: { V: { shadow: { type: 'math_number', fields: { NUM: 70 } } } }, next: { block: { type: 'robot_forever', inputs: { DO: { block: { type: 'controls_whileUntil', fields: { MODE: 'UNTIL' }, inputs: { DO: { block: { type: 'variables_set', fields: { VAR: { id: 'counter' } }, inputs: { VALUE: { shadow: { type: 'math_number', fields: { NUM: 0 } } } } } } } } } } } } } } }] }, variables: [{ name: 'counter', id: 'counter' }] };
LAB.registerProject('g9s2u4', {
  g: 9, s: 2, u: 4, unit: 'الوحدة الرابعة: مستشعرات الروبوت', title: 'مشروع الوحدة: قلعة المحطِّم', page: 423, pages: [423, 424], scene: 'castle', vex: 1, rbStart: starter,
  apps: ['robot', 'notes', 'explorer'],
  intro: 'في هذا المشروع ستستخدم ملعب <b>Castle Crasher</b> وستبرمج الروبوت لتحطيم جميع قلاع الملعب. تعتمد حركة الروبوت على مستشعراته: <b>العين السفلية</b> و<b>مستشعر المسافة</b> و<b>مستشعر الاصطدام الأيسر</b>. (ص ٤٢٣)',
  info: () => LAB.robot.info(),
  steps: [
    { t: '<b>الجزء المفقود:</b> أكمل المقطع ليُحطّم الروبوت القلعة <b>حتى تكتشف العين السفلية اللون الأحمر</b>: إذا اكتشف مستشعر المسافة كائنًا أو ضُغط الاصطدام الأيسر فيتحرك للأمام؛ وإذا ضُغط الأيسر فقط أثناء الحركة للأمام فينعطف يسارًا؛ وإلا فينعطف يمينًا.', app: 'robot', target: '#rbWs', show: '[data-app="robot"]',
      hint: 'المقطع الجاهز فيه «كرر حتى …». ضع في شرطه «العين السفلية تكتشف اللون أحمر؟». في داخله: «إذا (مستشعر المسافة اكتشف كائنًا؟ أو الاصطدام الأيسر مضغوط؟) → تحرّك للأمام باستمرار، وبداخلها: إذا الأيسر مضغوط → انعطف يسارًا باستمرار»، «وإلا → انعطف يمينًا باستمرار». ثم شغّل وراقب الروبوت.',
      checks: [['فتحت برنامج الروبوت', I => I.seen['open:robot']], ['شرط التكرار: العين السفلية تكتشف الأحمر، وفي الداخل مستشعر المسافة والاصطدام الأيسر', I => I.has('vx_eyecol') && I.has('vx_found') && I.has('vx_bump') && I.has('controls_whileUntil') && I.has('controls_if')], ['حركة الأمام والانعطاف يمينًا ويسارًا باستمرار', I => I.has('vx_drivecont') && I.vx.mainD.filter(x => x.t === 'vx_turncont').length >= 2], ['حطّم الروبوت قلعة (عنصر) واحدًا على الأقل', I => I.vx.ever.knocked >= 1, 0, I => ' (' + AR(I.vx.ever.knocked) + ')'], ['اكتشفت العين السفلية اللون الأحمر أثناء التشغيل', I => I.vx.ever.redSeen > 0]] },
    { t: '<b>تصحيح المسار:</b> عندما يكون الروبوت في المنطقة الحمراء يجب أن يصحّح موضعه. أنشئ عنصر البرمجة الجديد <b>Corrections of route</b> وأضفه إلى المقطع.', app: 'robot', target: '#rbWs',
      hint: 'عنصر جديد باسم Corrections of route: «غيّر counter بمقدار ١»، تحرّك للأمام ٧٠ مم، انعطف يسارًا ٢٥°، تحرّك للخلف ٢٥٠ مم، «إذا ١ < counter» { انعطف يسارًا ١١٠°، تحرّك للأمام ٤٠٠ مم، اجعل counter = ٠ }. ثم استدعِه داخل «إلى الأبد» بعد «كرر حتى».',
      checks: [['أنشأت العنصر باسم Corrections of route', I => !!corr(I)], ['محتواه: تغيير counter وحركات التصحيح (٧٠ و٢٥٠ و٤٠٠ مم، انعطاف ٢٥° و١١٠°) وشرط إذا', I => { const p = corr(I); return !!p && has(p.d, 'math_change') && has(p.d, 'controls_if') && [70, 250, 400].every(n => has(p.d, 'vx_drive', x => x.lit && x.lit.DIST === n)) && [25, 110].every(n => has(p.d, 'vx_turn', x => x.lit && x.lit.DEG === n)); }], ['أضفته إلى المقطع الرئيس ونُفّذ عند الوصول إلى المنطقة الحمراء', I => I.vx.callNames.some(n => String(n).trim().toLowerCase() === 'corrections of route') && Object.entries(I.vx.ever.calls).some(([k, v]) => k.trim().toLowerCase() === 'corrections of route' && v >= 1)]] },
    { t: '<b>الملعب الديناميكي:</b> جرّب مقطعك في ملعب <b>Dynamic Castle Crasher</b>. تذكّر أن زر «تحديث (Refresh)» يغيّر مواضع القلاع.', app: 'robot', target: '#rbScene', optional: 1,
      hint: 'غيّر «الساحة» إلى «ملعب قلعة المحطِّم الديناميكي»، اضغط «🔄 تحديث (Refresh)» ثم شغّل المقطع.',
      checks: [['اخترت الملعب الديناميكي وضغطت «تحديث» ثم حطّم الروبوت قلعة', I => I.scene === 'castledyn' && I.vx.refreshes >= 1 && I.vx.knocked >= 1, 1]] },
  ],
});
})();
