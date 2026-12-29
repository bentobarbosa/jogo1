// Guarda o jogo inteiro no aparelho para abrir sem internet. Mude o número a cada versão nova.
const V='therun-2',L=['./','index.html','estilo.css','app.webmanifest','icone.png','fontes/titulo.woff2','fontes/texto500.woff2','fontes/texto700.woff2','lib/three.module.min.js','lib/three.core.min.js',"js/dados.js","js/efeitos.js","js/fisica.js","js/geo.js","js/guarda.js","js/icones.js","js/jogo.js","js/mapa.js","js/modelos.js","js/principal.js","js/som.js","js/telas.js","js/util.js",];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(L.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('therun-')&&x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Se faltar algum arquivo guardado (outro jogo do mesmo site pode limpar), baixa de novo quando houver internet.
async function confere(){const c=await caches.open(V);for(const u of L)if(!await c.match(u))await c.add(new Request(u,{cache:'reload'})).catch(()=>{});return(await c.keys()).length>=L.length}
self.addEventListener('message',e=>e.waitUntil(confere().then(ok=>e.source&&e.source.postMessage({pronto:ok}))));
self.addEventListener('fetch',e=>{if(e.request.method!='GET'||!e.request.url.startsWith(self.registration.scope))return;e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
