/* Ablauf als kleiner Film im Farblabor: Färben (Teil 8) und Strähnen (Teil 11).
   Gleiche Bedienung wie der Ablauf in der Schnittwerkstatt: Starten, Pause, Schritte antippen, am Ende Vorher/Nachher.
   Links der Kopf (wo wird gearbeitet), rechts die Nahansicht (wie wird gearbeitet).
   Die Texte der Schritte kommen von der Seite (SD_TECH.ablauf bzw. AR in farblabor.html) – hier stehen nur Kurzname und Bild.
   Reihenfolge und Anzahl der Szenen hier müssen zu diesen Texten passen.
   Bilder: bilder/trend/vorher-*.webp (Grundbild) und bilder/farbe/*.webp (gleiches Haar, umgefärbt).

   ghdFarbAblauf({box, wahl() → Schlüssel, texte(k) → [Text je Schritt], name(k), minuten() → {gesamt,vorlauf,laengen}, prefix}) → {neu(), texte()} */
(function(){
'use strict';
const DAUER=5.6, reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const f=n=>(+n).toFixed(1), klemm=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), weich=v=>v*v*(3-2*v);
const ab=(u,a,b)=>weich(klemm((u-a)/(b-a)));           // 0→1 zwischen den Zeitpunkten a und b (u: 0–1 im Schritt)
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const p=rgb(a),q=rgb(b);return '#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const verlauf=(l,t)=>{const x=klemm(t)*(l.length-1),i=Math.min(l.length-2,Math.floor(x));return mix(l[i],l[i+1],x-i);};
// Farben: Haar wie in den Bildern, Rot/Linie wie in den Skizzen des Strähnen-Designers
const BRAUN={f:'#5B4033',k:'#2B1A13',h:'#7C5D4C'}, BLOND={f:'#CDA062',k:'#8B6333',h:'#F0D4A0'};
const HELLER='#965C34', DUNKLER='#38241B', ROT='#C8312B', LINIE='#211D17', GOLD='#896C32', GRUND='#EEEEEB';
const CREME='#F0E9D8', FARBE='#C9A06A', TIEF='#3B2318';
// Untergrund beim Aufhellen (Teil 3): Orangerot → Orange → Gelborange → Gelb, mit dem Haar gemischt
const AUFHELLEN=['#5B4033','#97492A','#B1622F','#C48535','#D8AA49'];

/* ── Kopf ── */
const HALB=[[41,14],[45,36],[60,62],[80,81],[115,99],[150,109],[185,115],[220,119],[255,123],[290,127],[325,133],[360,134],[395,133],[430,128],[465,113],[490,92],[507,60]];
const halb=y=>{if(y<=41)return 14;for(let i=1;i<HALB.length;i++)if(y<=HALB[i][0]){const a=HALB[i-1],b=HALB[i];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0]);}return 64;};
const poly=(p,a)=>'<polygon points="'+p.map(q=>f(q[0])+','+f(q[1])).join(' ')+'" '+(a||'')+'/>';
// Haarpartie, die vom Wirbel aus mit der Kopfform nach unten fällt; s: -1 (links) bis 1 (rechts)
function straehne(s,w,y0,y1,a){const l=[],r=[];for(let i=0;i<=14;i++){const y=y0+(y1-y0)*i/14,h=halb(y),b=w*h/134/2;l.push([201+s*h-b,y]);r.unshift([201+s*h+b,y]);}return poly(l.concat(r),a);}
const reihe=(n,rand)=>[...Array(n)].map((_,i)=>-rand+2*rand*i/(n-1));
const UMRISS=(()=>{const l=[],r=[];for(let y=41;y<=507;y+=8){l.push([201-halb(y),y]);r.unshift([201+halb(y),y]);}return l.concat(r);})();
// Konturpartie rund ums Gesicht (Bild von vorne), x: Breite
const GES=[[104,200],[112,172],[128,152],[150,140],[185,132],[240,129],[300,132],[350,133],[410,132],[470,142]];
const kontur=(w,a,bis=1)=>[1,-1].map(k=>{const n=Math.max(2,Math.round(GES.length*bis)),g=GES.slice(0,n),x=v=>k>0?v:402-v;
  return poly(g.map(([y,v])=>[x(v+4),y]).concat(g.slice().reverse().map(([y,v],i)=>[x(v-w),y-(n-1-i<2?6:0)])),a);}).join('');
