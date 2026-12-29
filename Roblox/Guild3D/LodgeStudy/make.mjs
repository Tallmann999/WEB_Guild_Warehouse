import * as T from '../vendor/three.module.min.js'
import {createRequire} from 'node:module'
import {readFileSync as file,writeFileSync as save} from 'node:fs'
import {pack} from './pack.mjs'
const {PNG}=createRequire(import.meta.url)('pngjs')
const ref=PNG.sync.read(file('../Review/Lodge-four.png'))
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
 let base=vtx.length/3,patch={w,h,m,n,base,seed:rand(),section,coords:coords||(points.length===3?[[0,0],[1,0],[.5,1]]:[[0,0],[1,0],[1,1],[0,1]])}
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
function blockbase(x,y,z,w,h,d,mat=rock){box(x,y,z,w,h,d,mat)}
function col(x,z,y0,y1,w=12){
 box(x,(y0+y1)/2,z,w,y1-y0,w,oak)
 box(x,y0+10,z,w+5,20,w+5,rock);box(x,y0+21,z,w+6,3,w+6,trim)
 box(x,y1-7,z,w+5,12,w+5,wal);box(x,y1-2,z,w+9,4,w+9,wood)
}
function crest(x,y,z,w){
 at(x,y,z,0,()=>{
 for(let s of sides){
  for(let k=0;k<6;k++){
   let x1=k/3-1,x2=(k+1)/3-1
   bar(x1*w*.5,s*w*.207*(1-x1*x1),x2*w*.5,s*w*.207*(1-x2*x2),0,w*.052,1.7,gold)
  }
  shape([[-.05*w,.23*w*s],[.05*w,.23*w*s],[0,.41*w*s]],0,1.5,gold)
 }
 ball(0,0,0,w*.071,w*.17,1.9,gold,6)
 })
}
function banner(x,y,z,w,h){
 at(x,y,z,0,()=>{
 const hh=h*.21
 shape([[-w/2,0],[w/2,0],[w/2,-h],[0,-h+hh],[-w/2,-h]],0,2,teal)
 for(let s of sides){box(s*(w/2-2),-h/2+1,1.2,1.8,h-4,.7,gold);bar(0,-h+hh+3,s*(w/2-2),-h+4,1.25,1.9,.8,gold)}
 box(0,1,0,w+10,4,4,wal);for(let s of sides)ball(s*(w/2+5),1,0,3.8,4,4,gold,6)
 crest(0,-h*.45,2,w*.78)
 })
}
function lamp(x,y,z){
 at(x,y,z,0,()=>{
 lathe(0,0,0,[[-15,0],[-11,5],[-10,9],[9,11],[11,8],[18,1],[19,0]],iron,6)
 lathe(0,0,0,[[-9,9.3],[8,11.3]],light,6)
 for(let i=0;i<6;i++)box(10*sin(i*PI/3),0,10*cos(i*PI/3),1.5,19,1.5,iron)
 box(0,19,-6,2,3,14,iron)
 })
}
// Ground plane is the underside of the masonry. The +Z opening stays clear.
box(-27,28,0,694,56,360,"shade")
box(-27,59,0,694,6,360,trim)
box(0,28,196,226,56,32,moss);box(0,59,196,226,6,32,trim)
box(213,18,202,214,36,44,moss);box(213,39,202,214,6,44,wood)
for(let i=0;i<6;i++){
 let z=217+i*11,y=62-i*10.33
 box(0,y/2,z,148,y,11.2,rock)
 box(0,y-.9,z+.6,149,2,12,trim)
}
section='walls'
function windowBay(x,y,z,w,h,flowers=true){
 at(x,y,z,0,()=>{
 const r=w/2,k=h-.24*w
 const points=[[-r,0],[r,0],...Array.from({length:11},(_,i)=>[r*cos(PI*i/10),k+w*.24*sin(PI*i/10)])]
 shape(points,0,4,wal,sample(221,309,77,70,2.1))
 for(const s of sides){
  box(s*r,k/2,3,5,k+3,7,wal)
  box(s*w*.166,k*.55,3,2.8,k*1.1,5,oak)
 }
 box(0,0,3,w+13,6,13,oak)
 box(0,k*.57,3,w,2.4,5,wal)
 box(0,k*.98,3,w,2.3,5,wal)
 arc(0,k,3,r,w*.24,6,7,wal,10)
 if(flowers){
 box(0,1,12,w*.86,12,14,wal);box(0,7,12,w*.9,2,17,wood)
 for(let i=0;i<12;i++){
 let a=(rand()-.5)*w*.82,b=rand()*6+9
 ball(a,b,18+rand()*4,7,6,6,i%2?'leaf':'leaf2',5)
 ball(a,b+4,21,3.6,3.2,3,'ivory',4)
 }
 for(let i=0;i<7;i++){
  let a=(i-3)*w*.113,k=rand()*3+1
  for(let j=0;j<k;j++){
   let x=a+rand()*5-2.5,y=6-j*4
   shape([[x-3,y],[x,y-8],[x+4,y],[x,y+3]],25-j*.4,2,(i+j)%2?'leaf2':'leaf')
  }
  ball(a,13+rand()*7,25,2.4,2.4,2.4,'ivory',4)
 }
 }
 })
}
function small(x,y,z,w,h){
 box(x,y,z,w,h,5,wal,sample(1133,180,25,33,2))
 for(let i of sides){
 box(x+i*w*.5,y,z+2,4,h,5,oak)
 box(x,y+i*h*.5,z+2,w+12,6,9,oak)
 }
 box(x,y,z+3,1.5,h,2,wal)
}
function timber(w,h,y=62){
 box(0,h,1,w+5,13,16,wal)
 box(0,y+6,1,w,9,12,oak)
 for(let i of sides)bar(i*(w/2-10),h-48,i*(w/2-43),h-7,1,8,11,oak)
}
// Front shop windows
box(-242,129,174,268,134,12,wall)
for(let x of [-370,-288,-201,-115])col(x,183,61,195,11)
for(let [x,w] of [[-329,59],[-245,73],[-158,71]])windowBay(x,83,182,w,72)
box(-239,193,182,285,12,18,wal)
for(let i=0;i<9;i++)box(-361+i*28,206,190,10,14,21,oak)
box(-242,213,181,268,27,13,wall)
box(-240,220,181,288,9,28,oak)
// Rear elevation
at(-27,0,-174,PI,()=>{
 box(0,139,0,694,154,12,wall);timber(694,209)
 for(let i=-2;i<=2;i++)box(i*122,135,7,12,148,13,oak)
 for(let s of sides){col(s*337,8,58,214);bar(s*335,132,s*289,202,8,9,11,oak)}
 for(let i of [-1,0,1])small(i*183,133,10,41,50)
 for(let i=-9;i<=9;i++)box(i*36,221,11,12,14,19,wal)
 box(0,230,8,716,9,22,oak);box(0,219,0,691,15,9,wall)
})
for(let s of sides)at(s<0?-368:314,0,0,s*PI/2,()=>{
 box(0,142,0,360,160,12,wall);timber(360,216)
 for(let i of [-1,0,1])col(i*171,7,61,215)
 if(s<0){for(let i of sides)windowBay(i*82,87,9,100,98)}
 else for(let i of sides)small(i*85,135,9,52,54)
 for(let i of sides)for(let k of [-1,1])bar(i*82+k*27,211,i*82+k*70,172,10,8,12,oak)
})
// Public counter and right porch
box(215,136,172,211,148,12,wall)
for(let x of [115,170,267,314])box(x,136,180,11,151,12,wal)
box(216,131,181,91,67,6,wal,sample(223,314,73,62))
box(214,87,190,115,53,24,oak);box(214,114,194,124,6,38,wal)
box(215,200,191,224,12,63,oak)
for(let i of [118,310]){
 col(i,219,40,198,13)
 bar(i,148,i+(i<200?38:-38),193,219,9,11,oak)
}
box(215,189,220,220,12,16,wal);banner(232,182,227,35,60);lamp(183,153,219)


