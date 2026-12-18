const CACHE='shenwaishen-builder-mobile-v5';
const ASSETS=['./','./index.html','./manifest.webmanifest','./assets/hero-reference.png','./assets/xunlei.png','./assets/chiwen.png','./assets/jiudi.png','./assets/buyiao.png'];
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

