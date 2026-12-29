import * as T from './vendor/three.core.min.js';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import {model} from './model.mjs';
const sharp=createRequire(import.meta.url)('sharp');
const {data:ref,info:{width:W,height:H}}=await sharp('Reference.png').removeAlpha().raw().toBuffer({resolveWithObject:true});
const {sin,cos,abs,pow,sign,PI,min,max,hypot,floor,round}=Math, v=(x,y,z)=>new T.Vector3(x,y,z);
const clamp=(a,b,c)=>min(c,max(b,a)),lerp=(a,b,t)=>a+(b-a)*t,blend=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],clamp(t,0,1)));
function sample(x,y){
 x=clamp(x,0,W-2);y=clamp(y,0,H-2);
 const i=floor(x),j=floor(y),o=(i+j*W)*3;
 let a=[0,1,2].map(k=>lerp(lerp(ref[o+k],ref[o+k+3],x-i),lerp(ref[o+k+3*W],ref[o+k+3*W+3],x-i),y-j));
 return a;
}
const patches={hair:[282,136,18,8],beard:[284,261,19,21],fur:[1134,345,54,67],grey:[1140,506,64,53],white:[233,557,23,42],dark:[1060,543,30,40],hide:[1297,398,49,60],wrap:[214,705,25,29],red:[311,545,23,52],iron:[206,80,7,23],bone:[1383,217,14,9],skin:[159,365,12,17],black:[287,221,10,5],gold:[320,440,4,8],leather:[218,483,14,21],sole:[232,773,20,3]};
function tex(k,x,y){const [u,w,a,b]=patches[k],mirror=(n,d)=>abs(((n%d)+d)%d-d*.5);return sample(u-a+mirror(x,4*a),w-b+mirror(y,4*b))}
const ink=(x,y,b)=>{const a=sample(x,y);return a[1]>220&&a[2]>187?b:a};
const root=new T.Group(),parts=[],charts=[];
function loft(name,bone,n,rows,mat,paint,ex=1,scale=1,custom){
 // Cross sections are in illustration pixels. X right, Y down, Z towards the front camera.
 const pts=[],tri=[],corners=[],rings=[],m=rows.length;
 const P=x=>sign(x)*pow(abs(x),ex);
 for(let j=0;j<m;j++){
  const [y,x,z,w,d]=rows[j],ring=[];
  for(let i=0;i<n;i++){
   const a=2*PI*i/n-PI,s=P(sin(a)),c=P(cos(a)),pt=v(x+w*s,y,z+d*c);
   if(custom)custom(pt,s,c,j,i,a);
   ring.push(pts.length);pts.push(pt)
  }rings.push(ring)
 }
 const perimeter=rings.map(r=>r.reduce((q,id,i)=>q+pts[id].distanceTo(pts[r[(i+1)%n]]),0));
 const len=[0];for(let j=1;j<m;j++)len.push(len[j-1]+max(2,rings[j].reduce((q,id,i)=>q+pts[id].distanceTo(pts[rings[j-1][i]]),0)/n));
 const wide=max(...perimeter),high=len.at(-1);
 const chart=(w,h)=>{let o={w:w*scale,h:h*scale,tris:[]};charts.push(o);return o};
 const strip=chart(wide,high);
 function add(ch,a,b,c){
  tri.push([a[0],b[0],c[0]]);const coords=[a,b,c];corners.push([ch,coords]);ch.tris.push({coords,pts,mat,paint,wide,high})
 }
 const side=(i,j)=>{const t=i/n,f=perimeter[j]/wide;return [rings[j][i%n],.5+(t-.5)*(.36+.64*f),len[j]/high,t,len[j]/high]};
 for(let j=1;j<m;j++)for(let i=0;i<n;i++){
  const a=side(i,j-1),b=side(i,j),c=side(i+1,j),d=side(i+1,j-1);
  add(strip,a,b,c);add(strip,a,c,d)
 }
 for(let j of [0,m-1]){
  const [y,x,z,w,d]=rows[j],ch=chart(w*2,d*2),o=pts.length;
  if(j && name.startsWith("Mantle")){
    // Close the scalloped lower border across its thickness, matching front and rear teeth.
    const C=i=>{i=(i+n)%n;let a=2*PI*i/n-PI;return [rings[j][i],.5+.5*P(sin(a)),.5+.5*P(cos(a)),i/n,1]};
    for(let k=-n/4;k<n/4;k++){
       let a=C(n/2+k),b=C(n/2+k+1),c=C(-k-1),d=C(-k);
       if(b[0]!=c[0])add(ch,a,c,b);
       if(a[0]!=d[0])add(ch,a,d,c)
    }continue
  }
  pts.push(rings[j].reduce((a,id)=>a.add(pts[id]),v(0,0,0)).divideScalar(n));
  const cap=i=>{const a=2*PI*i/n-PI;return [rings[j][i%n],.5+.5*P(sin(a)),.5+.5*P(cos(a)),i/n,j?1:0]};
  for(let i=0;i<n;i++)add(ch,[o,.5,.5,.5,j?1:0],cap(i+(j?1:0)),cap(i+(j?0:1)))
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(p=>[(p.x-290)/113,(783-p.y)/128,p.z/120]),3));g.setIndex(tri.flat());g.computeVertexNormals();
 const mesh=new T.Mesh(g);mesh.name=name;mesh.userData.bone=bone;root.add(mesh);parts.push({name,bone,g,tri,corners});
}
model({loft,tex,ink,sample,blend,clamp,lerp});
const size=2048,pad=5;
function pack(f){
 let x=0,y=0,h=0;
 for(const c of charts){
  c.width=max(5,Math.ceil(c.w*f));c.height=max(5,Math.ceil(c.h*f));
  if(x+c.width+2*pad>size){y+=h;x=0;h=0}
  c.x=x+pad;c.y=y+pad;x+=c.width+2*pad;h=max(h,c.height+2*pad);
  if(x>size||y+h>size)return false
 }return true
}
charts.sort((a,b)=>b.h-a.h);let f=2.2;while(!pack(f))f*=.985;
const rgb=Buffer.alloc(size*size*3),mask=new Uint8Array(size*size);let path='',minArea=Infinity;
for(const ch of charts){
 const xy=([,u,v])=>[ch.x+.5+u*(ch.width-1),ch.y+.5+v*(ch.height-1)];
 ch.xy=xy;
 for(const {coords,pts,mat,paint,wide,high} of ch.tris){
  const [[ax,ay],[bx,by],[cx,cy]]=coords.map(xy);
  const [[ia,,,ua,va],[ib,,,ub,vb],[ic,,,uc,vc]]=coords;
  const A=pts[ia],B=pts[ib],C=pts[ic],det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);
  minArea=min(minArea,abs(det)*.5);
  path+='M'+[ax,ay,bx,by,cx,cy].map(n=>n.toFixed(1)).join(' ')+'Z';
  for(let j=floor(min(ay,by,cy));j<=max(ay,by,cy);j++)for(let i=floor(min(ax,bx,cx));i<=max(ax,bx,cx);i++){
   const b=((i+.5-ax)*(cy-ay)-(j+.5-ay)*(cx-ax))/det,c=((j+.5-ay)*(bx-ax)-(i+.5-ax)*(by-ay))/det,a=1-b-c;
   if(min(a,b,c)<-1e-6)continue;
   const x=A.x*a+B.x*b+C.x*c,y=A.y*a+B.y*b+C.y*c,z=A.z*a+B.z*b+C.z*c,u=a*ua+b*ub+c*uc,t=a*va+b*vb+c*vc;
   const base=tex(mat,u*wide,t*high),col=paint?paint(x,y,z,cos(2*PI*(u-.5)),base,u,t):base;
   const q=j*size+i;mask[q]=1;
   for(let k=0;k<3;k++)rgb[3*q+k]=clamp(round(col[k]),0,255)
  }
 }
}
if(!minArea)throw Error('UV collapsed');
for(let step=1;step<=5;step++)for(let i=size;i<size*size-size;i++)if(!mask[i]){
 for(let p of [i-1,i+1,i+size,i-size])if(mask[p]&&mask[p]<=step){mask[i]=step+1;rgb[3*i]=rgb[3*p];rgb[3*i+1]=rgb[3*p+1];rgb[3*i+2]=rgb[3*p+2];break}
}
await sharp(rgb,{raw:{width:size,height:size,channels:3}}).png().toFile('Thorn_BaseColor.png');
await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="2048" height="2048"><rect width="100%" height="100%" fill="#11232b"/><path d="'+path+'" stroke="#bce0ce" stroke-width=".65" fill="none"/></svg>')).png().toFile('Thorn_UV.png');
let out=parts.map(({name,bone,g,tri,corners})=>({name,bone,verts:Array.from(g.attributes.position.array),tri,uv:corners.flatMap(([c,cs])=>cs.flatMap(pt=>{let [x,y]=c.xy(pt);return [x/size,1-y/size]}))}));
const count=out.reduce((s,p)=>s+p.tri.length,0);
console.log(count,'triangles',out.length,'parts',charts.length,'charts',f.toFixed(3),'px per unit, min area',minArea);
fs.writeFileSync('Source/geometry.json',JSON.stringify(out,(_,n)=>typeof n==='number'?+n.toFixed(7):n));
