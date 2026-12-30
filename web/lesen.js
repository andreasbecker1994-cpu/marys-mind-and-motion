/* Liest den Dienstplan-Screenshot direkt auf dem Gerät (Tesseract, ohne Internetdienst).
   Farbige Kästen geben Spalte und Zeile vor, gelesen werden nur Monatsnamen und Kastentexte. */
window.lesePlan=(()=>{
const MON=['januar','februar','maerz','april','mai','juni','juli','august','september','oktober','november','dezember'];
let wk=null;const helfer=()=>wk??=(async()=>{if(!window.Tesseract)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='lesen/tesseract.min.js';s.onload=ok;s.onerror=()=>no(new Error('Leser fehlt'));document.head.append(s)});
const u=p=>new URL('lesen/'+p,document.baseURI).href;return Tesseract.createWorker('eng',1,{workerPath:u('worker.min.js'),corePath:u('kern.wasm.js'),langPath:u('').replace(/\/$/,''),workerBlobURL:false,gzip:false})})().catch(e=>{wk=null;throw e});
const abst=(a,b)=>{const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const t=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]!==b[j-1]));p=t}}return m[b.length]};
const monat=t=>{const w=(t.toLowerCase().replace(/ä/g,'ae').match(/[a-z]+/)||[''])[0];if(w.length<3)return-1;let b=-1,q=9;MON.forEach((m,i)=>{const d=abst(w,m)+(m==='maerz'&&/^m.?.?rz$/.test(w)?-9:0);if(d<q){q=d;b=i}});return q<=(w.length>5?2:w.length>4?1:0)?b:-1};
/* Bild auf feste Breite bringen */
const laden=async f=>{const b=await createImageBitmap(f),W=1200,H=Math.round(b.height*W/b.width),c=document.createElement('canvas');if(H>9000)throw new Error('Bild zu lang');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(b,0,0,W,H);return{c,x,W,H,klein:b.width<700,d:x.getImageData(0,0,W,H).data}};
const kaesten=({W,H,d})=>{const s=3,w=Math.floor(W/s),h=Math.floor(H/s),m=new Uint8Array(w*h),o=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*s*W+x*s)*4,a=Math.max(d[i],d[i+1],d[i+2]),b=Math.min(d[i],d[i+1],d[i+2]);if(a-b>23)m[y*w+x]=1}
for(let n=0;n<m.length;n++){if(m[n]!==1)continue;const st=[n],sx=n%w*s,sy=(n-n%w)/w*s,si=((sy+(sy+s<H?s:0))*W+sx+s)*4,gl=q=>{const x=q%w,i=(((q-x)/w)*s*W+x*s)*4;return Math.abs(d[i]-d[si])+Math.abs(d[i+1]-d[si+1])+Math.abs(d[i+2]-d[si+2])<75};m[n]=2;let x0=w,x1=0,y0=h,y1=0,k=0;while(st.length){const p=st.pop(),x=p%w,y=(p-x)/w;k++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);for(const q of[x>0?p-1:-1,x<w-1?p+1:-1,p-w,p+w])if(q>=0&&q<m.length&&m[q]===1&&gl(q)){m[q]=2;st.push(q)}}
const bw=(x1-x0+1)*s,bh=(y1-y0+1)*s;if(bw>W*.095&&bw<W*.16&&bh>W*.03&&bh<W*.2&&k*s*s>bw*bh*.4)o.push({x:x0*s,y:y0*s,w:bw,h:bh})}return o};
/* Text im Kasten als Schwarz auf Weiß: Abstand von der Kastenfarbe in Richtung Schriftfarbe */
const schrift=({W,d},k)=>{const pad=5,cnt=new Map();for(let y=k.y+pad;y<k.y+k.h-pad;y+=2)for(let x=k.x+pad;x<k.x+k.w-pad;x+=2){const i=(y*W+x)*4,q=(d[i]>>3)<<10|(d[i+1]>>3)<<5|d[i+2]>>3;const e=cnt.get(q)||[0,0,0,0];e[0]++;e[1]+=d[i];e[2]+=d[i+1];e[3]+=d[i+2];cnt.set(q,e)}
const g=[...cnt.values()].sort((a,b)=>b[0]-a[0])[0],bg=[g[1]/g[0],g[2]/g[0],g[3]/g[0]];let hell=0,dkl=0;const L=(a,b,c)=>a*.3+b*.59+c*.11,l0=L(...bg);for(let y=k.y+pad;y<k.y+k.h-pad;y+=2)for(let x=k.x+pad;x<k.x+k.w-pad;x+=2){const i=(y*W+x)*4,v=L(d[i],d[i+1],d[i+2])-l0;if(v>12)hell++;if(v<-60)dkl++}
const zi=dkl>hell?[20,20,20]:[255,255,255],r=zi.map((z,i)=>z-bg[i]),n=r.reduce((a,b)=>a+b*b,0)||1,w=k.w-2*pad,h=k.h-2*pad,a=document.createElement('canvas');a.width=w;a.height=h;const ax=a.getContext('2d'),im=ax.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=((y+k.y+pad)*W+x+k.x+pad)*4,o=(y*w+x)*4,t=Math.max(0,Math.min(1,((d[i]-bg[0])*r[0]+(d[i+1]-bg[1])*r[1]+(d[i+2]-bg[2])*r[2])/n));im.data[o]=im.data[o+1]=im.data[o+2]=255*(1-t);im.data[o+3]=255}ax.putImageData(im,0,0);
const f=2,c=document.createElement('canvas');c.width=w*f+40;c.height=h*f+40;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(a,20,20,w*f,h*f);c.farbe=bg;return c};
/* Bekannte Dienstfarben (HUE aus mehr.js) helfen, wenn ein Kasten unleserlich ist */
const nachFarbe=(f,s)=>{const z=s.replace(/[OoQ]/g,'0').replace(/\D/g,''),k=Object.entries(typeof HUE==='object'?HUE:{}).filter(([,h])=>[1,3,5].every((p,i)=>Math.abs(parseInt(h.slice(p,p+2),16)-f[i])<16)).map(([t])=>[t,abst(z,t.replace(/\D/g,''))]).sort((a,b)=>a[1]-b[1]);return k[0]||null};
const zeiten=t=>{const s=t.replace(/[OoQ]/g,'0').replace(/[Il|]/g,'1').replace(/[;.,]/g,':'),z=[...s.matchAll(/([0-2]?\d)\s?:?\s?([0-5]\d)(?!\d)/g)].map(m=>[+m[1],+m[2]]).filter(([h,m])=>h<=24&&m<60).map(([h,m])=>String(h%24).padStart(2,'0')+':'+String(m).padStart(2,'0'));return z.length===2?z:null};
return async(file,M,sag=()=>{})=>{const b=await laden(file),{W,H,d}=b,lum=(x,y)=>{const i=(y*W+x)*4;return d[i]*.3+d[i+1]*.59+d[i+2]*.11};
const pr=[];for(let y=20;y<H;y+=23)for(let x=10;x<W;x+=37)pr.push(lum(x,y));pr.sort((a,b)=>a-b);const grund=pr[pr.length>>1];
/* waagerechte Gitterlinien */
const li=[];for(let y=2;y<H-2;y++){let n=0,g=0;for(let x=6;x<W*.96;x+=7){g++;const v=Math.abs(lum(x,y)-grund);if(v>5&&v<90)n++}if(n>g*.8){if(li.length&&y-li.at(-1)<6)li[li.length-1]=y;else li.push(y)}}
/* große dunkle Überschriften links */
const kopf=[];let an=-1;for(let y=0;y<=H;y++){let n=0;if(y<H)for(let x=Math.round(W*.02);x<W*.5;x+=2)if(Math.abs(lum(x,y)-grund)>130)n++;if(n>2&&an<0)an=y;if(n<=2&&an>=0){const h=y-an;if(h>W*.026&&h<W*.075)kopf.push([an,y]);an=-1}}
const t=await helfer(),mon=[];for(const[y0,y1]of kopf){const p=14,c=document.createElement('canvas'),h=y1-y0+2*p;c.width=W*.62;c.height=h;const x=c.getContext('2d');if(grund<110)x.filter='invert(1)';x.drawImage(b.c,0,y0-p,W*.62,h,0,0,W*.62,h);await t.setParameters({tessedit_pageseg_mode:'7',tessedit_char_whitelist:''});const s=(await t.recognize(c)).data.text,m=monat(s);if(m>=0)mon.push({y:y0,m,j:+(s.match(/20\d\d/)||[0])[0]})}
if(!mon.length)return{fehler:'kopf'};
/* Zeilen je Monat: von unten gezählt, wenn der Folgemonat sichtbar ist, sonst von oben */
const[J,MM]=M.split('-').map(Number),abs=(j,m)=>j*12+m,ziel=abs(J,MM-1);for(const x of mon){let j=x.j;if(!j)j=[J-1,J,J+1].sort((a,b)=>Math.abs(abs(a,x.m)-ziel)-Math.abs(abs(b,x.m)-ziel))[0];x.a=abs(j,x.m)}
const kn=kaesten(b),bloecke=[{y:-1,a:mon[0].a-1},...mon].map((x,i,a)=>({a:x.a,o:x.y,u:a[i+1]?.y??H,oben:i>0,unten:i<a.length-1}));
const da=bloecke.filter(x=>x.oben||kn.some(k=>k.y<x.u));const zahl=x=>kn.filter(k=>k.y>x.o&&k.y<x.u).length;let z=da.find(x=>x.a===ziel);if(!z||!zahl(z)){z=da.filter(zahl).sort((a,b)=>zahl(b)-zahl(a))[0];if(!z)return{fehler:'monat'}}
const jj=Math.floor(z.a/12),mm=z.a%12,off=(new Date(jj,mm,1).getDay()+6)%7,len=new Date(jj,mm+1,0).getDate(),wo=Math.ceil((off+len)/7);
const l=li.filter(y=>y>z.o&&y<z.u),ab=l.slice(1).map((y,i)=>y-l[i]).filter(v=>v>W*.1).sort((a,b)=>a-b),hoehe=ab[ab.length>>1];if(!hoehe)return{fehler:'gitter'};
const heute=new Date(),jetzt=z.a===abs(heute.getFullYear(),heute.getMonth()),start0=jetzt?Math.floor((heute.getDate()-1+off)/7):0;
const zeile=y=>z.unten?wo-1-Math.floor((l.at(-1)-y)/hoehe):start0+Math.floor((y-l.find((v,i)=>l[i+1]===undefined||l[i+1]-v>hoehe*.8))/hoehe);
const aus=[],un=[];const mk=kn.filter(k=>k.y>z.o&&k.y<z.u).sort((a,b)=>a.y-b.y||a.x-b.x);await t.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:''});let n=0;
for(const k of mk){sag(++n,mk.length);const tag=zeile(k.y+k.h/2)*7+Math.min(6,Math.floor((k.x+k.w/2)/W*7))-off+1;if(tag<1||tag>len)continue;const c=schrift(b,k);let s=(await t.recognize(c)).data.text,q=zeiten(s);if(!q&&/\d/.test(s)){await t.setParameters({tessedit_char_whitelist:'0123456789:-'});s=(await t.recognize(c)).data.text;q=zeiten(s);await t.setParameters({tessedit_char_whitelist:''})}
if(!q||b.klein){const k=nachFarbe(c.farbe,s);if(k&&(!q||k[1]<=3)){if(!q||k[1])un.push(tag);q=k[0].split('-')}}
if(q)aus.push({tag,von:q[0],bis:q[1]});else{const w=s.replace(/[^\p{L} -]/gu,' ').replace(/\s+/g,' ').trim();if(/^vor arb/i.test(w))continue;if(/\d/.test(s)||w.length<3)un.push(tag);else aus.push({tag,text:w})}}
return{gefunden:true,monat:jj+'-'+String(mm+1).padStart(2,'0'),dienste:aus,unklar:[...new Set(un)],teil:z.unten&&l.at(-1)/hoehe<wo-start0-.4?'oben':!z.unten&&Math.floor((H-l[0])/hoehe-.6)<wo-start0?'unten':''}}})();
