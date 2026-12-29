/* Ablauf als kleiner Film im Farblabor: Färben (Teil 8) und Strähnen (Teil 11).
   Gleiche Bedienung wie der Ablauf in der Schnittwerkstatt: Starten, Pause, Schritte antippen, am Ende das Ergebnis.
   Jeder Schritt besteht aus Einstellungen wie bei einem Video: Kopf von hinten, von der Seite, von vorne und Nahaufnahme.
   Die Texte der Schritte kommen von der Seite (SD_TECH.ablauf bzw. AR in farblabor.html) – hier stehen nur Kurzname und Bild.
   Reihenfolge und Anzahl der Schritte hier müssen zu diesen Texten passen.
   Bilder: dutt-* = Haar hochgesteckt, lang-* = Haar offen; bilder/farbe/*.webp enthält nur das Haar in einer anderen Farbe.

   ghdFarbAblauf({box, wahl() → Schlüssel, texte(k) → [Text je Schritt], name(k), minuten() → {gesamt,vorlauf,laengen}}) → {neu(), texte()} */
(function(){
'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const f=n=>(+n).toFixed(1), klemm=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), weich=v=>v*v*(3-2*v);
const ab=(u,a,b)=>weich(klemm((u-a)/(b-a))), zw=(a,b,t)=>a+(b-a)*t;
const zufall=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x);};   // immer gleich, damit nichts flackert
const FARBE='#C49E6A',TIEF='#42281E',CREME='#ECE4D2';
const TINTE='#2B1A13',LINIE='#211D17',GOLD='#896C32',GRUND='#F0F1ED',HAUT='#F6CDAA',ROT='#C8312B';

