'use strict'
const {clamp,ramp,shade,tau}=require('../lib/mesh.cjs')
const {cos,sin,abs,pow,exp,PI,sqrt}=Math
module.exports=function soil({g,s,src,v,paint}){
 const r=s.width/2
 paint('soil',[10,10,676,676],(u,t)=>src(462+330*u,714+325*t),.89)
 paint('base',[701,10,312,312],(u,t)=>src(885+292*u,733+277*t),.93)
 paint('pebble',[710,342,274,264],(u,t)=>src(98+(u-.5)*34,916+26*(t-.5)),.76)
 paint('edge',[9,702,1005,300],(u,t)=>shade(src(59+310*u,344+61*t),.86),.91)
 g.section('Ridged soil')
 const height=(x,z)=>{
  const ridge=.5+.5*cos(3*PI*x+.125*sin(10*z))
  const round=ramp(Math.max(abs(x),abs(z)),.75,1)
  const dimple=exp(-pow(x*7,2)-pow((z+.07)*6.8,2))
  return 7+(s.peak-7)*(.48+.52*ridge)*(1-.84*round)+1.55*sin(x*17+z*13)+1.2*cos(x*21-z*11)-s.dimple*dimple
 }
 function here(u,t){
  const x=2*u-1,z=2*t-1
  const k=1-.065*pow(abs(z*x),6)
  return [r*x*k,height(x,z),r*z*k]
 }
 const nx=s.segmentsX,nz=s.segmentsZ
 g.grid(nx,nz,(u,t)=>v(here(u,t),'soil',.5+(u-.5)*(1-.09*abs((2*u-1)*(2*t-1))**8),.5+(t-.5)*(1-.09*abs((2*u-1)*(2*t-1))**8)),true)
 const border=[]
 for(let i=0;i<nx;i++)border.push(here(i/nx,0))
 for(let i=0;i<nz;i++)border.push(here(1,i/nz))
 for(let i=0;i<nx;i++)border.push(here(1-i/nx,1))
 for(let i=0;i<nz;i++)border.push(here(0,1-i/nz))
 g.section('Sides')
 const base=[],c=v([0,0,0],'base',.5,.5)
 for(let i=0;i<border.length;i++){
  const [x,y,z]=border[i]
  base.push(v([x,0,z],'base',.5+.5*x/r,.5+.5*z/r))
  g.grid(1,1,(u,t)=>{
   const [X,Y,Z]=border[(i+u)%border.length]
   return v([X,t*Y,Z],'edge',((i%5)+u)/5,1-t)
  },true)
 }
 base.forEach((a,i)=>g.tri(c,a,base[(i+1)%base.length]))
 g.section('Clods')
 const rocks=[[-.71,.78,18],[-.51,.79,9],[-.46,-.47,12],[.73,-.69,18],[.46,-.81,10],[.72,.76,12],[.87,-.16,9],[-.89,-.21,12],[.33,.39,11],[-.93,.55,10]]
 for(const [x,z,b] of rocks)g.loft(5,2,(u,t)=>{
  const a=u*tau+x,o=b*sin(t*PI)*1.13
  return v([x*r+o*sin(a),height(x,z)-3-b*.9*cos(t*PI),z*r+o*.86*cos(a)],'pebble',u,1-t)
 })
}