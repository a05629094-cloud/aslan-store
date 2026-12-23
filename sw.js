const CACHE='aslan-store-v27';
const ASSETS=['./','./index.html','./wird.html','./derasaty.html','./modaty.html','./targemo.html','./melfy.html','./matbakhy.html','./updates.html','./about.html','./faq.html','./privacy.html','./terms.html','./contact.html','./cairo-arabic.woff2','./creator-badge.png'];

/* الصفحات بتنعملها إعادة توجيه 308 من .html لغير .html.
   الردود دي لو اتخزنت زي ما هي أو اترجعت للتنقل، المتصفح بيرفضها (ERR_FAILED).
   فبنعمل نسخة نضيفة منها قبل التخزين أو الإرجاع. */
function fresh(res){
  if(!res || !res.redirected) return Promise.resolve(res);
  return res.clone().arrayBuffer().then(function(b){
    return new Response(b,{status:res.status,statusText:res.statusText,headers:res.headers});
  });
}

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ASSETS.map(u=>
    fetch(new Request(u,{cache:'reload'}))
      .then(fresh)
      .then(r=>{ if(r && r.status===200) return c.put(u,r); })
      .catch(()=>{})
  ))).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  let u; try{u=new URL(req.url);}catch(_){return;}
  if(u.origin!==location.origin) return;
  if(/(\/dashboard(\.html)?|\/sw\.js|\/submit(\.html)?)$/.test(u.pathname)){
    /* الصفحات دي بتتعملها إعادة توجيه من .html، فلازم نرجّع نسخة نضيفة للتنقل */
    e.respondWith(
      fetch(new Request(req.url,{cache:'no-store'}))
        .then(fresh)
        .catch(()=>caches.match(req).then(fresh))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(hit=>{
      if(hit && !hit.redirected) return hit;
      return fetch(req).then(res=>fresh(res).then(r=>{
        if(r && r.status===200) caches.open(CACHE).then(c=>c.put(req,r.clone())).catch(()=>{});
        return r;
      })).catch(()=>caches.match('./index.html').then(fresh));
    })
  );
});
