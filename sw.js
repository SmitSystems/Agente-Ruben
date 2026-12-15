const N='mi-agente-v7',A=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(N).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
// Solo borra cachés de esta app: otras apps del mismo dominio conservan las suyas.
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('mi-agente-')&&x!=N).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Primero internet (versión más reciente); si no hay o tarda más de 3 s, la copia guardada.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
 const net=fetch(e.request.url,{cache:'no-cache'}).then(async r=>{if(!r.ok)throw r;const c=await caches.open(N);await c.put(e.request,r.clone());return r});
 e.waitUntil(net.catch(()=>{}));
 const copia=()=>caches.match(e.request,{cacheName:N,ignoreSearch:true}).then(r=>r||(e.request.mode=='navigate'?caches.match('index.html',{cacheName:N}):undefined));
 e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))]).catch(async()=>await copia()||net.catch(x=>x instanceof Response?x:Response.error())))});
