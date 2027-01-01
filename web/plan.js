/* Dienstplan, Aufgaben, Kochen. Gemeinsame Helfer stehen hier, app.js baut darauf auf. */
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const D=s=>{const[y,m,t]=s.split('-');return new Date(+y,m-1,+t)},iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const add=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)},today=()=>iso(new Date()),monday=s=>add(s,-((D(s).getDay()+6)%7));
const WD=['Mo','Di','Mi','Do','Fr','Sa','So'],WL=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
const fmt=(s,o)=>D(s).toLocaleDateString('de-DE',o),dm=s=>fmt(s,{day:'numeric',month:'numeric'});
const kw=m=>{const th=D(add(m,3)),f=new Date(th.getFullYear(),0,4);return 1+Math.round((th-D(add(monday(iso(f)),3)))/6048e5)};
const SLOT={f:'Frühstück',m:'Mittag',a:'Abend',s:'Snack'},SO='fmas';
const NAME={tasks:'Aufgabe',meals:'Mahlzeit',shifts:'Dienst',recipes:'Rezept',people:'Person'};
const PRE={'Früh':['06:00','14:00',30],'Tag':['08:00','16:30',30],'Spät':['14:00','22:00',30],'Nacht':['22:00','06:00',45],'Frei':['','',0],'Urlaub':['','',0],'Krank':['','',0]};
/* Schriftfarben der Aufgaben: Name, auf dunklem Grund, auf hellem Grund */
const FARB={gelb:['Gelb','#ffe06b','#735700'],orange:['Orange','#ffb06e','#a03e00'],rot:['Rot','#ff6a5e','#b81410'],rosa:['Rosa','#f7a3cf','#a8127c'],lila:['Lila','#c8a2ef','#6d35b5'],blau:['Blau','#8fc6f2','#1259a0'],gruen:['Grün','#96d184','#1f6528']};
const REST=['Frei','Urlaub','Krank'],SM=['tasks','meals'];
const S={tasks:{},open:{},meals:{},shifts:{},recipes:{},people:{},shop:{ticked:[],extra:[]}};
let db=null,view='start',mon=monday(today()),day=today(),filt='Alle',cur=null,detId=null,detP=0,subs=[],late=0,wait=new Set(),shopReady=false;
const list=c=>Object.entries(S[c]).map(([id,d])=>({id,...d}));
const byTime=(a,b)=>(a.time||'99').localeCompare(b.time||'99')||String(a.title).localeCompare(String(b.title));
const tasks=()=>Object.entries({...S.open,...S.tasks}).map(([id,d])=>({id,...d}));
const on=(c,d)=>(c==='tasks'?tasks():list(c)).filter(x=>x.date===d);
const days=()=>WD.map((_,i)=>add(mon,i)),who=id=>S.people[id]?.name||'';
const people=()=>list('people').sort((a,b)=>(a.pos||0)-(b.pos||0)||String(a.name).localeCompare(String(b.name)));
const mt=m=>rec(m.recipe)?.title||m.title||'Ohne Namen',idea=r=>!(r.ing||[]).length&&!r.steps;
const mins=s=>{if(!s.from||!s.to)return 0;const f=x=>{const[a,b]=x.split(':');return a*60+ +b};return Math.max(0,(f(s.to)-f(s.from)+1440)%1440-(+s.pause||0))};
const hrs=n=>(n/60).toLocaleString('de-DE',{maximumFractionDigits:2})+' Std.';

