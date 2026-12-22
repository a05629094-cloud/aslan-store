const CACHE='aslan-store-v20';
const ASSETS=['./','./index.html','./wird.html','./derasaty.html','./modaty.html','./targemo.html','./melfy.html','./matbakhy.html','./updates.html','./cairo-arabic.woff2','./creator-badge.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ASSETS.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>c.put(u,r)).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  let u; try{u=new URL(req.url);}catch(_){return;}
  if(u.origin!==location.origin) return;
  if(u.pathname.endsWith('/dashboard.html')||u.pathname.endsWith('/sw.js')||u.pathname.endsWith('/submit')||u.pathname.endsWith('/submit.html')){
    e.respondWith(fetch(new Request(req.url,{cache:'no-store'})).catch(()=>caches.match(req)));
    return;
  }
  e.respondWith(
    caches.match(req).then(hit=>hit||fetch(req).then(res=>{
      const copy=res.clone();
      caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{});
      return res;
    }).catch(()=>caches.match('./index.html')))
  );
});
