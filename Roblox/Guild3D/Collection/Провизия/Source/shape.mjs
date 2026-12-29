import * as T from '../../../vendor/three.module.min.js'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const minerals=process.argv[2]==='--minerals'
const trophies=process.argv[2]==='--trophies'
const plants=process.argv[2]==='--plants'
const gear=process.argv[2]==='--gear'
if(minerals||trophies||plants||gear)process.argv.splice(2,1)
process.chdir(fileURLToPath(new URL(gear?'../../Снаряжение/':plants?'../../Растения/':trophies?'../../Трофеи/':minerals?'../../Минералы/':'../',import.meta.url)))
const work=process.env.TMP+'/guild-food/'
fs.mkdirSync(work,{recursive:true})
const names=JSON.parse(fs.readFileSync('Source/items.json'))
const {PI,sin,cos,pow,abs}=Math, tau=2*PI,V=T.Vector3, seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const sp=(t,p)=>Math.sign(t)*pow(abs(t),p)
let P,F,parts,ID
// Design units match a 167.5 square in each of the four quadrants. Z faces the viewer.
function shell(name,rings,mat,cap1,cap2){
 const start=P.length,begin=F.length,N=rings[0].length
 const vertex=a=>P.push(new V(a[0],-a[1],a[2]))-1
 const center=r=>[0,1,2].map(j=>r.reduce((s,p)=>s+p[j],0)/N)
 rings.forEach((r,j)=>{
  let k=P.length;r.forEach(vertex)
  if(j)for(let i=0;i<N;i++){let a=k+i,b=k+(i+1)%N;F.push([a-N,b-N,b],[b,a,a-N])}
 })
 let end=P.length-N,a=vertex(cap1||center(rings[0])),b=vertex(cap2||center(rings.at(-1)))
 for(let i=0;i<N;i++){let j=(i+1)%N;F.push([a,start+j,start+i],[b,end+i,end+j])}
 let vol=0
 for(let i=begin;i<F.length;i++){let [a,b,c]=F[i];vol+=P[a].dot(P[b].clone().cross(P[c]))}
 if(vol<0)for(let i=begin;i<F.length;i++)F[i].reverse()
 parts.push({name,mat,start,end:P.length,begin,count:F.length-begin})
}
// Rings along Y, custom cross section, with a controllable slope of the cut.
function lathe(name,x,z,r,n=14,mat,p=1,fn){
 shell(name,r.map(([y,w,d=w,dx=0,dz=0],j)=>seq(n,i=>{
  let a=i*tau/n,u=sp(cos(a),p),v=sp(sin(a),p),pt=[x+dx+w*u,y,z+dz+d*v]
  return fn?fn(pt,j,u,v,a):pt
 })),mat)
}
function tube(name,path,n=8,mat,axis=[0,0,1]){
 let prev=new V(...axis)
 const rings=path.map(([x,y,z,w,d=w],i)=>{
  let t=new V(...path[Math.min(i+1,path.length-1)]).sub(new V(...path[Math.max(0,i-1)])).normalize()
  let u=t.clone().cross(prev).normalize(),v=u.clone().cross(t).normalize();prev=v
  return seq(n,k=>new V(x,y,z).addScaledVector(u,w*cos(k*tau/n)).addScaledVector(v,d*sin(k*tau/n)).toArray())
 })
 shell(name,rings,mat)
}
function oval(name,x,y,z,w,h,d,n=10,m=6,mat,rot=0,bend=0){
 let f=(u,v,t)=>[x+w*u*cos(rot)-v*h*sin(rot)+bend*v*v,y+h*v*cos(rot)+w*u*sin(rot),z+d*t]
 shell(name,seq(m,j=>{let b=(j+1)*PI/(m+1);return seq(n,i=>f(cos(i*tau/n)*sin(b),-cos(b),sin(i*tau/n)*sin(b)))}),mat,f(0,-1,0),f(0,1,0))
}
function block(name,x,y,z,w,h,d,n=12,mat,rx=0,ry=0,rz=0,p=.29){
 let e=new T.Euler(rx,ry,rz)
 shell(name,[-1,-.76,.76,1].map((v,j)=>seq(n,i=>{
 let k=j===0||j===3?.85:1,a=tau*(i+.5)/n
 const pt=new V(w*k*sp(cos(a),p),h*v,d*k*sp(sin(a),p)).applyEuler(e)
 return [x+pt.x,y+pt.y,z+pt.z]
 })),mat)
}
function spike(a,b,w,mat,n=6,bias=0){
 tube('tip',[[...a,w],[...a.map((v,i)=>.5*(v+b[i])+(i===0?bias:0)),w*.6],[...b,.6]],n,mat)
}
function torus(y,x,z,w,d,r,mat,n=16,s=5,tilt=0){
 // A closed loop around the Y axis
 let start=P.length,begin=F.length
 for(let i=0;i<n;i++)for(let j=0;j<s;j++){
  const a=i*tau/n,b=j*tau/s
  P.push(new V(x+(w+r*cos(b))*cos(a),-y+r*sin(b)+tilt*cos(a),z+(d+r*cos(b))*sin(a)))
  let ix=(i,j)=>start+(i%n)*s+j%s
  let A=ix(i,j),B=ix(i+1,j),C=ix(i+1,j+1),D=ix(i,j+1)
  F.push([A,D,C],[A,C,B])
 }
 parts.push({name:'binding',start,end:P.length,begin,count:F.length-begin,mat})
}
// Each feather is a solid, with its own convex shaft and tapered sides.
function feather(kind,root,tip,width,bow=0,rows=2){
 const [x,y,z]=root,[dx,dy,dz]=tip.map((v,k)=>v-root[k])
 const len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len
 const at=(t,u,h)=>[x+t*dx+nx*(u*width+bow*t*(1-t)*4),y+t*dy+ny*(u*width+bow*t*(1-t)*4),z+t*dz+h*width*.58]
 const rings=(rows===3?[[.18,.66],[.46,1],[.74,.71]]:[[.26,.9],[.61,1]])
 const cross=[[1,0],[.45,.75],[0,1.15],[-.65,.53],[-1,0],[0,-.7]]
 shell(kind+'_'+parts.length,rings.map(([t,r])=>cross.map(([u,h])=>at(t,r*u,r*h))),kind,root,tip)
 Object.assign(parts.at(-1),{pen:[x,y,dx,dy,width,bow,len]})
}
const sculptMineral=minerals?(await import('../../Минералы/Source/minerals.mjs')).sculpt:null
const organic=gear?await import('../../Снаряжение/Source/gear.mjs'):plants?await import('../../Растения/Source/plants.mjs'):trophies?await import('../../Трофеи/Source/trophies.mjs'):null
function sculpt(i){
 if(organic)return organic.sculpt(i,{T,shell,seq,tube,oval,torus,parts,P,F})
 if(minerals)return sculptMineral(i,{T,shell,seq,parts})
 switch(i){
 case 30:{
 // Ten sections around an irregular oval cut, rotated as a single piece.
 const rows=[[-20,.28],[-19.8,.66],[-19,.9],[-17,.975],[-13,1],[-4,1.01],[10,1.002],[16,.99],[19,.948],[20,.72]]
 shell('Steak',rows.map(([h,r])=>seq(50,j=>{
   let a=tau*j/50,u=cos(a),v=sin(a)
   let k=r*(1+.068*cos(3*a+.65)+.032*sin(5*a)+.016*cos(8*a+.6)+.012*sin(13*a+h*.04))
   let x=70*k*u,d=46*k*v-.23*x,H=h+(.75*sin(6*a)+1.2*sin(3*a)+.45*sin(11*a))*r
   return [84+x,84+H*.8+d*.6,d*.8-H*.6]
 })))
 break}
 case 31:{
 lathe('rack',83,0,[[58,48,17],[61,54,21],[70,58,24],[95,59,25],[116,56,22],[119,51,17]],22,null,.38,([x,y,z],j,u,v,a)=>[x+3*sin(3*a),y+u*2+z*.27+1.6*sin(7*a),z])
 for(let j=0;j<4;j++){
 let x=[46,78,105,131][j],y=[10,11,17,23][j],dx=[40,69,97,128][j]-x,shift=[10,7,5,1][j]
 lathe('rib'+j,x,0,[[y,4,4,0,-6],[y+2,10,9,0,-6],[y+7,11,10,1,-6],[y+13,8.7,8,3,-6],[y+26,8.2,8,shift*.73,-5],[61,8.5,8,shift,-3],[88,9,8,0,0],[122,8,8,dx,5],[136,8,8,dx,6],[143,10,9,dx,7],[145,8,7,dx,7],[143.5,6,5,dx,7],[142,3,3,dx,7]],7,'bone',1,([xx,yy,zz],k,u,v)=>[xx,yy+(k<4?-2*u+v:k>7?-2.8*v:0),zz])
 }
 break} case 32:{
 const ring=(r,z)=>seq(23,k=>{let a=k*tau/23,f=1+.026*cos(10*a);return [82+cos(a)*r*f-.24*z,86+sin(a)*r*f+.39*z,z]})
 shell('roast',[[43,-48],[54,-42],[57,-31],[59,-6],[58,25],[55,42],[48,50],[43,51]].map(([r,z])=>ring(r,z)))
 for(let z of [-20,20]){
 const start=P.length,begin=F.length
 for(let k=0;k<18;k++)for(let j=0;j<5;j++){
 let a=k*tau/18,b=j*tau/5,r=57.8+3.1*cos(b)
 P.push(new V(82+cos(a)*r-.24*z,-86-sin(a)*r-.39*z,z+3.1*sin(b)))
 let at=(k,j)=>start+k%18*5+j%5,A=at(k,j),B=at(k+1,j),C=at(k+1,j+1),D=at(k,j+1);F.push([A,D,B],[D,C,B])
 }
 parts.push({name:'twine',start,end:P.length,begin,count:F.length-begin,mat:'string'})
 }
 for(let j=-3;j<=3;j++)spike([87,31,-12],[88+j*8,6+abs(j)*4,-16+j*4],4,'herb',6)
 break}
 case 33:{
 tube('Talon',[[40,146,3,7],[40,136,2,16],[46,120,0,9],[53,99,0,12],[64,83,0,18],[64,63,0,17],[58,49,0,11],[50,35,0,5]],7)
 tube('Joint',[[110,116,0,7],[118,104,0,14],[128,88,0,16],[134,74,0,12],[130,63,0,10],[123,55,0,11],[117,42,0,10],[113,35,0,6]],7)
 // Two sprays, mirrored on the back of the artwork.
 for(let [x,y,u,v,w,z] of [
 [57,61,31,26,10,-4],[57,54,33,12,10,0],[62,52,42,4,11,4],[63,59,53,10,10,-3],
 [66,60,63,16,10,5],[64,77,78,35,11,1],[60,91,92,57,11,-1],
 [122,58,89,22,10,-4],[123,55,92,11,10,1],[124,53,101,4,10,4],[126,58,115,13,9,0],
 [122,92,76,154,11,2],[114,91,74,139,10,-3],[126,91,95,152,11,0],[131,86,112,142,10,-1],
 [132,81,127,132,10,1],[134,76,144,106,9,-2]
 ])feather('navy',[x,y,z],[u,v,z*1.35],w,(u<x?-1:1)*2)
 for(let [x,y,u,v,w,z] of [
 [54,103,50,73,8,11],[54,103,71,79,8,14],[55,99,82,82,8,9],
 [59,90,54,57,9,14],[57,90,71,62,9,17],[60,86,84,66,8,13],
 [61,73,45,38,9,11],[61,73,57,34,10,15],[61,72,72,42,9,14],[65,75,84,47,8,7],
 [128,83,89,109,9,9],[131,79,102,121,10,12],[130,78,117,112,9,15],
 [130,77,134,105,9,11],[130,70,111,42,8,8]
 ])feather('amber',[x,y,z*.53],[u,v,z+3],w,1)
 break}
 case 34:{
 tube('GoldenRoot',[[48,126,5,5],[47,115,6,9],[55,95,5,14],[63,77,3,19],[70,60,0,21],[80,46,0,19],[91,32,0,14],[96,25,0,8]],8)
 for(let [j,[x,y,u,v,w,b]] of [
 [76,45,120,7,10,-6],[75,46,126,20,11,-7],[78,42,130,44,12,-7],
 [80,44,132,59,12,-8],[82,44,132,75,13,-8],[80,45,129,97,13,-8],
 [78,50,124,116,14,-7],[76,54,118,138,14,-6],[73,58,96,152,14,-4],
 [72,65,68,140,14,-5],[68,70,57,147,12,3]
 ].entries())feather(j===10?'buff':'navy',[x,y,-3],[u,v,-5+4*sin(j*1.2)],w,b,3)
 for(let [j,[x,y,u,v,w]] of [
 [74,50,116,27,10],[74,47,115,40,11],[72,53,111,61,10],[74,58,116,83,10],
 [73,62,112,97,11],[74,66,106,118,10],[68,72,91,119,10],[67,66,95,101,10]
 ].entries())feather(j>=6?'buff':'navy',[x,y,6],[u,v,10+j*.55],w,-3)
 for(let [j,[x,y,u,v,w,z]] of [
 [61,82,83,23,10,14],[63,79,92,30,11,20],[66,70,100,39,10,18],[63,74,101,53,10,15],
 [59,82,98,71,10,16],[57,85,96,87,9,15],[48,109,61,62,10,18],
 [52,101,79,61,10,23],[55,91,85,50,10,24],[57,77,76,39,10,21],[47,97,49,66,8,12]
 ].entries())feather(j<6?'buff':'amber',[x,y,z*.52],[u,v,z+1],w,j<5?-3:1)
 break}
 case 35:{
 for(let [j,[x,y,z,angle,lift]] of [[87,44,-27,.37,11],[86,75,0,.4,8],[78,108,27,.45,6]].entries()){
  const dx=cos(angle),dy=sin(angle)
  let coord=(t,u,v)=>[x+t*dx-u*dy,y+t*dy+u+lift*(t/70)**2,z+v-t*.04]
  let sections=[[-69,9],[-64,17],[-53,25],[-36,30],[-12,33],[12,32],[35,28],[53,20],[64,12],[69,6]]
  shell('Fillet_'+j,sections.map(([t,h])=>seq(16,i=>{
   let a=tau*i/16
   return coord(t,h*cos(a),h*.67*sin(a))
  })),null,coord(-71,0,0),coord(71,0,0))
  parts.at(-1).cut=[x,y,z,angle,lift]
 }
 break}
 case 36:{
 for(let j=0;j<3;j++){
  const y=42+j*41.7,x=83+(j===1?1.9:0),z=j*3
  const rows=[[-21,.53],[-20.8,.89],[-19.7,.98],[-16,1],[-12,.986],[-4,.998],[5,.99],[16,1],[20,.975],[21.5,.87]]
  shell('Layer_'+j,rows.map(([h,r])=>seq(16,k=>{
   const a=tau*(k+.5)/16,X=63*sp(cos(a),.2)*r,D=37*sp(sin(a),.2)*r
   return [x+X+sin(D*.15+j)*.58,y+h+(D+z)*.238+.68*cos(.29*X+j)+.48*cos(D*.36),z+D]
  })))
  parts.at(-1).slice=[x,y,z]
 }
 break}
 case 37:{
 for(let [j,[x,y,z,angle,len,w,bend]] of [[55,68,-5,-1.02,46,16.5,-5],[113,70,2,1.19,47,18,-6],[71,101,12,-.66,42,16,2],[83,131,-4,-.48,39,16.5,-2]].entries()){
  const dx=cos(angle),dy=sin(angle)
  const point=(t,u,v)=>[x+t*dx-(u+bend*(1-(t/len)**2))*dy,y+t*dy+(u+bend*(1-(t/len)**2))*dx,z+v]
  const rings=[[-.95,.43],[-.8,.8],[-.56,.94],[-.2,1],[.22,1],[.55,.97],[.8,.8],[.95,.46]]
  shell('Link_'+j,rings.map(([q,r])=>seq(11,k=>{
   let a=tau*k/11
   return point(q*len,r*w*cos(a),r*w*sin(a))
  })),null,point(-len,0,0),point(len,0,0))
  parts.at(-1).link=[x,y,z,angle,len,w,bend]
 }
 for(let [x,y,z,k] of [[83,30,-1,-1],[115,112,11,1]]){
  lathe('End',x,z,[[y-k*5,9],[y,6],[y+k*5,6],[y+k*13,12],[y+k*21,10]],8,'knot',1,([xx,yy,zz],j,u,v,a)=>[xx+u*j*.56*cos(4*a),yy+cos(3*a)*j*.65,zz])
  torus(y,x,z,8,8,3,'knot',8,4,1.3)
 }
 break}
 case 38:{
 // Seven cuts resting at the base, three above and one on the crown.
 let cubes=[[0,106,52],[47,106,25],[-47,106,25],[0,106,4],[46,106,-23],[-46,106,-23],[0,106,-44],
 [-29,68,-19],[21,68,-19],[-6,68,22],[0,29,-1]]
 for(let [j,[X,Y,D]] of cubes.entries()){
  let angle=[.48,-.62,.52,.24,.63,-.43,.41,.38,-.55,.24,.66][j],rx=.07*sin(8*j),rz=.11*cos(4*j)
  let w=21.4+sin(j*.8),h=20.7+cos(j),d=21.6+sin(j*3),e=new T.Euler(rx,angle,rz)
  shell('Cube_'+(j+1),[-1,-.8,.8,1].map((s,r)=>seq(11,k=>{
    let a=tau*k/11,scale=r===0||r===3?.89:1
    let pt=new V(w*scale*sp(cos(a),.28),h*s+.95*sin(3*a+j),d*scale*sp(sin(a),.28)).applyEuler(e)
    let y=pt.y+Y-83,z=pt.z+D
    return [84+X+pt.x,83+y*.916515+z*.4,z*.916515-y*.4]
  })))
  parts.at(-1).cube=[X,Y,D,w,h,d,...new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromEuler(e)).elements]
 }
 break}
 case 39:{
 const sections=[[29,8],[15,10.5],[11,12],[10,14],[11,17],[14,18.3],[22,17.1],[33,16],[44,16.5],[53,18],[63,23],[74,33],[86,41],[98,45],[110,46],[123,44],[135,40],[144,32],[149,21],[151,10]]
 shell('MarrowShank',sections.map(([y,w],j)=>seq(25,k=>{
   let a=tau*k/25,amt=Math.max(0,Math.min(1,(y-46)/47))
   const r=w*(1+amt*(.044*sin(7*a+j*.41)+.04*sin(3*a)+.02*cos(11*a)))
   const u=cos(a),v=sin(a)
   return [84+r*sp(u,1-.28*amt)-amt*2,y+v*w*(.36-.28*amt)+amt*(2*cos(3*a)+sin(6*a)),r*sp(v,1-.24*amt)*.95]
 })))
 break}
 case 40:{
  // The cut curves up in the middle. Six flared bones sit in individual ridges.
  const stations=[[-1,.66],[-.91,.96],[-.82,1],[-.66,.94],[-.52,1.02],[-.36,.98],[-.21,1.04],[-.04,.98],[.1,1.04],[.28,.97],[.43,1.01],[.59,.94],[.74,.99],[.88,.92],[.97,.8],[1,.64]]
  shell('ChiefRack',stations.map(([u,r],j)=>seq(10,k=>{
   const a=tau*k/10,v=sp(cos(a),.51),d=sp(sin(a),.62)
   return [83+73*u-3*d,92+8*u+10*u*u+v*r*33+1.6*sin(j*3.1+a)+d*4,35*r*d+2*cos(u*3)]
  })))
  for(let j=0;j<6;j++){
   const x=[25,49,76,101,124,141][j],y=[24,16,16,23,34,41][j],w=9.6-j*.66,dx=[9,8,7,7,6,2][j],z=2-j*1.6
   lathe('Arch_'+(j+1),x,z,[[y+1,w*.54],[y,w*.91],[y+3,w],[y+10,w*.84,w*.86,dx*.32],[y+(78-y)*.57,w*.76,w*.82,dx*.79],[73+j*1.8,w*.89,w*.92,dx],[87+j*1.7,w*1.18,w*1.16,dx+2]],8,'ivory',1,([xx,yy,zz],k,uu,vv)=>[xx,yy+(k<3?.32*(zz-z)-1.2*uu:0),zz])
   parts.at(-1).bone=[x,y,z,w,dx,j]
  }
  break}
 case 41:{
  // Parallel transport keeps a consistent orientation through the turn.
  const controls=[[89,111,59,30],[68,110,37,32],[50,99,20,31],[40,79,6,30],[41,57,-4,27],[54,41,-10,25],[74,32,-14,22],[96,30,-15,20],[119,36,-13,17],[137,49,-11,15],[146,67,-8,12],[146,85,-4,9],[139,103,0,6],[124,121,3,.6]]
  const path=new T.CatmullRomCurve3(controls.map(v=>new V(...v)))
  const sections=[],surface=[]
  let up=new V(0,-1,0)
  function section(s,gain,tag){
   let i=Math.min(12,Math.floor(s)),t=s/13,p=path.getPoint(t),d=path.getTangent(t)
   let r=(controls[i][3]*(1-s+i)+controls[i+1][3]*(s-i))*gain
   let side=new V().crossVectors(d,up).normalize()
   up=new V().crossVectors(side,d).normalize()
   sections.push(seq(10,k=>{
    const a=k*tau/10,u=sin(a),v=cos(a)
    const shift=(s<.12||s>12.5?0:1)*r*(.09*cos(2*a)-.035*cos(4*a))
    surface.push([s,u*gain,v*gain,tag])
    return p.clone().addScaledVector(side,r*u).addScaledVector(up,r*v*(1+.08*abs(v))).addScaledVector(d,shift).toArray()
   }))
  }
  section(0,.84,0);section(.018,.976,0)
  for(let j=0;j<12;j++){
    section(j+.075,1.02,0);section(j+.23,1.053,.23);section(j+.84,.995,.82);section(j+.98,.89,1)
  }
  // taper the final pair of rings to the actual tip
  sections.splice(-2);surface.splice(-20)
  section(12.12,1.06,.9);section(12.96,1,1)
  shell('Tail',sections,null,controls[0].slice(0,3),controls[13].slice(0,3))
  parts.at(-1).surface=[...surface,[0,0,0,0],[13,0,0,1]]
  break}
 case 42:{
  const rows=[[140,37,23],[130,53,34],[108,62,39],[86,56,35],[74,57,36],[47,65,41],[47,59,35],[77,43,25]]
  shell('GatheredLinen',rows.map(([y,w,d],j)=>seq(20,k=>{
    const a=tau*k/20,u=cos(a),v=sin(a)
    const fold=sin(9*a+.54)+.45*cos(5*a)
    const k1=[.05,.065,.057,.024,.044,.12,.12,.045][j]
    const mouth=j===5||j===6
    return [84+w*u*(1+fold*k1),y+(mouth?27*v+fold*6+3*sin(a*3):j===4?6*v+2*fold:fold*1.1),d*v*(1+fold*k1)]
  })),null,[84,141,0],[84,79,0])
  for(let j=0;j<2;j++)torus(83+7*j,84,0,58.5,36,3.52,'cord',16,4,j?2.3:-2.3)
  oval('Knot',91,85,40,9,10,7,6,4,'knot',.62)
  oval('BeanFill',84,63,0,51,24,32,11,4,'fill')
  for(let [j,[x,y,z]] of [[50,50,12],[65,43,9],[80,40,6],[95,39,5],[109,44,9],[120,52,10],[61,54,21],[77,50,23],[94,51,23],[110,56,21],[73,61,28],[90,60,29]].entries()){
   oval('Bean_'+(j+1),x,y,z,8.6,7.2,7.2,6,2,'bean',.74*sin(j*2.7),1)
   parts.at(-1).bean=[x,y,z,j]
  }
  break}
 case 43:{
  // Four exposed edges per strip with individual folds and nicks along the cut.
  for(let [j,[x0,y0,x1,y1,w,z,bend]] of [
   [28,138,130,54,14,-13,-5],[13,84,109,48,18,-6,3],[117,13,145,106,14,1,5],
   [100,15,133,135,13,9,4],[49,21,96,142,24,17,-4]
  ].entries()){
   const dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy),surface=[]
   const outline=[[-.84,-.81],[-.22,-1],[.72,-.96],[1,-.52],[.98,.51],[.72,1],[.14,.86],[-.76,1],[-1,.56],[-.99,-.48]]
   let sections=seq(10,h=>outline.map(([u,v],k)=>{
    let t=h/9,a=(t*4+.16*j)*Math.PI
    let ripple=sin(a*1.35+j)*2.65+2.6*sin(h*8.15+u*1.79+j)
    let off=(w*(.95+.075*cos(4*a+j)-.15*(h===0||h===9)+.06*sin(j+6*t))+ripple)*u+bend*sin(t*3.14159)
    let s=t+(h===0||h===9?(.011*sin(u*4+j)-u*.017):.01*sin(k+j))
    surface.push([t,u,v,0])
    return [x0+s*dx-off*dy/len,y0+s*dy+off*dx/len,z+v*5.45+1.3*sin(5*u+j+a*.4)+1.55*cos(2*a+u)+u*1.38]
   }))
   shell('Jerky_'+(j+1),sections)
   Object.assign(parts.at(-1),{surface:[...surface,[0,0,0,0],[1,0,0,0]],strip:j})
  }
  break}
 case 44:{
  // Skin, marbling and lean bands follow the same rippled profile on all four sides.
  const bands=[[-44,.4],[-43,.72],[-41,.86],[-37,.94],[-31,.982],[-25,1],[-21,1.002],[-19,.981],[-15,.988],[-8,.996],[-5,.988],[-3,1],[2,1.01],[9,.999],[12,.983],[15,.993],[22,.986],[25,.981],[26,.998],[33,1],[37,.99],[39,.97],[42,.938],[44,.87],[44.5,.57]]
  const surface=[]
  shell('Brisket',bands.map(([h,r],j)=>seq(20,i=>{
   const a=tau*(i+.5)/20,u=sp(cos(a),.32),v=sp(sin(a),.35)
   const wave=(2.1*cos(2*a+.021*h)+1.55*cos(3*a+.2)+.55*sin(11*a+.18*h))*r
   surface.push([h,u*r,v*r,0])
   return [84+73*u*r+.5*sin(j+a),87+h*1.14+wave,35*v*r+.78*sin(u*15+j*.3)]
  })))
  parts.at(-1).surface=[...surface,[-44,0,0,0],[44.5,0,0,0]]
  break}
 case 45:{
  // Marbled meat and the flared rim of the recessed marrow core.
  const rings=[[53,.36],[53,.65],[54,.86],[57,.955],[61,.993],[70,1],[89,1.016],[103,1.005],[114,.99],[118,.963],[120,.87],[120,.57]]
  shell('MarbledCut',rings.map(([y,r],j)=>seq(25,k=>{
    const a=tau*(k+.28)/25,f=r*(1+.029*cos(7*a+j*.08)+.02*sin(11*a-j*.13))
    let u=sp(cos(a),.38)*f,d=sp(sin(a),.42)*f
    return [84+54*u+24*d,y+r*(1.55*sin(6*a)+.9*cos(9*a))*(j>8?.25:1),-33*u+42*d]
  })))
  const surface=[]
  const bone=[[49.6,11],[49,20],[47,22],[44,23],[43,24.5],[43,30],[44,31.5],[49,32],[66,29],[92,25]]
  shell('MarrowRing',bone.map(([y,r],j)=>seq(20,k=>{
    const a=k*tau/20,u=cos(a),v=sin(a),f=r*(1+.019*cos(5*a))
    surface.push([j,u*r,v*r,0])
    return [87+f*u+Math.max(0,y-52)*.11,y+.08*f*u+.015*f*v,7+f*v+Math.max(0,y-52)*.28]
  })))
  parts.at(-1).surface=[...surface,[0,0,0,0],[9,0,0,0]]
  break}
 case 46:{
  const sections=[[29,13,12,1],[33,27,19,0],[39,37,24,1],[50,43,29,1],[63,46,30,1],[76,45,29,0],[90,42,27,-1],[114,29,18,-2],[132,18,13,-4],[142,10,8,-4],[148,4,4,-3]]
  lathe('Ventricles',84,0,sections,18,null,1,([x,y,z],j,u,v,a)=>{
   const q=a*6-y*.042
   return [x+Math.min(1.25,(148-y)*.06)*cos(q),y+sin(3*a)*Math.min(1.3,(150-y)*.09),z*(1+.052*sin(q))-.03*(y-75)]
  })
  // Each vessel turns inwards at the lip, preserving a dark lumen from above.
  function vessel(j,base,bend,end,r){
   const b=new V(...base),m=new V(...bend),e=new V(...end),t=e.clone().sub(m).normalize()
   const u=t.clone().cross(new V(0,0,1)).normalize(),v=u.clone().cross(t)
   const profile=[[b,1.39],[m,1.06],[e.clone().addScaledVector(t,-r*.55),1],[e.clone().addScaledVector(t,-r*.13),1.08],[e,.96],[e.clone().addScaledVector(t,.035*r),.69],[e.clone().addScaledVector(t,-r*.78),.61]]
   const surface=[]
   const sides=j===0?8:7
   shell('Vessel_'+(j+1),profile.map(([center,width],i)=>seq(sides,k=>{
    const a=tau*k/sides
    surface.push([i,cos(a),sin(a),0])
    return center.clone().addScaledVector(u,r*width*cos(a)).addScaledVector(v,r*width*sin(a)).toArray()
   })))
   parts.at(-1).surface=[...surface,[0,0,0,0],[7,0,0,0]]
  }
  vessel(0,[84,42,-5],[83,22,-6],[84,9,0],10)
  vessel(1,[74,46,-7],[69,31,-7],[63,20,-1],7)
  vessel(2,[96,45,-8],[102,31,-8],[108,19,-4],6.5)
  vessel(3,[101,46,5],[112,34,6],[126,30,11],8)
  vessel(4,[112,55,-4],[128,51,0],[134,60,8],7)
  tube('CoronaryArch',[[44,62,6,5],[58,49,17,6.6],[79,45,22,6.8],[103,49,21,6.1],[124,66,8,4.6]],5,'artery')
  tube('DescendingBranch',[[83,47,23,4.6],[81,67,28.5,3.6],[73,91,25,3.5],[66,110,16,2.7],[73,130,6,1.15]],5,'artery')
  break}
 case 47:{
  // Each lobe has independent sections through its dorsal and ventral surfaces.
  function lobe(name,z,n,rows){
   const surface=[]
   shell(name,rows.map(([x,top,bottom,depth,shift=0],j)=>seq(n,k=>{
    const a=tau*k/n,v=cos(a),d=sin(a)
    surface.push([j/9,v,d,0])
    return [x,(top+bottom)/2+v*(bottom-top)*.5,z+shift+depth*d]
   })))
   parts.at(-1).surface=[...surface,[0,0,0,0],[1,0,0,0]]
  }
  lobe('RightLobe',-7,13,[[43,65,84,7],[50,47,91,13],[71,35,88,21],[88,26,84,25],[105,25,79,27],[124,30,78,25],[139,40,82,20],[151,54,81,14],[159,62,78,9],[161,67,74,4]])
  lobe('LeftLobe',-4,12,[[9,94,105,4],[12,81,109,9],[24,67,109,15],[36,53,102,19],[49,45,93,22],[64,42,85,19],[77,48,80,16],[86,53,78,12],[92,59,73,8],[95,63,70,4]])
  lobe('Caudate',-7,12,[[36,96,105,4],[46,84,114,10],[61,77,121,15],[72,75,124,21],[85,77,125,24],[100,80,122,23],[116,82,115,19],[129,80,109,14],[138,84,99,9],[143,87,94,4]])
  lobe('VentralLobe',16,13,[[30,105,113,5,-2],[39,81,121,12],[52,60,118,18],[68,42,99,22],[81,40,90,24],[94,43,90,24],[111,46,102,23],[126,51,114,19],[141,77,114,14],[146,94,107,6]])
  break}
 case 48:{
  // The curved back rolls over the rounded base of the tongue.
  const rows=[[128,66,-28,6,5],[128,59,-29,15,8],[126,46,-29,22,10],[123,35,-26,26,11],[120,26,-20,28,11],[116,20,-11,29,11],[112,19,0,30,11],[108,23,10,30,12],[104,32,17,30,14],[100,43,22,31,16],[95,56,25,32,17],[91,69,26,33,18],[85,82,25,36,19],[79,94,21,39,19],[71,108,14,39,18],[63,120,7,35,16],[54,132,1,30,14],[44,142,-3,23,11],[35,149,-5,15,8],[29,154,-6,7,5]]
  const surface=[]
  shell('Tongue',rows.map(([x,y,z,w,h],j)=>{
   const a=rows[Math.max(j-1,0)],b=rows[Math.min(j+1,19)]
   const dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dy,dz)
   return seq(25,k=>{
    const ang=tau*k/25,u=cos(ang),v=sin(ang)
    const r=h*v*(1-.12*Math.exp(-32*u*u))
    surface.push([j,u,v,0])
    return [x+w*u,y-r*dz/len,z+r*dy/len]
   })
  }))
  parts.at(-1).surface=[...surface,[0,0,0,0],[19,0,0,0]]
  break}
 case 66:{
  // A scalloped pool flows into the dome. The asymmetric lip forms a hanging drop.
  const rows=[[15,9,8],[21,26,20],[31,38,27],[45,44,31],[56,44,32],[65,40,30],[74,36,28],[85,34,27],[96,35,27],[105,38,29],[112,44,34],[117,53,39],[121,57,38],[126,56,36],[128,46,26]]
  lathe('Gel',82,0,rows,18,null,1,([x,y,z],j,u,v,a)=>{
   const f=Math.max(0,(j-7)/9),wave=.15*cos(5*a+.2)+.07*sin(3*a)
   const swell=1+wave*f+.03*cos(7*a+y*.031)
   return [82+(x-82)*swell-2*sin(y*.075),y+.9*sin(4*a)*(j>14?.1:1),z*swell]
  })
  tube('Drip',[[107,44,3,14],[115,48,5,12],[123,55,7,9],[128,63,8,7],[131,70,9,5.5],[132,76,10,4.6],[132,81,11,5.8],[132,85,11,5.9],[132,88,11,4.2],[132,89,11,2]],7)
  for(let [j,[x,y,z,w,h]] of [[85,48,30,6.6,6.6],[65,56,28,4.4,4.4],[141,105,9,7.3,7.3],[25,112,-6,12,6]].entries()){
   oval('Bubble_'+(j+1),x,y,z,w,h,h,j<2?5:7,j<2?4:3,'bubble',j===3?-.24:0)
   parts.at(-1).bubble=[x,y,z,w,h,j]
  }
  for(const [j,[x,z,w,d]] of [[32,4,22,20],[65,35,30,22],[131,14,25,21]].entries()){
   oval('Pool_'+j,x,123,z,w,5.6,d,8,3,'pool')
   parts.at(-1).pool=[x,z,w,d]
  }
  break}
 case 69:{
  // Radial mantle, recurved barbs and three separate corneas with raised rims.
  shell('Mantle',[[.48,-21],[.84,-15],[1,-5],[1,5],[.86,14],[.46,18]].map(([r,z])=>seq(16,i=>{
   const a=tau*i/16
   return [84+55*r*cos(a)*(1+.09*sin(a)),81+46*r*sin(a)-6*cos(4*a)*r,z+1.6*sin(a*5)]
  })),null,[84,81,-24],[84,81,20])
  const hooks=[[82,18,93,4],[119,31,130,20],[136,56,149,67],[143,94,152,104],[138,123,136,138],[104,132,96,148],[62,131,66,147],[32,122,27,138],[20,94,15,104],[30,55,18,67],[49,31,37,20]]
  for(let [j,[x,y,u,v]] of hooks.entries()){
   const X=84+.56*(x-84),Y=81+.56*(y-81)
   tube('Barb_'+j,[[X,Y,0,14],[x*.75+X*.25,y*.75+Y*.25,1,10],[x,y,3,6],[u,v,6,.7]],5,'barb')
  }
  for(const [j,[x,y,w,h,z]] of [[85,69,28,29,18],[49,100,20,20,14],[121,97,19,21,14]].entries()){
   shell('Eye_'+j,[[.8,-13],[1,1],[.96,7],[.81,6],[.51,13]].map(([r,d])=>seq(12,i=>[x+w*r*cos(tau*i/12),y+h*r*sin(tau*i/12),z+d])), 'eye',[x,y,0],[x,y,z+16])
   parts.at(-1).eye=[x,y,w,h,z]
  }
  break}
 case 71:{
  let lobes=[[16,95,13,7],[19,95,27,13],[25,96,42,18],[31,93,48,21],[38,86,46,24],[46,79,44,26],[56,73,45,27],[65,70,46,28],[75,66,45,28],[85,65,45,27],[96,62,42,25],[105,60,37,23],[115,57,34,22],[126,52,29,21],[136,45,21,18],[145,40,17,14],[152,39,12,10],[155,38,5,5]]
  shell('Liver',lobes.map(([x,y,h,d])=>seq(17,i=>{
   let a=tau*i/17
   return [x,y+h*sp(cos(a),.88)+1.2*sin(3*a),d*sin(a)*(1+.08*cos(a*3))]
  })))
  oval('Left_lobe',51,84,12,31,39,20,12,7,'lobe',.56,-3)
  for(const [j,[x,y,b,w]] of [[56,110,129,4],[99,92,126,6.6],[134,54,98,5.2]].entries()){
   lathe('Ember_'+j,x,0,[[y,1.35*w],[b-16,1.18*w],[b-10,.88*w],[b-6,w],[b-2,.78*w],[b,.34*w]],6,'ember')
  }
  break}
 case 72:{
  lathe('Muscle',83,0,[[39,15,14,-4],[47,32,26,-7],[58,42,33,-8],[74,48,39,-6],[90,47,40,-2],[107,45,37,0],[122,38,33,1],[135,30,27,2],[145,21,19,4],[154,11,11,8],[159,5,6,10]],14,null,1,([x,y,z],j,u,v,a)=>[x,y+3*sin(a*2),z+2*sin(3*a)])
  // Vessel tips turn inwards into recessed, dark lumina.
  const paths=[
   [[67,67,13,12],[72,46,15,11],[95,25,11,8],[115,10,18,7]],
   [[87,55,1,12],[84,38,0,9],[84,23,0,6],[84,8,6,7]],
   [[58,60,-4,11],[60,43,-9,10],[54,31,-12,7],[45,23,-7,6]],
   [[75,55,-11,11],[71,35,-18,8],[65,22,-20,6],[57,12,-13,6]],
   [[78,79,21,8],[93,56,29,9],[112,49,26,6],[130,44,34,6]],
   [[87,72,5,12],[103,59,12,9],[120,59,10,6],[140,62,18,7]]
  ]
  for(const [j,path] of paths.entries()){
   const [x,y,z,w]=path[3],dir=new V(x,y,z).sub(new V(...path[2])).normalize()
   let prev=new V(0,0,1)
   const rings=[...path.slice(0,3),[-3,w*.88],[0,w],[.2,w*.68],[-6,w*.55]].map((row,k)=>{
    let t=k<3?new V(...path[k+1]).sub(new V(...path[Math.max(0,k-1)])).normalize():dir
    let u=t.clone().cross(prev).normalize(),v=u.clone().cross(t).normalize();prev=v
    let mid=k<3?new V(...row):new V(x,y,z).addScaledVector(dir,row[0]),r=k<3?row[3]:row[1]
    return seq(7,l=>mid.clone().addScaledVector(u,r*cos(l*tau/7)).addScaledVector(v,r*sin(l*tau/7)).toArray())
   })
   shell('Vessel_'+j,rings,j<4?'artery':'vein')
   parts.at(-1).bore=[x,y,z,w,...dir.toArray()]
  }
  tube('Branch_L',[[78,65,27,5],[56,71,32,4],[50,89,31,3],[57,112,29,2.4],[68,129,20,1]],5,'vein')
  tube('Branch_R',[[93,56,28,5],[99,79,38,4],[94,97,39,3],[83,115,35,2.5],[78,133,22,1]],5,'vein')
  break}
 case 75:{
  lathe('Egg',83,0,[[9,7],[12,15],[18,23],[28,32],[41,40],[56,46],[70,49],[84,50],[97,48],[109,44],[121,36],[129,24],[133,12]],20,'egg')
  // Swept leaves, each with a separate midrib and UV coordinates following the bend.
  for(let i=0;i<16;i++){
   let lower=i>=9,a=tau*(lower?(i-9)/7+.04:i/9)
   const high=82+13*Math.abs(sin(a+1.24))+6*cos(2*a)
   const coords=lower?[[9,132,0],[22,140,.34],[39,143,.72],[52,138,1.05],[64,129,1.31]]:
    [[16,128,0],[34,132,.34],[48,124,.72],[57,109,1.05],[62,high-1,1.18]]
   const points=coords.map(([r,y,b])=>new V(83+r*cos(a+b),y,r*sin(a+b)))
   let surface=[]
   const rings=[1,2,3].map(j=>{
    let dir=points[j+1].clone().sub(points[j-1]).normalize()
    let angle=a+coords[j][2],face=new V(cos(angle),lower?.87:.42,sin(angle))
    let u=dir.clone().cross(face).normalize(),v=u.clone().cross(dir)
    let w=[0,9,lower?11:13,7.5][j]
    return [[1,0],[0,.66],[-1,0],[-.65,-.49],[.65,-.49]].map(([l,h])=>{
     surface.push([j*.25,l,h])
     return points[j].clone().addScaledVector(u,w*l).addScaledVector(v,w*h).toArray()
    })
   })
   shell('Leaf_'+i,rings,'leaf',points[0].toArray(),points[4].toArray())
   parts.at(-1).surface=[...surface,[0,0,0],[1,0,0]]
  }
  break}
 case 76:{
  // Longitudinal split exposes the marrow on one face only. Inner return under the foot.
  const profile=[[6,15,12],[12,26,17],[24,31,20],[36,28,18],[44,34,19],[58,35,20],[71,30,18],[81,26,17],[94,25,16],[104,30,18],[117,27,17],[127,32,20],[135,34,22],[143,30,20],[146,27,19],[146,23,15],[143,21,14],[137,20,13],[131,16,10],[126,11,7],[124,5,3]]
  lathe('Split_bone',83,0,profile,21,'bone',1,([x,y,z],j,u,v,a)=>{
   const width=Math.min(1,Math.max(0,(j-1)/2),Math.max(0,(12-j)/2))
   let groove=width*Math.max(0,1-Math.pow(Math.abs(u-.04*sin(y*.07))/.64,4))
   let w=1+.09*sin(7*a+j*.25)+.06*cos(4*a)
   return [83+(x-83)*w-3*cos(y*.026),y+1.6*cos(a*5)-Math.max(0,1-Math.abs(j-14)/4)*v*6,z*w-(v>0?groove*16:0)]
  })
  for(let [j,path] of [
   [[84,83,1,6],[91,73,9,10],[101,60,15,11],[111,49,21,9],[118,40,26,.7]],
   [[88,100,2,6],[94,96,11,11],[99,90,18,12],[105,85,24,8],[111,78,29,.7]]
  ].entries())tube('Ruby_'+j,path,j?5:6,'gem')
  break}
 case 77:{
  lathe('Bottle',82,0,[[20,21],[21,26],[28,26],[30,21],[50,21],[57,24],[63,29],[68,31],[144,31],[151,30],[154,26],[155,21]],16,'glass')
  lathe('Cork',82,0,[[5,15],[6,18],[8,18],[23,14],[25,13]],12,'cork')
  for(let j=0;j<2;j++)torus(39+8*j,82,0,22,22,4.4,'cord',14,4,j?-.7:.9)
  tube('Knot',[[101,38,10,5],[108,43,16,6],[106,53,22,4],[110,62,26,4.5],[112,72,26,5]],6,'knot')
  tube('Fang',[[111,70,26,6],[113,77,26,10],[118,88,26,10],[124,100,25,8],[127,111,24,6],[128,124,23,3.8],[126,137,22,.55]],8,'fang')
  for(let j=0;j<2;j++)tube('Tassel_'+j,[[105,47,10,4],[117,57,9-j*8,6],[125+j*6,67,8-j*9,6],[128+j*8,78,7-j*10,4],[127+j*10,94-j*3,6-j*11,.5]],5,'strand')
  break}
 case 80:{
  const rows=[[30,36],[31,43],[33,47],[37,50],[42,51],[51,51],[70,50],[92,50],[111,49],[120,49],[126,50],[131,52],[136,52],[139,50],[141,46],[142,40]]
  // Concentrate samples on the bevel and keep the meat faces nearly planar.
  shell('Searing_cut',rows.map(([y,w],j)=>seq(28,i=>{
   let a=tau*(i+.48)/28,u=sp(cos(a),.34),v=sp(sin(a),.34)
   let hot=Math.max(0,(j-8)/7),s=1+.013*cos(a*7+j*.52)+hot*.044*sin(6*a)
   return [82+w*u*s,y+1.3*sin(5*a)+.9*cos(9*a)+hot*3*cos(4*a),w*v*s]
  })))
  lathe('Spark',28,32,[[102,1.3],[106,3.8],[111,5],[115,4.1],[117,1.8]],6,'fire')
  oval('Melt',35,136,46,9,9,10,7,3,'melt')
  break}
 case 83:{
  // Three flutes travel around the bent stem. Local ring index drives the braid texture.
  let stem=[[63,52,1,25],[67,42,0,28],[78,36,0,27],[91,35,0,26],[105,39,0,24],[117,47,0,21],[126,57,0,18],[132,69,0,16],[134,81,0,15],[132,94,0,13],[128,105,0,11],[123,115,0,9],[117,124,0,7],[111,132,0,5],[105,140,0,3.5],[99,146,0,.65]]
  let rings=stem.map(([x,y,z,w],j)=>{
   let prev=stem[Math.max(0,j-1)],next=stem[Math.min(j+1,stem.length-1)]
   let a=Math.atan2(next[1]-prev[1],next[0]-prev[0])+PI/2
   return seq(12,i=>{
    let b=i*tau/12,r=w*(1+.11*cos(3*b-j*1.35))
    return [x+r*cos(a)*cos(b),y+r*sin(a)*cos(b),z+r*sin(b)]
   })
  })
  shell('Twist',rings,'twist')
  parts.at(-1).stem=stem
  tube('Collar',[[38,55,5,7],[43,42,13,9],[55,36,19,9],[68,38,24,8],[81,45,20,8],[89,57,12,7],[90,69,5,4]],7,'collar')
  for(let [j,[x,y,u,v]] of [[67,29,44,9],[89,24,71,-4],[109,32,101,-3],[124,48,126,9],[134,63,141,25]].entries())spike([x,y,1],[u,v,1],11,'thorn',5,4)
  lathe('Gold',45,6,[[39,11,10,15],[47,18,14,13],[60,22,20,9],[77,25,23,3],[92,24,24,-2],[104,19,20,-3],[111,12,12,-5],[115,5,5,-7],[122,4,4,-7],[127,5,5,-7],[130,2,2,-7]],8,'fat')
  lathe('Gold_small',76,12,[[49,8],[57,11],[75,10],[91,14],[101,10],[108,4],[123,3],[134,5],[141,2]],6,'fat')
  lathe('Gold_back',63,-5,[[55,9],[77,12],[104,8],[112,4],[119,5],[123,2]],6,'fat')
  break}
 default:throw Error('Missing profile '+i)
 }
}
// Split pairs of faces together so there are no hanging vertices at the chart boundaries.
function refine(target){
 if(F.length>1000)throw Error('budget '+F.length)
 let split=0
 while(F.length<target){
 let best=-1,E
 for(let f of F)for(let k=0;k<3;k++){
 const a=f[k],b=f[(k+1)%3],score=P[a].distanceToSquared(P[b])
 if(score>best){best=score;E=[a,b]}
 }
 let [a,b]=E,extra=[],p=P[a].clone().lerp(P[b],.5),mid=P.length
 for(let j=0;j<F.length;j++){
 let f=F[j];if(!f.includes(a)||!f.includes(b))continue
 let k=f.findIndex(x=>x!==a&&x!==b),u=f[(k+1)%3],v=f[(k+2)%3]
 F[j]=[u,mid,f[k]];extra.push([mid,v,f[k]])
 }
 if(extra.length!==2)throw Error('boundary')
 
 P.push(p);F.push(...extra);split++
 }
 return split
}
for(let id of process.argv.slice(2).map(Number)){
 ID=id;P=[];F=[];parts=[];sculpt(id)
 console.log(id,F.length)
 // Refine each solid separately to retain the group indices.
 if(F.length<1000){
 let old=parts,points=P,faces=F,budget=(1000-F.length)/2
 let scores=old.map(o=>faces.slice(o.begin,o.begin+o.count).reduce((s,[a,b,c])=>s+new T.Triangle(points[a],points[b],points[c]).getArea(),0))
 let all=[],indices=[],result=[],sum=scores.reduce((a,b)=>a+b)
 for(let [j,m] of old.entries()){
 let add=j===old.length-1?budget:Math.round(budget*scores[j]/sum);budget-=add;sum-=scores[j]
 P=points.slice(m.start,m.end);F=faces.slice(m.begin,m.begin+m.count).map(f=>f.map(k=>k-m.start))
 refine(F.length+add*2)
 result.push({...m,start:all.length,end:all.length+P.length,begin:indices.length,count:F.length})
 indices.push(...F.map(f=>f.map(k=>k+all.length)));all.push(...P)
 }
 P=all;F=indices;parts=result
 }
 if(F.length!==1000)throw Error('budget')
 const g=new T.BufferGeometry().setFromPoints(P);g.setIndex(F.flat());g.computeVertexNormals()
 fs.writeFileSync(work+id+'.json',JSON.stringify({name:names[id],p:P.map(v=>v.toArray()),f:F,parts,n:Array.from(g.attributes.normal.array)}))
}
