const prefix='arthur-english-'+self.registration.scope
const version='1'
const cacheName=prefix+version
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 const meta=await fetch('./data/units.json',{cache:'reload'})
 if(!meta.ok)throw Error()
 const units=await meta.clone().json()
 await cache.addAll(['./','index.html','manifest.webmanifest','assets/icons/192.png','assets/icons/512.png',
 ...['main','mobile','print'].map(x=>'assets/css/'+x+'.css'),
 ...['app','quiz','utils','storage','vocabulary'].map(x=>'assets/js/'+x+'.js'),
 ...units.map(u=>'data/'+u.file)].map(url=>new Request(url,{cache:'reload'})))
 await cache.put('./data/units.json',meta)
})())
self.onmessage=e=>{if(e.data==='activate')self.skipWaiting()}
self.onactivate=e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})())
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  try{
   const res=await fetch(e.request,{cache:'no-store'})
   if(res.ok){await cache.put(e.request,res.clone());return res}
  }catch{}
  return await cache.match(e.request,{ignoreSearch:true})||Response.error()
 })())
}
