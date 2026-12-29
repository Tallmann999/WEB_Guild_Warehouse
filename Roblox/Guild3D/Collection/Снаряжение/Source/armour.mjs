// Armour. Work in the painted 627px quadrants. Keep the four views
// independent, including the direction of the turn in the lower row.
const {PI,sin,cos,min,max,sign,abs,hypot}=Math
const tau=2*PI,px=167.5/627
const sp=(t,p)=>sign(t)*abs(t)**p
const clamp=(t,l=0,h=1)=>max(l,min(t,h))
const ease=(t,a,b)=>{let q=clamp((t-a)/(b-a));return q*q*(3-2*q)}
const mix=(c,d,t)=>c.map((v,i)=>v+(d[i]-v)*t)
const shade=(c,k)=>c.map(v=>v*k)
const interp=(q,arr)=>{const a=clamp(q,0,arr.length-1.00001),i=Math.floor(a);return arr[i]+(arr[i+1]-arr[i])*(a-i)}
const sample=(color,n,x,y)=>color(n,x*px,y*px)

export function sculpt(id,{T,P,F,parts,shell,seq,tube}){
 // Closed sections along a length, with independent face parameters.
 function stack(name,mat,n,m,f,props={},power=.66,phase=0){
  const surface=[]
  const rings=seq(m,j=>seq(n,i=>{
   const a=tau*(i+phase)/n,u=sp(cos(a),power),v=sp(sin(a),power)
   surface.push([j,u,v]);return f(j,u,v)
  }))
  shell(name,rings,mat)
  Object.assign(parts.at(-1),{...props,surface:[...surface,[0,0,0],[m-1,0,0]]})
 }
 function loop(name,mat,n,m,f,props={}){
  const start=P.length,begin=F.length,surface=[]
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=tau*i/n,b=tau*(j+.5)/m
   const u=sp(cos(b),.26),v=sp(sin(b),.26)
   const [x,y,z]=f(a,u,v)
   P.push(new T.Vector3(x,-y,z));surface.push([cos(a),sin(a),u,v])
   const k=start+i*m+j,l=start+i*m+(j+1)%m,r=start+((i+1)%n)*m+j,s=start+((i+1)%n)*m+(j+1)%m
   F.push([k,l,r],[l,s,r])
  }
  parts.push({name,mat,start,end:P.length,begin,count:F.length-begin,surface,...props})
 }
 if(id===26){
  // Palm core and broad flared upper cuff. Recess the leather wrist
  // between the bottom of the cuff and the overlapping metacarpal lames.
  const body=[
   [208,314,99,66,-16,16],[220,314,103,71,-15,15],
   [258,314,95,66,-8,14],[267,314,92,60,-6,15],
   [284,312,84,54,0,14],[305,311,85,54,4,13],
   [336,309,94,58,14,9],[374,305,104,62,20,7],
   [398,298,111,63,22,6],[418,296,111,60,27,5],
   [446,291,102,47,38,5],[459,290,87,37,43,6]]
  stack('Palm','palm',8,12,(j,u,v)=>{
   const [y,x,w,d,z,bend]=body[j]
   return [x+w*u,y+bend*(1-v)+4*u,z+d*v]
  },{},.65)
  const fan=[[204,103,230,221,22],[250,56,267,208,27],[314,27,314,202,29],[375,54,359,206,27],[423,98,397,218,23]]
  fan.forEach(([x,y,X,Y,w],i)=>{
   const k=i-2
   stack('Vambrace_'+i,'fan',6,3,(j,u,v)=>{
    const t=[0,.18,1][j],a=(X-x)/(Y-y),r=w*[.65,1,.76][j]
    return [x+(X-x)*t+u*r,y+(Y-y+20)*t-a*u*r,-18+k*k*2+18*(1-t)+v*(63-4*k*k)*[.79,1,1][j]]
   },{i},.41,.5)
  })
  stack('Wrist_strap','belt',8,4,(j,u,v)=>{
   const w=[90,95,94,89][j]
   return [312+w*u,[271,275,302,307][j]+14*(1-v)+5*u,1+[63,68,67,62][j]*v]
  },{},.55)
  stack('Clasp','clasp',6,4,(j,u,v)=>{
   let yy=[282,291,328,337][j]
   return [405+u*[14,18,18,14][j]+v*11,yy,24-u*[14,18,18,14][j]+v*16]
  },{},.36,.5)
  // Two distinct raised plates, each curled back around the palm.
  for(let i=0;i<2;i++){
   stack('Lame_'+i,'plate',6,4,(j,u,v)=>{
    const t=[0,.15,.87,1][j],w=(86+i*12+16*t),r=([.66,1,1,.81][j])
    return [306-7*i+w*u,302+51*i+55*t+2.5*u*u,70+14*i-17*u*u+24*v*r+11*t]
   },{i},.52,.5)
  }
  // Fingertips bend back towards the palm. The fifth finger has its own
  // oblique joint axis and begins at the side of the wrist.
  const fingers=[[217,204,546,21],[258,254,577,24],[310,310,591,26],[361,372,580,25],[393,430,531,24]]
  fingers.forEach(([x,X,Y,r],i)=>{
   const thumb=i===4,dy=Y-(thumb?338:402),z=82-3*(i-1.8)**2
   stack(thumb?'Thumb':'Digit_'+i,'finger',6,7,(j,u,v)=>{
    const t=[0,.22,.35,.406,.78,.924,1][j]
    const w=r*[.85,1.04,1,.88,.96,.89,.61][j]
    const q=thumb?1-(1-t)**1.85:t
    return [x+(X-x)*q+w*u,Y-dy*(1-t)+(thumb?-u*6:0),
     (thumb?17+9*sin(PI*t):z-26*(1-t)**3-41*t*t)+v*w*1.23]
   },{i},.56,.5)
  })
 }else if(id===27){
  for(const s of [-1,1]){
   const X=312+s*118
   // Descend into the lining before turning the rim out and down.
   const boot=[
    [218,64,76,-100],[63,73,93,-103],[43,86,109,-103],
    [53,106,129,-103],[112,101,123,-102],[171,107,130,-100],
    [184,95,111,-98],[254,97,115,-101],[377,84,100,-108]]
   stack('Shaft_'+s,'shaft',12,9,(j,u,v)=>{
    const [y,w,d,z]=boot[j]
    return [X+w*u,y+5*u+3.5*sin(6*u+2*v)+((j===6||j===7)?13*u*s:0),z+d*v]
   },{s},.83)
   // Each instep row has a different toe extension and heel elevation.
   const foot=[[258,84,5,-205],[280,92,18,-215],[314,85,33,-208],
    [346,96,63,-221],[375,94,109,-215],[409,98,185,-225],
    [458,103,232,-227],[514,95,237,-226]]
   stack('Vamp_'+s,'foot',8,8,(j,u,v)=>{
    const [y,w,b,a]=foot[j],z=(a+b+(b-a)*v)*.5
    return [X+u*w,y-(j===7?30*ease(-z,-8,118):0),z]
   },{s},.62)
   // The sole is extruded fore to aft. Keep the notch in front of the heel.
   const sole=[[246,52,509,549],[214,100,506,564],[114,111,504,564],
    [45,103,499,563],[-31,92,479,529],[-74,86,474,521],
    [-83,94,474,561],[-201,102,471,560],[-239,74,475,555]]
   stack('Sole_'+s,'sole',6,9,(j,u,v)=>{
    let [z,w,a,b]=sole[j]
    return [X+u*w,(a+b+(b-a)*v)*.5,z]
   },{s},.24,.5)
   stack('Buckle_'+s,'buckle',6,4,(j,u,v)=>{
    return [X+s*(102+v*15),[151,161,219,230][j]+2*u+3*s,-77+5*s+u*[29,41,40,28][j]]
   },{s},.35,.5)
  }
 }else if(id===28){
  // A soft bundle pinched under both straps with raised rolled shoulders.
  const bulk=[[53,181,58],[71,225,83],[122,247,99],[246,253,106],
    [315,242,99],[395,254,108],[467,249,102],[526,226,79],[547,190,57]]
  stack('Folded_mail','mail',16,9,(j,u,v)=>{
   const [y,w,d]=bulk[j]
   const pinch=1-.066*ease(abs(u-.09),.34,0),bump=3.4*sin(u*13+2*v+j*2)
   return [313+u*(w+bump),y+3.8*sin(11*u+v*3)+5*u, v*(d*pinch+bump)]
  },{},.45)
  loop('Crosswise','cross',20,4,(a,u,v)=>{
   const l=sp(cos(a),.44),h=sp(sin(a),.44)
   return [313+(245+9*v)*l,317+17*u+7*l*h, (105+10*v)*h]
  })
  loop('Lengthwise','length',20,4,(a,u,v)=>{
   const h=sp(cos(a),.62),l=sp(sin(a),.62)
   return [337+18*u,300+(248+9*v)*h,(105+10*v)*l]
  })
  stack('Loose_end','tail',4,5,(j,u,v)=>{
   const t=j/4
   return [359+18*u+11*sin(t*PI*.65),318+t*228,104+v*9-40*t**5]
  },{},.25,.5)
  for(const s of [-1,1]){
   stack('Binding_'+s,'knot',4,7,(j,u,v)=>{
    const a=PI*(j/6-.5)
    return [333+s*15+14*u-8*sin(a),316+(32+9*v)*sin(a),98+(35+10*v)*cos(a)]
   },{s},.32,.5)
  }
  // A few real arches break the top and bottom outline. The finer rows
  // of woven metal come from the four painted views on the body.
  for(let side of [-1,1])for(let i=0;i<3;i++){
   const x=[192,267,456][i],y=side<0?62:538
   const path=seq(5,j=>{
    const a=PI*j/4
    return [x-27*cos(a),y+side*(20*sin(a)-6),44+7*sin(2*a+.5),9]
   })
   tube('Edge_link_'+side+'_'+i,path,4,'link')
  }
 }else throw Error('Unknown armour '+id)
 const count=parts.reduce((s,p)=>s+p.count,0)
 if(count!==1000)throw Error('Armour budget '+count)
 for(const p of P)p.multiplyScalar(px)
}

