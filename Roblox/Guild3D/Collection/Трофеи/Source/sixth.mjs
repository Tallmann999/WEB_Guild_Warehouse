// Design frame: each view occupies 380 units. X right, Y down, Z toward viewer.
export const ids=[73,74,78,79,81]
const {sin,cos,hypot,PI,min,max,abs,exp,sqrt,atan2}=Math,tau=2*PI
const clip=(x,l=0,h=1)=>max(l,min(h,x)),ramp=(x,l,h)=>{let t=clip((x-l)/(h-l));return t*t*(3-2*t)}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const bell=(x,y,w,h)=>exp(-((x/w)**2+(y/h)**2))
export function sculpt(id,{T,P,F,parts,seq,shell,tube,oval,torus}){
 const last=()=>parts.at(-1)
 function loop(x,y,z,rx,rz,r,n,tilt,bow){
  torus(y,x,z,rx,rz,r,'cord',n,4,tilt)
  const p=last();p.name='Binding_'+parts.length
  p.surface=seq(n*4,i=>{
   const a=tau*Math.floor(i/4)/n,b=tau*i/4
   P[p.start+i].y-=bow*sin(a)
   return [cos(a),sin(a),cos(b),sin(b)]
  })
 }
 function strand(name,path,m,n,material){
  const c=new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v)))
  const rows=seq(m,i=>{
   const t=i/(m-1),k=t*(path.length-1),a=min(path.length-2,Math.floor(k))
   return [...c.getPoint(t).toArray(),path[a][3]+(path[a+1][3]-path[a][3])*(k-a)]
  })
  tube(name,rows,n,material)
  last().surface=[...seq(m*n,i=>[Math.floor(i/n)/(m-1),cos(tau*i/n),sin(tau*i/n)]),[0,0,0],[1,0,0]]
 }
 if(id===73){
  tube('Venom_fang',[[192,11,0,1.4],[200,25,0,7],[208,43,0,15],[214,62,-1,21],[218,82,-2,26],[219,103,-2,31],[217,125,-1,36],[213,145,0,41],[207,166,1,44],[202,186,1,48],[197,206,2,47],[192,222,2,39]],12,'fang')
  tube('Root',[[200,185,0,36,32],[192,213,0,50,37],[182,241,0,51,39],[167,274,0,43,35],[154,305,0,30,26],[147,337,0,6,6]],8,'root')
  for(let row=0;row<2;row++)for(let k=0;k<8;k++){
   const a=tau*(k+.38*row)/8,r=row?40:48
   const x=row?178:198,y=row?243:186
   const tipY=(row?324:274)+13*sin(3*a+.62)+7*sin(a),light=!row&&sin(a)>.5
   function point(t,u,d){
    const R=r+5-((row?16:6)*t*t)+d*11+4*sin(PI*t)-(row?0:14*ramp(t,.55,.09)),U=(row?21:24)*u
    return [x-(row?31:27)*t+R*cos(a)-U*sin(a),y+t*(tipY-y),R*.8*sin(a)+U*cos(a)]
   }
   const uv=[]
   const rings=[.14,.47,.74].map(t=>[[-1,-.38],[0,1],[1,-.38]].map(([u,d])=>{
    let w=sin(PI*t)**.53;uv.push([t,u*w,d]);return point(t,u*w,d)
   }))
   shell('Scale_'+row+'_'+k,rings,'scale',point(0,0,-.55),point(1,0,.2))
   Object.assign(last(),{light,row,k,surface:[...uv,[0,0,0],[1,0,0]]})
  }
  loop(205,178,0,49,47,11,11,-12,5)
  loop(199,194,0,52,52,11,11,-26,1)
  loop(195,214,0,56,55,11,11,18,-5)
  tube('Tie_short',[[232,198,28,10],[227,229,32,12],[229,262,36,10],[218,301,37,3]],4,'tail')
  tube('Tie_long',[[240,211,5,11],[250,248,14,12],[254,289,11,10],[254,328,9,3]],4,'tail')
 }else if(id===74){
  const row=[[24,37,30,176],[38,54,38,177],[62,66,47,181],[86,78,55,183],[110,86,60,187],[144,94,66,191],[178,98,69,194],[213,98,68,197],[245,94,65,200],[275,87,56,203],[296,73,45,208],[317,54,35,212],[329,32,24,219]]
  shell('Silk_case',row.map(([y,w,d,x],j)=>seq(16,k=>{
   const a=k*tau/16,r=1+.026*cos(3*a+j*.61)+.018*sin(5*a-j*.72)
   return [x+w*r*cos(a),y+3*cos(a*3+j),d*r*sin(a)]
  })),'silk',[179,13,0],[219,339,0])
  const threads=[
   [18,[[108,338,4,2],[86,316,7,5],[91,264,26,5],[107,190,36,5],[107,122,29,6],[129,65,16,5],[173,25,8,6],[215,44,21,5],[258,111,42,5],[284,176,36,4],[283,235,20,5],[304,285,14,4],[288,319,2,5],[237,334,-2,5],[180,308,-17,4],[127,335,-22,2]]],
   [20,[[75,305,-5,2],[71,264,-11,5],[92,205,-19,5],[94,140,-27,6],[91,100,-18,5],[140,59,-18,6],[193,24,-29,5],[235,69,-41,6],[260,116,-43,5],[293,189,-32,5],[301,247,-17,5],[316,280,-7,4],[308,307,0,2]]],
   [20,[[61,269,20,2],[84,234,28,5],[70,206,36,5],[65,177,28,4],[98,138,20,5],[135,97,46,5],[182,80,54,5],[223,82,39,4],[279,82,20,5],[291,115,8,5],[266,126,5,4],[232,106,11,3]]],
   [13,[[107,305,27,2],[118,247,43,5],[134,163,58,5],[162,110,60,5],[218,68,43,5],[249,86,19,4],[264,136,18,4],[303,159,13,5],[304,204,9,5],[277,233,6,4],[309,260,5,2]]],
   [16,[[141,317,-16,3],[104,254,-31,5],[122,197,-49,5],[153,164,-67,6],[192,141,-67,5],[241,110,-49,5],[284,83,-19,4],[282,64,3,2]]]]
  threads.forEach(([m,points],i)=>strand('Strand_'+i,points,m,i===0||i===3?4:3,'thread'))
 }
 else if(id===78){
  // Each vane follows a curved centre line. The outer two edges are scalloped
  // separately so their barbs do not make a single sawtooth along the fan.
  const plumes=[
   [9,169,276,4,99,51,238,12,12,44],
   [8,170,253,1,183,146,265,80,13,35],
   [7,175,250,-14,180,49,304,58,-4,40],
   [7,171,266,-11,234,95,333,171,-25,35],
   [7,166,260,-16,274,112,330,234,-24,36],
   [6,170,269,-11,293,191,293,301,-13,38],
   [6,152,260,0,85,220,82,132,2,34],
   [5,157,258,-11,95,199,101,93,-10,28],
   [5,170,261,8,192,212,246,162,20,20],
   [4,166,260,16,164,188,119,145,27,17],
   [4,159,260,13,124,236,103,198,16,18],
   [4,176,265,7,223,236,239,299,14,20]]
  plumes.forEach(([m,x,y,z,cx,cy,X,Y,Z,w],j)=>{
   function axis(t){
    const l=1-t,dx=l*(cx-x)+t*(X-cx),dy=l*(cy-y)+t*(Y-cy),L=hypot(dx,dy)
    return [l*l*x+2*l*t*cx+t*t*X,l*l*y+2*l*t*cy+t*t*Y,-dy/L,dx/L]
   }
   const uv=[]
   const rings=seq(m,i=>[[-1,0],[-.18,1.3],[1,0],[.44,-.7],[-.37,-.63]].map(([u,d])=>{
    const cut=abs(u)===1&&(i+(u<0?1:0))%2===0&&i!==m-1
    const t=(i+1+(cut?.38:0))/(m+1),f=sin(PI*t),r=w*f**.76*(cut?.78:1)
    const [a,b,nx,ny]=axis(t)
    const roll=[-.45,-.29,-.48,.35,.32,-.33,.25,.26,.23,.26,.32,-.21][j]
    uv.push([t,u,d])
    return [a+r*u*nx,b+r*u*ny,z+t*(Z-z)+f*(7.5*d+3*sin(j*3))+roll*r*u]
   }))
   shell('Plume_'+j,rings,'vane',[x,y,z],[X,Y,Z])
   Object.assign(last(),{pen:j,surface:[...uv,[0,0,0],[1,0,0]]})
  })
  for(const [j,[x,y]] of [[130,338],[147,334],[180,354],[191,327]].entries())
   tube('Quill_'+j,[[154+j*8,250,2,8],[x,y,0,3]],4,'quill')
  loop(166,260,1,21,21,10,9,-2,-4)
  loop(166,273,1,21,21,10,9,4,-3)
  loop(167,284,1,20,20,10,9,-3,-5)
 }else if(id===79){
  oval('Sac',183,183,-15,137,102,65,10,8,'sac',.18)
  const nozzle=[[91,190,17,19],[109,185,24,38],[141,182,32,49],[174,191,41,51],[215,203,52,48],[239,217,60,48],[252,229,67,48],[257,235,71,42],[263,241,76,45],[274,251,85,46],[280,257,90,40],[280,257,90,31],[251,228,65,26]]
  // Use one tangent at the annulus and on the inside return.
  const a=new T.Vector3(1,1,.85).normalize()
  const uv=[]
  const rows=nozzle.map(([x,y,z,r],i)=>seq(10,k=>{
   const t=i>=6?a:new T.Vector3(...nozzle[i+1]).sub(new T.Vector3(...nozzle[max(0,i-1)])).normalize()
   const u=t.clone().cross(new T.Vector3(0,0,1)).normalize(),v=u.clone().cross(t)
   uv.push([i,cos(k*tau/10),sin(k*tau/10)])
   return new T.Vector3(x,y,z).addScaledVector(u,r*cos(k*tau/10)).addScaledVector(v,r*sin(k*tau/10)).toArray()
  }))
  shell('Duct',rows,'duct',[83,191,12],[247,224,61])
  last().surface=[...uv,[-1,0,0],[13,0,0]]
  for(let [j,[x,y,z,w,h,ang]] of [[101,123,7,34,48,.48],[153,104,10,36,39,.32],[211,122,16,36,52,-.35]].entries()){
   oval('Vesicle_'+j,x,y,z,w,h,34,6,5,'blister',ang);last().lobe=j
  }
  const ice=[[86,171,-22,126,60,23],[137,136,-37,191,21,27],[171,113,-32,220,18,24],[205,122,-26,267,11,45],[241,163,-4,304,37,42],[278,204,3,331,98,36],[298,245,-6,344,181,23],[110,153,-34,153,67,22]]
  ice.forEach(([x,y,z,X,Y,r],j)=>{
   const end=new T.Vector3(X,Y,z+8),root=new T.Vector3(x,y,z)
   const t=end.clone().sub(root).normalize(),u=t.clone().cross(new T.Vector3(0,0,1)).normalize(),v=u.clone().cross(t)
   const rings=[.14,.42,.67].map((s,i)=>seq(5,k=>{
    const angle=(k+.07*j)*tau/5,w=r*[.73,1,.75][i]
    return root.clone().lerp(end,s+.061*sin(angle*2+j)).addScaledVector(u,w*cos(angle)).addScaledVector(v,w*sin(angle)).toArray()
   }))
   shell('Ice_'+j,rings,'ice',root.toArray(),end.toArray())
  })
  for(const [j,[x,y,z,Y,r]] of [[78,211,-13,278,10],[129,252,-9,297,14],[174,253,0,318,12],[245,230,8,303,13],[270,231,20,332,11]].entries()){
   tube('Icicle_'+j,[[x,y,z,1.7*r],[x+2,Y-28,z,.68*r],[x,Y-11,z,r],[x,Y-2,z,.51*r]],4,'icicle')
   P[last().end-1].y=-Y
  }
 }
 else if(id===81){
  // Circular cross sections until the break. Rim distance varies by angle,
  // then the surface folds inside along the tangent to form the bore.
  const path=[[37,15,0,1.3],[40,36,0,10],[47,59,0,20],[57,82,0,30],[69,103,0,38],[87,126,0,44],[105,147,0,52],[133,166,0,57],[161,183,0,65],[185,197,0,66],[201,205,0,73],[212,211,0,70],[226,219,0,76]]
  const axis=new T.Vector3(.87,.49,0).normalize(),base=new T.Vector3(226,219,0),uv=[]
  const rows=seq(18,i=>seq(14,k=>{
   const a=tau*k/14,u=cos(a),v=sin(a)
   const t=i>=9?axis:new T.Vector3(...path[i+1]).sub(new T.Vector3(...path[max(i-1,0)])).normalize()
   const l=t.clone().cross(new T.Vector3(0,0,1)).normalize()
   let r,s,center
   if(i<13){r=path[i][3]*(1+.027*sin(a*4+.33*i));center=new T.Vector3(...path[i]);s=0}
   else{
    const split=26+48*max(0,-v)**2+61*max(0,-u)**6+8*sin(a*5+1.6)+4*cos(3*a)
    r=[74,53,50,42,29][i-13]*(1+.091*cos(3*a+.8))
    s=[split,split-1,split*.4-8,-20,-62][i-13]
    center=base.clone().addScaledVector(axis,s)
   }
   uv.push([i,u,v,s])
   return center.addScaledVector(l,u*r).add(new T.Vector3(0,0,v*r)).toArray()
  }))
  shell('Shadow_horn',rows,'horn',[37,13,0],base.clone().addScaledVector(axis,-79).toArray())
  last().surface=[...uv,[-1,0,0,0],[18,0,0,-79]]
  for(const [j,[x,y,z,Y,r]] of [[67,125,1,234,8],[130,195,9,309,11],[222,284,11,344,10]].entries()){
   const rows=[[0,1.3],[.34,1.1],[.56,.55],[.75,.56],[.88,1],[.98,.49]]
   tube('Pitch_'+j,rows.map(([t,f])=>[x+3*sin(t*tau+j),y+(Y-y)*t,z+2*t,r*f]),4,'pitch')
   P[last().end-1].y=-Y
   Object.assign(last(),{Y,x})
  }
  const shade=[
   [13,[[138,143,12,10],[160,119,44,12],[162,100,69,9],[179,80,77,8],[168,60,64,4],[171,42,55,.8]]],
   [11,[[200,166,16,11],[208,142,18,8],[195,126,20,7],[200,104,17,7],[212,103,15,4],[211,114,12,.9]]],
   [13,[[245,174,-34,7],[284,164,-61,9],[308,148,-74,8],[289,132,-83,6],[285,116,-76,1]]],
   [7,[[282,161,-62,9],[314,183,-74,11],[329,200,-91,9],[323,223,-84,5],[334,242,-79,1]]]]
  shade.forEach(([n,path],j)=>strand('Wisp_'+j,path,n,4,'wisp'))
 }else throw Error('Unknown trophy '+id)
}

