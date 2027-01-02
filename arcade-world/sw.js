/* ARUARU 아케이드 월드 27 — Service Worker (GitHub Pages 전용 · v11 2027-01-02 · network-first)
   · HTML(문서·navigate)은 항상 network-first(cache:'no-store')로 최신 UI를 즉시 표시,
     4초 타임아웃 · 오프라인일 때만 캐시로 fallback → 휴대폰에서 구버전이 먼저 뜨지 않음
   · 예비 사본(VAULT 'aruaru-aw-core-v11'): 다른 게임(ceramic-arcade) SW 가 'aruaru-arcade-' 접두 캐시를
     정리해도 오프라인 실행이 살아남도록 CORE·최신 문서를 이중 보관
   · 정적 아이콘·manifest 는 캐시 우선 + 백그라운드 갱신
   · 동일 출처 + 자기 스코프(/aruaru/arcade-world/) 안의 파일만 다룸 · 외부 요청 0건 */
const CACHE = 'aruaru-arcade-world-v11';
const VAULT = 'aruaru-aw-core-v11';
const BASE = new URL('./', self.location.href).pathname;
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
const NET_TIMEOUT = 4000;

self.addEventListener('install', function(event){
  event.waitUntil(
    caches.open(CACHE).then(function(cache){ return cache.addAll(CORE); })
      .then(function(){ return caches.open(VAULT); }).then(function(v){ return v.addAll(CORE); })
      .then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){
        var mine = (k.indexOf('aruaru-arcade-world-') === 0 || k.indexOf('aruaru-aw-core-') === 0);
        return mine && k !== CACHE && k !== VAULT;
      }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

function okRes(res){ return !!res && res.status === 200 && res.type === 'basic'; }

function putBoth(req, res){
  if (!okRes(res)) return;
  try { caches.open(CACHE).then(function(c){ return c.put(req, res.clone()); }).catch(function(){}); } catch (e) {}
  try { caches.open(VAULT).then(function(v){ return v.put(req, res.clone()); }).catch(function(){}); } catch (e) {}
}

/* 캐시 → (없으면) 예비 사본 순으로 찾기 · navigate 는 index.html 로도 fallback */
function matchAny(cache, req){
  function pick(c){
    return c.match(req, { ignoreSearch: true }).then(function(hit){
      if (hit) return hit;
      if (req.mode === 'navigate') return c.match('./index.html');
      return null;
    });
  }
  return pick(cache).then(function(hit){
    if (hit) return hit;
    return caches.open(VAULT).then(function(v){ return pick(v); });
  });
}

/* network-first: no-store 로 최신 응답을 먼저 받고, 4초 안에 못 받거나 실패하면 캐시 fallback */
function networkFirst(cache, req){
  return new Promise(function(resolve){
    var settled = false;
    function finish(res){
      if (res){ if (!settled){ settled = true; resolve(res); } return; }
      if (settled) return;
      settled = true;
      matchAny(cache, req).then(function(fb){ resolve(fb || Response.error()); });
    }
    var timer = setTimeout(function(){ finish(null); }, NET_TIMEOUT);
    fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(function(res){
      clearTimeout(timer);
      if (okRes(res)){ putBoth(req, res.clone()); finish(res); }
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
    return matchAny(cache, req).then(function(cached){
      const refresh = fetch(req.url, { cache: 'no-store', credentials: 'same-origin' }).then(function(res){
        if (okRes(res)) putBoth(req, res.clone());
        return res;
      }).catch(function(){ return null; });
      if (cached) return cached;
      return refresh.then(function(res){ return res || Response.error(); });
    });
  });
  event.waitUntil(job.catch(function(){}));
  event.respondWith(job);
});
