'use strict'
const {rot,shade,clamp}=require('../lib/mesh.cjs')
module.exports=function bed({g,s,src,v,paint}){
 const r=s.width/2,h=s.height,w=s.rail,L=s.cornerLength
 paint('ground',[9,9,500,500],(u,t)=>src(476+272*u,734+t*264),.96)
 paint('base',[527,9,488,488],(u,t)=>src(888+269*u,734+264*t))
 paint('front',[9,527,600,92],(u,t)=>src(95+255*u,309+41*t),.59,.05)
 paint('board',[9,637,600,94],(u,t)=>src(507+256*u,310+t*40),.64)
 paint('trim',[9,750,600,66],(u,t)=>src(498+227*u,704+23*t),.57)
 paint('top',[634,520,218,217],(u,t)=>src(445+u*50,700+t*50),.45,.38)
 paint('side',[640,756,192,220],(u,t)=>src(53+u*37,305+t*46),.42,.35)
 paint('gold',[864,553,145,388],(u,t)=>shade(src(55+u*10,307+t*42),1.04),.41,.4)
 g.section('Fill and bottom')
 for(const top of [true,false]){
  const extent=top?r-w+3:r-7
  g.grid(1,1,(u,t)=>v([(2*u-1)*extent,top?s.surface:2,(2*t-1)*extent],top?'ground':'base',u,t),top)
 }
 // Sweep the bevelled board around the four sides. Caps are hidden under the corner shoes.
 g.section('Wood')
 for(let j=0;j<4;j++){
  const R=p=>rot(p,0,j*90)
  const section=[[r-w+5,2],[r-9,2],[r-4,7],[r-4,h-11],[r-9,h-6],[r-w+6,h-6],[r-w,h-12],[r-w,7],[r-w+5,2]]
  for(let k=0;k<section.length-1;k++){
   const outer=k>=1&&k<=3,top=k===4
   g.grid(1,1,(u,t)=>{
    const [z,y]=section[k+t]
    const b=outer&&j===0?'front':top?'trim':'board'
    const a=outer?clamp(.5+(u-.5)*1.215):u
    return v(R([(r-12)*(2*u-1),y,z]),b,a,outer?1-(y-2)/(h-8):t,0,[1,1,1].map(()=>k>4?.63:1))
   })
  }
 }
 g.section('Corner plates')
 // L-shaped bronze corners. Bevel rings and a small kernel avoid concave fan overlaps.
 for(let j=0;j<4;j++){
  const R=(x,y,z)=>rot([x-r,y,z-r],0,j*90)
  const a=w+5
  const loop=b=>[[15,b],[L-6,b],[L-b,6],[L-b,a-6],[L-6,a-b],[a+6,a-b],[a-b,a+6],[a-b,L-6],[a-6,L-b],[6,L-b],[b,L-6],[b,15],[5+b,5+b]]
  const levels=[[0,4],[6,0],[h-7,0],[h,4]]
  const rows=levels.map(([y,b])=>loop(b).map(([x,z])=>[x,y,z]))
  const n=rows[0].length
  for(let i=0;i<n;i++){
   const side=i===0||i===10
   g.grid(1,3,(u,t,k,l)=>{
    const [x,y,z]=rows[l][(i+k)%n]
    return v(R(x,y,z),side?'side':'gold',u,1-y/h)
   },true)
  }
  for(const top of [true,false]){
   const y=top?h:0,row=top?rows.at(-1):rows[0]
   const point=(x,z)=>v(R(x,y,z),top?'top':'gold',x/L,z/L)
   const f=point(22,22)
   const rim=row.map(([x,_,z])=>point(x,z))
   rim.forEach((a,i)=>g.tri(f,a,rim[(i+1)%n],top))
  }
 }
}