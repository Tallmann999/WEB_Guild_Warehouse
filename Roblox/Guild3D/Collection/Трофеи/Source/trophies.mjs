// Coordinates are taken on 380-unit quadrants of the artwork. +Z faces the viewer.
const {sin,cos,abs,PI,max,min,hypot,exp}=Math,tau=PI*2
const sat=v=>max(0,min(1,v))
function ramp(x,l,h){const s=sat((x-l)/(h-l));return s*s*(3-2*s)}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
import * as blue from './blue-scales.mjs'
import * as second from './second.mjs'
import * as sixth from './sixth.mjs'
import * as fifth from './fifth.mjs'
import * as fourth from './fourth.mjs'
import * as third from './third.mjs'
export function sculpt(id,api){
 if(id===82)return blue.sculpt(id,api)
 if(sixth.ids.includes(id))return sixth.sculpt(id,api)
 if(fifth.ids.includes(id))return fifth.sculpt(id,api)
 if(id>=59&&id<=63)return fourth.sculpt(id,api)
 if(id>=54&&id<=58)return third.sculpt(id,api)
 if(id>=49&&id<=53)return second.sculpt(id,api,tessellate)
 const {T,shell,seq,tube,oval,torus,parts,P,F}=api
 // Bend an elliptical loop around the shaft, retaining its own circumferential coordinates.
 function rope(index,x,y,rx,rz,r,dy,bow,n,s){
  torus(y,x,0,rx,rz,r,'rope',n,s)
  const part=parts.at(-1)
  part.name='Cord_'+index;part.band=index;part.surface=[]
  for(let i=0;i<n;i++)for(let j=0;j<s;j++){
   const a=tau*i/n,b=tau*j/s,p=P[part.start+i*s+j]
   p.y-=dy*cos(a)+bow*sin(a)
   part.surface.push([cos(a),sin(a),sin(b),cos(b)])
  }
 }
 if(id===0||id===2){
  // The cut planes turn along the crescent. Last sections track the uneven break.
  const claw=id===0
  let rows=claw?[
   [195,13,201,11,3],[194,26,214,25,8],[192,46,228,41,12],
   [190,66,241,61,17],[186,90,251,82,21],[181,110,257,100,24],
   [174,130,263,124,27],[166,150,266,152,29],[157,167,264,181,31],
   [150,180,261,209,32],[140,194,255,234,32],[133,208,248,255,31],
   [128,221,240,279,30],[120,234,230,301,28],[114,241,222,314,26],[111,257,211,329,21]]:
   [[126,18,128,14,3],[149,30,156,13,8],[168,47,190,20,12],[181,67,224,37,15],
    [189,98,253,67,18],[191,126,272,112,21],[185,160,273,156,23],
    [167,196,261,215,25],[151,213,250,244,26],[135,231,236,268,25],
    [128,238,222,295,23],[120,244,209,320,22],[111,261,200,337,17]]
  shell(claw?'Claw':'Fang',rows.map(([xl,yl,xr,yr,d],j)=>seq(20,i=>{
   const a=tau*i/20,v=sin(a),end=ramp(j,rows.length-4,rows.length-1),u=.5+.5*cos(a)*(1+.18*end*v*v)
   const chip=end*(7.5*sin(5*a)+6*cos(6*a)-4*cos(4*a)+6*sin(2*a)),keel=1+.09*cos(5*a+j*.13)+.04*sin(8*a)
   return [xl+u*(xr-xl)-.48*chip,yl+u*(yr-yl)+chip,d*v*keel]
  })),claw?'horn':'ivory',claw?[195,9,0]:[120,17,0],claw?[164,287,0]:[169,292,0])
  if(claw){
   rope(1,202,208,52,33,11.5,36,9,18,5)
   rope(2,191,230,55,33,11.5,46,6,18,5)
  }else{
   rope(1,205,222,45,26,9,26,1,16,5)
   rope(2,196,237,46,26,9,30,1,16,5)
   rope(3,185,252,45,26,9,33,1,16,5)
  }
 }else if(id===1){
  // Five curved vanes. The primary feathers have a raised rachis and paired notches.
  const plumes=[
   [167,253,1,99,117,-9,24,-13],[216,253,-4,288,131,-13,23,9],
   [184,253,0,110,35,3,33,6],[203,251,0,274,52,2,31,9],[192,250,10,175,13,15,37,25]]
  for(let [k,[x,y,z,tx,ty,tz,w,bend]] of plumes.entries()){
   const major=k>=2,m=major?14:8
   const cross=major?[[1,0],[.22,.7],[0,1.35],[-1,0],[-.13,-1],[.5,-.51]]:[[1,0],[0,1],[-1,0],[-.25,-1],[.5,-.4]]
   const surface=[]
   const rings=seq(m,j=>cross.map(([u,h])=>{
    let t=(j+1)/(m+1)
    const saw=abs(u)===1&&j%2&&j<m-1
    if(saw)t+=.46/(m+1)
    const b=sin(t*PI),wide=w*pow(b,.68)*(saw?.78:1)
    let X=x+t*(tx-x)+bend*b,Y=y+(ty-y)*t
    let shear=(tx-x+bend*PI*cos(t*PI))/(y-ty)
    surface.push([t,u,h])
    return [X+u*wide,Y+u*wide*shear*.55,z+(tz-z)*t+4*b+4.4*h*b]
   }))
   shell('Plume_'+k,rings,'vane',[x,y,z],[tx,ty,tz])
   Object.assign(parts.at(-1),{pen:k,surface:[...surface,[0,0,0],[1,0,0]]})
  }
  for(const [j,x] of [167,192,214].entries()){
   const y=[346,361,342][j],a=192+(x-192)*.51
   tube('Quill_'+j,[[a,231,3,6],[a,278,2,8],[x,y-6,1,7],[x,y,1,4]],5,'quill')
   parts.at(-1).base=[x,a,y]
  }
  for(let i=0;i<3;i++)rope(i,192,246+i*15,35-i*1.6,17-i,8.6,-4+i,1,9,4)
 }else if(id===4||id===5)carve(id,api)
 else throw Error('Unknown trophy '+id)
}
const pow=Math.pow


