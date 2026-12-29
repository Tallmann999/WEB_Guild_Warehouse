'use strict'
const path=require('node:path')
const {T,atlas,jpg,at,curve,vec,sub,sum,rot,source,lerp,shade,ramp,smooth,clamp,mix,D,tau}=require('../lib/mesh.cjs')
const {sin,cos,hypot,sqrt,min,max,abs,atan2,PI,exp,pow,round}=Math
const base=name=>source(path.join(__dirname,'../../../art/orbit-pair',name+'.png'),[1254,1254])

module.exports=async function worker(ctx){
 const {m:model,s,src}=ctx,read=await base('bee'),tex=atlas()
 const queen=s.id==='queen',ember=s.id==='ember',arrow=s.id==='arrow',bumble=s.id==='bumble',barrel=s.id==='barrel'
 const swift=s.body==='swift',heavy=s.body==='heavy'
 const light=atlas(1024,[0,0,0])
 const face=[8,8,548,408],fur=[570,8,446,408],wing=[8,431,420,206],basket=[443,431,573,206],floor=[8,651,190,190],pollen=[212,651,190,190],paw=[416,651,600,190],wicker=[8,855,380,160],tail=[402,855,98,160]
 tex.patch(face,(u,v)=>{
  const a=(u-.5)*tau,b=(.5-v)*PI,X=sin(a)*cos(b),Y=sin(b),Z=cos(a)*cos(b)
  const x=225+89*X,y=312-79*Y
  const portrait=read(x,y)
  
  const honey=read(626+X*69+Z*7,780-Y*34)
  const crown=read(620+X*54,768+36*Z)
  let c=lerp(honey,crown,ramp(Y,.21,.97))
  if(Y<-.34)c=lerp(c,read(945+X*37,355+8*Z),ramp(-Y,.34,.9))
  const mask=ramp(Z,.045,.34)*(1-ramp(Y,.80,.99)*ramp(abs(X),.07,.20))*(1-ramp(-Y,.87,1))
  c=lerp(c,portrait,mask)
  const dark=1-.23*ramp(-Y,.63,1)-.14*ramp(-Z,.25,.95)
  if(ember||bumble){
   const cap=max(ramp(Y,.52,.78),ramp(Z,.7,.24))
   c=lerp(c,ember?[73,23,71]:[68,33,24],cap*.85)
  }
  return shade(c,dark)
 })

 // Cylindrical pattern around the abdomen. Reuse the front view only for the face.
 const sample=(u,v)=>{
  const a=(u-.5)*tau,k=cos(a),edge=abs(k)
  const fuzz=sin(301*u+5*sin(5*v))+sin(132*u+2*sin(12*v))*.53
  let c
  if(arrow){
   const x=626+k*mix(7,48,ramp(v,0,.65))
   c=src(x,486-177*v)
  }else if(barrel){
   c=src(632+k*mix(14,72,ramp(v,0,.44)),423-179*v-7*k*k)
  }else if(bumble){
   const q=v+.009*fuzz
   const cocoa=src(630+62*k,393-60*v)
   c=lerp([250,213,167],cocoa,ramp(q,.16,.22))
   c=lerp(c,src(626+55*k,271+5*sin(9*a)),ramp(q,.55,.63))
   c=lerp(c,cocoa,ramp(q,.8,.86))
  }else if(ember){
   const x=629+35*k
   c=src(x,486-170*v)
   c=lerp([255,220,68],c,ramp(v,.08,.23))
  }else{
   const y=495-172*v-6*k*k
   c=src(630+66*k,y)
   if(sin(a)<0)c=src(586+9*k,y)
  }
  return shade(c,(.91+.067*fuzz)*(.79+.21*sin(a))*(1-.38*ramp(v,.8,.95)))
 }
 tex.patch(fur,sample)
 if(ember)light.patch(fur,(u,v)=>shade([255,164,29],1-ramp(v,.12,.27)))
 const veins=[[0,647,836,840],[.10,671,832,861],[.25,701,827,888],[.45,738,826,911],[.63,774,832,922],[.82,807,850,919],[.94,826,871,909],[1,831,891,892]]
 tex.patch(wing,(u,v)=>{
  const [x,hi,lo]=curve(veins,u)
  const col=read(x,mix(hi,lo,v))
  const line=max(ramp(abs(v-.5),.44,.494),ramp(u,.965,.997))
  return lerp(lerp(col,arrow?[46,199,255]:[116,163,255],.29),[255,224,174],line*.94)
 })

 // Map the front stamp once and keep a plain band for a family colour.
 const [xc,yc,rxBucket,hBucket]=arrow?[218,371,39,56]:barrel?[226,447,52,66]:queen?[224,412,49,71]:[226,477,48,62]
 tex.patch(basket,(u,v)=>{
  const a=tau*(u-.5),x=sin(a)*rxBucket*(1-v*.19)
  const c=src(xc+x,yc+hBucket*v)
  return lerp(src(xc+rxBucket*.62,yc+hBucket*v),c,ramp(cos(a),0,.45))
 })
 tex.patch(floor,(u,v)=>read(1031+(u-.5)*103,867+(v-.5)*80))
 tex.patch(pollen,(u,v)=>{
  const x=u-.5,y=v-.5,k=sin(u*10+v*5)
  return shade(read(228+x*70,470+14*y+5*abs(x)+k*1.6),.84+.27*max(0,1-2*hypot(x,y)))
 })
 tex.patch(paw,(u,v)=>{
  const c=read(149+27*v+4*sin(u*tau),384+35*v-5*sin(u*tau))
  return shade(c,.78+.53*max(0,sin(u*PI)))
 })
 tex.patch(wicker,(u,v)=>shade(read(216+16*v,427+sin(u*tau)*1.5),.47+.58*sin(u*PI)))

 const metal=[517,855,181,160],gem=[720,854,287,160]
 tex.patch(metal,(u,v)=>shade(lerp([199,81,12],[255,236,117],1-v),1+.2*cos(u*8*PI)))
 tex.patch(gem,(u,v)=>ember?src(123+23*u,368+23*v):queen?lerp([255,53,87],[156,0,39],v):lerp([205,76,11],[255,219,65],1-v))
 if(ember)light.patch(gem,()=>[255,160,20])
 tex.patch(tail,(u,v)=>shade([62,29,25],1.3-.45*v))
 const baseMap=model.texture(s.id+' UV0',await jpg(tex,s.texture,94))
 model.materials.push({name:'Velvet and wicker',pbrMetallicRoughness:{baseColorTexture:baseMap,metallicFactor:0,roughnessFactor:.83}})
 model.materials.push({name:'Iridescent membranes',doubleSided:true,alphaMode:'BLEND',pbrMetallicRoughness:{baseColorTexture:baseMap,baseColorFactor:[1,1,1,.82],metallicFactor:.04,roughnessFactor:.37}})
 if(ember){model.materials[0].emissiveTexture=model.texture('Lanterns',await jpg(light,128));model.materials[0].emissiveFactor=[.95,.79,.43]}
 const g=ctx.g,w=model.geometry(1),root=model.bone('Hover',[0,0,0])
 const clip=model.clip('Courier_hover',s.duration)
 const pulse=(t,n=1,shift=0)=>sin(t*tau*n+shift)-sin(shift)
 clip(root,t=>[0,4.4*pulse(t,2),1.2*pulse(t,1)],40,'translation')
 clip(root,t=>[1.4*pulse(t,2),2.1*pulse(t),1.8*pulse(t)],40)
 const neck=model.bone('Head',[0,17,60],root)
 clip(neck,t=>[2.2*pulse(t,2,.61),3.7*pulse(t,1),2.4*pulse(t,1,.4)])
 g.section('Head')
 const [rx,ry,rz]=s.headRadius
 g.loft(queen?14:16,6,(u,v)=>{
  const a=(u-.5)*tau,b=(v-.5)*PI,X=sin(a)*cos(b),Y=sin(b),Z=cos(a)*cos(b)
  const muzzle=max(0,Z)**4*6,eyes=exp(-(((abs(X)-.43)/.23)**2+((Y-.12)/.28)**2))*max(0,Z)*6
  return g.vertex(sum(s.head,[X*rx*(1-.055*Y),Y*ry,Z*rz+muzzle+eyes]),at(face,u,1-v),neck)
 })
 g.section('Thorax and abdomen')
 const rings=s.profile
 g.loft(12,6,(u,v,j)=>{
  const [z,r]=rings[j],a=(u-.5)*tau
  return g.vertex([r*cos(a),r*.94*sin(a)-6,z],at(fur,u,v),root)
 })
 const endZ=rings[0][0]
 g.section('Sting')
 for(let i=0;i<8;i++){
  const p=u=>g.vertex([14*cos(tau*u),-6+13*sin(tau*u),endZ+7],at(ember?gem:tail,u,0))
  g.tri(p((i+1)/8),p(i/8),g.vertex([0,-11,endZ-(bumble?6:23)],at(ember?gem:tail,(i+.5)/8,1)))
 }
 function jewel(p,size,rect,joint,n=6,m=2){
  g.loft(n,m,(u,t)=>{
   const a=tau*(u-.5),b=(t-.5)*PI
   return g.vertex(sum(p,[size[0]*sin(a)*cos(b),size[1]*sin(b),size[2]*cos(a)*cos(b)]),at(rect,u,1-t),joint)
  })
 }
 if(heavy||ember){
  g.section(ember?'Lanterns':'Pollen packs')
  for(const d of [-1,1]){
   const r=barrel?29:19
   jewel([d*(ember?82:barrel?111:101),0,-52],[r,r*1.1,r],queen?metal:gem,root)
  }
 }
 if(queen){
  g.section('Crown')
  g.grid(12,1,(u,t,i)=>{
   const a=(u-.5)*tau,r=t?34:24
   const y=t?(i%4===2?151:i%4===0?122:128):88
   return g.vertex([r*sin(a),y,85+r*cos(a)],at(metal,u,1-t),neck)
  })
  model.materials[0].doubleSided=true
  jewel([0,119,116],[11,14,9],gem,neck,6,2)
 }
 if(arrow){
  w.section('Tail fins')
  for(const d of [-1,1])w.loft(3,4,(u,t)=>{
    const x=(u-.5)*42*sin(t*PI)
    return w.vertex([d*(12+43*t)+x,-7+10*t+4*sin(PI*u),-166-t*88],at(wing,t,u),root)
  })
 }
 // parallel-transport rings along curved antennae, legs and pail handle
 function tube(rows,axis,area,bone,end=true,orient=0){
  let N=vec(axis),last=rows.length-1,pts=rows.map(k=>vec(k.slice(0,3)))
  const rowsId=[]
  for(let j=0;j<=last-(end?1:0);j++){
   const tang=pts[min(last,j+1)].clone().sub(pts[max(0,j-1)]).normalize()
   N=N.clone().addScaledVector(tang,-N.dot(tang)).normalize()
   const B=tang.clone().cross(N),ring=[]
   for(let i=0;i<=4;i++){
    const a=PI*.5*i+orient,r=rows[j][3]
    const pt=pts[j].clone().addScaledVector(N,r*cos(a)).addScaledVector(B,r*sin(a))
    ring.push(g.vertex(pt.toArray(),at(area,i/4,j/last),bone))
    if(i>0&&j){const prev=rowsId[j-1];g.tri(prev[i-1],prev[i],ring[i-1]);g.tri(ring[i-1],prev[i],ring[i])}
   }
   rowsId.push(ring)
  }
  if(end){
   const ring=rowsId.at(-1),tip=g.vertex(pts.at(-1).toArray(),at(area,.5,1),bone)
   for(let i=0;i<4;i++)g.tri(ring[i],ring[i+1],tip)
  }
 }
 const arms=model.bone('Both_hands',s.gripPivot,root),pail=model.bone('Pail_swing',s.handlePivot,arms)
 clip(arms,t=>[5*pulse(t,2,.25),0,1.8*pulse(t,1,.21)],40)
 clip(pail,t=>[-7*pulse(t,2,-.33),0,0],40)
 const sides=[-1,1]
 for(const d of sides){
  const suffix=d<0?'_L':'_R'
  const mirror=path=>path.map(([x,...t])=>[d*x,...t])
  const ant=model.bone('Antenna'+suffix,[17*d,80,113],neck)
  clip(ant,t=>[7*pulse(t,2,.73),3*d*pulse(t,3),4.6*pulse(t,2,.2*d)],36)
  g.section('Antennae')
  tube(mirror([[15,83,114,4.5],[21,118,123,4.5],[41,145,131,5.6],[60,153,140,8],[77,151,145,9],[84,145,148,0]]),[0,0,-1],paw,ant,true,.76)
  g.section('Grasp')
  tube(mirror([[63,-31,51,13],[71,-54,66,17],[53,-77,89,14],[37,-96,108,13],[23,-109,118,9],[19,-110,121,0]]),[0,0,-1],paw,arms,true,.75)
  const feet=[
   [[61,-39,19,12],[71,-71,9,10],[64,-83,-3,11],[69,-99,-14,13],[78,-113,-27,10],[83,-118,-34,0]],
   [[71,-28,-26,13],[78,-54,-46,10],[91,-66,-63,11],[97,-81,-77,14],[102,-93,-89,10],[103,-98,-98,0]]
  ]
  for(let j=0;j<2;j++){
   const trail=mirror(feet[j]),bone=model.bone((j?'Rear':'Middle')+'_leg'+suffix,trail[0].slice(0,3),root)
   clip(bone,t=>[(j?13:10)*pulse(t,2,j*PI+d*.51),d*4*pulse(t,1),d*5*pulse(t,2,.7*j)],42)
   g.section('Feet')
   tube(trail,[0,0,1],paw,bone,true,.68)
  }
  for(let j=0;j<2;j++){
   const base=[d*(j?45:39),j?54:63,j?-8:19]
   const bone=model.bone((j?'Hindwing':'Forewing')+suffix,base,root)
   const tip=j?[d*122,42,-142]:[d*(swift?161:148),126,swift?-142:-111]
   const edge=j?[-d*24,23,-12]:[-d*18,27,21]
   w.section('Wings')
   w.loft(2,5,(u,v)=>{
    const bell=pow(sin(v*PI),.64)*(.63+.71*v),b=(1-2*u)*bell
    const p=base.map((k,i)=>k+v*tip[i]+b*edge[i])
    p[1]+=bell*12+sin(PI*u)*6*bell
    return w.vertex(p,at(wing,v,u),bone)
   },d<0)
   clip(bone,t=>{
    const a=t*tau*s.wingBeats,ph=j?.34:0
    return [(j?8:11)*(sin(a-ph)+sin(ph)),d*7*sin(a),d*(j?22:31)*(cos(a-ph)-cos(ph))]
   },s.wingBeats*10)
  }
 }
 g.section('Bucket handle')
 const handle=[]
 for(let i=0;i<=8;i++){
  const a=PI*i/8
  handle.push([51*cos(a),-142+51*sin(a),112,5.6])
 }
 tube(handle,[0,0,1],wicker,pail,false,.78)
 g.section('Basket')
 const levels=[[-215,0],[-212,31],[-196,46],[-160,51],[-150,s.pailRadius],[-142,52],[-135,39],[-120,0]]
 g.loft(10,6,(u,v,i)=>{
  const [y,r]=levels[i],a=tau*(u-.5)
  return g.vertex([r*sin(a),y,112+r*cos(a)],at(basket,u,1-clamp((y+213)/71)),pail)
 })
 // Give horizontal faces separate planar UV islands; preserve shared positions.
 const remap=new Map()
 for(let k=g.indices.length-360;k<g.indices.length;k+=3){
  const ids=g.indices.slice(k,k+3),ys=ids.map(i=>g.p[3*i+1])
  const area=max(...ys)<-2.105?floor:min(...ys)>-1.43?pollen:null
  if(!area)continue
  ids.forEach((v,i)=>{
   const key=v+'@'+area[0],r=area===floor?64:112
   if(!remap.has(key)){
    const p=g.p.slice(v*3,v*3+3).map(x=>x/s.scale)
    remap.set(key,g.vertex(p,at(area,.5+p[0]/r,.5+(p[2]-112)/r),pail))
   }
   g.indices[k+i]=remap.get(key)
  })
 }
 g.section('Pollen')
 for(let [x,z,r] of [[-18,109,14],[7,120,14],[23,105,11]]){
  const top=g.vertex([x,-111,z],at(pollen,.54,.42),pail)
  for(let i=0;i<6;i++){
   const pt=a=>g.vertex([x+r*sin(a),-129,z+r*cos(a)],at(pollen,.54+.23*sin(a),.44+.25*cos(a)),pail)
   g.tri(pt(tau*i/6),pt(tau*(i+1)/6),top)
  }
 }
 ctx.bake=async()=>model.save()
}