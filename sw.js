/* Carga — service worker: app offline. HTML é rede-primeiro (quando online) pra pegar atualização;
   o resto (ícones, ocr-pack.js) vem do cache. Sem internet, cai no cache. */
const CACHE='carga-9d0acac115',FILES=["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "ocr-pack.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k.indexOf('carga-')===0).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function isHTML(r){if(r.mode==='navigate')return true;try{const p=new URL(r.url).pathname;return p==='/'||p.endsWith('/')||/\/index\.html$/i.test(p)}catch(e){return false}}
function putHTML(c,req,res){const a=res.clone(),b=res.clone();return Promise.all([c.put(req,a),c.put('index.html',b),c.put('./',res.clone())]).catch(()=>{})}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(isHTML(r)){e.respondWith(fetch(r).then(res=>{if(res.ok)caches.open(CACHE).then(c=>putHTML(c,r,res));return res})
  .catch(()=>caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>hit||c.match('index.html')||c.match('./')||c.match('/')))))}
 else e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res})
  .catch(()=>Response.error()))))});
