'use strict';
const fs=require('fs'),path=require('path'),os=require('os');
const {source,atlas,T,lerp,shade,clamp}=require(path.join(process.env.ART3D||path.join(os.homedir(),'.codex/skills/art-to-3d/scripts'),'lib/mesh.cjs'));
const cast=require('./cast.json'),{sin,cos,hypot,PI,max,min,abs}=Math;
process.chdir(path.dirname(__dirname));
const base='../ThornR6/V2/',read=n=>JSON.parse(fs.readFileSync(base+'Source/'+n+'.json','utf8')),raw=read('body'),head=read('headcape'),pack=read('bag');
const tile=t=>1-abs(1-(t-2*Math.floor(t/2))),tau=2*PI;
const mats={Rowan:[497,345,628,906],Bran:[441,335,625,942],Mirra:[536,313,625,943],Finn:[470,321,625,941],Gaston:[502,338,626,940],Hald:[550,318,625,941]};
async function build(spec){
const {id}=spec,dir=id==='Thorn'?base:id+'/';fs.mkdirSync(dir,{recursive:true});
if(id==='Thorn'){const list=[...raw,...head,...pack,...read('wolf')];fs.writeFileSync(dir+'Parts.json',JSON.stringify(list));return}
const [Y,A,B,C]=mats[id],src=await source('Source/Paint/'+id+'.png',[1254,1254]),paint=await source(base+'Source/Trim-paint.png',[1254,1254]),fur=await source(base+'Source/Fur-paint.png',[1254,1254]);
const crop=(x,y,w,h)=>(u,v)=>src(x+clamp(u)*w,y+clamp(v)*h);
const coat=crop(6,Y+7,A-12,1238-Y),arm=crop(A+8,Y+8,B-A-16,1234-Y),legs=crop(B+9,Y+10,(C-B-20)*(['Finn','Bran','Hald'].includes(id)?.485:1),1231-Y),cloth=crop(C+7,Y+7,1240-C,1233-Y);
const weave=(u,v)=>cloth(tile(1.86*u+.01),v),leather=(u,v)=>paint(12+580*u,654+570*v),gold=(u,v)=>paint(645+581*u,652+526*v);
const atlasMap=(name,size=1024)=>{let a=atlas(size,[52,33,21]);return {add:(r,f)=>a.patch(r,f,5),save:()=>a.image().png().toFile(dir+name+'.png')}};
let parts=structuredClone(raw.slice(0,5));
const h=structuredClone(head[0]);parts.push(h);
const H=atlasMap('Head'),D=atlasMap('Body');
const hair=crop(9,8,198,Y-15);
H.add([6,7,1012,513],(u,v)=>{
 const x=id==='Mirra'?.5+(u-.5)*(.6+.4*(abs(u-.5)*2)**2):u;
 const t=src(7+x*1238,5+v*(Y-11));return lerp(t,src(8,5+v*(Y-11)),clamp((abs(u-.5)-.454)*31))
});
H.add([6,531,487,485],hair);H.add([509,531,506,485],(u,v)=>hair(v,1-u));await H.save();
if(id==='Bran'||id==='Rowan')for(let i=0;i<80;i++){let r=i>>4;h.verts[i*3]*=[1.33,1.1,1.04,1.04,1.12][r];if(r===0)h.verts[i*3+1]=3.982}
// Insert extra contours in the original R6 perimeter strip, retaining its seam
// and the two bevelled end charts. Rows run from knuckles / sole to shoulder.
function profileLimb(p,rows){
 const leg=p.name.endsWith('Leg'),sign=p.name.startsWith('Right')?-1:1;
 const cx=sign*(leg?.5:1.522),V=p.verts,uv=p.uv.splice(0,96);p.tri.splice(0,16);
 const shape=(i,j,[t,y,w,d,x,z],dy=0)=>{
  V[i*3]=cx+sign*x+(V[j*3]-cx)*w;V[i*3+1]=y+dy;V[i*3+2]=V[j*3+2]*d+z
 };
 const contour=[0];
 for(const row of rows.slice(1)){
  contour.push(V.length/3);
  for(let i=0;i<8;i++)shape(V.length/3,i,row)
 }
 contour.push(8);
 for(let i=16;i<20;i++)shape(i,i,rows[0],leg?-.036:-.043);
 for(let i=0;i<8;i++)shape(i,i,rows[0]);
 const heights=[...rows.map(r=>r[0]),1];
 for(let k=0;k<contour.length-1;k++)for(let j=0;j<8;j++){
  const a=(j+4)%8,b=(a+1)%8,l=contour[k],h=contour[k+1];
  p.tri.push([l+a,l+b,h+b],[l+a,h+b,h+a]);
  const U=uv[12*j],W=uv[12*j+2],Y=t=>uv[1]+(uv[5]-uv[1])*t,m=Y(heights[k]),n=Y(heights[k+1]);
  p.uv.push(U,m,W,m,W,n,U,m,W,n,U,n)
 }
}
if(id==='Rowan'){
 for(let p of [parts[1],parts[3]])profileLimb(p,[[0,2.043,.70,.68,0,.065],[.168,2.364,.805,.793,0,.027],[.218,2.461,.765,.753,0,.012]]);
 for(let p of [parts[2],parts[4]])profileLimb(p,[[0,.036,.981,1.22,0,.122],[.229,.459,.881,.937,0,.018]]);
}
if(id==='Bran')for(let p of [parts[1],parts[3]])profileLimb(p,[
 [0,1.508,.54,.56,-.446,.454],[.076,1.617,.736,.74,-.314,.39],
 [.199,1.823,.786,.793,-.119,.191],[.246,1.957,.734,.747,-.049,.101],
 [.29,2.008,.929,.92,-.038,.077],[.52,2.584,.888,.875,.044,.007]]);
function rowanBand(leg,s,u,v,k){
 // Only the front panel carries toes or fingers. On the sides carry the
 // leather bindings around the heel / forearm, then resolve into the back.
 const front=s===0,side=s%2,flip=k?1-u:u;
 if(leg){
  if(v<.285)return legs(.056+.89*flip,v);
  if(v>.925)return shade(legs(.095+.803*flip,.929+.061*(v-.925)/.075),front?1:.79);
  if(front)return legs(.5+(flip-.5)*(v<.43?.96:v<.815?.60:.786),v);
  const x=s===1?u:1-u;
  const body=legs(.24+.52*flip,.45+tile((v-.43)/.28)*.263);
  const sole=shade(leather(.19+.55*u,.13+v*.63),v>.906?.65:.92);
  const base=v<.43?legs(.139+.721*flip,v):v<.76?body:sole;
  if(!side)return shade(base,.79);
  const toe=legs(.5+(s===1?1:-1)*(k?-1:1)*(.285-.34*x),v);
  return lerp(toe,base,clamp((x-.14)*1.8))
 }
 if(v<.79){
  const half=v<.235?.44:v<.49?.298:v<.63?.301:.24;
  return shade(arm(.5+(flip-.5)*half*2,v),s===2?.8:1)
 }
 const t=(v-.79)/.21;
 if(front)return arm(.5+(flip-.5)*.705,.807+.119*t);
 const hand=arm(.325+.285*u,.82+.061*t);
 return shade(hand,(s===2?.77:.92)*(1-.24*clamp((t-.86)*8)))
}
function gauntlet(x,v){
 const j=(4*x)%1,edge=min(j,1-j),f=sin(PI*j),crease=abs(v-.47+.054*cos(x*PI*8));
 const t=leather(.25+.49*v,.09+.77*x)[0],tone=(83+.5*t)*(.44+.75*f**.6);
 const light=(edge<.064||v<.05||v>.935)?.29:crease<.025?.52:crease<.054?1.26:1+.18*cos((v-.26)*7);
 return shade([tone*1.2,tone*.83,tone*.603],light)
}
function endMap(leg,k,u,v){
 if(leg){
  const border=min(u,1-u,v,1-v);
  const notch=abs(((v*8+.4*abs(2*u-1))%1)-.5);
  return shade(leather(u,v),border<.051?.21:border<.095?.76:notch<.11?.19:.45)
 }
 if(id==='Bran')return gauntlet(v,k?1-u:u);
 if(id==='Rowan'){
  const x=k?1-u:u;
  return shade(arm(.5+(x-.5)*.68,.924+.064*tile(v*1.52)),1-.31*v)
 }
 return arm(.188+u*.623,.837+.136*v)
}
const back=(u,v)=>['Gaston','Hald'].includes(id)?leather(u,v):cloth(u,v);
for(let [i,p] of parts.slice(0,5).entries()){
 const tr=i===0,leg=p.name.endsWith('Leg'),k=i>2?1:0,band=tr?[6,6,756,276]:[6+k*512,leg?582:294,500,276];
 const ring=p.verts.slice(0,24),ar=[0];
 for(let j=0;j<8;j++){let a=3*((j+4)%8),b=3*((j+5)%8);ar.push(ar.at(-1)+hypot(ring[a]-ring[b],ring[a+2]-ring[b+2]))}
 const q=ar.map(v=>v/ar.at(-1)),pattern=(s,u,v)=>{
 if(tr)return s===0?coat(u,v*.92):back(s%2?u*.43:u,v);
 if(id==='Rowan')return rowanBand(leg,s,u,v,k);
 if(id==='Bran'&&!leg){
  if(v>.798){
   if(s===0||s===2)return shade(leather(u,v),v>.946?.91:1.11);
   return gauntlet(k?1-u:u,(1-v)*4.95);
  }
  if(v>.744)return shade(gold(u,v),v>.786?.49:1.04);
  return arm(.134+.713*(k?1-u:u),v*1.14)
 }
 if(leg)return legs(s%2?1-u:u,v);
 const a=arm(s%2?1-u*.88:.07+u*.86,v*.974);
 return shade(a,s===2?.82:1)
 };
 D.add(band,(u,v)=>{let j=0;while(j<7&&q[j+1]<u)j++;const t=(u-q[j])/(q[j+1]-q[j]),s=((j+4)%8)>>1;return j%2?lerp(pattern(s,1,v),pattern((s+1)%4,0,v),t):pattern(s,t,v)});
 for(let a=0;a<2;a++)D.add(tr?[774,6+144*a,244,132]:[6+(((leg?2:0)+k)*2+a)*128,870,116,148],(u,v)=>tr?back(u,v):a?(leg?shade(legs(u,.08*v),.9):arm(.28+u*.43,.02+.12*v)):endMap(leg,k,u,v))
}
if(id==='Bran'){
 // The gloved thumbs use space beside the shoulder caps on the body atlas.
 for(let k=0;k<2;k++){
  const p=parts[k?3:1],x=134+k*256;
  for(let i=0;i<p.uv.length;i+=2){
   const u=p.uv[i]*1024,v=(1-p.uv[i+1])*1024;
   if(v>866&&u>x-1&&u<x+117)p.uv[i+1]=1-(870+(v-870)*.315)/1024
  }
  D.add([x,870,116,47],(u,v)=>arm(.28+u*.43,.02+.12*v))
 }
}else await D.save();
const mantle=['Rowan','Bran','Finn','Mirra'].includes(id);
if(mantle){
 const c=structuredClone(head[2]);parts.push(c);
 for(let i=0;i<c.verts.length;i+=3){const t=clamp((3.1-c.verts[i+1])/2);c.verts[i+2]-=.19*t;c.verts[i]*=id==='Bran'?1:.965}
 const M=atlasMap('Cape');M.add([6,6,1012,1012],(u,v)=>shade(weave(u,v),.74));M.add([6,6,618,635],(u,v)=>cloth(tile(u*2.7),v));M.add([637,6,380,388],(u,v)=>shade(cloth(tile(2.1*u),v),.64));await M.save()
}
if(['Rowan','Finn','Bran','Mirra'].includes(id)){
 const pieces=structuredClone(raw.slice(5)).filter(p=>id==='Bran'?p.name==='Sash':id==='Mirra'?p.name==='Pouch_1':true);
 for(let p of pieces)if(p.name==='Sash'){for(let i=0;i<p.verts.length;i+=3){p.verts[i]*=id==='Bran'?2:1;p.verts[i+2]+=.17*clamp(2.08-p.verts[i+1])}}
 parts.push(...pieces);fs.copyFileSync(base+'Belt.png',dir+'Belt.png')
}
const charts={},wood=(u,v)=>shade(leather(tile(v*1.6),.21+.53*u),1.25+.18*sin(u*54+sin(v*7))),iron=(u,v)=>{
 const t=leather(u,v)[0]*.39+69+20*sin(u*16+v*.5);return [t*1.02,t,t*.97]
},brass=(u,v)=>{let x=iron(u,v)[0]*1.53;return [x,x*.67,x*.25]},copper=(u,v)=>{let x=iron(u,v)[0]*1.47;return [x,x*.49,x*.22]},cream=(u,v)=>{let x=leather(u,v)[0]*.42+173;return [x*1.08,x*.94,x*.78]},red=(u,v)=>{let x=leather(u,v)[0];return [x+69,x*.36+12,x*.26+9]},felt=(u,v)=>shade(leather(u,v),1.34);
function chart(key,w,h,fn){
 const o={w,h,fn,links:[]};(charts[key]??=[]).push(o);
 return (u,v)=>({o,u,v})
}
let serial=0;
function loft(k,name,n,rows,fn,bone='Torso',options={}){
 const tex=k==='Hair'?'Knot':k==='Cape'&&mantle?'Shoulder':k,p={name:name+'_'+(++serial),group:k,tex,bone,verts:[],tri:[],uv:[]};parts.push(p);
 const points=[],L=rows.length-1,faces=[];
 function point(a,b,c){
  const v=new T.Vector3(a,b,c);
  if(options.turn)v.sub(options.turn[0]).applyEuler(options.turn[1]).add(options.turn[0]);
  if(bone.endsWith('Arm')&&!(id==='Rowan'&&k==='Wolf')){
   let sign=bone==='Right Arm'?-1:1,center=new T.Vector3(1.522*sign,3.54,0);
   v.sub(center).applyAxisAngle(new T.Vector3(1,0,0),-(sign<0?spec.right:spec.left)*PI/180).add(center)
  }
  points.push(v);p.verts.push(...v.toArray());return points.length-1
 }
 function tri(a,b,c){p.tri.push([a[0],b[0],c[0]]);for(const [,uv] of [a,b,c]){uv.o.links.push([p,p.uv.length,uv.u,uv.v]);p.uv.push(0,0)}}
 const ring=rows.map(([x,y,z,rx,rz=rx],j)=>Array.from({length:n},(_,i)=>{
 const a=tau*(i/n-.5)+(options.phase||0),r=options.flute?1+options.flute*cos(a*options.f):1;
 return point(x+sin(a)*rx*r,y+(options.wave||0)*sin(3*a+.47),z+cos(a)*rz*r)
 }));
 const ds=[0];for(let j=1;j<=L;j++)ds.push(ds.at(-1)+ring[j].reduce((s,id,i)=>s+points[id].distanceTo(points[ring[j-1][i]])/n,0));
 const arc=rows.map((row,j)=>{let a=[0];for(let i=0;i<n;i++)a.push(a.at(-1)+points[ring[j][i]].distanceTo(points[ring[j][(i+1)%n]]));return a});
 const w=max(...arc.map(a=>a[n])),q=options.quality||1,wrap=chart(tex,w*q,ds[L]*q,fn);
 function v(i,j){let t=arc[j][i]/arc[j][n],u=.5+(t-.5)*(options.rect?1:.47+.53*arc[j][n]/w);return [ring[j][i%n],wrap(u,1-ds[j]/ds[L])]}
 for(let j=0;j<L;j++)for(let i=0;i<n;i++){tri(v(i,j),v(i+1,j),v(i+1,j+1));tri(v(i,j),v(i+1,j+1),v(i,j+1))}
 for(let top of [0,1]){
 const j=top*L,[x,y,z,rx,rz=rx]=rows[j],cap=chart(tex,rx*2*q,rz*2*q,options.cap||fn),mid=[point(x,y,z),cap(.5,.5)];
 const t=i=>{let a=tau*(i/n-.5)+(options.phase||0);return [ring[j][i%n],cap(.5+.493*sin(a),.5+(top?1:-1)*.493*cos(a))]};
 for(let i=0;i<n;i++)tri(t(i+1-top),t(i+top),mid)
 }
}
function box(k,name,x,y,z,w,h,d,f,b='Torso',o={}){
 loft(k,name,4,[[x,y-h/2,z,w*.7071,d*.7071],[x,y+h/2,z,w*.7071,d*.7071]],f,b,{...o,phase:PI/4})
}
function bar(k,name,a,b,r,fn,bone='Torso',n=6){
 const [x,y,z]=a,delta=new T.Vector3(...b).sub(new T.Vector3(...a));
 const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize()));
 loft(k,name,n,[a.concat(r),[x,y+delta.length(),z,r]],fn,bone,{turn:[new T.Vector3(...a),rot]})
}
const L='Left Arm',R='Right Arm',hat=(name,n,rows,fn,opts)=>loft('Hair',name,n,rows,fn,'Head',opts);
const gem=(u,v)=>shade(brass(u,v),.94+.28*cos(v*5)),hide=(u,v)=>fur(u*1200,v*1200);
function blade(k,x,y,z,b){
 bar(k,'Grip',[x,y-.08,z],[x,y+.32,z],.081,leather,b);
 box(k,'Guard',x,y-.085,z,.45,.09,.16,brass,b);
 loft(k,'Blade',4,[[x,y-1.08,z,.016,.018],[x,y-.26,z,.156,.064],[x,y-.115,z,.125,.061]],(u,v)=>shade(iron(u,v),1.13+.28*sin(u*25)),b)
}
function shoulder(k,f){
 for(let s of [-1,1]){
 let x=s*1.51;
 loft(k,'Pauldron',10,[[x,3.62,0,.81,.736],[x,3.94,0,.786,.73],[x,4.24,0,.58,.558],[x,4.32,0,.29,.28]],f,'Torso',{wave:.052})
 }}
