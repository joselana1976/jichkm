const SHELL='jichkm-shell-v1',TILES='jichkm-tiles-v1';
const FILES=['./','index.html','leaflet.js','leaflet.css','manifest.webmanifest','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.hostname==='www.ign.es'){
    e.respondWith(caches.open(TILES).then(async c=>{
      const hit=await c.match(e.request); if(hit)return hit;
      try{const r=await fetch(e.request); if(r.ok||r.type==='opaque'){c.put(e.request,r.clone());} return r;}catch(x){return hit||Response.error();}
    }));
  }else if(u.origin===location.origin){
    e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request)));
  }
});
