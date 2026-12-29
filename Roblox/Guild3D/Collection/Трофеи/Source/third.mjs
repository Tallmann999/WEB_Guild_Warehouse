// Design coordinates use the 380-unit quadrants of each recovered sheet.
const {sin,cos,hypot,PI,min,max,abs,atan2}=Math,tau=2*PI
const clip=(x,l=0,h=1)=>max(l,min(h,x)),ramp=(x,l,h)=>{let t=clip((x-l)/(h-l));return t*t*(3-2*t)}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function sculpt(id,{P,parts,seq,shell,torus,tube}){
 function wrap(x,y,z,rx,rz,r,angle,n=10,s=4,bow=0){
  torus(0,0,0,rx,rz,r,'cord',n,s)
  let p=parts.at(-1);p.name='Cord_'+parts.length;p.surface=[]
  for(let i=0;i<n;i++)for(let j=0;j<s;j++){
   let point=P[p.start+i*s+j],a=tau*i/n,b=tau*j/s,X=point.x,Y=-point.y+bow*sin(a)
   point.set(x+X*cos(angle)-Y*sin(angle),-y-X*sin(angle)-Y*cos(angle),z+point.z)
   p.surface.push([cos(a),sin(a),cos(b),sin(b)])
  }
 }
 if(id===54){
  // A continuous strip. Cross sections follow the full spiral, then relax into a loose flap.
  const profile=[[-1,-.68],[-.93,-1],[.93,-1],[1,-.68],[1,.74],[.92,1],[-.92,1],[-1,.74]]
  const surface=[]
  const rows=seq(40,j=>profile.map(([v,u])=>{
   const a=2.65-(2.65+3.5*PI)*min(j,37)/37,R=16+2.67*j+u*(11+9.9*ramp(j,0,10))
   const end=max(0,j-37)
   surface.push([j,v,u])
   return [184+R*cos(a)+end*(38+6*cos(v*5)+3*sin(9*v)),181+R*sin(a)+end*4-2*end*end+end*4*sin(5*v),(131+3*sin(j*2.7)+2*cos(j))*v+end*4]
  }))
  shell('Coil',rows,'coil')
  parts.at(-1).surface=[...surface,[0,0,0],[39,0,0]]
  for(let side of [-1,1]){
   wrap(0,0,0,111,111,9,0,18,5)
   const part=parts.at(-1)
   for(let i=part.start;i<part.end;i++){
    const p=P[i],a=atan2(p.z,p.x),off=(a-PI/2+tau)%tau
    const radius=138-off*7.24+44*ramp(off,4.86,6.28)
    const r=hypot(p.x,p.z)+radius-111
    p.set(184+r*cos(a),-181-r*sin(a),side*8.6+p.y+2*sin(2*a))
   }
  }
 }else if(id===55){
  // The tip, foot, crown and lateral edges of every plate are distinct.
  const layers=[
   [[185,174,194,344,37],[146,161,121,298,35],[235,165,276,304,33],[115,143,69,286,31],[264,144,307,294,36],[200,166,235,329,35],[172,163,154,319,37]],
   [[123,128,40,217,27],[232,106,337,246,29],[218,133,248,283,35],[174,139,85,251,33],[195,117,181,258,37],[225,98,332,200,26]],
   [[136,100,61,79,24],[153,110,39,144,29],[194,113,102,184,28],[210,102,294,197,27],[161,81,226,194,31],[203,95,327,151,27]],
   [[178,107,77,52,30],[214,119,222,21,23],[215,109,144,18,27],[183,129,101,99,21]],
   [[234,126,143,63,29],[289,138,219,81,25]]]
  layers.forEach((list,k)=>list.forEach(([x,y,X,Y,w],i)=>{
   const dx=X-x,dy=Y-y,L=hypot(dx,dy),z=-23+k*10.4+(i%3)*3
   const h=k===0?-9:k===1?6:11
   const point=(t,u,d)=>[x+t*dx-u*w*dy/L,y+t*dy+u*w*dx/L,z+t*h+sin(t*PI)*9+d-(k?16:0)*(1-t)**3]
   const surface=[]
   const rings=[.14,.36,.59,.8].map(t=>[[1,0],[.22,1],[-1,0],[-.54,-.58],[.45,-.58]].map(([u,d])=>{
    let r=sin(t*PI)**.76
    surface.push([t,u*r,d*r]);return point(t,u*r,13*d*r)
   }))
   shell('Scale_'+parts.length,rings,'scale',point(0,0,0),point(1,0,0))
   Object.assign(parts.at(-1),{layer:k,surface:[...surface,[0,0,0],[1,0,0]]})
  }))
 }else if(id===56){
  // Three primary vanes and the narrow dark feather behind the fan.
  const plumes=[[182,270,-9,70,104,-13,-22,27],[233,277,2,247,23,-7,31,37],
   [210,268,7,99,31,5,4,43],[225,266,16,169,10,19,27,37]]
  plumes.forEach(([x,y,z,tx,ty,tz,bend,width],j)=>{
   const m=j?14:10,surface=[]
   const rows=seq(m,i=>[[1,0],[.22,.84],[0,1.3],[-1,0],[-.21,-.85],[.54,-.48]].map(([u,d])=>{
    const notch=abs(u)===1&&(i%2===1)&&i<m-1
    let t=(i+1+(notch?.57:0))/(m+1),f=sin(PI*t),r=width*f**.71*(notch?.77:1)
    let X=x+t*(tx-x)+bend*f,tilt=(tx-x+bend*PI*cos(t*PI))/(y-ty)
    surface.push([t,u,d])
    return [X+u*r,y+t*(ty-y)+u*r*tilt*.55,z+(tz-z)*t+6.7*d*f+3*f]
   }))
   shell('Plume_'+j,rows,'vane',[x,y,z],[tx,ty,tz])
   Object.assign(parts.at(-1),{pen:j,surface:[...surface,[0,0,0],[1,0,0]]})
  })
  for(let [i,[x,y]] of [[193,338],[204,344],[217,356],[233,341]].entries()){
   tube('Quill_'+i,[[x,252,4,7],[x+2,y-8,3,7],[x,y,1,4]],5,'quill')
  }
  wrap(205,271,3,43,23,10,.05,12,4,-8)
  wrap(206,281,3,39,22,10,-.31,10,4,-7)
  wrap(214,282,3,32,25,10,-.08,10,4,8)

 }else if(id===57){
  for(let s of [-1,0,1]){
   const X=x=>190+s*x
   let digit=s?[[23,79,0,23],[31,93,0,26],[37,110,1,25],[44,128,3,28],[55,139,4,27],[70,149,7,30],[81,159,9,29],[91,168,10,31],[100,183,12,28]]:
    [[0,73,3,21],[0,93,12,23],[0,110,22,22],[0,130,33,26],[0,146,45,25],[0,167,54,30],[0,184,63,29],[0,205,70,35],[0,226,76,31]]
   tube('Toe_'+(1+s),digit.map(([x,...rest])=>[X(x),...rest]),7,'toe')
   parts.at(-1).surface=[...seq(63,i=>[Math.floor(i/7),cos(tau*i/7),sin(tau*i/7)]),[0,0,0],[8,0,0]]
   const talon=s?[[92,178,11,22],[107,190,13,25],[124,212,15,20],[133,238,17,15],[134,263,22,10],[131,284,30,6],[124,304,42,1]]:
   [[0,211,74,25],[-1,235,77,32],[-4,263,83,27],[-4,296,91,21],[0,329,103,14],[6,348,116,7],[15,366,134,1]]
   tube('Claw_'+(1+s),talon.map(([x,...rest])=>[s?X(x):190+x,...rest]),7,'claw')
  }
  tube('Cuff',[[190,31,0,20],[190,48,0,42],[190,65,0,46],[190,79,0,43],[190,92,0,47],[190,108,0,37]],7,'fur')
  for(let i=0;i<5;i++){
   let x=190+(i-2)*18
   shell('Tuft_'+i,[[x-3,60,14],[x+2,38,12]].map(([X,Y,Z])=>seq(i===2?5:4,k=>[X+16*cos(k*tau/(i===2?5:4)),Y,Z+16*sin(k*tau/(i===2?5:4))])),'fur',[x,87,0],[x+15,12+abs(i-1)*7,8])
  }
  wrap(190,72,0,45,44,9,.12);wrap(190,88,0,47,45,9,.09)
 }else if(id===58){
  // Different radii and depth offsets keep the lower tips separated.
  const ribs=[
   [[115,70,-8,12],[95,69,-8,19],[70,80,-7,14],[51,99,-6,14],[38,125,-4,12],[29,149,-1,11],[27,173,3,8],[32,191,8,3]],
   [[180,94,-37,14],[154,89,-23,22],[115,98,-13,18],[90,135,-30,18],[68,172,-26,18],[59,222,-24,18],[65,261,-20,12],[88,301,-13,3]],
   [[188,96,-59,18],[165,115,-64,21],[144,139,-63,19],[121,192,-58,18],[114,224,-51,20],[119,256,-46,17],[132,292,-42,13],[155,321,-38,3]],
   [[127,46,8,14],[128,64,6,23],[150,88,14,17],[178,127,25,20],[191,185,30,22],[187,239,34,23],[169,284,34,20],[138,331,29,18]],
   [[176,84,1,17],[208,90,3,23],[231,116,2,18],[239,166,-4,18],[248,212,-1,18],[241,258,1,17],[220,306,4,13],[189,349,8,3]],
   [[185,29,21,17],[205,37,18,23],[235,69,13,20],[262,107,19,21],[287,164,29,21],[282,222,27,21],[274,266,25,16],[260,306,18,3]],
   [[265,70,-20,15],[286,83,-19,18],[313,115,-17,15],[327,161,-16,16],[336,207,-13,18],[331,241,-10,15],[321,270,-9,11],[301,301,-6,2]]]
  ribs.forEach((path,j)=>{
   tube('Rib_'+j,path,7,'bone')
   if(j===3)P[parts.at(-1).end-1].set(130,-342,28)
   Object.assign(parts.at(-1),{rib:j,surface:[...seq(56,i=>[Math.floor(i/7),cos(tau*i/7),sin(tau*i/7)]),[0,0,0],[7,0,0]]})
  })
  for(const [x,y,z,a] of [[181,139,26,-.55],[227,120,2,-.52],[261,89,19,-.91]]){
   for(const j of [-1,1])wrap(x-j*6*sin(a),y+j*6*cos(a),z,25,24,8,a,6,3)
  }
 }else throw Error('Unknown trophy '+id)
}