const strich=(d,p,farbe,b,extra)=>p<=0?'':'<path d="'+d+'" pathLength="1" fill="none" stroke="'+farbe+'" stroke-width="'+b+'" stroke-linecap="round" stroke-dasharray="'+f(p*100)/100+' 2" '+(extra||'')+'/>';
const linie=(d,p)=>strich(d,p,'#FFFFFF',6)+strich(d,p,ROT,3);
const klammer=(x,y,w,o)=>'<g opacity="'+f(o)+'" transform="translate('+x+','+y+') rotate('+w+')"><path d="M-20 -5 L16 -3 Q22 0 16 3 L-20 5 Q-25 0 -20 -5Z" fill="'+LINIE+'" stroke="#fff" stroke-width="1.5"/><path d="M-12 0 H10" stroke="#fff" stroke-width="1.5"/></g>';
const KREUZ=['M201 48 V300','M112 118 Q201 62 290 118'];
const kreuzKopf=u=>linie(KREUZ[0],ab(u,.05,.4))+linie(KREUZ[1],ab(u,.35,.7))+[[158,92,-20],[244,92,20],[150,200,-80],[252,200,80]].map((k,i)=>klammer(k[0],k[1],k[2],ab(u,.68+i*.05,.78+i*.05))).join('');
// Schräge Abteilungen zur Mitte (wie in der Skizze), von unten nach oben
const zeilen=n=>[...Array(n)].map((_,i)=>262-i*(172/(n-1)));
const schraeg=(y,k,t=.8)=>'M201 '+f(y)+' L'+f(201+k*halb(y)*t)+' '+f(y-16);
const abteil=(n,p)=>linie('M201 48 V280',ab(p,0,.25))+zeilen(n).map((y,i)=>[-1,1].map(k=>linie(schraeg(y,k),ab(p,.2+.7*i/n,.3+.7*i/n))).join('')).join('');
const SILBER='fill="#D9D9D5" stroke="#8E8E89" stroke-width="1.5" stroke-linejoin="round"';
function folie(x,y,w,l,dreh,o){return o<=0?'':'<g opacity="'+f(o)+'" transform="translate('+f(x)+','+f(y-(1-o)*14)+') rotate('+f(dreh)+')"><path d="M0 0 H'+f(w)+' L'+f(w-3)+' '+l+' H3Z" '+SILBER+'/><path d="M2 '+f(l*.5)+' H'+f(w-2)+'" stroke="#fff" stroke-width="2"/><path d="M'+f(w*.3)+' 4 V'+f(l-4)+' M'+f(w*.7)+' 4 V'+f(l-4)+'" stroke="#BDBDB8" stroke-width="1"/></g>';}
// Folien Reihe für Reihe; p 0–1 über alle Reihen, teil: Folien je Seite
function folien(n,p,teil){let h='';const z=zeilen(n),m=n*2;z.forEach((y,i)=>[-1,1].forEach((k,s)=>{const o=ab(p,(i*2+s)/m,(i*2+s+.9)/m),w=halb(y)*.8,b=w/teil-3;
  for(let j=0;j<teil;j++){const a=w*j/teil+3,x=201+k*a,yy=y-16*a/w;h+=k>0?folie(x,yy,b,teil>1?40:52,-8,o):folie(x-b,yy-2.5,b,teil>1?40:52,8,o);}}));return h;}
const folienGesicht=p=>[[128,150],[172,137],[216,131],[260,131]].map(([y,x],i)=>{const o=ab(p,i/4,(i+.9)/4);return folie(x-38,y,36,58,6,o)+folie(402-x+2,y-3,36,58,-6,o);}).join('');
// Produkt am Kopf: Längen zwischen den Abteilungen (Ansatz bleibt frei) und Ansatz entlang der Abteilungen
let clip='';                                             // Umriss des gerade gezeichneten Films
const aufHaar=h=>h?'<g clip-path="url(#'+clip+')" opacity=".84">'+h+'</g>':'';
const ZF=[250,212,174,136,98,62];
function laengen(p,frei,farbe){let h='';const m=ZF.length*2;ZF.forEach((y,i)=>[-1,1].forEach((k,s)=>{const q=klemm(p*m-(i*2+s));if(q<=0)return;
  const o=y+frei,u=i?ZF[i-1]:520,b=o+(u-o)*q,x=201+k*150;h+=poly([[201,o],[x,o-22],[x,b-(i?22:0)],[201,b]],'fill="'+farbe+'"');}));return aufHaar(h);}
function ansatz(p,b,farbe){const m=ZF.length*2;let h=strich('M201 44 V262',ab(p,0,.2),farbe,b);ZF.forEach((y,i)=>[-1,1].forEach((k,s)=>{const q=klemm(p*m-(i*2+s)),x=201+k*150;if(q>0)h+=poly([[201,y-1],[201+k*150*q,y-1-22*q],[201+k*150*q,y+b-22*q],[201,y+b]],'fill="'+farbe+'"');}));return aufHaar(h);}
const tropfen=(u,x0,x1,y0,y1,n)=>[...Array(n)].map((_,i)=>{const t=(u*3+i*.37)%1,x=x0+(x1-x0)*((i*.618)%1),y=y0+(y1-y0)*t;return '<path d="M'+f(x)+' '+f(y)+' v20" stroke="#2D62B3" stroke-width="4" stroke-linecap="round" opacity="'+f(.75*Math.sin(Math.PI*t))+'"/>';}).join('');
function uhr(p,min){const a=p*2*Math.PI,x=36+22*Math.sin(a),y=38-22*Math.cos(a);
  return '<g transform="translate(30,10)"><circle cx="36" cy="38" r="28" fill="#fff" stroke="'+LINIE+'" stroke-width="2.5"/>'+(p>=.999?'<circle cx="36" cy="38" r="22" fill="'+FARBE+'"/>':'<path d="M36 38 V16 A22 22 0 '+(p>.5?1:0)+' 1 '+f(x)+' '+f(y)+'Z" fill="'+FARBE+'"/>')+
    '<path d="M36 38 L'+f(x)+' '+f(y)+'" stroke="'+LINIE+'" stroke-width="3" stroke-linecap="round"/>'+(min?'<text x="4" y="90" font-size="20" font-weight="700" fill="'+LINIE+'">'+min+' Min</text>':'')+'</g>';}

/* ── Nahansicht: eine Passée, oben Ansatz, unten Spitzen (Karte x 350–592) ── */
const NX=366,NB=210,NO=60,NU=436;
const txt=(x,y,t,a)=>'<text x="'+x+'" y="'+y+'" font-size="19" font-weight="600" fill="'+LINIE+'" text-anchor="'+(a||'middle')+'">'+t+'</text>';
const enden=()=>txt(471,42,'Ansatz')+txt(471,464,'Spitzen');
function faden(x,b,y0,y1,farbe,o){return '<path d="M'+f(x-b/2)+' '+f(y0)+' H'+f(x+b/2)+' V'+f(y1-8)+' L'+f(x)+' '+f(y1)+' L'+f(x-b/2)+' '+f(y1-8)+'Z" fill="'+farbe+'"'+(o||'')+'/>';}
// Haarfläche; zonen: [[von,bis,Farbe],…] in 0–1, sonst einfarbig
function haar(c,zonen){let h='',i;const id=c.id;
  const farbe=x=>zonen?'url(#'+id+'z)':x;
  if(zonen)h+='<defs><linearGradient id="'+id+'z" gradientUnits="userSpaceOnUse" x1="0" y1="'+NO+'" x2="0" y2="'+NU+'">'+zonen.map(z=>'<stop offset="'+z[0]+'" stop-color="'+z[1]+'"/>').join('')+'</linearGradient></defs>';
  for(i=0;i<14;i++)h+=faden(NX+NB*(i+.5)/14,NB/14+1,NO,NU+(i*7%11),farbe(c.h.f));
  for(i=0;i<27;i++)h+='<path d="M'+f(NX+4+NB*i/27)+' '+(NO+i*13%30)+' V'+(NU-10-i*17%40)+'" stroke="'+(i%3?LINIE:'#fff')+'" stroke-opacity="'+(i%3?.28:.2)+'" stroke-width="1.4"/>';
  return h+'<rect x="'+(NX-4)+'" y="'+(NO-6)+'" width="'+(NB+8)+'" height="9" rx="4" fill="#EBC7A5"/>';}
