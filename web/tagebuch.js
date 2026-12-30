/* Tagebuch: Routinen & Wochenziele (Liste rout) und Achtsamkeit als Buch (Liste acht). Je Woche ein Dokument, Id = Montag. Läuft vor app.js. */
const DR={rout:{},acht:{}},DT={};
const bereit=n=>!!me&&!wait.has(n),wert=(n,m)=>({...S[n][m],...DR[n][m]});
const sichern=async(n,m)=>{const k=n+m;clearTimeout(DT[k]);delete DT[k];const d=DR[n][m];if(!d||!bereit(n))return;const v=wert(n,m);if(await pput(n,m,v)){S[n][m]=v;if(DR[n][m]===d)delete DR[n][m];const o=$({acht:'bst',rout:'rst',zyk:'zst2'}[n]);if(o)o.textContent='Gespeichert. Nur du kannst das lesen.'}};
const notiz=(n,m,f,v)=>{DR[n][m]={...DR[n][m],[f]:v};const k=n+m;clearTimeout(DT[k]);DT[k]=setTimeout(()=>sichern(n,m),800)};
const alles=()=>{for(const n in DR)for(const m in DR[n])sichern(n,m)};
document.addEventListener('visibilitychange',()=>document.hidden&&alles());addEventListener('pagehide',alles);

R.reflexion=R.tagebuch=()=>{};
/* Routinen & Wochenziele: eine Seite je Woche nach PDF-Vorlage, ohne Animation */
const RT=[['g','Gym / Krafttraining','3×'],['s','Solarium','2×'],['y','Yoga','1×'],['b','Sachbuch lesen (15 Min.)','2×'],['m','Meditation','regelmäßig'],['e','YAZIO / Ernährung tracken','täglich']],ST=['sehr gut','gut','ausgeglichen','wechselhaft','schwierig'],EN=['sehr viel','ausreichend','mittel','wenig','erschöpft'];
let rm2=null,rkey2='';
const rseite=m=>{const v=wert('rout',m),ok=bereit('rout'),ro=ok?'':'readonly',T=(f,l)=>`<textarea data-f="${f}" maxlength="5000" aria-label="${l}" ${ro}>${'\n'+esc(v[f])}</textarea>`,G=(k,a)=>`<div class="gfs">${a.map(g=>`<label><input type="checkbox" data-g="${k}" value="${g}" ${v[k]?.includes?.(g)?'checked':''} ${ok?'':'disabled'}>${g}</label>`).join('')}</div>`,B=(t,q,h)=>`<div class="fbx"><b>${t}</b><small>${q}</small>${h}</div>`;
return`<div class="pgp"><header><p>MARY'S</p><b>Mind & Motion</b><p>Struktur im Alltag. Stärke im Körper. Ruhe im Geist.</p></header>${ZW}<p class="vb">Woche vom<span>${tag(m)}</span>bis<span>${tag(add(m,6))}</span></p>
<div class="paar">${B('STIMMUNG DER WOCHE','Wie habe ich mich überwiegend gefühlt?',G('st',ST)+'<small class="eig">Meine Stimmung in eigenen Worten:</small>'+T('stx','Meine Stimmung in eigenen Worten'))}${B('ENERGIE & WOHLBEFINDEN','Wie viel Energie hatte ich?',G('en',EN)+'<small class="eig">Was hat mir gutgetan / Energie genommen?</small>'+T('enx','Was hat mir gutgetan oder Energie genommen?'))}</div>
<div class="paar">${B('DAS WAR SCHÖN','Meine schönsten Momente oder Erfolge:',T('schoen','Das war schön'))}${B('DAS WAR HERAUSFORDERND','Was war schwierig? Was hat mich beschäftigt?',T('heraus','Das war herausfordernd'))}</div>
<div><p class="rtk"><b>MEINE ROUTINEN & WOCHENZIELE</b><small>Was habe ich geschafft? Was hat gut in meinen Schichtalltag gepasst?</small></p><div class="rtb"><div class="rz kpf"><b>Routine</b><b>Ziel</b><b>Erreicht</b><b class="nt">Notiz</b></div>${RT.map(([k,n,z])=>`<div class="rz"><span>${n}</span><span>${z}</span><label><input type="checkbox" data-ok="ok_${k}" ${v['ok_'+k]?'checked':''} ${ok?'':'disabled'} aria-label="${n} erreicht"></label><input class="nt" data-f="n_${k}" maxlength="300" autocomplete="off" placeholder="Notiz" aria-label="Notiz zu ${n}" value="${esc(v['n_'+k])}" ${ro}></div>`).join('')}</div></div>
<div class="paar">${B('DAS NEHME ICH MIT','Was habe ich diese Woche über mich gelernt?',T('mit','Das nehme ich mit'))}${B('MEIN FOKUS FÜR NÄCHSTE WOCHE','Was möchte ich beibehalten, verändern oder ausprobieren?',T('fokus','Mein Fokus für nächste Woche'))}</div>
<div class="fbx dnk"><b>DREI DINGE, FÜR DIE ICH DANKBAR BIN</b><div>${[1,2,3].map(i=>`<label class="dk3">${i}.<input data-f="d${i}" maxlength="500" autocomplete="off" aria-label="Dankbar für, ${i}" value="${esc(v['d'+i])}" ${ro}></label>`).join('')}</div></div>
<p class="zit">Ich muss nicht jede Woche perfekt sein. Ich darf bewusst wachsen – in meinem Tempo.</p>
<footer><button data-a="rwo" data-n="-1">‹ Zurück</button><span>MARY'S MIND & MOTION</span><button data-a="rwo" data-n="1" ${m>=jetzt()?'disabled':''}>Weiter ›</button></footer></div>`};
R.routinen=()=>{rm2??=jetzt();const J=jetzt(),ws=new Set([J,rm2,...Object.keys(S.rout)]);$('rw').innerHTML=[...ws].sort().reverse().map(m=>`<option value="${esc(m)}" ${m===rm2?'selected':''}>${m===J?'Diese Woche':'KW '+kw(m)+', '+tag(m)}</option>`).join('');$('rv').disabled=rm2>=J;
const k=JSON.stringify([rm2,bereit('rout'),wert('rout',rm2)]);if(k===rkey2)return;const a=document.activeElement;if(rkey2&&$('rbook').contains(a)&&a.matches('textarea,input'))return;rkey2=k;$('rbook').innerHTML=rseite(rm2)};
const rwo=m=>{if(m>jetzt())return;alles();document.activeElement?.blur?.();rm2=m;rkey2='';$('rst').textContent='';draw();const y=$('rbook').getBoundingClientRect().top;if(y<0)scrollTo(0,scrollY+y-90)};
$('rw').onchange=e=>rwo(e.target.value);
$('rbook').addEventListener('input',e=>{const t=e.target,m=rm2;if(t.dataset.f)notiz('rout',m,t.dataset.f,t.value);else if(t.dataset.ok)notiz('rout',m,t.dataset.ok,t.checked);else if(t.dataset.g)notiz('rout',m,t.dataset.g,[...$('rbook').querySelectorAll(`[data-g=${t.dataset.g}]:checked`)].map(x=>x.value));$('rst').textContent=''});

