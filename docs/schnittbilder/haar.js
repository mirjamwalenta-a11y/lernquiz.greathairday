// Haare wachsen lassen, nach Technik schneiden, Szenen schreiben
const fs=require('fs'),T=require('three'),{MeshBVH}=require('three-mesh-bvh');const K=require('./kopf.json');
let seed=7;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(K.body.pos,3));g.setIndex(K.body.idx);g.computeVertexNormals();
// Distanzfeld
const B0=[-2.4,3.6,-1.5],DS=.05,N=[97,112,84];let G;
if(fs.existsSync('sdf.bin'))G=new Float32Array(fs.readFileSync('sdf.bin').buffer.slice(0));else{
 const g2=g.clone();{const ia=g.index.array,p=K.body.pos,k=[];for(let f=0;f<ia.length;f+=3){const ohr=[0,1,2].some(j=>Math.abs(p[ia[f+j]*3])>.79&&p[ia[f+j]*3+1]>6.85&&p[ia[f+j]*3+1]<7.45);if(!ohr)k.push(ia[f],ia[f+1],ia[f+2]);}g2.setIndex(k);}const bvh=new MeshBVH(g2),p=new T.Vector3(),o={},ia=g2.index.array,pa=g.attributes.position,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3();G=new Float32Array(N[0]*N[1]*N[2]);
 for(let k=0,q=0;k<N[2];k++)for(let j=0;j<N[1];j++)for(let i=0;i<N[0];i++,q++){p.set(B0[0]+i*DS,B0[1]+j*DS,B0[2]+k*DS);bvh.closestPointToPoint(p,o);const f=o.faceIndex*3;a.fromBufferAttribute(pa,ia[f]);b.fromBufferAttribute(pa,ia[f+1]);c.fromBufferAttribute(pa,ia[f+2]);n.subVectors(b,a).cross(c.sub(a));G[q]=o.distance*(n.dot(p.clone().sub(o.point))<0?-1:1);}
 fs.writeFileSync('sdf.bin',Buffer.from(G.buffer));}
const ohr=(x,y,z)=>{const a=(Math.abs(x)-.64)/.2,b=(y-7.12)/.5,c=(z-.4)/.5;return (Math.hypot(a,b,c)-1)*.2;};const sd=(x,y,z)=>{let a=sd0(x,y,z);if(y<6.5)a=Math.max(a,Math.abs(x)-XB(y),5.45-y);if(Math.abs(x)<.5||y<6.2||y>8)return a;if(Math.abs(x)>.7&&y>6.8&&y<7.5&&z>-.05&&z<.85)return ohr(x,y,z);const b=ohr(x,y,z),k=.12,h=Math.max(0,k-Math.abs(a-b))/k;return Math.min(a,b)-h*h*k*.25;};
const XB=y=>.74-.1*Math.max(0,6.1-y);
const sd0=(x,y,z)=>{let i=(x-B0[0])/DS,j=(y-B0[1])/DS,k=(z-B0[2])/DS;if(i<0||j<0||k<0||i>=N[0]-1||j>=N[1]-1||k>=N[2]-1)return 1;const I=i|0,J=j|0,Q=k|0;i-=I;j-=J;k-=Q;const at=(a,b,c)=>G[(Q+c)*N[1]*N[0]+(J+b)*N[0]+I+a];
 const l=(a,b,t)=>a+(b-a)*t;return l(l(l(at(0,0,0),at(1,0,0),i),l(at(0,1,0),at(1,1,0),i),j),l(l(at(0,0,1),at(1,0,1),i),l(at(0,1,1),at(1,1,1),i),j),k);};
