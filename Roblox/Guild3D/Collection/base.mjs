import * as T from '../vendor/three.module.min.js'
import {createRequire} from 'node:module'
import {readFileSync as file,writeFileSync as save,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const require=createRequire(import.meta.url),{PNG}=require('pngjs'),{createCanvas,ImageData,loadImage}=require('@napi-rs/canvas')
for(let dir of ['Art','Models','Maps','UV','Specs','work'])mkdirSync(dir,{recursive:true})
const cards=JSON.parse(file('../mesh/cards.json')),num=i=>String(i).padStart(2,'0')
const clamp=x=>Math.max(0,Math.min(255,Math.round(x))),V=T.Vector3

const N=106
const has=(i,...a)=>a.includes(i)
function sheet(i){
 const im=PNG.sync.read(file('Art/'+num(i)+'.png'))
 return [0,1,2,3].map(idx=>{
  const w=Math.floor(im.width/2),h=Math.floor(im.height/2),ox=idx%2*w,oy=(idx>>1)*h
  const pix=(x,y)=>4*((oy+y)*im.width+ox+x),data=im.data
  let mask=new Uint8Array(w*h)
  const cols=new Int32Array(w),rows=new Int32Array(h)
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   let k=pix(x,y)
   if(data[k+3]>140&&(data[k]<208||data[k+1]<196||data[k+2]<163)){
    mask[y*w+x]=1;cols[x]++;rows[y]++
   }
  }
  let x0=cols.findIndex(v=>v>4),y0=rows.findIndex(v=>v>4),x1=cols.findLastIndex(v=>v>4),y1=rows.findLastIndex(v=>v>4)
  if(x1-x0<8||y1-y0<20)throw Error('missing view '+i+'/'+idx)
  let W=x1-x0+1,H=y1-y0+1
  // Fill enclosed highlights. Keep negative space for rings, bows, arches and separated blades.
  const invert=new Uint8Array(w*h),stack=[]
  for(let a=0;a<w*h;a++)if(!mask[a]&&!invert[a]){
   let list=[];stack.push(a);invert[a]=1
   while(stack.length){let k=stack.pop();list.push(k)
    for(let b of [k+1,k-1,k+w,k-w])if(b>=0&&b<w*h&&!mask[b]&&!invert[b]){stack.push(b);invert[b]=1}
   }
   if(list.length<(has(i,22,23,41,58,61)?Math.min(900,W*H*.004):W*H*.45)&&!list.includes(0))for(let k of list)mask[k]=1
  }
  function at(u,v){return Math.max(0,Math.min(h-1,Math.floor(y0+v*H)))*w+Math.max(0,Math.min(w-1,Math.floor(x0+u*W)))}
  let near=new Int32Array(w*h).fill(-1),q=new Int32Array(w*h),a=0,b=0
  for(let j=0;j<w*h;j++)if(mask[j]){
   let k=pix(j%w,Math.floor(j/w))
   if(data[k]+data[k+1]+data[k+2]>90){q[b++]=j;near[j]=j}
  }
  while(a<b){let k=q[a++];for(let m of [k-1,k+1,k-w,k+w])if(near[m]===-1&&Math.abs(k%w-m%w)<=1){near[m]=near[k];q[b++]=m}}
  return {W,H,mask:(u,v)=>u>=0&&u<1&&v>=0&&v<1&&mask[at(u,v)],color(u,v){
   let j=at(u,v);if(!mask[j])j=near[j]
   let k=pix(j%w,Math.floor(j/w))
   return [data[k],data[k+1],data[k+2]]
  }}
 })
}
function dims(i,views){
 const [a,b,l,r]=views,ratio=(l.W/l.H+r.W/r.H)*.5
 let D=ratio*a.H
 if(has(i,5,8,9,11,22,25,34,52,55,56,61,64,78,82))D=Math.min(D,a.W*.39)
 if(has(i,18,19,20,21))D=Math.min(D,a.H*.115)
 if(has(i,0,2,49,50,51,65,73,81))D=Math.min(D,a.W*(i===49||i===65?.43:1))
 if(i===24)D=a.W*1.04
 D=Math.max(.06*Math.max(a.W,a.H),Math.min(D,1.3*Math.max(a.W,a.H)))
 let s=1.96/Math.max(a.W,a.H,D)
 return [a.W*s,a.H*s,D*s]
}
// Sweep the measured profiles on a common grid. The depth law is specific to the material.
function model(i,views,size){
 const [a,b,L,R]=views,[W,H,D]=size,M=N+4,step=M*M,n=M**3
 const field=new Float32Array(n).fill(-1)
 function row(im,v){
  let lo=1,hi=0
  for(let k=0;k<160;k++)if(im.mask(k/160,v)){lo=Math.min(lo,k/160);hi=k/160}
  return hi>lo?[lo,hi]:[.4,.6]
 }
 const horn=has(i,0,2,49,50,51,57,58,60,65,73,81)
 const flat=has(i,1,5,8,9,11,22,25,33,34,52,55,56,61,64,78,82)
 const distance=new Float32Array(step)
 for(let y=2;y<M-2;y++)for(let x=2;x<M-2;x++)if(a.mask((x-1.5)/N,(y-1.5)/N))distance[y*M+x]=N
 for(let k=M+1;k<step-M;k++)distance[k]=Math.min(distance[k],distance[k-1]+1,distance[k-M]+1,distance[k-M-1]+1.414,distance[k-M+1]+1.414)
 for(let k=step-M-2;k>=M;k--)distance[k]=Math.min(distance[k],distance[k+1]+1,distance[k+M]+1,distance[k+M+1]+1.414,distance[k+M-1]+1.414)
 for(let y=2;y<M-2;y++){
  let v=(y-1.5)/N,[l,h]=row(L,v),[r,s]=row(R,v)
  let depth=Math.max(.055,(h-l+s-r)/4),cz=(l+h-r-s)*.16
  for(let x=2;x<M-2;x++){
   let k=y*M+x,d=distance[k];if(!d)continue
   let lo=x,hi=x;while(distance[lo-1+y*M])lo--;while(distance[hi+1+y*M])hi++
   let u=(x-1.5)/N,rx=(hi-lo+1)/2,dx=(x-(lo+hi)/2)/rx
   const circle=Math.sqrt(Math.max(0,1-dx*dx)),width=rx/N*W/D
   let factor=Math.sqrt(Math.max(.02,1-Math.max(0,1-d/Math.min(rx,25))**2))
   let radius=depth*factor,center=cz
   if(horn){radius=Math.min(.49,width,Math.sqrt(Math.max(.001,d/N*W/D*.61)))*circle;center=cz*.14}
   if(i===27){let X=u<.5?.24:.76;let r=Math.abs((u-X)/.243);radius=depth*Math.sqrt(Math.max(.01,1-r*r));center=cz}
   if(i===75){radius=.5*Math.sqrt(Math.max(.01,1-((v-.52)/.52)**2))*circle*Math.min(1,rx/29);center=0}
   if(i===77){let r=v<.22?.222:.296;center=0;radius=Math.max(.035,Math.sqrt(Math.max(0,r*r-(u-.36)**2))*W/D)}
   if(i===39||i===40||i===31||i===30)radius=Math.min(radius,width*1.2*circle+.05)
   if(flat){radius=Math.min(.26,depth)*factor;center=cz+.21*Math.sin(u*3.14)+.13*Math.cos(v*5)-.12}
   if(has(i,18,19,21)){
    const blade=v<(i===21?.4:.66)
    radius=blade?.024+.099*(1-Math.abs(dx)):Math.min(width,.49)*circle
    center=0
   }
   if(i===20)radius=Math.min(depth,width)*circle*(v<.35?.64:1)
   if(has(i,6,7))radius=Math.min(depth,width*1.1)*circle
   if(has(i,8,9,10,11)&&v>.55)radius=Math.min(width,.15)*circle
   if(i===24){radius=Math.min(.51,width*1.05)*circle;center=0}
   if(i===17)radius*=1-.23*Math.exp(-12*((v-.48)**2+(u-.5)**2))
   if(i===36||i===83||i===38||i===80)radius=depth*(1-.09*dx**4)
   radius=Math.max(1.4/N,radius)
   for(let z=2;z<M-2;z++){
    let f=(z-1.5)/N-.5
    let val=radius-Math.abs(f-center)
    if(i===24){
     let radial=Math.hypot(u-.5,f)
     if(v>.18)val=Math.min(val,radial-(.407*Math.sqrt(Math.max(0,1-(Math.max(0,.47-v)/.29)**2))))
     if(v>.49&&v<.56&&Math.abs(u-.5)>.063&&Math.abs(u-.5)<.33&&f>0)val=-1
    }
    if(val>0)field[k+z*step]=Math.min(1,val*N)
   }
  }
 }
 save('work/'+num(i)+'.raw',Buffer.from(field.buffer))
 return {M,size}
}

export {sheet,dims,model}
