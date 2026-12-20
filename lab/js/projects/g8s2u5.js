/* مشروع: حديقة الزهور — الصف الثاني المتوسط، الفصل الثاني، الوحدة الخامسة «برمجة الروبوت» (ص ٣٩١) */
(function () {
const { AR } = LAB;
const has = (d, t, f) => d.some(x => x.t === t && (!f || f(x)));
const petal = I => I.vx.proc('petal');
const others = I => I.vx.procs.filter(p => String(p.name).trim().toLowerCase() !== 'petal');
const callsPetal = (p, n) => has(p.d, 'procedures_callnoreturn', x => String(x.name).trim().toLowerCase() === 'petal' && x.args[0] === n);
LAB.registerProject('g8s2u5', {
  g: 8, s: 2, u: 5, unit: 'الوحدة الخامسة: برمجة الروبوت', title: 'مشروع الوحدة: حديقة الزهور', page: 391, pages: [391, 392], scene: 'vxgarden', vex: 1,
  apps: ['robot', 'notes', 'explorer'],
  intro: 'في هذا المشروع ستبرمج <b>حديقة زهور</b> تتكوّن من ثلاث زهور (حمراء وزرقاء وحمراء) باستخدام <b>عناصر البرمجة الجديدة (My Blocks)</b> ومعاملات الإدخال الرقمية. (ص ٣٩١)',
  info: () => LAB.robot.info(),
  steps: [
    { t: '<b>عنصر البتلة:</b> أنشئ عنصر البرمجة الجديد <b>Petal</b> بمعامل إدخال رقمي اسمه <b>Petal side length</b>.', app: 'robot', target: '#rbWs', show: '[data-app="robot"]',
      hint: 'من فئة «عناصر البرمجة» اضغط «أنشئ عنصرًا» وسمّه Petal، ثم افتح ⚙ وأضف مُدخلًا رقميًّا باسم Petal side length. داخله: كرّر ٩ مرات {تحرّك للأمام «Petal side length» مم، انعطف يمينًا ١٠°}، ثم انعطف يمينًا ٩٠°، ثم كرّر ٩ مرات نفس الحركة.',
      checks: [['فتحت برنامج الروبوت', I => I.seen['open:robot']], ['أنشأت عنصرًا باسم Petal له معامل رقمي', I => !!petal(I) && petal(I).params.length >= 1], ['فيه تكراران (٩ مرات) وحركة بطول المعامل وانعطاف ١٠°', I => { const p = petal(I); return !!p && p.d.filter(x => x.t === 'controls_repeat_ext' && x.lit && x.lit.TIMES === 9).length >= 2 && has(p.d, 'vx_drive', x => x.lit && typeof x.lit.DIST === 'string') && p.d.filter(x => x.t === 'vx_turn' && x.lit && x.lit.DEG === 10).length >= 2; }]] },
    { t: '<b>الزهرة دون الجزء الأخضر:</b> أنشئ عنصرًا جديدًا للزهرة: القلم <b>نحيف للغاية</b> ومنزل، و<b>٨ بتلات</b> يدور بعد كل بتلة <b>١٣٥</b> درجة، وقيمة <b>Petal side length = ٣٥</b>.', app: 'robot', target: '#rbWs',
      hint: 'أنشئ عنصرًا جديدًا (مثلًا Flower): «اجعل القلم للأسفل»، «اضبط عرض القلم نحيف للغاية»، «كرر ٨ مرات { Petal ٣٥ ، انعطف يمينًا ١٣٥ }».',
      checks: [['عنصر الزهرة يستدعي Petal بالقيمة ٣٥ داخل تكرار ٨ مرات', I => others(I).some(p => callsPetal(p, 35) && has(p.d, 'controls_repeat_ext', x => x.lit && x.lit.TIMES === 8))], ['فيه انعطاف ١٣٥° وإعداد القلم (نحيف للغاية ومنزل)', I => others(I).some(p => has(p.d, 'vx_turn', x => x.lit && x.lit.DEG === 135) && has(p.d, 'vx_penwidth', x => x.f && x.f.W === 'xthin') && has(p.d, 'vx_pen', x => x.f && x.f.P === 'down'))]] },
    { t: '<b>الزهرة كاملة:</b> أنشئ عنصرًا للزهرة مع <b>الجزء الأخضر</b> (الجذع والأوراق): زاوية المواجهة <b>٠</b>، ثم الزهرة السابقة، ثم <b>Petal بقيمة ٤٥</b> للأوراق، ولون القلم أخضر.', app: 'robot', target: '#rbWs',
      hint: 'عنصر جديد (مثلًا FullFlower): «اضبط زاوية المواجهة إلى ٠»، استدعِ عنصر الزهرة، «لون القلم أخضر»، «تحرّك للخلف» للجذع، ثم انعطف واستدعِ Petal بالقيمة ٤٥ لكل ورقة.',
      checks: [['عنصر يضبط زاوية المواجهة على ٠ ويستدعي عنصر الزهرة', I => others(I).some(p => has(p.d, 'vx_turnto', x => x.lit && x.lit.DEG === 0) && has(p.d, 'procedures_callnoreturn', x => String(x.name).trim().toLowerCase() !== 'petal'))], ['يستدعي Petal بالقيمة ٤٥ ويضبط لون القلم أخضر', I => others(I).some(p => callsPetal(p, 45) && has(p.d, 'vx_pencolor', x => x.f && x.f.C === 'green'))]] },
    { t: '<b>الموضع الأولي:</b> في المقطع الرئيس: انعطف <b>يسارًا ٩٠</b> درجة، تحرّك للأمام <b>٥٥٠ مم</b>، وانعطف <b>يمينًا ٩٠</b> درجة.', app: 'robot', target: '#rbRun',
      hint: 'تحت «عند بدء التشغيل» ضع الحركات الثلاث قبل التكرار.',
      checks: [['انعطاف يسار ٩٠° ثم تحرّك ٥٥٠ مم ثم انعطاف يمين ٩٠° في المقطع الرئيس', I => has(I.vx.mainD, 'vx_turn', x => x.f.DIR === 'L' && x.lit.DEG === 90) && has(I.vx.mainD, 'vx_drive', x => x.lit.DIST === 550) && has(I.vx.mainD, 'vx_turn', x => x.f.DIR === 'R' && x.lit.DEG === 90)]] },
    { t: '<b>العدّاد واللون:</b> استخدم <b>تكرار ٣ مرات</b> مع المتغير <b>Counter</b> يزداد ١ في كل تكرار، وبرمج اللون <b>أحمر</b> للرقم الفردي و<b>أزرق</b> للزوجي.', app: 'robot', target: '#rbWs',
      hint: 'أنشئ المتغير Counter من فئة «المتغيرات». داخل التكرار: «غيّر Counter بمقدار ١»، ثم «إذا (Counter فردي) … لون القلم أحمر، وإلا … أزرق» (لبنة «فردي» من فئة «العمليات»، أو باقي القسمة على ٢).',
      checks: [['تكرار ٣ مرات ومتغير يزداد بمقدار ١', I => has(I.vx.mainD, 'controls_repeat_ext', x => x.lit && x.lit.TIMES === 3) && has(I.vx.mainD, 'math_change')], ['شرط الفردي/الزوجي (فردي أو باقي القسمة) مع لوني القلم أحمر وأزرق', I => (has(I.vx.mainD, 'math_number_property') || has(I.vx.mainD, 'math_modulo')) && has(I.vx.mainD, 'controls_if') && has(I.vx.mainD, 'vx_pencolor', x => x.f.C === 'red') && has(I.vx.mainD, 'vx_pencolor', x => x.f.C === 'blue')]] },
    { t: '<b>ارسم الحديقة:</b> في كل تكرار: ارسم الزهرة كاملة (مع الجزء الأخضر)، ثم حرّك الروبوت إلى الموضع الذي ستُرسم فيه الزهرة التالية. شغّل المقطع.', app: 'robot', target: '#rbRun',
      hint: 'بعد استدعاء عنصر الزهرة الكاملة: ارفع القلم، عُد إلى وسط الزهرة، ثم انعطف يمينًا ٩٠° وتحرّك ٥٥٠ مم وانعطف يسارًا ٩٠°. اضبط السرعة ٢٠× للتشغيل السريع.',
      checks: [['استُدعي عنصر الزهرة الكاملة ٣ مرات', I => Object.entries(I.vx.procCalls).some(([k, v]) => k.trim().toLowerCase() !== 'petal' && v >= 3)], ['رُسمت زهرتان حمراوان وزهرة زرقاء وجذوع خضراء', I => (I.vx.lenBy.red || 0) > 3000 && (I.vx.lenBy.blue || 0) > 2000 && (I.vx.lenBy.green || 0) > 400, 0], ['الزهور الحمراء ضعف الزرقاء تقريبًا', I => (I.vx.lenBy.blue || 0) > 0 && (I.vx.lenBy.red || 0) / I.vx.lenBy.blue >= 1.5 && (I.vx.lenBy.red || 0) / I.vx.lenBy.blue <= 2.6], ['اكتمل تشغيل المقطع', I => I.completed && !I.running]] },
    { t: '<b>إثراء:</b> اعرض على شاشة الروبوت رقم كل زهرة ترسمها (Counter).', app: 'robot', target: '#rbWs', optional: 1,
      hint: 'داخل التكرار: «اطبع Counter في سطر جديد» من فئة «العرض» (أو ضمّ النص مع كلمة «زهرة»).',
      checks: [['طُبعت ٣ رسائل على الأقل أثناء الرسم', I => I.texts.length >= 3 && I.vx.mainD.some(x => x.t === 'vx_print'), 1]] },
  ],
});
})();
