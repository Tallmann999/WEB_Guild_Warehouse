'use strict'
// Bake two independent, non-overlapping atlases from Thorn's original material
// and reference art. ART3D should point at the art-to-3d folder holding lib/.
const path = require('node:path'), fs = require('node:fs');
const kit = process.env.ART3D || path.join(require('node:os').homedir(),'.codex/skills/art-to-3d/scripts');
const {source,atlas,T,clamp,mix,lerp,shade,ramp} = require(path.resolve(kit,'lib/mesh.cjs'));
const root=path.dirname(__dirname), parts=[], stats={};
const {hypot,abs,min,max,round}=Math;
const layers={Body:atlas(1024,[59,33,24]),Belt:atlas(512,[65,33,19])};
const sizes={Body:1024,Belt:512};
const v3=p=>new T.Vector3(...p);
const quant=(u)=>+u.toFixed(7);
const tile=x=>1-Math.abs(x-2*Math.floor(x/2)-1);
const rects={Body:[],Belt:[]};
function patch(tex,rect,fn,pad=6) {
 const [x,y,w,h]=rect, res=sizes[tex];
 for(const [a,b,c,d,p] of rects[tex]) {
  if(!(x+w+pad+p<=a || a+c+p+pad<=x || y+h+pad+p<=b || b+d+p+pad<=y))throw Error('Insufficient padding: '+rect)
 }
 if(x<pad||x+w+pad>res||y<pad||y+h+pad>res)throw Error('Out of bounds: '+rect);
 rects[tex].push([...rect,pad]);layers[tex].patch(rect,fn,pad);
 return (u,v)=>[(x+u*w)/res,1-(y+v*h)/res];
}
function part(name,group){
 const p={name,group,bone:group==='Body'?name:'Torso',verts:[],tri:[],uv:[],tex:group};
 parts.push(p);
 const vertex=(...xyz)=>p.verts.push(...xyz.map(quant))/3-1;
 const V=i=>v3(p.verts.slice(3*i,3*i+3));
 function face(q,tex,rev=false){
  if(rev){q=q.slice().reverse();tex=tex.slice().reverse()}
  for(let i=1;i<q.length-1;i++){
   const ix=[0,i,i+1];p.tri.push(ix.map(j=>q[j]));p.uv.push(...ix.flatMap(j=>tex[j]).map(quant))
  }
 }
 return {vertex,V,face};
}
function lengthTable(coords) {
 const a=[0];
 for(let i=0;i<coords.length;i++){
  const [x,y]=coords[i],[u,v]=coords[(i+1)%coords.length];
  a.push(a.at(-1)+hypot(x-u,y-v))
 }
 return a.map(x=>x/a.at(-1));
}
async function bake(){
 const skin=await source(path.resolve(root,'Source/Outfit-paint.png'),[1254,1254]);
 const art=await source(path.resolve(root,'../../Visitors2D/Views/03-Thorn/01-front.png'),[527,809]);
 const quadrant=(i,j)=>(u,v)=>skin(627*i+3+620*u,627*j+3+620*v);
 const jacket=quadrant(0,0),arm=quadrant(0,1),boot=quadrant(1,1);
 const leather=(u,v)=>skin(138+123*tile(u)+12*tile(v),334+147*tile(v)+14*tile(u));
 const hide=(u,v)=>skin(763+124*u,8+107*v);
 function bootSide(u,v,side) {
  // Keep the lacing on the front, carry the welt, heel and fur around the boot.
  if(side===0)return boot(u,v);
  const x=side===1?1-u:side===2?u:1-u;
  const color=boot(x,v);
  const k=ramp(v,.457,.50)*ramp(v,.845,.818);
  if(!k)return color;
  const seam=side===2?ramp(abs(x-.5),.03,.01):0;
  let c=shade(leather(x*1.35+.3*side,(v-.5)*3.1),1.08+.043*Math.cos(6*x));
  if(seam)c=lerp(c,skin(90,312+200*(v-.5)),seam);
  const d=min(u,1-u);
  if(d<.145)c=lerp(color,c,ramp(d,.055,.145));
  return lerp(color,c,k);
 }
 function armSide(u,v,side,isLeft) {
  const x=side%2?1-u:u;
  const s=arm(x,v);
  const outer=isLeft?1:3;
  const k=ramp(v,.207,.234)*ramp(v,.489,.464);
  if(side===0||side===outer||!k)return s;
  return lerp(s,hide(x,(v-.20)*3.3),k*ramp(min(u,1-u),.01,.29));
 }
 function torsoSide(u,v,side){
  if(side===0)return jacket(u,v);
  // Continue the decorated breast strap across the back, with one brass buckle.
  // Keep the waist band level around the whole torso.
  if(side===2){
   const x=1-u;
   let c=jacket(x,v);
   if(v>.826)c=jacket(.252+.12*tile(u*3.1),v);
   return c;
  }
  const x=side===1?1-.12*tile(u*2):.12*tile(u*2);
  if(v>.827)return jacket(x,v);
  const fur=skin(318+251*u,6+v*530);
  const c=lerp(fur,leather(u*1.6,v*3.5),ramp(v,.185,.275));
  return lerp(jacket(x,v),c,ramp(min(u,1-u),0,.23));
 }
 function body(name,cx,low,high,x,z,b,yBand,capIndex){
  const torso=name==='Torso',leg=name.endsWith('Leg');
  const geo=part(name,'Body'),{V,vertex,face}=geo;
  const corners=[[-x+b,z],[x-b,z],[x,z-b],[x,-z+b],[x-b,-z],[-x+b,-z],[-x,-z+b],[-x,z-b]];
  const arc=lengthTable(corners),h=torso?0:b;
  const ring=[low+h,high-h].map(y=>corners.map(([a,c])=>vertex(a+cx,y,c)));
  // A single strip per limb, cut along a rear-facing bevel. UV follows the
  // eight actual edge lengths. Two independent cap islands finish each part.
  const shift=4,base=arc[shift];
  const s=Array.from({length:9},(_,j)=>arc[(j+shift)%8]+(j+shift>=8?1:0)-base);
  const wrap=patch('Body',yBand,(u,v)=>{
   const sideIndex=Math.min(7,s.findIndex(t=>t>=u)-1);
   const i=(sideIndex+shift)%8,side=i>>1;
   const t=(u-s[sideIndex])/(s[sideIndex+1]-s[sideIndex]);
   const point=(k,a)=>torso?torsoSide(a,v,k):leg?bootSide(a,v,k):armSide(a,v,k,cx>0);
   return i%2?lerp(point(side,1),point((side+1)%4,0),t):point(side,t)
  });
  for(let j=0;j<8;j++){
   const i=(j+shift)%8,k=(i+1)%8;
   face([ring[0][i],ring[0][k],ring[1][k],ring[1][i]],
    [wrap(s[j],1),wrap(s[j+1],1),wrap(s[j+1],0),wrap(s[j],0)])
  }
  for(const a of [0,1]){
   const y=a?high:low;
   const tileRect=torso?[774,6+144*a,244,132]:[6+(capIndex*2+a)*128,870,116,148];
   const painter=(u,v)=>a?leg?skin(821+187*u,630+173*v):skin(332+(torso?270:195)*u,7+170*v)
    :torso?shade(leather(u*2,v),.61):leg?shade(skin(663+206*tile(u*1.25),1197+46*tile(v*4.6)),.77+.13*Math.cos(v*44)):skin(763+98*u,5+101*v);
   const uv=patch('Body',tileRect,painter);
   const coords=i=>uv(.5+(V(i).x-cx)/(2*x),.5+(a?1:-1)*V(i).z/(2*z));
   const strip=ring[a],cap=(q)=>face(q,q.map(coords),!a);
   if(torso){
    for(let i=1;i<7;i++)cap([strip[0],strip[i],strip[i+1]]);
   }else{
    const top=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([i,k])=>vertex(cx+(x-b)*i,y,(z-b)*k));
    for(let i=0;i<4;i++){
     const l=(i+1)%4;
     cap([strip[2*i],strip[2*i+1],top[l],top[i]]);
     cap([strip[2*i+1],strip[2*l],top[l]]);
    }
    cap(top);
   }
  }
 }
 body('Torso',0,2.004,4,1,.507,.035,[6,6,756,276],null);
 for(const [k,d] of [[0,-1],[1,1]]){
  const label=k?'Left':'Right';
  body(label+' Arm',d*1.522,2,4,.5,.5,.043,[6+k*512,294,500,276],k);
  body(label+' Leg',d*.5,0,2.025,.496,.499,.036,[6+k*512,582,500,276],k+2)
 }

 function belt(name,outline,point,faces,inside,side) {
  const {face,vertex}=part(name,'Belt');
  const rings=[0,1].map(a=>outline.map(([x,y])=>vertex(...point(x,y,a))));
  let triangles=T.ShapeUtils.triangulateShape(outline.map(([x,y])=>new T.Vector2(x,y)),[]);
  for(const tri of triangles){
   const coords=tri.map(i=>outline[i]);
   face(tri.map(i=>rings[0][i]),coords.map(([x,y])=>faces(x,1-y)));
   face(tri.map(i=>rings[1][i]),coords.map(([x,y])=>inside(1-x,1-y)),true)
  }
  const arc=lengthTable(outline.map(([x,y])=>point(x,y,0)));
  for(let i=0;i<outline.length;i++){
   const j=(i+1)%outline.length;
   face([rings[0][i],rings[1][i],rings[1][j],rings[0][j]],
    [side(arc[i],0),side(arc[i],1),side(arc[i+1],1),side(arc[i+1],0)])
  }
 }
 const dims=[[-.90,1.93,.44,.465,.782,.195,-.148],[-.50,2.035,.446,.47,.848,.28,-.09],[.566,1.99,.306,.444,.748,.25,.16]];
 for(const [i,[cx,cy,w,h,z,d,r]] of dims.entries()){
  const x=5+96*i;
  const front=patch('Belt',[x,27,86,98],(u,v)=>{
   const a=i===2?1-u:u;
   const c=art(mix(206,195,v)+a*37,448+v*60+1.5*a);
   return shade(c,1-.085*abs(i-1))
  },5);
  const back=patch('Belt',[x,135,86,98],(u,v)=>shade(leather(u,v),1.21-.1*i),5);
  const band=patch('Belt',[5,252+i*85,i===2?385:425,i===0?49:66],(u,v)=>{
   const c=leather(u*4.7,v);
   if(v<.18)return lerp(skin(148+90*tile(u*6),527+111*v),c,ramp(v,.10,.18));
   return shade(c,1.02-.14*v)
  },5);
  const profile=[[.07,1],[0,.85],[.026,.108],[.16,.00],[.85,.02],[1,.15],[.974,.98]];
  belt('Pouch_'+(i+1),profile,(u,v,t)=>{
   const a=(u-.5)*w*(1-.09*t),b=(v-.5)*h*(1-.03*t);
   return [cx+a*Math.cos(r)+b*Math.sin(r),cy+b*Math.cos(r)-a*Math.sin(r),mix(z,.487,t)+.035*(.5-v)]
  },front,back,band)
 }
 const sash=(u,v)=>art(291+46*u+7*v,480+122*v-3*u);
 const front=patch('Belt',[293,27,102,212],sash,5);
 const back=patch('Belt',[405,27,102,212],(u,v)=>shade(sash(1-u,v),.87),5);
 const side=patch('Belt',[5,5,502,12],(u,v)=>shade(sash(.17+.5*v,tile(3*u)),.73),5);
 belt('Sash',[[.015,1],[.0,.62],[.115,.046],[.257,.19],[.425,.0],[.65,.18],[.81,.035],[1,.42],[.9,1]],
  (u,v,t)=>[-.076+u*.44+.059*(1-v),1.085+v*1.078,.677+.030*(1-v)-.058*t-.145*v**6+.016*Math.sin(u*6.28)],front,back,side);
 for(const p of parts){
  const res=sizes[p.tex],edges=new Map();
  let volume=0,minArea=Infinity,areaTotal=0,texTotal=0;
  let v=i=>v3(p.verts.slice(3*i,3*i+3));
  p.tri.forEach((tri,i)=>{
   for(let j=0;j<3;j++){
    const a=tri[j],b=tri[(j+1)%3],tag=a+','+b;
    if(edges.has(tag))throw Error(p.name+' repeated edge '+tag);edges.set(tag,b+','+a)
   }
   const [a,b,c]=tri.map(v);
   volume+=a.dot(b.clone().cross(c))/6;
   const area=b.sub(a).cross(c.sub(a)).length()*.5;
   const [u,vv,w,x,y,z]=p.uv.slice(i*6,6+i*6);
   const tex=((w-u)*(z-vv)-(x-vv)*(y-u))*.5*res*res;
   if(area<1e-8||tex<=.05)throw Error(p.name+' area '+area+' UV area '+tex);
   minArea=min(minArea,tex);areaTotal+=area;texTotal+=tex
  });
  for(const e of edges.values())if(!edges.has(e))throw Error(p.name+' open edge '+e);
  if(volume<1e-7||p.uv.some(x=>x<=0||x>=1))throw Error('Invalid setup '+p.name);
  stats[p.name]={tri:p.tri.length,minUVpx:+minArea.toFixed(2),density:round(Math.sqrt(texTotal/areaTotal)),volume:+volume.toFixed(3)}
 }
 
 // Positive area requires overlap in the projections on all separating axes.
 for(const tex of Object.keys(sizes)){
  const ts=parts.filter(p=>p.tex===tex).flatMap(p=>p.tri.map((_,i)=>[0,1,2].map(j=>p.uv.slice(6*i+2*j,6*i+2*j+2))));
  const disjoint=(a,b)=>a.some(([x,y],i)=>{
    const [u,v]=a[(i+1)%3];
    return b.every(([s,t])=>(u-x)*(t-y)-(v-y)*(s-x)<=1e-10)
  });
  for(let i=0;i<ts.length;i++)for(let j=i+1;j<ts.length;j++){
    if(!disjoint(ts[i],ts[j])&&!disjoint(ts[j],ts[i]))throw Error('UV collision '+tex+' '+i+' '+j);
  }
  console.log(tex,rects[tex].length,'separate islands, no overlaps');
 }
 const count=parts.reduce((s,p)=>s+p.tri.length,0);
 console.table(stats);console.log('Total',count);
 if(count>310)throw Error('Budget exceeded');
 for(const [tex,a] of Object.entries(layers))await a.image().png().toFile(path.join(root,tex+'.png'));
 fs.writeFileSync(path.join(__dirname,'body.json'),JSON.stringify(parts))
}
bake().catch(e=>{console.error(e);process.exitCode=1});