section='entry'
// Projecting entrance with a clear passage and a recessed vault
for(let s of sides){
 box(81*s,145,204,66,166,12,wall)
 box(108*s,145,188,12,166,32,wall)
 box(s*109,147,211,12,177,15,oak)
 for(let [x,z,w,m] of [[54,209,12,wal],[61,214,5,wood],[48,204,4,dark]])box(x*s,108,z,w,96,19,m)
 lamp(s*82,172,226)
 at(s*47,62,220,s*1.14,()=>{
  const pl=[[0,0],[-46*s,0],[-46*s,137]]
  for(let i=1;i<=8;i++)pl.push([-s*46*(1-sin(i*PI/16)),93+44*cos(i*PI/16)])
  shape(pl,0,6,oak)
  for(let i=0;i<6;i++){
   let h=92+44*sqrt(1-((5.5-i)/6)**2)
   box(-s*(i+.5)*7.5,h/2,0,7.15,h,6.6,i%2?oak:wood)
  }
  for(let sign of sides){
   for(let h of [21,85]){
    box(-s*21,h,sign*4,42,5,2,iron)
    for(let i of [6,36])ball(-s*i,h,sign*5,1.35,1.35,1,gold,5)
   }
   arc(-s*34,48,sign*6,4,6,1.6,2,gold,9,0,TAU)
   box(-s*34,54,sign*5,5,4,3,iron)
  }
 })
}
shape([[-48,228],...Array.from({length:17},(_,i)=>[-48*cos(i*PI/16),156+48*sin(i*PI/16)]),[48,228]],204,12,wall)
arc(0,156,207,54,54,12,24,wal,16)
arc(0,156,220,60,60,5,4,wood,16)
arc(0,156,217,48,48,5,7,oak,16)
// Carved owls
section='guardians'
for(let s of sides)at(s*97,0,243,s*.08,()=>{
 box(0,12,0,55,24,54,moss);box(0,43,0,48,38,47,moss);box(0,65,0,51,6,50,trim)
 lathe(0,68,0,[[0,0],[1,18],[5,18],[6,0]],'carve',10)
 ball(0,93,0,19,25,16,'carve',10)
 for(let j=0;j<4;j++)for(let i=-1;i<=1;i++){
 let x=i*7+(j%2?2:-2),y=85+j*6,z=16-x*x*.023-(y-93)**2*.012
 shape([[x-4,y],[x,y-6],[x+4,y],[x,y+3]],z,1.7,j%2?'carve':'ivory')
 }
 ball(0,121,0,19,20,16,'carve',10)
 ball(0,120,7,16,13,12,'shade',10)
 for(let k of sides){
   at(16*k,94,6,0,()=>ball(0,0,0,7,21,9,'carve'),0,k*.3)
   ball(7*k,121,16,6.5,6.6,3,'shade')
   ball(7*k,120,17,5,5,3,'carve')
   bar(0,123,14*k,130,17,4,5,'ivory')
   bar(0,103,15*k,110,15,3,5,'ivory')
   ball(k*8,75,11,6,4,5,'carve',6)
 }
 arc(0,120,12,17,16,4,7,'ivory',10)
 shape([[-4,119],[0,110],[4,119],[0,123]],20,4,'ivory')
})
section='props'
box(-98,252,239,10,7,59,iron);box(-109,251,266,72,6,6,iron);box(-97,244,268,7,17,6,iron)
bar(-81,219,-118,249,250,5,5,iron)
for(let i of [-132,-100])box(i,236,266,2,25,2,iron)
function plaque(r,d,z,m){
 shape([[-r,-11],[-r,11],[-r*.67,19],[0,22],[r*.67,19],[r,11],[r,-11],[r*.67,-19],[0,-22],[-r*.67,-19]],z,d,m)
}
at(-116,207,266,0,()=>{
 plaque(30,8,0,gold);plaque(27,8,1,iron);crest(0,0,6,40)
})
function crate(x,y,z,w,a){
 at(x,y+w/2,z,a,()=>{
 box(0,0,0,w,w,w,oak)
 for(let s of sides){box(s*w*.44,0,w*.51,w*.13,w,3,wood);box(0,s*w*.44,w*.51,w,w*.13,3,wood);bar(-w*.4,s*w*.4,w*.4,-s*w*.4,w*.52,3.8,2,wood)}
 })
}
crate(151,42,205,36,.12);crate(174,42,230,26,-.1)
lathe(280,42,203,[[0,16],[32,20],[64,16],[64,0]],oak,12)
for(let i of [7,33,58])lathe(280,42,203,[[i-2,i===33?21:18],[i+2,i===33?21:18]],iron,12)
at(243,42,234,-.31,()=>{
 box(0,15,0,4,4,48,wal)
 for(let s of sides)at(0,15,22*s,0,()=>{
  arc(0,0,0,14,14,3,4,wal,14,0,TAU)
  for(let i=0;i<4;i++)bar(-13*cos(i*PI/4),-13*sin(i*PI/4),13*cos(i*PI/4),13*sin(i*PI/4),0,1.7,2,wood)
  box(0,0,0,6,6,7,iron)
 })
 for(let i=0;i<4;i++)box(0,21+i*6,0,68,5.6,35,i%2?oak:wood)
 for(let i of sides)box(i*29,31,0,4,27,37,wal)
 for(let z of sides)at(0,51,z*9,0,()=>{
 lathe(0,0,0,[[-29,0],[-29,9],[29,9],[29,0]],'parchment',10)
 for(let k of sides)lathe(0,0,0,[[k*17-2,9.5],[k*17+2,9.5]],wal,10)
 },0,PI/2)
})
section='hall'
box(-27,62.4,0,678,.8,335,wood)
box(0,63.2,76,78,.8,264,teal)
for(let s of sides)box(34*s,63.7,76,2,.4,262,gold)
for(let z of [-139,0,132]){
 for(let s of sides){
 col(128*s,z,62,218)
 bar(127*s,160,79*s,215,z,10,12,oak)
 }
 box(0,222,z,645,12,12,wal)
}
for(let i=-2;i<=2;i++){
 box(119*i,133,-152,113,142,24,wal,sample(228,345,67,30))
 for(let j=0;j<5;j++)box(119*i,68+j*33,-139,115,4,10,wood)
}
box(0,82,-55,181,40,38,oak);box(0,104,-55,187,6,46,wood)
for(let x of [-84,-52,-20,20,52,84])box(x,82,-35,5,40,5,wal)
for(let x of sides)lamp(x*73,151,-126)
banner(0,211,-119,56,89)

