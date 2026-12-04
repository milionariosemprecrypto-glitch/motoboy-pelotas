/* Sobra — service worker v2: a página (index) vem da rede primeiro (pega versão nova), com cópia no aparelho pra funcionar sem internet;
   ícones e manifest vêm do cache primeiro. Versão nova assume na hora (skipWaiting + claim) e a página recarrega uma vez. */
const CACHE='sobra-ee71821c5c',FILES=["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k.indexOf('sobra-')===0).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 const page=r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname);
 if(page){e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put('index.html',cp))}return res})
  .catch(()=>caches.open(CACHE).then(c=>c.match('index.html',{ignoreSearch:true}).then(h=>h||c.match('./')))));return}
 e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>Response.error()))))});
