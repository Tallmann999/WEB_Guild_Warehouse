'use strict'
const {tau,shade,lerp,clamp,ramp,curve}=require('../lib/mesh.cjs')
const {dep}=require('../lib/deps.cjs')
const {cos,sin,abs,hypot}=Math
module.exports=async function jar(ctx){
 const {m,g,v,s,src,paint}=ctx,{patch,lathe,disk,wrap}=require('./shapes.cjs')(ctx)
 const {radius:R,fillY:Y,neckY:N}=s
 const amber=c=>shade(c,.42)
 wrap('syrup',[10,10,998,335],[[0,304,102],[.14,326,128],[.43,382,146],[.7,434,134],[.94,476,106],[1,485,94]],629,629,.38,.01,amber)
 patch('level',[10,364,300,300],[918,790,192,192],.24,.04,amber)
 patch('cork',[334,364,275,275],[550,806,152,152],.88)
 patch('neck',[630,364,376,138],[536,207,187,36],.32,.31)
 patch('edge',[630,526,376,100],[520,488,218,34],.21,.13)
 paint('seal',[630,651,365,136],(u,t)=>lerp([161,71,7],[255,197+42*cos(u*12),58],ramp(t,0,.4)*ramp(t,1,.62)),.37,.15,c=>shade(c,.52))
 paint('bark',[10,811,990,190],(u,t)=>src(557+144*((3*u)%1),153+42*t),.83)
 patch('heel',[326,662,270,120],[559,490,152,30],.35,.09)
 g.section('Honey')
 lathe('syrup',20,[[29,98,1],[37,112,.94],[80,136,.7],[137,R-10,.43],[194,131,.14],[Y,111,0]])
 disk('level',20,Y,111);disk('level',20,29,98,false)
 g.section('Stopper')
 lathe('neck',16,[[N-3,89,1],[N+2,100,.87],[N+35,100,.15],[N+40,91,0]])
 disk('neck',16,N+40,91);disk('neck',16,N-3,89,false)
 lathe('bark',16,[[N+39,75],[N+90,83],[N+98,75]])
 disk('cork',16,N+98,75)
 lathe('heel',16,[[0,101],[7,115],[25,115],[33,106]])
 disk('level',16,0,101,false)
 g.section('Crests')
 // Three hollow hexagonal bezels conform to the convex glass.
 for(const [x,y] of [[0,182],[-42,110],[42,110]]){
  g.grid(6,4,(u,t,i,j)=>{
   const a=tau*u,r=[47,47,41,33,33][j],X=x+r*sin(a),Y=y+r*cos(a)
   const z=Math.sqrt(R*R-X*X-.78*(Y-137)**2)+[-7,12,17,14,-4][j]
   return v([X,Y,z],'seal',u,1-t)
  },true)
 }
 // Alpha is confined to the glass. The core stays opaque regardless of the scene's draw order.
 const w=256,h=128,rgba=Buffer.alloc(4*w*h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,t=y/h
  const glint=(a,b,width,height)=>ramp(hypot((u-a-.062*(b-t))/width,(t-b)/height),1,.72)
  const k=glint(.39,.21,.019,.106)+.56*glint(.59,.15,.013,.067)+.68*glint(.9,.22,.022,.09)
  const gloss=(.5+.5*cos(u*tau*7))**12
  rgba.set([255,246,236,Math.min(255,24+20*gloss+181*k+44*ramp(t,.89,.98))],(w*y+x)*4)
 }
 const bytes=await dep('sharp')(rgba,{raw:{width:w,height:h,channels:4}}).png().toBuffer()
 m.materials.push({name:'ClearGlass',alphaMode:'BLEND',pbrMetallicRoughness:{
  metallicFactor:.04,roughnessFactor:.18,baseColorTexture:m.texture('Specular glints',bytes)}})
 const shell=m.geometry(1)
 shell.section('Glass')
 const outer=require('./shapes.cjs')({...ctx,g:shell,v:(p,key,u,t)=>shell.vertex(p,[u,t])})
 outer.lathe('glass',18,[[20,103,1],[40,122,.92],[80,144,.78],[137,R,.57],[182,150,.38],[224,129,.22],[254,92,.08],[N,87,0]])
 outer.disk('glass',18,20,103,false)
}