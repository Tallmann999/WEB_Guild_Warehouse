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
for(let {id:i,name} of cards){
 if(i===3){save('Art/03.png',file('../proof/Lizard-Scales-4-Views.png'));continue}
 const s=source(i),c=createCanvas(1600,540),ctx=c.getContext('2d')
 ctx.fillStyle='#efe1c5';ctx.fillRect(0,0,c.width,c.height)
 ctx.fillStyle='#36291c';ctx.font='bold 27px Arial';ctx.fillText(num(i)+'   /   '+name,28,44)
 ctx.font='18px Arial';ctx.textAlign='right';ctx.fillText('ГИЛЬДИЯ ТРОФЕЕВ     /     ЭСКИЗ',1568,43)
 ctx.fillStyle='#bba688';ctx.fillRect(26,65,1548,1)
 ctx.textAlign='center'
 for(let j=0;j<4;j++){
  const {rgb}=look(s,j)
  ctx.save();ctx.shadowColor='#4329154a';ctx.shadowBlur=14;ctx.shadowOffsetY=9;ctx.drawImage(canvasOf(rgb,S),j*S,74);ctx.restore()
  ctx.fillStyle='#49341e';ctx.font='22px Arial';ctx.fillText(['Спереди','Сзади','Слева','Справа'][j],j*S+200,507)
 }
 save('Art/'+num(i)+'.jpg',c.toBuffer('image/jpeg',93))
 if(i%10===0)console.log(i)
}
