'use strict'
const {tau,rot,sum,lerp,shade,ramp,curve,mix}=require('../lib/mesh.cjs')
const {hypot,cos,sin,abs}=Math
module.exports=function well(ctx){
 const {m,g,s,paint,src,v}=ctx,{patch,lathe,disk,ball,polar}=require('./shapes.cjs')(ctx)
 const {radius:R,rimY:H,waterY:Y,beamY:B}=s
 const root=m.bone('Root',[0,0,0]),flow=m.clip('Flow',s.seconds)
 // Keep the bevel highlight inside each island, so that the joints remain legible at distance.
 paint('stone',[10,10,322,186],(u,t)=>{
  const d=Math.min(u,1-u,t*.62,(1-t)*.62)
  return shade(src(174+93*u,393+43*t),.59+.42*ramp(d,0,.044))
 },.87)
 paint('cap',[352,10,308,186],(u,t)=>{
  const d=Math.min(u,1-u,t*.53,(1-t)*.53)
  return shade(src(589+72*u,723+36*t+6*(u-.5)**2),.62+.42*ramp(d,0,.055))
 },.78)
 patch('bottom',[680,10,330,330],[877,729,310,296])
 patch('post',[10,219,168,454],[85,212,31,124],.65)
 patch('rail',[194,219,460,104],[530,855,76,37],.62)
 patch('gold',[196,346,322,156],[79,182,40,29],.36,.22)
 patch('bolt',[532,346,132,132],[480,855,36,36],.33,.16)
 paint('pool',[688,360,318,318],(u,t)=>{
  const d=hypot(u-.5,t-.5)*2
  return lerp([3,210,239],[0,65,112],d**1.22).map((x,i)=>x+(i===0?0:4*sin(46*d+u*4)))
 },.32,.04,c=>shade(c,.32))
 paint('foam',[200,520,170,132],(u,t)=>lerp([3,205,251],[240,255,255],sin(t*Math.PI)**.7*(.69+.3*cos(u*tau*2))),.22,0,c=>shade(c,.88))
 patch('jet',[390,520,245,268],[211,241,13,91],.24,0,c=>shade(c,.9))
 paint('low',[10,820,999,192],(u,t)=>{
  const f=(u*10)%1,d=Math.min(f,1-f,.56*t,.56*(1-t))
  return shade(src(121+108*f,445+57*t),.39+.65*ramp(d,0,.048))
 },.86)
 g.section('Foundation')
 lathe('low',20,[[0,R-11,1],[6,R-4,.92],[54,R-4,.09],[60,R-10,0]])
 disk('bottom',20,0,R-11,false)
 disk('stone',20,60,R-10)
 g.section('Keystones')
 for(let k=0;k<10;k++){
  const profile=[[R-8,59],[R,65],[R,H-6],[R-6,H],[106,H],[101,H-6],[101,59]]
  const tint=Array(3).fill(.94+.05*sin(k*5))
  const point=(j,u)=>{
   const [r,h]=profile[j]
   return polar((k+(u-.5)*.993)*tau/10,r,h)
  }
  for(let j=0;j<6;j++){
   const q=[1,.94,.13,0,1,.85,0]
   g.grid(2,1,(u,t,i,l)=>v(point(j+l,u),j===3?'cap':'stone',u,q[j+l],0,j>=4?[.55,.59,.65]:tint))
  }
  for(const u of [0,1]){
   const ids=profile.map(([r,y],j)=>v(point(j,u),'stone',(r-101)/(R-101),(H-y)/62,0,[.48,.46,.54]))
   for(let j=0;j<profile.length-2;j++)g.tri(ids[6],ids[j],ids[j+1],!!u)
  }
 }
 g.section('Timber')
 for(const x of [-124,124]){
  const o={at:[x,0,0]}
  lathe('post',8,[[H-3,18],[B+20,18]],o)
  lathe('gold',8,[[B-34,20],[B-5,21]],o)
  lathe('gold',8,[[B+8,23,1],[B+18,23,.4],[B+23,17,0]],o)
  disk('bolt',8,B+23,17,true,o)
 }
 const axis={at:[0,B,0],turn:[0,0,-90],bend:p=>[p[0]+14*(p[1]/138)**2,p[1],p[2]]}
 // Sample the plank longitudinally by swapping the texture axes.
 g.grid(6,4,(u,t)=>{
  const p=axis.bend(polar(tau*u,16,276*t-138))
  return v(sum(axis.at,rot(p,...axis.turn)),'rail',t,.5-.5*sin(tau*u+.45))
 })
 for(const x of [-138,138]){
  const o={at:[x,B-14,0],turn:axis.turn}
  disk('bolt',8,0,16,x>0,o)
 }
 lathe('gold',6,[[-16,15,.98],[-15,22,.86],[15,22,.1],[16,15,0]],{at:axis.at,turn:axis.turn})
 lathe('gold',8,[[B-53,15],[B-38,16],[B-32,11],[B-18,11]])
 g.section('Water')
 disk('pool',24,Y,106)
 const pulse=m.bone('Pulse',[0,Y,0],root)
 lathe('jet',8,[[Y,17,1],[Y+7,7,.89],[B-53,7,0]],{joint:pulse})
 flow(pulse,t=>{const r=1+.09*sin(t*tau*6);return [r,1,r]},48,'scale')
 // Reset the radius while submerged. Both ends of the clip share the same transform.
 for(let i=0;i<3;i++){
  const joint=m.bone('Wave'+i,[0,Y,0],root),phase=t=>(t+i/3)%1
  lathe('foam',18,[[Y+2,97,.32],[Y+2,89,.63]],{joint})
  flow(joint,t=>{const k=.12+.88*phase(t);return [k,1,k]},60,'scale')
  flow(joint,t=>[0,Y-6*(1-ramp(phase(t),.046,.10)*ramp(phase(t),.96,.84)),0],60,'translation')
 }
 for(let i=0;i<5;i++){
  const joint=m.bone('Spray'+i,[0,Y,0],root),a=tau*i/5
  ball('foam',4,1,[0,Y,0],[4,7,4],joint)
  flow(joint,t=>{
   const f=(t*3+i*.41)%1
   return polar(a,6+f*32,Y-11+(142+i*10)*f*(1-f))
  },60,'translation')
 }
}