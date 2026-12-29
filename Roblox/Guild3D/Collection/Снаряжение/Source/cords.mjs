// The art sheets have a 627 px reference square for each direction. Keep
// dimensions in that space until the mesh and surface labels are complete.
const px=167.5/627
const {cos,sin,abs,PI,hypot,min,max,atan2}=Math, turn=2*PI
const clip=t=>min(1,max(0,t))
function ease(t,a,b){const u=clip((t-a)/(b-a));return u*u*(3-2*u)}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const tint=(c,t)=>c.map(v=>v*t)
const corner=[[1,.69],[.76,1],[-.76,1],[-1,.69],[-1,-.69],[-.76,-1],[.76,-1],[1,-.69]]

export function sculpt(id,{T,P,F,shell,seq,parts}){
 const V=T.Vector3
 function tube(name,mat,path,n,opts={}){
  const axis=opts.axis||[0,0,1],points=path.map(p=>new V(...p)),surface=[]
  let prev=new V(...axis),len=0
  const rows=path.map(([x,y,z,w,d=w],i)=>{
   if(i)len+=points[i-1].distanceTo(points[i])
   const A=points[max(0,i-1)],B=points[min(points.length-1,i+1)]
   const D=(path.length===1?new V(...opts.b).sub(new V(...opts.a)):B.clone().sub(A)).normalize()
   const U=D.clone().cross(prev).normalize(),W=U.clone().cross(D).normalize()
   prev=W
   return seq(n,k=>{
    const f=turn*k/n+(opts.spin||0)
    const [u,v]=opts.rect?corner[k]:[cos(f),sin(f)]
    surface.push([len,x,y,z,u,v])
    return points[i].clone().addScaledVector(U,u*w).addScaledVector(W,v*d).toArray()
   })
  })
  const a=opts.a||points[0].toArray(),b=opts.b||points.at(-1).toArray()
  surface.push([0,...a,0,0],[len,...b,0,0])
  shell(name,rows,mat,opts.a,opts.b)
  Object.assign(parts.at(-1),{surface,len})
 }
 // A real continuous loop. Carry both circular coordinates as sin/cos pairs
 // so neither the woven texture nor the cross-section has a pole or UV jump.
 function loop(name,mat,m,n,at,twists){
  const start=P.length,begin=F.length,surface=[]
  for(let j=0;j<m;j++)for(let k=0;k<n;k++){
   let t=j*turn/m,a=turn*k/n
   const [x,y,z]=at(t,cos(a),sin(a))
   P.push(new V(x,-y,z));surface.push([cos(t),sin(t),cos(a),sin(a)])
   const index=(row,col)=>start+(row%m)*n+(col%n)
   const A=index(j,k),B=index(j+1,k),C=index(j+1,k+1),D=index(j,k+1)
   F.push([A,B,C],[A,C,D])
  }
  let volume=0
  for(let i=begin;i<F.length;i++){let [a,b,c]=F[i];volume+=P[a].dot(P[b].clone().cross(P[c]))}
  if(volume<0)for(let i=begin;i<F.length;i++)F[i].reverse()
  parts.push({begin,start,name,mat,surface,count:F.length-begin,end:P.length,twists})
 }

 if(id===22){
  // The curved back is one sweep. Its hooked ends, circular necks and the
  // offset handle follow the broad views; the side sheet gives the taper.
  const stave=[
   [399,25,0,7],[404,34,0,12],[401,49,0,12],[384,70,0,11],
   [354,86,0,13],[320,109,0,14],[295,137,0,15],[277,171,0,16],
   [267,203,0,16],[261,234,0,17],[257,267,0,17],[254,300,0,17],
   [252,334,0,17],[250,366,0,17],[254,403,0,17],[264,435,0,17],
   [281,464,0,16],[303,488,0,15],[327,508,0,14],[352,525,0,14],
   [376,542,0,13],[390,558,0,13],[396,574,0,14],[395,585,0,14],
   [390,592,0,12],[384,593,0,7]
  ]
  tube('Wooden arc','stave',stave,6,{a:[393,20,0],b:[380,591,0]})
  tube('String','string',[[390,59,0,4.7],[390,554,0,4.7]],5)
  function tie(name,x,y,width,tilt,mat='lace',end=false){
   const radius=mat==='ribbon'?19:end?14:17
   loop(name,mat,end?6:7,mat==='ribbon'||end?3:4,(t,u,v)=>{
    if(end||mat==='ribbon'){u=-u;v=-v}
    const R=radius+width*u,H=width*v
    // Keep the outside of each tie orthogonal to the local bow section.
    const C=1/hypot(1,tilt), S=C*tilt
    if(mat==='ribbon')return [x+cos(t)*R,y+tilt*cos(t)*R+H,sin(t)*R]
    return [x+C*cos(t)*R-S*H,y+S*cos(t)*R+C*H,sin(t)*R]
   },9)
  }
  const ties=[[394,57,.67],[385,71,.87],[273,184,.24],[267,201,.23],[263,218,.19],
   [254,317,-.02],[252,333,-.28],[251,350,-.46],[250,368,-.36],[380,544,-.58],[390,558,-.38]]
  ties.forEach(([x,y,s],i)=>tie('Coil '+i,x,y,9.3,s,'lace',i<2||i>8))
  tie('Crimson fold',260,252,11,-.68,'ribbon')
  tie('Crimson sash',258,263,12,.91,'ribbon')
  tube('Ribbon tail A','tail',[[266,265,-1,7,5],[275,305,5,14,5],[281,361,12,10,5]],4,{b:[287,408,16]})
  tube('Ribbon tail B','tail',[[273,283,3,7,6],[294,328,14,16,6],[311,380,19,12,6]],4,{b:[318,430,23]})
 }

 if(id===23){
  // A single continuous steel arc passes through the two narrow silver
  // mounts. The front carries the rope knot; the back has a plain band.
  const beam=[[46,27,24],[56,38,33],[92,39,33],[208,43,35],[278,46,36],
   [375,43,35],[455,39,33],[539,36,32],[553,31,27]]
  tube('Oak','stock',beam.map(([y,w,d])=>[339-5*(y/550),y,0,w,d]),8,{rect:true})
  const arch=[[131,139,8],[158,123,12],[185,108,14],[217,96,16],[249,87,18],
   [276,83,19],[303,81,20],[338,81,20],[367,82,20],[398,85,19],[428,93,18],
   [458,106,16],[484,123,14],[505,145,12],[530,173,9]]
  tube('Iron arc','limb',arch.map(([x,y,w])=>[x,y,21,w,14]),6,{spin:PI/6})
  for(const s of [-1,1]){
   const X=s<0?126:547,Y=s<0?125:164
   tube('Terminal '+s,'silver',[[-27,12],[-20,18],[26,15]].map(([dy,r])=>[X-dy*.48*s,Y+dy,22,r,r*.95]),8,{rect:true,a:[X+14*s,Y-29,22],b:[X-13*s,Y+28,22]})
   const x=339+s*43
   tube('Upper band '+s,'silver',[[46,8],[54,13],[115,11]].map(([y,r])=>[x,y,7,r,40]),8,{rect:true})
  }
  for(const [name,mat,x,y,w,d,h] of [['Wide girdle','leather',336,278,59,44,28],['Ferrule','silver',335,453,46,39,21]]){
   tube(name,mat,[[-1,.92],[-.81,1],[.81,1],[1,.93]].map(([a,r])=>[x,y+h*a,0,w*r,d*r]),8,{rect:true})
  }
  tube('Keeper','keeper',[[319,246,44,10,10],[319,251,44,15,14],[319,308,44,14,13]],6)
  tube('Plait','string',[[128,142,36,7],[242,181,42,7],[319,203,46,8],[343,204,46,8],[439,194,44,7],[547,177,34,7]],5)
  for(const i of [-1,0,1]){
   loop('Knot '+i,'lace',6,3,(t,u,v)=>[323+i*11+6*v,202+(11+7*u)*cos(t),46+(11+7*u)*sin(t)],6)
  }
  for(const s of [-1,1]){
   const X=s<0?294:363
   tube('Diamond '+s,'pin',[[X,278,40,11],[X,278,46,9]],4,{axis:[0,1,0],b:[X,278,54]})
   const pins=[
    [339+43*s,81,-31,6],[339+43*s,103,-31,6],
    [336+30*s,275,-43,9],[335+22*s,453,-38,7],[335+22*s,452,38,7]
   ]
   pins.forEach(([x,y,z,r],i)=>tube('Stud '+s+' '+i,'pin',[[x,y,z,r]],6,
    {axis:[0,1,0],a:[x,y,z-6],b:[x,y,z+6]}))
  }
 }

 if(id===29){
  // Four pinched loops fan across the diagonal of the icon. Their centres
  // are offset both in depth and across the skein. Preserve both openings.
  const skew=.645,A=cos(skew),B=sin(skew)
  const pos=(u,v,z)=>[310+A*u-B*v,294+B*u+A*v,z]
  for(let i=0;i<4;i++){
   const h=i-1.5
   const outline=[[250,0],[227,70],[159,99],[81,83],[0,55],[-81,83],[-159,99],[-227,70]]
   function point(k){
    const [x,y]=outline[k%8],dir=k>=8?-1:1,t=turn*k/16
    return [x*dir-h*10*cos(t),y*dir+h*(31-11*abs(cos(t))**4),-h*34+6*sin(2*t+i*.44)]
   }
   loop('Rope '+i,'rope',16,5,(t,u,v)=>{
    const j=Math.round(16*t/turn)
    const [a,b,z]=point(j),[x,y]=point((j+15)%16),[X,Y]=point((j+1)%16)
    const w=26.2+.9*cos(5*t+i),d=hypot(X-x,Y-y)
    return pos(a+w*u*(Y-y)/d,b-w*u*(X-x)/d,z+w*v)
   },32)
  }
  for(const s of [-1,1]){
   loop('Binding '+s,'knot',11,5,(t,u,v)=>pos(s*22+v*27+10*sin(t),(125+27*u)*cos(t),(96+27*u)*sin(t)),16)
  }
  tube('Loose end','end',[[275,309,-22,19],[235,340,-31,21],[196,362,-42,21],
   [160,383,-45,20],[142,399,-43,18],[124,419,-44,16]],5)
  const tips=[[48,390,-36],[50,419,-50],[87,453,-33],[113,482,-55],[159,463,-48]]
  tips.forEach(([x,y,z],i)=>{
   const foot=[167-i*8,378+i*8,-45+(i%2)*12]
   tube('Fibre '+i,'fibre',[[...foot,10],[.67*x+.33*foot[0],.67*y+.33*foot[1]+(i<2?2:-8),z,9]],4,
    {b:[x,y,z]})
  })
 }
 for(const v of P)v.multiplyScalar(px)
}