/* Speichern: pro Dokument immer nur ein Schreibvorgang */
let tt;const toast=(t,f)=>{clearTimeout(tt);const e=$('toast');e.textContent='';e.append(Object.assign(document.createElement('span'),{textContent:t}));if(f){const b=Object.assign(document.createElement('button'),{textContent:'Rückgängig'});b.onclick=()=>{e.hidden=true;f()};e.append(b)}e.hidden=false;tt=setTimeout(()=>e.hidden=true,f?8000:4000)};
const Q={},fail=e=>{console.error(e);toast(e?.code==='quota_exceeded'?'Der Speicher ist voll. Bitte alte Einträge löschen.':e?.code==='invalid_argument'?'Nicht gespeichert. Du darfst hier vielleicht nur lesen.':'Nicht gespeichert. Bitte prüfe die Verbindung und versuche es noch einmal.')};
const wr=(p,fn)=>{if(!db){toast('Noch nicht verbunden. Bitte gleich noch einmal versuchen.');return Promise.resolve(false)}const r=(Q[p]||Promise.resolve()).then(()=>fn(db.doc(p))).then(()=>true,e=>{fail(e);return false});Q[p]=r;return r};
const put=(c,id,d)=>wr(c+'/'+id,r=>r.set(d)),upd=(c,id,d)=>wr(c+'/'+id,r=>r.update(d)),rm=(c,id)=>wr(c+'/'+id,r=>r.delete());
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const many=async(a,f)=>{let ok=0;for(let i=0;i<a.length;i+=4)ok+=(await Promise.all(a.slice(i,i+4).map(f))).filter(Boolean).length;return ok};

let rq=0;const draw=()=>{if(!rq){rq=1;queueMicrotask(()=>{rq=0;render()})}};
const state=t=>{$('state').hidden=!t;$('state').firstElementChild.textContent=t||''};
const listen=(key,q,cb)=>{wait.add(key);return q.onSnapshot(s=>{if(!s.metadata.fromCache){wait.delete(key);if(!wait.size){clearTimeout(late);state('')}}cb(s);draw()},e=>{console.error(e);clearTimeout(late);state('Die Daten sind gerade nicht erreichbar. Bitte öffne die App neu.')})};
const col=(key,q)=>listen(key,q,s=>{S[key]=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]))});
const timer=()=>{clearTimeout(late);late=setTimeout(()=>state('Die Verbindung dauert länger als sonst. Angezeigte Daten sind vielleicht nicht aktuell.'),10000)};
const range=(c,m)=>db.collection(c).where('date','>=',m).where('date','<=',add(m,6));
const subWeek=()=>{subs.forEach(f=>f());subs=[];shopReady=false;for(const c of SM)S[c]={};S.shop={ticked:[],extra:[]};if(!db)return;timer();
 for(const c of SM)subs.push(col(c,range(c,mon)));
 subs.push(listen('shop',db.doc('shopping/'+mon),s=>{const d=s.data()||{};S.shop={ticked:d.ticked||[],extra:d.extra||[]};if(!s.metadata.fromCache)shopReady=true}))};