const gr=(x,y,z)=>{const e=.06;const v=[sd(x+e,y,z)-sd(x-e,y,z),sd(x,y+e,z)-sd(x,y-e,z),sd(x,y,z+e)-sd(x,y,z-e)];const l=Math.hypot(...v)||1;return v.map(q=>q/l);};
// Kopfhaut: Haaransatz als Höhe je Richtung (0=Stirn, 180=Nacken)
const HL=[[0,8.0],[22,8.0],[40,7.93],[52,7.72],[62,7.5],[72,7.3],[82,7.36],[95,7.36],[108,7.2],[120,6.98],[140,6.78],[180,6.7]];
const hl=a=>{for(let i=1;i<HL.length;i++)if(a<=HL[i][0]){const t=(a-HL[i-1][0])/(HL[i][0]-HL[i-1][0]);return HL[i-1][1]+t*(HL[i][1]-HL[i-1][1]);}return 6.7;};
const auf=(x,y,z)=>{const a=Math.atan2(Math.abs(x),z-.45)*180/Math.PI;return y-hl(a);};
const zone=(x,y,z)=>z>.93?'gesicht':y>7.97?'oberkopf':'basis';
const ROOTS=[];{const pa=K.body.pos,ia=K.body.idx,nv=g.attributes.normal.array;const cum=[];let S=0;for(let f=0;f<ia.length;f+=3){const p=[0,1,2].map(i=>new T.Vector3(...pa.slice(ia[f+i]*3,ia[f+i]*3+3)));let A=0;const c=p[0].clone().add(p[1]).add(p[2]).divideScalar(3);if(c.y>6.5&&!(Math.abs(c.x)>.79&&c.y<7.36))A=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).length();S+=A;cum.push(S);}
 const NR=+process.env.N||42000;let tries=0;while(ROOTS.length<NR&&tries++<NR*8){const u=rnd()*S;let lo=0,hi=cum.length-1;while(lo<hi){const m=(lo+hi)>>1;if(cum[m]<u)lo=m+1;else hi=m;}let a=rnd(),b=rnd();if(a+b>1){a=1-a;b=1-b;}const p=[0,0,0],n=[0,0,0];[1-a-b,a,b].forEach((w,i)=>{const v=ia[lo*3+i]*3;for(let k=0;k<3;k++){p[k]+=w*pa[v+k];n[k]+=w*nv[v+k];}});
  const h=auf(...p);if(h<0||rnd()>Math.min(1,.25+h*9))continue;const l=Math.hypot(...n);ROOTS.push({p,n:n.map(v=>v/l),z:zone(...p),r:rnd(),r2:rnd()});}}
console.log('Haare',ROOTS.length,['basis','oberkopf','gesicht'].map(z=>z+':'+ROOTS.filter(r=>r.z===z).length).join(' '));
const ST=.055;const glatt=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
// natürlicher Fall. o.L Länge, o.cutY waagrechte Schnittlinie, o.curl Föhnschwung
function fall(R,o){const [x0,y0,z0]=R.p,s=x0>=0?1:-1;let p=[...R.p],vorn=glatt(.1,.5,z0),rl=Math.hypot(x0,z0-.4)||1,rx=x0/rl,rz=(z0-.4)/rl,d=[vorn*(R.n[0]*.5+s*.7*Math.max(0,1-Math.abs(x0)*1.6))+(1-vorn)*rx*.8,R.n[1]*.3,vorn*(R.n[2]*.3-.2)+(1-vorn)*rz*.8];const P=[[...p]];const off0=.02+.11*Math.max(0,(y0-6.7)/1.75)+R.r*.07;const n=Math.ceil(o.L/ST);
 for(let i=1;i<=n;i++){const u=i/n,near=Math.max(0,1-i*ST/1.2);const w=[0,-1,0];
  if(p[1]>7.1&&p[2]>.55){w[0]+=s*2.6*Math.max(0,.86-Math.abs(p[0]))*(p[1]>7.4?1:.7);w[2]-=.75*(p[2]>.7?1:0);}
  else if(p[1]>7.6){w[0]+=(vorn*s*.9*Math.max(0,.75-Math.abs(p[0]))+(1-vorn)*rx*.9)*near;w[2]+=(1-vorn)*rz*.9*near;}
  if(false){const v=o.vorne&&z0>.42?1:-1;w[2]+=v*.75*Math.max(0,1-Math.abs(p[2]-.15)/(v>0?.75:.62))*Math.min(1,Math.abs(p[0])*2);}
  if(o.curl&&u>.5){const c=(u-.5)*2,az=Math.atan2(p[0],p[2]-.45);const q=o.curl*Math.sin(c*Math.PI*1.05)*(1.1);w[0]+=Math.sin(az)*q*1.0;w[2]+=(Math.cos(az)*.6-.55)*q;if(c>.55)w[1]+=o.curl*(c-.55)*1.1;}
  const l=Math.hypot(...w);const k=.3;d=d.map((v,j)=>v*(1-k)+w[j]/l*k);const dl=Math.hypot(...d);p=p.map((v,j)=>v+d[j]/dl*ST);
  const off=off0*Math.min(1,.25+i*.12);let q=sd(...p);if(q<off){const m=gr(...p);p=p.map((v,j)=>v+m[j]*Math.min(.09,off-q));const e=d[0]*m[0]+d[1]*m[1]+d[2]*m[2];if(e<0)d=d.map((v,j)=>v-m[j]*e);}
  if(o.cutY&&p[1]<o.cutY){const a=P[P.length-1],t=(a[1]-o.cutY)/((a[1]-p[1])||1);P.push(a.map((v,j)=>v+(p[j]-v)*t));break;}
  P.push([...p]);}
 return P;}
