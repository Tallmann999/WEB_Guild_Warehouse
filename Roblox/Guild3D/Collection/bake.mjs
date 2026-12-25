import * as T from '../vendor/three.module.min.js'
import {sheet,dims} from './base.mjs'
import {pack} from './pack.mjs'
import {readFileSync as file,writeFileSync as save} from 'node:fs'
import {createRequire} from 'node:module'
const {PNG}=createRequire(import.meta.url)('pngjs'),V=T.Vector3,W=768
function raster([A,B,C],W,draw){
 const [x,y]=A,b=B[0]-x,c=C[0]-x,d=B[1]-y,e=C[1]-y,D=b*e-c*d
 if(Math.abs(D)<1e-8)return
 const x0=Math.max(0,Math.floor(Math.min(x,B[0],C[0]))),x1=Math.min(W,Math.ceil(Math.max(x,B[0],C[0])))
 const y0=Math.max(0,Math.floor(Math.min(y,B[1],C[1]))),y1=Math.min(W,Math.ceil(Math.max(y,B[1],C[1])))
 for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
  const m=i+.5-x,n=j+.5-y,u=(m*e-n*c)/D,v=(n*b-m*d)/D
  // Use one subpixel sample off the edge so adjacent triangles never both own a shared edge.
  if(u>0&&v>0&&u+v<1)draw(j*W+i,1-u-v,u,v)
 }
}

