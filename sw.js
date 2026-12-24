// Tabekoto senza rete: con la connessione scarica sempre l'ultima versione, senza usa la copia salvata.
const N='tabekoto-app-1',FILE=['./','manifest.webmanifest','icona-192.png','icona-512.png','icona-apple.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(N).then(c=>c.addAll(FILE)).then(()=>self.skipWaiting()))});
// cancella solo le proprie copie vecchie: gli altri giochi stanno sullo stesso indirizzo
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tabekoto-app-')&&x!==N).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  const pagina=r.mode==='navigate',chiave=pagina?'./':r;
  const rete=fetch(pagina?r.url:r,pagina?{cache:'no-cache'}:undefined).then(async x=>{if(x.ok){const y=x.clone();const c=await caches.open(N);await c.put(chiave,y)}return x});
  e.waitUntil(rete.catch(()=>{}));
  e.respondWith((async()=>{const c=await caches.open(N),copia=await c.match(chiave);if(!copia)return rete;
    // rete lenta: dopo 4 secondi si parte con la copia salvata
    return Promise.race([rete.then(x=>x.ok?x:copia).catch(()=>copia),new Promise(ok=>setTimeout(ok,4000,copia))])})())});
