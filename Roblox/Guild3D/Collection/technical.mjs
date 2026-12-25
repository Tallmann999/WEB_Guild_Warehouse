import * as T from '../vendor/three.module.min.js'
import {createRequire} from 'node:module'
import {readFileSync as file,writeFileSync as save} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const {PNG}=createRequire(import.meta.url)('pngjs')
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


for(let id of [23,48]){
 let parts=[]
 const src=PNG.sync.read(file('../mesh/originals/'+id+'.png'))
 const V=T.Vector3,wood=[149,92,55],brass=[213,150,79],iron=[82,72,69],cord=[177,134,83]
 function add(g,c){parts.push({g,c})}
 function beam(a,b,w,h,c){let d=new V(...b).sub(new V(...a)),g=new T.BoxGeometry(w,d.length(),h);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()));g.translate(...a.map((v,k)=>(b[k]+v)/2));add(g,c)}
 if(id===23){
 beam([0,-.94,0],[0,.86,0],.26,.24,wood)
 for(let x of [-.082,.082])beam([x,-.1,.12],[x,.9,.12],.06,.04,brass)
 for(let y of [-.69,-.1,.73])beam([0,y,0],[0,y+.105,0],.305,.28,iron)
 for(let s of [-1,1]){
 let a=[0,.73,0]
 for(let j=1;j<=7;j++){let t=j/7,b=[s*.92*t,.73-.36*t*t,0];beam(a,b,.094,.1,iron);a=b}
 beam([0,.07,.155],a,.027,.025,cord)
 beam(a,[a[0],a[1]+.12,0],.092,.15,brass)
 }
 }else{
 const g=new T.SphereGeometry(1,36,22),v=g.attributes.position
 for(let k=0;k<v.count;k++){let x=v.getX(k),y=v.getY(k),z=v.getZ(k),a=2*y
 v.setXYZ(k,x*(.56+.09*y),.97*Math.sin(a*.84),.43*Math.cos(a)+z*.26-.07*Math.exp(-32*x*x))}
 g.computeVertexNormals();add(g,[199,94,83])
 }
 let N=1200,img=new PNG({width:N,height:N})
 img.data.fill(255)
 for(let j=0;j<4;j++){
  const depth=new Float32Array(600*600).fill(-10)
  for(let {g,c} of parts){
   let a=g.clone().rotateY([0,Math.PI,-Math.PI/2,Math.PI/2][j]),v=a.attributes.position,n=a.attributes.normal,f=a.index.array
   for(let l=0;l<f.length;l+=3){
    let t=[...f.slice(l,l+3)]
    raster(t.map(k=>[300+v.getX(k)*272,300-v.getY(k)*272]),600,(m,A,B,C)=>{
     let z=t.reduce((p,k,j)=>p+[A,B,C][j]*v.getZ(k),0)
     if(z<depth[m])return
     depth[m]=z
     let x=m%600,y=Math.floor(m/600),dst=4*((y+(j>>1)*600)*N+x+(j%2)*600)
     let px=Math.floor((x/600)*src.width),py=Math.floor((y/600)*src.height)
     let q=4*(py*src.width+px)
     let L=.76+.16*n.getZ(t[0])+.18*n.getY(t[0])-.12*n.getX(t[0])+.09*Math.sin(x*5+y*2)
     for(let k=0;k<3;k++)img.data[dst+k]=Math.min(255,L*(id===48&&src.data[q+3]>240?src.data[q+k]:c[k]))
    })
   }
  }
 }
 save('Art/'+id+'.png',PNG.sync.write(img))
}
