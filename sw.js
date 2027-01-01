/* 인터넷이 없어도 열리게 앱 파일만 담아 둔다. 기록은 담지 않는다. */
const NAME='card-ledger-b77fec875b', FILES=['./','store.js','icon-180.png?v=6','icon-512.png?v=6','manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('card-ledger-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin) return;
  e.respondWith(caches.open(NAME).then(async c=>{
    const key=e.request.mode==='navigate'?'./':e.request;
    return await c.match(key)||fetch(e.request);
  }));
});