// Split inner edges, preserving the silhouette, holes and all matching boundary vertices.
function tessellate(T,loops,extra){
 const pts=loops.flat().map(p=>new T.Vector2(...p)),rings=[]
 let start=0
 for(const l of loops){rings.push(pts.slice(start,start+l.length));start+=l.length}
 const tris=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1))
 const dist=(i,j)=>pts[i].distanceToSquared(pts[j])
 const area=(i,j,k)=> (pts[j].x-pts[i].x)*(pts[k].y-pts[i].y)-(pts[j].y-pts[i].y)*(pts[k].x-pts[i].x)
 function orient(i,j,k){return area(i,j,k)>0?[i,j,k]:[j,i,k]}
 function shared(){
  const m=new Map(),edges=[]
  tris.forEach((f,n)=>f.forEach((a,i)=>{
   let b=f[(i+1)%3],c=f[(i+2)%3],rev=m.get(1000*b+a)
   if(rev)edges.push([a,b,c,n,...rev])
   else m.set(1000*a+b,[c,n])
  }))
  return edges
 }
 for(let step=0;step<=extra;step++){
  // Prefer compact internal triangles over the fans from ear clipping.
  for(let pass=0;pass<14;pass++){
   const busy=new Set()
   for(let [a,b,c,j,d,k] of shared()){
    if(busy.has(j)||busy.has(k)||dist(c,d)>=dist(a,b)*.96||area(c,d,b)<=.01||area(d,c,a)<=.01)continue
    tris[j]=[c,d,b];tris[k]=[d,c,a];busy.add(j);busy.add(k)
   }
   if(!busy.size)break
  }
  if(step===extra)break
  const quality=([a,b,c,j,d])=>min(abs(area(a,b,c)),abs(area(a,b,d)))*dist(a,b)
  const [a,b,c,j,d,k]=shared().sort((f,g)=>quality(g)-quality(f))[0]
  const u=pts.push(pts[a].clone().lerp(pts[b],.5))-1
  tris[j]=orient(a,u,c);tris[k]=orient(a,u,d)
  tris.push(orient(b,u,c),orient(b,u,d))
 }
 return {pts,tris}
}
const wingDepth=(x,y)=>-14+30*sin((y-10)*PI/363)+.042*(x-180)-.00145*(x-149-.27*y)**2
function carve(id,{T,seq,P,F,parts,tube,oval}){
 const bone=id===4
 const shape=bone?[
 [226,9],[248,21],[268,29],[287,52],[297,79],[315,109],[321,153],[307,181],[306,202],[319,264],[299,290],[290,319],[273,344],[265,315],[245,295],[231,311],[213,289],[187,298],[175,274],[156,269],[135,282],[137,251],[126,231],[108,223],[91,235],[81,214],[56,202],[60,173],[56,151],[78,117],[88,139],[99,146],[119,132],[126,108],[147,105],[160,85],[151,60],[179,41],[188,28],[207,24]]:
 [[156,13],[171,17],[192,31],[215,54],[239,89],[259,130],[274,177],[285,222],[290,271],[286,306],[278,334],[267,350],[254,352],[235,338],[223,325],[216,314],[202,308],[195,300],[186,298],[178,282],[167,260],[159,264],[153,250],[145,257],[137,233],[139,204],[129,204],[124,177],[118,184],[114,162],[116,133],[111,135],[117,97],[126,84],[129,60],[135,34],[145,20]]
 const holes=bone?[
  seq(20,i=>{const a=-tau*i/20;return [221+45*cos(a)+6*sin(a*2),175+44*sin(a)-6*cos(a)]}),
  [[258,250],[264,259],[274,254],[282,242],[289,260],[298,255],[298,225],[291,202],[280,206],[265,226]]]:[]
 const outline=shape.length,n=holes.flat().length
 const inner=bone?20*4+10*3+2:0
 const extra=(bone?502:287)-outline*3-n-inner
 const begin=F.length,start=P.length
 const vertex=(x,y,z)=>P.push(new T.Vector3(x,-y,z))-1
 const hull=shape.map(([x,y])=>vertex(x+(bone?.012*(x-200):0),y+(bone?.012*(y-175):0),bone?1.5*sin(x*.05)+1.5*cos(y*.05):wingDepth(x,y)))
 function bridge(a,b){
  for(let j=0;j<a.length;j++){
   const k=(j+1)%a.length
   F.push([a[j],a[k],b[j]],[a[k],b[k],b[j]])
  }
 }
 for(const front of [true,false]){
  const loops=front?[shape,...holes]:[shape]
  const {pts,tris}=tessellate(T,loops,front?Math.ceil(extra*.58):extra-Math.ceil(extra*.58))
  const side=front?1:-1
  const indices=pts.map(({x,y},i)=>{
   const rim=i<outline
   let z=wingDepth(x,y)+side*(rim?1:2.6)
   if(bone){
    const dome=exp(-(((x-216)/115)**2+((y-159)/136)**2))
    const socket=exp(-(((hypot(x-221,y-175)-49)/14)**2))
    const arch=exp(-(((x-161)/32)**2+((y-189)/55)**2))
    const recess=exp(-(((x-183)/68)**2+((y-130)/34)**2))
    z=side*(rim?9+4*sin(x*.08):16+25*dome+2*sin(.11*x+.06*y)+2*cos(y*.09)+(front?9*socket+6*arch:-19*recess))
   }
   return vertex(x,y,z)
  })
  for(let [a,b,c] of tris)F.push((front?[c,b,a]:[a,b,c]).map(i=>indices[i]))
  const edge=indices.slice(0,outline)
  if(front)bridge(edge,hull)
  else bridge(hull,edge)
  if(front&&bone){
   let index=outline
   for(const [j,loop] of holes.entries()){
    let prev=indices.slice(index,index+loop.length)
    index+=loop.length
    const steps=j?[[.87,26],[.73,6],[.48,-4]]:[[.93,42],[.83,24],[.69,5],[.45,-10]]
    const cx=j?281:221,cy=j?231:175
    for(const [r,z] of steps){
     const layer=loop.map(([x,y],k)=>vertex(cx+(x-cx)*r-(j?0:10)*(1-r),cy+(y-cy)*r-4*(1-r),z+sin(k*2)*1.6))
     bridge(prev,layer);prev=layer
    }
    const center=vertex(cx-(j?0:10),cy-5,j?-8:-15)
    for(let i=0;i<prev.length;i++)F.push([prev[i],prev[(i+1)%prev.length],center])
   }
  }
 }
 parts.push({begin,start,end:P.length,count:F.length-begin,mat:bone?'bone':'wing',name:bone?'Skull':'Membrane'})
 if(!bone){
  const paths=[
   [[149,24],[167,22],[195,41],[222,74],[242,113],[258,154],[272,198],[280,245],[282,273],[279,301],[272,328],[265,341],[257,348]],
   [[155,29],[157,60],[158,97],[155,126],[151,159],[145,196],[141,215],[145,246]],
   [[160,29],[177,67],[187,116],[192,162],[190,204],[184,236],[179,258],[177,277]],
   [[163,29],[192,73],[209,125],[225,186],[233,236],[233,280],[226,324]]]
  paths.forEach((path,j)=>{
   tube('Rib_'+j,path.map(([x,y],i)=>[x,y,wingDepth(x,y)+(j?1.9:0),j?3-i*.23:5.7-i*.15]),j?4:6,j?'vein':'rim')
  })
  oval('Amber',155,29,wingDepth(155,29)+3,13,13,9,9,5,'amber')
 }
}


