const key='bombas-1.3.1', files=['./','index.html','game.js','app.webmanifest','street.webp','logo.webp','bomb.svg','icon.png','small.png','win.mp3','loss.mp3','kiss.mp3'];
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(key);
 await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})));
 await self.skipWaiting();
})());
self.onactivate=e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('bombas-')&&k!==key)await caches.delete(k);
 await clients.claim();
})());
self.onfetch=e=>{
 if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)
 e.respondWith(caches.open(key).then(async c=>await c.match(e.request.mode==='navigate'?'./':e.request)||fetch(e.request)));
};