const fanArt=[[204,235,109,203,17],[250,270,58,187,22],[314,314,31,185,24],[374,358,58,188,23],[422,397,105,205,16]]
const digits=[[208,206,415,545,18],[257,256,416,568,21],[311,312,417,583,22],[365,370,417,566,20],[398,426,346,522,20]]
function gauntlet(p,x,y,z,color,local){
 const [j,u,v]=local,i=p.i
 const side=u>0?2:3
 const at=(n,X,Y)=>sample(color,n,X,Y)
 if(p.mat==='fan'){
  const [xt,xb,yt,yb,w]=fanArt[i]
  let t=interp(j,[0,.2,1])
  const sx=xt+(xb-xt)*t+u*w*(.83+.18*sin(PI*t))
  const sy=yt+(yb-yt)*t+abs(u)*7*(1-t)-u*(xb-xt)*.26
  const front=at(0,sx,sy),back=at(1,627-sx,sy)
  const flank=at(side,side===2?321-v*14+14*(1-t):306+v*14-14*(1-t),62+120*t)
  let c=mix(back,front,ease(v,-.18,.18))
  c=mix(c,flank,.77*ease(abs(u)-abs(v),.04,.44))
  return [shade(c,.89-.44*ease(t,.89,1)-.37*ease(abs(u),.88,.97)),.42]
 }
 if(p.mat==='finger'){
  const [a,b,t0,t1,w]=digits[i]
  const thumb=i===4
  const t=interp(j,[0,.22,.35,.406,.78,.924,1])
  const X=a+(b-a)*t+(thumb?8:0)*sin(PI*t)+w*u
  const Y=t0+(t1-t0)*t
  const front=at(0,X,Y),back=at(1,627-X,Y+2)
  const flank=at(side,side===2?318-16*v:309+16*v,393+134*t)
  let c=mix(back,front,ease(v,-.32,.32))
  c=mix(c,flank,ease(abs(u)-abs(v),.19,.67)*.71)
  const gap=1-ease(abs(t-(thumb?.545:.374)),.004,.046)
  return [shade(c,(.91-.28*gap-.36*ease(t,.94,1))*(1-.39*ease(abs(u),.8,.97))),.4]
 }
 if(p.mat==='clasp'){
  return [at(2,340+15*u-4*v,290+interp(j,[0,8,36,43])+4*u),.38]
 }
 if(p.mat==='belt'){
  const Y=277+interp(j,[0,4,19,24])+12*u*u
  let c=mix(at(1,314-u*76,Y),at(0,312+u*77,Y),ease(v,-.23,.23))
  c=mix(c,at(3,302+32*v,279+j*7-7*v),ease(abs(u)-abs(v),.08,.46))
  return [shade(c,.95-.32*ease(abs(j-1.5),1.18,1.5)),.67]
 }
 if(p.mat==='plate'){
  const t=interp(j,[0,.16,.86,1]),g=i?82:75
  const X=306-6*i+u*(g+24*t)
  const Y=(i?365:308)+t*(i?39:47)+10*u*u
  let c=at(0,X,Y)
  const flank=at(side,side===2?285-22*v:342+22*v,316+52*i+35*t)
  c=mix(c,flank,ease(abs(u)-abs(v),.03,.44))
  return [shade(c,(.95-.4*ease(-v,.22,.87))*(1-.35*ease(t,.88,1))),.39]
 }
 const yFront=interp(j,[201,212,255,262,278,308,334,370,395,415,447,459])
 const upper=j<4,yy=yFront+(upper?14:6)*u*u
 const X=312+u*(upper?96:85)
 let c=mix(at(1,627-X,yy),at(0,X,yy),ease(v,-.26,.24))
 const sz=yFront<308?314:299
 const flank=at(side,side===2?sz-v*36:627-sz+v*36,yy+5)
 c=mix(c,flank,ease(abs(u)-abs(v),.04,.42))
 const fade=1-.4*ease(j,2.6,4)*(1-ease(j,5,6))-.42*ease(j,8,11)
 return [shade(c,.91*fade),.45]
}