const sx=(s,i)=>NX+NB*(i+.5)/s.n;
function kamm(x,y){return '<g transform="translate('+f(x)+','+f(y)+')"><path d="M0 0 L110 -5 V5Z" fill="'+LINIE+'"/><path d="M108 -10 H200 V7 H108Z" fill="'+LINIE+'"/><path d="'+[...Array(14)].map((_,i)=>'M'+(113+i*6)+' 4 V30').join(' ')+'" stroke="'+LINIE+'" stroke-width="2.5"/></g>';}
function pinsel(x,y){return '<g transform="translate('+f(x)+','+f(y)+') rotate(-32)"><path d="M-11 0 Q0 7 11 0 L9 -26 H-9Z" fill="'+LINIE+'"/><path d="M-10 -26 H10 L6 -46 H-6Z" fill="'+GOLD+'"/><path d="M-5 -46 H5 L3 -140 H-3Z" fill="'+GOLD+'"/></g>';}
/* z: weben 0–1, folie 0–1 (schiebt sich unter), streich 0–1, falten 0–1, farbe der Strähnen, produkt Deckkraft */
function passee(c,s,z){
  const bis=(z.weben==null?1:z.weben)*s.n, fy=78+(1-(z.folie||0))*400; let h=haar(c),i;
  const kx=NX+NB*(1-klemm(z.weben||0))-14, webt=z.weben!=null&&z.weben>0&&z.weben<1;
  if(webt)h+=kamm(kx,112);
  if(z.folie>0)h+='<path d="M'+(NX-6)+' '+f(fy)+' H'+(NX+NB+6)+' V'+f(Math.max(fy,452))+' H'+(NX-6)+'Z" '+SILBER+'/>';
  for(i=0;i<s.n;i++){const da=s.n-i<=bis+.5; if(!da)continue;const x=sx(s,i),natur=mix(c.h.f,c.h.h,.55);
    h+=faden(x+4,s.b,NO+3,NU+2,'#000',' opacity=".28"')+faden(x,s.b,NO+3,NU,natur)+(z.farbe?faden(x,s.b,84,NU,z.farbe):'')+'<path d="M'+f(x-s.b*.2)+' '+(NO+8)+' V'+(NU-14)+'" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>';
    const q=klemm((z.streich||0)*s.n-i);
    if(q>0)h+='<path d="M'+f(x-s.b/2-1.5)+' 92 H'+f(x+s.b/2+1.5)+' V'+f(92+(NU-88)*q)+' H'+f(x-s.b/2-1.5)+'Z" fill="'+s.produkt+'" stroke="'+LINIE+'" stroke-opacity=".25" opacity="'+f(z.produkt==null?1:z.produkt)+'"/>';}
  if(z.falten>0){const u=452-187*z.falten,o=u-187*z.falten;
    h+='<path d="M'+(NX-12)+' '+f(u)+' H'+(NX+NB+12)+' V480 H'+(NX-12)+'Z" fill="'+GRUND+'"/><path d="M'+(NX-6)+' '+f(o)+' H'+(NX+NB+6)+' V'+f(u)+' H'+(NX-6)+'Z" '+SILBER+'/><path d="M'+(NX+60)+' '+f(o+6)+' V'+f(u-6)+' M'+(NX+150)+' '+f(o+6)+' V'+f(u-6)+'" stroke="#fff" stroke-width="2"/>';}
  if(z.streich>0&&z.streich<1){const k=z.streich*s.n,j=Math.min(s.n-1,Math.floor(k));h+=pinsel(sx(s,j),92+(NU-88)*(k-j));}
  return h+txt(471,42,'Ansatz')+(z.falten>0?'':txt(471,470,'Spitzen'));}
// Kopf von oben (wie „Reihenfolge am Kopf“); Stirn oben
const OB='<text x="471" y="52" font-size="19" font-weight="600" fill="'+LINIE+'" text-anchor="middle">Stirn</text><text x="471" y="432" font-size="19" font-weight="600" fill="'+LINIE+'" text-anchor="middle">Nacken</text>';
const oben=(farbe,innen)=>'<ellipse cx="471" cy="238" rx="106" ry="168" fill="'+farbe+'" stroke="'+LINIE+'" stroke-width="2.5"/>'+innen+OB;
const kreis=(x,y,t,o)=>'<g opacity="'+f(o)+'"><circle cx="'+x+'" cy="'+y+'" r="21" fill="'+GOLD+'" stroke="#fff" stroke-width="2"/><text x="'+x+'" y="'+(y+8)+'" font-size="23" font-weight="700" fill="#fff" text-anchor="middle">'+t+'</text></g>';
const kreuzOben=(c,u)=>oben(c.h.f,linie('M471 70 V406',ab(u,.05,.4))+linie('M365 250 Q471 236 577 250',ab(u,.35,.7))+[[420,320],[522,320],[424,160],[518,160]].map((p,i)=>kreis(p[0],p[1],i+1,ab(u,.68+i*.05,.78+i*.05))).join(''));
const rahmenOben=(c,b,p,farbe)=>oben(c.h.f,'<defs><clipPath id="'+c.id+'o"><ellipse cx="471" cy="238" rx="106" ry="168"/></clipPath></defs><path clip-path="url(#'+c.id+'o)" d="M368 178 Q386 70 471 70 Q556 70 574 178" pathLength="1" fill="none" stroke="'+farbe+'" stroke-width="'+f(b*2)+'" stroke-dasharray="'+f(p*100)/100+' 2" opacity=".9"/><ellipse cx="471" cy="238" rx="106" ry="168" fill="none" stroke="'+LINIE+'" stroke-width="2.5"/>');
// Folien übereinander, immer gleicher Abstand
function stapel(c,n,p){let h=haar(c);const d=330/n;for(let i=0;i<n;i++){const y=NU-26-d*(i+1)+10,o=ab(p,i/n,(i+.8)/n);h+=folie(NX+6,y,NB-12,d*.66,0,o);
  if(i&&o>.9)h+='<path d="M'+(NX+NB/2)+' '+f(y+d*.7)+' V'+f(y+d-3)+'" stroke="'+ROT+'" stroke-width="4" stroke-linecap="round"/>';}return h+enden();}
