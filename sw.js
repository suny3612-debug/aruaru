/* ARUARU 무료 웹툴 15종 — 포털 전용 Service Worker (GitHub Pages /aruaru/ 루트 · 2026-12-30)
   ※ 포털 자체 리소스(./, index.html, manifest, icon-*, og/portal.png)만 캐시/제어
   ※ 하위 앱(/aruaru/<app>/)·그 밖의 경로 요청은 respondWith 하지 않고 브라우저 네트워크로 패스스루
     → 각 앱의 독립 스코프 SW(aruaru-<app>-v2)와 충돌하지 않음 */
const CACHE = 'aruaru-portal-v3';
const BASE = new URL('./', self.location.href).pathname; /* 예: /aruaru/ */
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './og/portal.png'];
const OWN = [BASE, BASE + 'index.html', BASE + 'manifest.webmanifest', BASE + 'icon-192.png', BASE + 'icon-512.png', BASE + 'apple-touch-icon.png', BASE + 'og/portal.png'];

self.addEventListener('install', function(event){
  event.waitUntil(
    caches.open(CACHE).then(function(cache){ return cache.addAll(CORE); }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k.indexOf('aruaru-portal-') === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(event){
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* 외부 요청은 가로채지 않음 */
  if (OWN.indexOf(url.pathname) === -1) return; /* ★ 하위 앱·기타 경로는 네트워크 패스스루 (개입 없음) */

  const networkUpdate = caches.open(CACHE).then(function(cache){
    return fetch(req).then(function(res){
      if (res && res.status === 200 && res.type === 'basic') cache.put(req, res.clone());
      return res;
    }).catch(function(){ return null; });
  });
  event.waitUntil(networkUpdate);

  event.respondWith(
    caches.open(CACHE).then(function(cache){
      return cache.match(req, {ignoreSearch: true}).then(function(cached){
        if (cached) return cached; /* cache-first + 백그라운드 업데이트 */
        if (req.mode === 'navigate') {
          return cache.match('./index.html').then(function(fb){ return fb || networkUpdate; });
        }
        return networkUpdate.then(function(fresh){
          if (fresh) return fresh;
          return cache.match('./index.html').then(function(fb){ return fb || Response.error(); });
        });
      });
    })
  );
});