function boots(p,x,y,z,color,local){
 const [j,u,v]=local,s=p.s
 const at=(n,X,Y)=>sample(color,n,X,Y)
 if(p.mat==='buckle'){
  const c=at(3,194+39*u,176+interp(j,[0,9,65,75]))
  return [shade(c,.97-.44*ease(-v,.23,.7)-.32*ease(abs(u),.69,.94)),.38]
 }
 if(p.mat==='shaft'){
  const upper=1-ease(j,.96,2)
  const back=at(1,317-115*s+u*53,84+17*v+9*j)
  if(j<.9)return [shade(back,.28),.92]
  const frontY=interp(j,[65,84,108,119,145,178,192,258,358])
  const backY=interp(j,[65,81,104,116,146,180,193,259,353])
  const sideY=interp(j,[88,75,92,103,143,174,191,258,352])
  const face=at(0,311+s*115+u*(s===1?64:89)-(s===1?9:0),frontY-12*u*u)
  const reverse=at(1,315-s*113-u*86,backY-11*u*u)
  const side=at(2,418-v*104,sideY-8*v*v+6*u)
  let c=mix(reverse,face,ease(v,-.25,.25))
  c=mix(c,side,ease(abs(u)-abs(v),-.24,.34))
  const burn=.28*(1-ease(abs(j-5.73),.15,.59))+.18*(1-ease(abs(j-7.25),.02,.52))
  return [shade(mix(c,back,upper),(.97-burn)*(1-.67*upper)),.77+.13*upper]
 }
 if(p.mat==='sole'){
  const h=(v+1)*.5
  const side=u>0?2:3
  const H=h*(34+25*ease(-z,62,99))
  const shoe=at(side,side===2?309-z*.948:318+z*.948,520-34*ease(-z,-8,118)+H)
  const front=at(0,312+s*118+u*88,539+21*h-9*u*u)
  const heel=at(1,314-s*113-u*82,487+63*h)
  let c=mix(shoe,front,1-ease(j,.69,1.65))
  c=mix(c,heel,ease(j,6.69,8))
  c=mix(c,at(2,159+54*u,545+4*cos(.06*z)),.69*ease(v,.78,1))
  return [shade(c,.94-.49*ease(v,.65,1)),.8]
 }
 const side=u>0?2:3,faceY=interp(j,[258,278,313,339,369,407,472,514])
 const face=at(0,312+117*s+u*83,faceY+u*u*10)
 const back=at(1,314-s*116-78*u,interp(j,[257,280,311,337,366,401,446,475])-11*u*u)
 const sideX=side===2?311-z:316+z
 const flank=at(side,sideX,y+2)
 const toe=ease(z,137,224),rear=ease(-z,121,196)
 let c=mix(flank,face,ease(v-.78*abs(u),-.14,.51))
 c=mix(c,back,ease(-v-.78*abs(u),-.12,.51)*rear)
 const wear=ease(j,4,6)*toe
 const folds=.18*(1-ease(abs(j-2.37),.05,.47))+.14*(1-ease(abs(j-4.14),.03,.39))
 return [shade(c,.99-folds-.25*ease(j,6.75,7)),.76-.26*wear]
}