// Texture different parts separately. Sample the painted face and rear without
// projecting the band onto the horn or the eye socket through the back wall.
export function paint(id,part,x,y,z,nx,ny,nz,color,local){
 if(id===82)return blue.paint(id,part,x,y,z,nx,ny,nz,color,local)
 if(sixth.ids.includes(id))return sixth.paint(id,part,x,y,z,nx,ny,nz,color,local)
 if(fifth.ids.includes(id))return fifth.paint(id,part,x,y,z,nx,ny,nz,color,local)
 if(id>=59&&id<=63)return fourth.paint(id,part,x,y,z,nx,ny,nz,color,local)
 if(id>=54&&id<=58)return third.paint(id,part,x,y,z,nx,ny,nz,color,local)
 if(id>=49&&id<=53)return second.paint(id,part,x,y,z,nx,ny,nz,color,local)
 const K=167.5/380,col=(v,u,h)=>color(v,u*K,h*K)
 const side=nx<0?2:3,profile=ramp(abs(nx)-abs(nz),.1,.69)
 const pair=(x,y,t)=>mix(col(0,x,y),col(1,380-x,y),t)
 const rear=ramp(-z,-8,8)
 if(part.mat==='rope'){
  let [u,v,b,h]=local
  let X,Y
  const wave=sin((u*11+v*5)*PI+b*2.7+part.band)
  if(id===1){
   X=192+u*29;Y=252+u*u*5-b*4
  }else if(id===0){
   X=199+u*46;Y=228+26*u-9*u*u-b*6
  }else{
   X=205+u*39;Y=230+u*30-b*5
  }
  const shade=.87+.11*wave+.23*h-.31*abs(b)
  const c=mix(col(0,X,Y),id===1?[189,138,76]:[154,105,66],.24)
  return [c.map(q=>q*shade),.71]
 }
 if(part.mat==='horn'||part.mat==='ivory'){
  const claw=id===0
  let X=claw?198:207,t=x-X
  const band=claw?219+.62*t:235+.72*t
  const clean=ramp(abs(y-band),9,22)
  const f=pair(x,y,rear)
  const safe=pair(X+min(38,max(-29,t))*.74,claw?150+.48*t+.7*(y-band):155+.18*t+.8*(y-band),rear)
  const s=col(side,190+z*(side===2?.82:-.82),y)
  let c=mix(mix(safe,f,.8),mix(f,s,profile*.87),clean)
  const foot=claw?y-292-.75*(x-164):y-291-1.09*(x-166)
  if(foot>-21){
   const cut=col(0,(claw?159:167)+z*.59,claw?283+.2*t:280+.18*t)
   c=mix(c,cut,.7*ramp(foot,-18,0))
  }
  return [c,claw?.62:.47]
 }
 if(part.mat==='vane'){
  const [t,u,h]=local,k=part.pen
  // Follow the painted shaft, including its bow, on each face.
  const [X,Y,tx,ty,bend,w]=[[153,218,101,119,-7,14],[226,215,284,134,9,13],[184,233,111,35,-1,26],[207,233,273,54,9,24],[197,233,176,14,24,29]][k]
  const b=sin(PI*t),wide=w*pow(b,.68),sh=X+(tx-X)*t+b*bend
  const A=sh+u*wide,B=Y+(ty-Y)*t+u*wide*(tx-X+bend*PI*cos(t))/(Y-ty)*.47
  const blend=ramp(-nz,-.12,.12)
  let c=pair(A,B,blend)
  const vane=col(0,200+u*25,197-142*t+u*5)
  c=mix(c,vane,(k<2?.53:.22)+.21*ramp(1-t,.68,.95))
  if(c[0]>c[2]*1.09)c=col(0,193+u*19,205-t*158)
  const rachis=1-ramp(abs(u),.01,.07)
  const threads=.055*sin(t*136+u*13)
  c=mix(c,[155,130,103],rachis*(k>1?.68:.27))
  return [c.map(v=>v*(.74+.21*t+.1*h+threads)),.65]
 }
 if(part.mat==='quill'){
  let [X,A,B]=part.base
  const t=sat((y-287)/(B-287)),U=x-(A+(X-A)*sat((y-278)/(B-278)))
  return [col(0,192+min(5,max(-5,U*.64)),298+t*52),.6]
 }
 if(part.mat==='bone'){
  const eye=hypot((x-221)/45,(y-175)/44),nose=hypot((x-281)/23,(y-231)/32)
  const recess=min(eye,nose)<1.02&&z>-17
  const blend=recess?0:ramp(-z,-9,9)
  let c=pair(x,y,blend)
  let flank=col(side,190+z*(side===2?1:-1)*.92,y)
  if(!recess)c=mix(c,flank,.77*profile)
  if(recess)c=c.map(q=>q*(.49+.51*ramp(z,-12,32)))
  return [c,.68]
 }
 if(part.mat==='amber'){
  return [col(0,155+.91*(x-155),29+.91*(y-29)),.24]
 }
 const rearWing=ramp(wingDepth(x,y)-z,-.95,.95)
 const c=pair(x,y,rearWing)
 if(part.mat==='vein'||part.mat==='rim'){
  const thread=col(0,258+3*sin(y*.11),143+6*cos(y*.065))
  return [mix(mix(c,thread,.26),[117,64,23],.45),.48]
 }
 const edge=col(side,190+z*(side===2?.7:-.7),y)
 return [mix(c,edge,profile*.57),.58]
}
