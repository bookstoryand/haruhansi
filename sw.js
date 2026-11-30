const VER='haruhansi-v1';
const SHELL=['./','./index.html','./poems.json','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VER).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VER).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  const same=url.origin===location.origin;
  if(same){
    // 같은 사이트 파일: 인터넷이 되면 최신본, 안 되면 저장본
    e.respondWith(fetch(req).then(r=>{if(r.ok){const c=r.clone();caches.open(VER).then(x=>x.put(req,c));}return r;}).catch(()=>caches.match(req).then(m=>m||(req.mode==='navigate'?caches.match('./index.html'):Response.error()))));
  }else if(url.hostname.endsWith('googleapis.com')||url.hostname.endsWith('gstatic.com')){
    // 글꼴: 저장본을 먼저 쓰고 뒤에서 갱신
    e.respondWith(caches.open(VER).then(c=>c.match(req).then(m=>{const f=fetch(req).then(r=>{if(r.ok||r.type==='opaque')c.put(req,r.clone());return r;}).catch(()=>m);return m||f;})));
  }
});
