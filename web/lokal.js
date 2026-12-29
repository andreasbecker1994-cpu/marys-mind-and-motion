/* Ersatz für die Claude-Umgebung in der Handy-App: speichert alles nur auf diesem Gerät (localStorage).
   Je Sammlung ein Schlüssel "db:<pfad>". Schnittstelle wie die Datenbank der Claude-Fassung. */
if(!window.claude){const M=new Map(),L=new Set(),K=c=>'db:'+c,teil=p=>{const i=p.lastIndexOf('/');return[p.slice(0,i),p.slice(i+1)]};
const samm=c=>{if(!M.has(c)){let o={};try{o=JSON.parse(localStorage.getItem(K(c)))||{}}catch(e){console.error(e)}M.set(c,o)}return M.get(c)};
const sichere=(c,neu)=>{try{localStorage.setItem(K(c),JSON.stringify(neu))}catch(e){throw{code:'quota_exceeded'}}M.set(c,neu);for(const[p,f]of L)if(p===c)setTimeout(f)};
const snap=(id,d)=>({id,exists:d!==undefined,data:()=>d===undefined?undefined:structuredClone(d),metadata:{fromCache:false}});
const hoere=(c,f)=>{const e=[c,f];L.add(e);setTimeout(f);return()=>L.delete(e)};
const PR={'==':(a,b)=>a===b,'>=':(a,b)=>a>=b,'<=':(a,b)=>a<=b,'>':(a,b)=>a>b,'<':(a,b)=>a<b,'!=':(a,b)=>a!==b};
const frage=(c,w=[])=>{const los=()=>({docs:Object.entries(samm(c)).filter(([,d])=>w.every(([f,o,v])=>d[f]!==undefined&&PR[o](d[f],v))).map(([i,d])=>snap(i,d)),metadata:{fromCache:false}});return{where:(f,o,v)=>frage(c,[...w,[f,o,v]]),get:async()=>los(),onSnapshot:cb=>hoere(c,()=>cb(los()))}};
const db={collection:c=>frage(c),doc(p){const[c,i]=teil(p),da=()=>Object.hasOwn(samm(c),i)?samm(c)[i]:undefined;return{get:async()=>snap(i,da()),async set(d){sichere(c,{...samm(c),[i]:structuredClone(d)})},async update(d){if(da()===undefined)throw{code:'invalid_argument'};sichere(c,{...samm(c),[i]:{...da(),...structuredClone(d)}})},async delete(){const o={...samm(c)};delete o[i];sichere(c,o)},onSnapshot:cb=>hoere(c,()=>cb(snap(i,da())))}}};
const N=window.MaryApp;if(N&&!navigator.wakeLock)Object.defineProperty(navigator,'wakeLock',{value:{request:async()=>{N.wach(true);return{release:async()=>N.wach(false)}}}});
window.claude={use:async n=>n==='db'?db:n==='user'?{id:async()=>'ich'}:n==='tts'&&N?{speak:async t=>N.sprich(t),stop:()=>N.still()}:null}}

if('serviceWorker'in navigator&&/(^|\.)github\.io$|^localhost$/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(console.error);