/* Ansichten */
const box=(k,t,c,d,h)=>`<div class="box ${k}"><div><span>${t}</span><button class="plus" data-a="new" data-c="${c}" data-d="${d}" aria-label="${NAME[c]} hinzufügen">+</button></div>${h}</div>`;
const item=(c,x,t,sub,ck)=>`<div class="it ${x.done?'off':''}">${ck?`<input type="checkbox" data-a="done" data-c="${c}" data-id="${esc(x.id)}" ${x.done?'checked':''} aria-label="${esc(t)} erledigt">`:''}<button data-a="edit" data-c="${c}" data-id="${esc(x.id)}" ${x.prio?'class="imp"':''}>${esc(t)}${sub?`<small>${esc(sub)}</small>`:''}</button></div>`;
const j=(...a)=>a.filter(Boolean).join(', ');
const tItem=x=>item('tasks',x,x.title,j(x.time,who(x.who),x.note),1);
const R={
aufgaben(){const all=tasks(),old=all.filter(x=>x.date&&x.date<mon&&!x.done).sort((a,b)=>a.date.localeCompare(b.date)),no=all.filter(x=>!x.date);
const zeile=x=>`<div class="wz${FARB[x.farbe]?' mk':''}"${FARB[x.farbe]?` style="--mk:${FARB[x.farbe][2]}"`:''}><button data-a="edit" data-c="tasks" data-id="${esc(x.id)}" ${x.prio?'class="imp"':''}><span>${esc(x.title)}</span>${(t=>t?`<small>${esc(t)}</small>`:'')(j(x.date&&x.date<mon?'vom '+dm(x.date):'',x.time?x.time+' Uhr':'',who(x.who),x.note))}</button><label><input type="checkbox" data-a="done" data-c="tasks" data-id="${esc(x.id)}" ${x.done?'checked':''} aria-label="${esc(x.title)} erledigt"></label></div>`;
const tag=(n,kl,a,d,l,sub,bild,r)=>`<section class="wt ${kl}" aria-label="${n}"><h3>${bild?`<img src="w-${bild}.webp" alt="${n}">`:n}${sub?`<small>${sub}</small>`:''}</h3>${a.map(zeile).join('')}${d!=null?`<button class="wn" style="--n:${Math.max(1,r-a.length)}" data-a="new" data-c="tasks" data-d="${d}" aria-label="Aufgabe ${l} hinzufügen">+</button>`:''}</section>`;
$('tl').innerHTML=`<div class="wo"><header class="wkopf"><img class="wtas" src="w-tasse.webp" alt=""><h2><img src="w-titel.webp" alt="Meine Woche"></h2><p>vom <b>${dm(mon)}</b> bis <b>${dm(add(mon,6))}</b></p></header>${old.length?tag('Noch offen von früher','w0',old):''}${days().map((d,i)=>tag(WL[i],'w'+(i+1)+(d===today()?' heu':''),on('tasks',d).sort(byTime),d,'am '+WL[i],dm(d),WL[i].slice(0,2).toLowerCase(),6)).join('')}<img class="wzw" src="w-zweig.webp" alt="">${tag('Ohne festen Tag','w0',no,'','ohne festen Tag','','',2)}</div>`},
kueche(){$('ml').innerHTML=`<div class="wo"><header class="wkopf"><img class="wtas" src="w-tasse.webp" alt=""><h2 class="wsch">Speiseplan</h2><p>vom <b>${dm(mon)}</b> bis <b>${dm(add(mon,6))}</b></p></header>${days().map((d,i)=>`<section class="wt w${i+1}${d===today()?' heu':''}" aria-label="${WL[i]}"><h3><img src="w-${WL[i].slice(0,2).toLowerCase()}.webp" alt="${WL[i]}"><small>${dm(d)}</small></h3>${['f','m','a','s'].map(s=>{const a=on('meals',d).filter(x=>x.slot===s);if(s==='s'&&!a.length)return'';return`<div class="ws"><h4>${SLOT[s]}</h4>${(a.length?a:[0]).map(x=>x?`<button data-a="${rec(x.recipe)?'open':'edit'}" data-c="meals" data-id="${esc(rec(x.recipe)?x.recipe:x.id)}" data-m="${esc(x.id)}">${esc(mt(x))}${x.rest?'<small>vorgekocht</small>':x.fr?'<small>am Vorabend vorbereiten</small>':x.mp?`<small>vorkochen, ${esc(x.portions)} Portionen</small>`:''}</button>`:`<button class="leer" data-a="new" data-c="meals" data-d="${d}" data-s="${s}" aria-label="${SLOT[s]} am ${WL[i]} planen">+</button>`).join('')}</div>`}).join('')}</section>`).join('')}<img class="wzw" src="w-zweig.webp" alt=""></div>`},
einkauf(){const G=sgr(),off=x=>x.ps.every(da),zl=x=>`<div class="it ${off(x)?'off':''}"><label class="ex" style="flex:1"><input type="checkbox" data-a="buy" data-k="${esc(JSON.stringify(x.ps))}" ${off(x)?'checked':''}><span>${esc(x.t)}</span></label>${x.x?`<button class="plus" style="flex:none;text-align:center;margin:0" data-a="xdel" data-id="${esc(x.x)}" aria-label="${esc(x.t)} löschen">×</button>`:''}</div>`;
$('ssort').innerHTML=[['r','Nach Rezept'],['m','Nach Mahlzeit'],['a','Alles zusammen']].map(([k,t])=>`<button class="b ${sso===k?'on':''}" data-a="ssort" data-k="${k}" aria-pressed="${sso===k}">${t}</button>`).join('');
$('sl').innerHTML=G.map(g=>`<section class="card F ek">${g.t?`<h3>${esc(g.t)}</h3>`:''}${g.s?`<p class="sub">${esc(g.s)}</p>`:''}${g.a.sort((x,y)=>off(x)-off(y)).map(zl).join('')}</section>`).join('')||'<p class="blank">Plane Rezepte im Speiseplan ein, dann stehen die Zutaten hier.</p>'}};
/* Zutaten rechnen */
const UN='kg|g|ml|l|EL|TL|Stück|Dosen|Dose|Bund|Zehen|Zehe|Pck\\.|Packung|Prisen|Prise|Scheiben|Scheibe|Stangen|Stange|Becher|Glas|Handvoll';
const ING=new RegExp('^(\\d+(?:[.,]\\d+)?|\\d+/\\d+|½|¼|¾)\\s*(?:('+UN+')\\s+)?(.+)$'),FR={'½':.5,'¼':.25,'¾':.75};
const EZ={Dosen:'Dose',Stangen:'Stange',Zehen:'Zehe',Prisen:'Prise',Scheiben:'Scheibe'},MZ={Dose:'Dosen',Stange:'Stangen',Apfel:'Äpfel',Banane:'Bananen',Birne:'Birnen',Aubergine:'Auberginen',Orange:'Orangen',Frühlingszwiebel:'Frühlingszwiebeln',Süßkartoffel:'Süßkartoffeln','Vollkorn-Wrap':'Vollkorn-Wraps',Pfirsich:'Pfirsiche',Zehe:'Zehen',Prise:'Prisen',Scheibe:'Scheiben',Zwiebel:'Zwiebeln',Zitrone:'Zitronen',Gurke:'Gurken',Karotte:'Karotten',Tomate:'Tomaten',Kartoffel:'Kartoffeln',Ei:'Eier'};
const parse=s=>{const m=ING.exec(s.trim());if(!m)return{n:0,u:'',t:s.trim()};const a=m[1];return{n:FR[a]||(a.includes('/')?a.split('/')[0]/a.split('/')[1]:+a.replace(',','.')),u:EZ[m[2]]||m[2]||'',t:Object.keys(MZ).find(k=>MZ[k]===m[3])||m[3]}};
const num=n=>n.toLocaleString('de-DE',{maximumFractionDigits:n<10?2:0,useGrouping:false}),show=p=>(p.n?num(p.n)+' ':'')+(p.u?(p.n>1&&MZ[p.u]||p.u)+' ':'')+((p.u?/^k?g$/.test(p.u):p.n>1)&&MZ[p.t]||p.t);
/* Jeder Posten kennt seine Teile (Mahlzeit und Zutat), damit ein Haken in jeder Sortierung gilt. Alte Haken stehen ohne Mahlzeit in der Liste. */
let sso='r';try{sso=localStorage.getItem('einkauf-sort')||'r'}catch{}
const teil=q=>q.slice(q.indexOf('~')+1),da=q=>S.shop.ticked.includes(q)||S.shop.ticked.includes(teil(q));
const shop=(ms=list('meals'))=>{const m={};for(const x of ms){const r=rec(x.recipe);if(!r||x.rest)continue;for(const l of r.ing||[]){const p=parse(l);let f=(+x.portions||+r.portions||1)/(+r.portions||1);if(p.u==='kg'){p.u='g';f*=1000}if(p.u==='l'){p.u='ml';f*=1000}const k=(p.t+'|'+p.u+(p.n?'':'|-')).toLowerCase(),e=m[k]??={...p,n:0,ps:[]};e.n+=p.n*f;if(!e.ps.includes(x.id+'~'+k))e.ps.push(x.id+'~'+k)}}
return Object.values(m).map(p=>({ps:p.ps,s:p.t,t:show(p)})).sort((a,b)=>a.s.localeCompare(b.s,'de'))};
/* Zum Vorkochen eingetragene zweite Gerichte zählen zum Abendessen */
const sgr=()=>{const ms=list('meals').filter(x=>!x.rest&&rec(x.recipe)?.ing?.length).sort((a,b)=>a.date.localeCompare(b.date)||SO.indexOf(a.slot)-SO.indexOf(b.slot)),ex=S.shop.extra.map(e=>({ps:['x'+e.id],t:e.t,x:e.id})),sl=x=>x.mp&&x.slot==='m'?'a':x.slot,tg=d=>fmt(d,{weekday:'short',day:'numeric',month:'numeric'}),G=[];
if(sso==='a'){const a=[...shop(ms),...ex];return a.length?[{a}]:[]}
if(sso==='m'){for(const k of SO){const l=ms.filter(x=>sl(x)===k);if(l.length)G.push({t:k==='a'?'Abendessen':k==='m'?'Mittagessen':SLOT[k],s:[...new Set(l.map(mt))].join(', '),a:shop(l)})}}
else for(const id of new Set(ms.map(x=>x.recipe))){const l=ms.filter(x=>x.recipe===id),n=l.reduce((z,x)=>z+(+x.portions||+rec(id).portions||1),0);G.push({t:rec(id).title,s:l.map(x=>SLOT[sl(x)]+' '+tg(x.date)).join(' und ')+': '+n+(n===1?' Portion':' Portionen'),a:shop(l)})}
if(ex.length)G.push({t:'Außerdem',a:ex});return G};
const saveShop=f=>{if(!shopReady)return toast('Die Einkaufsliste lädt noch.');const n=structuredClone(S.shop);f(n);S.shop=n;draw();put('shopping',mon,n)};

