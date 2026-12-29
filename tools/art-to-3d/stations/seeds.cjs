'use strict'
const {tau,shade,lerp,clamp,ramp,curve}=require('../lib/mesh.cjs')
const {cos,sin,abs,hypot}=Math
module.exports=function seeds(ctx){
 const {m,g,v,s,src,paint}=ctx,{patch,lathe,disk,wrap}=require('./shapes.cjs')(ctx)
 const {radius:R,neckY:N,pleats:F}=s
 wrap('cloth',[8,8,1008,408],[[0,270,77],[.1,294,95],[.28,337,130],[.5,397,152],[.68,443,157],[.84,486,140],[.94,515,100],[1,524,75]],224,634,.92)
 patch('foot',[8,440,270,270],[882,750,282,275],.87)
 paint('folds',[295,440,721,235],(u,t)=>{
  const k=u*F%1
  const p=src(159+36*((u*9)%1),172+50*t)
  return shade(p,.70+.28*cos(k*tau)+.14*(1-t))
 },.85)
 patch('buckle',[8,730,270,270],[191,227,65,60],.32,.19)
 patch('metal',[302,696,195,95],[200,236,10,31],.32,.24)
 paint('cord',[310,818,700,180],(u,t)=>src(550+54*(9*u%1),236+15*t),.78)
 paint('inside',[520,695,487,105],(u,t)=>shade(src(244+32*(u*11%1),176+48*t),(.8-.55*t)*(.82+.18*cos(tau*F*u))),.88)
 g.section('Linen')
 lathe('cloth',24,[[0,81,1],[9,108,.94],[38,147,.84],[78,R,.68],[123,161,.50],[180,139,.28],[226,104,.10],[251,77,0]])
 disk('foot',24,0,81,false)
 g.section('Pleats')
 const flutes={bend:([x,y,z],a,j)=>{
  const h=cos(F*a+.24),r=1+[.02,.16,.19,.20,.21,.21][j]*h
  return [x*r,y+(j>=2?11:3)*sin(F*a+.72),z*r]
 }}
 lathe('folds',30,[[N+10,65,1],[N+49,86,.49],[N+88,111,.18],[N+97,109,.04],[N+99,101,0]],flutes)
 lathe('inside',30,[[N+99,101,0],[N+89,91,.18],[N+33,7,.9]],{bend:(p,a)=>flutes.bend(p,a,4)})
 disk('inside',30,N+35,15)
 g.section('Cinch')
 for(const y of [N-17,N+1]){
  lathe('cord',16,[[y-12,65,1],[y-7,89,.85],[y+5,91,.32],[y+11,71,0]])
 }
 const o={at:[0,N-7,89],phase:Math.PI/6,turn:[78,0,0]}
 lathe('metal',6,[[-12,34],[4,37],[9,35]],o)
 disk('buckle',6,9,35,true,o)
}