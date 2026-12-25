import * as T from '../vendor/three.module.min.js'
import {hide,mid,tiles} from './traces.mjs'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {readFileSync as file,writeFileSync as save} from 'node:fs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const {PNG}=createRequire(import.meta.url)('pngjs')
const ref=PNG.sync.read(file('../proof/Lizard-Scales-4-Views.png')), W=1536
if(ref.width!==1218||ref.height!==1292)throw Error('wrong source sheet')
const V=T.Vector3,D=T.Vector2
const det=([a,b],[x,y],[u,v])=>(x-a)*(v-b)-(y-b)*(u-a)
const bounds=p=>new T.Box2().setFromPoints(p.map(v=>new D(...v)))
const avg=p=>p.reduce((r,v)=>r.add(new D(...v)),new D()).divideScalar(p.length).toArray()
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function support(){
 const p=hide.slice()
 let faces=T.ShapeUtils.triangulateShape(p.map(v=>new D(...v)),[])
 function cc(a,b,c){return det(p[a],p[b],p[c])>0?[a,b,c]:[a,c,b]}
 for(const m of mid){
  let j=faces.findIndex(f=>f.every((a,k)=>det(p[a],p[f[(k+1)%3]],m)>=0))
  if(j<0)throw Error('missed '+m)
  const [a,b,c]=faces.splice(j,1)[0], i=p.push(m)-1
  faces.push(cc(a,b,i),cc(b,c,i),cc(c,a,i))
 }
 // Improve minimum angles while keeping every original border segment.
 for(let it=0;it<300;it++){
  let change=false,edges={}
  outer: for(const [j,f] of faces.entries())for(let i=0;i<3;i++){
   let a=f[i],b=f[(i+1)%3],c=f[(i+2)%3],match=edges[[b,a]]
   edges[[a,b]]=[j,c]
   if(!match)continue
   let [k,d]=match
   if(det(p[c],p[d],p[a])*det(p[c],p[d],p[b])>=0)continue
   let angle=(i,j,k)=>new D(...p[i]).sub(new D(...p[k])).angleTo(new D(...p[j]).sub(new D(...p[k])))
   if(angle(a,b,c)+angle(a,b,d)>Math.PI+.00001){
    faces[j]=cc(a,c,d);faces[k]=cc(b,d,c);change=true;break outer
   }
  }
  if(!change)break
 }
 return {p,faces}
}
const atlas=new PNG({width:W,height:W}), data=atlas.data,marks=new Uint16Array(W*W)
const positions=[],uvs=[],tri=[],parts=[],cache=new Map(),edges=new Map()
let islands=0,overlap=0,work
// Mask only parchment connected to the outside, retaining the pale reflections on the tips.
const paper=new Uint8Array(ref.width*540),queue=[0]
while(queue.length){
 const k=queue.pop()
 if(k<0||k>=paper.length||paper[k])continue
 if(ref.data[k*4+2]<122||ref.data[k*4+1]<142||ref.data[k*4]<161)continue
 paper[k]=1;queue.push(k-1,k+1,k-ref.width,k+ref.width)
}
function sample(x,y){
 x=Math.max(1,Math.min(ref.width-2,x));y=Math.max(1,Math.min(1191,y))
 let i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
 const color=[0,0,0]
 for(let a=0;a<2;a++)for(let b=0;b<2;b++){
  const k=4*((j+b)*ref.width+i+a),w=(a?u:1-u)*(b?v:1-v)
  const buff=ref.data
  for(let n=0;n<3;n++)color[n]+=w*buff[k+n]
 }
 if(paper[i+j*ref.width])return [42,27,17]
 return color
}
function bake(U,S,id){
 let {min,max}=bounds(U),[a,b,c]=U,area=det(a,b,c)
 if(Math.abs(area)<1e-4||min.x<1||min.y<1||max.x>=W-1||max.y>=W-1)throw Error('uv '+U)
 for(let y=Math.floor(min.y);y<max.y;y++)for(let x=Math.floor(min.x);x<max.x;x++){
  let m=[x+.5,y+.5],s=det(b,c,m)/area,t=det(c,a,m)/area,u=1-s-t
  if(Math.min(s,t,u)<-1e-6)continue
  let k=y*W+x
  if(marks[k]&&marks[k]!==id)overlap++
  marks[k]=id
  const get=n=>s*S[0][n]+t*S[1][n]+u*S[2][n]
  let col=sample(get(0),get(1)),l=get(2)
  if(id===3){
   // Inner border of the material, sampled along the curved sides in the approved profiles.
   const v=(get(1)-29)/497,h=(x-1084)/14
   const left=get(0)<905
   const offsets=left?[399,374,357,345,338,335,336,342,350,362,376]:[796,815,829,840,848,852,851,846,838,829,819]
   const s=Math.min(9.999,Math.max(0,10*v)),k=Math.floor(s)
   const edge=offsets[k]+(s-k)*(offsets[k+1]-offsets[k])
   col=sample(edge+(left?-1:1)*(3+6*(1-h)),636+548*v);l=.84
   if(col[1]>149)col=[56,34,19]
  }
  for(let n=0;n<3;n++)data[4*k+n]=Math.min(255,Math.round(col[n]*l))
  data[4*k+3]=255
 }
}
function face(v,uv,src,id){
 const ids=v.map((pt,i)=>{
  let key=id+'_'+uv[i]+'_'+pt.toArray()
  if(!cache.has(key)){
   cache.set(key,positions.length/3);positions.push(...pt.toArray());uvs.push(...uv[i].map(t=>t/W))
  }
  return cache.get(key)
 })
 tri.push(...ids);bake(uv,src,id)
 for(let j=0;j<3;j++){
  const a=v[j].toArray().join(),b=v[(j+1)%3].toArray().join()
  const key=a<b?a+'/'+b:b+'/'+a
  if(!edges.has(key))edges.set(key,[])
  edges.get(key).push([a<b?1:-1,id])
 }
}
const curve=(x,y)=>20-56*((y-295)/255)**2-48*((x-308)/262)**2
const pos=([x,y],dz)=>new V((x-318)/250,(276-y)/250,(curve(x,y)+dz)/250)
const back=([x,y],l=1)=>[1218-x-4*(y/530),y-2,l]
function shell(j,p,f,n,zTop,zBot){
 const base=j<0, front=p.map((v,i)=>pos(v,zTop[i])),rear=p.map((v,i)=>{
  if(base||i===n)return pos(v,zBot[i])
  const t=.055
  return pos(v.map((u,k)=>u+(p[n][k]-u)*t),zBot[i])
 })
 let {min,max}=bounds(p),size=max.clone().sub(min)
 const ox=8+(j%7)*217,oy=551+Math.floor(j/7)*244
 let sc=Math.min(193/size.x,147/size.y,1.48),sc2=Math.min(68/size.x,56/size.y)
 const A=++islands,B=++islands,begin=tri.length/3
 for(let indices of f){
  let a=indices.map(i=>p[i])
  if(det(...a)<.002)throw Error('reverse fan '+j+' '+indices+' '+a)
  face(indices.map(i=>rear[i]),a.map(([x,y])=>base?[1132-x,y+1]:[ox+(max.x-x)*sc2,oy+165+(y-min.y)*sc2]),a.map(v=>back(v,base?1:.72)),B)
  a=a.reverse()
  face([...indices].reverse().map(i=>front[i]),a.map(([x,y])=>base?[x-57,y+1]:[ox+4+(x-min.x)*sc,oy+4+(y-min.y)*sc]),a.map(v=>[...v,base?.77:1]),A)
 }
 let per=0
 const acc=[0]
 for(let k=0;k<n;k++){per+=dist(p[k],p[(k+1)%n]);acc.push(per)}
 // Open each perimeter band once at the buried root. Keep the caps split from the rim.
 let C=++islands
 for(let i=0;i<n;i++){
  const k=(i+1)%n
  const slot=(t,v)=>base?[1084+v*14,12+acc[t]/per*508]:[ox+81+acc[t]/per*120,oy+174+v*15]
  let a=slot(i,0),b=slot(i+1,0),c=slot(i+1,1),d=slot(i,1)
  const shade=(k,h)=>base?back(p[k],h):[...p[k].map((x,i)=>x+(p[n][i]-x)*(.07+.14*h)),h]
  const l=shade(i,.77),r=shade(k,.77),s=shade(k,.31),t=shade(i,.31)
  face([front[i],front[k],rear[k]],[a,b,c],[l,r,s],C)
  face([front[i],rear[k],rear[i]],[a,c,d],[l,s,t],C)
 }
 parts.push({name:base?'Hide':'Scute_'+(j+1),begin,count:tri.length/3-begin})
}
const body=support()
shell(-1,body.p,body.faces,hide.length,body.p.map(()=>12),body.p.map(()=>0))
for(const [j,[rise,...coords]] of tiles.entries()){
 const p=[]
 for(let i=0;i<coords.length;i+=2)p.push(coords.slice(i,i+2))
 // Curved edges and ridge points traced individually, in order from crown to tail.
 const bend=[[5,237,112],[5,170,139],[5,316,156],null,[6,222,193],null,[4,118,229],[5,145,253],[6,333,229],[3,446,177],null,[6,207,323],[5,426,269],[4,499,291],[4,552,321],null,[4,158,335],[6,284,383],[4,424,369],[0,504,395],[0,174,421],null,[4,368,347],[0,420,497],[3,516,417],[0,300,505]][j]
 if(bend)p.splice(bend[0]+1,0,bend.slice(1))
 const n=p.length,center=avg(p)
 let axis=new D(...p[0]).sub(new D(...center)).normalize().lerp(new D(0,1),.6).normalize()
 const vals=p.map(v=>new D(...v).sub(new D(...center)).dot(axis))
 const a=Math.min(...vals),b=Math.max(...vals)
 const top=vals.map((t,i)=>{
  const [x,y]=p[i],u=(t-a)/(b-a)
  const tuck=T.MathUtils.clamp((y-395)/130,0,1)*.92
  const crown=Math.max(0,1-((x-305)/195)**2)
  return 10+rise*(.56+.61*crown)*u**1.22*(1-tuck*.68)
 })
 const bottom=top.map(z=>Math.max(4,z-8.5))
 p.push(center);top.push(19+rise*.63);bottom.push(6)
 const fan=p.slice(0,n).map((_,k)=>[k,(k+1)%n,n])
 shell(j,p,fan,n,top,bottom)
}
if(tri.length/3>1000||overlap)throw Error('budget / overlaps '+tri.length/3+' '+overlap)
const broken=[...edges.values()].filter(e=>e.length!==2||e[0][0]+e[1][0]!==0)
if(broken.length)throw Error('open edges '+broken.length)
for(let step=0;step<7;step++){
 let prev=Buffer.from(data)
 for(let k=W;k<W*(W-1);k++)if(!prev[4*k+3]){
  for(let a of [k-1,k+1,k-W,k+W])if(prev[a*4+3]){
   data.writeUInt32LE(prev.readUInt32LE(a*4),k*4);break
  }
 }
}
for(let k=0;k<data.length;k+=4)if(!data[k+3])data.set([43,30,22,255],k)
const geom=new T.BufferGeometry()
geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
geom.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
geom.setIndex(tri);geom.computeVertexNormals();geom.computeBoundingBox()
const png=PNG.sync.write(atlas,{colorType:2})
save('Scale-BaseColor.png',png)
const report={triangles:tri.length/3,drawVertices:positions.length/3,closedComponents:parts.length,UVIslands:islands,openOrReversedEdges:broken.length,overlapPixels:overlap,atlas:W,three:T.REVISION,parts}
save('quality.json',JSON.stringify(report,null,2))
import {pack} from './pack.mjs'
pack(geom,png,report)
console.log(JSON.stringify({...report,parts:undefined}))
