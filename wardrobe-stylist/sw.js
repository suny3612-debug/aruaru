/* 옷장 코디·컬러 조합 플래너 — Service Worker (ARUARU / GitHub Pages 전용)
   · HTML 문서(navigate · index.html · ?src= 같은 쿼리): network-first — 네트워크 200 응답을 받으면 캐시를 덮어쓰고 즉시 반환,
     오프라인/타임아웃(4초)일 때만 캐시 fallback (구버전 HTML 을 먼저 보여 주지 않음)
   · 정적 아이콘·manifest: cache-first + 백그라운드 갱신
   · 동일 출처만 캐시 · 외부 요청 0건 */
const CACHE = 'aruaru-wardrobe-v12';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './wardrobe_3d_icon_192.png', './wardrobe_3d_icon_512.png', './wardrobe_3d_icon_180.png'];
const INDEX_URL = new URL('./index.html', self.location.href).href;
const ROOT_URL = new URL('./', self.location.href).href;
const DOC_TIMEOUT_MS = 4000;

self.addEventListener('install', function(event){
  event.waitUntil(
    caches.open(CACHE).then(function(cache){
      /* 설치 시점에도 HTTP 캐시를 건너뛰고 최신 HTML·아이콘을 받는다 */
      return cache.addAll(CORE.map(function(u){ return new Request(u, {cache: 'no-store'}); }));
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k.indexOf('aruaru-wardrobe-') === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

/* 문서 요청(HTML)인지 — navigate 이거나 같은 출처 index.html / 루트 + 쿼리 */
function isDocRequest(req, url){
  if (req.mode === 'navigate') return true;
  const path = url.origin + url.pathname;
  return path === INDEX_URL || path === ROOT_URL;
}

self.addEventListener('fetch', function(event){
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* 외부 요청은 가로채지 않음 */

  if (isDocRequest(req, url)) {
    /* network-first: 항상 최신 index.html 을 네트워크에서 요청하고, 성공하면 캐시를 덮어쓴 뒤 그 응답을 바로 반환 */
    const netP = caches.open(CACHE).then(function(cache){
      return fetch(INDEX_URL, {cache: 'no-store'}).then(function(res){
        if (res && res.status === 200) {
          const c1 = res.clone(), c2 = res.clone();
          return Promise.all([cache.put(INDEX_URL, c1), cache.put(ROOT_URL, c2)]).catch(function(){}).then(function(){ return res; });
        }
        return null;
      }).catch(function(){ return null; });
    });
    event.waitUntil(netP);
    event.respondWith(
      caches.open(CACHE).then(function(cache){
        return new Promise(function(resolve){
          let settled = false;
          function fallback(){
            cache.match(INDEX_URL).then(function(cached){ resolve(cached || Response.error()); });
          }
          const timer = setTimeout(function(){
            if (settled) return; settled = true; fallback();
          }, DOC_TIMEOUT_MS);
          netP.then(function(fresh){
            if (settled) return;
            settled = true; clearTimeout(timer);
            if (fresh) resolve(fresh); else fallback();
          });
        });
      })
    );
    return;
  }

  /* 정적 파일(아이콘·manifest 등): cache-first + 백그라운드 최신화 */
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
        if (cached) return cached;
        return networkUpdate.then(function(fresh){
          if (fresh) return fresh;
          return Response.error();
        });
      });
    })
  );
});
