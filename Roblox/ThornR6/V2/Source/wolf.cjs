// Recipe for Thorn's grey wolf. Run with Node and ART_TO_3D pointing to the art-to-3d scripts folder.
'use strict'
const fs=require('node:fs'),path=require('node:path')
const root=process.env.ART_TO_3D || path.join(require('node:os').homedir(),'.codex/skills/art-to-3d/scripts')
const {T,atlas,source,vec,rot,sum,lerp,shade,ramp,mix}=require(path.resolve(root,'lib/mesh.cjs'))
const out=[]
const vtx=(p,a)=>p.verts.push(...a)/3-1
const point=(p,i)=>vec(p.verts.slice(3*i,3*i+3))
const part=name=>({name,group:'Wolf',bone:'Torso',verts:[],tri:[],uv:[],tex:'Wolf'})
function face(p,idx,uv,rev=false){
 if(rev){idx=idx.slice().reverse();uv=uv.slice().reverse()}
 p.tri.push(idx)
 p.uv.push(...uv.flatMap(([x,y])=>[x/1024,1-y/1024]))
}
function quad(p,a,b,c,d,rev=false,flip=false){
 const v=flip?[b,c,d,a]:[a,b,c,d]
 for(const s of [[0,1,2],[0,2,3]])face(p,s.map(i=>v[i][0]),s.map(i=>v[i][1]),rev)
}
// A symmetric Dirichlet-style angle relaxation on cheek and jaw UVs, anchored around the eyes and nose.
function relax(p){
 const slots=new Map()
 const V=p.tri.map((tri,k)=>tri.map((v,j)=>{
  const [x,y]=p.uv.slice(k*6+2*j,k*6+2*j+2)
  const id=v+':'+x+':'+y
  if(!slots.has(id))slots.set(id,{v,x:x*1024,y:y*1024,u:x*1024,w:y*1024,c:0})
  slots.get(id).c++
  return slots.get(id)
 }))
 const eqs=p.tri.map(([a,b,c])=>{
   const e=point(p,b).sub(point(p,a)),f=point(p,c).sub(point(p,a))
   const A=e.length(),B=f.length(),C=e.clone().sub(f).length(),ar=e.clone().cross(f).length()
   return [C*C,B*B,A*A,ar]
 })
 for(let iter=0;iter<100;iter++){
   for(const v of slots.values())v.dx=v.dy=0
   for(const [k,[a,b,c]] of V.entries()){
    const x=b.x-a.x,y=b.y-a.y,r=c.x-a.x,s=c.y-a.y,det=x*s-y*r
    const [C,B,A,ar]=eqs[k]
    const N=B*(x*x+y*y)+A*(r*r+s*s)-(A+B-C)*(x*r+y*s),D=N/Math.abs(det)/ar
    const w=2*(D-2)/Math.abs(det)/ar/Math.max(1,D*.5)
    let bx=w*(2*B*x-(A+B-C)*r-N*s/det), by=w*(2*B*y-(A+B-C)*s+N*r/det)
    let cx=w*(2*A*r-(A+B-C)*x+N*y/det), cy=w*(2*A*s-(A+B-C)*y-N*x/det)
    b.dx-=bx; b.dy-=by;c.dx-=cx;c.dy-=cy;a.dx+=bx+cx;a.dy+=by+cy
   }
   for(const v of slots.values()){
     if(v.w<480)continue
     const ring=Math.floor(v.v/14),angle=Math.min(v.v%14,14-v.v%14)
     if(angle<3||ring>4)continue
     const f=(ring<=2?1:ring===3?.42:.15),k=140*f*(1-iter*.008)/v.c,b=Math.max(1,Math.hypot(v.dx,v.dy)*k/3)
     v.x=Math.min(585,Math.max(18,v.x+v.dx*k/b+(v.u-v.x)*.02))
     v.y=Math.min(1011,Math.max(489,v.y+v.dy*k/b+(v.w-v.y)*.02))
   }
 }
 p.uv=V.flatMap(row=>row.flatMap(v=>[v.x/1024,v.y/1024]))
}
function finish(p){
 if(p.name==='WolfHead')relax(p)
 const edge=new Set();let vol=0,minUV=Infinity
 for(const [k,[a,b,c]] of p.tri.entries()){
  const A=point(p,a),B=point(p,b),C=point(p,c)
  vol+=A.dot(B.clone().cross(C))/6
  if(B.sub(A).cross(C.sub(A)).length()<1e-6)throw Error(p.name+' zero triangle')
  for(const [i,j] of [[a,b],[b,c],[c,a]]){
    if(edge.has(i+':'+j))throw Error(p.name+' inconsistent '+i+' '+j)
    edge.add(i+':'+j)
  }
  const [x,y,u,v,r,s]=p.uv.slice(k*6,k*6+6)
  const area=(u-x)*(s-y)-(v-y)*(r-x)
  minUV=Math.min(minUV,Math.abs(area)*1024*1024/2)
  if(Math.abs(area)<1e-8)throw Error(p.name+' degenerate uv '+k)
 }
 for(const i of edge)if(!edge.has(i.split(':').reverse().join(':')))throw Error('boundary '+i)
 if(vol<0){
  p.tri.forEach((tri,i)=>{
   tri.reverse();const [a,b,c,d,e,f]=p.uv.slice(i*6,i*6+6)
   p.uv.splice(i*6,6,e,f,c,d,a,b)
  })
 }
 console.log(p.name,p.tri.length,'tris, min area in pixels',minUV.toFixed(2))
 p.uv=p.uv.map(x=>+x.toFixed(7));p.verts=p.verts.map(x=>+x.toFixed(6));out.push(p)
}
const front=[12,12,580,528],back=[12,560,340,315],earL=[370,560,103,145],earR=[490,560,103,145]
const exterior=[610,14,400,654],lining=[610,682,400,329]
const cuts=[[12,890,574,19],[12,923,574,19],[12,956,574,19],[12,989,574,19]]
const xy=([x,y,w,h],u,v)=>[x+u*w,y+v*h]
const art=(x,y)=>xy(front,(x+567)/1134,(y-6)/954)
const place=a=>sum(rot(a,11,21,0),[1.425,3.8,.86])
function head(){
 const p=part('WolfHead')
 // Nested symmetric contours: nape, cheek ruff, brow, eye sockets, whisker pads, nose.
 // The last two values address painted landmarks relative to the centreline.
 const rings=[
 [[0,.29,-.23],[.25,.25,-.25],[.43,.16,-.26],[.51,.01,-.24],[.48,-.17,-.22],[.36,-.24,-.21],[.21,-.29,-.17],[0,-.31,-.14]],
 [[0,.46,.025,0,85],[.31,.385,.013,160,230],[.565,.25,.045,337,342],[.72,.035,.01,490,450],[.658,-.121,.102,445,610],[.592,-.267,.046,344,726],[.354,-.355,.087,192,873],[0,-.448,.22,0,955]],
 [[0,.415,.25,0,245],[.215,.338,.26,124,305],[.395,.212,.25,247,382],[.477,.037,.234,321,465],[.46,-.105,.223,306,549],[.338,-.207,.263,274,743],[.216,-.373,.343,155,850],[0,-.431,.432,0,917]],
 [[0,.155,.39,0,419],[.108,.066,.359,72,505],[.225,-.033,.329,152,533],[.289,-.077,.32,210,567],[.263,-.151,.39,206,649],[.232,-.237,.428,194,756],[.169,-.363,.554,105,829],[0,-.406,.571,0,892]],
 [[0,.047,.55,0,550],[.09,.016,.543,65,568],[.16,-.053,.529,107,613],[.209,-.124,.535,137,663],[.22,-.20,.557,142,721],[.195,-.271,.60,127,771],[.117,-.312,.627,70,809],[0,-.309,.63,0,838]],
 [[0,-.117,.737,0,703],[.05,-.122,.748,33,707],[.096,-.14,.757,60,719],[.11,-.17,.774,71,741],[.105,-.206,.77,67,765],[.083,-.235,.762,52,785],[.05,-.256,.747,32,800],[0,-.267,.744,0,813]]
 ]
 const n=14
 const circles=rings.map((row,k)=>Array.from({length:n},(_,i)=>{
  let [x,y,z,tx,ty]=row[Math.min(i,n-i)],s=i>n/2?-1:1
  const idx=vtx(p,place([s*x,y,z]))
  const a=2*Math.PI*i/n,r=k===0?.285:.49
  return {face:[idx,art(s*tx,ty)],back:[idx,xy(back,.5-r*Math.sin(a),.5-r*Math.cos(a))]}
 }))
 const tip=[vtx(p,place([0,-.181,.803])),art(0,751)]
 const base=[vtx(p,place([0,-.01,-.358])),xy(back,.5,.5)]
 for(let i=0;i<n;++i){
  const j=(i+1)%n
  for(let k=1;k<rings.length;k++){
   const band=k===1?'back':'face',a=circles[k-1],b=circles[k]
   quad(p,a[i][band],a[j][band],b[j][band],b[i][band],false,i>=n/2)
  }
  for(const [row,key,center,reverse] of [[circles[0],'back',base,true],[circles.at(-1),'face',tip,false]]){
   const f=[row[i][key],row[j][key],center]
   face(p,f.map(t=>t[0]),f.map(t=>t[1]),reverse)
  }
 }
 finish(p)
}
function ear(s){
 const p=part(s===1?'WolfEar_L':'WolfEar_R')
 const axes=s===1?earL:earR
 const rim=[
   [.202,.286,.14,152,170],[.33,.532,.055,236,67],[.535,.718,-.07,327,11],
   [.557,.524,.014,368,98],[.538,.225,.124,362,288],[.341,.16,.193,227,249]
 ]
 const arc=[[.08,.64],[.226,.23],[.704,.032],[.952,.35],[.926,.868],[.334,.976]]
 const samples=rim.map(([x,y,z,u,v],i)=>[vtx(p,place([s*x,y,z])),art(s*u,v),xy(axes,s===1?1-arc[i][0]:arc[i][0],arc[i][1])])
 const frontCenter=[vtx(p,place([s*.414,.407,.032])),art(s*278,156)]
 const rearCenter=[vtx(p,place([s*.407,.375,-.171])),xy(axes,s===1?.49:.51,.55)]
 for(let i=0;i<rim.length;i++){
  const a=samples[i],b=samples[(i+1)%rim.length]
  for(const [j,c] of [[1,frontCenter],[2,rearCenter]])
   face(p,[a[0],b[0],c[0]],[a[j],b[j],c[1]],j===1)
 }
 finish(p)
}
function wrap(){
 const p=part('WolfPelt')
 const heights=[2.92,2.4,2.57,2.03,2.4,2.2,2.68]
 const xs=[.775,1.02,1.26,1.54,1.85,2.145,2.34]
 const rows=[0,.185,.37,.659,1]
 const skin=[[],[]]
 for(const side of [0,1]){
  const rect=side?lining:exterior
  for(let j=0;j<5;j++){
   const row=[]
   for(let i=0;i<7;i++){
    const u=i/6,r=Math.abs(u-.5)*2,d=r*r
    const outer=i===6?.19:0,x=xs[i]
    const profile=[
     [x-.113,4.0-.17*d-outer,-.546+.08*d],
     [x-.112,4.257-.134*d-outer,-.107],
     [x-.114,4.186-.062*d-outer,.485-.08*d],
     [x+.003,3.366-.104*d,.886-.104*d-outer],
     [x+.062,heights[i],.988-.114*d-outer],
    ]
    const inner=[
     [0,-.096,.072],[0,-.129,0],[0,-.117,-.04],[-.016,0,-.107],[-.012,.013,-.064]
    ]
    const vv=j===4?1-(heights[i]-2.03)*.254:rows[j]-(j===3?d*.037:0)
    row.push([vtx(p,side?sum(profile[j],inner[j]):profile[j]),xy(rect,side?1-u:u,vv)])
   }
   skin[side].push(row)
  }
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
   const a=skin[side][j],b=skin[side][j+1]
   quad(p,a[i],a[i+1],b[i+1],b[i],!!side,i>=3)
  }
 }
 const rim=f=>[f[0],f.map(r=>r[6]),f[4].slice().reverse(),f.map(r=>r[0]).reverse()]
 const r=skin.map(rim)
 for(let e=0;e<4;e++){
  const a=r[0][e],b=r[1][e],ds=[0]
  for(let i=1;i<a.length;i++)ds.push(ds.at(-1)+point(p,a[i][0]).distanceTo(point(p,a[i-1][0])))
  const q=(j,k)=>[r[j][e][k][0],xy(cuts[e],1-ds[k]/ds.at(-1),j)]
  for(let i=0;i<a.length-1;i++)quad(p,q(0,i),q(1,i),q(1,i+1),q(0,i+1))
 }
 finish(p)
}
async function bake(){
 const from=await source(path.join(__dirname,'wolf-art.png'),[1254,1254])
 const fur=await source(path.join(__dirname,'Fur-paint.png'),[1254,1254])
 const a=atlas(1024,[94,74,63])
 const grey=([r,g,b])=>[r*.939,g*.98,b*1.04]
 a.patch(front,(u,v)=>grey(from(60+u*1134,6+v*954)))
 a.patch(back,(u,v)=>grey(fur(100+(1-u)*548,200+v*513)))
 a.patch(earL,(u,v)=>grey(from(10+(1-u)*140,120+v*220)))
 a.patch(earR,(u,v)=>grey(from(1244-u*140,120+v*220)))
 a.patch(exterior,(u,v)=>grey(lerp(fur(201+u*652,v*1094),from(226+802*u,898+(v-.602)*848),ramp(v,.58,.77))))
 a.patch(lining,(u,v)=>shade(grey(fur(269+(1-u)*553,v*1087)),.72))
 cuts.forEach((r,i)=>a.patch(r,(u,v)=>shade(grey(fur(253+v*53+i*149,(1-u)*1098)),.78)))
 await a.image().png().toFile(path.join(__dirname,'../Wolf.png'))
}
head();ear(1);ear(-1);wrap()
console.log('Total',out.reduce((t,p)=>t+p.tri.length,0))
fs.writeFileSync(path.join(__dirname,'wolf.json'),JSON.stringify(out))


bake().catch(e=>{console.error(e);process.exitCode=1})
