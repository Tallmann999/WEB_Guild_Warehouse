'use strict'
const {vec,curve,lerp,shade,ramp,clamp,tau}=require('../lib/mesh.cjs')
const {cos,sin,abs,PI,max,min,hypot}=Math
module.exports=function weed({g,m,s,src,v,paint}){
 const root=m.bone('Root',[0,0,0]),body=m.bone('Bulb',[0,53,0],root)
 const crest=m.bone('Crest',[0,210,0],body)
 const arms=[]
 const profile=[[0,0],[.08,.54],[.19,.8],[.31,.954],[.46,1],[.6,.956],[.73,.805],[.86,.578],[.96,.4],[1,0]]
 // Inverse cylindrical projection from the two elevations. Blend behind the cheek.
 paint('skin',[8,8,1008,406],(u,t)=>{
  const a=(u-.5)*tau
  const w=curve(profile,t)[0]*s.bodyRadius
  const x=sin(a)*w*.99,y=400-t*196
  const f=src(281+x,y),b=src(810-x,y)
  const k=ramp(-cos(a),-.25,.37)
  let c=lerp(f,b,k)
  if(abs(x)>76 || t<.16 || t>.83 || c[0]<39) {
   const alt=src(802+x*.43,375-t*132)
   c=lerp(c,alt,max(ramp(abs(x),78,105),ramp(t,.17,.025),ramp(t,.83,.94),ramp(c[0],52,25)))
  }
  return c
 },.62,0,c=>shade(c,.77*ramp(c[0],162,246)*ramp(c[1],86,187)*ramp(c[1]-c[2],28,106)))
 // Shape in elevation, with the original midrib painted around a real, curled solid blade.
 const leaf=[[0,377,338,0],[.11,399,317,10],[.21,423,305,21],[.33,450,295,36],[.45,478,280,29],[.56,487,260,36],[.67,495,232,26],[.78,490,205,20],[.88,477,187,10],[.95,460,185,5],[1,449,197,0]]
 const plumes=[
 [[0,284,244,0],[.19,266,206,23],[.41,241,172,26],[.62,206,153,16],[.83,169,154,7],[1,144,167,0]],
 [[0,284,243,0],[.22,286,190,36],[.43,284,147,38],[.65,295,106,26],[.83,323,73,11],[1,355,56,0]],
 [[0,282,245,0],[.2,310,202,22],[.42,339,172,23],[.63,369,161,15],[.84,399,164,9],[1,424,181,0]]]
 function profile2(path,t){
  const [x,y,w]=curve(path,t),[x0,y0]=curve(path,t-.007),[x1,y1]=curve(path,t+.007)
  const l=hypot(x1-x0,y1-y0)||1
  return {x,y,w,nx:(y0-y1)/l,ny:(x1-x0)/l}
 }
 function bladeTex(key,rect,path,isLeaf){
  paint(key,rect,(u,t)=>{
    const a=tau*(u-.5),f=profile2(path,t),r=sin(a)*f.w*.81
    let color=src(f.x+r*f.nx,f.y+r*f.ny)
    if(isLeaf){
     if(color[1]<color[2]||color[1]<79)color=[41,131,82]
     color=lerp(color,[206,243,74],.68*max(0,1-abs(sin(a))*5))
    }else if(color[0]<93||color[2]>color[0]+35)color=shade([217,55,121],.6+.5*t)
    return shade(color,.91+.09*cos(a))
  },.56)
 }
 bladeTex('leaf',[8,429,468,376],leaf,true)
 plumes.forEach((p,i)=>bladeTex('tuft'+i,[493+i*176,429,156,376],p,false))
 paint('root',[8,822,1007,191],(u,t)=>{
  const q=src(295+13*sin(tau*(u-.5)),395+22*t)
  return lerp(shade(q,.85+.25*cos(tau*(u-.5))),[255,160,91],.92*ramp(t,.78,1))
 })
 g.section('Bulb')
 g.loft(18,10,(u,t)=>{
   const a=tau*(u-.5),r=s.bodyRadius*curve(profile,t)[0]*(1+.023*cos(a*9))
   return v([sin(a)*r,s.bodyY-96+196*t,cos(a)*r*.96],'skin',u,t,body)
 })
 g.section('Duel leaves')
 for(const d of [-1,1]){
  const arm=m.bone(d>0?'Blade_L':'Blade_R',[99*d,104,0],body)
  const wrist=m.bone(d>0?'Curl_L':'Curl_R',[d*198,159,9],arm)
  arms.push({d,arm,wrist})
  g.loft(6,11,(u,t)=>{
   const {x,y,w,nx,ny}=profile2(leaf,t),a=tau*(u-.5),r=sin(a)*w
   const pt=[d*(x-280+d*nx*r)*s.armReach/245,442-y-d*ny*r,10*sin(t*PI)+w*.69*cos(a)+32*t**3]
   return v(pt,'leaf',d===1?u:1-u,t,[arm,wrist,ramp(t,.36,.63)])
  })
 }
 g.section('Crest')
 plumes.forEach((path,i)=>g.loft(6,6,(u,t)=>{
   const {x,y,w,nx,ny}=profile2(path,t),a=tau*(u-.5),r=sin(a)*w
   const z=(i===1?-55*t*t+8:34*t)+w*.95*cos(a)
   return v([x-283+nx*r,443-y-ny*r-13*(1-t),z],'tuft'+i,u,t,[body,crest,ramp(t,0,.24)])
 }))
 g.section('Anchored roots')
 const curl=[[0,32,93,0],[.2,57,58,21],[.38,88,23,17],[.57,109,14,13],[.72,124,20,9],[.86,124,32,5],[1,115,40,0]]
 for(let j=0;j<s.roots;j++){
  const phi=tau*j/s.roots
  g.loft(4,5,(u,t)=>{
   const {x,y,w,nx,ny}=profile2(curl,t),a=tau*u,r=w*sin(a),h=x-nx*r
   const z=w*cos(a)
   return v([h*cos(phi)+z*sin(phi),y-ny*r-4,-h*sin(phi)+z*cos(phi)],'root',u,t,root)
  })
 }
 // A half-cycle offset and reflection make the second weed answer the first one.
 for(const fight of [false,true]){
  const add=m.clip(fight?'Fight':'Sway',fight?s.fightSeconds:s.swaySeconds)
  const flash=(t,c,b)=>{const x=abs(t-c);return x<b?.5+.5*cos(PI*x/b):0}
  const move=t=>({
    prep:flash(t,.18,.15),strike:flash(t,.34,.105),
    hit:flash(t,.913,.075),guard:flash(t,.837,.109),wave:sin(t*tau)
  })
  const n=fight?60:32
  add(body,t=>{
   const {prep,strike,hit,wave}=move(t)
   return fight?[-9+4*strike-9*hit,-3*strike-8*prep,10*prep-11*strike+18*hit+1.5*wave]:[-8+3*cos(t*tau),6*wave,5*wave]
  },n)
  add(crest,t=>[5*cos(t*tau*2),0,8*sin(tau*t-.9)+(fight?19*flash(t,.38,.12)-15*flash(t,.91,.08):0)],n)
  for(const {d,arm,wrist} of arms){
   add(arm,t=>{
    const {prep,strike,hit,guard,wave}=move(t)
    return fight?(d===1?[2*wave,-12*prep,31*prep-4*strike-24*guard-8*hit]:
      [0,-15*hit,12*strike-14*prep-24*hit]):[6*wave,4*cos(t*tau),d*10*sin(t*tau*2+.6*d)]
   },n)
   if(fight&&d===1)add(arm,t=>[1+.245*move(t).strike+.06*move(t).guard,1,1],n,'scale')
   add(wrist,t=>[8*sin(t*tau*2),0,d*(10*sin(t*tau*2-.5)+(fight?18*flash(t,.25,.13)-12*flash(t,.37,.11):0))],n)
  }
 }
}