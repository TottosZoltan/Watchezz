const C='wz-8';
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(e.request.method!=='GET'||!(u.origin===location.origin||/gstatic\.com|googleapis\.com\/css|image\.tmdb\.org/.test(u.href)))return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});

self.addEventListener('push',e=>e.waitUntil(self.registration.showNotification('Watchezz',{body:'Új értesítésed van',icon:'icon.png',tag:'wz'})));
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('./'))});
