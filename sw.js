// Jich KM web 2.1.0 con favoritos — la app se actualiza sola (red primero) y las teselas del mapa se guardan para usarlas sin cobertura
const SHELL='jichkm-shell-v21',TILES='jichkm-tiles-v1';
const FILES=['./','index.html','leaflet.js','leaflet.css','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png','lugares_lugo.tsv'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('jichkm-shell')&&k!==SHELL).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.hostname==='www.ign.es'){
    e.respondWith(caches.open(TILES).then(async c=>{
      const hit=await c.match(e.request); if(hit)return hit;
      try{const r=await fetch(e.request); if(r.ok||r.type==='opaque'){c.put(e.request,r.clone());} return r;}catch(x){return hit||Response.error();}
    }));
  }else if(u.origin===location.origin&&e.request.method==='GET'){
    e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(SHELL).then(c=>c.put(e.request,cp));}return r;})
      .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||caches.match('index.html'))));
  }
});
