'use strict'
const {tau,rot,sum,lerp,shade,ramp,curve,mix}=require('../lib/mesh.cjs')
const {hypot,cos,sin,abs}=Math
module.exports=function market(ctx){
 const {g,s,src,v,paint}=ctx,{patch,lathe,disk,ball,box,badge}=require('./shapes.cjs')(ctx)
 const {width:W,roofY:Y,peak:P}=s
 patch('boards',[8,8,325,186],[503,326,258,145],.82)
 patch('plank',[348,8,318,114],[97,481,244,24],.71)
 patch('post',[683,8,88,313],[474,352,24,111],.69)
 patch('gold',[792,8,211,97],[602,126,56,17],.34,.27)
 patch('brass',[792,120,204,120],[881,795,25,200],.54,.12)
 patch('sign',[347,140,302,302],[167,233,120,102],.5,.1,c=>shade(c,c[0]>208?.49:.1))
 patch('base',[8,214,318,288],[878,758,307,275])
 patch('foot',[795,258,153,153],[874,745,40,44],.65)
 patch('honey',[679,450,318,130],[158,410,49,44],.36,.06,c=>shade(c,.62))
 patch('cork',[499,465,156,95],[168,395,28,8])
 patch('dark',[347,462,125,44],[212,374,60,55])
 for(const [i,x] of [83,108].entries()){
  patch('stripe'+i,[500+158*i,597,138,237],[x,312,21,51],.77)
 }
 patch('edge',[817,594,190,228],[577,212,16,75],.8)
 // Isolate one triangular panel of the tent, omitting the badge and gilded trim.
 paint('canvas',[10,523,472,486],(u,t)=>{
  const w=(.025+.94*t)*(u*2-1)
  const p=src(672+84*t,843+w*(31+56*t))
  return shade(p,.9+.14*cos(w*5)+.07*cos(u*tau))
 },.83)
 patch('band',[505,858,503,141],[534,216,16,53],.54,.07)
 g.section('Booth')
 box(['plank','plank','plank','plank','dark','base'],[0,16,0],[309,31,245])
 box(['dark','boards','boards','boards','boards','boards'],[0,109,-106],[292,161,20])
 for(const d of [-1,1]){
  box(['plank','boards','boards','boards','boards','boards'],[143*d,108,-17],[20,161,174])
  for(const z of [-108,80]){
   const at=[146*d,0,z]
   box('post',[0,103,0],[30,185,30],{at})
   box('gold',[0,170,0],[34,15,34],{at})
   box('foot',[0,17,0],[38,34,38],{at})
  }
 }
 for(const [x,y,w] of [[-60,48,141],[86,69,82]]){
  box('plank',[x,y,139],[w,17,98])
  for(const d of [-1,1])box('post',[x+d*(w/2-13),y/2+11,121],[14,y-20,49])
 }
 g.section('Stock')
 for(const [x,y,size] of [[-95,56,.82],[-39,56,1],[85,77,.86]]){
  const at=[x,y,159],o={at}
  const section=(k,rows)=>lathe(k,10,rows.map(([h,r,q])=>[size*h,size*r,q]),o)
  section('honey',[[0,14,1],[5,22,.86],[22,27,.56],[36,23,.18],[44,15,0]])
  section('cork',[[42,18,1],[47,20,.48],[54,18,0]])
  disk('cork',10,54*size,18*size,true,o)
 }
 g.section('Silk')
 const point=(u,t,side)=>{
  const r=mix(W/2,16,t),dip=11*sin(u*2*Math.PI)**2*(1-t)
  return rot([(2*u-1)*r,Y+8+(P-Y-33)*(.38*t+.62*t*t)-dip,r-.6*dip],0,90*side)
 }
 for(let side=0;side<4;side++){
  g.grid(8,5,(u,t)=>v(point(u,t,side),'canvas',u,1-t))
  g.grid(8,1,(u,t)=>v(sum(point(u,0,side),[0,(t-1)*15,0]),'canvas',u,.99-.05*t))
  g.grid(8,1,(u,t)=>{
   const p=point(u,0,side)
   return v([p[0]*(1-.15*t),mix(p[1]-15,Y-10,t),p[2]*(1-.15*t)],'canvas',u,1-t*.1)
  },true)
  // Trim follows the same profile to avoid intersections on the concave roof.
  for(const eave of side===0?[.5,1]:[1]){
   g.grid(3,5,(u,t)=>{
    const p=point(eave,t,side),a=(u-.5)*Math.PI
    return v(sum(p,rot([8*sin(a),7*cos(a),5*cos(a)],0,90*side+(eave===1?45:0))),'gold',t,1-u)
   })
  }
  ball('gold',7,3,point(1,0,side),16)
 }
 box('dark',[0,Y-8,0],[323,10,323])
 lathe('gold',14,[[P-31,28],[P-27,32],[P-13,32],[P-10,23],[P+4,11]])
 disk('gold',14,P+4,11);disk('gold',14,P-31,28,false)
 g.section('Valance')
 for(let j=0;j<11;j++){
  const w=26,key='stripe'+j%2
  const p=(u,t,k)=>{
   const x=(j-5+u-.5)*w
   const dy=Math.sqrt(1-(2*u-1)**2)
   return [x,[Y-6,165,154,153-13*dy][k], [103,190,192,192][k]+dy*2]
  }
  g.grid(5,3,(u,t,i,k)=>v(p(u,t,k),key,u,[0,.6,.77,.98][k]),true)
  g.grid(3,2,(u,t,i,k)=>v(sum(p(u,t,k===2?3:k),[0,0,-1.7]),key,u,t))
 }
 g.section('Comb')
 badge('sign','gold',[0,236,175],58,31,33)
}