import * as T from '../vendor/three.module.min.js'
import {createRequire} from 'node:module'
import {readFileSync as file,writeFileSync as save,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const require=createRequire(import.meta.url),{PNG}=require('pngjs'),{createCanvas,ImageData,loadImage}=require('@napi-rs/canvas')
for(let dir of ['Art','Models','Maps','UV'])mkdirSync(dir,{recursive:true})
const cards=JSON.parse(file('../mesh/cards.json')),num=i=>String(i).padStart(2,'0')
const clamp=x=>Math.max(0,Math.min(255,Math.round(x))),V=T.Vector3
function source(i){
 const {v,f}=JSON.parse(file('../mesh/built/'+i+'.json')).render
 const p=v.map(r=>new V(...r)),box=new T.Box3().setFromPoints(p),mid=box.getCenter(new V()),ext=box.getSize(new V())
 const scale=1.94/Math.max(...ext.toArray())
 const tex=PNG.sync.read(file('../mesh/built/'+i+'.png')),card=PNG.sync.read(file('../mesh/originals/'+i+'.png'))
 const pts=p.map(x=>x.sub(mid).multiplyScalar(scale)),ns=v.map(r=>new V(...r.slice(-3)).normalize()),uv=v.map(r=>r.slice(6,8))
 let palette=[]
 for(let k=0;k<card.data.length;k+=20)if(card.data[k+3]>230&&card.data[k]+card.data[k+1]+card.data[k+2]>110)palette.push([card.data[k],card.data[k+1],card.data[k+2]])
 const table=new Map()
 function pigment(c){
  let key=(c[0]>>3)*1024+(c[1]>>3)*32+(c[2]>>3)
  if(!table.has(key)){
   let best=Infinity,col=c
   for(let x of palette){let d=(x[0]-c[0])**2+(x[1]-c[1])**2+(x[2]-c[2])**2;if(d<best){col=x;best=d}}
   table.set(key,col)
  }
  return table.get(key)
 }
 function color(u,v){
  let x=u*tex.width-.5,y=v*tex.height-.5,j=Math.floor(x),k=Math.floor(y),a=x-j,b=y-k
  const pix=(x,y)=>4*(Math.max(0,Math.min(tex.width-1,x))+tex.width*Math.max(0,Math.min(tex.height-1,y)))
  let I=pix(j,k),J=pix(j+1,k),K=pix(j,k+1),L=pix(j+1,k+1),s=tex.data
  let c=[0,1,2].map(n=>(1-b)*((1-a)*s[I+n]+a*s[J+n])+b*((1-a)*s[K+n]+a*s[L+n]))
  const q=pigment(c),grain=Math.sin(287*u+9*Math.sin(16*v))*Math.sin(v*363+3*Math.cos(21*u))*5
  return c.map((t,i)=>clamp((t*.68+q[i]*.32-107)*1.17+105+grain))
 }
 return {pts,ns,uv,f,color,scale}
}
function raster([A,B,C],W,draw){
 const [x,y]=A,b=B[0]-x,c=C[0]-x,d=B[1]-y,e=C[1]-y,D=b*e-c*d
 if(Math.abs(D)<1e-8)return
 const x0=Math.max(0,Math.floor(Math.min(x,B[0],C[0]))),x1=Math.min(W,Math.ceil(Math.max(x,B[0],C[0])))
 const y0=Math.max(0,Math.floor(Math.min(y,B[1],C[1]))),y1=Math.min(W,Math.ceil(Math.max(y,B[1],C[1])))
 for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
  const m=i+.5-x,n=j+.5-y,u=(m*e-n*c)/D,v=(n*b-m*d)/D
  if(u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001)draw(j*W+i,1-u-v,u,v)
 }
}
const S=400,proj=(p,i)=>{const [x,y,z]=p.toArray();return [S*(.5+[x,-x,-z,z][i]*.455),S*(.5-y*.455),[z,-z,x,-x][i]]}
function look(src,i){
 const {pts,f,ns,uv,color}=src,z=new Float32Array(S*S).fill(-9),ids=new Int32Array(S*S).fill(-1),rgb=new Uint8ClampedArray(S*S*4)
 const points=pts.map(p=>proj(p,i))
 for(let [idx,t] of f.entries()){
  let tri=t.map(k=>points[k]),[l,m,n]=t
  raster(tri,S,(k,a,b,c)=>{
   let h=a*tri[0][2]+b*tri[1][2]+c*tri[2][2];if(z[k]>=h)return
   z[k]=h;ids[k]=idx
   const get=(arr,d)=>a*arr[l][d]+b*arr[m][d]+c*arr[n][d]
   let col=color(get(uv,0),get(uv,1)),nx=get(ns,'x'),ny=get(ns,'y'),nz=get(ns,'z')
   let lit=.96+.14*ny-.09*[nx,-nx,-nz,nz][i]+.07*[nz,-nz,nx,-nx][i]
   for(let r=0;r<3;r++)rgb[4*k+r]=col[r]*lit
   rgb[k*4+3]=255
  })
 }
 for(let k=0;k<S*S;k++)if(ids[k]>=0){
  let edge=Math.max(...[1,-1,S,-S].map(d=>z[k]-z[k+d]))
  if(edge>.055)for(let r=0;r<3;r++)rgb[k*4+r]*=edge>2?.24:.58
 }
 return {ids,rgb}
}
function canvasOf(rgb,S){
 const c=createCanvas(S,S);c.getContext('2d').putImageData(new ImageData(rgb,S,S),0,0);return c
}
import {pack} from './pack.mjs'
const W=512
function charts({uv,f,pts}){
 const parent=uv.map((_,i)=>i),root=i=>parent[i]===i?i:parent[i]=root(parent[i])
 const eq=new Map()
 for(let [i,u] of uv.entries()){
  let key=pts[i].toArray()+'@'+u
  if(eq.has(key))parent[i]=eq.get(key);else eq.set(key,i)
 }
 for(let [a,b,c] of f){parent[root(a)]=root(b);parent[root(c)]=root(b)}
 const groups={}
 uv.forEach((v,i)=>(groups[root(i)]??=[]).push(i))
 let islands=Object.values(groups).map(ids=>{
  let best
  for(let t=0;t<Math.PI/2;t+=Math.PI/24){
   const X=Math.cos(t),Y=Math.sin(t),q=ids.map(i=>new T.Vector2(uv[i][0]*X-uv[i][1]*Y,uv[i][1]*X+uv[i][0]*Y))
   let box=new T.Box2().setFromPoints(q),{x:w,y:h}=box.getSize(new T.Vector2())
   if(!best||w*h<best.area)best={ids,area:w*h,w:Math.max(w,h),h:Math.min(w,h),q:q.map(p=>{p.sub(box.min);return w<h?[p.y,w-p.x]:p.toArray()})}
  }
  return best
 }).sort((a,b)=>b.h-a.h)
 for(let s=520;s>10;s-=5){
  let x=0,y=0,dy=0,out=[],ok=true
  for(let a of islands){
   const w=Math.ceil(a.w*s)+6,h=Math.ceil(a.h*s)+6
   if(x+w>W){y+=dy;dy=x=0}
   if(w>W||y+h>W){ok=false;break}
   a.ids.forEach((i,j)=>out[i]=[x+3+a.q[j][0]*s,y+3+a.q[j][1]*s])
   x+=w;dy=Math.max(dy,h)
  }
  if(ok)return {out,count:islands.length}
 }
 throw Error('UV layout')
}
function refine(src){
 const {pts,f,ns}=src,links=new Map(),key=pts.map(p=>p.toArray().join())
 for(let [i,k] of key.entries()){
  if(!links.has(k))links.set(k,{adj:new Set(),ids:[]})
  links.get(k).ids.push(i)
 }
 for(let t of f)for(let a of t)for(let b of t)if(a!==b)links.get(key[a]).adj.add(key[b])
 let newpts=pts.map(p=>p.clone())
 for(let {adj,ids} of links.values()){
  const a=ids[0],n=ns[a],p=pts[a]
  if(ids.some(i=>ns[i].dot(n)<.83))continue
  let d=new V(),len=1
  for(let k of adj){let b=pts[links.get(k).ids[0]];d.add(b);len=Math.min(len,p.distanceTo(b))}
  d.divideScalar(adj.size).sub(p)
  d.addScaledVector(n,-.7*n.dot(d)).multiplyScalar(.23).clampLength(0,Math.min(.014,len*.22))
  for(let i of ids)newpts[i].add(d)
 }
 for(let t of f){
  const normal=arr=>new T.Triangle(...t.map(i=>arr[i])).getNormal(new V())
  if(normal(pts).dot(normal(newpts))<.96)for(let i of t)for(let j of links.get(key[i]).ids)newpts[j].copy(pts[j])
 }
 return newpts
}
function bake(i){
 const src=source(i),{pts,uv,f,ns,color}=src,{out,count}=charts(src),final=refine(src)
 const views=[0,1,2,3].map(j=>look(src,j)),data=new Uint8ClampedArray(W*W*4)
 const ctx=createCanvas(W,W).getContext('2d')
 let overlaps=0,flips=0
 const norms=pts.map(()=>new V())
 for(let [id,t] of f.entries()){
  let [l,m,n]=t,tri=t.map(a=>out[a]),normal=new T.Triangle(...t.map(a=>final[a])).getNormal(new V())
  for(let a of t)norms[a].add(normal)
  if(normal.length()<.99||normal.dot(new T.Triangle(...t.map(a=>pts[a])).getNormal(new V()))<=0)flips++
  const j=Math.abs(normal.z)>Math.abs(normal.x)?normal.z>0?0:1:normal.x>0?2:3
  const projT=t.map(a=>proj(pts[a],j)),view=views[j]
  const factor=Math.min(.76,Math.max(Math.abs(normal.z),Math.abs(normal.x))**2)
  raster(tri,W,(k,a,b,c)=>{
   const get=d=>a*uv[l][d]+b*uv[m][d]+c*uv[n][d]
   let col=color(get(0),get(1)),project=d=>Math.floor(a*projT[0][d]+b*projT[1][d]+c*projT[2][d])
   let r=project(1)*S+project(0)
   if(data[4*k+3])overlaps++
   for(let z=0;z<3;z++)data[4*k+z]=view.ids[r]===id?col[z]*(1-factor)+factor*view.rgb[4*r+z]:col[z]
   data[4*k+3]=255
  })
 }
 if(flips||overlaps||f.length>1000)throw Error('item '+i+' flipped '+flips+' overlap '+overlaps)
 for(let step=0;step<4;step++){
  let prev=data.slice()
  for(let k=0;k<W*W;k++)if(!prev[k*4+3])for(let q of [k-W,k+W,k-1,k+1])if(prev[q*4+3]){
   data.set(prev.subarray(q*4,q*4+4),k*4);break
  }
 }
 for(let k=0;k<data.length;k+=4)if(!data[k+3])data.set([40,34,30,255],k)
 const png=PNG.sync.write({width:W,height:W,data:Buffer.from(data)},{colorType:2})
 save('Maps/'+num(i)+'.png',png)
 ctx.putImageData(new ImageData(data,W,W),0,0)
 const edges=new Map()
 for(let t of f)for(let k=0;k<3;k++){
  let a=out[t[k]],b=out[t[(k+1)%3]],key=[a.join(),b.join()].sort().join('/')
  edges.set(key,[a,b,edges.has(key)])
 }
 for(let inner of [true,false]){
  ctx.beginPath();for(let [a,b,k] of edges.values())if(k===inner){ctx.moveTo(...a);ctx.lineTo(...b)}
  ctx.strokeStyle=inner?'#ffe9b695':'#5af1df';ctx.lineWidth=inner?.5:1;ctx.stroke()
 }
 save('UV/'+num(i)+'.png',ctx.canvas.toBuffer('image/png'))
 const g=new T.BufferGeometry()
 for(let [key,values] of Object.entries({position:final,normal:ns.map((n,k)=>n.clone().lerp(norms[k].normalize(),.22).normalize())}))g.setAttribute(key,new T.Float32BufferAttribute(values.flatMap(x=>x.toArray()),3))
 g.setAttribute('uv',new T.Float32BufferAttribute(out.flat().map(n=>n/W),2));g.setIndex(f.flat());g.computeBoundingBox()
 const info={id:i,triangles:f.length,islands:count,texture:W,overlaps,flips,three:T.REVISION}
 pack(g,png,info)
 return info
}
let report=[]
for(let {id:i} of cards){
 if(i===3){
 for(let [from,to] of [['Scale.glb','Models/03.glb'],['Scale-BaseColor.png','Maps/03.png'],['Scale-UV.png','UV/03.png']])save(to,file('../ScaleStudy/'+from))
 report.push({id:3,triangles:984,islands:81,texture:1536});continue
 }
 if(process.argv.includes('resume')&&require('node:fs').existsSync('Models/'+num(i)+'.glb'))report.push(JSON.parse(file('Models/'+num(i)+'.json')))
 else {let info=bake(i);save('Models/'+num(i)+'.json',JSON.stringify(info));report.push(info)}
 if(i%10===0)console.log(i)
}
save('quality.json',JSON.stringify(report,null,2))