export function paint(id,p,x,y,z,nx,ny,nz,color,local){
 const pic=(k,a,b)=>color(k,a*px,b*px)
 const X=x/px,Y=y/px,Z=z/px,[t,cx,cy,cz,u,v]=local
 const back=ease(-nz,-.22,.22),side=nx<0?2:3
 const flank=ease(abs(nx)-abs(nz),-.06,.64)
 const mat=p.mat
 // Wound ropes use two frequencies: the three main strands and finer
 // fibres winding over them. Only integer windings close at the end.
 if(id===29||mat==='lace'||mat==='string'){
  const loop=!!p.twists
  const phi=loop?atan2(cx,t):t*.02,rad=loop?atan2(cz,cy):atan2(v,u)
  const wave=loop?p.twists*phi:t*(mat==='string'?.42:.15)
  const f=3*rad+wave+.23*sin(4*phi)
  const depth=cos(f),line=ease(depth,.44,.998)
  const hairs=sin(rad*19+wave*3+.4*sin(7*f))
  let colorRef
  if(id===29){
   const along=sin(5*phi+.24*sin(f))
   const shift=sin(rad+phi)*13
   const c=pic(0,404+36*along,303+shift+10*along)
   const d=pic(1,627-404-36*along,303+shift+10*along)
   const e=pic(side,313+(side===2?1:-1)*37*sin(2*phi+rad),189+8*sin(f))
   const temp=mix(mix(c,d,back),e,.62*flank)
   colorRef=mix([168,114,70],temp,.46)
   let shadows=mat==='knot'?1.1:mat==='fibre'?1:.72+.25*ease(abs(Z),25,75)
   if(mat==='rope')shadows*=.73+.27*ease(abs(.8*(X-310)+.6*(Y-294)),24,131)
   const light=1-.54*line+.15*sin(f)+.11*hairs+.14*sin(2*rad+.27*sin(phi))
   return [tint(colorRef,shadows*light),.73+.08*line-.04*hairs]
  }
  if(id===22){
   const c=pic(0,265+10*sin(phi),200+4*sin(2*rad)+1.4*sin(phi))
   colorRef=mix([196,139,72],c,.45)
  }else{
   const c=pic(0,321+7*sin(phi),201+5*cos(rad))
   colorRef=mix([208,141,69],c,.36)
  }
  return [tint(colorRef,(1-.34*line+.085*hairs+.12*sin(f))*(mat==='string'?.85:.99)),.62]
 }
 if(id===22){
  if(mat==='tail'||mat==='ribbon'){
   const a=mat==='tail'?t/95:.5+sin(atan2(cx,t))*.45
   const w=mat==='tail'?u:cz
   const c=pic(0,254+14*a+6*w,249+19*a-6*w)
   const cloth=mix([163,46,34],c,.46)
   return [tint(cloth,(.91+.1*sin(w*9+1.6*a)+.06*sin(w*31+a*2))*(1-.46*ease(abs(w),.65,.96))),.72]
  }
  // The longitudinal grain follows the turning axis rather than global Y.
  const a=atan2(v,u)
  const fx=cx+.66*(X-cx),fy=cy+.66*(Y-cy)
  const f=pic(0,fx,fy),b=pic(1,627-fx,fy)
  const q=pic(side,314+(side===2?1:-1)*Z*.67,fy)
  const main=mix(mix(f,b,back),q,.52*flank)
  const grain=pic(side,314+8*sin(a),425+33*sin(t*.022))
  const covered=ease(abs(cy-278),0,58)*(1-ease(abs(cy-278),58,120))
  let c=mix(main,grain,.21+.48*covered)
  if(main[2]>146||main[0]>2.5*main[1])c=grain
  c=mix([139,85,47],c,.74)
  return [tint(c,.93+.098*sin(11*a+.035*t)+.06*sin(21*a-.052*t)),.61]
 }
 if(mat==='stock'){
  const across=clip(.5+.5*u),h=.5+.5*sin(.046*Y+.51*sin(.019*Y))
  const F=pic(0,303+60*across,323+99*h)
  const B=pic(1,310-65*across,318+100*h)
  const S=pic(side,323+(side===2?1:-1)*24*v,326+108*h)
  const c=mix(mix(F,B,back),S,.8*flank)
  const edge=ease(min(abs(u),abs(v)),.49,.77)
  const lines=sin(41*u+17*v+2.18*sin(Y*.018+3*u))
  const seam=(1-ease(abs(u+.21),.012,.052))*ease(nz,.51,.84)
  return [tint(mix([157,99,51],c,.72),(.91+.14*edge+.065*lines)*(1-seam*.69)),.61]
 }
 if(mat==='leather'||mat==='keeper'){
  const q=pic(1,282+8*sin(X*.25+.16*Y+1.6*sin(Z*.4+.24*X)),274+10*sin(Y*.18+X*.09+1.3*sin(Y*.73+Z*.48)))
  const y=mat==='keeper'?abs(Y-278)/32:abs(Y-278)/28
  const edge=ease(y,.59,.79)*(1-ease(y,.8,.99))
  let c=mix([107,63,38],q,.25)
  if(mat==='keeper')c=tint(c,1.22-.4*ease(abs(u),.52,.83))
  const rivet=clip((abs(X-330)-21)/7)*(1-ease(abs(X-328),40,46))*(1-ease(abs(Y-278),0,17))
  return [tint(c,.83+.67*edge-.44*rivet+.065*sin(X*.41+Y*.23+.5*Z)),.57]
 }
 if(mat==='pin'){
  const c=pic(0,328+3*sin(X*.52),448+2*sin(Y*.51))
  return [tint(mix([174,150,119],c,.31),.71+.62*abs(nz)+.11*sin(X*.31)),.36]
 }
 // Warm reflected steel. The raised bevels run the whole length of a limb.
 const fleck=sin(X*.41+.74*Y-Z*.53+1.4*sin(Y*1.04+X*.67+Z*.21))
 const steel=pic(0,313+10*fleck,454+9*sin(Y*.23+.38*X+Z*.83+2*fleck))
 const nearEdge=mat==='limb'?ease(abs(u),.42,.78):ease(abs(u*v),.34,.66)
 const trim=ease(abs(u-.43),.12,.025)
 let light=mat==='limb'?.58+.17*nearEdge+.77*trim+.14*u:.71+.54*nearEdge
 if(mat==='silver'&&p.name==='Ferrule')light+=.5*ease(abs(Y-453),13,18)-.44*ease(abs(Y-453),19,21)
 const c=mix([116,106,101],steel,.21)
 return [tint(c,light+.059*fleck+.028*sin(2.4*Y+.48*X+Z)),.41]
}
