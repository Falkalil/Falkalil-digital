/* قائمة ملفات المعمل: التطبيقات ثم المشاريع. الملف الناقص يُتجاوز. */
(function () {
  const APPS = ['word', 'settings', 'browser', 'mail', 'blocks', 'robot', 'slides', 'sheet', 'media', 'video', 'model3d', 'database', 'webdesign', 'blog'];
  const PROJ = ['g4s1u1', 'g4s1u2', 'g4s1u3', 'g4s1u4', 'g4s2u1', 'g4s2u2', 'g4s2u3', 'g4s2u4', 'g5s1u1', 'g5s1u2', 'g5s1u3', 'g5s1u4', 'g5s2u1', 'g5s2u2', 'g5s2u3', 'g5s2u4', 'g6s1u1', 'g6s1u2', 'g6s1u3', 'g6s1u4', 'g6s2u1', 'g6s2u2', 'g6s2u3', 'g6s2u4'];
  const V = '2';
  const list = APPS.map(a => 'js/apps/' + a + '.js').concat(PROJ.map(p => 'js/projects/' + p + '.js'));
  Promise.all(list.map(src => LAB.loadScript(src + '?v=' + V).catch(() => null))).then(() => LAB.boot());
})();
