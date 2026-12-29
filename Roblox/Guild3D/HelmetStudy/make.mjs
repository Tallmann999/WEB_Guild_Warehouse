import * as T from '../vendor/three.module.min.js'
import {createRequire} from 'node:module'
import {readFileSync as file,writeFileSync as save} from 'node:fs'
import {pack} from './pack.mjs'
const {PNG}=createRequire(import.meta.url)('pngjs'),src=PNG.sync.read(file('Helmet-spherical.png'))
const {sin,cos,abs,min,max,PI,sqrt,atan2,hypot}=Math,W=1536,tex=new PNG({width:W,height:W})
const clamp=(x,a=0,b=1)=>max(a,min(x,b)),mix=(a,b,t)=>a+(b-a)*t
const read=(x,y)=>{
 let i=4*(Math.floor(x)+src.width*Math.floor(y)),u=x%1,v=y%1
 return [0,1,2].map(c=>{let k=i+c,j=k+4*src.width,d=src.data;return mix(mix(d[k],d[k+4],u),mix(d[j],d[j+4],u),v)})
}
const blend=(a,b,k)=>a.map((v,i)=>mix(v,b[i],clamp(k)))
const steel=(x,y)=>read(844+abs(x%177),324+abs(y%135))
const dark=(x,y,k)=>steel(x,y).map((v,i)=>v*k+[7,9,10][i])
// Atlas in pixels. Polar caps, two cut mantles and continuous edge strips.
const R=336,ix=966,iy=924,ir=227,U=235
function dome(x,y){
 let r=min(1,hypot(x,y)/R),a=abs(atan2(x,y)),s=sin(r*PI/2),h=cos(r*PI/2)
 let f=a<PI/2, ang=f?a:PI-a,sign=x<0?-1:1
 let dx=177*s*sin(ang),dy=224-175*h
 let p=read((f?314:940)+sign*dx,dy+5*cos(ang)*s)
 let q=read((sign>0?310:944)-sign*181*s*cos(a),dy+624)
 let col=blend(p,q,(ang-.65)/.30)
 return col
}
const rimY=[0,10,75,85,148,259,346,372]
function mantle(a,t){
 let b=abs(a),sn=sin(b),c=cos(b),sg=a<0?-1:1
 let side=sg>0?310:944
 if(t<=85){
  let k=clamp((t-8)/68),dx=b<PI/2?314:940
  let front=read(dx+sg*sn*190,217+18*abs(c)+k*(54+6*abs(c)))
  let profile=read(side-sg*198*c,847+10*sn+k*51)
  return blend(front,profile,(min(b,PI-b)-.62)/.30).map(v=>v*(t<9?1.09:t>76?.68:1))
 }
 let x=sg*sn,front=b<PI/2
 if(b<=.11001){
  let u=(t-85)/261
  return read(315+sg*b/.11*18.6,299+u*205)
 }
 let f=clamp((t-148)/198),e=clamp((t-85)/63)
 // Match the narrow rolled edge of the cheek at both the eye and the hem.
 let X=42+(sn-sin(.21))*(166+f*26)
 let y0=341-11*clamp((b-.50)/.44)
 let y1=570-129*(X/223)**2.1
 let y=mix(y0,y1,f)
 if(t<148)y=mix(292-9*sn,y0,e)
 if(t>346)y+=6*(t-346)/26
 let p=read(314+sg*X,y)
 if(t<148&&b>=.94)p=read(314+sg*max(162,X),y)
 if(t>=148&&hypot((X-136)/17,(y-405)/20)<1.12)p=read(314+sg*(X+23),y+9)
 if(t>=148){let d=hypot((b-.675)*191,(t-216)*.78);if(d<20)p=blend(p,read(450+d,405),(20-d)/4)}
 let z=side-sg*(c*(159+17*f)-47*sn**4)
 let sy=mix(958+8*c,1068+133*max(0,(310-(sg>0?z:1254-z))/182)**1.5,f)
 if(t<148)sy=mix(921,958+8*c,e)
 if(t>346)sy+=7*(t-346)/26
 let q=read(z,sy)
 if(hypot(z-(sg>0?267:987),sy-1032)<24)q=read(z+sg*38,sy-27)
 if(t>338)q=read(314+sg*(71+75*abs(c)),570-129*((71+75*abs(c))/223)**2.1-9+(t-338)*.47)
 if(b<.94)return p
 if(front)return blend(p,q,(b-.94)/.135)
 let back=read(940+sg*sn*(182+42*f),mix(300-10*sn,557-120*(1+c),clamp((t-85)/261))+min(9,max(0,t-346)*.35))
 return blend(q,back,(b-1.93)/.45)
}
const pts=[],faces=[],V=T.Vector3
let rings=[0,.11,.21,.53,.78,.94,1.17,1.46,1.79,2.21,2.68,PI]
let angles=rings.slice(1).reverse().map(v=>-v).concat(rings)
const N=angles.length-1
let edges=new Map()
function vert(p,uv,g){return {p,uv,g,key:p.map(t=>t.toFixed(5)).join(':').replaceAll('-0.00000','0.00000')}}
function tri(a,b,c,flip=false){
 if(flip)[a,b]=[b,a]
 faces.push([a,b,c])
 for(let [s,t] of [[a,b],[b,c],[c,a]]){
 let k=s.key+'|'+t.key,j=t.key+'|'+s.key
 if(edges.has(k))throw Error('duplicate directed edge '+k)
 if(edges.has(j))edges.delete(j);else edges.set(k,[s,t])
 }
}
function quad(a,b,c,d,flip){tri(a,d,b,flip);tri(b,d,c,flip)}
const place=(a,r,y)=>[sin(a)*r,310-y,cos(a)*r*1.04]
const pairs=new Map()
for(const inside of [false,true]){
 let layers=inside?3:5,r=inside?170:183,origin=inside?[ix,iy]:[360,832],size=inside?ir:R
 function cap(i,j){
 let a=angles[i],k=j/layers,l=k*PI/2
 return vert(place(a,r*sin(l),220-r*cos(l)),[origin[0]+size*k*sin(a),origin[1]+size*k*cos(a)],inside?'lining':'dome')
 }
 for(let i=0;i<N;i++)for(let j=0;j<layers;j++){
 if(j===0)tri(cap(i,j),cap(i,1),cap(i+1,1),inside)
 else quad(cap(i,j),cap(i+1,j),cap(i+1,j+1),cap(i,j+1),inside)
 }
 function wall(i,j,g){
 let a=angles[i],b=abs(a),nose=b<=.11,s=sin(b),c=cos(b)
 let bottom=nose?507:454+116*max(0,c)**2.5+100*max(0,-c)**3
 let Y=[220,226,279,285,337-9*clamp((b-.53)/.41),0,bottom-13,bottom]
 Y[5]=mix(Y[4],Y[6],111/198)
 let rr=[183,194,194,184,185,nose?191:198,nose?195:219,nose?195:226][j]
 if(inside)rr-=13
 let u=768+U*a,t=rimY[j]
 return vert(place(a,rr,Y[j]),inside?[24+(u-24)*.73,1230+t*.73]:[u,24+t],g+(inside?'I':'O'))
 }
 for(let i=0;i<N;i++){
 let b=abs((angles[i]+angles[i+1])/2)
 for(let j=0;j<7;j++){
 if(inside&&j<2)continue
 if(j>=3&&b>.11&&(b<.21||j===3&&b<.94))continue
 if(b<.11&&j===6)continue
 let g=j<3?'band':b<.11?'nose':'skirt'
 let p=[wall(i,inside&&j===2?0:j,g),wall(i+1,inside&&j===2?0:j,g),wall(i+1,j+1,g),wall(i,j+1,g)]
 if(j===4&&b>.53&&b<.78){
 let loop=[],mid=angles[i]<0?-.675:.675
 for(let k=0;k<8;k++){
 let t=PI*(k/4-3/4),a=mid+.072*cos(t),f=.61+.15*sin(t)
 let y=mix(332,mix(332,441+116*cos(a)**2.5,111/198),f)
 let u=768+U*a,h=148+111*f
 loop.push(vert(place(a,185+13*f-(inside?13:0),y),inside?[24+(u-24)*.73,1230+h*.73]:[u,24+h],g+(inside?'I':'O')))
 }
 for(let k=0;k<4;k++){
 let q=p[k],l=loop[2*k],m=loop[2*k+1],n=loop[(2*k+2)%8],next=p[(k+1)%4]
 tri(q,l,m,inside);tri(q,m,next,inside);tri(next,m,n,inside)
 }
 }else quad(...p,inside)
 if(!inside)for(let k=0;k<4;k++){let j0=j+ +(k>=2)
 if(j0<3)continue
 let a=angles[i+ +(k===1||k===2)],v=p[k].p
 pairs.set(p[k].key,place(a,hypot(v[0],v[2]/1.04)-13,310-v[1]))
 }
 }
 }
}
const left=[...edges.values()].filter(([a])=>a.g.endsWith('O'))
// Match inner and outer boundaries in order, holes included.
let insideEdges=[...edges.values()].filter(([a])=>a.g.endsWith('I'))
let count=0
while(left.length){
 let segments=[left.pop()]
 while(segments.at(-1)[1].key!==segments[0][0].key){
 let k=left.findIndex(([a])=>a.key===segments.at(-1)[1].key)
 if(k<0)throw Error('edge chain')
 segments.push(left.splice(k,1)[0])
 }
 let len=([a,b])=>new V(...a.p).distanceTo(new V(...b.p)),total=segments.reduce((k,s)=>k+len(s),0),u=0
 for(let [a,b] of segments){
 let x=insideEdges.find(([s,t])=>[a,b].every((v,k)=>new V(...v.p).distanceTo(new V(...[t,s][k].p))<14))
 if(!x)throw Error(a.key)
 let [d,c]=x,z=u+len([a,b]),g='rim'+count
 let uv=(v,j,o)=>vert(v.p,[count?1150+j/total*330:30+j/total*1450,count?1260+count*74+o*27:435+o*20],g)
 quad(uv(a,u,0),uv(b,z,0),uv(d,z,1),uv(c,u,1),false)
 u=z
 }
 count++
}
if(edges.size)throw Error('open edges '+edges.size)
console.log(faces.length,count)