const leiter=u=>[[5,'#643C24'],[6,'#7D5030'],[7,'#9A6A40']].map(([n,c],i)=>'<g opacity="'+f(ab(u,.05+i*.22,.2+i*.22))+'"><rect x="390" y="'+(330-i*110)+'" width="110" height="92" rx="10" fill="'+c+'"/><text x="530" y="'+(388-i*110)+'" font-size="34" font-weight="700" fill="'+LINIE+'">'+n+'</text></g>').join('')+
  '<g opacity="'+f(ab(u,.55,.7))+'"><path d="M572 390 V146 M560 160 L572 144 L584 160" fill="none" stroke="'+ROT+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>'+txt(471,460,'Tonhöhe');
// Balayage: Aufheller außen höher, in der Mitte tiefer angesetzt (V), nach unten mehr
function frei(c,p,z){z=z||{};const id=c.id+'v',N=13;let h=haar(c),i;const top=i=>{const m=Math.abs((i+.5)/N*2-1);return 330-170*m;};
  h+='<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+(z.farbe||CREME)+'" stop-opacity="0"/><stop offset=".55" stop-color="'+(z.farbe||CREME)+'"/></linearGradient></defs>';
  for(i=0;i<N;i++){const q=klemm(p*N-i),x=NX+NB*(i+.5)/N,t=top(i)-(z.mehr||0)*35;if(q>0)h+=faden(x,NB/N+1,t,t+(NU-t)*q,'url(#'+id+')',' opacity="'+f(z.o==null?.95:z.o)+'"');}
  if(p>0&&p<1){const k=p*N,j=Math.min(N-1,Math.floor(k)),t=top(j);h+=pinsel(NX+NB*(j+.5)/N,t+(NU-t)*(k-j));}
  return h+enden();}
// Färben: Produkt in einer Zone (y in Pixel), Pinsel läuft in Bahnen
function bahn(y0,y1,p,farbe,o){const N=6;let h='';for(let i=0;i<N;i++){const q=klemm(p*N-i);if(q>0)h+='<rect x="'+f(NX+NB*i/N)+'" y="'+y0+'" width="'+f(NB/N+.6)+'" height="'+f((y1-y0)*q)+'" fill="'+farbe+'" opacity="'+f(o)+'"/>';}
  if(p>0&&p<1){const k=p*N,j=Math.min(N-1,Math.floor(k));h+=pinsel(NX+NB*(j+.5)/N,y0+(y1-y0)*(k-j));}return h;}
const AN=126; // Grenze Ansatz in der Nahansicht
const abstand=o=>'<g opacity="'+f(o)+'"><path d="M'+(NX-3)+' '+(NO+4)+' V'+(AN-3)+' M'+(NX+NB+3)+' '+(NO+4)+' V'+(AN-3)+'" stroke="'+ROT+'" stroke-width="4"/><rect x="418" y="78" width="106" height="32" rx="8" fill="#fff"/>'+txt(471,101,'1–2 cm')+'</g>';

