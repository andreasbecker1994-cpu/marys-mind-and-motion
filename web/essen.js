/* Ernährungstracker: freie Beschreibung je Mahlzeit und Tag. Liste essn, Id = Datum-Mahlzeit, {date, meal, x: Text, ids: daraus eingetragene Lebensmittel}.
   Am Handy gibt es keine KI: dort zerlegt ezer() den Text und schlägt Treffer aus foods.csv vor, übernommen wird erst nach dem Antippen. Läuft nach mehr.js, vor app.js. */
const essn=(d,m)=>S.essn[d+'-'+m]||null;
const esave=async(d,m,x,ids)=>{const id=d+'-'+m,a=S.essn[id];x=x.trim().slice(0,1500);if(!x&&!ids?.length)return a?prm('essn',id):true;const n={date:d,meal:m,x,ids:ids||a?.ids||[],at:Date.now()},ok=await pput('essn',id,n);if(ok)S.essn[id]=n;return ok};
/* Wörter | Name in der Liste | übliche Portion in g | Gewicht einer Scheibe */
const EW=`brot,mischbrot,graubrot,bauernbrot,scheibe brot|Weizenmischbrot|50|50
vollkornbrot,schwarzbrot,korner brot|Vollkornbrot|50|50
roggenbrot,roggenmischbrot|Roggenmischbrot|50|50
eiweissbrot|Eiweißbrot/Proteinbrot|50|50
weissbrot,baguette|Weizenbrot/Weißbrot|40|30
toast,toastbrot|Weizentoastbrot/Buttertoastbrot|25|25
knackebrot|Roggenvollkornknäckebrot|12|12
brotchen,semmel,schrippe,weckle|Weizenbrötchen|50
vollkornbrotchen,kornerbrotchen|Vollkornbrötchen|60
croissant|Croissant (Hefeblätterteig/Plunderteig)|60
brezel,laugenbrezel,laugenstange|Laugengebäck (Hagelsalz entfernt)|85
butter|Butter mild gesäuert|10
margarine|Margarine|10
kase,scheibe kase,gouda|Gouda 48 % Fett i. Tr.|30|30
emmentaler|Emmentaler mind. 45 % Fett i. Tr.|30|30
mozzarella|Mozzarella mind. 45 % Fett i. Tr.|60|20
feta,schafskase,hirtenkase|Feta mind. 45 % Fett i. Tr.|50
camembert|Camembert mind. 45 % Fett i. Tr.|40
parmesan|Parmesan mind. 30 % Fett i. Tr.|10
frischkase|Frischkäsezubereitung Natur, mind. 60 % Fett i. Tr.|20
hüttenkase,korniger frischkase|Körniger Frischkäse mind. 20 % Fett i. Tr.|100
quark,magerquark|Speisequark Magerstufe, Magerquark < 10 % Fett i. Tr.|150
skyr|Skyr, Frischkäse < 10 % Fett i. Tr.|150
joghurt,naturjoghurt|Joghurt mild, mind. 3,5 % Fett|150
milch,vollmilch|Vollmilch frisch, 3,5 % Fett, pasteurisiert|200
hafermilch,haferdrink|Haferdrink ungesüßt|200
mandelmilch,mandeldrink|Mandeldrink ungesüßt|200
sojamilch,sojadrink|Sojadrink ungesüßt|200
ei,eier,gekochtes ei,gekochte eier,fruhstucksei|Hühnerei gekocht|55
ruhrei,ruhreier|Rührei gebraten|120
spiegelei,spiegeleier|Spiegelei gebraten|55
omelett|Omelett gebraten|120
pfannkuchen,eierkuchen|Pfannkuchen/Eierkuchen, ungesüßt, mit Milch 3,5 % Fett, gebraten|80
marmelade,konfiture|Konfitüre extra|20
honig|Honig|20
nutella,nussnougatcreme,schokocreme|Nuss-Nougat-Creme|20
erdnussbutter,erdnussmus|Erdnussbutter/Erdnusscreme|20
haferflocken|Haferflocken|50
porridge,haferbrei|Porridge ungesüßt, mit Milch 3,5 % Fett|250
musli|Müslimischung Bircher Art (mit Trockenfrüchten und Nüssen) ungesüßt|50
cornflakes|Cornflakes gesüßt|40
salami|Salami|20|7
schinken,kochschinken|Schwein Kochschinken, Kochpökelware|30|25
putenbrust,pute,putenaufschnitt|Putenbrust, Kochpökelware, geräuchert|30|15
leberwurst|Leberwurst einfach|20
hahnchen,huhnchen,hahnchenbrust,hahnchenbrustfilet,hahnchenfilet,huhn|Hähnchenbrustfilet gebraten|150
putenschnitzel|Putenschnitzel natur, gebraten|150
schnitzel|Schweineschnitzel paniert, gebraten|170
wiener schnitzel|Wiener Schnitzel gebraten|170
steak,rindersteak|Rindersteak gegrillt|180
hackfleisch,hack|Schwein/Rind, Hackfleisch gemischt, gegrillt|125
frikadelle,bulette,fleischpflanzerl|Frikadellen gebraten|100
bratwurst|Bratwurst gebraten|120
currywurst|Currywurst mit Curryketchup|200
gulasch|Rindergulasch ungarisch|300
chili con carne,chili|Chili con carne (mit Rinderhackfleisch)|350
nudeln,pasta,spaghetti,penne,spirelli|Teigwaren eifrei, gekocht|200
bolognese,bolognesesosse,hackfleischsosse|Bologneser Sauce mit Rinderhackfleisch|150
spaghetti bolognese,nudeln bolognese|Eierteigwaren mit Bologneser Sauce|400
tomatensosse,tomatensauce|Tomaten passiert/Tomatenpüree|125
lasagne|Lasagne al forno, Teigwaren geschichtet mit Bechamel- und Bologneser Sauce, mit Käse überbacken|350
spatzle,kasespatzle|Eier-Frischteigwaren Spätzle mit Käse (Käsespätzle)|250
gnocchi|Gnocchi gekocht|200
reis|Reis poliert, gekocht|180
couscous|Couscous (Hartweizen) gekocht|150
quinoa|Quinoa weiß, gekocht|150
kartoffel,kartoffeln,salzkartoffeln|Kartoffel geschält, gekocht|80
susskartoffel,susskartoffeln|Batate/Süßkartoffel, gekocht|200
bratkartoffeln|Bratkartoffeln aus Pellkartoffeln, mit Zwiebeln|200
kartoffelbrei,kartoffelpuree,puree|Kartoffelpüree mit Milch 3,5 % Fett|200
kartoffelsalat|Kartoffelsalat mit Mayonnaise|200
pommes,pommes frites|Pommes frites|150
knodel,kloss|Semmelknödel|100
pizza,pizza margherita|Pizza Margherita (mit Tomatensauce, Mozzarella)|350|120
doner,doner kebab|Döner Kebab, Fladenbrot gefüllt mit Grillfleisch (Kalb/Rind), Rohkost und Sauce|350
burger,hamburger|Hamburger|120
cheeseburger|Cheeseburger|120
falafel|Falafel (Kichererbsenbällchen) frittiert|120
sushi|Sushi mit Lachs|200
lachs,lachsfilet|Lachs gegrillt|150
raucherlachs|Lachs geräuchert (Räucherlachs)|40
fischstabchen|Fischstäbchen (mit Alaska-Seelachs) gebraten|30
thunfisch,dose thunfisch|Thunfisch im eigenen Saft, Konserve, abgetropft|130
garnelen|Garnele/Granat/Krabbe, gekocht|100
tofu|Tofu|150
hummus|Hummus/Kichererbsenmus|40
salat,gemischter salat,beilagensalat|Gemischter Salat ohne Salatmarinade|150
gurke,salatgurke|Gurke roh|100|8
tomate,tomaten|Tomate roh|80|10
paprika|Gemüsepaprika rot, roh|150
karotte,karotten,mohre,mohren|Karotte/Möhre, roh|80
brokkoli,broccoli|Broccoli gekocht|150
blumenkohl|Blumenkohl gekocht|150
spinat|Spinat gedünstet|150
champignons,pilze|Champignon gedünstet|100
zucchini|Zucchini gedünstet|150
mais|Zuckermais gekocht|80
gemusesuppe,suppe|Gemüsesuppe|300
tomatensuppe|Tomatensuppe gebunden|300
linsensuppe|Linsensuppe mit Gemüse|350
avocado|Avocado roh|120
apfel|Apfel roh|150
banane,bananen|Banane roh|120
birne,birnen|Birne roh|150
orange,orangen|Orange roh|150
mandarine,mandarinen|Mandarine roh|60
kiwi,kiwis|Kiwi roh|70
trauben,weintrauben|Weintraube roh|125
erdbeeren,erdbeere|Erdbeere roh|150
heidelbeeren,blaubeeren|Heidelbeere roh|100
himbeeren|Himbeere roh|100
beeren|Himbeere roh|100
ananas|Ananas roh|125
mango|Mango roh|150
pfirsich,pfirsiche,nektarine|Pfirsich roh|120
pflaume,pflaumen|Pflaume roh|35
kirschen|Süßkirsche roh|125
wassermelone,melone|Wassermelone roh|200
dattel,datteln|Dattel getrocknet|8
mandeln|Mandel süß|30
walnusse|Walnuss|30
nusse,studentenfutter|Studentenfutter|30
cashews,cashewkerne|Cashewkern geröstet ohne Fett|30
erdnusse|Erdnuss geröstet, gesalzen|30
schokolade,schoki|Schokolade|25
zartbitterschokolade,dunkle schokolade|Bitterschokolade|25
gummibarchen,haribo|Fruchtgummi (Gummibonbon)|30
chips|Kartoffelchips/Stapelchips, diverse Sorten|40
keks,kekse|Butterkekse/Butterplätzchen (Mürbeteig)|12
reiswaffel,reiswaffeln|Reiswaffeln|8
kuchen,marmorkuchen|Marmorkuchen (Rührmasse)|80|80
apfelkuchen|Apfelkuchen (Rührmasse)|120|120
pudding|Schokoladenflammeri/Schokoladenpudding|150
eis,kugel eis|Vanilleeis|60
kaffee,espresso|Kaffee (Getränk)|150
cappuccino|Cappuccino (Getränk) mit Milch 3,5 % Fett|180
latte macchiato,milchkaffee,latte|Latte macchiato (Getränk) mit Milch 3,5 % Fett|250
tee|Pfefferminztee (Getränk)|200
wasser,mineralwasser,sprudel|Trinkwasser|200
orangensaft,osaft|Mehrfruchtsaft|200
apfelsaft|Apfelsaft|200
apfelschorle,saftschorle|Fruchtsaftschorle Apfel|200
cola|Colagetränk koffeinhaltig|200
bier|Lagerbier hell|500
rotwein,wein|Rotwein lieblich|150
weisswein|Weißwein lieblich|150
zucker|Puderzucker|5
ol,olivenol|Olivenöl|10
ketchup|Tomatenketchup|15
mayo,mayonnaise|Mayonnaise (Fertigprodukt)|15
senf|Senf mittelscharf|10
pesto|Pesto verde|30
sahne|Schlagsahne mind. 30 % Fett|30
proteinpulver,eiweisspulver,whey|Proteinpulver|30`.split('\n').map(l=>{const[w,n,p,s]=l.split('|');return{w:w.split(',').map(x=>x.replace(/ü/g,'u')),n,p:+p,s:+s||0}});
const EZW={ein:1,eine:1,einen:1,einem:1,einer:1,zwei:2,drei:3,vier:4,funf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,halb:.5,halbe:.5,halber:.5,halben:.5,halbes:.5,'½':.5,paar:3,anderthalb:1.5},EG={glas:200,glaser:200,tasse:150,tassen:150,becher:150,schussel:250,schale:200,teller:300,el:12,essloffel:12,tl:5,teeloffel:5,handvoll:30,dose:330,flasche:500,riegel:45,kugel:60,kugeln:60,prise:1,schuss:20,tafel:100};
const EF=new Set('etwas wenig viel frisch frischer frische frisches frischen gross grosse grosser grosses grossen klein kleine kleiner kleines kleinen der die das den dem ca circa etwa dazu dabei noch auch und mit zum am im morgens mittags abends danach spater selbstgemacht selbstgemachte selbstgemachter warm warme warmer kalt kalte kalter heisser heisse portion portionen stuck stucke packung gramm'.split(' '));
/* Text in einzelne Lebensmittel zerlegen: [{roh, g, op: Treffer}] */
const ezer=t=>{const teile=[];for(const z of t.split(/\n|;|,(?!\d)|\s\+\s|\.(?=\s|$)|\s(?:und|sowie|dazu|plus)\s/i)){z.split(/\s(?:mit|auf|in)\s/i).forEach((x,i)=>x.trim()&&teile.push([x.trim(),i]))}
let vor='';return teile.slice(0,20).map(([roh,i])=>{let g=0,n=1,je=0,hatZ=false,f=1,w=nrm(roh).replace(/(\d)([a-z½])/g,'$1 $2').replace(/[()"„“!?:]/g,' ').split(/\s+/).filter(Boolean);const r=[];for(let k=0;k<w.length;k++){const x=w[k];if(/^\d+([.,]\d+)?(x)?$/.test(x)){n=flt(x);hatZ=true;const u=w[k+1];if(/^(g|gr|gramm|ml)$/.test(u)){g=n;k++}else if(/^(kg|l|liter)$/.test(u)){g=n*1000;k++}else if(u==='x')k++;continue}if(EZW[x]&&!r.length){n=hatZ?n*EZW[x]:EZW[x];hatZ=true;continue}if(/^scheiben?$/.test(x)){je=-1;continue}if(EG[x]&&!r.length){je=EG[x];continue}if(/^gross/.test(x))f=1.3;if(/^klein/.test(x))f=.7;if(EF.has(x))continue;r.push(x)}
if(!r.length)return null;const q=r.join(' '),davor=vor,heiss=/kaffee|tee\b|espresso/.test(vor);vor=q;let a=null,l=0;for(const e of EW)for(const k of e.w){const gut=q===k||r.slice(-k.split(' ').length).join(' ')===k||r.includes(k)||(k.length>3&&r.some(x=>x.endsWith(k)));const v=k.length+(q===k?50:/^(pizza|burger|salat|suppe)$/.test(k)?20:0);if(gut&&v>l){a=e;l=v}}
const op=[],rein=x=>x&&!op.includes(x)&&op.push(x),fa=a&&(foods.find(x=>!x.b&&x.n===a.n)||foods.find(x=>x.n===a.n));const exakt=a&&l>50;if(exakt)rein(fa);const s=find(q);if(!exakt)s.filter(x=>!fa||x.own||!x.b&&x.q.startsWith(q)).slice(0,2).forEach(rein);rein(fa);s.slice(0,4).forEach(rein);if(!op.length&&r.length>1)for(const x of r.slice().reverse())if(x.length>3){find(x).slice(0,4).forEach(rein);if(op.length)break}
if(!g){const p=a?.p||op[0]?.g||100,st=je===-1?(a?.s||30):je===EG.tasse&&/kaffee|tee|milch|cappu/.test(q)?180:je||p;g=Math.round(n*st*(je>0?1:f))}if(i&&heiss&&/milch|drink/.test(q)&&!hatZ&&!je)g=30;if(i&&/musli|cornflakes|haferfl/.test(davor)&&/milch/.test(q)&&!hatZ)g=150;return{roh,g:Math.min(3000,g),op:op.slice(0,6)}}).filter(Boolean)};
/* Vorschlag zeigen, Menge und Treffer lassen sich ändern */
const ekal=x=>{const f=x.op[x.i];return f?f.k*x.g/100:0};
const evor=async()=>{const t=$('vt').value.trim();if(!t)return $('vt').focus();const d=vm.d,m=vm.m,b=$('vg');b.disabled=true;$('vs2').textContent='Die Lebensmittelliste wird geladen …';if(!await esave(d,m,t)){if($('vs2')){$('vs2').textContent='Das wurde nicht gespeichert. Versuche es noch einmal.';b.disabled=false}return}await loadFoods();if(!$('vt'))return;if(!foods){$('vs2').textContent='Deine Beschreibung ist gespeichert. Die Kalorien lassen sich gerade nicht berechnen.';b.disabled=false;return}
const z=ezer(t).map(x=>({...x,i:0})),ja=z.filter(x=>x.op.length),nein=z.filter(x=>!x.op.length);if(!ja.length){$('vs2').textContent='Deine Beschreibung ist gespeichert. Ein passendes Lebensmittel habe ich nicht gefunden. Mit dem Plus kannst du es selbst suchen.';b.disabled=false;return}vm.z=ja;const alt=(essn(d,m)?.ids||[]).filter(i=>S.food[i]).length;
d2(`<h3>${ML[m]}: passt das?</h3><p class="sub" style="margin-block:6px 10px">Die Beschreibung ist gespeichert. Mengen und Kalorien sind geschätzt, du kannst alles ändern.${alt?' Was du hier vorher berechnet hast, wird ersetzt.':''}</p><ul class="evs">${ja.map((x,i)=>`<li data-i="${i}"><div><b>${esc(x.roh)}</b><span class="ek"></span></div><div><select data-f="i" aria-label="Lebensmittel für ${esc(x.roh)}">${x.op.map((f,j)=>`<option value="${j}">${esc(f.n+(f.b?', '+f.b:''))}</option>`).join('')}<option value="-1">Nicht eintragen</option></select><label><input data-f="g" inputmode="decimal" autocomplete="off" value="${x.g}" aria-label="Menge in g oder ml für ${esc(x.roh)}"><span>g</span></label></div></li>`).join('')}</ul>${nein.length?`<p class="sub" style="margin-top:8px">Nicht gefunden: ${esc(nein.map(x=>x.roh).join(', '))}. Das bleibt in deiner Beschreibung stehen.</p>`:''}<div class="sum" id="evz" style="margin-top:12px"></div><div class="foot"><button class="b" data-a="tippen" data-m="${m}">Zurück</button><button class="b go" data-a="eein" id="ve">Eintragen</button></div>`);
const neu=()=>{const s={k:0,c:0,p:0,f:0};ja.forEach((x,i)=>{const f=x.op[x.i];document.querySelector(`.evs li[data-i="${i}"] .ek`).textContent=f?n0(ekal(x))+' kcal':'';if(f)for(const k in s)s[k]+=f[k]*x.g/100});$('evz').innerHTML=[['Kalorien',n0(s.k)],['Kohlenhydr.',n0(s.c)+' g'],['Eiweiß',n0(s.p)+' g'],['Fett',n0(s.f)+' g']].map(([l,v])=>`<span class="sub"><b>${v}</b>${l}</span>`).join('')};document.querySelector('.evs').oninput=e=>{const l=e.target.closest('li'),x=ja[l.dataset.i];if(e.target.dataset.f==='i')x.i=+e.target.value;else x.g=Math.min(3000,flt(e.target.value));neu()};neu();$('d2').scrollTop=0};
const ersetze=async(d,m,ids)=>{const a=(essn(d,m)?.ids||[]).filter(i=>S.food[i]),alt=a.map(i=>[i,S.food[i]]);await many(a,i=>prm('food',i));await esave(d,m,essn(d,m)?.x||'',ids);return alt};
const zurueck=async(ids,alt)=>{const n=await many(ids,i=>prm('food',i));await many(alt,([i,y])=>pput('food',i,y));return n};
Object.assign(A,{async vtext(b){const t=$('vt').value,{d,m}=vm,hat=essn(d,m);if(!t.trim()&&!hat)return $('vt').focus();b.disabled=true;const ok=await esave(d,m,t,t.trim()?undefined:[]);b.disabled=false;if(ok){$('d2').close();toast(t.trim()?'Beschreibung gespeichert':'Beschreibung gelöscht',t.trim()?undefined:()=>pput('essn',d+'-'+m,hat))}},
async eein(b){const{d,m}=vm,z=vm.z.filter(x=>x.op[x.i]&&x.g>0);if(!z.length)return $('d2').close();b.disabled=true;const at=Date.now(),it=z.map((x,i)=>{const f=x.op[x.i];return{date:d,meal:m,n:f.n,b:f.b==='Eigenes Lebensmittel'?'':f.b||'',k:f.k,c:f.c,p:f.p,f:f.f,pg:f.g||0,g:x.g,at:at+i}}),ids=it.map(nid),n=await many(it.map((x,i)=>[ids[i],x]),([i,x])=>pput('food',i,x));if(n<it.length){b.disabled=false;return toast('Nicht alles wurde gespeichert. Prüfe die Mahlzeit.')}
const x=vm.x0||{...essn(d,m),ids:[]},alt=await ersetze(d,m,ids);$('d2').close();toast(ML[m]+' eingetragen',async()=>{await many(ids,i=>prm('food',i));await many(alt,([i,y])=>pput('food',i,y));await pput('essn',d+'-'+m,x)})}});
/* Rezepte im Ernährungstracker: eigene Auswahl neben den Lebensmitteln und der Knopf im Rezept (mit Tag). */
let eR=0;
const fwz=()=>{document.querySelectorAll('#fw .b').forEach(b=>{const an=+b.dataset.r===eR;b.classList.toggle('on',an);b.setAttribute('aria-pressed',an)});$('fq').placeholder=eR?'Rezept suchen, z. B. Lachs oder schnell':'Lebensmittel, Marke oder Barcode-Nummer';$('fq').setAttribute('aria-label',eR?'Rezept suchen':'Lebensmittel suchen')};
const rpasst=(r,m)=>m==='f'?r.cat==='Frühstück':m==='s'?['Snack','Süßes'].includes(r.cat):!['Frühstück','Snack','Süßes'].includes(r.cat);
const rres=()=>{const q=$('fq').value.trim(),f0=filt;filt='Alle';let a=findRec(q);filt=f0;if(!q)a=[...a.filter(r=>rpasst(r,fd.m)),...a.filter(r=>!rpasst(r,fd.m))];$('fr').innerHTML=a.map(r=>`<button class="row" data-a="rpick" data-id="${esc(r.id)}"><span>${esc(r.title)}<small>${esc(j(r.cat,r.min?r.min+' Min.':'',r.n?'je Portion':'Nährwerte werden geschätzt'))}</small></span>${r.n?`<b>${n0(r.n.k)} kcal</b>`:''}</button>`).join('')||'<p class="blank">Dazu gibt es kein Rezept. Versuche ein anderes Schlagwort wie Fleisch, Gemüse oder Obst.</p>'};
/* Rezept als Lebensmittel. Eigene Rezepte ohne Nährwerte werden aus ihren Zutaten geschätzt, null = geht nicht */
const rfood=async r=>{let n=r.n,b='Rezept';if(!n?.w){if(!(r.ing||[]).length)return null;await loadFoods();if(!foods)return null;const z=r.ing.flatMap(l=>ezer(l).filter(x=>x.op.length)),s={k:0,c:0,p:0,f:0,w:0},t=Math.max(1,+r.portions||1);for(const x of z){const g=x.op[0],r0=/gekocht$/.test(g.n)&&foods.find(y=>!y.b&&y.n===g.n.replace(/gekocht$/,'roh'))||g;/* Zutaten stehen mit Rohgewicht im Rezept */for(const k of['k','c','p','f'])s[k]+=r0[k]*x.g/100;s.w+=x.g}if(!s.w)return null;n=Object.fromEntries(Object.entries(s).map(([k,v])=>[k,v/t]));n.w=Math.round(n.w)||1;b='Rezept, geschätzt'}const f=100/n.w,e=x=>+(x*f).toFixed(1);return{n:r.title,b,k:e(n.k),c:e(n.c),p:e(n.p),f:e(n.f),g:n.w}};
const rein=async(id,o)=>{const r=rec(id);if(!r)return;const x=o.rl&&$('det').dataset.m?S.meals[$('det').dataset.m]:null,f=await rfood(r);if(o.rl){$('det').close();nday=today();subFood()}fd={m:x&&ML[x.slot]?x.slot:r.cat==='Frühstück'?'f':['Snack','Süßes'].includes(r.cat)?'s':new Date().getHours()<15?'m':'a',tag:x?.date,...o};if(f)return qty(f,f.g);own();$('on').value=r.title;toast('Für dieses Rezept fehlen Zutaten oder Nährwerte. Trage die Nährwerte bitte einmal ein.')};
