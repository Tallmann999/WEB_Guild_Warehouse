'use strict'
const {tau,rot,sum,lerp,shade,ramp,curve,mix}=require('../lib/mesh.cjs')
const {hypot,cos,sin,abs}=Math
module.exports=function workshop(ctx){
 const {g,s,src,v,paint}=ctx,{patch,polar,lathe,disk,ball,box,badge}=require('./shapes.cjs')(ctx)
 const {radius:R,domeY:H,baseY:B,apex:P}=s
 const glow=c=>shade(c,.55*ramp(c[0]-c[2],70,170))
 paint('hull',[10,10,998,225],(u,t)=>{
  const a=(u-.5)*tau
  if(abs(a)<.52)return src(229+R*sin(a),326+147*t)
  const k=(u*12)%1
  return shade(src(509+71*k,291+142*t),.78+.22*ramp(Math.min(k,1-k),0,.085))
 },.69,0,glow)
 paint('roof',[10,252,998,206],(u,t)=>{
  const x=(u*8)%1,y=225+89*t
  return shade(src(638+78*(x-.5),y-24),.76+.23*ramp(Math.min(x,1-x),0,.076))
 },.61,.02)
 paint('base',[10,476,998,90],(u,t)=>{
  if(Math.abs(u-.5)<.073)return src(229+165*sin((u-.5)*tau),451+56*t)
  return src(103+48*((u*16+.5)%1),453+52*t)
 },.59,.18)
 patch('seal',[10,584,303,300],[155,219,150,132],.51,.18,glow)
 patch('bronze',[336,584,210,90],[214,146,56,39],.55,.18)
 patch('gold',[565,584,207,95],[208,117,70,23],.36,.3)
 patch('pipe',[790,584,218,101],[578,446,34,38],.45,.19)
 patch('lamp',[319,697,156,156],[310,328,52,55],.45,.1,glow)
 patch('bottom',[735,728,272,272],[893,772,270,262],.63,.18)
 patch('dark',[10,905,168,75],[621,845,25,24],.86)
 patch('trim',[198,900,226,86],[301,463,20,36],.54,.19)
 patch('step',[442,874,256,121],[169,501,121,16],.77)
 patch('stud',[501,703,136,135],[155,207,19,21],.45,.2)
 g.section('Capsule')
 lathe('base',32,[[0,R+9,1],[6,R+14,.95],[B-8,R+12,.13],[B,R+6,.034],[B,R-1,0]])
 disk('bottom',32,0,R+9,false)
 lathe('hull',32,[[B-4,R],[H+8,R]])
 lathe('roof',32,[[H,R+4,1],[H+39,R-1,.85],[H+83,R-20,.68],[H+118,R-57,.41],[P-10,52,.15],[P,20,0]])
 disk('roof',32,P,20)
 lathe('trim',32,[[H-8,R-1],[H-4,R+6],[H+4,R+6],[H+10,R+2]])
 for(let k=0;k<8;k++){
  const a=k*tau/8
  box('gold',[0,0,0],[19,10,27],{at:polar(a,110,H+108),turn:[44,k*45,0]})
 }
 g.section('Fittings')
 badge('seal','trim',[0,231,154],76,32,31,24)
 for(const sx of [-1,1]){
  const o={at:polar(sx*.79,R,134),turn:[78,sx*45,0]}
  lathe('trim',14,[[-5,31],[10,31],[14,27]],o)
  disk('lamp',14,14,27,true,o)
 }
 for(let i=0;i<2;i++)box('step',[0,9+i*17,173-i*12],[134-i*10,18,70-i*13])
 g.section('Funnels')
 function funnel(at,angle,r,h){
  const o={at,turn:[0,0,angle]}
  lathe('bronze',14,[[-22,r+9,1],[9,r+9,.85],[14,r,.8],[h,r,0]],o)
  lathe('gold',14,[[h-6,r],[h-3,r+5],[h+10,r+5],[h+14,r+2],[h+14,r-6]],o)
  lathe('dark',14,[[h+14,r-6],[h-14,r-6]],o)
  disk('dark',14,h-14,r-6,true,o)
 }
 funnel([14,P-4,-23],0,32,55)
 funnel([-93,H+126,-21],21,23,48)
 g.section('Collector')
 const rear={at:[0,181,-R],turn:[-90,0,0]}
 lathe('trim',14,[[-8,48],[3,48],[12,41]],rear)
 disk('trim',14,12,41,true,rear)
 const upright={at:[0,0,-184]},elbow={at:[0,45,-184],turn:[0,0,-90]}
 lathe('pipe',10,[[45,21],[172,21]],upright)
 lathe('pipe',10,[[-86,20],[86,20]],elbow)
 lathe('pipe',10,[[9,20],[29,20]],rear)
 ball('pipe',10,3,[0,175,-184],21)
 lathe('gold',10,[[96,20],[99,26],[115,26],[118,20]],upright)
 for(const d of [-1,1]){
  ball('pipe',8,3,[d*85,45,-184],20)
  lathe('pipe',8,[[113,20],[184,20]],{at:[d*85,45,0],turn:[-90,0,0]})
  lathe('gold',10,[[-11,19],[-9,25],[9,25],[11,19]],{at:[d*65,45,-184],turn:elbow.turn})
 }
}