const pos=[],uvs=[],idx=[],lookup=new Map(),normal=new Map(),keys=[]
let volume=0,area=0
for(const face of faces){
 const [a,b,c]=face.map(v=>new V(...v.p))
 let n=b.clone().sub(a).cross(c.clone().sub(a))
 volume+=n.dot(a)/6;area+=n.length()/2
 if(n.length()<1e-5)throw Error('degenerate')
 for(const v of face){
 let k=v.key+'|'+v.g,id=k+'|'+v.uv
 if(!lookup.has(id)){lookup.set(id,pos.length/3);pos.push(...v.p.map(x=>x/272));uvs.push(...v.uv.map(x=>x/W));keys.push(k)}
 idx.push(lookup.get(id))
 if(!normal.has(k))normal.set(k,new V())
 normal.get(k).add(n.clone().normalize())
 if(v.g==='dome')normal.set(k,new V(v.p[0],v.p[1]-90,v.p[2]/1.0816))
 }
}
if(volume<=0||faces.length>1000)throw Error('budget')
const mesh=new T.BufferGeometry()
for(let [n,v,s] of [['position',pos,3],['uv',uvs,2],['normal',keys.flatMap(k=>normal.get(k).normalize().toArray()),3]])mesh.setAttribute(n,new T.Float32BufferAttribute(v,s))
mesh.setIndex(idx);mesh.computeBoundingBox()
const mask=new Uint8Array(W*W)
let overlap=0
for(const face of faces){
 let [a,b,c]=face.map(v=>new T.Vector2(...v.uv)),ab=b.clone().sub(a),ac=c.clone().sub(a),det=ab.cross(ac)
 if(abs(det)<.001)throw Error('uv area')
 for(let y=Math.floor(min(a.y,b.y,c.y));y<=max(a.y,b.y,c.y);y++)for(let x=Math.floor(min(a.x,b.x,c.x));x<=max(a.x,b.x,c.x);x++){
 let dx=x+.5-a.x,dy=y+.5-a.y,l=(dx*ac.y-dy*ac.x)/det,h=(ab.x*dy-ab.y*dx)/det
 if(min(l,h,1-l-h)<-1e-7)continue
 let i=y*W+x
 if(mask[i]&&min(l,h,1-l-h)>1e-6)overlap++
 mask[i]=1
 let g=face[0].g,color
 if(g==='dome')color=dome(x-360,y-832)
 else if(g==='lining')color=dark(x,y,.14+.11*hypot(x-ix,y-iy)/ir)
 else if(g.endsWith('I'))color=dark(x,y,.135+.12*(y-1230)/272)
 else if(g.startsWith('rim'))color=dark(x,y,.63+.23*cos((y-435)*.22))
 else color=mantle((x-768)/U,y-24)
 for(let j=0;j<3;j++)tex.data[i*4+j]=clamp(color[j],0,255)
 tex.data[i*4+3]=255
 }
}
for(let n=1;n<=10;n++)for(let i=W+1;i<mask.length-W-1;i++){
 if(mask[i])continue
 for(let d of [1,-1,W,-W])if(mask[i+d]&&mask[i+d]<=n){
 mask[i]=n+1;tex.data.copy(tex.data,i*4,(i+d)*4,(i+d)*4+4);break
 }
}
for(let i=0;i<mask.length;i++)if(!mask[i])tex.data.set([66,54,46,255],i*4)
let png=PNG.sync.write(tex,{colorType:2})
save('Helmet-BaseColor.png',png)
let report={triangles:faces.length,drawVertices:keys.length,closedComponents:1,openEdges:edges.size,overlapPixels:overlap,three:T.REVISION}
console.log(report)
save('quality.json',JSON.stringify(report,null,2))
pack(mesh,png,report)
