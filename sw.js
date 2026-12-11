const CACHE='aster-nocturne-shell-v1';
const FILES=['index.html','manifest.webmanifest','aster-nocturne-180.png','aster-nocturne-192.png','aster-nocturne-512.png'];
const asset=n=>new URL(n,self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(n=>new Request(asset(n),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('aster-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
if(e.request.mode==='navigate'){e.respondWith(fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r.ok){const copy=r.clone();try{const c=await caches.open(CACHE);await c.put(asset('index.html'),copy)}catch{}}return r}).catch(()=>caches.match(asset('index.html'))));return;}
if(FILES.some(n=>e.request.url===asset(n)))e.respondWith(fetch(e.request,{cache:'no-cache'}).catch(()=>caches.match(e.request)));
});