/* ── Filme ── v: Ansicht (back/front), Kopf k(u,c), Nahansicht n(u,c), e(u): Deckkraft der fertigen Farbe am Kopf */
const S_FOLIE={n:6,b:15,produkt:CREME},S_BABY={n:11,b:6,produkt:CREME},S_LOW={n:6,b:15,produkt:TIEF},S_FACE={n:5,b:22,produkt:CREME};
const webUndFolie=(s,mitFolie)=>(u,c)=>passee(c,s,mitFolie?{weben:ab(u,.05,.55),folie:ab(u,.62,.9)}:{weben:ab(u,.05,.8)});
const einstreichen=(s,schon)=>(u,c)=>passee(c,s,{folie:schon?1:ab(u,0,.18),streich:klemm((u-.2)/.5),falten:ab(u,.76,.96)});
// Kontrolle: Folie auf, nachschauen, wieder zu
const kontrolle=(s,farben)=>(u,c)=>passee(c,s,{folie:1,streich:1,falten:1-ab(u,.05,.2)+ab(u,.86,.98),farbe:verlauf(farben,(u-.15)/.65),produkt:.9-.65*ab(u,.1,.5)});
const fertigNah=(s,von,nach)=>(u,c)=>passee(c,s,{farbe:mix(von,nach,ab(u,.45,.85)),folie:1-ab(u,0,.2),streich:1,produkt:.25*(1-ab(u,.1,.4))})+(u<.6?tropfen(u,NX,NX+NB,70,400,9):'');
const spuelKopf=fol=>u=>fol(1-ab(u,0,.25))+(u<.6?tropfen(u,95,307,60,430,12):'');
const BABYTON=mix(BRAUN.f,BLOND.f,.6);
const cremeStr=(n,w,y,p)=>reihe(n,.9).map((s,i)=>{const q=klemm(p*n-i),o=y+(1-Math.abs(s))*90;return q>0?straehne(s,w,o,o+(496-o)*q,'fill="'+CREME+'" opacity=".92"'):'';}).join('');
const vAbt=p=>linie('M201 48 V290',ab(p,0,.25))+[285,235,185,135].map((y,i)=>linie('M'+f(201-halb(y)*.8)+' '+(y-46)+' L201 '+y+' L'+f(201+halb(y)*.8)+' '+(y-46),ab(p,.25+i*.15,.45+i*.15))).join('');
const FILME={
 folie:{haar:BRAUN,farbbild:'blond',str:()=>reihe(11,.9).map(s=>straehne(s,13,50,507)).join(''),
  erg:'Klar sichtbare helle Strähnen vom Ansatz bis in die Spitzen, gleichmäßig verteilt.',
  s:[{n:'Abteilen',k:kreuzKopf,m:(u,c)=>kreuzOben(c,u)},
   {n:'Abweben',k:u=>linie('M201 48 V280',1)+linie(schraeg(262,-1),ab(u,0,.2)),m:webUndFolie(S_FOLIE)},
   {n:'Folie & Aufheller',k:u=>linie('M201 48 V280',1)+linie(schraeg(262,-1),1-ab(u,.8,.95))+folien(6,ab(u,.8,.95)/12,1),m:einstreichen(S_FOLIE)},
   {n:'Reihe für Reihe',k:u=>linie('M201 48 V280',1-ab(u,.85,1))+folien(6,1/12+klemm(u/.92)*11/12,1),m:(u,c)=>stapel(c,5,klemm(u/.92))},
   {n:'Einwirken',k:u=>folien(6,1,1)+uhr(klemm(u/.9)),m:kontrolle(S_FOLIE,AUFHELLEN)},
   {n:'Ausspülen',e:u=>ab(u,.2,.7),k:spuelKopf(p=>folien(6,p,1)),m:fertigNah(S_FOLIE,AUFHELLEN[4],BLOND.f)}]},
 baby:{haar:BRAUN,farbbild:'blond',staerke:.6,str:()=>reihe(25,.94).map(s=>straehne(s,5,50,507)).join(''),
  erg:'Viele hauchfeine Strähnen, nur wenig heller: wie von der Sonne aufgehellt.',
  s:[{n:'Dünn abteilen',k:u=>abteil(9,ab(u,0,.9)),m:(u,c)=>haar(c)+[0,1,2,3].map(i=>linie('M'+(NX+NB)+' '+(112+i*24)+' H'+NX,ab(u,.05+i*.2,.22+i*.2))).join('')+(u<.85?kamm(NX+NB*(1-klemm((u-.05)%.2/.17))-8,112+24*Math.min(3,Math.floor(klemm(u-.05)/.2))):'')+enden()},
   {n:'Fein abweben',k:()=>abteil(9,1),m:webUndFolie(S_BABY)},
   {n:'Viele Folien',k:u=>folien(9,klemm(u/.94),2),m:(u,c)=>u<.5?passee(c,S_BABY,{folie:ab(u,0,.1),streich:klemm((u-.1)/.26),falten:ab(u,.38,.48)}):stapel(c,8,klemm((u-.5)/.42))},
   {n:'Wenig heller',k:()=>folien(9,1,2),m:u=>leiter(u)},
   {n:'Einwirken',k:u=>folien(9,1,2)+uhr(klemm(u/.9)),m:kontrolle(S_BABY,AUFHELLEN.slice(0,4))},
   {n:'Ausspülen',e:u=>ab(u,.2,.7),k:spuelKopf(p=>folien(9,p,2)),m:fertigNah(S_BABY,AUFHELLEN[3],BABYTON)}]},
 balayage:{haar:BRAUN,farbbild:'blond',maske:true,
  erg:'Oben natürlich, nach unten immer heller. Der Übergang am Ansatz läuft weich aus.',
  s:[{n:'Abteilen',k:u=>vAbt(ab(u,0,.9)),m:(u,c)=>haar(c)+linie('M'+NX+' 190 L471 330 L'+(NX+NB)+' 190',ab(u,.1,.7))+enden()},
   {n:'Freihand',k:u=>vAbt(1-ab(u,0,.25))+cremeStr(9,17,235,klemm(u/.95)*.45),m:(u,c)=>frei(c,klemm((u-.05)/.88))},
   {n:'Unten mehr',k:u=>cremeStr(9,17,235,.45+klemm(u/.92)*.55),m:(u,c)=>frei(c,1)+'<g opacity="'+f(ab(u,.15,.35))+'"><rect x="391" y="78" width="160" height="32" rx="8" fill="#fff"/>'+txt(471,101,'wenig')+'</g><g opacity="'+f(ab(u,.55,.75))+'"><rect x="391" y="380" width="160" height="32" rx="8" fill="#fff"/>'+txt(471,403,'viel')+'</g>'+'<g opacity="'+f(ab(u,.35,.55))+'"><path d="M471 126 V'+f(126+232*ab(u,.35,.6))+'" stroke="'+ROT+'" stroke-width="5" stroke-linecap="round"/></g>'},
   {n:'Spitzen & Kontur',v:'front',k:u=>kontur(16,'fill="'+CREME+'" opacity=".92"',ab(u,.05,.6))+(u>.55?[-.92,-.78,.78,.92].map(s=>straehne(s,15,350,350+130*ab(u,.55,.95),'fill="'+CREME+'" opacity=".92"')).join(''):''),m:(u,c)=>frei(c,1,{mehr:ab(u,.1,.9)})+(u<.9?pinsel(NX+NB*(.5+.42*Math.sin(u*14)),400):'')},
   {n:'Einwirken',k:u=>cremeStr(9,17,235,1)+uhr(klemm(u/.9)),m:(u,c)=>frei(c,1,{mehr:1,farbe:verlauf([CREME].concat(AUFHELLEN.slice(2)),(u-.1)/.75)})},
   {n:'Ausspülen',e:u=>ab(u,.2,.7),k:u=>'<g opacity="'+f(1-ab(u,.05,.45))+'">'+cremeStr(9,17,235,1)+'</g>'+(u<.6?tropfen(u,95,307,60,430,12):''),m:(u,c)=>frei(c,1,{mehr:1,farbe:mix(AUFHELLEN[4],BLOND.f,ab(u,.45,.85))})+(u<.6?tropfen(u,NX,NX+NB,70,400,9):'')}]},
 face:{haar:BRAUN,farbbild:'blond',v:'front',str:()=>kontur(24,''),
  erg:'Das Helle sitzt vorne rund ums Gesicht, das übrige Haar bleibt natur.',
  s:[{n:'Partie abteilen',k:u=>kontur(24,'fill="none" stroke="#fff" stroke-width="6" opacity="'+f(ab(u,.1,.5))+'"')+kontur(24,'fill="none" stroke="'+ROT+'" stroke-width="3" opacity="'+f(ab(u,.1,.5))+'"'),m:(u,c)=>rahmenOben(c,20,ab(u,.1,.8),ROT)},
   {n:'Breite wählen',k:u=>{const b=24+12*Math.sin(u*Math.PI*2);return kontur(b,'fill="'+ROT+'" fill-opacity=".25" stroke="'+ROT+'" stroke-width="3"');},m:(u,c)=>rahmenOben(c,24+14*Math.sin(u*Math.PI*2),1,ROT)},
   {n:'Aufheller',k:u=>folienGesicht(klemm((u-.1)/.85)),m:einstreichen(S_FACE)},
   {n:'Rest bleibt natur',k:()=>folienGesicht(1),m:(u,c)=>rahmenOben(c,24,1,CREME)+'<g opacity="'+f(ab(u,.2,.5))+'"><rect x="411" y="270" width="120" height="34" rx="8" fill="#fff"/>'+txt(471,294,'natur')+'</g>'},
   {n:'Einwirken',k:u=>folienGesicht(1)+uhr(klemm(u/.9)),m:kontrolle(S_FACE,AUFHELLEN)},
   {n:'Ausspülen',e:u=>ab(u,.2,.7),k:u=>folienGesicht(1-ab(u,0,.25))+(u<.6?tropfen(u,75,327,60,430,12):''),m:fertigNah(S_FACE,AUFHELLEN[4],BLOND.f)}]},
 low:{haar:BLOND,grundbild:'blond',farbbild:'heller',str:()=>reihe(10,.88).map(s=>straehne(s,13,50,507)).join(''),
  erg:'Dunklere Strähnen zwischen den hellen Partien: Das Haar bekommt Tiefe.',
  s:[{n:'Abteilen',k:kreuzKopf,m:(u,c)=>kreuzOben(c,u)},
   {n:'Abweben & Folie',k:u=>linie('M201 48 V280',1)+linie(schraeg(262,-1),ab(u,0,.2)),m:webUndFolie(S_LOW,true)},
   {n:'Dunklere Farbe',k:u=>linie('M201 48 V280',1)+linie(schraeg(262,-1),1-ab(u,.8,.95))+folien(6,ab(u,.8,.95)/12,1),m:einstreichen(S_LOW,true)},
   {n:'Verteilen',k:u=>linie('M201 48 V280',1-ab(u,.85,1))+folien(6,1/12+klemm(u/.92)*11/12,1),m:(u,c)=>stapel(c,5,klemm(u/.92))},
   {n:'Einwirken',k:u=>folien(6,1,1)+uhr(klemm(u/.9)),m:kontrolle(S_LOW,[BLOND.f,HELLER])},
   {n:'Ausspülen',e:u=>ab(u,.2,.7),k:spuelKopf(p=>folien(6,p,1)),m:fertigNah(S_LOW,HELLER,HELLER)}]}
};
// Färben: z = Haarfarbe in der Nahansicht als Verlauf Ansatz → Spitzen
const eine=x=>[[0,x],[1,x]];
const spuelFarbe=(farbe,ziel)=>({n:'Ausspülen',k:u=>'<g opacity="'+f(.55*(1-ab(u,.15,.6)))+'">'+laengen(1,0,farbe)+'</g>'+(u<.7?tropfen(u,95,307,60,430,12):''),e:u=>.5+.5*ab(u,.15,.6),
  m:(u,c)=>haar(c,eine(ziel))+bahn(NO+4,NU,1,farbe,.35*(1-ab(u,.1,.55)))+(u<.7?tropfen(u,NX,NX+NB,70,400,9):'')+enden()});