for(let id of process.argv.slice(2)){
 const i=+id,views=sheet(i),[w,h,d]=dims(i,views)
 const {p,f,idx,uv,mapping,charts}=JSON.parse(file('work/'+id+'.uv'))
 const P=p.map(v=>new V(...v)),norm=P.map(()=>new V()),edge=new Map()
 for(let face of f){
  const n=new T.Triangle(...face.map(a=>P[a])).getNormal(new V())
  if(n.lengthSq()<.5)throw Error('degenerate '+id)
  for(let [j,a] of face.entries()){
   norm[a].add(n);const b=face[(j+1)%3],key=[Math.min(a,b),Math.max(a,b)].join()
   edge.set(key,(edge.get(key)||0)+1)
  }
 }
 norm.forEach(n=>n.normalize())
 // Split folded or overlapping UV triangles into dedicated islands, preserving the surface normals.
 const boxes=idx.map(t=>{
   let a=t.map(k=>uv[k]),xs=a.map(v=>v[0]),ys=a.map(v=>v[1])
   return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]
 })
 function apart(A,B){
  for(let j=0;j<3;j++){
   let [x,y]=A[j], [u,v]=A[(j+1)%3]
   let proj=([a,b])=>(a-x)*(v-y)-(b-y)*(u-x)
   let r=A.map(proj),s=B.map(proj)
   if(Math.min(...r)>=Math.max(...s)-1e-10||Math.min(...s)>=Math.max(...r)-1e-10)return true
  }
  return false
 }
 let split=new Set()
 for(let j=0;j<idx.length;j++){
  const [x,y,u,v]=boxes[j]
  for(let k=0;k<j;k++){
   let [a,b,c,d]=boxes[k]
   if(split.has(k)||u<=a||v<=b||c<=x||d<=y)continue
   let A=idx[j].map(k=>uv[k]),B=idx[k].map(k=>uv[k])
   if(!apart(A,B)&&!apart(B,A)){split.add(j);break}
  }
 }
 if(split.size){
  let cols=Math.max(9,Math.ceil(Math.sqrt(split.size*5))),rows=Math.ceil(split.size/cols),c=1/cols,h=c*rows
  for(let v of uv)v[1]*=1-h
  let k=0
  for(let j of split){
   const t=idx[j],q=t.map(k=>P[mapping[k]]),x=k%cols*c,y=1-h+Math.floor(k/cols)*c
   let d=q[1].clone().sub(q[0]).normalize(),e=q[2].clone().sub(q[0]);e.addScaledVector(d,-d.dot(e)).normalize()
   let a=q.map(v=>[v.dot(d),v.dot(e)]),l=Math.min(...a.map(v=>v[0])),b=Math.min(...a.map(v=>v[1]))
   let s=(c-9/W)/Math.max(...a.map(v=>Math.max(v[0]-l,v[1]-b)))
   idx[j]=a.map(([r,g],n)=>{uv.push([x+4/W+(r-l)*s,y+4/W+(g-b)*s]);return mapping.push(mapping[t[n]])-1})
   k++
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(mapping.flatMap(a=>p[a]),3))
 geom.setAttribute('normal',new T.Float32BufferAttribute(mapping.flatMap(a=>norm[a].toArray()),3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2))
 geom.setIndex(idx.flat());geom.computeBoundingBox()
 const data=new Uint8ClampedArray(W*W*4)
 let overlap=0
 for(const t of idx){
  const A=t.map(k=>P[mapping[k]]),B=t.map(k=>norm[mapping[k]])
  raster(t.map(k=>uv[k].map(a=>a*W)),W,(j,a,b,c)=>{
   let blend=(arr,k)=>a*arr[0][k]+b*arr[1][k]+c*arr[2][k]
   let u=.5+blend(A,'x')/w,v=.5-blend(A,'y')/h,z=.5+blend(A,'z')/d
   let x=blend(B,'x'),y=blend(B,'y'),n=blend(B,'z')
   const bounds={6:[27,14,338,352],7:[16,21,369,334],24:[51,7,298,366],18:[142,9,117,368],19:[154,9,92,378],65:[40,19,319,337]}[i]
   if(bounds){
    u=(200+190*blend(A,'x')-bounds[0])/bounds[2];v=(200-190*blend(A,'y')-bounds[1])/bounds[3]
    z=.5+190*blend(A,'z')/(i===24?300:i===65?102:bounds[2])
    if(i===24)n=z>.49?1:-1
   }
   let face=views[n>=0?0:1].color(n>=0?u:1-u,v),side=views[x>=0?2:3].color(x>=0?1-z:z,v)
   let mix=T.MathUtils.smoothstep(Math.abs(x)-Math.abs(n)*1.18,-.21,.23)
   if(Math.abs(y)>.8)mix*=.35
   if(bounds){
    if(i===24){
     let radial=Math.hypot(blend(A,'x'),blend(A,'z'))
     mix=T.MathUtils.smoothstep(Math.abs(blend(A,'x'))/Math.max(.001,radial),.55,.88)
     if(v<.35)side=views[x>=0?2:3].color(.5+(x>=0?-1:1)*blend(A,'z')*.52,.015+.91*v)
    }else if(i===65)mix*=.79
    else if(i===18||i===19)mix=T.MathUtils.smoothstep(Math.abs(x),.61,.98)
    else mix*=.12
   }
   if(i===24&&Math.hypot(blend(A,'x'),blend(A,'z'))<.60&&v>.44){face=[47,32,25];mix=0}
   if(data[4*j+3])overlap++
   for(let k=0;k<3;k++)data[4*j+k]=face[k]+(side[k]-face[k])*mix
   data[j*4+3]=255
  })
 }
 for(let step=0;step<5;step++){
  let prev=data.slice()
  for(let k=0;k<W*W;k++)if(!prev[k*4+3])for(let q of [k-W,k+W,k-1,k+1])if(prev[q*4+3]){
   data.set(prev.subarray(q*4,q*4+4),k*4);break
  }
 }
 for(let k=0;k<data.length;k+=4)if(!data[k+3])data.set([40,34,30,255],k)
 const png=PNG.sync.write({width:W,height:W,data:Buffer.from(data)},{colorType:2,deflateLevel:5})
 save('Maps/'+id+'.png',png)
 const stats={id:i,triangles:idx.length,charts:charts+split.size,overlap,boundary:[...edge.values()].filter(n=>n===1).length,multiple:[...edge.values()].filter(n=>n>2).length,three:T.REVISION}
 pack(geom,png,stats);save('Models/'+id+'.json',JSON.stringify(stats));console.log(stats)
}
