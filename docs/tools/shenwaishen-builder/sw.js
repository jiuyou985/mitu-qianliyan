const CACHE='shenwaishen-builder-review-v8';
const ASSETS=["./", "./index.html", "./catalog.js?v=review1", "./scenarios.js?v=review1", "./loadouts.js?v=review1", "./app.js?v=review1", "./official-data.json", "./manifest.webmanifest", "./assets/hero-reference.png", "./assets/133043.png", "./assets/133041.png", "./assets/133038.png", "./assets/133031.png", "./assets/133026.png", "./assets/133024.png", "./assets/133021.png", "./assets/133017.png", "./assets/133016.png", "./assets/133015.png", "./assets/133011.png", "./assets/133010.png", "./assets/133007.png", "./assets/133005.png", "./assets/133004.png", "./assets/133003.png", "./assets/133002.png"];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('shenwaishen-builder-')&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
  if(event.request.mode==='navigate'){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try{
        const response=await fetch(event.request);
        if(response.ok)await cache.put('./index.html',response.clone());
        return response;
      }catch(error){
        return await cache.match('./index.html')||Response.error();
      }
    })());
    return;
  }
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const cached=await cache.match(event.request);
    if(cached)return cached;
    const response=await fetch(event.request);
    if(response.ok&&response.type!=='opaque')await cache.put(event.request,response.clone());
    return response;
  })());
});

