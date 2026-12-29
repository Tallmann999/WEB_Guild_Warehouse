import * as T from '../../../vendor/three.module.min.js'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
const minerals=process.argv[2]==='--minerals'
const trophies=process.argv[2]==='--trophies'
const plants=process.argv[2]==='--plants'
const gear=process.argv[2]==='--gear'
if(minerals||trophies||plants||gear)process.argv.splice(2,1)
process.chdir(fileURLToPath(new URL(gear?'../../Снаряжение/':plants?'../../Растения/':trophies?'../../Трофеи/':minerals?'../../Минералы/':'../',import.meta.url)))
const require=createRequire(import.meta.url),sharp=require('sharp'),{createCanvas}=require('@napi-rs/canvas')
const organic=gear?await import('../../Снаряжение/Source/gear.mjs'):plants?await import('../../Растения/Source/plants.mjs'):trophies?await import('../../Трофеи/Source/trophies.mjs'):null
const mineral=minerals?await import('../../Минералы/Source/minerals.mjs'):null
const work=process.env.TMP+'/guild-food/',W=1536,K=W*W,L=W/2
const {abs,min,max,sin,cos,floor,round,sqrt}=Math
const clip=(x,l=0,h=1)=>max(l,min(x,h)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const ramp=(x,a,b)=>{let t=clip((x-a)/(b-a));return t*t*(3-2*t)}
for(let dir of ['Models','Maps','UV','QA'])fs.mkdirSync(dir,{recursive:true})
for(let id of process.argv.slice(2).map(Number)){
 const src=fs.readFileSync(work+id+'.rgb'),a=JSON.parse(fs.readFileSync(work+id+'.uv'))
 let card
 if(id===48){
  card=await sharp('../../mesh/originals/48.png').resize(205,245,{fit:'fill'}).removeAlpha().raw().toBuffer()
  const softened=await sharp(src,{raw:{width:1254,height:1254,channels:3}}).blur(1.05).raw().toBuffer()
  softened.copy(src)
 }
 const {p,f,idx,mapping,uv,parts}=a
 let g=new T.BufferGeometry().setFromPoints(p.map(v=>new T.Vector3(...v)));g.setIndex(f.flat());g.computeVertexNormals()
 let normals=g.attributes.normal.array
 const iris=(id===69||id===75)?await sharp('Art/'+id+'.png').resize(1254,1254).removeAlpha().raw().toBuffer():null
 const marble=id===30?await sharp('Art/45.png').removeAlpha().raw().toBuffer():null
 function color(v,x,y,srcData=src){
  x=clip(x,1,166)*627/167.5+(v%2)*627;y=clip(y,1,166)*627/167.5+(v>>1)*627
  let k=(floor(y)*1254+floor(x))*3,u=x-floor(x),t=y-floor(y)
  function sample(i){return (srcData[i]*(1-u)+srcData[i+3]*u)*(1-t)+(srcData[i+3762]*(1-u)+srcData[i+3765]*u)*t}
  return [sample(k),sample(k+1),sample(k+2)]
 }
 const tex=Buffer.alloc(K*3),mask=new Uint8Array(K),rough=new Uint8Array(K)
 let overlap=0,used=0,area=0
 function paint(part,x,y,z,nx,ny,nz,k,local){
  let r=.54,side=nx<0?2:3,c
  if(organic){
   ;[c,r]=organic.paint(id,part,x,y,z,nx,ny,nz,color,local)
  }else if(minerals){
   ;[c,r]=mineral.paint(id,part,x,y,z,nx,ny,nz,color)
  }else if(id===69){
   if(part.eye){
    const [X,Y,w,h,d]=part.eye,dist=Math.hypot((x-X)/w,(y-Y)/h)
    c=color(0,X+(x-X)*1.02,Y+(y-Y)*1.02,dist<.72?iris:src)
    c=mix(c,color(1,167-x,y),.6*ramp(dist,.84,1))
    r=.26+.25*ramp(dist,.78,.9)
   }else{
    // Do not project irises onto the skin behind the corneas.
    let f=color(0,x,y)
    if(f[1]>f[2]*1.18||f[0]>210)f=color(1,167.5-x,y)
    c=mix(f,color(1,167.5-x,y),ramp(-z,-4,4))
    if(!part.mat)c=mix(c,color(side,side===2?85-z*.64:82+z*.64,clip(y,31,124)),.65*ramp(abs(nx)-abs(nz),.1,.65))
    r=.43
   }
  }else if(id===71){
   const proj=mix(color(0,x,y),color(1,167.5-x,y),ramp(-z,-9,9))
   c=proj
   if(part.mat==='ember'){
    const X=x<73?56:x<119?99:135,B=X===56?129:X===99?126:98
    c=color(0,X+(x-X)*.71,Math.min(y,B-2.7))
   }else{
    let s=color(side,84+z*(nx<0?-.79:.79),y)
    c=mix(c,s,.88*ramp(abs(nx)-abs(nz),.25,.84))
   }
   r=.34
  }else if(id===72){
   if(part.mat){
    let blue=part.mat==='vein'
    let h=blue?color(0,104+10*sin(y*.16+x*.06),51+2.6*sin(z*.42+x*.09)-(x-100)*.04):color(0,82+3*cos(.33*x+.14*z),13+24*(.5+.5*sin(.109*y+.05*z)))
    let ar=color(0,clip(x,45,115),clip(y,9,80))
    let vf=color(0,102+10*sin(x*.13+y*.05+z*.09),49+2.65*cos(z*.42+x*.32+y*.46))
    c=mix(h,blue?vf:ar,.58).map(v=>v*(.82+.14*cos(.84*x+.71*y+.24*z)))
    c=mix(c,blue?[70,57,124]:[136,28,47],.17)
    if(part.bore){
     let [X,Y,Z,w,dx,dy,dz]=part.bore,l=(x-X)*dx+(y-Y)*dy+(z-Z)*dz
     let rad=sqrt(max(0,(x-X)**2+(y-Y)**2+(z-Z)**2-l*l))/w
     const edge=ramp(l,-3,0)
     c=mix(c,[228,117,129],edge*.63)
     c=mix([38,6,24],c,ramp(rad+.07*edge,.65,.82))
    }else c=c.map(v=>v*.82)
    r=.41
   }else{
    c=mix(color(0,x,y),color(1,167.5-x,y),ramp(-z,-8,8))
    c=mix(c,color(side,82+z*(side===2?.85:-.85),y),ramp(abs(nx)-abs(nz),.07,.6))
    r=.44
   }
  }else if(id===75){
   if(part.mat==='leaf'){
    const [s,u,h]=local
    const t=.08+.87*s
    const width=clip(1.13-2.85*(t-.46)**2,.18,1)
    const tx=244+93*(t-.69)**2+21*u*width+2.7*sin(part.start),ty=177-117*t-7*u*width
    c=color(0,tx/3.743,(316+ty)/3.743,iris)
    c=c.map(v=>v*(.78+.24*s+.19*h-.24*abs(u)))
    r=.7
   }else{
    let v=min(y,92)-max(0,y-92)*.55
    let f=color(0,83+(x-83)*.967,v),b=color(1,84-(x-83)*.953,v-1)
    c=mix(f,b,ramp(-z,-8,8))
    c=mix(c,color(side,84+z*(side===2?-.88:.88),v),ramp(abs(nx)-abs(nz),.01,.36))
    c=c.map(q=>q*(1-.66*ramp(y,94,129)))
    r=.5
   }
  }else if(id===76){
   if(part.mat==='gem'){
    c=color(0,x,y)
    if(c[1]>.44*c[0])c=color(0,104+4*sin(x*.32+z*.16),60+6*cos(y*.24+x*.1))
    r=.21
   }else{
    let f=color(0,x,y),b=color(1,167.5-x,y)
    let flank=color(side,(side===2?81:86)+z*(side===2?.77:-.77),y)
    c=mix(f,b,ramp(-z,-1.7,1.7))
    let cavity=ramp(y,13,22)*ramp(119-y,4,12)*(1-ramp(abs(x-82-.15*(y-62)),12,20))
    if(z>0)c=mix(c,f,cavity)
    c=mix(c,flank,(1-cavity*.92)*ramp(abs(nx)-abs(nz),.03,.62))
    if(y>122){
     let inner=color(0,89+(x-86)*.9,136-z*.68)
     let t=(1-ramp(Math.hypot((x-86)/22,z/14),.88,1.1))*ramp(y,123,128)
     c=mix(c,inner,t)
    }
    r=.72-.36*cavity*ramp(z,-1,3)
   }
  }else if(id===77){
   let u=x-82
   if(part.mat==='glass'){
    const a=Math.atan2(u,z),q=abs(a)
    const tx=82+u*(u>0?.76:.92),ty=y<66?y:67+(y-68)*.99
    const front=color(0,tx,ty),back=color(1,85-u*.87,ty)
    let profile=color(2,84+z*.76,ty)
    c=mix(mix(front,back,ramp(q,1,2.1)),profile,ramp(q,.87,1.41)*ramp(3.142-q,.87,1.41))
    if(y<34)c=color(1,85-.83*u,clip(y,21,30))
    if(y>145)c=mix(c,color(1,85-.62*u,151+z*.064),ramp(y,145,151))
    r=.26
   }else if(part.mat==='cord'||part.mat==='knot'){
    let cord=part.mat==='cord'
    c=cord?color(0,81+u*.72,clip(y,37,50)):color(0,105+1.6*sin(z*.54+y*.6),clip(y,41,68))
    if(!cord)c=color(0,82+6*sin(x*.3)+.86*(y-50),41+2*sin(1.07*z+.54*y))
    r=.76
   }else if(part.mat==='cork'){
    c=color(0,83+.87*u,y<8?9+z*.16:8+(y-8)*.83);r=.81
   }else if(part.mat==='fang'){
    c=color(0,115+.88*(x-115),clip(y,75,132))
    if(c[0]<122)c=color(0,119+3*sin(.27*x+.3*z),87+5*cos(.3*y))
    r=.47
   }else{
    c=color(0,119+(y-57)*.37+1.7*sin(x*.46),y)
    r=.71
   }
  }else if(id===80){
   if(part.mat==='fire')c=color(0,17.4+(x-28)*.58,102+(y-109)*.56)
   else{
    const u=(x-82)/51,v=z/51
    let front=color(0,68+46*u,57+(y-30)*.724+2*u)
    let rear=color(1,94-46*u,57+(y-30)*.724-2*u)
    let profile=color(side,84+v*(side===2?42:-42),40+(y-30)*.92)
    c=mix(mix(front,rear,ramp(-z,-5,5)),profile,ramp(abs(nx)-abs(nz),-.27,.24))
    let top=color(0,81+46*u-10*v,36+21*v+u*1.5)
    let under=color(1,65-24*u,94+31*v)
    c=mix(c,top,ramp(ny,.22,.85))
    c=mix(c,under,ramp(-ny,.5,.96)*ramp(52-max(abs(z),abs(x-82)),1,11))
    if(part.mat==='melt')c=color(0,34+(x-35)*.8,129+(y-136)*.68)
   }
   r=.49-.2*ramp(c[1],81,200)
  }else if(id===83){
   let front=color(0,x,y),back=color(1,167.5-x,y)
   c=mix(front,back,ramp(-z,-5,5))
   if(part.mat==='twist'){
    let prof=color(side,83+(nx<0?-z:z)*.81,y)
    c=mix(c,prof,.82*ramp(abs(nx)-abs(nz),.02,.58))
    if(x<85&&y>30)c=mix(c,color(0,90+(x-67)*.57,25+.56*(y-30)+.11*z),ramp(85-x,0,11)*ramp(y,28,37))
    r=.57
   }else if(part.mat==='collar'){
    c=front.map(v=>v*.87);r=.63
   }else if(part.mat==='fat'){
    if(c[1]<85||c[0]<155)c=color(0,44+10*sin(z*.11+x*.15),84+13*cos(y*.14))
    c=mix(c,color(side,(side===2?69:102)+z*.41,clip(y,43,105)),.58*ramp(abs(nx)-abs(nz),.2,.7))
    r=.27
   }else{
    c=color(0,86+3*sin(.27*x+.41*z),13+5*sin(.21*y)).map(v=>v*.8);r=.47
   }
  }else if(id===45){
   if(part.name==='MarrowRing'){
    const [row,u,v]=local
    const radius=Math.hypot(u,v)
    const center=color(0,87+u*.96,59+v*.74+u*.12)
    const cortex=color(0,103+6*sin(4*Math.atan2(v,u)+y*.022),79+clip(y-44,0,46))
    c=mix(center,cortex,ramp(row,5.9,7.6))
    c=c.map(q=>q*(1-.39*(1-ramp(abs(row-2.1),0,1.3))))
    r=radius<21?.48:.66
   }else{
    const dx=x-84,dy=y-84
    let along=dx*.86-z*.49,across=dx*.52+z*.86
    let top=color(1,84+.98*dx,62+.61*z)
    let flank=color(0,84+dx*.92,119+dy*.82-dx*.29)
    let rear=color(1,84-dx*.91,119+dy*.82+dx*.27)
    let sides=color(side,84+clip((nx<0?1:-1)*z,-55,55)*.49,110+.88*dy)
    let edge=color(1,83+45*sin(2*Math.atan2(z,dx)+.003*dy),118+dy*.69-7*sin(2*Math.atan2(z,dx)))
    let cut=mix(mix(flank,rear,ramp(-nz,-.12,.15)),sides,ramp(abs(nx)-abs(nz),-.01,.45))
    cut=mix(cut,edge,ramp(abs(dx),52,65)*.92)
    let base=color(1,83+along*.74,65+across*.47-along*.28)
    c=mix(mix(cut,top,ramp(ny,.19,.59)),base,ramp(-ny,.29,.8))
    r=.48
   }
  }else if(id===46){
   if(part.name.startsWith('Vessel')){
    const [row,u,v]=local
    let wall=color(0,84+u*7.7+v*.84,26-row*3.1)
    let cap=color(0,84+u*6,9+v*1.95)
    c=mix(wall,cap,ramp(row,4.2,5.1))
    let light=1+.28*(1-ramp(abs(row-4.3),.15,.84))-.67*ramp(row,5,6.6)
    c=c.map(q=>q*light);r=.43
   }else if(part.mat==='artery'){
    // Use the original branching pattern on raised vessels.
    const main=color(0,clip(x,45,119),clip(y,39,133))
    const aux=color(0,83+5*sin(x*.21+z*.44),44+2.7*sin(x*.5+.09*y))
    c=mix(aux,main,ramp(main[1],40,122))
    if(c[1]<83)c=mix(c,[244,169,132],.71)
    const shade=.86+.11*ramp(nz,-.24,.82)+.04*sin(y*.62+x*.76)
    c=c.map(q=>q*shade)
    r=.46
   }else{
    let sx=83+(x-83)*.957
    let face=color(0,sx,y)
    let back=color(1,167.5-sx,y)
    let profile=color(side,83+(nx<0?-1:1)*z*.92,y)
    c=mix(mix(face,back,ramp(-z,-8,8)),profile,ramp(abs(nx)-abs(nz),.03,.61))
    if(y<39)c=mix(color(0,81+(x-83)*.26,27+z*.32),c,ramp(y,30,39))
    r=.41
   }
  }else if(id===47){
   let [t,u,v]=local
   let front=color(0,83+(x-83)*.93,y)
   let rear=color(1,84-(x-83)*.93,y)
   const profile=color(side,83+(nx>0?-z:z)*.91,y)
   // Sample only the interior of each painted lobe at the contact zones.
   let x1=59+59*t,y1=75+14*u+9*cos(t*5)
   let paint=color(0,x1,y1)
   if(part.name==='RightLobe')paint=color(1,32+74*t,55+9*u+11*cos(t*5+.45))
   if(part.name==='LeftLobe')paint=color(0,17+33*t,98-38*t+8*u)
   if(part.name==='Caudate')paint=color(0,78+23*t,113+6*u)
   let views=mix(front,rear,ramp(-z,-6,9))
   if(views[1]>.6*views[0])views=color(0,89+20*t,63+9*v)
   let blend=ramp(abs(nx)-abs(nz),-.09,.52)
   c=mix(mix(views,profile,blend),paint,.16+.59*ramp(abs(ny),.65,.98))
   c=c.map((q,m)=>q*(.73+.27*ramp(abs(v),.02,.54))*(m===1?.93:1))
   r=.385
  }else if(id===48){
   const [s,u,v]=local
   const t=clip((s-6)/13),arch=sin(Math.PI*t)
   // Crop the usable granular field of the technical projection inside the ink.
   const ax=105-36*t,ay=25+108*t
   const span=9+15*arch
   const dorsal=color(0,ax+u*span,ay+u*5)
   const underside=color(1,ax+u*span,ay+u*5)
   const root=color(1,81+u*18+v*6,110-7.5*s+5*u)
   const base=mix(underside,dorsal,ramp(v,-.2,.25))
   const fold=color(1,81+15*v,31+s*4.5-2*u)
   c=mix(root,mix(base,fold,ramp(abs(u),.69,.99)*.73),ramp(s,3.8,7.3))
   if(c[0]<105)c=color(1,82+u*12,56+s*3.3)
   const line=clip((s-6)/13),ay2=clip(21+212*line+u*5,18,231)
   const ax2=clip(134-103*line+16*sin(2.9*line)+(16+32*arch)*u,14,159)
   const offset=(floor(ay2)*205+floor(ax2))*3
   const fx=ax2-floor(ax2),fy=ay2-floor(ay2)
   let detail=[0,1,2].map(m=>{
    let k=offset+m
    return (card[k]*(1-fx)+card[k+3]*fx)*(1-fy)+(card[k+615]*(1-fx)+card[k+618]*fx)*fy
   })
   if(detail[0]>108)c=mix(c,detail,.63*ramp(s,5,8)*ramp(v,-.25,.48))
   const center=(1-.12*Math.exp(-80*u*u)*arch)*(.99+.018*sin(u*240+3*s)*cos(s*45-19*u))
   c=c.map((q,j)=>q*center*(.66+.35*ramp(v,-.85,.29))*(.97+.026*cos(9*u+s*.81))*(j===0?1:.87))
   r=.47
  }else if(id===66){
   if(part.pool){
    const [cx,cz,w,d]=part.pool
    let u=(x-cx)/w,v=(z-cz)/d
    c=color(0,66+24*u,133+6.6*v)
    let glow=1-ramp(abs(Math.hypot(u,v)-.83),.016,.12)
    c=mix(c,[147,248,255],glow*.54).map((val,m)=>val*(1-.49*ramp(y,122,127))*(m===0?.73:1))
   }else if(part.bubble){
    const [bx,by,bz,w,h,j]=part.bubble
    const [tx,ty,scale]=[[85,47,5.7],[65,55,3.8],[142,105,6.4],[21,109,6]][j]
    c=color(0,tx+scale*(x-bx)/w,ty+scale*(y-by)/h)
    c=c.map(q=>q*(.82+.21*ramp(z-bz,-h,.5*h)))
   }else if(part.name==='Drip'){
    const h=clip((y-45)/43)
    let tx=111+21*sin(h*1.71)
    c=color(0,tx+.61*(x-tx),clip(y,45,85))
    if(c[2]<113)c=color(0,132+.3*(x-tx),80+(y-81)*.18)
   }else{
    let dx=x-82
    let fore=color(0,83+dx*.911,y)
    let back=color(1,84-dx*.91,y)
    let pro=color(2,84+(nx<0?1:-1)*z*.78,y)
    let body=mix(mix(fore,back,ramp(-z,-8,8)),pro,ramp(abs(nx)-abs(nz),.06,.53))
    let top=color(1,82-dx*.79,33+z*.44)
    body=mix(body,top,ramp(ny,.6,.98)*(1-ramp(y,25,48)))
    const theta=Math.atan2(z/46,dx/67),rho=Math.hypot(dx/67,z/46)
    let pool=color(0,85+42*sin(2*theta+.6*rho),116+6*rho+2*sin(4*theta))
    const edge=ramp(y,119,124)*(1-ramp(y,124,128))
    pool=mix(pool,[123,241,255],edge*.62).map(q=>q*(1-ramp(y,124,128)*.42))
    c=mix(body,pool,ramp(y,112,122))
   }
   if(c[0]>c[2]*.94&&c[1]<200)c=[29,137,231]
   if(y>118&&part.pool)c=mix(c,[8,90,177],ramp(y,123,127)*.7)
   r=.31
  }else if(id===40){
   if(part.bone){
    let [bx,by,bz,bw,dx,j]=part.bone
    const h=y-by,local=(x-bx-dx*clip(h/(68-by)))/bw,depth=(z-bz)/bw
    const t=clip(h/(64+3*j-by))
    let tx=24+9*t+clip(local*.68+depth*.5,-.83,.83)*7
    let shaft=color(0,tx,31+30*t).map(val=>val*(.91+.067*sin(4*local+2*depth+j*.6)))
    let top=color(0,24+local*8.6,27+depth*3.1)
    const inner=h-(z-bz)*.32+local*1.2
    c=mix(top,shaft,ramp(inner,.25,3.8)).map(q=>q*(1-.18*ramp(t,.78,1)))
    r=.63
   }else{
    let u=clip((x-83)/73,-1,1),h=clip((y-92-9*u-9*u*u-z*.11)/31,-1,1)
    let face=color(0,83+69*u,101+26*h+6*u+7*u*u)
    let rear=color(1,84-68*u,97+30*h-3*u+2*u*u)
    let edge=color(side,84+31*(nx<0?1:-1)*z/35,106+35*h)
    let surface=mix(face,rear,ramp(-z,-8,8))
    let skin=color(1,83-58*u,98+z*.65)
    c=mix(mix(surface,edge,ramp(abs(nx)-abs(nz),-.21,.27)),skin,ramp(abs(ny),.44,.82))
    r=.46
   }
  }else if(id===41){
   let [s,u,v,frac]=local
   let a=Math.atan2(u,v),start=s<.1
   const phase=clip(frac),tile=Math.floor(s+.015)
   // Sample only the interior of a single painted scute. The edge follows the modelled lip.
   const q=2/Math.PI*Math.asin(sin(3*a+.3+sin(tile*3.71)*.4))
   const shift=sin(tile*2.4)
   let tx=335+58*q+shift*5
   let ty=980-52*phase-19*q+shift*5
   const copper=color(2,tx/3.743,(ty-627)/3.743)
   let red=color(3,167.5-tx/3.743,(ty-627)/3.743)
   const speckle=.043*cos(q*48+13*s)*sin(77*s-q*34)+.037*sin(23*a+35*s)*cos(14*s)
   c=mix(copper,red,ramp(shift,-.9,.9))
   let light=.96-.48*ramp(phase,.69,.97)+.13*cos(a)+.045*sin(tile*7)+speckle
   const edge=1-ramp(abs(phase-.22),.008,.065)
   const seam=(1-ramp(abs(sin(2*a+.12*sin(5*s))),.02,.105))*.52
   c=mix(c.map(w=>w*light),[235,142,86],max(seam,edge*.76))
   if(start){
    let meat=color(0,89-u*24,112-v*24+u*5)
    let rim=color(0,69+1.4*sin(a*7),119+2*sin(3*a))
    let radius=Math.hypot(u,v)
    let cut=mix(meat,rim,ramp(radius,.8,.93))
    c=mix(cut,c,ramp(s,.012,.06))
   }
   r=start?.42:.64
  }else if(id===42){
   if(part.mat==='cord'){
    const a=Math.atan2(z/36.6,(x-84)/59)
    let d=y-(part.begin===320?83-2.3*cos(a):90+2.3*cos(a))
    const b=a*47+d*.58+sin(a*8)*.45
    let val=(.81+.21*cos(b)-.29*Math.pow(.5-.5*cos(b),5)+.045*sin(3*b))*(1-.59*ramp(abs(d),1.85,3.55))
    let thread=color(1,83+31*sin(a*3),83+1.55*sin(b))
    c=mix([215*val,154*val,88*val],thread,.16)
    r=.76
   }else if(part.mat==='knot'){
    c=color(0,91.7+(x-91)*.83,81.7+(y-85)*.85);r=.76
   }else if(part.bean){
    const [bx,by,bz,j]=part.bean
    const [tx,ty]=[[234,194],[259,166],[305,168],[343,143],[382,130],[357,176],[286,184],[318,196],[346,221],[297,245],[224,231],[282,223]][j]
    c=color(0,(tx+(x-bx)*1.98)/3.743,(ty+(y-by)*2.1)/3.743)
    c=c.map(v=>v*(.71+.28*ramp(z-bz,-4,4)+.065*sin(j*4)))
    r=.42
   }else if(part.mat==='fill'){
    c=color(0,75+(x-84)*.5,49+(y-56)*.51+z*.23)
    c=c.map(v=>v*.8);r=.48
   }else{
    let back=color(1,83-(x-84)*.91,clip(y,17,134))
    let front=color(0,84+(x-84)*.95,clip(y,75,136))
    let profile=color(side,83+(nx<0?-z:z)*.69,clip(y,31,133))
    let linen=mix(front,back,ramp(-z,-7,7))
    let cuff=color(1,83-(x-84)*.9,clip(y*.78+10+z*.1,16,75))
    c=mix(mix(linen,profile,ramp(abs(nx)-abs(nz),.03,.62)),cuff,1-ramp(y,74,81))
    let fold=Math.atan2(z/.65,x-84)
    let under=color(1,84-(x-84)*.81,116+z*.59)
    c=mix(c,under,ramp(y,128,140))
    c=c.map(v=>v*(.94+.08*cos(fold*9+1.5))*(1-.26*(1-ramp(abs(y-87),6,11))))
    r=.83
   }
  }else if(id===43){
   let [t,u,v]=local
   const j=part.strip
   if(j===0||j===2)t=1-t
   const wide=j===4||j===0||j===2
   let sy=wide?98+t*389:65+t*391
   let sx=wide?200+151*t-u*(72-22*t)+8*sin(10*t):390+63*t-u*42-3*sin(9*t)
   if(j===0||j===1){sx+=10*sin(t*4);sy+=10*cos(t*5)}
   let cut=color(v>0?0:1,sx/3.743,sy/3.743)
   let sideCut=color(side,side===2?98+4*v:70-4*v,25+113*t)
   let edge=max(abs(u),abs(t*2-1))
   let stroke=1-ramp(abs(edge-.9),0,.06)
   c=mix(cut,sideCut,1-ramp(abs(v),.38,.83))
   c=mix(c,[234,124,57],stroke*.49)
   c=c.map(q=>q*(1-.36*ramp(edge,.93,1))*(.87+.035*j+.06*cos(22*u+8*t)))
   r=.71
  }else if(id===44){
   const [h,u,v]=local
   let dx=u*(nz<0?-1:1),dz=v*(nx<0?1:-1)
   const profile=h< -20?51+(h+20)*1.02:51+(h+20)*1.31
   let face=color(nz<0?1:0,83+67*dx,profile+8*dx*dx+dx*2)
   let other=color(side,83+28*dz,52+(h+20)*1.52+dz*dz*5)
   let body=mix(face,other,ramp(abs(nx)-abs(nz),-.26,.32))
   let top=color(0,84+58*u,39+8*v+3*u*u).map(val=>val*(.93+.04*sin(u*16)))
   let base=color(0,83+56*u,124+v*5)
   c=mix(mix(body,top,1-ramp(h,-42,-35)),base,ramp(h,40,44))
   r=c[1]>104?.51:.43
  }else if(id===30){
   const X=x-84,H=(y-84)*.8-z*.6,D=(y-84)*.6+z*.8
   const u=X/70,v=(D+.23*X)/46,theta=Math.atan2(v,u)
   const rad=Math.hypot(u,v)/(1+.068*cos(3*theta+.65)+.032*sin(5*theta)+.016*cos(8*theta+.6)+.012*sin(13*theta+H*.04))
   const A=u*(H<0?1:-1),B=v
   let cut=color(1,83+54*A,63+31*B-17*A,marble)
   const q=theta*2+.026*sin(H*.17+theta*6)+.016*sin(H*.28)
   let vertical=color(1,84+43*(2/Math.PI)*Math.asin(sin(q)),120+H*.82-11*sin(q)+1.4*cos(q*3),marble)
   let lip=color(0,51+3.7*sin(theta*13+H*.13),135+H*.48+1.6*cos(theta*27))
   let rim=rad+.013*sin(9*theta)+.008*cos(17*theta)
   let fat=ramp(rim,.82,.872)*(1-ramp(rim,.96,1.01))
   let vein=ramp(cos(5*theta+.22*sin(H*.18+theta*3)+.025*H),.95,.99)
   let top=ramp(abs(H),14,19)*(1-ramp(rad,.94,1.01))
   c=mix(mix(vertical,lip,vein*.87),mix(cut,lip,fat),top)
   r=.46
  }else if(part.pen){
   const [px,py,dx,dy,w,b,len]=part.pen
   const t=clip(((x-px)*dx+(y-py)*dy)/(len*len))
   const u=clip((((y-py)*dx-(x-px)*dy)/len-b*4*t*(1-t))/w,-1,1)
   const kind=part.mat,j=part.begin,blue=kind==='navy'
   const right=nx<0?2:3
   const palette=id===34?
   {navy:[[354,399,358,546,23],[409,385,438,501,18],[427,291,460,415,16],[385,345,399,422,13]],
    amber:[[232,332,250,285,13],[219,282,249,230,14],[244,243,287,194,12]],
    buff:[[264,402,225,529,21],[296,325,334,432,15],[274,207,328,128,15]]}:
   {navy:[[361,465,294,570,16],[199,134,160,29,17],[165,128,132,60,14],[430,121,383,27,17]],
    amber:[[197,307,216,253,13],[202,278,247,228,12],[221,230,225,195,11],[209,307,243,276,12]]}
   let choices=palette[kind],ii=(Math.floor(j/13)+part.name.length)%choices.length
   let [ax,ay,bx,by,h]=choices[ii],l=Math.hypot(bx-ax,by-ay)
   let m=t*.9+.05,off=h*u*(ii%2?1:-1)
   let tx=ax+(bx-ax)*m-(by-ay)/l*off,ty=ay+(by-ay)*m+(bx-ax)/l*off
   let face=color(0,tx/3.743,ty/3.743)
   let ref=nz<0?color(1,167.5-x,y):color(0,x,y)
   let edge=(1-ramp(abs(u),.57,.96)*.61)*(1-ramp(t,.87,1)*.52)*(1-.18*ramp(abs(nx),.5,1))
   const barbs=.04*sin(86*t+abs(u)*11+sin(25*t)+j)
   let factor=(.54+.46*ramp(t,.08,.51)+barbs)*edge*(.95+.09*sin(j))
   c=mix(face,ref,blue?.13:.24).map(v=>v*factor)
   let line=(1-ramp(abs(u+.02*sin(t*8)),.007,.06))*(1-ramp(t,.86,1))
   c=mix(c,blue?[212,151,78]:[255,226,164],line*(blue?.7:.46))
   r=blue?.64:.52
  }else if(id===35){
   const [cx,cy,cz,angle,lift]=part.cut
   let u=(x-cx)*cos(angle)+(y-cy)*sin(angle)
   let v=y-cy-sin(angle)*u-lift*(u/70)**2
   u=(x-cx+v*sin(angle))/cos(angle)
   const h=Math.max(9,32*Math.sqrt(max(.05,1-(u/71)**2)))
   const q=clip((y-cy-u*sin(angle)-lift*(u/70)**2)/h,-1,1)
   const t=clip(u/69,-1,1),e=sqrt(max(.05,1-t*t))
   const fore=cz>8,mid=!fore&&cz>=-8
   let sx=(fore?78:89)+t*(fore?60:56)-q*6
   let sy=fore?109+26*t+5*t*t+q*31*e:mid?72+23*t+11*t*t+q*12*e:42+21*t+23*t*t+q*26*e
   if(mid){sx=78+t*56-q*6;sy=111+26*t+5*t*t+q*24*e} let base=color(0,sx,sy)
   let back=color(1,167.5-sx,sy)
   let fillet=mix(base,back,ramp(cz-z,-4,4))
   let skin=color(0,92+36*t+3*sin(z*.24),21+12*t+18*t*t+5*sin(z*.14))
   c=mix(fillet,skin,ramp(-q,.65,.95)*.94)
   let endFace=color(side,80+(z-cz)*.41*(nx<0?1:-1),103+q*19+(z-cz)*.61);c=mix(c,endFace,ramp(abs(t),.81,.98)*.88)
   r=.41
  }else if(id===36){
   let [cx,cy,cz]=part.slice,t=y-cy-z*.238
   let h=[53,97,137][+part.name.at(-1)]+t*.71
   let short=color(side,83+(z-cz)*.88*(nx<0?1:-1),h)
   let long=color(nz<0?1:0,83+(x-cx)*.935*(nz<0?-1:1),h)
   let flesh=mix(long,short,ramp(abs(nx)-abs(nz),-.32,.32))
   let rind=color(0,83+(x-cx)*.9,22+(z-cz)*.19+sin(x*.53)*.34-(t+21)*.87)
   let underside=color(0,83+(x-cx)*.91,52+(z-cz)*.32);c=mix(mix(flesh,rind,ramp(-t,14,18)),underside,ramp(t,18,21))
   r=t<-14?.63:.45
  }else if(part.link){
   const [cx,cy,cz,angle,len,w,bend]=part.link
   let dx=cos(angle),dy=sin(angle),t=((x-cx)*dx+(y-cy)*dy)/len
   let q=((y-cy)*dx-(x-cx)*dy-bend*(1-t*t))/w
   let T=clip(t,-.91,.91),U=clip(q,-.91,.91)
   let ax=cx+dx*T*len*.91-dy*(U*w*.87+bend*(1-T*T))
   let ay=cy+dy*T*len*.91+dx*(U*w*.87+bend*(1-T*T))
   let face=mix(color(0,ax,ay),color(1,167.5-ax,ay),ramp(cz-z,-3,3))
   let round=color(side,79+(z-cz)*.78,82+T*44)
   c=mix(face,round,ramp(abs(q),.58,.97)*.86)
   r=.45
  }else if(id===37){
   let top=y<70
   c=color(0,(top?83:115)+(x-(top?83:115))*.75,top?clip(y,9,33):clip(y,109,134))
   r=.73
  }else if(part.cube){
   let [X,Y,D,w,h,d,...M]=part.cube
   let a=x-84-X,b=(y-83)*.916515-z*.4+83-Y,l=z*.916515+(y-83)*.4-D
   const project=(k,size)=>(M[k]*a+M[k+1]*b+M[k+2]*l)/size
   let u=project(0,w),v=project(3,h),t=project(6,d)
   let j=+part.name.slice(5)
   function patch(corners,q,p){
    q=clip(.5+.47*q);p=clip(.5+.47*p)
    let [ax,ay,bx,by,cx,cy,dx,dy]=corners
    let x=(ax*(1-q)+bx*q)*(1-p)+(cx*(1-q)+dx*q)*p
    let y=(ay*(1-q)+by*q)*(1-p)+(cy*(1-q)+dy*q)*p
    return color(0,x/2.39,y/2.39)
   }
   let top=patch([166,229,226,246,123,246,175,268],j%2?u:-u,t)
   let face=patch([116,253,172,270,112,319,166,348],u,v)
   let dark=patch([177,273,228,254,173,341,245,309],-t,v)
   let sideFace=mix(face,dark,ramp(abs(u)-abs(t),-.12,.13));const alt=ramp(abs(u)-abs(t),-.12,.13)
   if(j%3===0)sideFace=mix(patch([311,261,360,247,302,312,358,289],u,v),patch([116,253,172,270,112,319,166,348],-t,v),alt)
   if(j%3===1)sideFace=mix(patch([34,219,74,227,33,264,71,294],-u,v),patch([174,275,225,257,174,337,238,307],t,v),alt)
   c=mix(sideFace,top,ramp(abs(v)-max(abs(u),abs(t)),-.12,.08))
   let border=min(1,max(min(abs(u),abs(v)),min(abs(v),abs(t)),min(abs(t),abs(u))))
   let ridge=ramp(border,.83,.97)*(.55+.4*sin(4*j+v*3+u*2+t))
   c=mix(c,[255,166,148],ridge).map(val=>val*(.91+.1*sin(17*j)))
   r=.43
  }else if(id===39){
   let upper=y<61,tx=84+(x-83)*.95
   let front=color(0,tx,y),back=color(1,167.5-tx,y)
   let profile=color(side,83+z*(nx<0?1:-1)*(upper?.8:.76),y)
   c=mix(mix(front,back,ramp(-nz,-.12,.12)),profile,ramp(abs(nx)-abs(nz),-.18,.26))
   if(y<34){
    let h=y-z*.36,radius=Math.hypot(x-84,z/.95)
    let inner=color(0,85+(x-84)*.79,12+z*.29)
    let rim=color(0,84+(x-84)*.94,12+z*.34)
    let cyl=color(0,84+12*sin(Math.atan2(z,x-84)*2),21+(.63*(h-10)))
    let cavity=radius<11&&h>11&&h<30
    c=mix(mix(cyl,mix(inner,rim,ramp(radius,10,12)),cavity?1:1-ramp(h,10.5,17)),c,ramp(y,25,34))
   }
   r=upper?.63:.49
  }else if(part.mat==='bone'){
   let j=+part.name.slice(-1),cx=[46,78,105,131][j],h=[10,11,17,23][j],end=[40,69,97,128][j]
   let dx=x-(y<85?cx+[10,7,5,1][j]*clip((y-h)/47):end)
   let u=(dx*.69+(z+(y>85?-6:6))*.47)
   c=color(0,46+clip(u,-7,7)+.21*clip(y-h,0,45),14+(y-h)*.68)
   if(y>82)c=color(0,40+clip(u,-6,6),126+(y-115)*.45)
   if(y>140&&ny<-.45)c=color(0,40+dx*.7,141+(z-7)*.23)
   if(y<16+h&&ny>.6)c=color(0,47+dx*.65,16+(z+6)*.46)
   let shade=1-.19*ramp(y,45,59)*(1-ramp(y,124,134))
   c=c.map(v=>v*shade)
   r=.64
  }else if(part.mat==='herb'){
   c=color(0,86+(x-86)*.77,clip(y,13,28))
   if(c[1]<c[0]*.78)c=[97+31*cos(x),101+29*cos(x),26]
   r=.65
  }else if(part.mat==='string'){
   let q=Math.atan2(y-86-.39*z,x-82+.24*z),t=Math.hypot(y-86-.39*z,x-82+.24*z)-59
   let l=1+.22*sin(q*95+1.5*t)-.12*abs(t)
   c=[214*l,153*l,86*l];r=.76
  }else{
   let front=color(0,x,y),rear=color(1,167.5-x,y)
   let sw=ramp(-nz,-.12,.12),w=ramp(abs(nx)-abs(nz),-.16,.22),profile
   if(id===31){
    profile=color(side,83+(side===2?z:-z)*.85,clip(y,58,125))
    if(y<68){let ty=68+(y-68)*.51+z*.13;front=color(0,clip(x,35,135),ty);rear=color(1,clip(167.5-x,35,135),ty+3)}
    r=.43
   }else if(id===32){
    let u=x-82+.24*z,v=y-86-.39*z
    front=color(0,71+u,106+v*.85)
    rear=color(1,83-u*1.1,86+v*1.04)
    profile=color(side,83+(side===2?-z:z)*1.13,87+v*1.04)
    w=1-ramp(abs(z),40,49);sw=z<0?1:0
    if(abs(v)>39&&abs(z)<41){let top=color(1,83-u*.51,82+z*.9);profile=mix(profile,top,ramp(abs(v),39,50))}
    r=.5
   }else if(id===33){
    let left=part.name==="Talon"
    let cx=left?58:119;front=color(0,cx+(x-cx)*.93,y);rear=color(1,167.5-cx-(x-cx)*.93,y);profile=color(left?2:3,(left?84:77)+z*.49,y)
    w=ramp(abs(nx)-abs(nz),.22,.78)*.78
    sw=ramp(-z,-4,4);r=.62
   }else{
    let cx=86+(76-y)*.12;front=color(0,cx+(x-cx)*.907,y+2);rear=color(1,167.5-cx-(x-cx)*.907,y+2);profile=color(side,81+(side===2?-z:z)*.91,y)
    w=ramp(abs(nx)-abs(nz),.26,.78)*.86
    sw=ramp(-z,-3,3);r=.63
   }
   c=mix(mix(front,rear,sw),profile,w)
  }
  for(let j=0;j<3;j++)tex[3*k+j]=clip(c[j],0,255)
  rough[k]=clip(255*r+(.47-(c[0]+c[1]+c[2])/765)*57,52,224)
 }
 const canv=createCanvas(W,W),ctx=canv.getContext('2d')
 ctx.fillStyle='#132526';ctx.fillRect(0,0,W,W)
 const pos=mapping.map(i=>p[i]),nrm=mapping.map(i=>normals.slice(3*i,3*i+3))
 const coords=uv.map(v=>v.map(t=>t*W))
 for(let [j,face] of idx.entries()){
  let part=parts.find(o=>j>=o.begin&&j<o.begin+o.count)
  const S=part.surface?face.map(i=>part.surface[mapping[i]-part.start]):null
  let [a,b,c]=face.map(i=>coords[i]),[A,B,C]=face.map(i=>pos[i]),[D,E,H]=face.map(i=>nrm[i])
  let [x1,y1]=a,[x2,y2]=b,[x3,y3]=c,det=(x2-x1)*(y3-y1)-(y2-y1)*(x3-x1)
  if(abs(det)<.01)throw Error('UV collapsed '+j)
  area+=abs(det)/2
  ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.closePath()
  ctx.fillStyle='#284949';ctx.fill();ctx.strokeStyle='#a5dad1';ctx.lineWidth=1.3;ctx.stroke()
  for(let y=floor(min(y1,y2,y3));y<max(y1,y2,y3);y++)for(let x=floor(min(x1,x2,x3));x<max(x1,x2,x3);x++){
   let u=((x+.5-x1)*(y3-y1)-(y+.5-y1)*(x3-x1))/det,v=((y+.5-y1)*(x2-x1)-(x+.5-x1)*(y2-y1))/det,t=1-u-v
   if(min(u,v,t)<0)continue
   let k=y*W+x
   if(mask[k]&&min(u,v,t)>1e-6)overlap++
   mask[k]=1;used++
   paint(part,A[0]*t+B[0]*u+C[0]*v,-(A[1]*t+B[1]*u+C[1]*v),A[2]*t+B[2]*u+C[2]*v,D[0]*t+E[0]*u+H[0]*v,D[1]*t+E[1]*u+H[1]*v,D[2]*t+E[2]*u+H[2]*v,k,S?S[0].map((p,m)=>p*t+S[1][m]*u+S[2][m]*v):null)
  }
 }
 if(overlap)throw Error('UV overlap '+overlap)
 for(let s=1;s<=12;s++)for(let k=W;k<K-W;k++){
  if(mask[k])continue
  let m=mask[k-1]===s?k-1:mask[k+1]===s?k+1:mask[k-W]===s?k-W:mask[k+W]===s?k+W:-1
  if(m===-1)continue
  mask[k]=s+1;rough[k]=rough[m];for(let j=0;j<3;j++)tex[3*k+j]=tex[3*m+j]
 }
 fs.writeFileSync('UV/'+id+'.png',canv.toBuffer('image/png'))
 let raw=(buf,width,channels)=>sharp(buf,{raw:{width,height:width,channels}})
 let base=raw(tex,W,3)
 await base.clone().png().toFile('Maps/'+id+'-BaseColor.png')
 let small=await base.clone().resize(L).greyscale().blur(.73).raw().toBuffer()
 let rmap=await raw(rough,W,1).resize(L).greyscale().raw().toBuffer()
 let N=Buffer.alloc(L*L*3),R=Buffer.alloc(L*L*3)
 for(let k=0;k<L*L;k++){
  let x=(small[k-1]-small[k+1])*.004||0,y=(small[k+L]-small[k-L])*.004||0,d=127/Math.hypot(x,y,1)
  N[k*3]=round(128+x*d);N[k*3+1]=round(128+y*d);N[k*3+2]=round(128+d)
  R[k*3]=255;R[k*3+1]=rmap[k]||180
 }
 const normal=await raw(N,L,3).png().toBuffer(),mr=await raw(R,L,3).png().toBuffer()
 fs.writeFileSync('Maps/'+id+'-Normal.png',normal)
 await raw(rmap,L,1).greyscale().png().toFile('Maps/'+id+'-Roughness.png')
 let images=[await base.jpeg({quality:96,chromaSubsampling:'4:4:4'}).toBuffer(),normal,mr]
 const tilt=({30:Math.asin(.6),38:Math.asin(.4)})[id]||0
 if(tilt){
  const axis=new T.Vector3(1,0,0)
  g.rotateX(-tilt)
  for(let i=0;i<pos.length;i++){
   pos[i]=new T.Vector3(...pos[i]).applyAxisAngle(axis,-tilt).toArray()
   nrm[i]=new T.Vector3(...nrm[i]).applyAxisAngle(axis,-tilt).toArray()
  }
 }
 if(id===36){
  for(let i=0;i<pos.length;i++){
   pos[i]=[pos[i][0],pos[i][1]+pos[i][2]*.238,pos[i][2]]
   nrm[i]=new T.Vector3(nrm[i][0],nrm[i][1],nrm[i][2]-.238*nrm[i][1]).normalize().toArray()
  }
  g.setAttribute("position",new T.Float32BufferAttribute(pos.flat(),3))
 }
 if(minerals)mineral.facets(T,pos,nrm,uv,idx,parts)
 const bounds=new T.Box3().setFromBufferAttribute(g.attributes.position),center=bounds.getCenter(new T.Vector3()),scale=2/Math.max(...bounds.getSize(new T.Vector3()).toArray())
 center.y=bounds.min.y
 const verts=pos.map(v=>new T.Vector3(...v).sub(center).multiplyScalar(scale).toArray())
 let bin=[],bufferViews=[],accessors=[],offset=0
 function block(b,target){let i=bufferViews.push({buffer:0,byteOffset:offset,byteLength:b.length,target})-1;let pad=(-b.length)&3;bin.push(b,Buffer.alloc(pad));offset+=b.length+pad;return i}
 function attr(data,type,componentType=5126){
  const values=componentType===5126?new Float32Array(data.flat()):new Uint16Array(data.flat())
  return accessors.push({bufferView:block(Buffer.from(values.buffer),componentType===5126?34962:34963),componentType,type,count:type==='SCALAR'?values.length:data.length})-1
 }
 let attributes={POSITION:attr(verts,'VEC3'),NORMAL:attr(nrm.map(v=>Array.from(v)),'VEC3'),TEXCOORD_0:attr(uv,'VEC2')},indices=attr(idx,'SCALAR',5123)
 for(let [key,fn] of [['min',min],['max',max]])accessors[0][key]=[0,1,2].map(j=>fn(...verts.map(v=>Math.fround(v[j]))))
 const tangentGeo=new T.BufferGeometry()
 tangentGeo.setAttribute('position',new T.Float32BufferAttribute(verts.flat(),3))
 tangentGeo.setAttribute('normal',new T.Float32BufferAttribute(nrm.flatMap(v=>Array.from(v)),3))
 tangentGeo.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2))
 tangentGeo.setIndex(idx.flat());tangentGeo.computeTangents()
 let tans=verts.map((_,j)=>Array.from(tangentGeo.attributes.tangent.array.slice(j*4,j*4+4)))
 attributes.TANGENT=attr(tans,'VEC4')
 const gltf={asset:{version:'2.0',generator:'Guild · Three.js '+T.REVISION+' / xatlas'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:a.name,mesh:0}],meshes:[{name:a.name,extras:{parts:parts.map(({name,begin,count})=>({name,begin,count}))},primitives:[{attributes,indices,material:0}]}],materials:[{name:a.name,normalTexture:{index:1},pbrMetallicRoughness:{baseColorTexture:{index:0},metallicRoughnessTexture:{index:2},metallicFactor:0,roughnessFactor:1}}],images:images.map((b,i)=>({bufferView:block(b),mimeType:i?'image/png':'image/jpeg'})),textures:images.map((_,source)=>({source})),accessors,bufferViews,buffers:[{byteLength:offset}]}
 let json=Buffer.from(JSON.stringify(gltf));json=Buffer.concat([json,Buffer.alloc((-json.length)&3,32)])
 const ints=(...a)=>Buffer.from(new Uint32Array(a).buffer)
 let bytes=Buffer.concat([ints(0x46546c67,2,28+json.length+offset,json.length,0x4e4f534a),json,ints(offset,0x004e4942),...bin])
 fs.writeFileSync('Models/'+id+'.glb',bytes)
 const stats={id,title:a.name,bytes:bytes.length,triangles:idx.length,vertices:verts.length,charts:a.charts,coverage:round(1000*area/K)/10,overlap,parts:parts.map(o=>[o.name,o.count])}
 console.log(id,stats.bytes,stats.charts,stats.coverage)
 fs.writeFileSync('QA/'+id+'.json',JSON.stringify(stats,null,2))
}
