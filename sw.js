// Jich KM web 2.4.4 con favoritos (completa) — la app se actualiza sola (red primero); los datos grandes (lugares de España y DESA) se guardan para usarlos sin cobertura
const SHELL='jichkm-shell-v30',TILES='jichkm-tiles-v1',DATA='jichkm-data-v2';
const FILES=['./','index.html','leaflet.js','leaflet.css','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png','lugares/index.json','codificado.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(k.startsWith('jichkm-shell')&&k!==SHELL)||(k.startsWith('jichkm-data')&&k!==DATA)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.hostname==='www.ign.es'){
    e.respondWith(caches.open(TILES).then(async c=>{
      const hit=await c.match(e.request); if(hit)return hit;
      try{const r=await fetch(e.request); if(r.ok||r.type==='opaque'){c.put(e.request,r.clone());} return r;}catch(x){return hit||Response.error();}
    }));
  }else if(u.origin===location.origin&&e.request.method==='GET'&&/\/(lugares\/p\d+\.tsv|desa_es\.json)$/.test(u.pathname)){
    // lugares por provincia: primero lo guardado (no cambian hasta la próxima versión de datos)
    e.respondWith(caches.open(DATA).then(async c=>{
      const hit=await c.match(e.request,{ignoreSearch:true}); if(hit)return hit;
      const r=await fetch(e.request); if(r.ok)c.put(e.request,r.clone()); return r;
    }));
  }else if(u.origin===location.origin&&e.request.method==='GET'){
    e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(SHELL).then(c=>c.put(e.request,cp));}return r;})
      .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||caches.match('index.html'))));
  }
});
