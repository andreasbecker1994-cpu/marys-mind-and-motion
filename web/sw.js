/* Web-Fassung: holt bei jedem Öffnen den neuesten Stand und zeigt ohne Internet den zuletzt geladenen. */
const C='mmm',KERN=['./','style.css','schrift/schrift.css','lokal.js','lesen.js','data.js','rezepte.js','plan.js','mehr.js','kalender.js','tagebuch.js','zyklus.js','app.js','foods.csv'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(KERN.map(u=>new Request(u,{cache:'no-cache'})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith((async()=>{const c=await caches.open(C),netz=fetch(r.url,{cache:'no-cache'}).then(a=>{if(a.ok)e.waitUntil(c.put(r.url,a.clone()));return a});
const alt=await c.match(r.url,{ignoreSearch:true});if(!alt)return netz;
netz.catch(()=>{});return Promise.race([netz.then(a=>a.ok?a:alt,()=>alt),new Promise(f=>setTimeout(()=>f(alt),6000))])})())});
