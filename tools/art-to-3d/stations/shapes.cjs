'use strict'
const {tau,rot,sum,lerp,shade,ramp,curve,mix}=require('../lib/mesh.cjs')
const {sin,cos,PI}=Math
// All coordinates are in the sketch frame. The first and last column meet at the back.
module.exports=function shapes({g,v,paint,src}){
 function patch(name,rect,[x,y,w,h],...p){
  paint(name,rect,(u,t)=>src(x+w*u,y+h*t),...p)
 }
 function polar(a,r,h,d=r){return [sin(a)*r,h,cos(a)*d]}
 function move(p,o){
  return sum(o.at||[0,0,0],o.turn?rot(p,...o.turn):p)
 }
 function lathe(key,n,rows,o={}){
  g.grid(n,rows.length-1,(u,t,i,j)=>{
   const [y,r,q=1-t,d=r]=rows[j],a=tau*(u-.5)+(o.phase||0)
   let p=polar(a,r,y,d)
   if(o.bend)p=o.bend(p,a,j)
   return v(move(p,o),key,u,q,o.joint,o.tint)
  })
 }
 function disk(key,n,y,r,up=true,o={}){
  const vertex=(x,z)=>v(move([x*r,y,z*(o.depth||r)],o),key,.5+x*.5,.5+(up?1:-1)*z*.5,o.joint,o.tint)
  const c=vertex(0,0),ring=[]
  for(let i=0;i<n;i++){
   const a=tau*(i/n-.5)+(o.phase||0)
   ring.push(vertex(sin(a),cos(a)))
  }
  for(let i=0;i<n;i++)g.tri(c,ring[i],ring[(i+1)%n],!up)
 }
 function ball(key,n,m,at,r,joint,turn){
  const size=Array.isArray(r)?r:[r,r,r]
  g.loft(n,m,(u,t)=>{
   const b=PI*(t-.5)
   const p=polar(tau*(u-.5),size[0]*cos(b),size[1]*sin(b),size[2]*cos(b))
   return v(move(p,{at,turn}),key,u,1-t,joint)
  })
 }
 function box(key,[x,y,z],[w,h,d],o={}){
  for(const [i,[a,b,c,flip]] of [[0,1,1,false],[2,1,1,true],[0,1,-1,true],[2,1,-1,false],[0,2,1,true],[0,2,-1,false]].entries()){
   const k=Array.isArray(key)?key[i]:key
   if(!k)continue
   g.grid(1,1,(u,t)=>{
    const p=[c/2,c/2,c/2];p[a]=u-.5;p[b]=t-.5
    return v(move([x+p[0]*w,y+p[1]*h,z+p[2]*d],o),k,u,b===1?1-t:t,o.joint,o.tint)
   },flip)
  }
 }
 // Project side views around a body of revolution. The caller supplies the measured silhouettes.
 function wrap(key,rect,rows,front,back,...finish){
  paint(key,rect,(u,t)=>{
   const a=tau*(u-.5),[y,r]=curve(rows,t)
   return lerp(src(back-sin(a)*r,y),src(front+sin(a)*r,y),ramp(cos(a),-.4,.4))
  },...finish)
 }
 // Tilt the badge towards the high game camera. Its local Y is the face normal.
 function badge(key,edge,at,r,tilt=27,thickness=17,n=20){
  const o={at,turn:[90-tilt,0,0]}
  lathe(edge,n,[[-thickness,r*.92],[-thickness*.6,r],[0,r],[4,r*.96]],o)
  disk(key,n,4,r*.96,true,o)
  disk(edge,n,-thickness,r*.92,false,o)
 }
 return {patch,polar,lathe,disk,ball,box,wrap,badge}
}