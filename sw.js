// Lưu trang để dùng offline: lần mở đầu cần internet, các lần sau mở được khi chỉ có hotspot (không có mạng).
const C='quickshare-v1';
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>c.add(self.registration.scope)).catch(()=>{}).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>null);
    return hit||(await net)||new Response('Chưa lưu offline. Hãy mở trang một lần khi có internet.',{status:503});
  }));
});
