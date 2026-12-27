const p=require('./pack.js'),fs=require('fs'),A='pk/ar/package/assets/';const b=p(A+'base.pack'),t=p(A+'targets.pack');const P=Float32Array.from(b.positions);
const add=(n,w)=>{const e=t.meta.targets[n];if(!e){console.log('fehlt',n,Object.keys(t.meta.targets).filter(k=>k.includes(n.split('/').pop().slice(0,14))).slice(0,8));return;}const [o,l,s]=e;for(let i=o;i<o+l;i++){const v=t.idx[i]*3,g=(lo,hi)=>{let x=lo|(hi<<8);if(x>32767)x-=65536;return x*s;};P[v]+=w*g(t.xlo[i],t.xhi[i]);P[v+1]+=w*g(t.ylo[i],t.yhi[i]);P[v+2]+=w*g(t.zlo[i],t.zhi[i]);}};
add('macrodetails/caucasian-female-young',1);add('macrodetails/universal-female-young-averagemuscle-averageweight',1);add('macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions',.7);add('head/head-oval',.5);add('expression/units/caucasian/mouth-corner-puller',.18);add('expression/units/caucasian/eyebrows-left-inner-up',.95);add('expression/units/caucasian/eyebrows-right-inner-up',.95);
const J=n=>{const v=b.meta.joints[n];const c=[0,0,0];v.forEach(i=>{for(let k=0;k<3;k++)c[k]+=P[i*3+k]/v.length;});return c;};
console.log('eye',J('eye.L____head'),Object.keys(b.meta.joints).filter(k=>/head|neck|wrist|finger[23]-.\.L/.test(k)&&/head|neck/.test(k)).map(k=>k+':'+J(k).map(x=>x.toFixed(2))).filter(k=>/^(head|neck|wrist|finger[23])/.test(k)).join('\n'));
// Regionen
const h={};b.regions.forEach(r=>h[r]=(h[r]||0)+1);console.log(h);
// Quads -> Dreiecke, Ecken je (v,uv)
function mesh(P,fv,fu,uv,keep,quadSizes){const key={},pos=[],u=[],idx=[],src=[];const V=(v,w)=>{const k=v+'_'+w;if(key[k]===undefined){key[k]=pos.length/3;pos.push(P[v*3],P[v*3+1],P[v*3+2]);u.push(uv[w*2],uv[w*2+1]);src.push(v);}return key[k];};
 let o=0;const n=quadSizes?quadSizes.length:fv.length/4;for(let f=0;f<n;f++){const s=quadSizes?quadSizes[f]:4;const q=[...fv.slice(o,o+s)],w=[...fu.slice(o,o+s)];o+=4;if(!keep(q))continue;const a=q.map((v,i)=>V(v,w[i]));idx.push(a[0],a[1],a[2]);if(s>3&&q[3]!==q[0])idx.push(a[0],a[2],a[3]);}
 return {pos,uv:u,idx,src};}
const Y=i=>P[i*3+1];
// Catmull-Clark: Positionen glatt, UV linear
function sub(P,fv,fu,uv){const n=P.length/3,F=fv.length/4,pos=[...P],u=[...uv],E={},VF=Array.from({length:n},()=>[]),VE=Array.from({length:n},()=>[]);const fp=[],fuI=[];
 const get=(A,i,k)=>[A[i*k],A[i*k+1],k>2?A[i*k+2]:0];
 for(let f=0;f<F;f++){const q=[0,1,2,3].map(i=>fv[f*4+i]);const c=[0,0,0],cu=[0,0];for(let i=0;i<4;i++){const a=get(P,q[i],3),w=fu[f*4+i];for(let k=0;k<3;k++)c[k]+=a[k]/4;cu[0]+=uv[w*2]/4;cu[1]+=uv[w*2+1]/4;}
  fp.push(pos.length/3);pos.push(...c);fuI.push(u.length/2);u.push(...cu);
  for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];VF[a].push(f);if(a===b)continue;const k=a<b?a+'_'+b:b+'_'+a;(E[k]=E[k]||{a,b,f:[]}).f.push(f);}}
 const at=i=>[pos[i*3],pos[i*3+1],pos[i*3+2]];
 for(const k in E){const e=E[k],a=at(e.a),b=at(e.b);const m=[0,1,2].map(i=>(a[i]+b[i])/2);e.m=m;let r=m;if(e.f.length===2){const x=at(fp[e.f[0]]),y=at(fp[e.f[1]]);r=m.map((v,i)=>v/2+(x[i]+y[i])/4);}e.i=pos.length/3;pos.push(...r);VE[e.a].push(e);VE[e.b].push(e);}
 const np=pos.slice();for(let v=0;v<n;v++){const N=VE[v].length;if(!N)continue;const p=at(v),bd=VE[v].filter(e=>e.f.length===1);if(bd.length){if(bd.length===2)for(let k=0;k<3;k++)np[v*3+k]=p[k]*.5+(bd[0].m[k]+bd[1].m[k])*.25;continue;}
  for(let k=0;k<3;k++){let q=0,r=0;VF[v].forEach(f=>q+=pos[fp[f]*3+k]/VF[v].length);VE[v].forEach(e=>r+=e.m[k]/N);np[v*3+k]=(q+2*r+(N-3)*p[k])/N;}}
 const nv=[],nu=[],UE={};const mu=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(UE[k]===undefined){UE[k]=u.length/2;u.push((uv[a*2]+uv[b*2])/2,(uv[a*2+1]+uv[b*2+1])/2);}return UE[k];};
 for(let f=0;f<F;f++)for(let i=0;i<4;i++){const j=(i+1)%4,h=(i+3)%4,a=fv[f*4+i],b=fv[f*4+j],c=fv[f*4+h];const e=(x,y)=>x===y?x:E[x<y?x+'_'+y:y+'_'+x].i;
  nv.push(a,e(a,b),fp[f],e(a,c));nu.push(fu[f*4+i],mu(fu[f*4+i],fu[f*4+j]),fuI[f],mu(fu[f*4+i],fu[f*4+h]));}
 return {P:np,fv:nv,fu:nu,uv:u};}