// Masonry facing with interlocking courses and projecting capstones
section='masonry'
function facing(x,z,ry,w,rows){
 at(x,0,z,ry,()=>{
 for(let j=0;j<rows;j++){
  const n=Math.round(w/36),step=w/n
  for(let i=0;i<n+j%2;i++){
   let start=max(0,(i-j%2*.5)*step),end=min(w,start+step-(i===0?j%2*step/2:0)),d=3+rand()*2.2
   box((start+end-w)/2,9+j*18,0,end-start-.8,17,d,'ashlar')
  }
 }
 })
}
facing(-244,180,0,259,3);facing(217,224,0,205,2);facing(320,202,PI/2,44,2);facing(-27,-180,PI,692,3)
for(let s of sides){
 facing(s===1?320:-374,0,s*PI/2,360,3)
 for(let i=0;i<2;i++)box(97*s,22+20*i,243,50,2.1,50,trim)
 for(let i=0;i<3;i++)box(97*s+(i%2?-6:6),11+20*i,267,1,18,1,'shade')
}
// More of the shop is visible when viewed without the roof
section='interior'
for(let s of sides){
 at(s<0?-244:220,63,8,s*.22,()=>{
 for(let z of sides)for(let x of sides)box(52*x,18,24*z,7,36,7,wal)
 box(0,39,0,128,7,62,oak);box(0,43,0,118,2,49,teal)
 for(let k=-2;k<=2;k++){
 box(k*23,51,-11,21,15,19,wal)
 box(k*23,59,-11,19,2,17,dark)
 box(k*23,53,-1,7,8,2,gold)
 ball(k*23,49,12,6,6,6,['leaf','clay','parchment','brass','slate'][k+2],6)
 }
 })
 for(let i=0;i<2;i++)crate(s<0?-320+i*43:265-i*41,63,106,38,i*.14)
 for(let x of [36,75]){box(x*s,115,-55,26,16,19,'parchment');box(x*s,115,-55,4,17,20,wal);box(x*s,115,-55,27,17,3,wal)}
}
for(let j=0;j<18;j++)box(-27,62.91,-158+j*18.6,671,.16,18.05,j%3?'plank':'plank2')
lathe(0,182,32,[[0,0],[1,21],[4,21],[5,0]],gold,12)
box(0,204,32,2,37,2,iron)
for(let j=0;j<8;j++){
 let a=j*PI/4
 lathe(18*sin(a),186,32+18*cos(a),[[0,3],[8,3],[11,1],[12,0]],light,6)
}
// Connect fixtures and close the gap at the eaves
box(212,222,171,215,37,13,wall);box(-239,231,173,263,18,14,wall);box(-27,231,-174,685,18,12,wall)
box(-97,240,211,12,47,18,wal)
bar(-97,227,-97,253,217,7,19,iron)
box(0,226,121,11,13,181,oak)
box(0,211,-133,7,6,32,wal)
for(let s of sides)box(82*s,191,218,3,4,17,iron)


