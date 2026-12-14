const REVISION="d5e32fc464001e";
const scope=new URL(self.registration.scope);
const CACHE="bio-mobile-v1";
const files=["index.html","manifest.webmanifest","icon-192.png","icon-512.png","../index.html",...["illustrations-3b3e5a3e4314f2-1.dat","illustrations-3b3e5a3e4314f2-2.dat","illustrations-3b3e5a3e4314f2-3.dat","illustrations-3b3e5a3e4314f2-4.dat","illustrations-3b3e5a3e4314f2-5.dat","illustrations-3b3e5a3e4314f2-6.dat","illustrations-3b3e5a3e4314f2-7.dat","illustrations-3b3e5a3e4314f2-8.dat","illustrations-3b3e5a3e4314f2-9.dat","illustrations-3b3e5a3e4314f2-10.dat"].map(path=>"../"+path)].map(path=>new URL(path,scope).href);
const payload=files[4];
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 const responses=await Promise.all(files.map(async address=>{
  const url=new URL(address);
  if(url.pathname.includes("/illustrations-")){
   const cached=await cache.match(address);
   if(cached)return [address,cached];
  }
  url.searchParams.set("revision",REVISION);
  const response=await fetch(url,{cache:"reload"});
  if(!response.ok)throw Error("Study app resources could not be downloaded");
  if(address===payload&&!(await response.clone().text()).includes('content="'+REVISION+'"')){
   throw Error("Waiting for the study app release");
  }
  return [address,response];
 }));
 await Promise.all(responses.filter(([address])=>address!==payload).map(([address,response])=>cache.put(address,response)));
 const [,app]=responses.find(([address])=>address===payload);
 await cache.put(payload,app);
 await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET")return;
 const url=new URL(event.request.url);
 const isLaunch=event.request.mode==="navigate"&&url.origin===scope.origin&&(url.pathname===scope.pathname||url.pathname===new URL(files[0]).pathname);
 if(isLaunch||files.includes(url.href)){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   return (await cache.match(isLaunch?files[0]:url.href))||fetch(event.request);
  })());
 }
});