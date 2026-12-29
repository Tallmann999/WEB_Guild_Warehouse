// Shape coordinates in the 380-unit quadrants of each source, positive Z toward camera.
import {createRelief} from './relief.mjs'
export const ids=[64,65,67,68,70]
const {sin,cos,hypot,PI,min,max,abs,exp,sqrt,atan2}=Math,tau=2*PI
const clip=(x,l=0,h=1)=>max(l,min(h,x)),ramp=(x,l,h)=>{let t=clip((x-l)/(h-l));return t*t*(3-2*t)}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const bell=(x,y,w,h)=>exp(-((x/w)**2+(y/h)**2))
export function sculpt(id,api){
 const {T,P,F,parts,seq,shell,tube,oval,torus}=api,last=()=>parts.at(-1),relief=createRelief(api)
 if(id===64){
  // Separate convex shields, each has its own chipped bevel and central keel.
  const plates=[
   [[109,73],[126,43],[150,57],[168,45],[180,15],[207,29],[233,34],[255,56],[271,43],[285,76],[287,108],[264,148],[199,176],[141,152],[113,119]],
   [[96,163],[179,138],[218,176],[242,265],[227,303],[212,332],[183,321],[148,291],[138,305],[118,284],[99,259],[103,240],[93,204]],
   [[177,161],[213,129],[261,139],[287,236],[278,285],[260,318],[237,294],[219,265],[198,251],[202,221],[182,198]],
   [[191,121],[205,118],[214,90],[242,109],[272,114],[297,91],[311,121],[327,170],[331,211],[319,254],[298,286],[282,252],[264,230],[263,201],[252,181],[219,164]],
   [[52,145],[73,146],[80,118],[89,97],[121,108],[157,116],[188,133],[211,164],[222,194],[183,188],[162,205],[150,232],[126,221],[99,221],[84,236],[70,206],[53,178]]]
  const keels=[[[175,64],[203,94],[231,116]],[[136,219],[174,270],[204,313]],[[211,184],[230,226],[254,293]],[[236,136],[280,175],[296,241]],[[87,166],[127,159],[166,164]]]
  plates.forEach((rim,j)=>{
   const [X,Y]=keels[j][1]
   relief('Scute_'+j,'carapace',200,rim,[],keels[j],(x,y,e)=>{
    const ax=(x-X)*[.7,.79,.92,.79,.15][j]-(y-Y)*[.71,.62,.39,.61,.99][j]
    const bow=bell(x-191,y-184,168,190)
    const h=ramp(e,0,35)
    const outer=j<2?-1:j===4?.65:1
    return [[-6,-8,0,6,6][j]+(j===2?0:outer)*(11*bow+7*h+5*bell(ax,0,16,1)),4+14*h+2*cos(x*.09+y*.047)*h]
   },.016)
   last().plate=j
  })
 }else if(id===65){
  // Each horn is continuous from its tip down the outside of the collar,
  // across the annular lip, then back up the inner wall of the socket.
  const path=[[151,21,-4,1.4],[137,31,-5,6],[121,46,-7,11],[104,66,-9,17],[91,89,-10,23],[80,113,-11,28],[74,139,-11,32],[73,164,-10,35],[77,185,-8,37],[85,204,-5,39],[95,219,-1,41],[102,229,3,41]]
  const axis=new T.Vector3(.548,.718,.43).normalize(),base=new T.Vector3(...path.at(-1))
  const profile=[[2,44],[7,48],[13,48],[16,44],[22,44],[55,44],[59,48],[68,47],[71,44],[77,46],[82,42],[82,34],[53,32]]
  for(let mirror of [1,-1]){
   const surface=[],rows=[]
   for(let i=0;i<25;i++){
    const [s,r]=i<12?[i-12,path[i][3]]:profile[i-12]
    let t=i<11?new T.Vector3(...path[min(11,i+1)]).sub(new T.Vector3(...path[max(0,i-1)])).normalize():axis
    const center=i<12?new T.Vector3(...path[i]):base.clone().addScaledVector(axis,s)
    const u=t.clone().cross(new T.Vector3(0,0,1)).normalize(),v=u.clone().cross(t)
    rows.push(seq(10,k=>{
     const a=tau*k/10
     const p=center.clone().addScaledVector(u,r*cos(a)).addScaledVector(v,r*sin(a))
     surface.push([i,cos(a),sin(a),s])
     return [190+mirror*(p.x-190),p.y,p.z]
    }))
   }
   shell('Horn_'+mirror,rows,'horn',[190-39*mirror,19,-4],[190+mirror*(102+axis.x*50-190),229+axis.y*50,3+axis.z*50])
   Object.assign(last(),{mirror,surface:[...surface,[0,0,0,-12],[25,0,0,50]]})
  }
 }
 else if(id===67){
  const sections=[[337,31,25],[325,57,45],[306,77,59],[276,90,70],[248,93,76],[214,87,68],[179,72,57],[152,56,45],[124,44,37],[82,45,38],[60,53,43],[39,66,50],[39,55,40],[70,39,30]]
  const surface=[]
  const rows=sections.map(([y,w,d],j)=>seq(14,k=>{
   const a=tau*k/14,f=ramp(j,9,11),wave=sin(5*a+.1)+.46*cos(3*a+1)
   surface.push([j,cos(a),sin(a)])
   return [184+7*ramp(j,5,10)+(w+2*wave)*cos(a),y+f*(6*wave+8*sin(a))+1.6*sin(a*3+j),d*sin(a)]
  }))
  shell('Bladder',rows,'bladder',[184,344,0],[191,76,0])
  last().surface=[...surface,[-1,0,0],[14,0,0]]
  for(let j=0;j<4;j++){
   torus(73+15*j,190,0,52-2*j,43-j,10,'twine',11,4,[-1,5,0,-4][j])
   const o=last();o.name='Twist_'+j
   o.surface=seq(44,i=>[cos(tau*Math.floor(i/4)/11),sin(tau*Math.floor(i/4)/11),cos(tau*i/4),sin(tau*i/4)])
  }
  oval('Knot',237,115,31,25,22,22,6,3,'knot',.62)
  tube('Cord_A',[[236,113,36,9],[250,132,48,11],[255,160,52,10],[254,187,55,11],[260,216,54,13],[262,226,53,6]],5,'string')
  tube('Cord_B',[[242,112,30,9],[261,127,33,12],[267,145,35,10],[287,165,36,11],[294,184,39,10],[299,195,40,5]],5,'string')
  tube('Runoff_long',[[264,213,3,14],[279,248,3,7],[280,293,3,6],[281,310,4,13],[281,318,4,8]],5,'drip')
  P[last().end-1].y=-322
  tube('Runoff_short',[[257,185,-2,13],[282,206,-3,10],[291,249,-2,6],[294,271,-2,12],[294,279,-2,8]],5,'drip')
  P[last().end-1].y=-283
 }else if(id===68){
  const lobes=[[121,183,12,51,60,48,.56],[171,235,0,31,42,33,.39],[191,128,2,54,49,46,.04],[265,75,1,29,39,26,-.36],[270,134,-5,28,34,25,.16],[155,55,-3,37,35,30,-.45],[209,67,0,47,44,38,.44]]
  lobes.forEach(([x,y,z,w,h,d,a],j)=>{
   oval('Lobe_'+j,x,y,z,w,h,d,6,5,'lobe',a)
   Object.assign(last(),{lobe:j,x,y,z,w,h,d,a})
  })
  for(let [j,[x,y,z,Y,r]] of [[86,207,16,283,14],[126,219,-8,296,11],[164,244,10,322,14]].entries()){
   const points=[[0,1.38],[.26,.66],[.55,.38],[.76,.86],[.89,.95],[.98,.55]]
   tube('Bead_'+j,points.map(([t,f])=>[x+4*cos(t*5+2*j),y+(Y-y)*t,z+4*t,r*f]),5,'nectar')
   P[last().end-1].y=-Y-1
   Object.assign(last(),{x,y,Y,r})
  }
  // Opposite faces of the plait pass alternately over the seed lobes.
  const fibrils=[
   [[251,317,10,3],[245,278,27,9],[233,236,48,13],[219,187,59,14],[188,145,61,14],[148,115,53,14],[107,107,28,14],[85,122,-2,12],[93,139,-38,13],[138,147,-57,13],[185,165,-56,13],[224,225,-40,13],[218,321,-9,4]],
   [[294,286,13,4],[268,263,18,11],[246,225,25,11],[245,179,41,10],[238,129,51,10],[221,74,45,11],[217,33,27,10],[232,18,-2,10],[242,53,-33,10],[245,109,-41,10],[238,211,-37,11],[268,277,-13,4]],
   [[186,313,2,4],[217,271,16,11],[223,209,42,12],[191,187,53,10],[165,201,57,9],[142,220,57,10],[101,237,43,9],[68,218,23,10],[59,176,3,11],[84,143,-27,11],[143,98,-42,10],[240,102,-14,7]],
   [[263,303,7,5],[233,251,30,11],[213,202,52,10],[245,141,42,10],[236,99,42,10],[186,73,55,10],[133,77,43,10],[97,106,13,11],[130,83,-35,11],[219,74,-41,10],[272,148,-21,9],[252,223,-30,10],[291,277,-14,5]]]
  fibrils.forEach((path,j)=>{
   const n=4,m=path.length
   const points=path.map((pt,i)=>i===0||i===m-1?pt:mix(pt,mix(path[i-1],path[i+1],.5),.18))
   tube('Fibre_'+j,points,n,'fibre')
   last().surface=[...seq(m*n,i=>[Math.floor(i/n),cos(i*tau/n),sin(i*tau/n)]),[0,0,0],[m-1,0,0]]
  })
 }
 else if(id===70){
  const settings=[[77,24,18],[101,55,34],[125,74,45],[166,87,53],[207,82,52],[237,67,44],[260,46,33],[279,19,17]]
  shell('Amethyst',settings.map(([y,w,d],j)=>seq(10,k=>{
   const a=tau*k/10
   return [190+w*cos(a),y+cos(a*3+1.1*j)*5,d*sin(a)]
  })),'gem',[190,61,0],[188,291,0])
  const base=[[83,104],[103,58],[112,75],[157,20],[145,95],[183,129],[228,85],[222,18],[262,72],[279,57],[293,99],[290,156],[310,137],[310,190],[298,222],[300,258],[276,287],[264,269],[247,307],[242,286],[228,306],[212,289],[204,337],[179,291],[161,308],[143,283],[134,290],[115,272],[112,295],[80,257],[87,231],[65,193],[74,137],[90,163]]
  relief('Frame','shadow',160,base,[],[[176,184],[133,133],[249,131],[188,241]],(x,y,e)=>[0,4+22*ramp(e,0,45)])
  const grips=[
   [80,[[160,18],[148,62],[129,95],[133,118],[142,161],[111,127],[95,135],[88,180],[80,106],[102,57],[112,73],[138,39]],[[104,96],[128,69],[121,111]]],
   [80,[[220,17],[242,39],[266,70],[279,55],[295,100],[290,168],[274,124],[244,154],[250,116],[253,92],[233,69]],[[274,89],[257,113],[247,64]]],
   [104,[[75,135],[91,178],[116,201],[139,187],[144,215],[166,242],[183,236],[190,266],[208,302],[209,352],[190,311],[158,276],[115,256],[83,258],[82,223],[65,184]],[[104,221],[137,238],[174,267],[194,299]]],
   [76,[[304,132],[317,166],[302,210],[309,245],[292,283],[270,320],[278,249],[247,311],[246,282],[231,271],[236,243],[250,250],[277,217],[252,166],[287,187]],[[291,210],[292,241],[258,263]]]]
  for(const s of [-1,1])grips.forEach(([budget,rim,guides],j)=>{
   relief('Prong_'+s+'_'+j,'prong',budget,rim,[],guides,(x,y,e)=>{
    const u=hypot((x-190)/104,(y-179)/129)
    const h=6+15*ramp(e,0,18)
    const z=8+50*clip(1.42-u)+6*bell(x-190,y-256,80,40)
    const taper=ramp(y,13,71)*ramp(y,347,274)
    return [s*(j===3?z*.72:z)*taper,h]
   })
   Object.assign(last(),{s,prong:j})
  })
 }else throw Error('Missing trophy '+id)
}