/* ── Bilder ── [Datei, Ansicht]; die Reihenfolge ist die Reihenfolge im Bild */
const DATEI={'dutt-back':'hochsteck-baukasten/hinten-dutt','dutt-side':'hochsteck-baukasten/s-glatt-dutt','dutt-front':'hochstecken-baukasten/v-mitte-dutt','lang-back':'trend/vorher-back','lang-front':'trend/vorher-front'};
const LAGE={'dutt-back':'','dutt-side':'','dutt-front':'','lang-back':'translate(-1,42) scale(1,.86)','lang-front':'translate(-1,-14)'};
const ansicht=n=>n.split('-').slice(0,2).join('-');
const bild=n=>{const o=n.replace(/#.*/,''),v=ansicht(o),lang=v[0]==='l';return '<g'+(LAGE[v]?' transform="'+LAGE[v]+'"':'')+'><image href="bilder/'+(DATEI[o]||'farbe/'+o)+'.webp" width="'+(lang?402:400)+'" height="'+(lang?520:540)+'"/></g>';};
const pts=p=>p.map(q=>f(q[0])+','+f(q[1])).join(' ');
const pfad=p=>'M'+p.map(q=>f(q[0])+' '+f(q[1])).join('L');

/* ── Hinterkopf mit hochgestecktem Haar: Scheitel folgen der Kopfrundung, zur Mitte schräg ── */
const HB=[[130,104],[140,108],[180,115],[220,112],[260,98],[300,77],[340,47],[360,44]];
const hb=y=>{if(y<=130)return 104;for(let i=1;i<HB.length;i++)if(y<=HB[i][0]){const a=HB[i-1],b=HB[i];return zw(a[1],b[1],(y-a[0])/(b[0]-a[0]));}return 44;};
const REIHEN=[322,290,258,226,194,162];
const bogen=(y,von=-1,bis=1,v=15)=>[...Array(13)].map((_,i)=>{const s=zw(von,bis,i/12);return [200+s*hb(y-v*s*s),y-v*Math.abs(s)**1.5];});
// Scheitel: helle Haut zwischen dunklen Rändern, zieht sich mit p auf
const scheitel=(p,q=1,b=3)=>{if(q<=0)return '';const d=pfad(p),s='" pathLength="1" fill="none" stroke-linecap="round" stroke-dasharray="'+f(q*100)/100+' 2" ';return '<path d="'+d+s+'stroke="'+TINTE+'" stroke-width="'+(b+3)+'" opacity=".75"/><path d="'+d+s+'stroke="'+HAUT+'" stroke-width="'+b+'"/>';};
const pille=(x,y,t,o)=>{const w=t.length*9.4+22;return '<g opacity="'+f(o==null?1:o)+'"><rect x="'+f(x-w/2)+'" y="'+(y-15)+'" width="'+f(w)+'" height="30" rx="15" fill="#fff"/><text x="'+x+'" y="'+(y+6)+'" font-size="16" font-weight="600" fill="'+LINIE+'" text-anchor="middle">'+t+'</text></g>';};

/* Gefaltete Folie: hängt mit der Oberkante a–b im Scheitel und fällt nach unten; n = Startwert für die Knicke */
function folie(a,b,l,n,o,sch){if(o<.1)return '';const q=weich(klemm(o*1.15)),L=l*q,dx=b[0]-a[0],dy=b[1]-a[1],w=Math.hypot(dx,dy),j=zufall(n)*4-2,s=sch||0;
  const P=(t,v)=>[a[0]+dx*t+(t-.5)*w*.07*v+(j+s)*v,a[1]+dy*t+L*v+Math.sin(t*Math.PI)*L*.06*v],F=p=>f(p[0])+' '+f(p[1]);
  const m=P(.5,0),rand='M'+F(a)+' Q'+F([m[0],m[1]+2])+' '+F(b)+' L'+F(P(1,1))+' Q'+F(P(.5,1.05))+' '+F(P(0,1))+'Z';let h='<path d="'+rand+'" fill="#000" opacity=".22" transform="translate(2,4)"/><path d="'+rand+'" fill="url(#ID-silber)" stroke="#6F716F" stroke-width="1.6" stroke-linejoin="round"/>';
  for(let i=0;i<7;i++){const t=.08+.84*zufall(n+i*3.1),v=.1+.7*zufall(n+i*5.7),t2=klemm(t+(zufall(n+i*7.3)-.5)*.3,.04,.96),v2=klemm(v+.12+.25*zufall(n+i*2.9),0,.95);h+='<path d="M'+F(P(t,v))+' L'+F(P(t2,v2))+'" stroke="'+(i%2?'#fff':'#8D908E')+'" stroke-width="'+(i%2?1.8:1)+'" opacity=".75" stroke-linecap="round"/>';}
  return h+'<path d="M'+F(P(.03,.9))+' Q'+F(P(.5,.95))+' '+F(P(.97,.9))+'" stroke="#fff" stroke-width="1.6" fill="none" opacity=".9"/>';}
// Reihen vom Nacken nach oben, p 0–1; fein: mehr und schmalere Folien (Babylights)
function folienHinten(p,fein){let h='';const T=fein?[-.93,-.56,-.2,.2,.56,.93]:null,R=fein?[326,304,282,260,238,216,194,172,152]:REIHEN;let n=0;const all=[];
  R.forEach((y,r)=>{const t=y>296?[-.9,0,.9]:T||[-.93,-.33,.33,.93];for(let i=1;i<t.length;i++)all.push([y,t[i-1]+.02,t[i]-.02,r]);});
  all.forEach(([y,a,b],i)=>{const o=klemm(p*all.length-i),B=bogen(y,a,b);h+=folie(B[0],B[12],fein?42:58,++n*1.7,o,(a+b)*3);});return h;}
const SEITE=[[[122,226],[206,216]],[[112,198],[174,190]],[[176,190],[236,180]],[[106,168],[178,156]],[[181,156],[254,142]],[[108,140],[190,126]],[[194,125],[284,112]],[[192,98],[262,92]]];
const HINTENRAND=[[104,300],[90,272],[80,244],[74,216],[72,188],[76,160]];
const folienSeite=(p,von=0)=>HINTENRAND.map(([x,y],i)=>folie([x,y-3],[x+32,y+3],52,60+i,1,-4)).join('')+SEITE.map(([a,b],i)=>folie(a,b,60,30+i,klemm(zw(von,SEITE.length,p)-i),2)).join('');
/* Heruntergelassene Partie unter dem Scheitel y: oben schmal wie der Kopf, unten weiter */
const partieBreite=(y,q)=>zw(Math.max(hb(y),58),lb(q)+4,ab(q,y,y>270?452:y+46));
const partie=(y,oben=0,unten=540,v=15)=>{const B=bogen(y,-1,1,v).map(([x,z])=>[x,z+oben]),e=B[0],r=[],l=[];
  for(let i=1;i<=10;i++){const q=zw(y+oben,unten,i/10),w=partieBreite(y,q);r.push([200+w,q]);l.unshift([200-w,q]);}return unten<=y+oben?[[0,0],[0,0],[0,0]]:B.concat(r,l,[e]);};
const partieRand=(y,v)=>{if(y<=270)return '';const p=partie(y,0,384,v),n=13;return '<path d="'+pfad(p.slice(n-1,n+10))+'M'+pfad(p.slice(n+10)).slice(1)+'" fill="none" stroke="'+TINTE+'" stroke-width="2.4" stroke-linecap="round"/>';};
// Fläche, die am Hinterkopf schon bestrichen ist: Reihe r, darin bis xf (−1…1)
function flaeche(p){const n=REIHEN.length+1,q=klemm(p)*n,r=Math.min(n-1,Math.floor(q)),x=-1+2*(q-r),Y=i=>i<0?365:i>=REIHEN.length?132:REIHEN[i];
  const neu=bogen(Y(r),-1.15,Math.max(-1.14,x*1.15)),alt=r?bogen(Y(r-1),Math.max(-1.14,x*1.15),1.15):[[neu[12][0],365],[320,365]];
  return {p:neu.concat(alt,[[330,400],[70,400]]),y:Y(r),x:neu[12],r};}
const DUTT=[...Array(24)].map((_,i)=>{const a=i/24*2*Math.PI;return [200+88*Math.cos(a),66+70*Math.sin(a)];});
const pinsel=(x,y,g=1,dreh=28,c=LINIE)=>'<g transform="translate('+f(x)+','+f(y)+') rotate('+dreh+') scale('+g+')" stroke-linejoin="round"><path d="M-13 -2 Q-8 7 0 6 Q8 7 13 -2 L11 -30 H-11Z" fill="'+c+'" stroke="'+LINIE+'" stroke-width="1.5"/><path d="M-7 -4 V-26 M0 -1 V-26 M7 -4 V-26" stroke="#fff" stroke-opacity=".25"/><path d="M-12 -30 H12 L8 -54 H-8Z" fill="'+GOLD+'" stroke="'+LINIE+'" stroke-width="1.5"/><path d="M-6 -54 H6 L4 -170 Q0 -178 -4 -170Z" fill="'+GOLD+'" stroke="'+LINIE+'" stroke-width="1.5"/></g>';
const uhr=(p,min)=>{const a=p*2*Math.PI,x=350+24*Math.sin(a),y=50-24*Math.cos(a);return '<circle cx="350" cy="50" r="31" fill="#fff" stroke="'+LINIE+'" stroke-width="2.5"/>'+(p>=.999?'<circle cx="350" cy="50" r="24" fill="'+FARBE+'"/>':'<path d="M350 50 V26 A24 24 0 '+(p>.5?1:0)+' 1 '+f(x)+' '+f(y)+'Z" fill="'+FARBE+'"/>')+'<path d="M350 50 L'+f(x)+' '+f(y)+'" stroke="'+LINIE+'" stroke-width="3" stroke-linecap="round"/>'+(min!=null?pille(350,102,min+' Min'):'');};
const wasser=(u,o)=>[...Array(16)].map((_,i)=>{const t=(u*2.4+zufall(i))%1,x=70+260*zufall(i+40),y=20+400*t;return '<path d="M'+f(x)+' '+f(y)+' q-8 14 0 20 q8 -6 0 -20" fill="#2D62B3" opacity="'+f(.8*o*Math.sin(Math.PI*t))+'"/>';}).join('');

/* ── Nahaufnahme ── die Kamera fährt an eine heruntergelassene Partie heran (Scheitel bei NY); alles aus denselben Haarbildern */
const NY=286, NU=496, KAM=[1.32,200,342];
const LB=[[41,14],[60,62],[80,81],[115,99],[150,109],[185,115],[220,119],[255,123],[290,127],[325,133],[507,134]];
const lb=y=>{const q=(y-42)/.86;for(let i=1;i<LB.length;i++)if(q<=LB[i][0]){const a=LB[i-1],b=LB[i];return zw(a[1],b[1],klemm((q-a[0])/(b[0]-a[0])));}return 134;};
const sx=(s,y)=>199+s*lb(y);
// Ausschnitt „bis hierher gestrichen“: Bahnen von links nach rechts, die aktuelle Bahn von oben nach unten
function gestrichen(p,n,o0,o1=NU){const q=klemm(p)*n,i=Math.min(n-1,Math.floor(q)),r=q-i,s0=-1.08+2.16*i/n,s1=-1.08+2.16*(i+1)/n,O=s=>NY-15*Math.abs(klemm(s,-1,1)*lb(NY)/hb(NY))**1.5+o0,U=zw(O((s0+s1)/2),o1,r),l=[];
  const seite=(s,a,b)=>[...Array(7)].map((_,j)=>{const y=zw(a,b,j/6);return [sx(s,y),y];}),oben=(a,b)=>[...Array(7)].map((_,j)=>{const s=zw(a,b,j/6);return [sx(s,O(s)),O(s)];});
  return {p:p>=1?oben(-1.08,1.08).concat(seite(1.08,O(1),o1+8),seite(-1.08,o1+8,O(-1))):l.concat(oben(-1.08,s1),seite(s1,O(s1),U),seite(s0,U,o1+8),seite(-1.08,o1+8,O(-1))),x:sx((s0+s1)/2,U),y:U,r};}
const schnitt=(a,b)=>a.map(([x,y])=>{const w=partieBreite(NY,y);return [klemm(x,200-w,200+w),y];}); // nie breiter als die Partie
const kamm=(x,y)=>'<g transform="translate('+f(x)+','+f(y)+') rotate(-5) scale(.8)" stroke="#fff" stroke-width=".8"><path d="M0 0 L150 -5 V5Z" fill="'+LINIE+'"/><path d="M148 -12 Q220 -16 330 -12 V8 H148Z" fill="'+LINIE+'"/><path d="'+[...Array(24)].map((_,i)=>'M'+(154+i*7)+' 6 V44').join(' ')+'" stroke="'+LINIE+'" stroke-width="3"/></g>';
const knicke=(n,x0,x1,y0,y1,k)=>{let h='';for(let i=0;i<n;i++){const x=zw(x0,x1,zufall(i+k)),y=zw(y0,y1,zufall(i+k+40)),x2=klemm(x+46*(zufall(i+k+9)-.5),x0,x1),y2=Math.min(y1,y+10+32*zufall(i+k+20));h+='<path d="M'+f(x)+' '+f(y)+' L'+f(x2)+' '+f(y2)+'" stroke="'+(i%2?'#fff':'#8D908E')+'" stroke-width="'+(i%2?1.9:1)+'" opacity=".75" stroke-linecap="round"/>';}return h;};
const FR='fill="url(#ID-silber)" stroke="#6F716F" stroke-width="1.6" stroke-linejoin="round"';
// offene Folie unter den Strähnen: schiebt sich von unten ein (o), beim Falten (v) wandert die Unterkante nach oben
const faltY=v=>zw(506,406,weich(v));
function folieOffen(o,v){if(o<=0)return '';const B=bogen(NY).map(([x,y])=>[x,y+7+(1-weich(o))*230]),u=faltY(v),w=partieBreite(NY,u)+5,a=B[0],b=B[12];
  return '<path d="'+pfad(B)+' L'+f(200+w)+' '+f(u)+' Q200 '+f(u+8)+' '+f(200-w)+' '+f(u)+'Z" '+FR+'/>'+knicke(26,200-hb(NY)+6,200+hb(NY)-6,a[1]+22,u-10,3);}
function folieZu(v){if(v<=0)return '';const u=faltY(v),o=u-(506-u),w=partieBreite(NY,u)+5,w2=partieBreite(NY,Math.max(NY+20,o))+6,d='M'+f(200-w2)+' '+f(o)+' Q200 '+f(o+8)+' '+f(200+w2)+' '+f(o)+' L'+f(200+w)+' '+f(u)+' Q200 '+f(u+8)+' '+f(200-w)+' '+f(u)+'Z';
  return '<path d="'+d+'" fill="#000" opacity=".2" transform="translate(0,5)"/><path d="'+d+'" '+FR+'/>'+(u-o>26?knicke(14,200-w2+10,200+w2-10,o+12,u-8,77):'');}
/* Strähnen auf der Folie. S: {m Bildname, n Bahnen, p Produktbild, pf Pinselfarbe}; z: weben, folie, streich, falten (0–1), farben [[Bild,Deckkraft]], produkt */
function straehnenNah(S,g,z){const G0=g?[['dutt-back-'+g,1]]:[],w=z.weben==null?1:z.weben,webt=w>0&&w<1,v=z.falten||0,u=v>0?faltY(v)+2:NU+6,L='lang-back-'+S.m+'-';
  const P=(o,x)=>partie(NY,o,Math.min(x||540,v>0?u:540)),s0=1.08-2.16*w;
  const l=G0.concat([['lang-back-'+(g||'braun'),1,partie(NY,0,v>0?u-2:540)]]);
  const web=P(1).map(([x,y])=>[Math.max(x,sx(s0,y)),y]);l.push([L+S.hoch,w>0?1:0,web]);
  (z.farben||[]).forEach(([n,o])=>l.push([n[0]==='-'?L+n.slice(1):n,o,P(9)]));
  let v2='';if(z.streich>0){const q=gestrichen(z.streich,S.n,8,Math.min(NU,u));l.push([L+S.p,z.produkt==null?1:z.produkt,q.p.map(([x,y])=>[klemm(x,200-partieBreite(NY,y),200+partieBreite(NY,y)),Math.min(y,v>0?u:540)])]);if(z.streich<1)v2=pinsel(q.x,q.y,.72,28,S.pf);}
  return {b:'dutt-back',l,m:folieOffen(z.folie||0,v),w:scheitel(bogen(NY),1,2.4)+(v>0?'':partieRand(NY))+(webt?kamm(sx(s0,346)-6,346):'')+v2+folieZu(v),k:KAM};}
// Farben beim Aufhellen: weich von Bild zu Bild überblenden
const stufen=(namen,t)=>{const x=klemm(t)*(namen.length-1),i=Math.min(namen.length-2,Math.floor(x));return [[namen[i],1],[namen[i+1],x-i]];};
/* ganze Partie färben. haar: [[Bild,Deckkraft,oben,unten]], produkte: [[Bild,Deckkraft,p,oben,unten]] */
const RAND=34; // Ansatz in der Nahaufnahme
const band=(a,b,s=1)=>s<=-1?leer:bogen(NY,-1,s).map(([x,y])=>[x,y+a]).concat(bogen(NY,s,-1).map(([x,y])=>[x,y+b]));
function farbNah(basis,haar,produkte,pf,kopf){const l=kopf||[];if(basis)l.push(['dutt-back-'+basis,1]);l.push(['lang-back-'+(basis||'braun'),1,partie(NY)]);let v='';
  haar.forEach(([n,o,a,b])=>l.push(['lang-back-'+n,o,b?band(a,b):partie(NY,a||0)]));
  produkte.forEach(([n,o,p,a,b])=>{if(p<=0)return;if(b){const s=-1+2*p,e=bogen(NY,-1,s)[12];l.push(['lang-back-'+n,o,band(a,b,s)]);if(p<1&&pf)v=pinsel(e[0],e[1]+zw(a,b,.5+.4*Math.sin(p*40)),.72,28,pf);return;}
    const q=gestrichen(p,7,a);l.push(['lang-back-'+n,o,schnitt(q.p)]);if(p<1&&pf)v=pinsel(q.x,q.y,.72,28,pf);});
  return {b:'dutt-back',l,w:scheitel(bogen(NY),1,2.4)+partieRand(NY)+v,k:KAM};}

/* ── Einstellungen (Shots) ── {d Sekunden, f(u,c) → {b Grundbild, l [[Bild,Deckkraft,Ausschnitt]], v Zeichnung}} */
const Z=(d,fn)=>({d,f:fn}), leer=[[0,0],[0,0],[0,0]];
const G=(g,name)=>g?[[name+'-'+g,1]]:[];                    // Haar der Kundin, wenn es nicht das Braun der Bilder ist
// Abteilen: Mittelscheitel, von Ohr zu Ohr, hochstecken, Nackenpartie bleibt unten
const abteilen=g=>[Z(2.2,u=>({b:'lang-back',l:G(g,'lang-back'),v:scheitel([...Array(9)].map((_,i)=>[200,80+i*34]),ab(u,.1,.8),3)})),
  Z(2.2,u=>({b:'dutt-side',l:G(g,'dutt-side'),v:scheitel([[196,84],[188,112],[181,142],[175,172],[171,202],[168,226]],ab(u,.1,.7),3.5)+pille(275,60,'vorne',ab(u,.6,.8))+pille(105,370,'hinten',ab(u,.6,.8))})),
  Z(2.4,u=>({b:'dutt-back',l:G(g,'dutt-back'),v:scheitel([[200,136],[200,190],[200,250],[200,334]],ab(u,.05,.45),3.5)+scheitel(bogen(290),ab(u,.45,.8),3.5)+pille(200,400,'Hier beginnst du: Nacken',ab(u,.75,.9))}))];
const plus=(r,v)=>{r.v=(r.v||'')+v;return r;};
// Kamera fährt vom ganzen Kopf an die Partie heran
const fahrt=(r,p)=>{const q=weich(klemm(p));r.k=[zw(1,KAM[0],q),200,zw(242,KAM[2],q)];return r;};
const weben=(S,g,mitFolie)=>[Z(2,u=>fahrt({b:'dutt-back',l:G(g,'dutt-back').concat([['lang-back-'+(g||'braun'),ab(u,.3,.6),partie(NY)]]),w:scheitel(bogen(NY),ab(u,0,.3),2.4)+(u>.3?'<g opacity="'+f(ab(u,.3,.6))+'">'+partieRand(NY)+'</g>':'')},(u-.5)/.5)),
  Z(4.6,u=>straehnenNah(S,g,mitFolie?{weben:ab(u,.03,.58),folie:ab(u,.66,.95)}:{weben:ab(u,.03,.82)}))];
const streichen=(S,g,schon)=>Z(6.4,u=>straehnenNah(S,g,{folie:schon?1:ab(u,0,.16),streich:klemm((u-.18)/.55),falten:ab(u,.78,.97)}));
const hintenFolien=(d,g,fein,a=0,b=1)=>Z(d,u=>({b:'dutt-back',l:G(g,'dutt-back'),v:folienHinten(zw(a,b,klemm(u/.94)),fein)+pille(200,452,u<.3?'Nacken':'Hinterkopf')}));
const seiteFolien=(d,g)=>Z(d,u=>({b:'dutt-side',l:G(g,'dutt-side'),w:folienSeite(klemm(u/.94)),v:pille(200,452,u<.6?'Seiten':'Oberkopf & Vorderkopf')}));
const alleReihen=(g,fein)=>[hintenFolien(4.6,g,fein),seiteFolien(4.6,g)];
const einwirken=(S,g,farben)=>[Z(2.2,u=>({b:'dutt-back',l:G(g,'dutt-back'),w:folienHinten(1,S.n>9),v:uhr(.35*u)})),
  Z(5.2,u=>plus(straehnenNah(S,g,{folie:1,streich:1,falten:1-ab(u,.02,.16)+ab(u,.88,.99),farben:stufen(farben,(u-.14)/.66),produkt:.95-.75*ab(u,.1,.5)}),uhr(.35+.65*klemm(u/.86))))];
const spuelen=(S,g,von,nach,ziel)=>[Z(3,u=>plus(straehnenNah(S,g,{farben:von===nach?[[von,1]]:[[von,1],[nach,ab(u,.4,.9)]],streich:1,produkt:.2*(1-ab(u,.05,.4))}),wasser(u,1-ab(u,.7,.95)))),
  Z(2.6,u=>({b:'lang-back',l:G(g,'lang-back').concat([[ziel,ab(u,.1,.6)]])}))];
const PH=(a,b,t)=>({foto:[a,b],unter:t||['Vorher','Nachher']});
const S_FOLIE={m:'folie',n:9,hoch:'hell',p:'creme',pf:CREME},S_BABY={m:'baby',n:12,hoch:'hell',p:'creme',pf:CREME},S_LOW={m:'low',n:9,hoch:'blondhell',p:'tief',pf:TIEF};
const HOCH=['-hell','-c1','-c2','-c3'];
const V=40;                                                 // V-Abteilung bei der Balayage
const balNah=(l,v)=>({b:'dutt-back',l:[['lang-back-braun',1,partie(NY)]].concat(l),w:scheitel(bogen(NY),1,2.4)+partieRand(NY)+(v||''),k:KAM});
const vPartie=(y,o,cr)=>[['lang-back-braun',o,partie(y,0,540,V)],['lang-back-bal-creme',cr,partie(y,0,540,V)]];
const FILME={
 folie:{erg:'Klar sichtbare helle Strähnen vom Ansatz bis in die Spitzen, gleichmäßig verteilt.',ende:PH('foto-vorher','foto-folie-mittel'),s:[
  {n:'Abteilen',z:abteilen()},{n:'Abweben',z:weben(S_FOLIE)},{n:'Folie & Aufheller',z:[streichen(S_FOLIE)]},{n:'Reihe für Reihe',z:alleReihen()},
  {n:'Einwirken',z:einwirken(S_FOLIE,'',HOCH)},{n:'Ausspülen',z:spuelen(S_FOLIE,'','-c3','lang-back-folie','lang-back-folie')}]},
 baby:{erg:'Viele hauchfeine Strähnen, nur wenig heller: wie von der Sonne aufgehellt.',ende:PH('foto-vorher','foto-baby'),s:[
  {n:'Dünn abteilen',z:[abteilen()[1],Z(4,u=>({b:'dutt-back',l:[],v:[326,304,282,260,238,216,194,172,152].map((y,i)=>scheitel(bogen(y),ab(u,i*.1,.12+i*.1),2)).join('')+pille(200,452,'sehr dünne Abteilungen')}))]},
  {n:'Fein abweben',z:weben(S_BABY)},{n:'Viele Folien',z:[streichen(S_BABY)].concat(alleReihen('',true))},
  {n:'Wenig heller',z:[Z(4.4,u=>plus(straehnenNah(S_BABY,'',{folie:1,farben:[['lang-back-baby',.75*ab(u,.2,.75)]]}),pille(200,40,u<.45?'Naturhaar':'1–2 Stufen heller')))]},
  {n:'Einwirken',z:einwirken(S_BABY,'',HOCH.slice(0,3))},{n:'Ausspülen',z:spuelen(S_BABY,'','-c2','lang-back-baby','lang-back-baby')}]},
 balayage:{erg:'Oben natürlich, nach unten immer heller. Der Übergang am Ansatz läuft weich aus.',ende:PH('foto-vorher','foto-balayage'),s:[
  {n:'Abteilen',z:[abteilen()[0],Z(4,u=>({b:'dutt-back',l:[],v:scheitel([[200,136],[200,200],[200,334]],ab(u,0,.25),3)+[318,274,230,186].map((y,i)=>scheitel(bogen(y,-1,1,V),ab(u,.25+i*.15,.42+i*.15),3)).join('')+pille(200,452,'V-Abteilungen')}))]},
  {n:'Freihand',z:[Z(1.8,u=>fahrt({b:'dutt-back',l:[['lang-back-braun',ab(u,.1,.4),partie(NY)]],w:scheitel(bogen(NY),1,2.4)+(u>.4?partieRand(NY):'')},(u-.4)/.6)),
    Z(5.6,u=>{const q=gestrichen(klemm((u-.04)/.9),9,44);return balNah([['lang-back-balp-creme',.95,schnitt(q.p)]],u<.93?pinsel(q.x,q.y,.72,28,CREME):'');})]},
  {n:'Unten mehr',z:[Z(3.4,u=>plus(balNah([['lang-back-balp-creme',1,partie(NY)]]),pille(200,176,'oben wenig',ab(u,.1,.25))+pille(200,404,'unten viel',ab(u,.45,.6)))),
    Z(4,u=>{const y=[262,230,198,166][Math.min(3,Math.floor(u*4))],q=u*4%1,vor=y+32>262?NY:y+32;return {b:'dutt-back',l:[['lang-back-braun#alt',1,partie(vor)],['lang-back-bal-creme#alt',1,partie(vor)]].concat(vPartie(y,ab(q,0,.2),ab(q,.25,.9))),w:scheitel(bogen(y,-1,1,V),1,3)};})]},
  {n:'Spitzen & Kontur',z:[Z(4,u=>{const y=zw(90,470,klemm(u/.85));return {b:'lang-front',l:[['lang-front-face-creme',1,[[0,0],[400,0],[400,y],[0,y]]]],v:u<.85?pinsel(gx(y),y,.9,-28,CREME):''};})]},
  {n:'Einwirken',z:[Z(2.2,u=>({b:'lang-back',l:[['lang-back-bal-creme',1]],v:uhr(.35*u)})),Z(4.6,u=>plus(balNah(stufen(['creme','c1','c2','c3'],(u-.08)/.75).map(([n,o])=>['lang-back-balp-'+n,o,partie(NY)])),uhr(.35+.65*klemm(u/.9))))]},
  {n:'Ausspülen',z:[Z(2.8,u=>plus(balNah([['lang-back-balp-c3',1,partie(NY)],['lang-back-balp-blond',ab(u,.4,.9),partie(NY)]]),wasser(u,1-ab(u,.7,.95)))),Z(2.6,u=>({b:'lang-back',l:[['lang-back-balayage',ab(u,.1,.6)]]}))]}]},
 face:{erg:'Das Helle sitzt vorne rund ums Gesicht, von hinten sieht man es kaum.',ende:PH('foto-face-vorne','foto-face-hinten',['Vorne','Hinten']),s:[
  {n:'Partie abteilen',z:[Z(3.8,u=>({b:'dutt-front',l:[],v:kontur(1,ab(u,.1,.8))}))]},
  {n:'Breite wählen',z:[Z(4.4,u=>({b:'dutt-front',l:[],v:kontur(1+.55*Math.sin(u*Math.PI*2),1)+pille(200,452,Math.sin(u*Math.PI*2)>0?'breit: kräftiger Effekt':'schmal: zarter Effekt')}))]},
  {n:'Aufheller',z:[Z(6,u=>gesichtNah({folie:ab(u,.04,.24),streich:klemm((u-.26)/.46),falten:ab(u,.78,.97)})),vorneFolien(2.6)]},
  {n:'Rest bleibt natur',z:[vorneFolien(1.8,true),Z(2.4,u=>({b:'dutt-back',l:[],v:pille(200,452,'bleibt natur',ab(u,.1,.3))}))]},
  {n:'Einwirken',z:[Z(2.2,u=>plus(vorneFolien(1,true).f(u),uhr(.35*u))),Z(4.8,u=>plus(gesichtNah({folie:1,streich:1,falten:1-ab(u,.02,.16)+ab(u,.88,.99),farben:stufen(['face-hell','face-c1','face-c2','face-c3'],(u-.14)/.66),produkt:.95-.75*ab(u,.1,.5)}),uhr(.35+.65*klemm(u/.86))))]},
  {n:'Ausspülen',z:[Z(3,u=>({b:'lang-front',l:[['lang-front-face-c3',1],['lang-front-face',ab(u,.4,.9)]],v:wasser(u,1-ab(u,.7,.95))})),Z(2,u=>({b:'lang-front',l:[['lang-front-face',1]]}))]}]},
 low:{erg:'Dunklere Strähnen zwischen den hellen Partien: Das Haar bekommt Tiefe.',ende:{bild:[['lang-back','lang-back-blond'],['lang-back','lang-back-blond','lang-back-low']],unter:['Vorher','Nachher']},s:[
  {n:'Abteilen',z:abteilen('blond')},{n:'Abweben & Folie',z:weben(S_LOW,'blond',true)},{n:'Dunklere Farbe',z:[streichen(S_LOW,'blond',true)]},{n:'Verteilen',z:alleReihen('blond')},
  {n:'Einwirken',z:einwirken(S_LOW,'blond',['-blondhell','lang-back-low'])},{n:'Ausspülen',z:spuelen(S_LOW,'blond','lang-back-low','lang-back-low','lang-back-low')}]}
};
// Konturpartie rund ums Gesicht: Scheitel hinter dem Haaransatz, b = Breite
const spiegel=([x,y])=>[400-x,y];
function kontur(b,p){const l=[[197,112-22*b],[170,116-22*b],[140,128-20*b],[118,152-18*b],[108-13*b,184-8*b],[105-14*b,214]];return scheitel(l,p,3)+scheitel(l.map(spiegel),p,3);}

// linke Konturpartie von vorne (Bild lang-front), Folie dahinter
const GK=[1.45,150,262],gx=y=>zw(146,110,ab(y,80,170))+8*ab(y,310,450),GP=[[40,0],[190,0],[190,112],[150,172],[136,280],[150,480],[40,480]];
const gFolie=(a,b)=>'M84 '+f(a+16)+' Q112 '+f(a+4)+' 142 '+f(a)+' L146 '+f(b)+' Q112 '+f(b+6)+' 78 '+f(b)+'Z';
const gZu=(a,b,n)=>'<path d="'+gFolie(a,b)+'" fill="#000" opacity=".2" transform="translate(0,4)"/><path d="'+gFolie(a,b)+'" '+FR+'/>'+(b-a>30?knicke(9,88,138,a+20,b-8,n):'');
function gesichtNah(z){const v=z.falten||0,u=v>0?zw(456,300,weich(v)):456,o=weich(z.folie||0),k=GP.map(([x,y])=>[x,Math.min(y,u)]),l=[['lang-front-face-hell',o,k]],y=zw(95,u,klemm(z.streich||0));
  (z.farben||[]).forEach(([n,q])=>l.push(['lang-front-'+n,q,k]));if(z.streich>0)l.push(['lang-front-face-creme',z.produkt==null?1:z.produkt,GP.map(([x,q])=>[x,Math.min(q,y)])]);
  return {b:'lang-front',l,m:o>0?'<g opacity="'+f(Math.min(1,o*3))+'"><path d="'+gFolie(zw(330,112,o),u)+'" '+FR+'/>'+knicke(13,86,138,zw(350,136,o),u-8,13)+'</g>':'',
    w:(z.streich>0&&z.streich<1?pinsel(gx(y)+10,y,.7,-30,CREME):'')+(v>0?gZu(u-(456-u),u,33):''),k:GK};}
// beide Seiten fertig eingepackt
function vorneFolien(d,fest){return Z(d,u=>{const h='<g transform="translate(-10,0)">'+gZu(118,300,33)+'</g>',p=fest?1:klemm(u/.7);return {b:'lang-front',l:[],w:(p>.1?h:'')+'<g opacity="'+f(ab(p,.5,.75))+'" transform="translate(400,0) scale(-1,1)">'+h+'</g>'};});}

/* ── Färben ── */
// Ansatz am Kopf: Scheitel für Scheitel, hinten → Seiten → vorne. vor: Farbe, die das Haar schon hat; natur: Nachwuchs am Scheitel
function kopfAnsatz(farbe,vor,natur){const A=n=>vor?[[n+'-'+vor,1]]:[];
  return [Z(4.6,u=>{const q=flaeche(klemm(u/.95)),y=REIHEN[Math.min(5,q.r)];return {b:'dutt-back',l:A('dutt-back').concat(natur?[['dutt-back-braun',.9,bogen(y+3,-1,1).concat(bogen(y-17,1,-1))]]:[],[['dutt-back-'+farbe,.95,q.p]]),v:(q.r<6?scheitel(bogen(q.y),1,3):'')+pinsel(q.x[0],q.x[1]+8,.8,28,farbe==='tief'?TIEF:FARBE)+pille(200,452,u<.3?'Nacken':'Hinterkopf')};}),
   Z(2.6,u=>{const y=zw(345,60,klemm(u/.92));return {b:'dutt-side',l:A('dutt-side').concat([['dutt-side-'+farbe,.95,[[30,400],[30,Math.max(y,132)],[182,Math.max(y+8,126)],[186,Math.max(y+8,70)],[340,y-8],[340,400]]]]),v:(u<.92?pinsel(zw(130,230,(u*4)%1),y+8,.8,28,farbe==='tief'?TIEF:FARBE):'')+pille(200,452,'Seiten')};}),
   Z(2.4,u=>{const y=zw(250,60,klemm(u/.9));return {b:'dutt-front',l:A('dutt-front').concat([['dutt-front-'+farbe,.95,[[60,300],[60,y+20],[128,Math.max(y,78)],[200,Math.max(y-6,58)],[272,Math.max(y,78)],[340,y+20],[340,300]]]]),v:(u<.9?pinsel(zw(120,190,u),Math.max(y,80)+10,.8,28,farbe==='tief'?TIEF:FARBE):'')+pille(200,452,'Oberkopf & Vorderkopf zuletzt')};})];}
// Längen am Kopf: Partie für Partie herunterlassen und einstreichen; frei = Abstand zum Ansatz
const kopfLaengen=(farbe,frei)=>Z(5.4,u=>{const R=[258,222,186,150],i=Math.min(3,Math.floor(u*4)),q=u>=1?1:u*4%1,y=R[i],B=y+frei;return {b:'dutt-back',l:[['lang-back-braun',i?1:ab(q,0,.25),partie(y)],['lang-back-'+farbe+'#alt',i?1:0,i?partie(R[i-1],frei):leer],['lang-back-'+farbe,1,partie(y,frei,zw(B,540,ab(q,.2,.95)))]],
  v:partieRand(y)+scheitel(bogen(y),1,3)+(q>.2&&q<.95?pinsel(200+80*Math.sin(q*16),zw(B,440,ab(q,.2,.95)),.9,28,farbe==='tief'?TIEF:FARBE):'')+pille(200,28,'Hinterkopf')};});
const kreuz=vor=>Object.assign({n:'Abteilen'},{z:abteilen(vor)});
// Nahaufnahme beim Einwirken/Ausspülen: Produkt wird durchsichtiger, die neue Farbe kommt
const zeit=(m,c)=>uhr(m/c.min.gesamt,Math.round(m));
const einwirkF=(prod,ziel,von)=>({n:'Einwirken',z:[Z(2.4,(u,c)=>({b:'dutt-back',l:[['dutt-back-'+prod,.95]],v:zeit(zw(von(c.min),c.min.gesamt,.4*u),c)})),
  Z(4.2,(u,c)=>plus(farbNah('',[[ziel,ab(u,.05,.8)]],[[prod,.97-.55*ab(u,.1,.95),1,0]],null,[['dutt-back-'+ziel,ab(u,.05,.8)],['dutt-back-'+prod,.97-.55*ab(u,.1,.95)]]),zeit(zw(von(c.min),c.min.gesamt,.4+.6*klemm(u/.92)),c)))]});
const spuelF=(prod,ziel)=>({n:'Ausspülen',z:[Z(3,u=>{const r=farbNah(ziel,[],[[prod,.42*(1-ab(u,.1,.6)),1,0]]);r.v=wasser(u,1-ab(u,.7,.95));return r;}),Z(2.4,u=>({b:'lang-back',l:[['lang-back-'+ziel,1]]}))]});
const cm=u=>'<g opacity="'+f(ab(u,.05,.2))+'"><path d="M88 158 V196 M80 158 H96 M80 196 H96" stroke="'+ROT+'" stroke-width="4" stroke-linecap="round" fill="none"/></g>'+pille(200,134,'1–2 cm Abstand',ab(u,.05,.2));
const heran=g=>Z(1.8,u=>fahrt({b:'dutt-back',l:G(g,'dutt-back').concat([['lang-back-'+(g||'braun'),ab(u,.1,.45),partie(NY)]]).concat(g?[['lang-back-braun#w',ab(u,.1,.45),partie(NY,0,NY+RAND)]]:[]),w:scheitel(bogen(NY),1,2.4)+(u>.4?partieRand(NY):'')},(u-.4)/.6));
const ENDE=(a,b)=>({bild:[a,b],unter:['Vorher','Nachher']}), OFFEN=['lang-back'];
FILME.heller={erg:'Gleichmäßig heller vom Ansatz bis in die Spitzen, der Ansatz ist nicht heller geworden als die Längen.',ende:ENDE(OFFEN,['lang-back','lang-back-heller']),s:[kreuz(),
  {n:'Längen & Spitzen',z:[heran(),Z(5,u=>plus(farbNah('',[],[['farbe',.97,klemm((u-.04)/.86),RAND]],FARBE),cm(u))),kopfLaengen('farbe',22)]},
  {n:'Vorsprung',z:[Z(4.2,(u,c)=>plus(farbNah('',[['heller',.4*u,RAND]],[['farbe',.97-.25*u,1,RAND]]),zeit(c.min.vorlauf*klemm(u/.9),c)))]},
  {n:'Ansatz',z:[Z(4,u=>farbNah('',[['heller',.4,RAND]],[['farbe#alt',.72,1,RAND],['farbe',.97,klemm((u-.04)/.86),0,RAND+1]],FARBE))].concat(kopfAnsatz('farbe').map(z=>Z(z.d,(u,c)=>{const r=z.f(u,c);r.l=r.l.concat([[r.b+'-farbe#dutt',.95,r.b==='dutt-back'?DUTT:r.b==='dutt-side'?[[40,0],[190,0],[182,70],[176,128],[60,132]]:[[100,0],[300,0],[290,66],[200,52],[112,66]]]]);return r;})))},
  einwirkF('farbe','heller',m=>m.vorlauf),spuelF('farbe','heller')]};
FILME.dunkler={erg:'Gleichmäßig dunkler vom Ansatz bis in die Spitzen.',ende:ENDE(OFFEN,['lang-back','lang-back-dunkler']),s:[kreuz(),
  {n:'In einem Zug',z:[heran(),Z(5.4,u=>farbNah('',[],[['tief',.97,klemm((u-.04)/.9),0]],TIEF)),kopfLaengen('tief',0)].concat(kopfAnsatz('tief').slice(1))},
  einwirkF('tief','dunkler',()=>0),spuelF('tief','dunkler')]};
const NACH=['lang-back','lang-back-heller',['lang-back-braun',.85,[[60,0],[340,0],[340,150],[310,150],[262,108],[200,98],[138,108],[90,150],[60,150]]]];
const WUCHS=o=>['braun#w',o,0,RAND];                         // Nachwuchs am Ansatz
FILME.nach={erg:'Der Nachwuchs passt wieder zu den Längen, die Farbe ist vom Ansatz bis in die Spitzen gleich.',ende:ENDE(NACH,['lang-back','lang-back-heller']),s:[kreuz('heller'),
  {n:'Nur Ansatz',z:[heran('heller'),Z(4.4,u=>plus(farbNah('heller',[WUCHS(1)],[['farbe',.97,klemm((u-.04)/.86),0,RAND+2]],FARBE),pille(200,330,'Längen bleiben frei',ab(u,.3,.45))))].concat(kopfAnsatz('farbe','heller',true))},
  {n:'Einwirken',z:[Z(4.4,(u,c)=>plus(farbNah('heller',[WUCHS(1-.8*u)],[['farbe',.97-.35*u,1,0,RAND+2]]),zeit((c.min.gesamt-c.min.laengen)*klemm(u/.9),c)))]},
  {n:'Längen & Spitzen',z:[Z(5.4,(u,c)=>plus(farbNah('heller',[WUCHS(.2*(1-u))],[['farbe#alt',.62,1,0,RAND+2],['farbe',.97-.4*ab(u,.75,1),klemm(u/.7),RAND]],FARBE),zeit(c.min.gesamt-c.min.laengen+c.min.laengen*klemm(u/.92),c)))]},
  spuelF('farbe','heller')]};
Object.values(FILME).forEach(F=>F.s.forEach(s=>{s.d=s.z.reduce((a,z)=>a+z.d,0);}));

let nr=0;
window.ghdFarbAblauf=function(o){
  const id='fab'+(nr++),el=(t,p,a)=>{const e=document.createElement(t);Object.assign(e,a||{});p.appendChild(e);return e;};
  const st={t:0,an:false,raf:0,last:0,k:null};
  const buehne=el('div',o.box);buehne.style.cssText='border-radius:12px;overflow:hidden;background:'+GRUND+';width:100%;max-width:460px;margin:0 auto';
  const text=el('p',o.box);text.style.cssText='min-height:4.7em;max-width:none';
  const wahl=el('div',o.box,{className:'wahl'}),schritte=el('div',wahl,{className:'knoepfe'});schritte.setAttribute('role','group');schritte.setAttribute('aria-label','Schritt im Ablauf');
  const play=el('button',el('div',o.box),{className:'btn',type:'button'});
  let F,film,erg,ebenen,dyn,szene,blende;
  const dauer=()=>F.s.reduce((a,s)=>a+s.d,0), beginn=i=>F.s.slice(0,i).reduce((a,s)=>a+s.d,0);
  const SVG='xmlns="http://www.w3.org/2000/svg" viewBox="0 4 400 476" style="display:block;width:100%;height:auto;font-family:Poppins,system-ui,sans-serif" role="img"';
  const silber='<linearGradient id="'+id+'-silber" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#C6C9C8"/><stop offset=".22" stop-color="#F4F5F3"/><stop offset=".45" stop-color="#BCBFBE"/><stop offset=".68" stop-color="#EDEEEC"/><stop offset="1" stop-color="#A5A8A7"/></linearGradient>';
  function aufbau(){
    st.k=o.wahl();F=FILME[st.k];const name=o.name(st.k).replace(/[&<>"]/g,''),namen=new Set(),c={min:{gesamt:35,vorlauf:10,laengen:10}};
    // alle Bilder dieses Films einmal anlegen, danach nur noch ein-/ausblenden (sonst flackert es)
    F.s.forEach(s=>s.z.forEach(z=>[0,.3,.6,1].forEach(u=>{const r=z.f(u,c);if(r.b)namen.add(r.b);(r.l||[]).forEach(l=>namen.add(l[0]));})));
    const rang=n=>DATEI[n]?0:n[0]==='d'?(/farbe|tief/.test(n)?1.2:1):/^lang-back-(braun|blond|heller|dunkler)$/.test(n)?2:/#alt/.test(n)?1.5:/#w/.test(n)?2.5:/farbe|tief$|creme/.test(n)&&!/hell/.test(n)?6:/-(hell|blondhell)$/.test(n)?3:/-c[123]$/.test(n)?4+n.slice(-1)/10:5;
    const liste=[...namen].sort((a,b)=>rang(a)-rang(b)||(/braun/.test(b)-/braun/.test(a))),mitte=liste.findIndex(n=>rang(n)>=3);
    const e=F.ende,fig=(x,i)=>'<figure style="margin:0;background:#fff">'+x+'<figcaption style="padding:8px 6px;text-align:center;font-weight:600">'+e.unter[i]+'</figcaption></figure>';
    buehne.innerHTML='<svg '+SVG+' aria-label="Ablauf '+name+'"><defs>'+silber+liste.map((n,i)=>'<clipPath id="'+id+'c'+i+'"><polygon/></clipPath>').join('')+'</defs><rect y="4" width="400" height="476" fill="'+GRUND+'"/>'+'<g>'+liste.map((n,i)=>(i===mitte?'<g data-m></g>':'')+'<g data-e clip-path="url(#'+id+'c'+i+')" display="none">'+bild(n)+'</g>').join('')+'<g data-w></g></g><g data-v></g><rect y="4" width="400" height="476" fill="'+GRUND+'" opacity="0" pointer-events="none"/></svg>'+
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">'+[0,1].map(i=>fig(e.foto?'<img src="bilder/straehnen/'+e.foto[i]+'.jpg?v=4" width="864" height="1152" alt="Übungskopf '+name+': '+e.unter[i]+'" style="display:block;width:100%;height:auto">':
        '<svg '+SVG+' aria-label="'+name+': '+e.unter[i]+'"><rect y="4" width="400" height="476" fill="'+GRUND+'"/>'+e.bild[i].map((l,j)=>typeof l==='string'?bild(l):'<clipPath id="'+id+'e'+i+j+'"><polygon points="'+pts(l[2])+'"/></clipPath><g opacity="'+l[1]+'" clip-path="url(#'+id+'e'+i+j+')">'+bild(l[0])+'</g>').join('')+'</svg>',i)).join('')+'</div>';
    [film,erg]=buehne.children;const g=film.querySelectorAll('[data-e]');dyn={m:film.querySelector('[data-m]'),w:film.querySelector('[data-w]'),v:film.querySelector('[data-v]')};szene=dyn.w.parentNode;blende=film.lastElementChild;
    ebenen={};liste.forEach((n,i)=>{ebenen[n]={g:g[i],p:film.querySelector('#'+id+'c'+i+' polygon'),c:null,o:null};});
    schritte.innerHTML='';[...F.s.map((x,i)=>(i+1)+' · '+x.n),'Ergebnis'].forEach((n,i)=>{const b=el('button',schritte,{type:'button',textContent:n,onclick(){st.t=beginn(i);start(!reduced&&i<F.s.length);}});b.style.cssText='font-family:Poppins,system-ui;font-size:13px';});
    zeichne();
  }
  const VOLL='0,0 400,0 400,540 0,540';
  function zeichne(){
    const n=F.s.length,fertig=st.t>=dauer()-1e-6;let i=0,t=st.t+1e-6;while(i<n-1&&t>=F.s[i].d){t-=F.s[i].d;i++;}
    film.style.display=fertig?'none':'block';erg.style.display=fertig?'grid':'none';
    if(!fertig){
      const S=F.s[i];let j=0;
      // Ohne Bewegung (Einstellung am Gerät): ein aussagekräftiges Standbild je Schritt
      if(reduced){j=S.z.reduce((a,z,x)=>z.d>S.z[a].d?x:a,0);t=S.z[j].d*.72;}else while(j<S.z.length-1&&t>=S.z[j].d){t-=S.z[j].d;j++;}
      const r=S.z[j].f(klemm(t/S.z[j].d),{min:o.minuten?o.minuten():{gesamt:35,vorlauf:10,laengen:10}}),da={};
      if(r.b)da[r.b]=[1];(r.l||[]).forEach(l=>{da[l[0]]=[l[1],l[2]];});
      for(const m in ebenen){const e=ebenen[m],d=da[m],op=d?f(d[0]*100)/100:0,c=d&&d[1]?pts(d[1]):VOLL;if(e.o!==op){e.o=op;e.g.setAttribute('display',op?'inline':'none');e.g.setAttribute('opacity',op);}if(op&&e.c!==c){e.c=c;e.p.setAttribute('points',c);}}
      for(const m in dyn)if(dyn[m])dyn[m].innerHTML=(r[m]||'').replace(/#ID-/g,'#'+id+'-');
      const k=r.k||[1,200,242];szene.setAttribute('transform','translate(200,242) scale('+k[0].toFixed(3)+') translate('+f(-k[1])+','+f(-k[2])+')');
      blende.setAttribute('opacity',reduced?0:f(100*(1-ab(t,0,.3)))/100);
    }
    const tx=fertig?'<b>Ergebnis:</b> '+F.erg+(F.ende.foto?' Beispielfotos am Übungskopf.':''):'<b>'+(i+1)+' · '+F.s[i].n+':</b> '+String(o.texte(st.k)[i]||'').replace(/[&<>]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[x]);
    if(st.text!==tx){st.text=tx;text.innerHTML=tx;}
    [...schritte.children].forEach((b,j)=>{const an=j===(fertig?n:i);if((b.className==='an')!==an||!b.hasAttribute('aria-pressed')){b.className=an?'an':'';b.setAttribute('aria-pressed',an);}});
    play.textContent=st.an?'Pause':fertig?'Nochmal ansehen':st.t?'Weiter':'Ablauf starten';
  }
  function lauf(jetzt){if(!st.an)return;st.t+=Math.min(.1,Math.max(0,(jetzt-st.last)/1000));st.last=jetzt;if(st.t>=dauer()){st.t=dauer();st.an=false;}zeichne();if(st.an)st.raf=requestAnimationFrame(lauf);}
  function start(an){cancelAnimationFrame(st.raf);st.an=an;st.last=performance.now();if(an)st.raf=requestAnimationFrame(lauf);zeichne();}
  play.onclick=()=>{
    if(reduced){const n=F.s.length;let i=0;while(i<n&&st.t>=beginn(i)-1e-6)i++;st.t=st.t>=dauer()-1e-6?0:beginn(i);zeichne();return;}   // Schritt für Schritt
    if(!st.an&&st.t>=dauer()-1e-6)st.t=0;start(!st.an);};
  // Startet, sobald der Film im Bild ist, und hält an, wenn man wegscrollt
  let sichtbar=false;
  if(!reduced&&'IntersectionObserver' in window)new IntersectionObserver(e=>{const x=e[e.length-1];sichtbar=x.intersectionRatio>=.6;
    if(sichtbar&&!st.t&&!st.an)start(true);else if(!x.isIntersecting&&st.an)start(false);},{threshold:[0,.6]}).observe(buehne);
  aufbau();
  return {neu(){if(st.k===o.wahl())return;cancelAnimationFrame(st.raf);st.t=0;st.an=false;aufbau();if(sichtbar&&!reduced)start(true);},texte(){zeichne();},
    /* für die Prüfung */ zeige(s,j,u){start(false);st.t=beginn(s)+(j==null?0:F.s[s].z.slice(0,j).reduce((a,z)=>a+z.d,0)+F.s[s].z[j].d*u);zeichne();}};
};
window.ghdFarbAblauf.schritte=k=>FILME[k].s.map(s=>s.z.length);
})();
