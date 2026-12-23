const CACHE_NAME = 'battledeer-dj-v2.2.2';
const CORE_ASSETS = ['./', './index.html', './manifest.json'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(CORE_ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME && k !== 'battledeer-drive-cache-v1').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.pathname.includes('/db/')) {
    e.respondWith(
      fetch(new Request(e.request.url, { cache: 'no-store' })).then(res => {
        if (res && res.status === 200) {
          const cl = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(e.request, cl)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(e.request))
    );
    return;
  }
  e.respondWith(
    fetch(e.request).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const cl = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(e.request, cl)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(e.request))
  );
});
