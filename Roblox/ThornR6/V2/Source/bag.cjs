// R6 pack. Independent closed lofts, arc length charts and a painted texture bake.
// Run with node bag.cjs, dependency pngjs. Source pigments come from the original Thorn sheet.
const fs=require('node:fs'),path=require('node:path');
let PNG;
try{ PNG=require('pngjs').PNG }catch{ PNG=require(path.join(require('node:os').homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pngjs')).PNG }
const src=PNG.sync.read(fs.readFileSync(path.resolve(__dirname,'Reference.png')));
const {sin,cos,PI,abs,max,min,hypot,floor,round,exp,sqrt}=Math;
const N=768, margin=5, tex=new PNG({width:N,height:N}), px=tex.data, mask=new Uint8Array(N*N);
const output=[],charts=[],tau=PI*2,clamp=x=>max(0,min(1,x)), sq=x=>x*x;
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(x=>x*k);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],unit=a=>mul(a,1/hypot(...a));
const mod=(a,r=1)=>a-r*floor(a/r), mirror=(a,d)=>abs(mod(a,2*d)-d);
const mix=(a,b,k)=>add(a,mul(sub(b,a),clamp(k)));
const color=(x,y)=>{const i=4*(y*src.width+x);return [src.data[i],src.data[i+1],src.data[i+2]]};
function sample(x,y){
 let a=floor(x),b=floor(y);
 return mix(mix(color(a,b),color(a+1,b),x-a),mix(color(a,b+1),color(a+1,b+1),x-a),y-b);
}
const ink=[38,18,13],gold=[235,180,105],line=(d,w,k=.008)=>clamp((w+k-abs(d))/k);
const rib=(c,x,w,hi,lo)=>mix(mix(c,lo,line(x,w+.006)),hi,line(x,w-.004));
const grain=(x,y)=>sample(1262+mirror(x*95,43),340+mirror(y*93,87));
const wash=(x,y)=>sample(291+mirror(x*155,29),488+mirror(y*121,82));
const horn=(x,y)=>sample(1353+mirror(x*16,10),217+mirror(y*27,8));
function sack(u,v,cap,x,y){
 // Seam cut is hidden against the body. Stitches and gusset shadows wrap around to the underside.
 let a=tau*u, h=v*2.7,l=u*5.4;
 const bump=.044*sin(a*7+h*1.1)+.022*cos(a*13-h*4);
 let c=grain(l+.046*cos(3*h+a*2),h+.041*sin(a*11-h));
 if(cap){
  let r=hypot(x,y);
  c=grain(x*.63,y*.44);
  return mul(c,(cap<0?.38+.42*r:.64+.16*r)+.12*sin(11*Math.atan2(x,y))*r);
 }
 const pull=exp(-h*3.1)+exp(-(2.7-h)*4.7);
 c=mul(c,.94+.15*sin(v*PI)+bump*(1+2*pull)+pull*(.16*cos(17*a)-.36));
 for(const k of [.095,.428,.713]){
   const d=(u-k+.006*sin(6*v+2*k)+.009*sin(2*v))*5.4;
   if(abs(d)>.29) continue;
   c=mul(c,1-.34*exp(-abs(d)*14)+.13*exp(-sq((d+.047)*34)));
   c=mix(c,ink,line(d,.013));
   const i=round(h/.155);
   let along=h-i*.155+d*(.48+.24*sin(i*7)),off=abs(d)-.074;
   c=mix(c,ink,line(hypot(off,along),.036));
   c=mix(c,ink,line(hypot(max(off,0),along-.008),.024));
   c=mix(c,[175,112,62],line(hypot(max(off,0),along),.014));
   c=mix(c,gold,line(hypot(max(off,0),along+.007),.004));
 }
 let rim=abs(h-.193);
 c=mix(c,ink,line(rim,.074));
 c=mix(c,[151,83,34],line(rim,.052));
 c=mix(c,[210,143,69],line(h-.173,.012));
 return c;
}
function steel(u,v,cap,x,y){
 const d=mod(4*u),m=min(d,1-d);
 let c=sample(201+mirror(u*42+v*5,9),67+mirror(54*v,28));
 c=mul(c,(floor(4*u)%2?.79:1.04)*(1.08-.36*v));
 c=mix(c,ink,line(m,.044,.025));c=mix(c,[255,237,196],line(d-.092,.04,.021));
 return c;
}
function leather(u,v,cap,x,y){
 const f=.5+x*.66,d=min(f,1-f),h=v*3.49;
 let c=mul(grain(u*.78,h),1.08+.07*cos(13*u+33*v));
 c=mix(c,ink,line(d-.115,.021));
 c=mix(c,gold,line(d-.145,.011));
 const a=(d-.205)*.54,b=mod(h,.146)-.073;
 c=rib(c,hypot(a,max(abs(b)-.031,0)),.013,gold,ink);
 if(d<.106)c=mul(c,.58);
 return c;
}
function wood(u,v){
 let c=mul(grain(u*.42+.03*sin(5*v),1.17*v),.83+.18*sin(39*u));
 if(v<.265){
  let d=mod(v/.126+.18*sin(tau*u));
  c=mul([194,123,59],.7+.35*sin(PI*d));
  c=mix(c,ink,line(min(d,1-d),.109));
  c=mix(c,gold,line(d-.32,.053));
 }
 return c;
}
function bone(u,v){
 let c=mix([206,152,90],horn(u,v),.35);
 c=mul(c,(1.13-v*.36)*(.99+.12*cos(tau*3*u)+.07*sin(33*u+v*5)));
 const l=mod(8*u+.3*sin(v*3));
 return mix(c,ink,line(l-.12,.067,.04)*(.28+.26*cos(14*u+3*v)));
}
function fabric(u,v,cap){
 const f=mod(u*2),d=min(f,1-f);
 let c=mul(wash(.45*u,v),.89+.14*cos(30*u+4*v)-.29*exp(-6*v));
 return mix(c,[53,20,13],line(d,.025)+line(d-.29,.012)*.49)
}
function braid(u,v){
 let d=mod(v*8-u*2);
 return mix(mul([206,143,78],.76+.31*sin(PI*d)),ink,line(d,.14,.12));
}
function skull(u,v,cap,x,y){
 // Flat frontal facet, temples, occiput. One painted skull survives at game size.
 const d=abs(u-.375),f=(u-.375)*4;
 let base=mul([233,191,133],.8+.12*sin(8*u+4*v)+.08*cos(31*u+11*v));
 let bone=sample(1347.5+f*37,381+61*v);
 if(bone[1]>218&&bone[2]>189)bone=base;
 return mix(base,bone,clamp((.151-d)*35)*clamp((.992-v)*23)*clamp(v*22));
}

// +Y up, +Z forward. Rings are ordered from high to low, perpendicular to each local spine.
function loft(name,rows,n,shader,{dir=[0,0,1],phase=0,vertical=false,weight=1}={}){
 const obj={name,group:'Bag',bone:'Torso',verts:[],tri:[],uv:[],tex:'Bag'};
 output.push(obj);
 const chart=(w,h)=>{const a={w:w*weight,h:h*weight,shader};charts.push(a);return a};
 const pts=[],rings=[],perimeter=[],height=[0],last=rows.length-1,centers=rows.map(r=>r.slice(0,3));
 for(let j=0;j<=last;j++){
  const p=centers[j],dx=rows[j][3],dz=rows[j][4]||dx;
  const T=vertical?[0,-1,0]:unit(sub(centers[min(j+1,last)],centers[max(0,j-1)]));
  const X=unit(cross(dir,T)),Z=cross(T,X);
  let r=[];
  for(let i=0;i<n;i++){
   let t=i/n,a=tau*(t-.5+phase),x=sin(a),z=cos(a);
   let pos=add(p,add(mul(X,x*dx),mul(Z,z*dz)));
   if(dx||!i)pts.push(pos);
   r.push({id:pts.length-1,pos,x,z,t});
  }
  rings.push(r);
  let length=0,h=0;
  for(let i=0;i<n;i++){
   const q=r[i];q.s=length;
   length+=hypot(...sub(q.pos,r[(i+1)%n].pos));
   if(j)h+=hypot(...sub(q.pos,rings[j-1][i].pos))/n;
  }
  if(j)height.push(height[j-1]+h);
  perimeter.push(length);
 }
 obj.verts=pts.flat();
 const width=max(...perimeter);
 const separated=!perimeter[0]&&!perimeter[last]&&last===2;
 // A diamond blade has four disconnected side panels, each padded on all sides.
 // Cut the barrel into five two-panel gores. Avoid tangential shearing at the narrow throat.
 const step=separated?1:name==='HuntingPack'?2:n;
 const arc=(j,i)=>i===n?perimeter[j]:rings[j][i].s;
 const strips=Array.from({length:n/step},(_,k)=>{
  const a=k*step,b=a+step;
  const span=max(...rings.map((_,j)=>arc(j,b)-arc(j,a)));
  return {atlas:chart(span,height[last]),a,b,span};
 });
 function face(ch,a,b,c){
  obj.tri.push([a.id,b.id,c.id]);
  for(let pt of [a,b,c])obj.uv.push([ch,pt]);
 }
 function side(i,j,f){
  const q=rings[j][i%n],tip=!perimeter[j],v=height[j]/height[last],t=tip?(f+.5)/n:i/n;
  let u=.5+((i===n?perimeter[j]:q.s)-perimeter[j]*.5)/width;
  if(tip){
   const q=j?j-1:j+1;
   u=.5+((rings[q][f].s+(f===n-1?perimeter[q]:rings[q][f+1].s))/2-perimeter[q]*.5)/width;
  }
  if(separated)u=tip?.5:i-f;
  else if(step<n){
   const {a,b,span}=strips[f/step|0];
   u=.5+(arc(j,i)-(arc(j,a)+arc(j,b))*.5)/span;
  }
  return {...q,u,v,t};
 }
 for(let j=1;j<=last;j++)for(let i=0;i<n;i++){
  const a=side(i,j-1,i),b=side(i,j,i),c=side(i+1,j,i),d=side(i+1,j-1,i);
  const strip=strips[i/step|0].atlas;
  if(b.id!==c.id)face(strip,a,b,c);
  if(a.id!==d.id)face(strip,a,c,d);
 }
 for(const j of [0,last]){
  if(!perimeter[j]) continue;
  const w=rows[j][3],depth=rows[j][4]||w,ch=chart(w*2,depth*2);
  const pts=rings[j].map(({id,x,z,t})=>({id,x,z,t,u:.5+.5*x,v:.5+(j?-.5:.5)*z,cap:j?1:-1}));
  for(let i=1;i<n-1;i++)face(ch,pts[0],pts[j?i+1:i],pts[j?i:i+1]);
 }
}
loft('HuntingPack',[
 [-1.67,4.31,-1.45,.46,.32],
 [-1.62,3.83,-1.51,.97,.634],
 [-1.56,3.13,-1.498,1.10,.711],
 [-1.55,2.40,-1.436,.989,.615],
 [-1.54,2.01,-1.4,.51,.305]
],10,sack,{vertical:true,phase:.45});
loft('Carry Strap',[
 [-1.60,3.98,-1.26,.24,.093],
 [-1.56,4.40,-.29,.242,.093],
 [-1.46,4.25,.71,.24,.092],
 [-1.38,3.59,1.28,.238,.091],
 [-1.34,2.98,1.245,.23,.087]
],4,leather,{phase:.125,dir:[0,1,.6]});
for(const [id,x,y,z,root] of [[1,-1.86,5.25,-1.58,-1.81],[2,-1.36,5.68,-1.372,-1.59],[3,-1.601,5.075,-1.812,-1.7]]){
 loft('Spear_'+id,[[x,y,z,0],[x-.01,y-.437,z,id===3?.115:.153,.08],[x,y-.663,z,0]],4,steel);
 loft('Shaft_'+id,[[x,y-.546,z,.119],[root,3.85,z,.107]],3,wood);
}
loft('Antler',[
 [-2.49,4.85,-1.21,0],[-2.418,4.5,-1.21,.087],[-2.205,4.289,-1.26,.127],[-1.78,3.88,-1.35,.157]
],3,bone);
loft('AntlerTine1',[
 [-2.823,4.173,-1.238,0],[-2.704,4.039,-1.24,.082],[-2.397,3.963,-1.266,.098],[-1.848,3.893,-1.32,.132]
],3,bone);
loft('AntlerTine2',[
 [-2.125,4.62,-1.32,0],[-2.169,4.411,-1.31,.074],[-2.092,4.181,-1.309,.119]
],3,bone);
loft('HornRear',[
 [-2.085,4.91,-1.672,0],[-2.045,4.525,-1.727,.084],[-1.91,4.303,-1.732,.124],[-1.782,4.01,-1.657,.16]
],3,bone);
loft('HornRearTine',[
 [-2.613,4.538,-1.718,0],[-2.413,4.318,-1.717,.091],[-1.872,4.16,-1.686,.144]
],3,bone);
loft('PackRibbon',[
 [-1.925,4.297,-1.16,.114,.081],[-2.404,3.867,-1.055,.231,.115],[-2.737,3.298,-1.092,0]
],3,fabric,{dir:[0,0,-1]});
loft('PackRibbonBack',[
 [-1.654,4.274,-1.82,.122,.083],[-1.917,3.737,-2.14,.233,.122],[-2.134,3.126,-2.176,0]
],3,fabric);
for(const [id,x,y,z,fx,fz,ax,ay,az] of [
 [1,-2.396,2.89,-1.884,-.475,-.88,-2.02,4.02,-1.837],
 [2,-1.789,2.727,-2.298,-.11,-.99,-1.781,4.068,-2.015],
 [3,-2.554,2.887,-1.066,-.51,.86,-2.288,3.94,-1.053],
 [4,-2.236,2.674,-.87,-.22,.976,-2.21,3.828,-.997],
]){
 const s=id<3?'Skull_'+id:'Trophy_'+(id-2);
 loft(s,[[x,y+.26,z,0],[x,y+.139,z,.234,.171],[x,y-.097,z,.171,.154],[x,y-.263,z,0]],4,skull,
    {phase:.125,dir:[fx,0,fz],weight:1.55});
 loft(id<3?'Cord_'+id:'Lace_'+(id-2),[[ax,ay,az,.05],[x,y+.157,z,.047]],3,braid,{weight:.86});
}

// Non-overlapping shelf packing and edge extrusion for mipmaps.
for(const c of charts)if(c.h>c.w){ [c.h,c.w]=[c.w,c.h];c.rotate=true }
charts.sort((a,b)=>b.h-a.h);
function pack(density){
 let x=0,y=0,h=0;
 for(const c of charts){
  let w=max(9,Math.ceil(c.w*density)),height=max(9,Math.ceil(c.h*density));
  if(x+w+margin*2>N){x=0;y+=h;h=0}
  if(x+w+margin*2>N||y+height+margin*2>N)return false;
  Object.assign(c,{x:x+margin+.5,y:y+margin+.5,width:w-1,height:height-1});
  x+=w+2*margin;h=max(h,height+2*margin);
 }
 return true
}
let density=190;while(!pack(density))density*=.996;
let total=0,areaMin=Infinity,area=0;
for(const o of output){
 let map=o.uv.map(([c,q])=>({...q,ch:c,l:c.x+c.width*(c.rotate?1-q.v:q.u),k:c.y+c.height*(c.rotate?q.u:q.v)}));
 o.uv=map.flatMap(q=>[q.l/N,1-q.k/N]);
 let vol=0,edges=new Map();
 for(let f=0;f<o.tri.length;f++){
  total++;
  let [a,b,c]=map.slice(f*3,f*3+3),[A,B,C]=o.tri[f].map(i=>o.verts.slice(3*i,3*i+3));
  vol+=dot(A,cross(B,C))/6;
  if(hypot(...cross(sub(B,A),sub(C,A)))<1e-8)throw Error('Collapsed 3D triangle '+o.name);
  for(const [i,j] of [[a,b],[b,c],[c,a]]){
   const key=i.id+'_'+j.id;
   if(edges.has(key))throw Error('Duplicated edge '+key+' '+o.name);
   edges.set(key,1);
  }
  let x=b.l-a.l,y=b.k-a.k,s=c.l-a.l,t=c.k-a.k,det=x*t-y*s;
  if(!(det<-.001))throw Error('UV winding '+o.name+' '+det);
  areaMin=min(areaMin,-det*.5);area-=det*.5;
  for(let j=floor(min(a.k,b.k,c.k));j<=max(a.k,b.k,c.k);j++){
   for(let i=floor(min(a.l,b.l,c.l));i<=max(a.l,b.l,c.l);i++){
    const u=i+.5-a.l,v=j+.5-a.k,k2=(u*t-v*s)/det,k3=(v*x-u*y)/det,k1=1-k2-k3;
    if(min(k1,k2,k3)<-1e-5)continue;
    const attr=s=>k1*a[s]+k2*b[s]+k3*c[s];
    const p=j*N+i;
    let col=a.ch.shader(attr('t'),attr('v'),a.cap,attr('x'),attr('z'));
    if(!col.every(Number.isFinite))throw Error(o.name);
    for(let k=0;k<3;k++)px[p*4+k]=max(0,min(255,round(col[k])));
    mask[p]=1;
   }
  }
 }
 for(const s of edges.keys())if(!edges.has(s.split('_').reverse().join('_')))throw Error('Open boundary '+o.name);
 if(vol<=0)throw Error('Winding '+o.name);
}
if(total>370)throw Error('Budget exceeded');
for(let n=1;n<=margin+2;n++)for(let p=0;p<mask.length;p++)if(!mask[p]){
 for(let q of [p-1,p+1,p-N,p+N,p-N-1,p+N-1,p-N+1,p+N+1])if(mask[q]&&mask[q]<=n){
  for(let k=0;k<3;k++)px[4*p+k]=px[4*q+k];
  mask[p]=n+1;break;
 }
}
for(let p=0;p<N*N;p++){
 if(!mask[p]){px[4*p]=70;px[4*p+1]=39;px[4*p+2]=25}
 px[4*p+3]=255;
}
fs.writeFileSync(path.resolve(__dirname,'../Bag.png'),PNG.sync.write(tex,{colorType:2}));
fs.writeFileSync(path.resolve(__dirname,'bag.json'),JSON.stringify(output,(_,n)=>typeof n==='number'?+n.toFixed(7):n));
console.log({total,parts:output.length,density,charts:charts.length,areaMin,areaFraction:area/(N*N)});

