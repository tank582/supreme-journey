const current="study-a3b963f7e16e49e3";
const url=new URL("index.html",self.registration.scope).href;
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(current);
 const response=await fetch(url,{cache:"reload"});
 if(!response.ok || !(await response.clone().text()).includes("a3b963f7e16e49e3") && !(await response.clone().text()).includes("id=\"payload\"")) throw new Error("App unavailable");
 await cache.put(url,response);await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
 const link=new URL(event.request.url);const scope=new URL(self.registration.scope);
 if(event.request.mode==="navigate" && link.origin===scope.origin && (link.pathname===scope.pathname || link.pathname===new URL(url).pathname)) {
  event.respondWith((async()=>{const cache=await caches.open(current);return (await cache.match(url))||fetch(event.request)})());
 }
});
