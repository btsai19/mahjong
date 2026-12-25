// 有網路：一律抓最新版（3 秒沒回應就先用上次的）。沒網路：用上次的。
// 只管這個 App 自己的檔案，Firebase 的連線完全不經過這裡。
const C="mj-1", CORE=["./","fonts/serif.woff2","fonts/num.woff2","qrcode.js","manifest.webmanifest","icon-192.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).catch(()=>{}))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("mj-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request, u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin)return;
  const page=r.mode==="navigate", key=page?"./":r;
  if(!page&&u.pathname.includes("/fonts/")){e.respondWith(caches.match(key).then(m=>m||fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(key,y))}return x})));return}
  e.respondWith((async()=>{
    const net=fetch(page?new Request(r.url,{cache:"no-cache",credentials:"same-origin"}):r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(key,y))}return x});
    net.catch(()=>{});
    const old=await caches.match(key);
    if(!old)return net;
    return Promise.race([net.catch(()=>old),new Promise(s=>setTimeout(()=>s(old),3000))]);
  })());
});