function mail(p,x,y,z,nx,ny,nz,color,local){
 const at=(n,X,Y)=>sample(color,n,X,Y)
 if(p.mat==='link'){
  const c=at(0,218+8*sin(x*.53),54+5*sin(z*.37+y*.23))
  return [shade(mix(c,[113,103,103],.64),.8+.28*nz),.35]
 }
 if(p.mat==='knot'){
  let [j,u,v]=local
  let c=at(0,329+p.s*15+u*12-7*sin((j-3)*PI/6),316+(j-3)*9)
  return [shade(c,.91+.11*v-.36*ease(abs(u),.69,.89)),.62]
 }
 if(p.mat==='tail'){
  const [j,u,v]=local
  return [shade(at(0,375+u*14,357+44*j),.94+.08*v-.36*ease(abs(u),.67,.88)),.69]
 }
 if(p.mat==='cross'||p.mat==='length'){
  const [A,B,u,v]=local
  const horiz=p.mat==='cross'
  const upper=y<315
  const c=horiz?at(1,x<322?588-.88*x:546-.85*x,322+u*16):
    at(1,294+15*u,306+(y-300)*.94)
  const flank=horiz?at(2,290+z*.73,296+u*16):
    at(0,upper?338+15*u:333+14*u,upper?61+(y-47)*.76:350+(y-301)*.74)
  return [shade(mix(c,flank,horiz?ease(abs(A),.28,.88):ease(abs(B),.31,.91)),.89+.09*v-.19*ease(abs(u),.63,.93)),.67]
 }
 // Reconstruct chain under the separately modelled straps using adjacent
 // painted rows. Do not repeat the painted centre knot on the mesh below.
 const [j,u,v]=local
 const h=y-317
 const Y=(h<0?289+h*.84:348+h*.8)+z*.22*ease(abs(ny),.53,.92)
 const dx=x-337
 const st=364+33*ease(h,11,45)
 const frontX=dx<0?307+dx*.79:st+dx*((521-st)/225)
 const backX=dx<0?315-dx*.825:272-dx*.836
 const front=at(0,frontX,Y),back=at(1,backX,Y)
 const profile=nx<0?at(2,295+z*.77,h<0?277+h*.605:320+h*.897):at(3,327-z*.77,h<0?280+h*.48:338+h*.87)
 let c=mix(back,front,ease(z,-18,18))
 c=mix(c,profile,ease(abs(nx)-abs(nz),-.19,.28))
 const strap=clamp((c[0]-c[1]-13)/20)*clamp((c[1]-c[2]-4)/12)
 if(strap>.002){
  const patch=at(1,108+((x+z*.49+117)%119),113+((Y+z*.53)%156))
  c=mix(c,shade(patch,.65),strap)
 }
 const intensity=clamp((c[0]+c[1]+c[2])/418)
 const seam=.22*ease(abs(y-318),29,12)+.11*ease(abs(x-337),27,9)
 return [shade(c,.91-seam),.65-.31*intensity]
}
export function paint(id,p,x,y,z,nx,ny,nz,color,local){
 x/=px;y/=px;z/=px
 if(id===26)return gauntlet(p,x,y,z,color,local)
 if(id===27)return boots(p,x,y,z,color,local)
 return mail(p,x,y,z,nx,ny,nz,color,local)
}
