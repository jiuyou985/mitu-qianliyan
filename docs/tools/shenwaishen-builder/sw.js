const CACHE='shenwaishen-builder-v4';
const ASSETS=['./','./index.html','./manifest.webmanifest','./assets/hero-reference.png','./assets/xunlei.png','./assets/chiwen.png','./assets/jiudi.png','./assets/buyiao.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));return response}).catch(()=>caches.match('./index.html')))));