// gehaltene Passee: glatt vom Ansatz zum Haltepunkt
function halt(R,E,lift){const n=34,P=[],L=Math.hypot(E[0]-R.p[0],E[1]-R.p[1],E[2]-R.p[2]);for(let i=0;i<=n;i++){const t=i/n;let c=R.p.map((v,j)=>{const m=v+R.n[j]*lift*L*.35;return (1-t)*(1-t)*v+2*t*(1-t)*(m*.6+(v+(E[j]-v)*.4)*.4)+t*t*E[j];});const q=sd(...c),of=.015+R.r*.03;if(q<of&&t<.75&&i){const m=gr(...c);c=c.map((v,j)=>v+m[j]*(of-q));}P.push(c);}return P;}
// hochgesteckt: zur Krone kämmen, dort eindrehen
function steck(R){const C=[0,8.68,.42];let p=[...R.p];const P=[[...p]];const of=.02+R.r*.05;for(let i=0;i<60;i++){const w=C.map((v,j)=>v-p[j]),l=Math.hypot(...w);if(l<.3)break;p=p.map((v,j)=>v+w[j]/l*ST);const q=sd(...p);if(q<of){const m=gr(...p);p=p.map((v,j)=>v+m[j]*(of-q));}P.push([...p]);}
 const a0=Math.atan2(p[0]-C[0],p[2]-C[2]),r0=.13*Math.sqrt(.35+.65*R.r2),turn=6+R.r*2,l0=[...p],f0=R.r*6.28;for(let i=1;i<=46;i++){const t=i/46,a=a0+t*turn,fi=f0+t*2.2,r=.165+r0*Math.cos(fi),b=glatt(0,9,i),q=[C[0]+Math.sin(a)*r,C[1]-.04+r0*Math.sin(fi)*1.1,C[2]+Math.cos(a)*r];P.push(q.map((v,j)=>l0[j]+(v-l0[j])*b));}return P;}
// Schnittgeometrie Butterfly
const CUTY=4.75;                                             // Basis: Schnittlinie waagrecht
const TOPY=8.47+2.35;const topE=R=>[R.p[0]*.13,TOPY,.45+(R.p[2]-.45)*.42];      // Oberkopf: Haltelinie
const FZ=1.42+1.45;const faceE=R=>[(R.p[0]>=0?1:-1)*(.24+Math.abs(R.p[0])*.13),7.9+(R.p[1]-7.9)*.42,FZ]; // Gesicht
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const topL=R=>dist(R.p,topE(R)),faceL=R=>dist(R.p,faceE(R));
function buendeln(S,k){ // Strähnen bilden: je Haar an ein Leithaar annähern
 const Z={};S.forEach(s=>{if(s.frei)(Z[s.z+(s.R.p[0]>=0)]=Z[s.z+(s.R.p[0]>=0)]||[]).push(s);});for(const q in Z){const A=Z[q],G=A.filter(()=>rnd()<1/28);if(!G.length)continue;const orig=G.map(s=>s.P.map(p=>[...p]));A.forEach(s=>{let b=0,bd=9;G.forEach((h,i)=>{const e=dist(h.R.p,s.R.p);if(e<bd){bd=e;b=i;}});const H=orig[b],n=s.P.length-1,m=H.length-1;const ro=s.R.p.map((v,j)=>v-G[b].R.p[j]),wl=.045*Math.sin(b*7.3);s.ton=Math.abs(Math.sin(b*12.9898)*43758.5453)%1;
   s.P=s.P.map((p,i)=>{const t=i/n,w=k*Math.min(1,t*2.2);const y=Math.min(m,Math.round(i));if(i>m||dist(H[y],p)>.3)return p;return p.map((v,j)=>v+(H[y][j]+ro[j]*(.75-.35*t)-v)*w+(j!==1?wl*t*t:0));});});}}
