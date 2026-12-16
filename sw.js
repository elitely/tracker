const CACHE='life-tracker-syncthing-v3.1.0';
const ASSETS=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./sync.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('life-tracker-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;let u=new URL(e.request.url);if(u.origin!==self.location.origin)return;let index=new URL('./index.html',self.registration.scope).href;let asset=ASSETS.map(a=>new URL(a,self.registration.scope).href).includes(u.href);if(e.request.mode==='navigate'&&u.href.startsWith(self.registration.scope)){e.respondWith(caches.match(index).then(r=>r||fetch(e.request)));}else if(asset)e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));});
