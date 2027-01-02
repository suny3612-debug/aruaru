/* 미니 드리프트 카트 레이싱 v3 — Service Worker (ARUARU / GitHub Pages 전용 · v3 2027-01-02 · network-first)
   · v3: 2.5D 디오라마 3서킷 · 치비 레이서 4인 · 역전 아이템 6종 · 점프대 · 로켓 스타트 · BGM 3곡 · 5단계 진동 · 가로 전체화면
   · HTML(문서·navigate·?src= 쿼리)은 항상 network-first(cache:'no-store')로 최신 UI를 즉시 표시,
     4초 타임아웃 · 오프라인일 때만 캐시로 fallback → 휴대폰에서 구버전이 먼저 뜨지 않음
   · 정적 아이콘·manifest 는 캐시 우선 + 백그라운드 갱신
   · 동일 출처 + 자기 스코프(/aruaru/arcade-kart/) 안의 파일만 다룸 · 외부 요청 0건 */
const CACHE = 'aruaru-kart-v3';
const BASE = new URL('./', self.location.href).pathname;
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
const NET_TIMEOUT = 4000;

self.addEventListener('install', function(event){
  event.waitUntil(
    caches.open(CACHE).then(function(cache){ return cache.addAll(CORE); }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k.indexOf('aruaru-kart-') === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

function putCache(cache, req, res){
  try { if (res && res.status === 200 && res.type === 'basic') cache.put(req, res.clone()); } catch (e) {}
}

/* network-first: no-store 로 최신 응답을 먼저 받고, 4초 안에 못 받거나 실패하면 캐시 fallback */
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
  if (url.pathname.indexOf(BASE) !== 0) return; /* 자기 스코프 밖은 가로채지 않음 */

  const isDoc = req.mode === 'navigate' || url.pathname === BASE || url.pathname === BASE + 'index.html';

  const job = caches.open(CACHE).then(function(cache){
    if (isDoc) return networkFirst(cache, req);
    /* 정적 아이콘·manifest: 캐시 우선 + 백그라운드에서 최신본 갱신 */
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