/* Formulare */
const opt=(o,v)=>o.map(([k,t])=>`<option value="${esc(k)}" ${k===(v??'')?'selected':''}>${esc(t)}</option>`).join('');
const fi=(k,l,v,a='',h='')=>`<label class="${h}">${l}<input id="f-${k}" name="${k}" value="${esc(v)}" ${a}></label>`,se=(k,l,o,v,h='')=>`<label class="${h}">${l}<select id="f-${k}" name="${k}">${opt(o,v)}</select></label>`,ta=(k,l,v,p)=>`<label>${l}<textarea id="f-${k}" name="${k}" placeholder="${p}">${esc(v)}</textarea></label>`,ck=(k,l,v)=>`<label class="ck"><input type="checkbox" id="f-${k}" name="${k}" ${v?'checked':''}>${l}</label>`;
const date=(x,r)=>fi('date','Tag',x.date,'type="date" '+(r?'required':''),'h'),time=x=>fi('time','Uhrzeit',x.time,'type="time"','h'),pers=x=>se('who','Für wen',[['','Egal'],...people().map(p=>[p.id,p.name])],x.who,'h');
const FORM={
tasks:x=>fi('title','Aufgabe',x.title,'required maxlength="200"')+date(x)+time(x)+pers(x)+`<div class="h" style="align-self:end">${ck('prio','Wichtig',x.prio)}</div>`+`<fieldset class="mkw"><legend>Farbe</legend>${[['',['Ohne Farbe','']],...Object.entries(FARB)].map(([k,[n,c]])=>`<label title="${n}"><input type="radio" name="farbe" value="${k}" ${(FARB[x.farbe]?x.farbe:'')===k?'checked':''} aria-label="${n}" style="--mk:${c||'transparent'}"></label>`).join('')}</fieldset>`+fi('note','Notiz',x.note),
meals:x=>date(x,1)+se('slot','Mahlzeit',Object.entries(SLOT),x.slot||'a','h')+se('recipe','Rezept oder Idee',[['','Eigener Eintrag'],...recs().sort((a,b)=>a.title.localeCompare(b.title,'de')).map(r=>[r.id,r.title])],x.recipe)+fi('title','Eigener Eintrag',x.recipe?'':x.title,'placeholder="z. B. Reste oder auswärts essen" maxlength="160"')+fi('portions','Portionen',x.portions||2,'type="number" min="1" max="50" required inputmode="numeric"','h'),
shifts:x=>se('person','Person',people().map(p=>[p.id,p.name]),x.person,'h')+date(x,1)+`<div class="seg" style="margin:0">${Object.keys(PRE).map(p=>`<button type="button" class="b" data-a="pre" data-p="${p}">${p}</button>`).join('')}</div>`+fi('label','Bezeichnung',x.label,'required maxlength="40"')+fi('from','Beginn',x.from,'type="time"','h')+fi('to','Ende',x.to,'type="time"','h')+fi('pause','Pause in Minuten',x.pause??0,'type="number" min="0" max="600" inputmode="numeric"','h')+fi('note','Notiz',x.note,'','h'),
recipes:x=>fi('title','Gericht',x.title,'required maxlength="160"')+se('cat','Art',['Hauptgericht','Frühstück','Salat','Suppe','Snack','Süßes'].map(a=>[a,a]),x.cat)+fi('min','Minuten',x.min,'type="number" min="0" max="999" inputmode="numeric"','h')+fi('portions','Portionen',x.portions||2,'type="number" min="1" max="50" required inputmode="numeric"','h')+ta('ing','Zutaten, eine pro Zeile',(x.ing||[]).join('\n'),'250 g Nudeln')+ta('steps','Zubereitung, ein Schritt pro Zeile',x.steps,'')+'<p class="sub">Ohne Zutaten und Zubereitung wird es als Idee gespeichert.</p>'+ck('fav','Favorit',x.fav),
people:x=>fi('name','Name',x.name,'required maxlength="60"')};
const form=(c,id,x)=>{if(c==='shifts'&&!people().length)return toast('Füge zuerst eine Person hinzu.');if($('det').open)$('det').close();cur={c,id,x};$('form').innerHTML=`<h2 id="dt">${NAME[c]} ${id?'bearbeiten':'eintragen'}</h2>${FORM[c](x)}<p class="err" id="err" hidden role="alert"></p><div class="foot">${id&&(c!=='recipes'||S.recipes[id])?`<button type="button" class="b del" data-a="del">${RZ[id]?'Zurücksetzen':'Löschen'}</button>${c!=='people'&&c!=='recipes'?'<button type="button" class="b" data-a="dup">Kopieren</button>':''}`:''}<button type="button" class="b" data-a="close">Abbrechen</button><button class="b go">Speichern</button></div>`;if(!$('dlg').open)$('dlg').showModal();if(!id&&$('f-title')&&c!=='meals')$('f-title').focus()};
const read=()=>{const o={};for(const e of $('form').elements)if(e.name&&(e.type!=='radio'||e.checked))o[e.name]=e.type==='checkbox'?e.checked:e.type==='number'?(e.value===''?'':+e.value):e.value.trim();return o};
const lines=s=>s.split('\n').map(a=>a.trim()).filter(Boolean);
const shape=(c,o,x)=>{const d={...x,...o};delete d.id;if(c==='meals'&&(o.recipe!==x.recipe||o.date!==x.date)){delete d.rest;delete d.mp;delete d.fr}if(c==='recipes'){d.ing=lines(o.ing);d.steps=lines(o.steps).join('\n');if(d.ing.join('|')!==(x.ing||[]).join('|')||d.portions!==x.portions){delete d.n;delete d.gr;delete d.fl}}if(c==='meals'&&o.recipe)d.title=rec(o.recipe)?.title||'';if(c==='people'&&d.pos==null)d.pos=Date.now();if(c==='tasks'&&d.done==null)d.done=false;return d};
$('form').onsubmit=async e=>{e.preventDefault();const o=read(),{c,id,x}=cur,er=t=>{$('err').textContent=t;$('err').hidden=false};if(c==='meals'&&!o.recipe&&!o.title)return er('Wähle ein Rezept oder schreibe einen eigenen Eintrag.');if(c==='shifts'&&!o.from!==!o.to)return er('Bitte Beginn und Ende angeben oder beides leer lassen.');
const b=$('form').querySelector('.go');b.disabled=true;const ok=await put(c,id||nid(),shape(c,o,x));b.disabled=false;if(ok){if(c==='shifts'&&!zeig.d){zeig.d=true;draw()}$('dlg').close();toast('Gespeichert')}};
const get=(c,id)=>c==='tasks'?S.tasks[id]||S.open[id]:c==='recipes'?rec(id):S[c][id];
const kill=async(c,id)=>{const d=structuredClone(get(c,id));if(await rm(c,id)){$('dlg').close();toast(c==='recipes'&&RZ[id]?'Rezept zurückgesetzt':NAME[c]+' gelöscht',()=>put(c,id,d))}};