// Texture coordinates follow each solid. Keep contacts, outlines and rope
// shadows local so the bindings don't appear twice on the underlying surface.
export function paint(id,p,x,y,z,nx,ny,nz,color,local){
 const K=167.5/380,col=(v,u,h)=>color(v,u*K,h*K)
 const back=ramp(-nz,-.24,.24),pair=(X,Y)=>mix(col(0,X,Y),col(1,380-X,Y),back)
 const shade=(c,f)=>c.map(q=>q*f)
 if(p.mat==='cord'){
  const [u,v,c,d]=local,a=atan2(v,u)
  const angle=a*(id===54?51:id===58?12:19)-2.4*d+.26*cos(a*8)
  const [X,Y]=({54:[176,83],56:[215,263],57:[189,63],58:[183,135]})[id]
  let raw=col(0,X+19*sin(a*5),Y+4*d+(id===58?-6:1)*sin(a*5))
  let lit=.78+.21*c+.13*cos(angle)-.25*ramp(-cos(angle),.65,.99)+.05*sin(angle*4)
  return [shade(mix(raw,[213,146,78],.53),lit),.71]
 }
 if(id===54){
  const [j,v,u]=local
  let a=2.65-(2.65+3.5*PI)*j/37
  const off=(a-PI/2+tau*3)%tau
  // Match two scale rows per repeating strip, feather the joins on
  // the occluded edges of the painted rows and leave the rope out.
  const Y=110+(off*94*6/tau+30)%94
  const X=v>0?159-96*v:228-94*v
  const c=mix(col(2,X,Y),col(2,X,Y-94),ramp(Y,179,204))
  const trim=col(1,154+33*sin(j*2.7+v*5+u*.3),310+11*sin(j*1.4+u*2+v*25))
  let tan=mix(trim,[170,112,59],.34)
  let f=ramp(u,.48,.86)*(1-ramp(j,38.2,39))
  let edge=ramp(abs(v),.94,1)
  let base=mix(tan,c,f)
  const cut=mix(tan,[239,187,111],.36+.19*sin(9*j+u*7))
  base=mix(base,cut,edge*.32)
  return [shade(base,(.47+.51*ramp(j,3,36)+.1*edge)*(.8+.24*u+.23*ramp(abs(u),.52,.83))*(1-.24*ramp(abs(v),.97,1)*ramp(abs(u),.42,.74))*(.8+.2*ramp(abs(z),13,26))),.76-.31*f]
 }
 if(id===55){
  let [t,u,d]=local
  const i=+p.name.slice(6),k=p.layer
  const w=u*(i%2?1:-1)
  const amber=col(0,193-10*t-27*w,180+74*t-4*w)
  const red=col(0,226-78*t+12*w,119-54*t-19*w)
  const f=clip(.1+.27*k+.1*sin(i*7.8))
  let c=mix(amber,red,f)
  let rim=abs(u)/(sin(PI*t)**.76+.001)
  let light=.61+.52*ramp(t,.07,.69)+.11*d-.25*ramp(rim,.77,1)
  light+=.16*Math.exp(-((rim-.78)**2)*620)+.31*Math.exp(-((w-.08)**2)*930)*ramp(t,.38,.77)
  return [shade([c[0],.84*c[1],.88*c[2]],light),.43-.11*d]
 }
 if(id===56){
  if(p.mat==='quill'){
   let X=[193,204,217,233][+p.name.slice(-1)]
   let c=col(0,217+(x-X-1)*.65,303+(y-290)*.64)
   return [shade(c,.78+.24*abs(nz)),.69]
  }
  let [t,u,d]=local, j=p.pen
  const h=sin(PI*t)**.72
  // Sample along the curved rachis of each plume and fan out to the barbs.
  let X,Y
  if(j===0){
   Y=249-139*t-u*h*9
   X=165-90*t-17*h+u*h*15
  }else if(j===1){
   Y=248-221*t-8*u*h
   X=246+4*t+29*h+u*h*16
  }else if(j===2){
   Y=246-212*t-12*u*h
   X=200-98*t+14*h+u*h*34
  }else{
   Y=250-235*t-8*u*h
   X=224-52*t+26*h+u*h*28
  }
  let c=pair(X,Y)
  let ridge=Math.exp(-((u-.015)**2)*590)
  let f=.98-.23*ramp(abs(u),.78,1)+.14*abs(d)
  return [shade(mix(c,[230,188,135],ridge*.72),f),.68]
 }
 if(id===57){
  if(p.mat==='fur')return [shade(col(0,190+(x-190)*.66+z*.16,36+13*sin(.051*y+.06*z+.08*x)),.92),.78]
  if(p.mat==='toe'){
   const [t,u,d]=local
   const axis=190+u*(14+t*.93)
   const Y=103+t*12.7-5*u*u
   let sample=pair(axis,Y)
   let ridge=cos(t*6.4-1.6*u*u)
   let f=(.86+.15*abs(d)+.08*ridge)*(1-.24*ramp(t,7.77,8))
   return [shade(sample,f),.48]
  }
  let c=pair(x,y)
  let clean=col(0,187+clip(nx*18,-17,17),236+74*ramp(y,180,359))
  if(c[0]>c[2]*1.42||c[0]<29)c=clean
  return [mix(c,clean,.28),.3]
 }
 if(id===58){
  const [t,u,d]=local
  let mid=[[125,49,11],[132,67,13],[152,89,13],[176,126,11],[191,185,18],[189,237,17],[168,286,15],[138,333,13]]
  let n=clip(Math.floor(t),0,6),[X,Y,W]=mix(mid[n],mid[n+1],t-n)
  let s=p.rib%2?-1:1
  let c=pair(X+u*W*s,Y+u*(n>=5?9:-6)*s)
  let shaft=col(0,191+u*15,176+48*sin(t*1.87+p.rib*3.1)**2)
  c=mix(c,shaft,ramp(t,1.35,2.1)*(1-ramp(t,3.3,4.2)))
  if(p.rib!==3)c=mix(c,shaft,.54*ramp(t,4,5.3))
  let f=.7+.32*abs(d)+.09*u*s+.06*sin(t*3+u)
  return [shade(mix(c,[233,196,154],.16),f),.64]
 }
 throw Error('Missing pigment '+id)
}
