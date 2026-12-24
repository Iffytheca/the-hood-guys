// The Hood Guys offline support. Bump CACHE on every push.
const CACHE='hood-guys-v345';
const FILES=['./','./index.html','./manifest.webmanifest','./hg-any-192.png','./hg-any-512.png','./hg-logo.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'no-store'}).then(r=>{if(r.ok)return c.put(f,r);}).catch(()=>{})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  // network first (updates show up), but fall back to the saved copy when offline OR when the network is slow/hanging
  const net=fetch(req,{cache:'no-store'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp)).catch(()=>{});}return r;});
  const saved=()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'));
  const slow=new Promise((res,rej)=>setTimeout(()=>saved().then(r=>r?res(r):rej('none')).catch(rej),25000));
  e.respondWith(Promise.race([net,slow]).catch(()=>saved().then(r=>r||net)));});