function foehn(P,R,A){const n=P.length-1,s=R.p[0]>=0?1:-1;return P.map((p,i)=>{const u=i/n,az=Math.atan2(p[0],p[2]-.35),front=Math.max(0,Math.cos(az));const b=glatt(.35,.78,u)-.55*glatt(.8,1,u)*(1-front),e=glatt(.72,1,u);const ox=Math.sin(az),oz=Math.cos(az);
  return [p[0]+(ox*A*b*.8+s*front*A*(b*.35+e*.75)),p[1]+A*e*.28,p[2]+(oz*A*b*.5*(1-front)-front*A*(b*.35+e*.7))];});}
function szene(name,f,k){const S=[];ROOTS.forEach(R=>{const s=f(R);if(s&&s.P.length>2){s.R=R;s.z=R.z;S.push(s);}});if(k)buendeln(S,k);
 S.forEach(s=>{if(s.f)s.P=foehn(s.P,s.R,s.f);});
 if(name==='basis')S.forEach(s=>{if(s.z==='basis'){const e=s.P.findIndex(p=>p[1]<CUTY);if(e>0)s.P.length=e+1;s.P[s.P.length-1][1]=Math.max(CUTY,s.P[s.P.length-1][1]);}});
 // gleichmäßig auf M Punkte
 const M=48,out=new Float32Array(S.length*(M*3+4));let o=0;S.forEach(s=>{const n=s.P.length-1;out[o++]=s.R.r;out[o++]=s.ton===undefined?s.R.r2:s.ton*.5+s.R.r2*.5;out[o++]=s.on?1:0;out[o++]={basis:0,oberkopf:1,gesicht:2}[s.z];for(let i=0;i<M;i++){const t=i/(M-1)*n,a=Math.min(n-1,t|0),u=t-a;for(let j=0;j<3;j++)out[o++]=s.P[a][j]*(1-u)+s.P[a+1][j]*u;}});
 fs.writeFileSync('sz_'+name+'.bin',Buffer.from(out.buffer));console.log(name,S.length);}
const lang=R=>fall(R,{L:5.2,cutY:CUTY});const jit=R=>(R.r2-.5)*.05;
if(!process.argv[2]||process.argv[2]==='basis')szene('basis',R=>R.z==='basis'?{P:lang(R),on:1,frei:1}:{P:steck(R)},.45);
if(!process.argv[2]||process.argv[2]==='oberkopf')szene('oberkopf',R=>R.z==='oberkopf'?{P:halt(R,topE(R),.5),on:1}:R.z==='gesicht'?{P:fall(R,{L:3.6}),frei:1}:{P:lang(R),frei:1},.5);
if(!process.argv[2]||process.argv[2]==='gesicht')szene('gesicht',R=>R.z==='gesicht'?{P:halt(R,faceE(R),.5),on:1}:R.z==='oberkopf'?{P:fall(R,{L:topL(R)}),frei:1}:{P:lang(R),frei:1},.5);
if(!process.argv[2]||process.argv[2]==='ergebnis')szene('ergebnis',R=>R.z==='basis'?{P:fall(R,{L:5.2,vorne:1,cutY:CUTY+R.r2*.08}),frei:1,f:.08}:{P:fall(R,{L:(R.z==='oberkopf'?topL(R):faceL(R)*1.1)*(1-.16*R.r2*R.r2),vorne:1}),on:1,frei:1,f:R.z==='oberkopf'?.2:.27},.4);
fs.writeFileSync('geo.json',JSON.stringify({CUTY,TOPY,FZ}));

if(process.argv[2]==='keine'){const Q=[],D=.012,S=[];const quad=(a,b,c,d,n)=>S.push(...a,...b,...c,...a,...c,...d);
 for(let y=5.45;y<6.5;y+=D)for(let z=-1;z<1.9;z+=D){const x=XB(y);if(sd0(x,y+D/2,z+D/2)<0)for(const s of [1,-1])quad([s*x,y,z],[s*x,y+D,z],[s*x,y+D,z+D],[s*x,y,z+D]);}
 for(let x=-.68;x<.68;x+=D)for(let z=-1;z<1.9;z+=D)if(sd0(x+D/2,5.45,z+D/2)<0)quad([x,5.45,z],[x+D,5.45,z],[x+D,5.45,z+D],[x,5.45,z+D]);
 fs.writeFileSync('plug.json',JSON.stringify(S.map(v=>+v.toFixed(3))));}