const einwirkFarbe=(farbe,start,von)=>({n:'Einwirken',e:u=>.5*ab(u,.1,.9),k:(u,c)=>'<g opacity="'+f(1-.45*ab(u,.1,.9))+'">'+laengen(1,0,farbe)+'</g>'+uhr(klemm((von(c.min)+(c.min.gesamt-von(c.min))*klemm(u/.9))/c.min.gesamt),Math.round(von(c.min)+(c.min.gesamt-von(c.min))*klemm(u/.9))),
  m:(u,c)=>haar(c,start(ab(u,.1,.9)))+bahn(NO+4,NU,1,farbe,.95-.6*ab(u,.1,.9))+enden()});
const kreuzF={n:'Abteilen',k:kreuzKopf,m:(u,c)=>kreuzOben(c,u)};
FILME.heller={haar:BRAUN,farbbild:'heller',erg:'Gleichmäßig heller vom Ansatz bis in die Spitzen, der Ansatz ist nicht heller geworden als die Längen.',s:[kreuzF,
  {n:'Längen & Spitzen',k:u=>laengen(klemm(u/.95),17,FARBE),m:(u,c)=>haar(c)+bahn(AN,NU,klemm((u-.05)/.75),FARBE,.95)+abstand(ab(u,.1,.3))+enden()},
  {n:'Vorsprung',k:(u,c)=>laengen(1,17,FARBE)+uhr(c.min.vorlauf/c.min.gesamt*klemm(u/.9),Math.round(c.min.vorlauf*klemm(u/.9))),m:(u,c)=>haar(c,[[0,BRAUN.f],[.17,BRAUN.f],[.2,mix(BRAUN.f,HELLER,.4*u)],[1,mix(BRAUN.f,HELLER,.4*u)]])+bahn(AN,NU,1,FARBE,.95-.25*u)+enden()},
  {n:'Ansatz',k:u=>laengen(1,17,FARBE)+ansatz(klemm(u/.95),19,FARBE),m:(u,c)=>haar(c,[[0,BRAUN.f],[.17,BRAUN.f],[.2,mix(BRAUN.f,HELLER,.4)],[1,mix(BRAUN.f,HELLER,.4)]])+bahn(AN,NU,1,FARBE,.7)+bahn(NO+4,AN,klemm((u-.05)/.8),FARBE,.95)+enden()},
  einwirkFarbe(FARBE,p=>[[0,mix(BRAUN.f,HELLER,p)],[.17,mix(BRAUN.f,HELLER,p)],[.2,mix(BRAUN.f,HELLER,.4+.6*p)],[1,mix(BRAUN.f,HELLER,.4+.6*p)]],m=>m.vorlauf),
  spuelFarbe(FARBE,HELLER)]};