export function paint(id,p,x,y,z,nx,ny,nz,color,local){
 const K=167.5/380,col=(v,u,h)=>color(v,u*K,h*K)
 const back=ramp(-nz,-.24,.24),pair=(X,Y)=>mix(col(0,X,Y),col(1,380-X,Y),back)
 const side=nx<0?2:3,sx=nx<0?1:-1
 const shade=(c,f)=>c.map(q=>q*f)
 const profile=ramp(abs(nx)-abs(nz),.1,.72)
 if(id===64){
  const front=pair(x,y)
  const rim=col(side,190+sx*z*.78,y)
  const c=mix(front,rim,profile*.6)
  return [shade(c,(.82+.2*abs(nz))*(1-.09*back)),.42+.18*ramp(135-c[0],0,90)]
 }
 if(id===65){
  const [i,u,v,s]=local
  // Follow the tip to root profile without projecting a second collar on the sides.
  if(i<11.95){
   const H=clip(i/11)
   const Y=25+H*183
   const ref=col(2,189+(29*u-5)*(.08+.92*ramp(i,0,6)),Y)
   const main=pair(p.mirror===1?x:380-x,y)
   let c=mix(main,ref,.24+.76*max(profile,ramp(i,7,10)))
   const extra=col(3,190+25*v,clip(Y,27,206))
   if(c[0]<60&&i>4)c=ref
   c=mix(c,extra,.64*ramp(abs(u),.66,.97)*ramp(i,3,7))
   return [shade(c,.93+.08*v+.07*abs(u)),.42-.13*ramp(i,5,0)]
  }
  if(i>22.08){
   const pat=col(0,148+12*u-10*v,294+15*v)
   const dark=mix(pat,[58,32,20],.6)
   return [shade(dark,.64+.48*ramp(s,53,82)),.68]
  }
  const theta=atan2(v,u)
  const heights=[221,230,238,246,250,255,300,306,312,319,325,331,334]
  let j=clip(Math.floor(i)-11,0,11),t=clip(i-11-j)
  const Y=heights[j]+(heights[j+1]-heights[j])*t
  const X=190+35*cos(theta*1.0)*p.mirror
  let c=col(2,X,Y)
  const alt=col(3,190+33*sin(theta)*p.mirror,Y)
  c=mix(c,alt,.85*ramp(abs(u),.69,1))
  const trim=1-ramp(i,15.2,16.3)*ramp(i,17.9,17.1)
  c=mix(c,[217,153,67],.075+.13*trim)
  return [shade(c,1.04-.23*ramp(i,21.6,22.17)),.34-.1*trim]
 }
 if(id===67){
  if(p.mat==='bladder'){
   const [j,u,v]=local
   const shadeSide=col(side,190+sx*z*.81,clip(y-7,11,336))
   if(j>11.8){
    const c=col(0,186+38*u,34+7*v)
    return [shade(mix(c,[44,20,30],.53),.67+.4*ramp(j,13,12)),.61]
   }
   if(j>=9.6){
    let c=col(0,190+50*u,45+12*ramp(j,11,10)+4*sin(9*u))
    return [shade(mix(c,[176,167,42],.24),1.2-.48*ramp(j,11.32,11.8)),.33]
   }
   const X=184+.95*(x-184)
   let main=pair(X,Math.max(136,y))
   let c=mix(main,shadeSide,.76*profile)
   if(c[0]>c[1]*.92&&c[2]<100||y<127)c=col(1,190+36*u,148+28*abs(v))
   return [shade(c,.95+.09*abs(nz)),.25]
  }
  if(p.mat==='twine'){
   const [u,v,c,d]=local,a=atan2(v,u),phase=23*a-2.6*d
   const raw=col(0,188+34*sin(3*a),76-5*d)
   return [shade(mix(raw,[216,165,92],.48),.82+.22*c+.13*cos(phase)-.26*ramp(-cos(phase),.5,1)+.055*cos(phase*4)),.71]
  }
  if(p.mat==='drip'){
   const low=p.name.endsWith('long'),t=clip((y-(low?216:189))/(low?103:92))
   const c=col(0,281+7*nx,298+16*t)
   const light=bell(nx+.31,t-.87,.19,.075)
   return [shade(mix(mix([92,132,5],c,.42),[255,255,170],.92*light),.73+.31*abs(nz)),.19]
  }
  let rope=pair(x,y)
  if(rope[1]>rope[0]*.91)rope=col(0,209+11*sin(x*.28+y*.08),79+6*nx)
  const phase=.57*y+nx*2.7+.13*x
  return [shade(mix(rope,[199,143,72],.36),.79+.14*sin(phase)+.16*abs(nz)),.67]
 }
 if(id===68){
  if(p.mat==='lobe'){
   const [cx,cy,w,h]=[[120,187,39,39],[168,234,15,19],[192,126,31,23],[267,78,21,28],[275,132,12,16],[148,48,20,14],[193,55,12,11]][p.lobe]
   let u=(x-p.x)/p.w,v=(y-p.y)/p.h
   let c=pair(cx+w*u,cy+h*v)
   const clean=col(0,118+30*u,185+32*v)
   if(c[0]>c[1]*1.18||c[1]<58)c=mix(c,clean,.83)
   c=mix(c,[136,166,4],.08)
   return [shade(c,.8+.22*abs(nz)),.23]
  }
  if(p.mat==='nectar'){
   let t=clip((y-p.y)/(p.Y-p.y))
   let pat=col(0,84+7*nx,238+39*t)
   return [shade(mix(pat,[245,221,0],.46),.74+.28*abs(nz)),.19]
  }
  const [j,u,v]=local
  let raw=col(0,155+31*sin(j*1.55)+6*u,124+18*sin(j*1.55)-8*u)
  if(raw[1]>raw[0]*.98)raw=[183,118,57]
  const strand=.65+.22*abs(v)+.13*cos(10*u+2*sin(j*3))+.09*sin(23*u+4*j)+.07*sin(j*16+3*u)
  return [shade(mix(raw,[193,124,62],.33),strand),.7]
 }
 if(id===70){
  if(p.mat==='gem'){
   // The rune belongs only to the face with positive Z. Keep the alternate facets on the rear.
   let c=pair(x,y)
   const clean=col(side,190+sx*(z*.75+21),clip(y,115,228))
   if(c[1]>.58*c[2]||c[2]<65)c=col(1,190+38*nx,182+51*ny)
   if(clean[2]>clean[1]*1.6)c=mix(c,clean,.57*profile)
   return [shade(c,1.05),.21]
  }
  if(p.mat==='shadow'){
   const c=pair(x,y)
   const lateral=col(side,190+sx*z*.92,y)
   return [shade(mix(mix(c,[64,21,61],.68),lateral,.84*profile),.91),.56]
  }
  let c=col(p.s>0?0:1,p.s>0?x:380-x,y)
  const pat=col(0,101+10*sin(x*.21+z*.13),87+19*cos(y*.09+z*.2))
  if(c[2]>1.24*c[1]||c[0]<65)c=mix(c,pat,.73)
  const edge=col(side,190+sx*z*.78,y)
  const bone=edge[2]>edge[1]*1.17?mix(edge,pat,.73):edge
  c=mix(c,bone,.86*ramp(abs(nx)-abs(nz),-.04,.57))
  return [shade(mix(c,[221,174,137],.08),.77+.28*abs(nz)),.52]
 }
 throw Error('Missing pigment '+id)
}
