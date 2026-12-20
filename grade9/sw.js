// يعمل الكتاب دون إنترنت: كلُّ ملفٍّ يُحفظ في الذاكرة المؤقتة ويُقدَّم منها
const CACHE = 'dig9-book-v2';
const CORE = ["./", "./index.html", "./audio/index.json", "./index.html", "./js/addons/controls/OrbitControls.js", "./js/app.js", "./js/data.js", "./js/kit3d.js", "./js/lesson.js", "./js/models.js", "./js/offline.js", "./js/pen.js", "./js/practice.js", "./js/three.module.min.js", "./lessons/fonts/amiri-quran.woff2", "./lessons/fonts/tajawal-arabic-400-normal.woff2", "./lessons/fonts/tajawal-arabic-500-normal.woff2", "./lessons/fonts/tajawal-arabic-700-normal.woff2", "./lessons/fonts/tajawal-arabic-800-normal.woff2", "./lessons/fonts/tajawal-latin-400-normal.woff2", "./lessons/fonts/tajawal-latin-500-normal.woff2", "./lessons/fonts/tajawal-latin-700-normal.woff2", "./lessons/fonts/tajawal-latin-800-normal.woff2", "./lessons/fonts/tajawal.css", "./lessons/index.html", "./lessons/js/app.js", "./lessons/js/data.js", "./lessons/js/kit.js", "./lessons/js/nafes.js", "./lessons/js/play.js", "./lessons/js/tts.js", "./lessons/js/units/index.js", "./lessons/js/units/u1.js", "./lessons/js/units/u2.js", "./lessons/js/units/u3.js", "./lessons/js/units/u4.js", "./lessons/js/units/u5.js", "./manifest.webmanifest", "./precache.json"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(CORE.map(u => c.add(u)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(CACHE.replace(/v\d+$/, '')) && k !== CACHE && k !== 'dig9-book-v1').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r).then(res => {
    if (res && res.ok && new URL(r.url).origin === location.origin) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); }
    return res;
  }).catch(() => r.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});
