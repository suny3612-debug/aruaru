/* 회의록 1장 요약·할 일 정리기 — 오프라인 캐시 Service Worker (ARUARU / GitHub Pages 전용 · 2026-12-30)
   동일 출처 + 자기 스코프(/aruaru/meeting-minutes/) 안의 파일만 캐시 · 외부 요청 0건 · ?src=... 쿼리도 캐시 index.html 로 안전 응답 */
const CACHE = 'aruaru-minutes-v1';
const BASE = new URL('./', self.location.href).pathname;
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', function(event){
  event.waitUntil(
    caches.open(CACHE).then(function(cache){ return cache.addAll(CORE); }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k.indexOf('aruaru-minutes-') === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(event){
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* 외부 요청은 가로채지 않음 */
  if (url.pathname.indexOf(BASE) !== 0) return; /* 자기 스코프 밖은 가로채지 않음 */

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
