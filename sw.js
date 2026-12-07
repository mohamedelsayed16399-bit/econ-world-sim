// مسودة service worker محلية — دورة تطوير ثانية في حلقة 2026-11-30_0359 (مشتقة من قائمة ملفات المصدر الحقيقي، لم تُختبر بالتشغيل)
// المشروع: econ-world-sim | الكاش: econ-world-sim-v2 | CORE من لقطة المصدر الحقيقي (sources/econ-world-sim/) فقط
const CACHE = 'econ-world-sim-v9';
const PREFIX = 'econ-world-sim-';
function isOwnCache(k) { return k.startsWith(PREFIX) && k !== CACHE; }
const CORE = ['./', './index.html', './game-core.js', './game-sim.js', './game-ui.js', './game-ui2.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter(isOwnCache).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => { e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request).catch(() => caches.match('./index.html')))); });
// offline fallback: عند فشل الشبكة يُقدَّم index.html من الكاش إن وُجد (offline)
