import * as T from '../vendor/three.module.min.js'
import {createRequire} from 'node:module'
import {readFileSync as file,writeFileSync as save} from 'node:fs'
import {exportScene} from './export.mjs'
const {PNG}=createRequire(import.meta.url)('pngjs')
const stage=+process.argv[2], old=stage===1, R=old?18:22, D=old?21:24, H=11.6, A=old?24:25
const V=T.Vector3,{PI,sin,cos,min,max,hypot,abs,sqrt,floor,atan2}=Math
const TAU=2*PI,sides=[-1,1],p=(...xyz)=>new V(...xyz)
let seed=706
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const clamp=(x,a=0,b=1)=>max(a,min(b,x))
const vtx=[],norm=[],ix=[],uv=[],patches=[],stats={}
let trans=new T.Matrix4(),section='base'
function at(x,y,z,ry,fn,rx=0,rz=0){
 let old=trans
 trans=old.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z))
 fn();trans=old
}
function face(points,m,coords,indices){
 let vec=points.map(a=>p(...a).applyMatrix4(trans))
 const [a,b,c]=vec,d=vec.at(-1),n=new T.Triangle(...(indices||[0,1,2]).slice(0,3).map(i=>vec[i])).getNormal(p())
 let w=b.distanceTo(a),h=d.distanceTo(a)
 if(coords){
 w=max(...points.map(a=>a[0]))-min(...points.map(a=>a[0]))
 h=max(...points.map(a=>a[1]))-min(...points.map(a=>a[1]))
 }
 let base=vtx.length/3,patch={w,h,m,n,base,start:ix.length,seed:rand(),section,coords:coords||(points.length===3?[[0,0],[1,0],[.5,1]]:[[0,0],[1,0],[1,1],[0,1]])}
 patches.push(patch)
 for(let v of vec){vtx.push(...v.toArray());norm.push(...n.toArray())}
 indices??=points.length===3?[0,1,2]:[0,1,2,0,2,3]
 ix.push(...indices.map(i=>i+base))
 stats[section]=(stats[section]||0)+indices.length/3
}
const oak='oak',wal='walnut',dark='dark',wood='wood',wall='plaster',rock='stone',slate='slate',gold='brass',iron='iron',teal='teal',light='light',moss='moss',trim='trim'
const sample=(x,y,w,h,scale=1.6)=>({x,y,w,h,scale})
function box(x,y,z,w,h,d,m=oak,front=null){
 const a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2,u=z-d/2,v=z+d/2
 face([[a,l,v],[b,l,v],[b,t,v],[a,t,v]],front||m)
 face([[b,l,u],[a,l,u],[a,t,u],[b,t,u]],m)
 face([[b,l,v],[b,l,u],[b,t,u],[b,t,v]],m)
 face([[a,l,u],[a,l,v],[a,t,v],[a,t,u]],m)
 face([[a,t,v],[b,t,v],[b,t,u],[a,t,u]],m)
 face([[a,l,u],[b,l,u],[b,l,v],[a,l,v]],m)
}
function shape(points,z,depth,m,front){
 const verts=points.map(v=>new T.Vector2(...v))
 if(T.ShapeUtils.isClockWise(verts)){points=points.slice().reverse();verts.reverse()}
 const bb=new T.Box2().setFromPoints(verts)
 const tris=T.ShapeUtils.triangulateShape(verts,[]).flat(),uv=verts.map(a=>bb.getParameter(a,new T.Vector2()).toArray())
 face(points.map(([x,y])=>[x,y,z+depth/2]),front||m,uv,tris)
 face(points.map(([x,y])=>[x,y,z-depth/2]),m,uv,[...tris].reverse())
 points.forEach(([x,y],i)=>{let [a,b]=points[(i+1)%points.length],u=z-depth/2,v=z+depth/2;face([[x,y,u],[a,b,u],[a,b,v],[x,y,v]],m)})
}
function bar(x,y,X,Y,z,w,d,m=oak){
 at((x+X)/2,(y+Y)/2,z,0,()=>box(0,0,0,hypot(X-x,Y-y),w,d,m),0,atan2(Y-y,X-x))
}
function arc(x,y,z,rx,ry,w,d,m,count=12,start=0,end=PI){
 let point=(i,r)=>{let t=start+(end-start)*i/count;return [x+(rx+r)*cos(t),y+(ry+r)*sin(t)]}
 for(let i=0;i<count;i++){
 let a=point(i,w/2),b=point(i+1,w/2),c=point(i+1,-w/2),e=point(i,-w/2),u=z-d/2,v=z+d/2
 face([[...a,v],[...b,v],[...c,v],[...e,v]],m);face([[...e,u],[...c,u],[...b,u],[...a,u]],m)
 for(let [s,t] of [[a,b],[c,e]])face([[...s,u],[...t,u],[...t,v],[...s,v]],m)
 if(i===0)face([[...e,u],[...a,u],[...a,v],[...e,v]],m)
 if(i===count-1)face([[...b,u],[...c,u],[...c,v],[...b,v]],m)
 }
}
function lathe(x,y,z,profile,m,n=10,s=1){
 const pt=(i,[h,r])=>[x+r*sin(TAU*i/n),y+h,z+r*s*cos(TAU*i/n)]
 for(let j=1;j<profile.length;j++)for(let i=0;i<n;i++){
 let a=profile[j-1],b=profile[j],vs=[pt(i,a),pt(i+1,a),pt(i+1,b),pt(i,b)]
 if(a[1]===0)vs.splice(1,1);if(b[1]===0)vs.pop()
 face(vs,m)
 }
}
function ball(x,y,z,w,h,d,m,n=8){
 lathe(x,y,z,[[-h,0],[-h*.59,w*.82],[0,w],[h*.59,w*.82],[h,0]],m,n,d/w)
}

