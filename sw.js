const V='tl-74712449a6';
const CORE=["./", "tl.js", "manifest.webmanifest", "fonts/barlow-condensed-latin-500-normal.woff2", "fonts/barlow-condensed-latin-600-normal.woff2", "fonts/barlow-condensed-latin-700-normal.woff2", "fonts/barlow-latin-400-normal.woff2", "fonts/barlow-latin-500-normal.woff2", "fonts/barlow-latin-600-normal.woff2", "fonts/barlow-latin-700-normal.woff2", "lib/jspdf.umd.min.js", "lib/xlsx.full.min.js", "icons/favicon-32.png", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.headers.has('range')||new URL(r.url).origin!==location.origin)return;
  // los vídeos de referencia se piden por rangos: se sirven completos desde la red/caché
  const u=new URL(r.url),nav=r.mode==='navigate'&&(u.pathname.endsWith('/')||u.pathname.endsWith('/index.html')),key=nav?'./':r.url.split('#')[0];
  e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(key,{ignoreSearch:nav});
    const net=fetch(nav?'./':r.url.split('#')[0],{cache:'no-cache'}).then(res=>{if(res.ok&&res.status===200)c.put(key,res.clone());return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    const res=await net;return res||new Response('Sin conexión',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}))});
