/* ARUARU 무료 웹툴 30종 + 3D 아케이드 27게임 — 포털 전용 Service Worker (GitHub Pages /aruaru/ 루트 · aruaru-portal-v10 · 2027-01-02)
   · HTML(문서·navigate·?src= 쿼리)은 항상 network-first(cache:'no-store') — 4초 타임아웃 후 오프라인일 때만 캐시 fallback
   · 포털 자체 리소스(./, index.html, manifest, icon-*, apple-touch-icon, og/portal.png)만 캐시/제어
   · 하위 앱(/aruaru/<app>/ …)·그 밖의 경로 요청은 respondWith 하지 않고 브라우저 네트워크로 패스스루
     → 각 앱의 독립 스코프 SW(aruaru-<app>-v1)와 충돌하지 않음 */
const CACHE = 'aruaru-portal-v10';
const BASE = new URL('./', self.location.href).pathname; /* 예: /aruaru/ */
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './og/portal.png'];
const OWN = [BASE, BASE + 'index.html', BASE + 'manifest.webmanifest', BASE + 'icon-192.png', BASE + 'icon-512.png', BASE + 'apple-touch-icon.png', BASE + 'og/portal.png'];
const NET_TIMEOUT = 4000;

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

function putCache(cache, req, res){
  try { if (res && res.status === 200 && res.type === 'basic') cache.put(req, res.clone()); } catch (e) {}
}

/* network-first: no-store 로 최신 HTML을 먼저 받고, 4초 안에 못 받거나 실패하면 캐시 fallback */
function networkFirst(cache, req){
  return new Promise(function(resolve){
    var settled = false;
    function finish(res){
      if (res){ if (!settled){ settled = true; resolve(res); } return; }
      if (settled) return;
      settled = true;
      cache.match(req, { ignoreSearch: true }).then(function(cached){
        if (cached) return cached;
        if (req.mode === 'navigate') return cache.match('./index.html');
        return null;
      }).then(function(fb){ resolve(fb || Response.error()); });
    }
    var timer = setTimeout(function(){ finish(null); }, NET_TIMEOUT);
    fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(function(res){
      clearTimeout(timer);
      if (res && res.status === 200 && res.type === 'basic'){ putCache(cache, req, res); finish(res); }
      else finish(null);
    }).catch(function(){
      clearTimeout(timer);
      finish(null);
    });
  });
}

self.addEventListener('fetch', function(event){
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* 외부 요청은 가로채지 않음 */
  if (OWN.indexOf(url.pathname) === -1) return; /* ★ 하위 앱·기타 경로는 네트워크 패스스루 (개입 없음) */

  const isDoc = req.mode === 'navigate' || url.pathname === BASE || url.pathname === BASE + 'index.html';
  const job = caches.open(CACHE).then(function(cache){
    if (isDoc) return networkFirst(cache, req);
    /* 포털 정적 아이콘·manifest: 캐시 우선 + 백그라운드에서 최신본 갱신 */
    return cache.match(req, { ignoreSearch: true }).then(function(cached){
      const refresh = fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(function(res){
        if (res && res.status === 200 && res.type === 'basic') putCache(cache, req, res);
        return res;
      }).catch(function(){ return null; });
      if (cached) return cached;
      return refresh.then(function(res){ return res || Response.error(); });
    });
  });
  event.waitUntil(job.catch(function(){}));
  event.respondWith(job);
});