const detail=()=>{const r=rec(detId);if(!r)return $('det').close();const f=detP/(+r.portions||1);$('det').innerHTML=`<h2>${esc(r.title)}</h2><p class="sub" style="margin-top:6px">${esc(j(idea(r)?'Idee':'',r.cat,r.min?r.min+' Min.':''))}</p>${r.n?`<div class="sum" style="margin-top:12px">${[['kcal',r.n.k],['Kohlenhydr.',r.n.c+' g'],['Eiweiß',r.n.p+' g'],['Fett',r.n.f+' g']].map(([l,v])=>`<span class="sub"><b>${esc(v)}</b>${l}</span>`).join('')}</div><p class="sub" style="margin-top:6px">Je Portion, aus den Zutaten berechnet</p>`:''}<button class="b go rlg" data-a="rlog">In den Ernährungstracker eintragen</button>${(r.ing||[]).length?`<div class="step"><button class="b" data-a="por" data-n="-1" aria-label="Weniger Portionen">−</button><b>${detP} ${detP===1?'Portion':'Portionen'}</b><button class="b" data-a="por" data-n="1" aria-label="Mehr Portionen">+</button></div><h3>Zutaten</h3><ul>${r.ing.map(l=>{const p=parse(l);p.n*=f;return`<li>${esc(show(p))}</li>`}).join('')}</ul>`:''}${r.steps?`<h3>Zubereitung</h3><ol>${lines(r.steps).map(l=>`<li>${esc(l)}</li>`).join('')}</ol>`:'<p class="blank">Noch eine reine Idee. Über „Bearbeiten“ machst du ein Rezept daraus.</p>'}<div class="foot">${$('det').dataset.m?'<button class="b" data-a="mealedit">Mahlzeit ändern</button>':''}<button class="b" data-a="fav" aria-pressed="${!!r.fav}">${r.fav?'Favorit entfernen':'Favorit'}</button><button class="b" data-a="edit" data-c="recipes" data-id="${esc(detId)}">Bearbeiten</button><button class="b" data-a="close">Schließen</button><button class="b go" data-a="plan">Einplanen</button></div>`};
const week=(m,d)=>{mon=m;day=d;subWeek();if(view==='reflexion'&&db&&me)subFood();draw()};
const A={
wk(b){const m=add(mon,7*b.dataset.n);week(m,monday(today())===m?today():m)},now(){week(monday(today()),today())},
new(b){const c=b.dataset.c,def=days().includes(today())?today():mon;form(c,null,{date:b.dataset.d??def,slot:b.dataset.s,person:b.dataset.p||people()[0]?.id,...(c==='recipes'||c==='people'?{date:undefined,slot:undefined,person:undefined}:{})})},
edit(b){const x=get(b.dataset.c,b.dataset.id);if(x)form(b.dataset.c,b.dataset.id,x)},
done(b){const{c,id}=b.dataset,x=get(c,id);upd(c,id,{done:b.checked,...(c==='tasks'&&b.checked&&!x.date?{date:today()}:{})}).then(ok=>ok||draw())},
del(){kill(cur.c,cur.id)},dup(){const{c,x}=cur,o=shape(c,read(),x);if(o.ex)o.ex=o.ex.map(e=>({...e,done:false}));if('done'in o)o.done=false;form(c,null,o);toast('Kopie: Tag wählen und speichern')},
close(b){b.closest('dialog').close()},
pre(b){const[f,t,p]=PRE[b.dataset.p];$('f-label').value=b.dataset.p;$('f-from').value=f;$('f-to').value=t;$('f-pause').value=p},
open(b){detId=b.dataset.id;const m=b.dataset.m;$('det').dataset.m=m||'';detP=+(m&&S.meals[m]?.portions)||+rec(detId).portions||2;detail();$('det').showModal()},
por(b){detP=Math.min(50,Math.max(1,detP+ +b.dataset.n));detail();$('det').querySelector(`[data-n="${b.dataset.n}"]`)?.focus()},
mealedit(){const m=$('det').dataset.m;if(S.meals[m])form('meals',m,S.meals[m])},
plan(){const free=days().find(d=>d>=today()&&!on('meals',d).some(x=>x.slot==='a'))||(days().includes(today())?today():mon);form('meals',null,{date:free,slot:rec(detId).cat==='Frühstück'?'f':'a',recipe:detId,portions:detP})},
filt(b){filt=b.dataset.f;draw()},
buy(b){const ps=JSON.parse(b.dataset.k),an=b.checked;saveShop(n=>{const alle=shop().flatMap(x=>x.ps),alt=n.ticked.filter(k=>k.includes('|')&&!k.includes('~'));n.ticked=[...new Set([...n.ticked.filter(k=>!alt.includes(k)),...alle.filter(q=>alt.includes(teil(q)))])].filter(k=>!ps.includes(k));if(an)n.ticked.push(...ps)})},
ssort(b){sso=b.dataset.k;try{localStorage.setItem('einkauf-sort',sso)}catch{}draw();$('ssort').querySelector(`[data-k=${sso}]`)?.focus()},
xdel(b){saveShop(n=>{n.extra=n.extra.filter(e=>e.id!==b.dataset.id)})},
cliplist(){const a=sgr().map(g=>[g.t,g.a.filter(x=>!x.ps.every(da)).map(x=>x.t)]).filter(g=>g[1].length).map(([t,l])=>(t?t+':\n':'')+l.join('\n'));if(!a.length)return toast('Es ist nichts mehr offen.');navigator.clipboard.writeText(a.join('\n\n')).then(()=>toast('Liste kopiert'),()=>toast('Kopieren ist hier nicht erlaubt.'))},
async fill(b){const used=new Set(list('meals').map(m=>m.recipe)),nein=(await db?.collection('shopping').get().catch(()=>null))?.docs.find(d=>d.id==='koch')?.data().nein||NEIN,pool=recs().filter(r=>['Hauptgericht','Salat','Suppe'].includes(r.cat)&&mag(r,nein)),mix=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);const ord=[...mix(pool.filter(r=>!used.has(r.id))),...mix(pool.filter(r=>used.has(r.id)))];const free=days().filter(d=>d>=today()&&!on('meals',d).some(x=>x.slot==='a'));
if(!pool.length)return toast('Lege zuerst Rezepte oder Ideen an.');if(!free.length)return toast('Ab heute ist in dieser Woche kein Abend mehr frei.');b.disabled=true;const ids=free.map(nid);const n=await many(free.map((d,i)=>[ids[i],d,ord[i%ord.length]]),([id,d,r])=>put('meals',id,{date:d,slot:'a',recipe:r.id,title:r.title,portions:+r.portions||2}));b.disabled=false;if(n===free.length)toast(n===1?'1 Abend gefüllt':n+' Abende gefüllt',()=>many(ids,id=>rm('meals',id)))},
async copy(b){if(!db)return toast('Noch nicht verbunden.');b.disabled=true;const to=mon,made=[];try{const key=(c,x)=>[x.date,x.title,x.slot,x.person,x.label,x.from,x.time,x.who].join('|');
for(const c of b.dataset.c.split(' ')){const[a,h]=await Promise.all([range(c,add(to,-7)).get(),range(c,to).get()]);const have=new Set(h.docs.map(d=>key(c,d.data())));for(const s of a.docs){const d=structuredClone(s.data());d.date=add(d.date,7);if('done'in d)d.done=false;if(d.ex)d.ex=d.ex.map(e=>({...e,done:false}));if(!have.has(key(c,d)))made.push([c,nid(),d])}}
const n=await many(made,([c,id,d])=>put(c,id,d));if(!made.length)toast('In der Vorwoche gibt es nichts Neues zum Übernehmen.');else if(n===made.length)toast(n===1?'1 Eintrag übernommen':n+' Einträge übernommen',()=>many(made,([c,id])=>rm(c,id)))}catch(e){console.error(e);toast('Die Vorwoche ließ sich nicht laden.')}b.disabled=false}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a],button[data-v]');if(!b)return;if(b.dataset.v)gehe(b);else if(b.type!=='checkbox')A[b.dataset.a]?.(b)});
document.addEventListener('change',e=>{const b=e.target;if(b.type==='checkbox'&&b.dataset.a)A[b.dataset.a](b);if(b.id==='f-recipe'&&b.value){$('f-title').value='';$('f-portions').value=rec(b.value)?.portions||2}});
$('quick').onsubmit=async e=>{e.preventDefault();const t=$('qt').value.trim();if(t&&await put('tasks',nid(),{title:t,date:$('qd').value,time:'',who:'',prio:false,note:'',done:false}))$('qt').value=''};
$('xform').onsubmit=e=>{e.preventDefault();const t=$('xt').value.trim();if(t&&shopReady){saveShop(n=>n.extra.push({id:nid(),t}));$('xt').value=''}};
$('rq').oninput=()=>R.rezepte();