/* Achtsamkeit: Aufbau der Seiten nach PDF-Vorlage */
const GF=['ruhig','glücklich','ausgeglichen','gestresst','nachdenklich','erschöpft'];
const ZW='<svg class="zw" viewBox="0 0 66 60" aria-hidden="true"><path d="M1 59 60 3"/><ellipse cx="18" cy="42" rx="13" ry="6" transform="rotate(-38 18 42)"/><ellipse cx="36" cy="28" rx="13" ry="6" transform="rotate(35 36 28)"/><ellipse cx="53" cy="10" rx="13" ry="6" transform="rotate(-38 53 10)"/></svg>',LO='<svg viewBox="0 0 88 50" aria-hidden="true"><path d="M0 49h88M44 49V10M4 36C6 6 82 6 84 36M22 27C24-8 64-8 66 27"/></svg>';
let bk={m:monday(today()),s:1,o:false},turn=0,bkey='',bt=0;const weit=()=>innerWidth>=900,jetzt=()=>monday(today());
const tag=d=>fmt(d,{day:'numeric',month:'numeric',year:'numeric'});
const seite=(m,s)=>{const v=wert('acht',m),ro=bereit('acht')?'':'readonly',T=(f,l,p='')=>`<textarea data-f="${f}" maxlength="5000" aria-label="${l}" placeholder="${p}" ${ro}>${'\n'+esc(v[f])}</textarea>`,B=(n,t,q,h)=>`<div class="fbx"><b>${n} · ${t}</b><small>${q}</small>${h}</div>`,W=weit(),end=m>=jetzt()&&(W||s===2);
const kopf=`<header><p>MARY'S</p><b>Mind & Motion</b><p>${s===1?'Struktur im Alltag. Stärke im Körper. Ruhe im Geist.':'DEIN WOCHENRÜCKBLICK · TEIL 2'}</p></header>${ZW}`;
const fuss=`<footer>${!W||s===1?'<button data-a="blatt" data-n="-1">‹ Zurück</button>':LO}<span>MARY'S MIND & MOTION · ${s}</span>${!W||s===2?`<button data-a="blatt" data-n="1" ${end?'disabled':''}>Weiter ›</button>`:LO}</footer>`;
return`<div class="pgp">${kopf}${s===1?`<p class="vb">Woche vom<span>${tag(m)}</span>bis<span>${tag(add(m,6))}</span></p><p class="mm"><b>MINDFUL MOMENTS</b><br><span class="sub">Ein Moment, um innezuhalten.</span></p>`
+B('01','MEIN GEFÜHL DER WOCHE','Wie habe ich mich überwiegend gefühlt? Was hat mich bewegt?',`<div class="gfs">${GF.map(g=>`<label><input type="checkbox" data-g="${g}" ${v.g?.includes?.(g)?'checked':''} ${ro&&'disabled'}>${g}</label>`).join('')}</div>${T('g1','Meine Stimmung in eigenen Worten','Meine Stimmung in eigenen Worten')}`)
+B('02','KLEINE DINGE, GROSSES GLÜCK','Drei Dinge, für die ich diese Woche dankbar bin:',[1,2,3].map(i=>`<div class="dk3">${i}<input data-f="d${i}" maxlength="500" autocomplete="off" aria-label="Dankbar für, ${i}" value="${esc(v['d'+i])}" ${ro}></div>`).join(''))
+B('03','DAS HAT MIR GUTGETAN','Welche Momente haben mir Ruhe, Freude oder neue Kraft geschenkt?',T('gut','Das hat mir gutgetan'))
+B('04','DARAUF BIN ICH STOLZ','Was habe ich für mich erreicht – auch wenn es noch so klein war?',T('stolz','Darauf bin ich stolz'))
:B('05','DAS MÖCHTE ICH LOSLASSEN','Welche Gedanken, Sorgen oder Gewohnheiten dürfen leichter werden oder gehen?',T('los','Das möchte ich loslassen'))
+B('06','MEINE INTENTION FÜR DIE NEUE WOCHE','Was möchte ich bewusster machen? Was möchte ich mir selbst schenken?',T('int','Meine Intention für die neue Woche'))
+B('07','EIN GEDANKE FÜR DIE WOCHE','Ein Satz, der mich begleiten und an das erinnern darf, was mir wichtig ist.',T('ged','Ein Gedanke für die Woche'))
+'<div class="trio"><p><b>PAUSE</b>Ich darf innehalten.</p><p><b>VERTRAUEN</b>Kleine Schritte zählen.</p><p><b>WACHSTUM</b>Ich wachse in meinem Tempo.</p></div><p class="zit">„Ich darf wachsen, ohne mich unter Druck zu setzen.“</p>'}${fuss}</div>`};
const DECK='<button class="cov" data-a="auf"><i></i><b>Achtsamkeit</b><span>Mein Tagebuch</span></button>',LEER='<div class="pgp"></div>';
const bild=b=>!b.o?{L:'',R:DECK}:weit()?{L:seite(b.m,1),R:seite(b.m,2)}:{L:'',R:seite(b.m,b.s)};
const lege=(v,x='')=>{const b=$('book');b.classList.toggle('w',weit());b.innerHTML=(weit()?`<div class="L">${v.L}</div>`:'')+`<div class="R">${v.R}</div>`+x};
const ort=()=>{const J=jetzt(),ws=new Set([J,bk.m,...Object.keys(S.acht)]);$('bw').innerHTML=[...ws].sort().reverse().map(m=>`<option value="${esc(m)}" ${m===bk.m?'selected':''}>${m===J?'Diese Woche':'KW '+kw(m)+', '+tag(m)}</option>`).join('');$('bv').disabled=bk.o&&bk.m>=J&&(weit()||bk.s===2);$('bz').disabled=!bk.o};
R.achtsamkeit=()=>{ort();if(turn)return;const k=JSON.stringify([bk,weit(),bereit('acht'),bk.o?wert('acht',bk.m):0]);if(k===bkey)return;const a=document.activeElement;if(bkey&&$('book').contains(a)&&a.matches('textarea,input'))return;bkey=k;lege(bild(bk));if(!bk.o){clearTimeout(bt);bt=setTimeout(()=>view==='achtsamkeit'&&!bk.o&&!turn&&umbl({...bk,o:true},1),1600)}};
const umbl=(z,n)=>{if(turn)return;alles();document.activeElement?.blur?.();const alt=bild(bk),neu=bild(z);bk=z;bkey='';ort();const fertig=()=>{clearTimeout(turn);turn=0;if(view==='achtsamkeit')draw()};
const y=$('book').getBoundingClientRect().top;if(y<0)scrollTo({top:scrollY+y-90,behavior:'smooth'});if(matchMedia('(prefers-reduced-motion:reduce)').matches)return fertig();
const[v,h,b]=n>0?[{L:alt.L,R:neu.R},alt.R,neu.L]:[{L:neu.L,R:alt.R},neu.R,alt.L];lege(v,`<div class="leaf ${n>0?'':'z'}" inert><div>${h}</div><div class="bk">${b||LEER}</div></div>`);$('book').querySelector('.leaf').onanimationend=e=>e.animationName==='turn'&&fertig();turn=setTimeout(fertig,1300)};
const blatt=n=>{if(turn)return;if(!bk.o)return n>0&&umbl({...bk,o:true},1);const z={...bk};if(weit())z.m=add(z.m,7*n);else if(n>0){if(z.s===1)z.s=2;else{z.s=1;z.m=add(z.m,7)}}else if(z.s===2)z.s=1;else{z.s=2;z.m=add(z.m,-7)}if(z.m>jetzt())return toast('Das ist die aktuelle Seite. Nächste Woche geht es hier weiter.');umbl(z,n)};
$('bw').onchange=e=>{const m=e.target.value;if(turn||m===bk.m)return ort();umbl({m,s:1,o:true},m>bk.m?1:-1)};
$('book').addEventListener('input',e=>{const t=e.target,m=bk.m;if(turn)return;if(t.dataset.f)notiz('acht',m,t.dataset.f,t.value);else if(t.dataset.g){const g=[...$('book').querySelectorAll('[data-g]:checked')].map(x=>x.dataset.g);notiz('acht',m,'g',g)}$('bst').textContent=''});
{let p=null;$('book').addEventListener('touchstart',e=>{p=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY,Date.now()]:null},{passive:true});$('book').addEventListener('touchend',e=>{if(!p)return;const t=e.changedTouches[0],x=t.clientX-p[0],y=t.clientY-p[1],d=Date.now()-p[2];p=null;if(Math.abs(x)>55&&Math.abs(x)>2*Math.abs(y)&&d<700)blatt(x<0?1:-1)},{passive:true})}
addEventListener('keydown',e=>{if(view!=='achtsamkeit'||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||document.querySelector('dialog[open]'))return;if(e.key==='ArrowRight')blatt(1);if(e.key==='ArrowLeft')blatt(-1)});
addEventListener('resize',()=>view==='achtsamkeit'&&draw());
const leave=()=>{alles();if(view==='routinen'){rm2=null;rkey2='';$('rst').textContent=''}if(view==='zyklus'){zm='';zkey='';$('zst2').textContent=''}if(view==='achtsamkeit'){clearTimeout(bt);bk={m:jetzt(),s:1,o:false};bkey='';$('bst').textContent=''}};
const drafts=()=>({d:DR,bk,rm2}),restore=x=>{if(!x)return;for(const n in DR)Object.assign(DR[n],x.d?.[n]);if(x.bk)bk=x.bk;rm2=x.rm2||null;setTimeout(alles,4000)};
Object.assign(A,{rwo(b){rwo(add(rm2,7*b.dataset.n))},blatt(b){blatt(+b.dataset.n)},auf(){clearTimeout(bt);blatt(1)}});