section='gallery'
// Covered return along the east face
at(318,0,0,PI/2,()=>{
 box(-15,18,29,381,36,60,moss)
 box(-15,39,29,381,6,60,wood)
 facing(-15,59,0,379,2)
 facing(-205,29,-PI/2,59,2)
 facing(175,29,PI/2,59,2)
 for(let x of [-189,39,165]){
 col(x,51,42,203,13)
 if(x<100)bar(x,154,x+39,198,51,9,10,oak)
 if(x>-180)bar(x,154,x-39,198,51,9,10,oak)
 }
 box(-13,199,50,402,13,16,wal)
 banner(-55,194,61,44,74)
 lamp(-120,164,50)
 box(-119,187,49,6,19,12,iron)
 crate(-140,42,34,41,.09);crate(-110,42,44,27,-.13)
 lathe(4,42,30,[[0,18],[36,21],[70,16],[70,0]],oak,12)
 for(let [h,r] of [[11,20],[36,22],[59,19]])lathe(4,42,30,[[h-3,r],[h+3,r]],iron,12)
 bar(40,140,105,205,5,11,12,oak)
})
const roofStart=ix.length
console.log(stats,roofStart/3)
section='roof'
// Stepped slate courses on each pitch. Local +Z points downhill.
function hip(back,flip=false){
 const point=(t,k,h)=>back?[214+171*t,367-t*154+h,-k*209*t]:[flip?390-(1-k)*.5*(604+171*t):-390+(k+1)*.5*(604+171*t),367-t*154+h,209*t]
 for(let j=0;j<16;j++){
  const t=j/16,T=(j+1)/16
  const b=point(T,-1,7),c=point(T,1,7),a=point(t,-1,4),d=point(t,1,4)
  if(j===0&&back)face([b,c,d],slate)
  else{
   face([b,c,d,a],slate)
   patches.at(-1).m={tile:true,i:j,scale:1.55}
  }
  face([point(T,-1,1),point(T,1,1),c,b],slate)
 }
 if(!back)face([point(0,-1,3),point(0,1,3),point(1,1,3),point(1,-1,3)],wal)
 else face([point(0,0,3),point(1,1,3),point(1,-1,3)],wal)
}
function pitch(w,d,rows){
 box(0,0,0,w,9,d,slate)
 for(let i=0;i<rows;i++){
 let h=d/rows
 at(0,5,-d/2+(i+.5)*h,0,()=>{
 box(0,0,0,w+3,3.8,h+2.2,slate)
 patches.at(-2).m={tile:true,i,scale:1.55}
 },.08)
 }
 box(0,-5,d/2,w+1,8,7,oak)
}
for(let s of sides){
 at(0,0,0,s>0?0:PI,()=>hip(false,s<0))
 box(-2.5,211,s*208,775,12,10,oak)
 const len=hypot(171,209)
 at(299.5,294,104.5*s,Math.atan2(171,209*s),()=>box(0,0,0,11,10,hypot(len,154),slate),Math.atan(154/len))
 if(s===1)continue
 at(s<0?-368:314,0,0,s*PI/2,()=>{
 shape([[-202,214],[0,368],[202,214]],0,12,wall)
 for(let k of sides){
 bar(0,363,198*k,213,18,14,20,oak)
 bar(0,354,192*k,207,23,5,12,wal)
 box(68*k,251,8,11,71,12,oak)
 bar(67*k,226,109*k,269,8,7,13,oak)
 small(35*k,251,10,33,43)
 }
 box(0,279,9,147,10,15,oak)
 box(0,284,9,12,140,12,oak)
 box(0,219,10,396,12,16,wal)
 })
}
hip(true)
box(384,211,0,11,12,416,oak)
box(-88,370,0,608,9,14,slate)
at(338,0,0,PI/2,()=>{
 box(-85,267,-26,61,55,52,wall)
 shape([[-125,284],[-85,324],[-45,284]],-25,53,wall)
 for(let s of sides){
  box(-85+s*29,262,2,7,50,7,oak)
  bar(-85,324,-85+s*44,280,8,7,11,oak)
  at(-85+21*s,303,-31,s*PI/2,()=>pitch(85,67,5),PI/4)
 }
 small(-85,266,6,38,33)
 box(-85,303,5,5,35,5,wal)
 box(-85,326,-30,7,7,86,slate)
})
// Shallow awnings below the main slope
for(let [x,w] of [[-247,279],[249,278]]){
 at(x,207,204,0,()=>pitch(w,82,5),.48)
 box(x,185,239,w,11,11,oak)
 for(let i=-1;i<=1;i++)bar(x+i*(w*.42),174,x+i*(w*.42),198,213,7,10,oak)
}
// Taller cross gable. Rear pair of slopes is shorter than the main elevation.
for(let s of sides){
 at(0,0,s>0?205:-173,s===1?0:PI,()=>{
 const r=s===1?145:185
 shape([[-r,218],[0,404],[r,218]],0,13,wall)
 box(0,221,5,2*r,10,14,oak)
 for(let k of sides){
 box(k*47,275,10,13,110,15,oak)
 if(s===1)box(k*99,237,10,11,42,15,oak)
 bar(0,404,k*(r+3),216,21,14,18,oak)
 bar(0,393,k*(r-5),212,18,6,16,wal)
 if(s===-1)bar(55*k,224,116*k,286,10,10,13,oak)
 }
 box(0,359,9,16,89,13,oak)
 box(0,325,11,115,11,15,oak)
 if(s===1){
 arc(0,216,16,94,83,12,12,oak,20)
 arc(0,216,19,88,77,3,7,wood,20)
 banner(0,332,26,63,112)
 }else small(0,269,11,42,57)
 for(let k of sides)at(k*r/2,312,-(s===1?91:77),k*PI/2,()=>pitch(s===1?248:214,hypot(r,186)+18,15),Math.atan(186/r))
 box(0,407,-(s===1?91:77),12,8,s===1?249:215,slate)
 })
}
// Cap the seam of the different gable widths within the primary pitch
for(let k of sides)at(0,0,0,0,()=>{
 shape([[0,405],[k*185,219],[k*145,219]],-9,6,slate)
})
lathe(0,403,230,[[0,0],[1,15],[6,14],[9,6],[19,3],[23,7],[28,6],[31,3],[46,0]],gold,10)
section='dormers'
for(let x of [-211,205])at(x,0,163,0,()=>{
 box(0,265,-26,68,56,52,wall)
 shape([[-42,283],[0,329],[42,283]],-29,56,wall)
 for(let s of sides){
 box(s*31,264,2,9,55,9,oak)
 bar(0,327,s*46,280,8,8,12,oak)
 at(22*s,306,-35,s*PI/2,()=>pitch(94,70,5),PI/4)
 }
 box(0,330,-34,7,6,96,slate)
 box(0,306,4,5,38,5,wal)
 small(0,265,6,42,36)
 box(0,242,5,78,7,18,oak)
})
section='chimney'
box(121,345,48,50,91,47,rock)
for(let i=0;i<7;i++){
 let n=i%2?3:2
 for(let j=0;j<n;j++){
 let w=52/n
 box(121-26+w*(j+.5),308+i*13,48,w-.9,12.3,50,i<=1?moss:rock)
 }
}
box(121,396,48,57,12,53,trim)
for(let i of sides)lathe(121+i*11,401,48,[[0,7],[14,6],[14,8],[18,8],[18,4],[12,4],[12,0]],'clay',10)
console.log(stats,ix.length/3,patches.length,vtx.length/3)


