const CACHE="bio-mobile-v1";
const scope=new URL(self.registration.scope);
const files=["index.html","manifest.webmanifest","icon-192.png","icon-512.png","../index.html"].map(p=>new URL(p,scope).href);
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const revision="a3984dc25e588f8a";
 const responses=await Promise.all(files.map(async url=>{
  const request=new URL(url);
  request.searchParams.set("revision",revision);
  const response=await fetch(request,{cache:"reload"});
  if(!response.ok)throw Error("Study app resources could not be downloaded");
  return [url,response];
 }));
 await Promise.all(responses.map(([url,response])=>cache.put(url,response)));
 await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET")return;
 const url=new URL(event.request.url);
 const isLaunch=event.request.mode==="navigate"&&url.origin===scope.origin&&(url.pathname===scope.pathname||url.pathname===new URL(files[0]).pathname);
 if(isLaunch||files.includes(url.href)){
  event.respondWith((async()=>{const cache=await caches.open(CACHE);return (await cache.match(isLaunch?files[0]:url.href))||fetch(event.request);})());
 }
});