export function paint(id,p,x,y,z,nx,ny,nz,color,local){
 const K=167.5/380,col=(v,u,h)=>color(v,u*K,h*K)
 const back=ramp(-nz,-.24,.24),pair=(X,Y)=>mix(col(0,X,Y),col(1,380-X,Y),back)
 const side=nx<0?3:2,sx=nx<0?1:-1
 const shade=(c,f)=>c.map(q=>q*f)
 const profile=ramp(abs(nx)-abs(nz),.06,.64)
 if(p.mat==='cord'){
  const [u,v,c,d]=local,a=atan2(v,u),gold=id===78
  const pat=gold?col(0,164+15*sin(3*a),270+4*d):col(0,205+22*cos(a*3),202+17*cos(a*3)+5*d)
  const wave=(gold?13:27)*a-2.7*d
  const light=.84+.15*c+.17*cos(wave)-.23*ramp(-cos(wave),.68,1)+.07*sin(3*wave)
  return [shade(mix(pat,gold?[209,139,70]:[131,91,69],.54),light),.69]
 }
 if(id===73){
  if(p.mat==='fang'){
   const h=clip((y-10)/210)
   const Y=12+h*147
   const c=pair(194+.2*Y+(x-215)*.75-14*h*h,Y)
   let sideC=col(side,190+sx*z*.54,16+139*h)
   const main=pair(x,min(y,143+14*sin(.029*x)))
   const bone=col(0,212+nx*21,120+14*sin(y*.083+z*.039))
   const tip=mix(main,c,ramp(y,100,152))
   const clean=mix(tip,bone,ramp(y,134,168))
   return [shade(mix(clean,sideC,.83*profile),1-.26*ramp(y,145,185)),.43-.17*ramp(y,121,15)]
  }
  if(p.mat==='tail'){
   const c=col(0,253+4.8*nx,257+52*ramp(y,215,320))
   return [shade(mix(c,[116,72,48],.3),.87+.16*sin(.49*y+nx*3)),.78]
  }
  if(p.mat==='scale'){
   const [t,u,d]=local
   let c=pair(x,y)
   const plate=col(0,155+9*u+3*t,273+30*t)
   if(p.light)c=col(0,190+9*u,220+35*t)
   else if(c[0]>c[1]*1.18||c[0]<38)c=plate
   const gold=ramp(t,.66,.97)*(.55+.35*sin(p.k*1.6+p.row))
   c=mix(c,p.light?[255,231,173]:[185,166,19],gold)
   return [shade(c,.62+.41*ramp(t,0,.62)+.15*d-.26*abs(u)),.51]
  }
  return [shade(pair(x,y),.66),.61]
 }
 if(id===74){
  if(p.mat==='thread'){
   const [t,u,v]=local
   let pat=col(0,179+38*sin(19*t),97+8*u+13*sin(19*t))
   const grain=sin(167*t+.9*u)*.035+cos(u*12+sin(28*t))*.09
   return [shade(mix(pat,[222,210,202],.53),.78+.22*abs(nz)+grain),.51]
  }
  let front=pair(193+(x-193)*.97,y)
  const flank=col(nx<0?2:3,190-sx*z*.91,y+6)
  return [shade(mix(front,flank,.91*profile),.94+.08*cos((y-160)*.016)),.64]
 }
 if(id===78){
  if(p.mat==='quill'){
   return [shade(col(0,170+5*nx,296+36*ramp(y,285,340)),.9+.19*abs(nz)),.57]
  }
  const [t,u,d]=local,j=p.pen
  const c=pair(x,y),f=sin(PI*t)**.66
  let clean
  if(j===0)clean=col(0,161+63*t*t-26*f+23*u*f,222-203*t+7*u)
  else if([1,8,9,10,11].includes(j))clean=col(0,161+82*t+u*21*f,216-118*t+12*u)
  else if(j===2||j===7)clean=col(0,208+69*t,79-20*t+13*u)
  else if(j===5||j===4)clean=col(0,244+51*t+u*8,230+42*t*t-9*u)
  else clean=col(0,212+90*t,212-64*t+11*u)
  const m=clip(.12+.37*abs(u)+.27*ramp(-nz,.3,.9))
  const tip=mix(c,clean,c[2]<55?.72:m)
  const ridge=.22*exp(-((u*19)**2))
  const light=.9+.14*abs(d)+ridge-.29*ramp(abs(u),.69,.99)-.22*ramp(t,.26,.02)
  return [shade(tip,light),.46]
 }
 if(id===79){
  if(p.mat==='duct'){
   const [i,u,v]=local
   if(i>=10.82){
    const t=clip(i-11),r=.95-.81*t
    const cavity=col(0,288+21*u*r,263-11*u*r+7*v*r)
    const frost=col(2,191+30*v*r,252-19*u*r)
    let color=mix(mix(cavity,frost,.53),[14,50,117],.44)
    const rim=mix([91,161,246],cavity,.41)
    color=mix(rim,color,ramp(i,10.82,11.11))
    return [shade(color,.97-.73*ramp(i,11.1,12)),.68]
   }
   const main=col(0,x,y)
   let c=main
   if(i>=6.75){
    const a=atan2(v,u)
    const X=284+25*u+14*v,Y=261-17*u+13*v
    const band=col(0,X-5*(10-i),Y-7*(10-i))
    const rim=col(2,192+32*v,249-19*u+7*(i-10))
    c=mix(band,rim,.46*profile)
    c=shade(mix(c,[142,192,251],.46),.83+.24*sin((i-8)*1.84)+.12*sin(15*a))
   }else{
    const pat=col(0,125+104*clip(i/6),182+22*clip(i/6)+22*u)
    c=mix(c,pat,.17+.71*max(profile,back))
   }
   return [shade(c,.86+.18*abs(nz)),.29]
  }
  if(p.mat==='icicle'){
   const c=col(0,174+7*nx,278+23*sin(.1*y+z*.2))
   return [shade(mix(c,[92,206,255],.46),.85+.22*abs(nz)),.21]
  }
  let c=pair(x,y)
  if(p.mat==='ice'){
   const lateral=col(side,194+sx*z*.45,clip(y-14,4,228))
   return [shade(mix(c,lateral,.73*profile),.9+.16*abs(ny)),.24]
  }
  if(p.mat==='blister'){
   const ref=col(0,152+21*nx,103-22*ny)
   return [shade(mix(c,ref,.31+.4*profile),.85+.17*abs(nz)),.32]
  }
  const rear=col(1,380-x,y)
  const flank=col(side,188+sx*z*.7,y-14)
  return [shade(mix(rear,flank,.81*profile),.86+.15*back),.33]
 }
 if(id===81){
  if(p.mat==='pitch'){
   const Y=309-(p.Y-y)
   const c=col(0,129+6*nx,clip(Y,260,305))
   return [shade(mix(c,[114,11,158],.28),.75+.21*abs(nz)+.61*bell(nx+.25,p.Y-y-11,.28,5)),.2]
  }
  if(p.mat==='wisp'){
   const [t,u,v]=local
   const s=col(0,302+7*u+9*sin(16*t),156+12*cos(16*t))
   const c=mix(s,[138,23,186],.67)
   return [shade(c,.6+.49*abs(nz)+.2*cos(5*u+12*t)),.26]
  }
  const [i,u,v,s]=local
  let c=pair(x,y)
  if(i>=12.72){
   // Contract the sampled radius as the surface turns into the bore.
   const depth=clip((i-13.82)/3.45),a=atan2(v,u)
   const R=1.2-1.11*depth
   const flank=col(2,189-43*v*R,271-48*u*R)
   const projected=col(0,clip(x,247,340),clip(y,189,308))
   const lip=col(0,264+16*sin(4*a+2*i),247-20*u+8*cos(3*a+5*i))
   const bone=mix(lip,[201,154,111],.32)
   const side=mix(flank,projected,.58*abs(nz))
   const inner=mix(side,[44,23,22],.22+.56*depth)
   const rim=mix(bone,inner,ramp(i,13.71,14.18))
   const grain=.92+.12*cos(16*a+3*i)+.055*sin(52*a+5*i)
   const light=(1-.84*ramp(i,14,16.9))*(1+.23*ramp(i,12.95,13.65))
   return [shade(mix(c,rim,ramp(i,12.72,13.14)),grain*light),.65]
  }
  const dark=col(3,190+sx*z*.7,clip(y*1.13,18,289))
  const flank=col(2,190-z*.63,clip(y*1.05,16,209))
  const sh=nx<0?dark:mix(flank,dark,.31)
  c=mix(c,sh,profile*.85*(1-ramp(i,10,12)))
  if(i>11)c=mix(c,col(0,211+u*22,225-27*u),.47*ramp(i,11,12.4))
  return [shade(c,.93+.1*abs(nz)),.49]
 }
 throw Error('Pigment '+id)
}