FILME.dunkler={haar:BRAUN,farbbild:'dunkler',erg:'Gleichmäßig dunkler vom Ansatz bis in die Spitzen.',s:[kreuzF,
  {n:'In einem Zug',k:u=>laengen(klemm(u/.95),0,TIEF),m:(u,c)=>haar(c)+bahn(NO+4,NU,klemm((u-.05)/.88),TIEF,.95)+enden()},
  einwirkFarbe(TIEF,p=>eine(mix(BRAUN.f,DUNKLER,p)),()=>0),
  spuelFarbe(TIEF,DUNKLER)]};
const BLASS=mix(HELLER,'#CDA062',.35), nachZ=(a,l)=>[[0,a],[.16,a],[.2,l],[1,l]];
FILME.nach={haar:BRAUN,farbbild:'heller',blass:true,erg:'Der Nachwuchs passt wieder zu den Längen, die Farbe ist vom Ansatz bis in die Spitzen gleich.',s:[kreuzF,
  {n:'Nur Ansatz',k:u=>ansatz(klemm(u/.95),19,FARBE),m:(u,c)=>haar(c,nachZ(BRAUN.f,BLASS))+bahn(NO+4,AN,klemm((u-.05)/.85),FARBE,.95)+enden()},
  {n:'Einwirken',k:(u,c)=>{const m=c.min.gesamt-c.min.laengen;return ansatz(1,19,FARBE)+uhr(m/c.min.gesamt*klemm(u/.9),Math.round(m*klemm(u/.9)));},m:(u,c)=>haar(c,nachZ(mix(BRAUN.f,HELLER,.8*ab(u,.1,.9)),BLASS))+bahn(NO+4,AN,1,FARBE,.95-.4*u)+enden()},
  {n:'Längen & Spitzen',e:u=>.4*u,k:(u,c)=>{const m=c.min.gesamt-c.min.laengen,q=m+c.min.laengen*klemm(u/.95);return ansatz(1,19,FARBE)+laengen(klemm(u/.6),17,FARBE)+uhr(q/c.min.gesamt,Math.round(q));},m:(u,c)=>haar(c,nachZ(mix(BRAUN.f,HELLER,.8+.2*u),mix(BLASS,HELLER,ab(u,.5,1))))+bahn(NO+4,AN,1,FARBE,.55)+bahn(AN,NU,klemm(u/.6),FARBE,.9)+enden()},
  spuelFarbe(FARBE,HELLER)]};