const meta={}
function unit(name,t,move=[0,1.4,0],layer='wall',anchor=null){
 section=name;meta[name]={t,move,layer,anchor}
}
function patch(src,x,y,w,h,scale=1.38){return {src,x,y,w,h,scale}}
const crack=patch(24,1015,737,246,157,1.15),split=patch(24,873,225,83,153,1.4),cap=patch(A,...(old?[237,698,28,25]:[219,683,27,24]),2.4)
const brick=patch(43,90,858,198,126),stone=patch(25,586,53,71,63),sheet=patch(44,479,108,170,175)
const glass='glass',plank='plank'
function post(x,z,h=H){
 box(x,h/2,z,.79,h,.86,oak)
 box(x,.49,z,1.0,.98,1.04,rock)
 box(x,1.02,z,1.09,.18,1.12,trim)
 box(x,h-1.11,z,1.02,1.37,1.06,wood)
 box(x,h-1.29,z+.54,1.08,1.04,.26,wood,cap)
}
function div(l,r,y,h,m=wall){if(r-l>.01)box((l+r)/2,y+h/2,0,r-l,h,.58,wall,m)}
function header(w,b,rise,top,z=0,d=.58){
 let curve=Array.from({length:13},(_,i)=>[-w/2*cos(i*PI/12),b+rise*sin(i*PI/12)])
 shape([...curve,[w/2,top],[-w/2,top]],z,d,wall)
}
function basis(w){
 box(0,.52,0,w,1.04,.85,'blocks')
 box(0,1.07,0,w,.14,.94,trim)
 box(0,H-.38,0,w,.78,.9,wood)
 box(0,1.14,-.34,w,2.24,.15,plank)
 box(0,2.24,-.41,w,.15,.21,oak)
}
function windowUnit(id,t,x,w,lo,ht,span,type){
 const rear=type==='rear',small=type==='right',r=w/2,base=lo+ht-(rear?1.4:small?.63:1.04),rise=lo+ht-base
 const l=x-r,q=x+r
 unit(id+'.Bay',t,[0,1.3,1])
 div(span[0],l,0,H,old?(rear?crack:small?wall:split):wall);div(q,span[1],0,H,old?(small?split:rear?split:wall):wall)
 div(l,q,0,lo,small&&old?crack:wall)
 at(x,0,0,0,()=>header(w,base,rise,H))
 at(x,0,0,0,()=>{
  unit(id+'.Frame',t+.12,[0,.6,.7])
  for(let s of sides)box(s*(r+.09),(lo+base)/2,0,.32,base-lo+.18,.86,wood)
  arc(0,base,0,r+.09,rise+.07,.4,.86,wood,12)
  arc(0,base,.46,r+.09,rise+.04,.105,.1,trim,12)
  box(0,lo-.11,.07,w+.97,.4,1.27,rear?wood:old?rock:wood)
  box(0,lo-.35,.05,w+.65,.12,.84,wal)
  for(let s of sides)box(s*r*.76,lo-.59,.33,.41,.53,.45,oak)
  const height=a=>base+rise*sqrt(max(0,1-(a/r)**2))
  if(rear){
   for(let i=1;i<8;i++){let a=w*i/8-r;box(a,(lo+height(a))/2,0,.145,height(a)-lo,.25,oak)}
   for(let i=1;i<=3;i++)box(0,lo+i*ht/4,0,w,.15,.21,wood)
  }else{
   box(0,lo+ht*.5,0,.17,ht,.25,wal)
   // Diamond leadwork trimmed to arched rebates.
   for(let sign of sides)for(let y=lo-3.1;y<=base+rise+3.1;y+=2.54){
    const Y=a=>y+a*sign*1.35
    let a=max(-r,min((lo-y)/1.35*sign,(lo+ht-y)/1.35*sign)),b=min(r,max((lo-y)/1.35*sign,(lo+ht-y)/1.35*sign))
    while(b-a>.04&&Y(a)>height(a))a+=.04
    while(b-a>.04&&Y(b)>height(b))b-=.04
    if(b-a>.12)bar(a,Y(a),b,Y(b),.058,.061,.084,iron)
   }
  }
  unit(id+'.Glass',t+.24,[0,.3,.2],'glass')
  const points=[[-r,lo],[r,lo],...Array.from({length:13},(_,i)=>[r*cos(i*PI/12),base+rise*sin(i*PI/12)])]
  const pane=points.map(a=>new T.Vector2(...a))
  face(points.map(([a,b])=>[a,b,-.072]),glass,points.map(([a,b])=>[a/w+.5,(b-lo)/ht]),T.ShapeUtils.triangulateShape(pane,[]).flat())
  if(old&&(small||rear)){
   unit(id+'.Boards',.61,[1,1.9,1.8],'wear')
   for(let s of sides){
    let cx=rear?-5.47:0,v=lo+(rear?4.6:ht*.5)+s*.66,bw=rear?4.65:w+.66
    at(cx,v,rear?-.535:.58,0,()=>{
     box(0,0,0,bw,.57,.21,oak)
     for(let q of sides)box(q*(bw*.5-.26),0,rear?-.124:.124,.11,.11,.09,iron)
    },0,rear?-.32:s*.23)
   }
  }
  if(!old&&small)for(let s of sides){
    unit(id+'.Shutter'+s,2.74,[s*.6,0,1.5],'wall',[x+s*(r+.32),lo,.49])
    box(s*(r+1.12),lo+ht*.45,.491,1.62,ht*.93,.24,plank,patch(44,40,800,48,162,2))
    for(let k of [-1,1])box(s*(r+1.12),lo+ht*.45+1.15*k,.65,1.57,.23,.13,iron)
  }
 })
}
unit('Base.Foundation',1.16,[0,-.8,0],'floor')
box(0,-1.03,-D/2,2*R,1.24,D,'blocks')
unit('Base.Floor',1.24,[0,-.6,0],'floor')
box(0,-.21,-D/2,2*R,.42,D,'floor')
for(let i=0;i<3;i++){
 unit('Entry.Step'+i,1.05+i*.08,[0,-.35,.8],'floor')
 box(0,-1.65+.275*(i+1),3.25-1.3*i,9.12,.55*(i+1),1.31,rock)
 box(0,-1.65+.55*(i+1)-.11,3.25-1.3*i,9.29,.21,1.39,'steps')
}
for(let s of sides){
 const east=s>0,id=east?'East':'West'
 at(s*(R-.29),0,-D/2,s*PI/2,()=>{
  if(!east)windowUnit(id,1.36,0,5.55,2.75,6.42,[-D/2,D/2],'side')
  else {unit('East.Bay',1.48,[2,0,0]);div(-D/2,D/2,0,H,old?crack:wall)}
  unit(id+'.Timber',1.64,[s*1.6,.4,0]);basis(D)
  for(let k of sides){post(k*(D*.5-.42),.125);bar(k*(D*.5-.6),8.83,k*(D*.5-3.15),11.31,.32,.38,.32,oak)}
 })
}
at(0,0,-D+.29,PI,()=>{
 windowUnit('North',1.47,0,15,2.35,7,[-R,R],'rear')
 unit('North.Timber',1.68,[0,.6,-1.6]);basis(R*2)
 for(let s of sides){
  post(s*(R-.51),.18);post(8*s,.14)
  bar(s*8.15,8.94,s*10.51,11.35,.29,.45,.34,oak)
 }
})
at(0,0,-.29,0,()=>{
 if(old)windowUnit('Front.Left',1.39,-12.1,5.56,2.7,6.37,[-R,-6.3],'left')
 else{
 windowUnit('Front.Left',1.39,-17.5,5.17,2.72,6.36,[-R,-14.07],'left')
 windowUnit('Front.New',1.6,-10.65,5.17,2.72,6.36,[-14.07,-6.3],'left')
 }
 windowUnit('Front.Right',1.79,old?13.85:14.5,old?4.85:4.34,old?5.7:3.98,old?3.38:4.9,[6.3,R],'right')
 unit('Front.Joists',1.88,[0,.7,1])
 for(let s of sides){
 at(s*(R+6.3)*.5,0,0,0,()=>basis(R-6.3))
 post(s*(R-.53),.14);post(s*6.38,.16)
 if(!old&&s>0)for(let k of sides)bar(14+k*6.86,8.74,14+k*4.75,11.29,.33,.42,.3)
 }
 if(!old)post(-14.07,.15)
})
unit('Entry.Vault',1.49,[0,.51,.5])
for(let s of sides){
 div(...(s<0?[-6.3,-3.69]:[3.69,6.3]),0,H)
 box(s*4.06,4.2,0,.75,8.4,1.24,wal)
 box(s*4.12,4,.65,.38,8,.29,trim)
 box(s*6.44,5.8,.47,.86,11.6,1.08,oak)
}
header(7.38,7.88,2.2,H)
arc(0,7.88,.09,3.95,2.43,.57,1.3,wal,14)
arc(0,7.88,.81,4.22,2.68,.17,.26,trim,14)
arc(0,8.49,.95,6.12,2.42,.51,.48,oak,14)
box(0,11.48,.63,13.89,.81,1.24,wood)
function ring(x,y,z,r,m){
 const n=10
 // Flat annulus section for hardware
 arc(x,y,z,r,r,.083,.086,m,n,0,TAU-.001)
}
for(let s of sides){
 let x=s*3.71
 unit('Entry.Door'+s,3.2,[0,.15,.4],'door',[x,0,.84])
 at(x,0,.84,s*1.275,()=>{
  let poly=[[0,.05],[-s*3.64,.05]]
  for(let i=0;i<=7;i++){let t=i*PI/14;poly.push([-s*3.64*(1-sin(t)),7.84+2.17*cos(t)])}
  shape(poly,0,.3,plank)
  box(-s*.2,3.95,.15,.29,7.74,.19,wood)
  box(-s*3.45,5,.15,.32,9.87,.17,wood)
  for(let y of [1.71,6.51]){
   box(-s*1.82,y,.227,3.31,.45,.16,wal,patch(42,102,128,80,18,3))
   box(-s*1.82,y,-.178,3.31,.41,.13,wood)
  }
  bar(-s*.32,1.93,-s*3.19,6.32,-.21,.26,.12,wood)
  box(-s*2.68,4.27,.25,.36,.63,.24,gold)
  ring(-s*2.68,3.76,.45,.52,gold)
 })
 unit('Entry.Lamp'+s,3.47,[0,.48,.84])
 at(s*5.31,7.5,1.01,0,()=>{
  box(0,.95,-.41,.2,.17,1.06,iron)
  lathe(0,0,0,[[-1.28,0],[-1.07,.2],[-.88,.18],[-.8,.66],[-.65,.6]],iron,6)
  lathe(0,0,0,[[-.68,.46],[.55,.66]],light,6)
  lathe(0,0,0,[[.5,.74],[.68,.75],[.98,.26],[1.21,.1],[1.25,0]],iron,6)
  for(let k=0;k<6;k++)at(0,0,0,k*PI/3,()=>bar(0,-.7,0,.59,.56,.07,.07,iron))
 })
 unit('Entry.Owl'+s,3.38,[0,.4,.06])
 at(s*5.87,0,2.52,0,()=>{
  box(0,-1.28,0,2.59,.74,2.61,rock)
  box(0,-.25,0,2.33,1.46,2.35,rock,patch(42,132,601,126,56))
  box(0,.73,0,2.47,.65,2.49,rock,patch(42,136,556,116,33))
  const feather='feather'
  lathe(0,1.03,0,[[0,.78],[.27,1],[1.13,1.08],[1.84,.85],[2.12,.62]],feather,10,.88)
  lathe(0,3.01,0,[[0,.69],[.35,.96],[.84,.94],[1.16,.65],[1.32,0]],'owl',10,.91)
  for(let q of sides){
   at(q*.89,2.18,.06,0,()=>ball(0,0,0,.29,.95,.56,feather,6),-.21,q*.22)
   ball(q*.4,3.58,.794,.22,.21,.128,dark,6)
   ball(q*.4,3.58,.885,.136,.14,.088,gold,5)
   bar(q*.04,3.67,q*.85,4.054,.866,.195,.21,'owl')
   ball(q*.4,1.19,.76,.28,.18,.27,'owl',5)
  }
  shape([[0,3.13],[.15,3.49],[0,3.63],[-.15,3.49]],.99,.28,'owl')
 })
}
// Projecting entrance gable and scarf joints
const half=6.9,peak=18.94
unit('Gable.Porch',2.11,[0,1,.65],'roof')
shape([[-half,11.38],[half,11.38],[0,peak]],1.08,.56,wall)
for(let s of sides){
 bar(0,peak,s*7.31,11.06,1.58,.658,.56,wood)
 bar(s*.37,11.78,s*3.43,14.74,1.41,.36,.31,oak)
 box(s*6.37,11.46,1.38,1.32,1.29,.49,wood,cap)
}
box(0,15,1.44,.68,7.3,.42,oak)
box(0,18.16,1.83,1.19,1.7,.54,wood)
if(old)lathe(0,18.95,1.61,[[0,.57],[.21,.56],[.34,.19],[.59,.26],[.81,.42],[1.83,0]],gold,7)
unit('Gable.Pennant',3.51,[0,1.8,.12],'flag',[0,16.54,1.93])
box(0,16.68,1.94,3.52,.17,.22,gold)
let tail=old?[[-1.43,11.42],[-.84,12.37],[-.75,11.96],[-.51,12.45],[-.28,12.16],[.09,12.78],[.46,12.67],[.92,13.2],[1.43,12.05]]:[[-1.43,11.91],[0,12.86],[1.43,11.91]]
shape([...tail,[1.43,16.62],[-1.43,16.62]],1.968,.09,teal,old?patch(53,115,421,140,225,2.6):patch(25,389,93,42,70,2.8))
for(let s of sides)box(s*1.41,14.42,2.03,.095,4.44,.082,gold)
unit('Gable.Bracket',2.18,[0,.42,1])
box(-7.49,11.92,1.28,.43,1.56,1.08,wal)
bar(-7.56,12.57,-10.65,13.36,1.55,.38,.45,wood)
bar(-7.55,11.65,-9.06,12.93,1.55,.21,.21,wal)
unit('Gable.Sign',3.36,[0,.3,.45],'sign',[-9.68,12.98,1.56])
at(-9.68,10.81,1.54,old?.18:.1,()=>{
 for(let s of sides)box(s*.69,1.59,0,.095,1.05,.093,iron)
 const pts=[[-1.47,-.6],[-1.47,.67],[-.69,1.04],[0,1.32],[.69,1.04],[1.47,.67],[1.47,-.6],[.76,-.93],[0,-1.32],[-.76,-.93]]
 shape(pts,0,.24,gold)
 shape(pts.map(a=>a.map(v=>.925*v)),.09,.21,wood,patch(42,146,894,149,123,3))
},0,old?-.077:0)
console.log('walls+entrance',ix.length/3)
const rise=6.73,ext=D/2+1.32,top=H+rise,slant=hypot(ext,rise+.77),tilt=-atan2(ext,rise+.77)
for(let s of sides){
 unit('Gable.End'+s,1.9,[s*.95,.96,0],'roof')
 at(s*(R-.29),0,-D/2,s*PI/2,()=>{
  shape([[-D/2,11.38],[D/2,11.38],[0,top]],0,.54,wall)
  bar(0,11.48,0,top-.23,.33,.72,.44,oak)
  box(0,11.21,.61,1.13,1.06,.22,wood,cap)
  for(let k of sides){
   bar(k*(ext+.14),10.34,0,top-.48,.39,.61,.55,wood)
   bar(k*.3,11.54,k*4.82,top-2.94,.37,.45,.37,oak)
  }
 })
}
unit('Ceiling.Joists',1.96,[0,1.2,0],'roof')
box(0,11.41,-D/2,R*2,.24,D,'ceiling')
for(let x=-R+2.6;x<R;x+=4.68)box(x,11.04,-D/2,.44,.55,D,oak)
for(let s of sides){
 const n=9,halfRoof=R+1.17
 at(0,H-.77,-D/2+s*ext,s>0?0:PI,()=>{
 for(let j=0;j<n;j++){
  const h=slant/n,y=(j+.5)*h
  unit((s>0?'Slope.Front.':'Slope.Back.')+j,2.1+j*.085,[0,1.15,s*.55],'roof')
  let openings=[]
  if(old&&s===1){
    if(j===3||j===4)openings.push([11.89+(j-3)*.63,14.18+(j-3)*.41])
    if(j===5||j===6)openings.push([-11.85+(j-5)*.49,-9.41-(j-5)*.16])
  }
  let x=-halfRoof
  for(let [a,b] of [...openings,[halfRoof,halfRoof]]){
   let w=a-x
   if(w>0)at((a+x)/2,y,.015,0,()=>box(0,0,0,w,h+.147,.32,'rafter',{row:j,scale:1.55}),-.052)
   x=b
  }
 }
 },tilt)
 unit('Slope.Edge'+s,2.02,[0,1,s*.49],'roof')
 box(0,10.69,-D/2+s*(ext-.24),2*halfRoof,.62,.48,oak)
 
}
unit('Slope.Ridge',2.92,[0,1.52,0],'roof')
box(0,top+.12,-D/2,2*R+2.64,.52,.71,'ridge')
for(let s of sides){
 let n=7,L=hypot(7.43,7.85),h=L/n
 at(7.43*s,11.14,1.18,s*PI/2,()=>{
  for(let j=0;j<n;j++){
   let reach=3.12+j*1.72
   unit('Porch.Roof'+s+'.'+j,2.21+j*.095,[s*.37,1.24,.12],'roof')
   at(s*(reach/2-.91),h*(j+.5),.03,0,()=>box(0,0,0,reach+1.03,h+.17,.31,'rafter',{row:j,scale:1.33}),-.065)
  }
 },-atan2(7.43,7.85))
}
unit('Porch.Ridge',2.94,[0,1,0],'roof')
box(0,19.05,-4.06,.64,.48,13.43,'ridge')
unit('Chimney.Stack',2.71,[.14,1.7,.14],'roof')
at(R*.53,top-1.72,-D/2+1.54,0,()=>{
 box(0,1.54,0,3.54,4.72,2.56,old?brick:stone)
 box(0,3.98,0,3.92,.74,2.9,rock)
 for(let s of sides){
 box(.92*s,4.68,0,1.24,.79,1.38,brick)
 box(.92*s,5.08,0,.92,.035,1,dark)
 }
})
console.log('shell',ix.length/3)
function crate(x,z,w,a){
 at(x,-1.65,z,a,()=>{
 box(0,w*.5,0,w,w,w,sheet)
 for(let s of sides){
  box(w*.43*s,w*.5,w*.51,w*.14,w,w*.097,wood)
  box(0,w*(.5+.43*s),w*.54,w,w*.14,w*.1,wood,patch(44,79,64,245,34))
  bar(-w*.39,w*(.5+.39*s),w*.39,w*(.5-.39*s),w*.502,.11*w,w*.084,wood)
 }
 })
}
unit('Freight.Crates',old?.51:3.18,[1.6,.8,1.3],'freight')
crate(old?15.6:15.8,1.84,3.46,-.08);crate(old?13.52:18.97,old?3.5:2.08,2.38,old?.26:.12)
if(old){
 unit('Freight.Sack',.43,[1,.9,.42],'freight')
 lathe(17.91,-1.65,2.81,[[0,.61],[.28,.86],[1.29,.74],[2,.29],[2.28,.55],[2.34,0]],'linen',9)
 unit('Garden.Pots',.75,[-1.3,.7,.5],'freight')
 for(let [x,z,k] of [[-13.55,1.87,1],[-11.26,2.04,.74]]){
 lathe(x,-1.65,z,[[0,.84],[.45,1.04],[1.69,1.13],[2.35,.72],[2.57,.82],[2.67,.68],[2.29,.54],[2.18,0]].map(a=>a.map(v=>v*k)),'clay',10)
 }
 function leaf(x,y,z,l,a,m){
  at(x,y,z,0,()=>{
   let e=[[0,0,0],[-l*.31,-l*.38,.12],[0,-l,.24],[l*.29,-l*.41,.18],[0,-l*.42,.31]]
   for(let i=0;i<4;i++)face([e[i],e[(i+1)%4],e[4]],m)
  },.04,a)
 }
 unit('Garden.Ivy',.59,[.7,1.45,.4],'wear')
 for(let i=0;i<30;i++){
 let t=i/29
 leaf(16.7-max(0,.27-t)*13+sin(25*t)*.46,11.49-7.64*t,.95+.59*rand(),.88+.67*rand(),(i%2?.8:-.8)*rand(),i%3?moss:'green')
 }
 for(let i=0;i<23;i++)leaf(-14.86+i*.23,2.69+rand()*.83,1.05+rand()*.44,.65+rand()*1.19,rand()*2-1,i%4?'wheat':moss)
 for(let i=0;i<9;i++){
 let x=-11.26+rand()*1.85-.92,h=1.36+rand()
 bar(-11.26,.14,x,h,2,.044,.058,'wheat')
 ball(x,h,2,.12,.33,.13,i%3?'purple':'wheat',5)
 }
}else{
 unit('Freight.Barrel',3.09,[.75,.39,1.4],'freight')
 at(11.87,-1.65,2.08,0,()=>{
 lathe(0,0,0,[[0,1.13],[.35,1.29],[1.84,1.51],[3.33,1.29],[3.65,1.1],[3.65,0]],'stave',14)
 for(let y of [.29,1.13,2.59,3.41]){
 let r=1.555-.14*abs(1.84-y)
 lathe(0,y,0,[[-.155,r-.07],[-.11,r],[.11,r],[.155,r-.07]],iron,14)
 }
 })
}