// Bake a non-overlapping atlas, each face gets its own dilation gutter.
import {visibility} from './lighting.mjs'
const shade=visibility(vtx,ix)
const W=2048,bleed=2,tex=new PNG({width:W,height:W})
const matHex={plank:0x98603f,plank2:0x89583d,ashlar:0xac9f92,oak:0x805136,walnut:0x543322,dark:0x382119,wood:0xa36c44,plaster:0xe9c99e,stone:0xa4917c,slate:0x47506a,brass:0xffbf55,iron:0x3c3536,teal:0x113d48,light:0xffdb79,moss:0x918275,trim:0xc9b198,leaf:0x527020,leaf2:0x8b9b26,ivory:0xffedc4,carve:0xcdbca6,shade:0x86715c,clay:0x975639,parchment:0xffdb9c}
function packer(k){
 for(let f of patches){
  let pr=f.m.scale||(f.m==="ashlar"?1.8:0)||(['hall','base'].includes(f.section)?.66:1)
  if(f.m==="plank"||f.m==="plank2")pr=.48
  if(['plaster','walnut','oak'].includes(f.m)&&f.w*f.h>9000)pr=.78
  let a=max(3,Math.ceil(f.w*k*pr)),b=max(3,Math.ceil(f.h*k*pr))
  f.rot=b>a;f.dx=max(a,b);f.dy=min(a,b)
 }
 let x=0,y=0,row=0
 const sorted=patches.slice().sort((a,b)=>b.dy-a.dy||b.dx-a.dx)
 for(let f of sorted){
  if(f.dx+4>W)return false
  if(x+f.dx+4>W){x=0;y+=row;row=0}
  if(y+f.dy+4>W)return false
  f.x=x+bleed;f.y=y+bleed
  x+=f.dx+4;row=max(row,f.dy+4)
 }
 return true
}
let lo=0,hi=3
for(let j=0;j<14;j++){let mid=(lo+hi)/2;if(packer(mid))lo=mid;else hi=mid}
if(!packer(lo))throw Error('UV')
console.log('Density',lo)
function px(x,y){let i=(clamp(Math.round(y),0,ref.height-1)*ref.width+clamp(Math.round(x),0,ref.width-1))*4;return [ref.data[i],ref.data[i+1],ref.data[i+2]]}
const mod=(n,d)=>(n%d+d)%d
function paint(f,u,v){
 let {m,w,h}=f,a=u*w,b=v*h,seed=f.seed
 let d=min(a,w-a,b,h-b)
 let hex=matHex[m],rgb=[hex>>16,hex>>8&255,hex&255]
 let l=.97+seed*.09+(rand()-.5)*.064
 if(m.tile){
  let n=Math.round(w/24),col=(u*n+(m.i%2)*.5),r=mod(col,1),t=floor(col)
  rgb=px(104+floor(mod(t*37+seed*80,65)),143+mod(floor(9*(1-v)+m.i*9),80))
  let noise=sin(t*57+m.i*43)*.078
  let base=1+noise+.32*(rgb[0]/75-1)
  rgb=[73*base,82*base,106*base]
  l*=r<.06?.46:r<.12?1.18:1
  l*=v>.78?.69:v<.09?1.32:1
 }else if(typeof m==='object'){
  rgb=px(m.x+u*(m.w-1),m.y+(1-v)*(m.h-1))
 }else if(m==="ashlar"){rgb=px(830+mod(a+seed*128,155),441+mod(b*.62,10));l*=.91+seed*.15;if(seed<.34&&v<.4+.22*sin(a*.3))l*=.78,rgb=[120,126,56]}else if(m===oak||m==="plank"||m==="plank2"||m===wood||m===wal||m===dark){
  let x=w>h?b:a,y=w>h?a:b
  let t=x+.64*sin(y*.083+seed*11)+.27*sin(y*.26+x*.4)
  l*=.92+.19*px(1096+mod(t,9),788+mod(y+seed*77,58))[0]/155+.08*sin(t*3)+.07*sin(t*.71)
  if(min(w,h)>24)l*=mod(t,14)<1?.61:1
 }else if(m===wall){
  let val=px(865+mod(a,26),349+mod(b,32))[0]
  l*=.4+.62*val/225+(rand()-.5)*.065
 }else if(m===moss||m===rock||m===trim){
  if(w>41&&h>16&&m!==trim){
   let i=mod(a*1.04+seed*116,206)
   rgb=m===moss?px(50+i,461-mod(b,51)):px(815+i,420+mod(b,42))
  }else l*=.64+.42*px(973+mod(a,47),65+mod(b,42))[0]/163
 }else if(m===teal)l*=1+.05*sin(b*3)+.09*sin(a*.4)
 if(m===light)l*=1.24-.35*abs(u-.5)-.38*abs(v-.5);if(m!==light&&!m.tile)l*=d<.62?.76:d<1.6?1.13:1
 l*=shade(f,u,v)
 return rgb.map(c=>clamp(Math.round(l*c),0,255))
}
for(let f of patches){
 let {x,y,dx,dy,rot}=f
 for(let [u,v] of f.coords){
  if(rot)[u,v]=[v,1-u]
  uv.push((x+.5+u*(dx-1))/W,(y+.5+(1-v)*(dy-1))/W)
 }
 for(let j=-2;j<dy+2;j++)for(let i=-2;i<dx+2;i++){
  let a=clamp(i/(dx-1)),b=1-clamp(j/(dy-1))
  let [r,g,b1]=rot?paint(f,1-b,a):paint(f,a,b),k=((y+j)*W+x+i)*4
  tex.data[k]=r;tex.data[k+1]=g;tex.data[k+2]=b1;tex.data[k+3]=255
 }
}
for(let j=3;j<tex.data.length;j+=4)if(tex.data[j]===0){tex.data[j-3]=93;tex.data[j-2]=70;tex.data[j-1]=56;tex.data[j]=255}
const geom=new T.BufferGeometry()
geom.setAttribute('position',new T.Float32BufferAttribute(vtx.map(x=>x/13),3))
geom.setAttribute('normal',new T.Float32BufferAttribute(norm,3))
geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
geom.setIndex(ix)
geom.computeBoundingBox()
if(vtx.length/3>65534||ix.length>90000||uv.length!==vtx.length/3*2||uv.some(i=>!(i>=0&&i<=1)))throw Error('mesh')
let invalid=0
for(let j=0;j<ix.length;j+=3){
 let [a,b,c]=ix.slice(j,j+3),verts=[a,b,c].map(i=>p().fromArray(vtx,3*i))
 const normal=new T.Triangle(...verts).getNormal(p())
 const uvTri=[a,b,c].map(i=>new T.Vector2().fromArray(uv,2*i))
 if(normal.dot(p().fromArray(norm,a*3))<.999||Math.abs(T.ShapeUtils.area(uvTri))<1e-13)invalid++
}
if(invalid)throw Error('check triangles '+invalid)
const report={invalid,triangles:ix.length/3,vertices:vtx.length/3,roofStart,three:T.REVISION,uvIslands:patches.length,texture:W,sections:stats,size:geom.boundingBox.getSize(p()).toArray()}
const png=PNG.sync.write(tex,{colorType:2})
save('Lodge-BaseColor.png',png);save('quality.json',JSON.stringify(report,null,2))
pack(geom,png,report)

