/* مشروع: القطة والفأر — الصف الخامس، الفصل الأول، الوحدة الرابعة «البرمجة والتفاعل في سكراتش» (ص ٢٢٥) */
(function () {
const { AR } = LAB, B = () => LAB.blocks, val = (b, n) => B().val(b, n);
const of = (I, k) => (I.sprites || []).filter(s => s.kind === k);
const mouse = I => of(I, 'mouse')[0];
const green = c => { const h = LAB.blocks.hue(c); return h && h.s > .35 && h.h >= 85 && h.h <= 170; };
const hasIn = (s, f) => s.all.some(f);
const arrows = I => { const m = mouse(I); if (!m) return []; const ks = new Set(); m.scripts.forEach(s => { if (s.type === 'event_key' && ['left', 'right', 'up', 'down'].includes(s.fields.KEY) && s.next && s.all.some(x => /^motion_(move|changex|changey|point|turn)/.test(x.type))) ks.add(s.fields.KEY); }); return [...ks]; };
const rotor = s => s.scripts.some(sc => sc.all.some(f => f.type === 'control_forever' && f.inputs.DO && f.inputs.DO.all.some(x => x.type === 'motion_turnright' || x.type === 'motion_turnleft')));
const endScript = I => { const ids = new Set(); const cat2 = of(I, 'cat2')[0], btn = of(I, 'button'); if (!cat2) return false; return I.sprites.some(sp => sp.scripts.some(sc => sc.all.some(f => f.type === 'control_if' && f.inputs.COND && f.inputs.DO && f.inputs.COND.all.some(x => x.type === 'sense_touching' && x.fields.OBJ === cat2.id) && f.inputs.COND.all.some(x => x.type === 'sense_touching' && btn.some(b => b.id === x.fields.OBJ)) && f.inputs.DO.all.some(x => x.type === 'control_stop' && x.fields.WHAT === 'all')))); };
LAB.registerProject('g5s1u4', {
  g: 5, s: 1, u: 4, unit: 'الوحدة الرابعة: البرمجة والتفاعل في سكراتش', title: 'مشروع الوحدة: مشروع القطة والفأر', page: 225, pages: [225],
  apps: ['blocks', 'notes', 'explorer'],
  intro: 'أنشئ لعبة صغيرة في مشروع جديد في <b>سكراتش</b>، بحيث تطارد القطة الفأر، والآخر يحاول الهروب منها. اتبع الخطوات التالية لإكمال المشروع. (ص ٢٢٥)',
  info() { return B().info(); },
  steps: [
    { t: '<b>أضف الخلفية</b> «أشعة» (Rays) ولوّنها باللون <b>الأصفر الفاتح</b>.', app: 'blocks', target: '#sbAddBg',
      hint: 'اضغط ➕ بجانب «المنصة» واختر «أشعة (Rays)». ثم من تبويب «الخلفيات» اختر اللون الأصفر الفاتح من لوحة التلوين.',
      checks: [['فتحت برنامج سكراتش', I => I.seen['open:blocks']], ['أضفت الخلفية Rays', I => I.bg === 'rays'], ['لوّنتها بالأصفر الفاتح', I => I.bg === 'rays' && (h => h && h.h >= 40 && h.h <= 70 && h.l >= .7)(LAB.blocks.hue(I.bgTint))]] },
    { t: '<b>احذف الكائن</b> «Cat» وأضف الكائنين «Cat2» و«Mouse1»، وكائنين من نوع «Button» وغيّر لونهما إلى <b>الأخضر</b>.', app: 'blocks', target: '#sbAddSp',
      hint: 'اختر القطة الأولى واضغط 🗑 لحذفها. ثم ➕ بجانب الكائنات: «قطة (Cat2)» و«فأر (Mouse1)» وزرّين «زر (Button)». اختر كل زر وافتح تبويب «المظاهر» وغيّر لونه إلى الأخضر.',
      checks: [['حذفت الكائن Cat', I => I.spriteCount > 0 && !I.kinds.includes('cat')], ['أضفت Cat2 و Mouse1', I => I.kinds.includes('cat2') && I.kinds.includes('mouse')], ['أضفت زرّين', I => of(I, 'button').length >= 2, 0, I => ` (${AR(of(I, 'button').length)} من ٢)`], ['لوّنت الزرّين بالأخضر', I => of(I, 'button').length >= 2 && of(I, 'button').every(b => green(b.tint))]] },
    { t: '<b>استخدم لبنات الإرسال</b> لإنشاء حوار قصير بين القطة والفأر يصف اللعبة.', app: 'blocks', target: '.sb-tabs [data-t=code]', tab: 'code',
      hint: 'للقطة: «عند النقر على 🏴» ← «قل … لمدة ٢ ثانية» ← «أرسل رسالة رسالة1». وللفأر: «عند استلام رسالة رسالة1» ← «قل …». اضغط 🏴 لتجربة الحوار.',
      checks: [['لبنة «أرسل رسالة» عند كائن، و«عند استلام رسالة» عند كائن آخر', I => I.sprites.some(a => a.scripts.some(s => hasIn(s, x => x.type === 'event_broadcast' || x.type === 'event_broadcastwait'))) && I.sprites.some(a => a.scripts.some(s => s.type === 'event_receive' && s.next))], ['كل من القطة والفأر يقول جملة', I => I.sprites.filter(a => a.scripts.some(s => hasIn(s, x => /^looks_(say|think)/.test(x.type)))).length >= 2], ['شغّلت الحوار فظهرت الجملتان', I => I.broadcasts.length > 0 && I.received.length > 0 && new Set((I.said || []).map(x => x.by)).size >= 2]] },
    { t: '<b>أنشئ مقاطع برمجية</b> (بعد انتهاء الحوار) تقوم بـ: ١) جعل القطة تتحرك في كل مكان على المنصة وإذا وصلت إلى الحافة تغيّر اتجاهها وتستمر. ٢) جعل الزرين يدوران في موقعهما. ٣) التحكم بحركة الفأرة من خلال مفاتيح الأسهم.', app: 'blocks', target: '.sb-tabs [data-t=code]', tab: 'code',
      hint: 'القطة: «كرّر باستمرار» ← «تحرّك 5 خطوة» + «ارتد إذا لامست الحافة». كل زر: «كرّر باستمرار» ← «استدر ⟳ 10 درجة». الفأر: أربع لبنات «عند الضغط على مفتاح» (أسهم) كل منها تغيّر x أو y. ضع هذه المقاطع تحت «عند استلام رسالة» لتبدأ بعد الحوار.',
      checks: [['القطة: تحرّك باستمرار وترتد من الحافة', I => of(I, 'cat2').some(c => c.scripts.some(s => hasIn(s, f => f.type === 'control_forever' && f.inputs.DO && f.inputs.DO.all.some(x => x.type === 'motion_move') && f.inputs.DO.all.some(x => x.type === 'motion_bounce'))))], ['الزرّان يدوران باستمرار', I => of(I, 'button').length >= 2 && of(I, 'button').every(rotor), 0, I => ` (${AR(of(I, 'button').filter(rotor).length)} من ٢)`], ['الفأر يتحرك بمفاتيح الأسهم (٣ أسهم على الأقل)', I => arrows(I).length >= 3, 0, I => ` (${AR(arrows(I).length)} من ٤)`]] },
    { t: '<b>أنشئ مقطعًا برمجيًّا</b> يتحقق مما إذا كان الفأر يلامس القطة أو أزرار الألوان. إذا حصل ذلك، ستنتهي اللعبة ويتوقف كل شيء.', app: 'blocks', target: '.sb-tabs [data-t=code]', tab: 'code',
      hint: 'للفأر: «كرّر باستمرار» ← «إذا (يلامس القطة أو يلامس الزر) إذًا» ← «أوقف الكل». استعمل لبنة «أو» من العمليات ولبنة «هل يلامس؟» من الاستشعار.',
      checks: [['مقطع: إذا لامس القطة أو زرًّا ← أوقف الكل', endScript], ['جرّبت اللعبة وانتهت عند الملامسة', I => I.stopAll > 0, 1]] },
  ],
});
})();
