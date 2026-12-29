'use strict'
const {tau,shade,curve,lerp,clamp,smooth,ramp}=require('../lib/mesh.cjs')
const {sin,cos,abs,PI,pow}=Math
module.exports=function sprout({g,m,s,v,paint,src}){
 const green=(c,f)=>c[1]<c[2]*1.12||c[0]>c[1]*1.02||c[1]<45?f:c
 // Parameterize the vein separately from the outer edges of the top-view leaf.
 paint('leaf',[10,10,502,600],(u,t)=>{
  const a=(u-.5)*tau
  const [x,y,w]=curve([[0,578,890,7],[.17,572,889,45],[.36,550,900,68],[.54,521,907,77],[.76,484,926,55],[.95,463,962,16],[1,457,979,2]],t)
  const z=sin(a)*w
  const good=green(src(x+.43*z,y+.86*z),[88,130,21])
  const c=lerp(shade([92,139,23],.78+.22*cos(a)),good,ramp(t,.12,.43))
  const rib=pow(1-Math.min(1,abs(sin(a))),11)
  return lerp(shade(c,.78+.22*cos(a)),[230,242,65],.58*rib)
 },.59)
 const bud=[[0,219,292,20],[.14,220,281,37],[.31,220,259,52],[.47,220,240,54],[.60,220,214,47],[.76,220,193,32],[.92,220,168,12],[1,220,154,2]]
 paint('pearl',[528,10,486,478],(u,t)=>{
  const a=(u-.5)*tau,[x,y,w]=curve(bud,t)
  const f=src(x+w*sin(a),y),b=src(639-w*sin(a),y)
  return lerp(f,b,ramp(-cos(a),-.19,.49))
 },.47,.05,(c,u,t)=>shade(c,ramp(c[0]-c[2],68,173)*ramp(c[0],195,245)*t))
 paint('stem',[530,508,478,222],(u,t)=>shade(src(218+12*sin((u-.5)*tau),492-170*t),.84+.16*cos((u-.5)*tau)))
 paint('calyx',[10,640,487,370],(u,t)=>{
  const k=sin((u-.5)*tau),x=220+16*k*sin(PI*t)
  return shade(green(src(x,310-42*t),[89,120,23]),.85+.12*cos(tau*(u-.5)))
 })
 const root=m.bone('Root',[0,0,0]),st=m.bone('Stem',[0,0,0],root)
 const top=s.stemHeight,b=m.bone('Bud',[0,top-12,0],st)
 g.section('Stem')
 const stem=g.grid(9,7,(u,t)=>{
  const a=tau*(u-.5),r=20-5*sin(t*PI)+8*t**6
  return v([r*sin(a)+4*sin(t*PI*2),top*t,r*cos(a)],'stem',u,t,st)
 })
 for(const j of [0,7]){
  const center=v([0,j?top:0,0],'calyx',.5,.5,st)
  const ring=stem[j].map((_,i)=>v(g.p.slice(_*3,_*3+3).map(k=>k/s.scale),'calyx',.5+.47*sin(i*tau/9),.5+.47*cos(i*tau/9),st))
  for(let i=0;i<9;i++)g.tri(center,ring[i],ring[i+1],!j)
 }
 g.section('Leaves')
 const leaves=[]
 for(const d of [-1,1]){
  const y=d<0?108:127
  const joint=m.bone(d<0?'Leaf_R':'Leaf_L',[d*9,y,0],st)
  leaves.push([joint,d])
  g.loft(10,9,(u,t)=>{
   const a=tau*(u-.5),k=sin(PI*t),r=pow(Math.max(k,0),.63)
   const z=sin(a)*76*r
   const x=d*(8+s.leafLength*t)
   const h=y+62*sin(PI*t*.985)+t*(d<0?-45:-23)+r*(17*cos(a)-36*(abs(sin(a))**1.25)-18*sin(a))
   return v([x,h,d*(z-42*t)],'leaf',u,t,[st,joint,ramp(t,0,.24)])
  })
 }
 g.section('Bud')
 g.loft(14,9,(u,t)=>{
  const a=tau*(u-.5),r=s.budRadius*curve([[0,0],[.12,.67],[.29,.94],[.43,1],[.58,.91],[.76,.6],[.91,.23],[1,0]],t)[0]
  return v([r*sin(a),top+t*s.budHeight,r*cos(a)],'pearl',u,t,b)
 })
 g.section('Sepals')
 for(let i=0;i<6;i++)g.loft(6,2,(u,t)=>{
   const a=tau*i/6,k=tau*u,r=sin(t*PI),h=t*40+14+r*9*cos(k)
   return v([sin(a)*h+cos(a)*r*20*sin(k),top-19+46*t,cos(a)*h-sin(a)*r*20*sin(k)],'calyx',u,t,b)
 })
 const grow=m.clip('Grow',s.duration,false)
 const lift=t=>smooth(t/.81)+.046*sin((t-.58)*PI*3.1)*ramp(t,.56,.77)*ramp(t,1,.8)
 grow(st,t=>[1,.64+.36*lift(t),1],36,'scale')
 grow(st,t=>[8*(1-lift(t)),0,-6*(1-lift(t))],36)
 grow(b,t=>Array(3).fill(.45+.55*lift(t)),36,'scale')
 for(const [joint,d] of leaves){
  grow(joint,t=>[0,0,d*(-23+28*lift(t)+5*sin(t*PI*2.7)*sin(PI*t))],36)
  grow(joint,t=>[.65+.35*lift(t),1,.7+.3*lift(t)],36,'scale')
 }
}