let nr=0;
window.ghdFarbAblauf=function(o){
  const id='fab'+(nr++),el=(t,p,a)=>{const e=document.createElement(t);Object.assign(e,a||{});p.appendChild(e);return e;};
  const st={t:0,an:false,raf:0,last:0,k:null,hand:false};
  const buehne=el('div',o.box);buehne.style.cssText='border-radius:12px;overflow:hidden;background:'+GRUND;
  const text=el('p',o.box);text.style.cssText='min-height:4.7em;max-width:none';
  const wahl=el('div',o.box,{className:'wahl'}),schritte=el('div',wahl,{className:'knoepfe'});schritte.setAttribute('role','group');schritte.setAttribute('aria-label','Schritt im Ablauf');
  const play=el('button',el('div',o.box),{className:'btn',type:'button'});
  let F,dyn,nah,farbe,erg,film,bilder;
  const dauer=()=>F.s.length*DAUER;
  const bild=(n,extra)=>'<image href="bilder/'+n+'.webp" width="402" height="520" '+(extra||'')+'/>';
  // Kopf mit fertiger Farbe; ein eigenes defs je Verwendung
  function defs(p){const a=F.str?F.str():'';
    return '<defs><clipPath id="'+p+'u">'+poly(UMRISS)+'</clipPath>'+(a?'<clipPath id="'+p+'s">'+a+'</clipPath>':'')+
      '<linearGradient id="'+p+'g" gradientUnits="userSpaceOnUse" x1="0" y1="130" x2="0" y2="400"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="'+p+'m" maskUnits="userSpaceOnUse" x="0" y="0" width="402" height="520"><rect width="402" height="520" fill="url(#'+p+'g)"/></mask>'+
      '<linearGradient id="'+p+'bg" gradientUnits="userSpaceOnUse" x1="0" y1="95" x2="0" y2="140"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="'+p+'b" maskUnits="userSpaceOnUse" x="0" y="0" width="402" height="520"><rect width="402" height="520" fill="url(#'+p+'bg)"/></mask></defs>';}
  const grund=(v,p)=>bild('trend/vorher-'+v)+(F.grundbild?bild('farbe/'+F.grundbild+'-'+v):'')+(F.blass?bild('farbe/heller-back','opacity=".8" mask="url(#'+p+'b)"'):'');
  const voll=()=>F.staerke||1;
  const gefaerbt=(p,a)=>'<g '+(F.str?'clip-path="url(#'+p+'s)"':F.maske?'mask="url(#'+p+'m)"':'')+'>'+bild('farbe/'+F.farbbild+'-'+(F.v||'back'),a||'')+'</g>';
  function aufbau(){
    st.k=o.wahl();F=FILME[st.k];const v=F.v||'back',hat=x=>F.s.some(s=>(s.v||v)===x);
    const s='xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;font-family:Poppins,system-ui,sans-serif" role="img"',name=o.name(st.k).replace(/[&<>"]/g,'');
    buehne.innerHTML='<svg viewBox="0 0 600 480" '+s+' aria-label="Ablauf '+name+': links der Kopf, rechts die Nahansicht">'+defs(id)+'<defs><clipPath id="'+id+'k"><rect width="340" height="480"/></clipPath></defs><rect width="600" height="480" fill="'+GRUND+'"/>'+
      '<g clip-path="url(#'+id+'k)"><g transform="translate(-28,-10) scale(.94)">'+['back','front'].filter(hat).map(x=>'<g data-v="'+x+'">'+grund(x,id)+'</g>').join('')+'<g data-farbe opacity="0">'+gefaerbt(id)+'</g></g><g data-kopf></g></g>'+
      '<path d="M344 16 V464" stroke="#fff" stroke-width="4"/><g data-nah></g></svg>'+
      '<svg viewBox="0 0 600 420" '+s+' aria-label="'+name+': links vorher, rechts nachher">'+defs(id+'e')+'<rect width="600" height="420" fill="'+GRUND+'"/>'+[0,1].map(i=>'<g transform="translate('+(i*304)+',0) scale(.735)">'+grund(v,id+'e')+(i?gefaerbt(id+'e','opacity="'+voll()+'"'):'')+'</g>').join('')+
      '<path d="M300 0 V420" stroke="#fff" stroke-width="6"/><text x="148" y="408" font-size="22" font-weight="600" fill="'+LINIE+'" text-anchor="middle">Vorher</text><text x="452" y="408" font-size="22" font-weight="600" fill="'+LINIE+'" text-anchor="middle">Nachher</text></svg>';
    [film,erg]=buehne.children;dyn=film.querySelector('[data-kopf]');nah=film.querySelector('[data-nah]');farbe=film.querySelector('[data-farbe]');bilder=[...film.querySelectorAll('[data-v]')];
    // gleiche Umrechnung wie das Bild
    dyn.setAttribute('transform','translate(-28,-10) scale(.94)');
    schritte.innerHTML='';[...F.s.map((x,i)=>(i+1)+' · '+x.n),'Ergebnis'].forEach((n,i)=>{const b=el('button',schritte,{type:'button',textContent:n,onclick(){st.t=i*DAUER;start(!reduced&&i<F.s.length);}});b.style.cssText='font-family:Poppins,system-ui;font-size:13px';});
    zeichne();
  }
  function zeichne(){
    const n=F.s.length,fertig=st.t>=dauer()-1e-6,i=Math.min(n-1,Math.floor(st.t/DAUER+1e-6));
    film.style.display=fertig?'none':'block';erg.style.display=fertig?'block':'none';
    if(!fertig){
      // Ohne Bewegung (Einstellung am Gerät): jeden Schritt als fertiges Bild zeigen
      const z=F.s[i],u=reduced?.8:klemm((st.t-i*DAUER)/(DAUER*.94)),c={id:id+'n',h:F.haar,min:o.minuten?o.minuten():null},v=z.v||F.v||'back';
      bilder.forEach(b=>b.setAttribute('display',b.dataset.v===v?'inline':'none'));
      farbe.setAttribute('opacity',f(z.e?z.e(u)*voll()*100:0)/100);
      clip=id+'u';dyn.innerHTML=z.k(u,c);
      nah.innerHTML=z.m(u,c);
    }
    const tx=fertig?'<b>Ergebnis:</b> '+F.erg:'<b>'+(i+1)+' · '+F.s[i].n+':</b> '+String(o.texte(st.k)[i]||'').replace(/[&<>]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[x]);
    if(st.text!==tx){st.text=tx;text.innerHTML=tx;}
    [...schritte.children].forEach((b,j)=>{const an=j===(fertig?n:i);if((b.className==='an')!==an||!b.hasAttribute('aria-pressed')){b.className=an?'an':'';b.setAttribute('aria-pressed',an);}});
    play.textContent=st.an?'Pause':fertig?'Nochmal ansehen':st.t?'Weiter':'Ablauf starten';
  }
  function lauf(jetzt){if(!st.an)return;st.t+=Math.min(.1,Math.max(0,(jetzt-st.last)/1000));st.last=jetzt;if(st.t>=dauer()){st.t=dauer();st.an=false;}zeichne();if(st.an)st.raf=requestAnimationFrame(lauf);}
  function start(an){cancelAnimationFrame(st.raf);st.an=an;st.last=performance.now();if(an)st.raf=requestAnimationFrame(lauf);zeichne();}
  play.onclick=()=>{
    // Ohne Bewegung: Schritt für Schritt weiter
    if(reduced){st.t=st.t>=dauer()-1e-6?0:(Math.floor(st.t/DAUER+1e-6)+1)*DAUER;zeichne();return;}
    if(!st.an&&st.t>=dauer()-1e-6)st.t=0;start(!st.an);};
  // Startet, sobald der Film im Bild ist, und hält an, wenn man wegscrollt
  let sichtbar=false;
  if(!reduced&&'IntersectionObserver' in window)new IntersectionObserver(e=>{const x=e[e.length-1];sichtbar=x.intersectionRatio>=.6;
    if(sichtbar&&!st.t&&!st.an)start(true);else if(!x.isIntersecting&&st.an)start(false);},{threshold:[0,.6]}).observe(buehne);
  aufbau();
  return {neu(){if(st.k===o.wahl())return;cancelAnimationFrame(st.raf);st.t=0;st.an=false;aufbau();if(sichtbar&&!reduced)start(true);},texte(){zeichne();},
    /* für die Prüfung */ zeige(s,u){start(false);st.t=(s+u*.94)*DAUER;zeichne();},anzahl:()=>F.s.length};
};
window.ghdFarbAblauf.szenen=k=>FILME[k].s.length;
})();