// Exposed end-trim, raised verge, stepping stones and dark reveal
for(let s of sides){
 unit('Verge.'+s,2.77,[s*.85,.6,0],'roof')
 at(s*(R+1.09),0,-D/2,s*PI/2,()=>{
  for(let k of sides){
   bar(k*(ext+.12),10.61,0,top-.09,.02,.56,.4,wood)
   bar(k*(ext+.12),10.85,0,top+.16,.162,.13,.19,trim)
  }
 })
 bar(s*7.42,11.04,0,18.99,2.57,.51,.31,oak)
 bar(s*7.43,11.2,0,19.16,2.74,.092,.13,trim)
}
unit('Entry.Sill',1.14,[0,-.17,.23],'floor')
box(0,-.135,.24,7.36,.28,.52,rock)
if(old){
 unit('Slope.Splinters',1.02,[0,1.9,.97],'wear')
 at(0,H-.77,ext-D/2,0,()=>{
 for(let [X,Y] of [[-10.63,5.9],[13.17,3.98]]){
 let y=Y*slant/9
 box(X,y,-.4,2.95,3.93,.12,dark)
 for(let s of sides){
 bar(X+s*1.04,y-.54,X+s*.75,y+.81,-.22,.21,.17,wal)
 shape([[X+s*1.46,y-.76],[X+s*.62,y-.24],[X+s*1.38,y+.27]],.14,.18,'ridge')
 }
 }
 },tilt)
}
const atlas=2048,bleed=4,src={}
for(let k of [24,25,40,42,43,44,48,53])src[k]=PNG.sync.read(file('../InteriorStudy/Atlas/sheets/'+k+'.png'))
function pack(density){
 for(let f of patches){
  let k=f.m.scale||(f.m===light?2.45:f.m===gold?1.8:['owl','feather','stave'].includes(f.m)?1.9:['ceiling','rafter',glass].includes(f.m)?.35:f.m==='floor'?.68:1)
  let a=max(4,Math.ceil(f.w*density*k)),b=max(4,Math.ceil(f.h*density*k))
  f.rot=b>a;f.dx=max(a,b);f.dy=min(a,b)
 }
 let x=0,y=0,line=0
 for(let f of patches.slice().sort((a,b)=>b.dy-a.dy||b.dx-a.dx)){
 let w=f.dx+2*bleed,h=f.dy+2*bleed
 if(x+w>atlas){x=0;y+=line;line=0}
 if(y+h>atlas||w>atlas)return false
 f.x=x+bleed;f.y=y+bleed;x+=w;line=max(line,h)
 }
 return true
}
let lo=0,hi=50
for(let j=0;j<16;j++){let d=(lo+hi)*.5;if(pack(d))lo=d;else hi=d}
if(!pack(lo))throw Error('packing')
const tex=new PNG({width:atlas,height:atlas}),wire=new PNG({width:atlas,height:atlas})
for(let i=0;i<atlas*atlas;i++){tex.data.writeUInt32BE(0x624232ff,i*4);wire.data.writeUInt32BE(0x102529ff,i*4)}
function sampleAt(k,x,y){
 let a=src[k],i=(floor(clamp(y,0,a.height-1))*a.width+floor(clamp(x,0,a.width-1)))*4
 return [a.data[i],a.data[i+1],a.data[i+2]]
}
const mod=(a,b)=>a-b*floor(a/b)
function shade(f,u,v){
 const {w,h,m,seed:s,n}=f,a=u*w,b=v*h,dist=min(a,w-a,b,h-b)
 let col,lightness=.98+s*.057,edge=.04
 const grab=(k,x,y,W,H,U=u,V=v)=>sampleAt(k,x+clamp(U)*W,y+(1-clamp(V))*H)
 const rep=(r,t)=>mod(r,t)/t
 if(m.src){
 col=grab(m.src,m.x,m.y,m.w,m.h)
 if(m===sheet)lightness*=old?.65:.94
 }else if(m.row!==undefined){
 let j=m.row
 const mossy=old&&(j===8||j===0)
 let row=old?[86,162,210,252][j%4]:[439,474,508,544,579,613][j%6],len=old?[229,152,122,131][j%4]:[264,257,269,289,287,310][j%6]
 let start=old?[85,50,194,153][j%4]:[55,52,55,43,41,33][j%6]
 if(mossy&&a/w<.29)col=grab(43,58,60,225,54,rep(a,10),v)
 else col=grab(43,start,row,len,old?36:32,rep(a+j*.84,len/21),v)
 lightness*=old?.74:.81
 }else if(m==='ridge'){col=grab(43,65,old?61:417,237,19,rep(a,10),v)}
 else if(m===wall){
 col=grab(25,993,780,216,103,rep(a+s*24,12),rep(b+s*21,6))
 lightness*=old?.8:.97
 if(old&&n.z<-.6&&f.section==='Front.Right.Bay')lightness*=.92
 }else if(m==='blocks'){
 col=old?grab(24,985,412,286,56,rep(a,14),v):grab(25,1030,385,242,48,rep(a,15),v)
 }else if(m===rock||m==='steps'){
 col=grab(43,81,809,211,41,rep(a+s*18,9),rep(b+s*1.1,2.38))
 if(old&&m===rock)lightness*=.82
 if(m==='steps'&&h>.8)col=grab(25,313,404,201,9,u,v)
 }else if(m==='floor'&&abs(n.y)>.95){
 let t=min(mod(a,2),2-mod(a,2),mod(b,2),2-mod(b,2))
 col=grab(40,91,890,53,43,rep(a,2),rep(b,2));lightness*=(t<.05?.6:t<.13?1.18:1.06)*(old?.87:1.09)*(.97+.04*sin(floor(a/2)*56+floor(b/2)*33))
 }else if(m==='floor')col=[136,113,95]
 else if(m==='ceiling')col=grab(44,479,108,170,175,rep(a,8),rep(b,8))
 else if(m==='glass')col=f.section.includes('North')?[122,161,182]:[244,165+51*v,74+68*v]
 else if(m==='owl')col=grab(42,160,392,17,9)
 else if(m==='feather')col=grab(42,527+s*36,454,22,32)
 else if(m===iron)col=grab(44,140,600,94,12)
 else if(m===gold)col=[224,151+32*v,58+v*20]
 else if(m===light){col=[255,176+70*sin(PI*v),64+78*sin(PI*v)];lightness=1}
 else if(m===dark)col=[42,29,25]
 else if(m===teal)col=[21,52,55]
 else if(m==='clay')col=grab(48,102+72*s,131,45,57)
 else if(m==='linen')col=grab(48,158,546,47,83)
 else if(m==='stave')col=grab(44,106+146*s,493,23,88)
 else if(m==='green'||m===moss||m==='wheat'||m==='purple'){
 col=({green:[137,150,39],moss:[105,106,28],wheat:[177,126,56],purple:[135,94,139]})[m]
 lightness*=.7+.51*v
 }else{
 let vertical=h>w||m===plank
 let x=vertical?b:a,y=vertical?a:b
 col=grab(44,107,66,182,30,rep(x+s*9,8.48),rep(y+s,1.42))
 if(m===plank)col=grab(44,486,108,155,167,rep(a,4.35),rep(b,6.45))
 lightness*=(old?.68:.91)*(m===wal||m==='rafter'?.68:m===trim?1.12:1)
 edge=.068
 }
 if(f.m!==glass&&f.m!==light){
 if(dist<edge)lightness*=.83
 else if(dist<edge*2)lightness*=1.13
 }
 return col.map(c=>clamp(Math.round(c*lightness),0,255))
}
for(let f of patches){
 const {x,y,dx,dy,rot}=f
 const points=f.coords.map(([u,v])=>{
 if(rot)[u,v]=[v,1-u]
 let a=x+u*(dx-1),b=y+(1-v)*(dy-1)
 uv.push((a+.5)/atlas,(b+.5)/atlas);return [a,b]
 })
 for(let j=-bleed;j<dy+bleed;j++)for(let i=-bleed;i<dx+bleed;i++){
 let u=clamp(i/(dx-1)),v=1-clamp(j/(dy-1))
 let [r,g,b]=rot?shade(f,1-v,u):shade(f,u,v),q=((y+j)*atlas+x+i)*4
 tex.data[q]=r;tex.data[q+1]=g;tex.data[q+2]=b
 }
 points.forEach(([a,b],i)=>{
 let [c,d]=points[(i+1)%points.length],n=Math.ceil(hypot(a-c,b-d))
 for(let j=0;j<=n;j++){
 let t=j/n,X=Math.round(a+(c-a)*t),Y=Math.round(b+(d-b)*t)
 wire.data.writeUInt32BE(f.m.src?0xeabc72ff:0x9fe5d6ff,(Y*atlas+X)*4)
 }
 })
}
const label='House-'+stage
let errors=0
for(let i=0;i<ix.length;i+=3){
 let tri=ix.slice(i,i+3),v=tri.map(t=>p().fromArray(vtx,t*3)),m=tri.map(t=>new T.Vector2().fromArray(uv,t*2))
 let n=new T.Triangle(...v).getNormal(p())
 if(abs(T.ShapeUtils.area(m))<1e-12||n.dot(p().fromArray(norm,tri[0]*3))<.99999){if(errors<3)console.log('invalid',tri);errors++}
}
console.log('density',lo,'invalid',errors)
if(errors||ix.length>30000||uv.some(u=>!(u>=0&&u<=1)))throw Error('geometry')
let png=PNG.sync.write(tex,{colorType:2})
save(label+'-Color.png',png);save(label+'-UV.png',PNG.sync.write(wire,{colorType:2}))
let nodes=[]
for(let name of Object.keys(stats)){
 let selected=patches.filter(f=>f.section===name)
 let start=selected[0].start,end=start+stats[name]*3
 if(patches.some(f=>f.start>=start&&f.start<end&&f.section!==name))throw Error('noncontiguous '+name)
 let base=selected[0].base,last=selected.at(-1),stop=last.base+last.coords.length
 const g=new T.BufferGeometry()
 for(let [key,arr,k] of [['position',vtx,3],['normal',norm,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr.slice(base*k,stop*k),k))
 g.setIndex(ix.slice(start,end).map(i=>i-base))
 g.computeBoundingBox()
 let center=meta[name].anchor||g.boundingBox.getCenter(p()).toArray()
 g.translate(...center.map(n=>-n));g.computeBoundingBox()
 nodes.push({name,center,g,meta:meta[name]})
}
let bytes=exportScene(label,nodes,png)
save(label+'.json',JSON.stringify({stage,bytes,width:2*R,depth:D,triangles:ix.length/3,vertices:vtx.length/3,islands:patches.length,texture:atlas,bleed,errors,stats,meta},null,2))

console.log('total',ix.length/3)
