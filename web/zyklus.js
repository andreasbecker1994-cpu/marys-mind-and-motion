/* Zykluszeit: Monatskalender als Buch, Periode durch Antippen, Symptome je Tag. Liste zyk, ein Dokument je Tag (Id = Datum): p = Periode, s = Symptome, n = Notiz.
   Speichert über notiz/sichern/wert aus tagebuch.js. Läuft nach tagebuch.js und vor app.js. */
DR.zyk={};
const ZG=[['Stimmung','--k',{ruhig:'Ruhig',froh:'Glücklich',energie:'Voller Energie',schwank:'Stimmungsschwankungen',reizbar:'Gereizt',traurig:'Traurig',aengstl:'Ängstlich',unkonz:'Unkonzentriert'}],
['Körper','--r',{gut:'Alles in Ordnung',krampf:'Krämpfe',kopf:'Kopfschmerzen',ruecken:'Rückenschmerzen',brust:'Empfindliche Brüste',bauch:'Aufgebläht',uebel:'Übelkeit',muede:'Müdigkeit',schlaf:'Schlechter Schlaf',haut:'Unreine Haut',hunger:'Heißhunger'}],
['Blutung','--f2',{leicht:'Leicht',mittel:'Mittel',stark:'Stark',schmier:'Schmierblutung'}],
['Ausfluss','--w',{keiner:'Kein Ausfluss',cremig:'Cremig',waessrig:'Wässrig',spinnbar:'Klar und dehnbar',ungew:'Ungewöhnlich'}]];
const ZN=Object.assign({},...ZG.map(g=>g[2])),ZB=Object.fromEntries(Object.entries(ZG[2][2]).map(([k,v])=>[k,k==='schmier'?v:v+'e Blutung']));
const zw=d=>wert('zyk',d),zs1=d=>{const s=zw(d).s;return Array.isArray(s)?s.filter(k=>ZN[k]):[]},ztage=()=>[...new Set([...Object.keys(S.zyk),...Object.keys(DR.zyk)])].filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)).sort();
let zm='',zkey='',zturn=0,zd='';
const zjetzt=()=>today().slice(0,7),zmax=()=>madd(zjetzt(),12),zmin=()=>{const a=madd(zjetzt(),-24),f=ztage()[0]?.slice(0,7);return f&&f<a?f:a};
/* Eine neue Periode beginnt, wenn an den drei Tagen davor nichts eingetragen ist */
const zstand=()=>{const T=today(),p=new Set(ztage().filter(d=>d<=T&&zw(d).p));if(!p.size)return'Tippe auf einen Tag, um deine Periode einzutragen.';let s=[...p].at(-1);for(let i=1;i<=3;i++)if(p.has(add(s,-i))){s=add(s,-i);i=0}const n=Math.round((D(T)-D(s))/864e5)+1;return p.has(T)?`Periode: Tag ${n}`:n<=60?`Zyklustag ${n}, letzte Periode ab ${dm(s)}`:`Letzte Periode ab ${tag(s)}`};
const zseite=m=>{const T=today(),ok=bereit('zyk'),n=mlen(m),off=(D(m+'-01').getDay()+6)%7,W=weit(),links=!W||m===zm,rechts=!W||m!==zm,sy=[];
let c='<span></span>'.repeat(off);for(let i=1;i<=n;i++){const d=m+'-'+String(i).padStart(2,'0'),v=zw(d),s=zs1(d),fu=d>T;if(s.length||v.n)sy.push([d,s,v.n]);c+=`<button class="zt ${v.p?'an':''} ${d===T?'heu':''}" data-a="zper" data-d="${d}" ${ok?'':'disabled'} aria-pressed="${!!v.p}" ${fu?'aria-disabled="true"':''} aria-label="${esc(fmt(d,{day:'numeric',month:'long'}))}, Periode${s.length||v.n?', Symptome eingetragen':''}"><b>${i}</b><i></i>${s.length||v.n?'<u></u>':''}</button>`}
if(off+n<=35)c+='<span class="zt" aria-hidden="true"></span>';
return`<div class="pgp zy"><header><b>${esc(mname(m,0))}</b><p>${m.slice(0,4)}</p></header><div class="zwd" aria-hidden="true">${WD.map(w=>`<span>${w.slice(0,2)}</span>`).join('')}</div><div class="zg">${c}</div>
${m===zjetzt()?`<p class="zst">${esc(zstand())}</p>`:''}${m<=zjetzt()?`<button class="zplus" data-a="zsym" data-m="${m}" ${ok?'':'disabled'}><i aria-hidden="true"></i>Symptome</button>`:''}
${sy.length?`<div class="zli">${sy.reverse().map(([d,s,t])=>`<button data-a="zsym" data-d="${d}"><b>${esc(dm(d))}</b><span>${esc([...s.map(k=>ZB[k]||ZN[k]),...(t?[String(t)]:[])].join(', '))}</span></button>`).join('')}</div>`:''}
<footer>${links?`<button data-a="zbl" data-n="-1" ${zm<=zmin()?'disabled':''}>‹ Zurück</button>`:LO}<span>MARY'S MIND & MOTION</span>${rechts?`<button data-a="zbl" data-n="1" ${m>=zmax()?'disabled':''}>Weiter ›</button>`:LO}</footer></div>`};
const zbild=()=>weit()?{L:zseite(zm),R:zseite(madd(zm,1))}:{L:'',R:zseite(zm)};
const zlege=(v,x='')=>{const b=$('zbook');b.classList.toggle('w',weit());b.innerHTML=(weit()?`<div class="L">${v.L}</div>`:'')+`<div class="R">${v.R}</div>`+x};
const zort=()=>{let o='';for(let m=zmax();m>=zmin();m=madd(m,-1))o+=`<option value="${m}" ${m===zm?'selected':''}>${esc(mname(m))}</option>`;$('zwahl').innerHTML=o;$('zz').disabled=zm<=zmin();$('zv').disabled=(weit()?madd(zm,1):zm)>=zmax()};
R.zyklus=()=>{zm||=zjetzt();if(zturn)return;const k=JSON.stringify([zm,weit(),today(),bereit('zyk'),ztage().map(d=>[d,zw(d)])]);if(k===zkey)return;zkey=k;zort();const f=$('zbook').contains(document.activeElement)?document.activeElement.dataset:null;zlege(zbild());if(f?.d)$('zbook').querySelector(`[data-a="${f.a}"][data-d="${f.d}"]`)?.focus({preventScroll:true})};
const zumbl=m=>{if(zturn||m===zm)return;const n=m>zm?1:-1,alt=zbild();zm=m;zkey='';zort();const neu=zbild(),fertig=()=>{clearTimeout(zturn);zturn=0;zkey='';if(view==='zyklus')draw()};
const y=$('zbook').getBoundingClientRect().top;if(y<0)scrollTo({top:scrollY+y-90,behavior:'smooth'});if(matchMedia('(prefers-reduced-motion:reduce)').matches)return fertig();
const[v,h,b]=n>0?[{L:alt.L,R:neu.R},alt.R,neu.L]:[{L:neu.L,R:alt.R},neu.R,alt.L];zlege(v,`<div class="leaf ${n>0?'':'z'}" inert><div>${h}</div><div class="bk">${b||LEER}</div></div>`);$('zbook').querySelector('.leaf').onanimationend=e=>e.animationName==='turn'&&fertig();zturn=setTimeout(fertig,1300)};
const zblatt=n=>{const s=weit()?2:1;let m=madd(zm,n*s);const hi=weit()?madd(zmax(),-1):zmax();if(m>hi)m=hi;if(m<zmin())m=zmin();zumbl(m)};
$('zwahl').onchange=e=>{if(zturn)return zort();zumbl(e.target.value)};
{let p=null;$('zbook').addEventListener('touchstart',e=>{p=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY,Date.now()]:null},{passive:true});$('zbook').addEventListener('touchend',e=>{if(!p)return;const t=e.changedTouches[0],x=t.clientX-p[0],y=t.clientY-p[1],d=Date.now()-p[2];p=null;if(Math.abs(x)>55&&Math.abs(x)>2*Math.abs(y)&&d<700)zblatt(x<0?1:-1)},{passive:true})}
addEventListener('keydown',e=>{if(view!=='zyklus'||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||document.querySelector('dialog[open]'))return;if(e.key==='ArrowRight')zblatt(1);if(e.key==='ArrowLeft')zblatt(-1)});
addEventListener('resize',()=>view==='zyklus'&&draw());
/* Auswahl der Symptome für einen Tag, jedes Antippen wird gespeichert */
const zdlg=d=>{const oben=$('d2').open&&$('zsd')?$('d2').scrollTop:0;zd=d;const T=today(),s=zs1(d);d2(`<div id="zsd"><h3>Symptome</h3><div class="bnav ztn"><button type="button" class="b" data-a="ztag" data-n="-1" aria-label="Tag zurück">‹</button><b>${d===T?'Heute, ':''}${esc(fmt(d,{weekday:d===T?undefined:'short',day:'numeric',month:'long'}))}</b><button type="button" class="b" data-a="ztag" data-n="1" aria-label="Tag vor" ${d>=T?'disabled':''}>›</button></div>
${ZG.map(([t,f,o])=>`<h4>${t}</h4><div class="zch" style="--zc:var(${f})">${Object.entries(o).map(([k,l])=>`<button type="button" data-a="zwl" data-k="${k}" aria-pressed="${s.includes(k)}">${l}</button>`).join('')}</div>`).join('')}
<label class="zno">Notiz<textarea id="znt" maxlength="1000" placeholder="Was möchtest du dir merken?">${'\n'+esc(zw(d).n)}</textarea></label><div class="foot"><button type="button" class="b go" data-a="close">Fertig</button></div></div>`);$('d2').scrollTop=oben;$('znt').oninput=e=>{notiz('zyk',zd,'n',e.target.value);draw()}};
$('d2').addEventListener('close',()=>{if(zd){sichern('zyk',zd);zd='';draw()}});
Object.assign(A,{zbl(b){zblatt(+b.dataset.n)},zper(b){const d=b.dataset.d;if(zturn)return;if(d>today())return toast('Dieser Tag liegt noch in der Zukunft.');notiz('zyk',d,'p',!zw(d).p);draw()},
zsym(b){const m=b.dataset.m;zdlg(b.dataset.d||(m===zjetzt()?today():m+'-'+mlen(m)))},ztag(b){const d=add(zd,+b.dataset.n);if(d>today())return;sichern('zyk',zd);zdlg(d);$('d2').querySelector(`[data-a=ztag][data-n="${b.dataset.n}"]:not(:disabled)`)?.focus()},
zwl(b){const k=b.dataset.k,s=zs1(zd),an=!s.includes(k);let n=an?[...s,k]:s.filter(x=>x!==k);if(an&&k==='gut')n=n.filter(x=>x==='gut'||!ZG[1][2][x]);else if(an&&ZG[1][2][k])n=n.filter(x=>x!=='gut');if(an&&['leicht','mittel','stark'].includes(k))n=n.filter(x=>x===k||!['leicht','mittel','stark'].includes(x));notiz('zyk',zd,'s',n);document.querySelectorAll('#zsd [data-k]').forEach(x=>x.setAttribute('aria-pressed',n.includes(x.dataset.k)));draw()}});