function teil(keep,n){let fv=[],fu=[];for(let f=0;f<b.faceVerts.length/4;f++){const q=[...b.faceVerts.slice(f*4,f*4+4)];if(keep(q)){fv.push(...q);fu.push(...b.faceUVs.slice(f*4,f*4+4));}}
 const m={},Q=[];fv=fv.map(v=>{if(m[v]===undefined){m[v]=Q.length/3;Q.push(P[v*3],P[v*3+1],P[v*3+2]);}return m[v];});let o={P:Q,fv,fu,uv:[...b.uvs]};for(let i=0;i<n;i++)o=sub(o.P,o.fv,o.fu,o.uv);return mesh(o.P,o.fv,o.fu,o.uv,()=>true);}
const out={};
out.body=teil(q=>q.every(i=>Y(i)>3.2&&i<13380),1);
{const m=out.body,k=[];for(let i=0;i<m.idx.length;i+=3)if([0,1,2].every(j=>m.pos[m.idx[i+j]*3]>-1e-3))k.push(m.idx[i],m.idx[i+1],m.idx[i+2]);const c=m.pos.length/3;m.pos=m.pos.concat(m.pos.map((v,i)=>i%3?v:-v));m.uv=m.uv.concat(m.uv);m.idx=k.slice();for(let i=0;i<k.length;i+=3)m.idx.push(k[i]+c,k[i+2]+c,k[i+1]+c);}
const wr=J('wrist.L____head');console.log('wr',wr);
out.hand=teil(q=>q.every(i=>i<13380&&P[i*3]>wr[0]-1.0&&Y(i)<wr[1]+1.2),1);
out.joints=Object.fromEntries(Object.keys(b.meta.joints).filter(k=>/\.L|head|neck/.test(k)).map(k=>[k,J(k)]));
out.eyeC=J('eye.L____head');
for(const n of ['eyes_high-poly','eyebrows_eyebrow002','eyelashes_eyelashes02']){const q=p(A+'proxies/'+n+'.pack'),N=q.meta.vertexCount,sc=q.meta.scale.map(([a,c,d],k)=>Math.abs(P[a*3+k]-P[c*3+k])/d),X=new Float32Array(N*3);
 for(let i=0;i<N;i++)for(let k=0;k<3;k++){let v=0;for(let m=0;m<3;m++)v+=P[q.refs[i*3+m]*3+k]*q.weights[i*3+m];X[i*3+k]=v+q.offsets[i*3+k]*sc[k];}
 out[n.split('_')[0]]=mesh(X,q.faceVerts,q.faceUVs,q.uvs,()=>true,q.faceSizes);{const m=out[n.split('_')[0]],k=[];for(let i=0;i<m.idx.length;i+=3)if([0,1,2].every(j=>m.pos[m.idx[i+j]*3]>0))k.push(m.idx[i],m.idx[i+1],m.idx[i+2]);const c=m.pos.length/3;m.pos=m.pos.concat(m.pos.map((v,i)=>i%3?v:-v));m.uv=m.uv.concat(m.uv);m.idx=k.slice();for(let i=0;i<k.length;i+=3)m.idx.push(k[i]+c,k[i+2]+c,k[i+1]+c);}console.log(n,q.meta.material&&q.meta.material.diffuse);}
fs.writeFileSync('kopf.json',JSON.stringify(out));console.log(out.body.pos.length/3,out.hand.pos.length/3);
