'use strict'
const path=require('node:path')
const {T,atlas,jpg,at,curve,vec,sub,sum,rot,source,lerp,shade,ramp,smooth,clamp,mix,D,tau}=require('../lib/mesh.cjs')
const {sin,cos,hypot,sqrt,min,max,abs,atan2,PI,exp,pow,round}=Math
const base=name=>source(path.join(__dirname,'../../../art/orbit-pair',name+'.png'),[1254,1254])

module.exports=async function plant(ctx){
 const {m:model,s,src}=ctx,read=await base('flower')
 const lavender=s.id==='lavender',sunflower=s.id==='sunflower',poppy=s.id==='poppy',blue=s.id==='cornflower',peony=s.id==='peony'
 const tex=atlas(1024,[255,224,210]),bump=atlas(1024,[128,128,255]),rough=atlas(1024,[255,210,0]),glow=atlas(1024,[0,0,0])
 const silk=[8,8,384,588],leaf=[407,8,395,588],stem=[817,8,198,588],sun=[8,612,760,404],ring=[785,612,230,404]
 const norm=(x,y)=>[128+x*127,128+y*127,127*sqrt(max(0,1-x*x-y*y))+128]
 const profiles={
  poppy:[[0,623,794,34],[.39,624,762,45],[.64,624,734,63],[.86,624,705,56],[1,626,676,16]],
  lavender:[[0,286,366,14],[.3,285,351,26],[.8,286,320,22],[1,302,312,6]],
  sunflower:[[0,620,767,15],[.4,619,743,30],[.7,620,716,23],[1,620,685,3]],
  cornflower:[[0,628,807,35],[.4,628,773,32],[.75,628,737,51],[1,628,708,13]],
  peony:[[0,624,793,32],[.25,624,775,52],[.66,626,743,54],[.84,626,715,51],[1,627,681,12]]
 }
 const leafPath=[[0,1051,855,5],[.17,1085,854,27],[.35,1110,856,46],[.54,1144,856,53],[.78,1192,858,36],[.9,1215,860,14],[1,1226,860,2]]
 tex.patch(silk,(u,v)=>{
  const [x,y,w]=curve(profiles[s.id],v),side=abs(2*u-1)
  let c=src(x+(2*u-1)*w,y+side*2)
  if(blue)c=lerp([20,12,83],c,ramp(v,.18,.52))
  if(poppy)c=lerp([49,8,26],c,ramp(v,.24,.55))
  if(lavender)c=lerp([65,15,104],c,ramp(v,.04,.5))
  const trim=ramp(max(side,v),.89,1)
  return lerp(shade(c,.8+.2*ramp(v,.04,.65)+.035*sin(77*u+6*v)),blue?[104,237,255]:sunflower?[255,253,132]:poppy?[255,117,43]:[255,211,255],trim*.78)
 })
 bump.patch(silk,(u,v)=>{
  const x=(u-.5)*(1+.12*sin(v*PI))
  return norm(.077*sin(83*x+1.1*sin(6*v+2*x))+.041*sin(145*x-3*v),.014*cos(72*x+2*v))
 })
 rough.patch(silk,(u,v)=>[255,157+21*sin(17*u+3*v)+11*sin(v*PI),0])
 glow.patch(silk,(u,v)=>shade([141,47,5],(1-ramp(v,.21,.56))*(1-.5*abs(2*u-1))))
 tex.patch(leaf,(u,v)=>{
  const [x,y,w]=curve(leafPath,v)
  let c=read(x,y+(2*u-1)*w*.96)
  const rib=exp(-(((u-.5)*35)**2))
  c=lerp(c,[180,206,64],rib*.34)
  const edge=ramp(abs(u-.5),.44,.50)
  return shade(lerp(c,[151,170,47],edge*.24),.54+.48*ramp(v,.01,.46))
 })
 bump.patch(leaf,(u,v)=>{
  const d=(u-.5),s=32*d
  return norm(.39*s*exp(-s*s)+.06*sin((abs(d)*.8+v)*45),.049*sin((abs(d)*.8+v)*45))
 })
 rough.patch(leaf,(u,v)=>[255,164+16*sin((abs(u-.5)+v)*35),0])
 tex.patch(stem,(u,v)=>shade(read(196+33*(sin(tau*u)*.43+.5),394-v*18),.89+.14*sin(26*u)))
 // A warm gas giant in a bed of petals. Wrap the luminous upper hemisphere around Y.
 tex.patch(sun,(u,v)=>{
  const a=(u-.5)*tau,p=sin(tau*u)*3.2+1.7*sin(6*a+v*10)+sin(4*a+v*54)
  const x=625+44*sin(a),y=807+v*33+5*sin(a)+p
  const color=read(x,y)
  const glow=.5+.5*sin(p*1.6+104*v+2*sin(11*a))
  const bands=lerp([232,83,4],[255,205,20],clamp(.24+.43*glow+.2*sin(51*v+p*.42)))
  const t=lerp(color,bands,.33+.42*ramp(v,.27,.68))
  const shadeY=.78+.22*ramp(1-v,.08,.51)
  return lerp(shade(t,shadeY),[255,249,170],.51*ramp(1-v,.69,1))
 })
 rough.patch(sun,(u,v)=>[255,99+17*sin(v*41+sin(u*tau)),0])
 glow.patch(sun,(u,v)=>[249,126+42*sin(16*v+3*sin(tau*u)),5])
 tex.patch(ring,(u,v)=>{
  const high=exp(-(((v-.15)*11)**2))+exp(-(((v-.87)*12)**2))
  return lerp([251,119,25],[255,255,194],clamp(.1+.96*high+.21*sin(17*v)))
 })
 glow.patch(ring,(u,v)=>[255,207+40*cos(14*v),109+54*cos(14*v)])
 rough.patch(ring,()=>[255,106,0])

 const seeds=[816,8,199,280],stalkUV=[816,307,199,285]
 if(sunflower)tex.patch(seeds,(u,v)=>{
  const a=tau*u,r=63+18*sin(PI*v)
  return src(622+r*sin(a),863-r*cos(a))
 })
 const color=model.texture('Bloom',await jpg(tex,s.texture,93))
 const normal=model.texture('Veins',await jpg(bump,256,89))
 const mr=model.texture('Finish',await jpg(rough,128,88))
 const light=model.texture('Light',await jpg(glow,128,91))
 model.materials.push({name:s.id,doubleSided:true,pbrMetallicRoughness:{baseColorTexture:color,metallicFactor:0,roughnessFactor:1,metallicRoughnessTexture:mr},normalTexture:{...normal,scale:.55},emissiveTexture:light,emissiveFactor:[.76,.66,.48]})
 ctx.bake=async()=>model.save()
 const g=ctx.g,root=model.bone('Root',[0,0,0])
 const join=[0,s.stemHeight,0],crown=model.bone('Bloom',join,root)
 const local=p=>sum(join,rot(p,s.tiltDegrees))
 const corePos=local([0,lavender?308:sunflower?66:peony?98:87,0])
 const planet=model.bone('Planet',corePos,crown),orbit=model.bone('Orbit',corePos,crown)
 const clip=model.clip('Solar_breeze',s.duration)
 clip(crown,t=>[2.7*sin(tau*t),.8*sin(2*tau*t),3.7*sin(tau*2*t)],44)
 clip(planet,t=>[0,12*sin(tau*t),0],34)
 clip(orbit,t=>[4*sin(tau*t),3*sin(2*tau*t),4*sin(2*tau*t)],34)
 g.section('Stem')
 const stemPt=(u,t)=>{
  const a=(u-.5)*tau,r=lavender?mix(12,6,t):mix(19,15,t)
  return [r*sin(a),(s.stemHeight+(lavender?296:8))*t,r*cos(a)]
 }
 g.grid(8,3,(u,t)=>g.vertex(stemPt(u,t),at(sunflower?stalkUV:stem,u,t),[root,crown,lavender?ramp(t,.08,.33):t]))
 for(const t of [0,1]){
  const mid=g.vertex([0,stemPt(0,t)[1],0],at(stalkUV,.5,.5),t?crown:root)
  const rim=u=>g.vertex(stemPt(u,t),at(stalkUV,.5+.3*sin(u*tau),.5+.3*cos(u*tau)),t?crown:root)
  for(let i=0;i<8;i++)g.tri(mid,rim(i/8),rim((i+1)/8),!t)
 }
 g.section('Leaves')
 for(let j=0;j<s.leaves;j++){
  g.loft(4,4,(u,t)=>{
   const m=2*u-1,b=sin(PI*t),r=9+(s.leafLength-9)*t
   const h=lavender?12+74*t+56*b:78-69*t+54*b
   const y=h+(9-31*m*m+(j%2?7:-7))*b
   return g.vertex(rot([(lavender?35:63)*m*b**.72,y,r],0,360*j/s.leaves),at(leaf,u,t),root)
  },true)
 }
 if(lavender){
  g.section('Spikes')
  for(let j=0;j<s.petals;j++){
   const k=Math.floor(j/2),angle=90+180*(j%2)+[0,48,-46,25,-25][k]
   g.loft(6,4,(u,t)=>{
    const a=tau*u,r=(33-2*k)*sin(PI*t)**.82*(1.16-.37*t)
    const p=[r*sin(a),0,r*cos(a)]
    const q=rot([p[0],(110-10*k)*t,p[2]],54-k*2)
    return g.vertex(local(rot(sum(q,[0,k*49,4]),0,angle)),at(silk,u,t),crown)
   })
  }
 }else{
   for(let layer=0;layer<(peony?2:1);layer++){
   const count=layer?5:s.petals
   const w=layer?73:poppy?108:blue?75:sunflower?37:87
   const length=layer?127:sunflower?180:190
   const reach=sunflower?66:4
   g.section(layer?'Inner petals':'Outer petals')
   for(let j=0;j<count;j++){
    const a=180+360*(j+layer*.52)/count
    g.grid(blue?8:poppy?8:4,poppy?6:blue?4:4,(u,t,i)=>{
     const x=2*u-1,flare=sin(t*2.7)**.82
     let y=layer?6+115*t*t:blue?85*t:sunflower?31*t:100*t*t
     y+=sin(t*PI)*((j%2?1:-1)*8+16*x*x)+t*x*8
     let r=mix(reach,length,t)
     if(poppy||peony){
      y+=t*t*(9*cos(x*PI*2)-8*x*x)
      r-=t**3*(40*x*x+6*cos(x*PI*2))
     }else if(blue){
      r-=t**4*((i%2)*18+abs(x)*16)
      y+=t**4*(i%2?-6:4)
     }else{r-=x*x*15*t**3;y+=t*t*10*cos(PI*x)}
     const width=3+w*(sunflower?sin(t*PI)**.76:blue?t*(1.65-.73*t):flare)
     return g.vertex(local(rot([width*x,y,r],0,a)),at(silk,u,t),crown)
    },true)
   }
  }
  g.section('Calyx')
  g.loft(12,2,(u,t)=>{
   const a=tau*u,r=(sunflower?98:54)*sin(t*PI)
   return g.vertex(local([r*sin(a),-10+40*t,r*cos(a)]),at(sunflower?leaf:silk,u,t*.41),crown)
  })
  if(sunflower){
   g.section('Seed disc')
   g.loft(16,3,(u,t)=>{
    const a=tau*u,r=93*sin(t*PI)
    return g.vertex(local([r*sin(a),-6+63*t,r*cos(a)]),at(seeds,u,1-t),crown)
   })
  }
 }
 g.section('Planet')
 g.loft(12,5,(u,v)=>{
  const a=(u-.5)*tau,b=(v-.5)*PI,r=s.coreRadius
  return g.vertex(sum(corePos,[r*sin(a)*cos(b),r*sin(b),r*cos(a)*cos(b)]),at(sun,u,1-v),planet)
 })
 g.section('Ring')
 g.grid(24,1,(u,v)=>{
  const a=u*tau,r=s.ringOuter*mix(.83,1,v)
  return g.vertex(sum(corePos,rot([r*sin(a),0,r*cos(a)*.78],sunflower?27:4,16,14)),at(ring,u,v),orbit)
 },true)
}