const C='wz-68';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','config.js','css/app.css','js/app.js','js/app-alap.js','js/app-nezetek.js','js/wizard.js','js/app-muveletek.js','js/app-indulas.js','js/story.js','js/composer.js','js/sort.js','js/lists.js','js/pub.js','js/sec.js','js/plus.js','js/plus2.js','js/plus3.js','js/plus4.js','js/plus5.js','js/plus6.js','js/plus7.js','js/lang.js','js/qr.js','js/cutout.js','u.html','icon.png']))));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.pathname.endsWith('version.json')||!(u.origin===location.origin||/gstatic\.com|googleapis\.com\/css|image\.tmdb\.org/.test(u.href)))return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});

self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(d.t||'Watchezz',{body:d.b||'Új értesítésed van',icon:'icon.png'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('./'))});
