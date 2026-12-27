// econ-world-sim service worker v10
// الإصلاح: النسخة القديمة كانت بتكاش روابط من غير ?v=90 بينما الصفحة بتطلب ?v=90،
// فـ0 من 6 ملفات كانت بتتطابق من الكاش، والأوفلاين كان بيفشل تمامًا.
// كمان كانت بترجّع index.html لأي طلب فاشل حتى لو الطلب ملف JS.
const CACHE = 'econ-world-sim-v11-42963a83';
const PREFIX = 'econ-world-sim-';
const CORE = [
  './', './index.html', './manifest.json',
  './icon.svg', './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './install.js',
  './game-core.js', './game-sim.js', './game-ui.js', './game-ui2.js', './game-test.js'
];
function isOwnCache(k) { return k.startsWith(PREFIX) && k !== CACHE; }

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter(isOwnCache).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }

  // صفحات: الشبكة الأولانية عشان التحديثات توصل، والكاش لو مفيش نت
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put('./index.html', copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html', { ignoreSearch: true }))
    );
    return;
  }

  // ملفات نفس الموقع: الكاش الأول (مع تجاهل ?v=) وتحديث في الخلفية
  if (url.origin === self.location.origin) {
    e.respondWith(
      caches.match(req, { ignoreSearch: true }).then((hit) => {
        const net = fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
    return;
  }

  // أي مصدر خارجي: الكاش لو موجود، وإلا الشبكة
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).catch(() => hit)));
});