function apron(f){
 loft('Cape','Apron',12,[[0,1.09,.864,1.105,.106],[0,1.33,.827,1.115,.123],[0,2.24,.552,1.025,.112]],f,'Torso',{wave:.037,rect:true})
}
if(id==='Rowan'||id==='Finn'){
 const bag=structuredClone(pack.filter(p=>['HuntingPack','Carry Strap'].includes(p.name)));
 for(let p of bag){p.tex='Pack';parts.push(p)}
 fs.copyFileSync(base+'Bag.png',dir+'Pack.png');
 shoulder('Cape',weave);
 if(id==='Finn')blade('Wolf',-.967,2.08,.896,'Torso');
 else {
  bar('Wolf','Grip',[1.522,1.882,.144],[1.522,2.27,.144],.094,leather,L);
  box('Wolf','Guard',1.522,1.878,.144,.58,.093,.203,brass,L);
  loft('Wolf','Blade',4,[[1.522,.80,.144,.012,.012],[1.522,1.61,.144,.18,.067],[1.522,1.855,.144,.148,.061]],(u,v)=>{
   const a=(u*4)%1,t=iron(u,v)[0]*(a<.082||a>.916?1.92:1.12+.48*cos(4*PI*u));return [t*.85,t,t*1.16]
  },L)
 }
 if(id==='Rowan'){
  hat('Hood crown',14,[[0,4.85,-.045,.728,.733],[0,5.064,-.048,.692,.68],[0,5.355,-.092,.466,.47],[0,5.56,-.161,.124,.198]],hair);
  loft('Bag','Quiver',9,[[-1.53,3.8,-1.44,.24],[-1.68,4.38,-1.405,.382],[-1.7,4.477,-1.4,.396]],(u,v)=>v<.18?brass(u,v):felt(u,v));
  for(let i=0;i<6;i++){
   let x=-1.9+.078*i,t=x+.082*(i-2.5),z=-1.4+.174*sin(i*1.93),y=5.38+.112*cos(i*4);
   bar('Bag','Arrow',[x,4.399,z],[t,y,z],.043,wood,'Torso',4);
   loft('Bag','Fletching',4,[[t,y-.328,z,.061,.064],[t,y-.144,z,.114,.080],[t,y+.116,z,.067,.053]],(u,v)=>shade(cream(u,v),.72+.12*cos(36*(v+u))))
  }
 }else{
  hat('Ranger brim',16,[[0,4.944,-.074,1.215,1.074],[0,5.034,-.074,1.244,1.1],[0,5.174,-.1,.745,.70]],felt,{wave:.076});
  hat('Felt hat',12,[[0,5.07,-.09,.781,.708],[0,5.255,-.1,.684,.628],[.052,5.665,-.11,.532,.546],[.073,5.707,-.12,.411,.405]],(u,v)=>v>.703?shade(brass(u,v),.77):felt(u,v));
  box('Hair','Buckle',-.148,5.209,.60,.25,.147,.079,brass,'Head');
  loft('Hair','Crimson feather',6,[[-.45,5.21,.40,.065,.028],[-.45,5.495,.40,.187,.055],[-.45,5.84,.40,.163,.05],[-.45,6.21,.40,.03,.021]],(u,v)=>shade(red(u,v),1.2+.235*cos(u*21+v*51)),'Head',{turn:[new T.Vector3(-.45,5.21,.40),new T.Euler(0,0,1.05)]});
  loft('Bag','Goblet',10,[[-1.72,3.89,-1.29,.116],[-1.788,4.32,-1.31,.128],[-1.894,4.55,-1.33,.327],[-1.99,4.94,-1.345,.386],[-2,5.011,-1.346,.416]],(u,v)=>shade(gem(u,v),1+.25*sin(23*u)), 'Torso',{cap:(u,v)=>shade(brass(u,v),hypot(u-.5,v-.5)>.411?1.26:.44)});
  for(let i=0;i<6;i++){
   const t=17.65+.498*i,j=Math.floor(t),r=t-j,w=.22*sin(PI*i/5),v=bag.find(b=>b.name==='HuntingPack').verts;
   const at=k=>[0,1,2].map(c=>(1-w)*v[3*k+c]+w*v[3*(k+10)+c]),a=at(j),b=at(j===19?10:j+1),[x,y,z]=a.map((q,c)=>q*(1-r)+b[c]*r);
   loft('Bag','Pearl',4,[[x,y-.091,z,.04],[x,y,z,.114],[x,y+.091,z,.037]],i%3?cream:gem)
  }
 }
}
if(id==='Bran'){
 for(let sign of [-1,1]){
  const pivot=new T.Vector3(sign*1.175,2.93,1.904);
  loft('Body','Arm thumb',6,[[pivot.x,pivot.y,pivot.z,.135],[pivot.x,3.211,pivot.z,.176],[pivot.x,3.417,pivot.z,.125]],
    (u,v)=>shade(leather(u,v),v>.58&&v<.66?.34:v<.06?.61:1.39),sign<0?R:L,
    {turn:[pivot,new T.Euler(.61,0,sign*.879)],cap:(u,v)=>shade(leather(u,v),1.18)});
  parts.at(-1).name=sign<0?'Right Arm':'Left Arm'
 }
 shoulder('Wolf',(u,v)=>v>.88||v<.14?brass(u,v):iron(u,v));
 hat('Helm',14,[[0,4.959,0,.7,.668],[0,5.097,0,.67,.637],[0,5.347,-.048,.414,.43],[0,5.54,-.061,.12,.143]],(u,v)=>shade(iron(u,v),.69+.195*cos(u*tau*7)));
 box('Hair','Helm ridge',0,4.67,.639,.098,.854,.094,iron,'Head');
 bar('Hair','Ridge',[0,5.06,.65],[0,5.546,0],.065,iron,'Head');
 const oak=(u,v)=>{let b=(u*12)%1;return shade(wood(u,v),b<.033?.48:b<.062?1.74:1.18+.13*cos(u*78))};
 box('Bag','Oak chest',0,2.964,1.398,2.24,1.248,1.225,oak);
 box('Bag','Lid',0,3.529,1.398,2.277,.225,1.266,wood);
 for(let x of [-.927,.927]){
  box('Bag','Band',x,2.97,1.397,.175,1.375,1.316,iron);
  for(let y of [2.499,3.485])for(let z of [.809,2.047]){
   box('Bag','Corner',x,y,z,.399,.306,.122,iron);
   if(z>1)box('Bag','Stud',x,y,z+(z>1?.079:-.088),.09,.095,.07,gem)
  }
 }
 box('Bag','Hasp',0,3.314,2.087,.298,.54,.128,brass);
 box('Bag','Lock',0,3.23,2.169,.119,.135,.066,leather);
 // Pull the rear of the trunk against the cuirass. Both gloves overlap the front corners.
 for(const p of parts.filter(p=>p.group==='Bag'))for(let i=1;i<p.verts.length;i+=3){
  p.verts[i]+=.046;p.verts[i+1]=.53+.764*(p.verts[i+1]-.765)
 }
 for(let x of [-.94,.94])loft('Wolf','Fur collar',8,[[x,3.719,.46,.307,.245],[x,4.19,.068,.546,.68],[x,4.33,.032,.29,.525]],hide)
}
function mushroom(k,x,y,z,s,b,n=7){
 const cap=(u,v)=>{const a=u*8+Math.round(v*3)*.51,c=v*3;return hypot((a%1)-.5,.57*((c%1)-.5))<.142?cream(u,v):shade(red(u,v),1.2+.25*cos(v*3))};
 loft(k,'Stem',n,[[x,y,z,s*.171],[x,y+.49*s,z,s*.129]],cream,b);
 loft(k,'Fly agaric',n,[[x,y+.394*s,z,.55*s],[x,y+.55*s,z,.495*s],[x,y+.826*s,z,.166*s]],cap,b,{cap:cream})
}
if(id==='Mirra'){
 shoulder('Cape',weave);
 const spot=(u,v)=>{const t=v*4;return hypot(((u*13+.4*Math.floor(t))%1)-.5,((t%1)-.5)*.8)<.121?cream(u,v):shade(red(u,v),1.35+.234*sin(u*32))};
 hat('Mushroom',16,[[0,4.919,0,1.421,1.272],[0,5.049,0,1.507,1.345],[0,5.345,-.035,1.073,.98],[0,5.537,-.049,.498,.479]],spot,{cap:cream,wave:.061});
 for(let [x,z,s] of [[-.85,.33,.41],[.862,.16,.50],[-.25,.875,.377],[.04,-.1,.759],[.485,-.815,.418]])mushroom('Hair',x,abs(x)<.1?5.394:5.186,z,s,'Head',6);
 mushroom('Wolf',1.525,2.87,1.23,.86,L,9);
 bar('Bag','Staff',[-1.117,.287,1.072],[-1.803,5.06,1.066],.123,wood,R,8);
 for(let i of [-1,1])bar('Bag','Branch',[-1.779,4.772+i*.063,1.066],[-1.815+i*.437,5.349+.115*i,1.091],.085,wood,R,6);
 loft('Bag','Charm',6,[[-2.116,4.402,1.095,.055],[-2.116,4.57,1.095,.199],[-2.116,5.145,1.096,.04]],red,R)
}
if(id==='Gaston'){
 apron(cloth);
 // A close double-stitched band and a gathered, slightly asymmetric crown.
 const cotton=(u,v)=>{
  const t=leather(tile(2*u),v)[0],x=216+.203*t+4*sin(187*u)*sin(159*v);
  return [x*1.019,x*.991,x*.918]
 };
 const fold=(u,v)=>{
  const a=8*tau*u+.24*sin(tau*u*3+1.1)+v*.16,g=.5+.5*cos(a);
  const occlusion=.42*(g**3)*(.15+.85*clamp(v*1.5));
  const lit=1.02-occlusion+.081*sin(a)+.045*cos(3*u*tau)-.175*v**4;
  return shade(cotton(u,v),lit)
 };
 hat('Toque band',16,[[0,4.96,-.002,.689,.671],[0,5.281,0,.735,.71],[0,5.313,0,.708,.677]],
 (u,v)=>{const a=min(v,1-v);return shade(cotton(u,v),a<.065?.49:a<.117?1.12:a<.161&&sin(tau*57*u)>.08?.72:.98+.043*sin(14*v+3*sin(tau*u)))},{cap:cotton,rect:true});
 hat('Toque folds',32,[[0,5.255,-.03,.674,.634],[.011,5.329,-.039,.898,.809],[.04,5.468,-.06,1.005,.913],[.055,5.68,-.08,.989,.894],[.089,5.852,-.102,.843,.771],[.13,5.998,-.127,.562,.523],[.172,6.055,-.132,.277,.263]],fold,
 {flute:-.083,f:8,rect:true,wave:.036,cap:(u,v)=>shade(cotton(u,v),1-.071*hypot(u-.5,v-.5))});
 bar('Bag','Ladle',[1.521,2.46,1.295],[1.521,4.597,1.295],.061,copper,L,9);
 bar('Bag','Hook',[1.521,4.558,1.295],[1.736,4.638,1.285],.071,copper,L);
 bar('Bag','Hook',[1.720,4.655,1.285],[1.809,4.393,1.279],.063,copper,L);
 loft('Bag','Copper bowl',14,[[1.524,2.11,1.581,.119],[1.524,2.211,1.581,.295],[1.524,2.454,1.581,.365],[1.524,2.491,1.581,.397],[1.524,2.505,1.581,.342],[1.524,2.27,1.581,.207]],(u,v)=>shade(copper(u,v),.9+.23*cos(19*u)),L,{cap:(u,v)=>shade(copper(u,v),.61)});
 for(let i=0;i<2;i++)loft('Wolf','Linen',10,[[-1.55,1.19+i*.24,1.441-i*.718,.43,.089],[-1.54,2.433,1.434-i*.726,.474,.134],[-1.52,2.992,1.351-i*.622,.458,.133],[-1.522,3.082-.056*i,1.081-.102*i,.415,.107]],(u,v)=>v>.91&&v<.94?red(u,v):cloth(tile(u*2),v),R,{wave:.043});
 bar('Belt','Spoon',[.88,1.50,1.005],[.88,2.24,.586],.054,wood);
 loft('Belt','Spoon bowl',10,[[.88,1.196,1.11,.077,.043],[.88,1.388,1.068,.169,.069],[.88,1.61,.947,.066,.059]],wood)
}
if(id==='Hald'){
 apron(cloth);shoulder('Wolf',hide);parts.push(structuredClone(head[1]));fs.copyFileSync(base+'Knot.png',dir+'Knot.png');
 // Forged, chamfered head across the shoulder. The handle follows the grip.
 const hub=new T.Vector3(-1.886,4.96,.104),axis=new T.Vector3(-.355,2.25,-1.117).normalize();
 const at=t=>hub.clone().addScaledVector(axis,t).toArray();
 const turn={turn:[hub,new T.Euler(0,-.268,-1.283)]};
 const steel=(u,v)=>{
  const t=leather(tile(u*4),tile(v*2))[0],f=(u*8)%1;
  const g=116+(t-80)*.53+41*cos(tau*(u*4+.067*v))+29*sin(2*tau*u);
  const nick=sin(173*u+74*v+sin(u*59))*sin(36*u-14*v);
  const level=(g+(nick>.938?63:nick<-.971?-51:0))*(min(f,1-f)<.028?1.57:1);
  return [level*.78,level*.965,level*1.12+9]
 };
 const face=(u,v)=>{
  const t=leather(u,v)[0],r=hypot(u-.5,v-.5);
  const x=141+t*.44+32*sin(4*(u+v))+(r>.389?46:0);
  return [x*.875,x*.97,x*1.06]
 };
 const rows=list=>list.map(([y,r])=>[hub.x,hub.y+y,hub.z,r,r]);
 bar('Bag','Ash shaft',at(-3.31),at(.126),.151,(u,v)=>shade(wood(u,v),1.41),R,10);
 for(const [a,b,r] of [[-3.356,-3.225,.195],[-.65,-.45,.203],[-.501,-.36,.231]])bar('Bag','Ferrule',at(a),at(b),r,a===-.65?steel:brass,R,10);
 loft('Bag','Sledge',8,rows([[-.955,.429],[-.902,.507],[-.736,.507],[-.617,.406],[-.219,.474],[.218,.474],[.617,.406],[.736,.507],[.902,.507],[.955,.429]]),
 (u,v)=>{const a=min(v,1-v);return a<.037?face(u,v):shade(steel(u,v),a<.113?1.27:a<.19?.674:.978)},
 R,{...turn,phase:PI/8,rect:true,cap:face,quality:1.55});
 for(let i of [-1,1]){
  loft('Bag','Bronze binding',8,rows([[i*.234-.034,.487],[i*.234+.034,.487]]),brass,R,{...turn,phase:PI/8});
  const spot=hub.clone().add(new T.Vector3(0,0,.407).applyEuler(turn.turn[1]));
  const tip=spot.clone().add(new T.Vector3(0,0,.078).applyEuler(turn.turn[1]));
  if(i===1)bar('Bag','Rivet',spot.toArray(),tip.toArray(),.099,brass,R,8);
  for(let j of [-1,1])bar('Belt','Tongs',[.725+i*.175+j*.103,1.31,1.05],[.725+i*.175-j*.053,2.323,.565],.052,iron);
  box('Belt','Pin',.725+i*.175,2.081,.715,.123,.119,.1,brass)
 }
}
for(const [k,list] of Object.entries(charts)){
 if(k==='Body'){
  for(let i=0;i<list.length;i++){
   const a=list[i],x=134+256*Math.floor(i/3),[X,Y,w,h]=[[x,930,116,42],[x,984,34,34],[x+49,984,34,34]][i%3];
   D.add([X,Y,w,h],a.fn);
   for(let [p,j,u,v] of a.links){p.uv[j]=(X+u*w)/1024;p.uv[j+1]=1-(Y+v*h)/1024}
  }
  await D.save();continue
 }
 const side=768,mat=atlasMap(k,side);list.sort((a,b)=>b.h-a.h);
 function packAt(scale){let x=6,y=6,row=0;for(let a of list){
  const w=max(9,Math.ceil(a.w*scale)),h=max(9,Math.ceil(a.h*scale));if(x+w>side-6){x=6;y+=row+12;row=0}
  if(x+w>side-6||y+h>side-6)return false;
  a.rect=[x,y,w,h];row=max(row,h);x+=w+12
 }return true}
 let lo=0,hi=2000;for(let i=0;i<17;i++){let t=(lo+hi)/2;if(packAt(t))lo=t;else hi=t}if(!packAt(lo))throw Error(k);
 for(let a of list){let [x,y,w,h]=a.rect;mat.add(a.rect,a.fn);for(let [p,i,u,v] of a.links){p.uv[i]=(x+u*w)/side;p.uv[i+1]=1-(y+v*h)/side}}
 await mat.save()
}
if(id==='Mirra')for(const p of parts)if(p.group==='Hair')for(let i=1;i<p.verts.length;i+=3)p.verts[i]+=.077;
let tris=parts.reduce((s,p)=>s+p.tri.length,0);
console.log(id,tris,[...new Set(parts.map(p=>p.tex))]);
if(tris>1500)throw Error('Over budget '+id);
fs.writeFileSync(dir+'Parts.json',JSON.stringify(parts,(_,v)=>typeof v==='number'?+v.toFixed(7):v))
}
(async()=>{for(const spec of cast)if(!process.argv[2]||process.argv.slice(2).includes(spec.id))await build(spec)})().catch(e=>{console.error(e);process.exitCode=1})
