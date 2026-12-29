// Second trophy series. Coordinates follow a 380 x 380 quadrant of the recovered sheet.
const {PI,sin,cos,hypot,abs,exp,min,max}=Math,tau=2*PI
const clip=(x,l=0,h=1)=>max(l,min(h,x)),ramp=(x,l,h)=>{let u=clip((x-l)/(h-l));return u*u*(3-2*u)}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function sculpt(id,api,tessellate){
 const {T,P,F,parts,seq,torus,tube,shell}=api
 // Swept round ivory sections. Carry the cross-section with the curve, including its out-of-plane bend.
 function arc(name,rows,n,mat='horn'){
  tube(name,rows,n,mat)
  parts.at(-1).line=rows
 }
 function bind(x,y,z,rx,rz,r,angle,n=8){
  torus(0,0,0,rx,rz,r,'binding',n,4)
  const b=parts.at(-1)
  b.name='Binding_'+parts.length
  b.loop=[x,y,z,rx,rz,r,angle]
  for(let i=b.start;i<b.end;i++){
   let p=P[i],u=p.x,v=-p.y+1.6*sin(i*.77)
   p.set(x+u*cos(angle)-v*sin(angle),-y-u*sin(angle)-v*cos(angle),z+p.z)
  }
 }
 // Layered fur with uneven ridges and pointed ends along its lower silhouette.
 function tuft(x,y,z,w,h,d,n,m,lean=0){
  const k=parts.length
  let rings=seq(m,j=>seq(n,i=>{
   const t=(j+1)/(m+1),a=tau*i/n+.16*sin(t*4)
   const wave=sin(7*a+j*.9+k),fringe=i%2?1:-1
   const spread=sin(PI*t)**.62*(1+.075*wave+.08*fringe)
   const edge=(t>.52?1:-1)*fringe*(.045+.085*abs(2*t-1))
   return [x+lean*(t-.5)+w*spread*cos(a),y+h*(2*t-1+edge+.034*wave),z+d*spread*sin(a)]
  }))
  shell('Underfur_'+k,rings,'fur',[x-lean*.46,y-h,z],[x+lean*.54,y+h,z])
  parts.at(-1).center=[x,y,z]
 }
 function lock(root,belly,tip,w,depth,n=4,m=2,mat='lock'){
  // A curved lock, swept in the plane of the tuft and ridged on both sides.
  const path=seq(m,j=>{
   let t=(j+1)/(m+1),q=1-t,p=root.map((v,k)=>q*q*v+2*t*q*belly[k]+t*t*tip[k])
   const width=sin(PI*t)**.84*(j===m-1?.69:1)
   return [...p,w*width,depth*width]
  })
  const dx=tip[0]-root[0],dy=tip[1]-root[1],L=hypot(dx,dy)
  const rows=path.map(([x,y,z,r,d])=>seq(n,i=>{
   const a=tau*i/n
   return [x+dy/L*r*cos(a),y-dx/L*r*cos(a),z+d*sin(a)]
  }))
  shell('Lock_'+parts.length,rows,mat,root,tip)
  parts.at(-1).tuft=[...root,...tip,w]
 }
 if(id===49){
  const curve=[[132,224,1,41],[105,211,0,45],[77,190,0,41],[58,159,-2,35],[54,126,-5,30],[61,95,-5,25],[74,71,-2,20],[91,52,2,15],[107,39,7,10],[121,31,11,5],[131,26,14,.9]]
  for(const s of [-1,1]){
   const X=x=>190+s*(190-x)
   arc(s<0?'Horn_L':'Horn_R',curve.map(([x,y,z,r])=>[X(x),y+(s>0?4:0),z,r]),10)
   bind(X(101),209,0,46,46,7.8,1.99*-s,9)
   bind(X(114),216,0,47,45,7.8,2.06*-s,9)
  }
  tuft(189,243,0,94,81,72,12,6,1)
  for(const [x,y,z,a,b,c] of [[173,198,33,96,287,22],[187,187,29,116,310,47],[195,176,-29,263,302,-42],[205,186,31,277,292,41],[198,196,44,208,334,36],[178,185,-39,154,327,-34]])
   lock([x,y,z],[a-12,239,c*1.94],[a,b,c],23,19)
  lock([157,208,20],[146,171,24],[187,150,17],22,19)
  lock([186,260,-13],[137,312,-14],[144,328,-20],22,18)
 }else if(id===50){
  arc('Short_tusk',[[150,237,12,40],[168,207,12,46],[182,166,10,40],[184,130,6,36],[178,97,5,30],[166,71,5,23],[151,53,4,15],[139,44,4,8],[131,39,6,1]],9)
  arc('Long_tusk',[[247,261,-6,36],[259,235,-6,45],[270,192,-5,41],[271,148,-3,37],[264,105,-2,32],[251,72,-2,25],[233,46,0,19],[213,26,1,11],[195,14,4,1]],9)
  for(let j=0;j<3;j++){
   bind(164-6*j,216+12*j,12,47,46,8,.35+j*.115)
   bind(261-j*3,237+14*j,-6,46,45,8,.19+.045*j)
  }
  tuft(125,264,8,77,70,62,10,7,18)
  tuft(244,280,-6,58,51,51,10,7,8)
 }else if(id===51){
  const fingers=[
   [[149,105,-28,50],[109,117,-16,48],[76,143,-14,40],[56,175,-9,32],[46,209,-4,23],[46,238,3,16],[54,264,9,10],[62,281,13,5],[70,292,14,1]],
   [[195,148,19,37],[177,170,24,43],[150,202,25,38],[134,237,25,31],[129,268,22,25],[132,299,18,19],[141,322,13,12],[151,339,10,5],[160,347,8,1]],
   [[270,184,5,32],[256,209,8,36],[239,236,10,31],[230,263,13,24],[230,285,13,19],[235,306,13,14],[244,324,12,10],[252,336,12,5],[262,343,12,1]]]
  fingers.forEach((f,j)=>arc('Talon_'+j,f,8,'talon'))
  arc('Ruff',[[77,77,-18,6],[139,65,-20,36],[186,74,-19,52],[228,98,-16,53],[281,135,-14,53],[313,185,-9,41],[329,241,-5,28],[340,306,2,2]],10,'ruff')
  bind(218,94,4,40,36,9,-.58)
  for(let i=0;i<2;i++){
   bind(190-10*i,149+14*i,24,44,42,10,.53)
   bind(268-8*i,188+14*i,9,39,35,9,.53)
  }
  for(const [x,y,z,a,b,c] of [[208,73,4,60,82,-10],[198,59,3,95,31,-15],[249,110,-6,178,15,-18],[266,127,7,311,85,-11],[308,167,-6,360,208,7]])
   lock([x,y,z],[(x+a)/2,min(y,b)-6,z+23],[a,b,c],20,17)
 }else if(id===52)hide(api,tessellate)
 else if(id===53)whiteFur(api,tuft,lock)
}


// Separate front and reverse surfaces follow a central fold and curl at the paws.
function hide({T,P,F,parts,tube},tessellate){
 const outline=[
 [164,10],[185,42],[192,31],[198,43],[212,28],[223,11],[239,14],[244,28],[237,53],
 [258,40],[278,46],[289,60],[281,79],[262,87],[280,103],[266,100],[282,123],[271,122],
 [290,152],[276,147],[291,177],[278,175],[296,196],[288,196],[306,212],[292,214],
 [298,233],[287,231],[300,260],[289,255],[304,298],[294,315],[268,312],[257,281],
 [245,299],[241,291],[232,310],[227,304],[201,335],[201,325],[183,354],[177,328],[171,338],
 [161,303],[153,309],[153,287],[143,298],[140,281],[130,297],[117,286],[111,312],[90,321],
 [74,304],[92,265],[84,267],[94,245],[76,244],[89,231],[115,220],[102,216],[112,187],
 [100,198],[114,164],[97,169],[111,143],[95,158],[106,137],[94,141],[116,116],[96,120],
 [122,96],[109,87],[92,77],[86,63],[100,45],[116,44],[136,56],[139,36],[146,39],[150,20],[156,26]]
 const lift=(x,y)=>9*cos(x*.047+y*.011)+12*exp(-(((x-191)/30)**2))+.00048*(y-182)**2-7
 const add=(x,y,z)=>P.push(new T.Vector3(x,-y,z))-1
 const begin=F.length,start=P.length,N=outline.length
 const edge=outline.map(([x,y])=>add(x+.009*(x-190),y+.008*(y-188),lift(x,y)))
 const spare=358-N*3
 for(const sign of [1,-1]){
  const {pts,tris}=tessellate(T,[outline],sign>0?Math.ceil(spare*.56):spare-Math.ceil(spare*.56))
  const indices=pts.map(({x,y},i)=>{
   const rim=i<N
   const thickness=rim?4.7:10.4+3.3*sin(y*.059+x*.053)+2.4*sin(y*.08-x*.04)
   return add(x,y,lift(x,y)+sign*thickness)
  })
  for(let [a,b,c] of tris)F.push((sign>0?[c,b,a]:[a,b,c]).map(i=>indices[i]))
  const [a,b]=sign>0?[indices,edge]:[edge,indices]
  for(let j=0;j<N;j++){
   let k=(j+1)%N
   F.push([a[j],a[k],b[j]],[a[k],b[k],b[j]])
  }
 }
 parts.push({begin,start,end:P.length,count:F.length-begin,mat:'pelt',name:'Pelt'})
 const curves=[
  [[112,52],[103,41],[94,39],[88,44]],[[101,61],[91,54],[82,56],[78,65]],[[101,74],[93,71],[87,74],[86,83]],
  [[83,302],[77,312],[77,322],[82,329]],[[94,309],[90,320],[92,331],[99,337]],[[106,304],[105,315],[107,325],[113,331]]]
 for(let s of [1,-1])for(let [i,path] of curves.entries()){
  let x=s===1?path[0][0]:380-path[0][0],z=lift(x,path[0][1])
  tube('Paw_'+parts.length,path.map(([u,y],k)=>[s===1?u:380-u,y,z+[0,4,4,1][k],[6,6,4,.85][k]]),3,'nail')
 }
}

function whiteFur({tube,parts},tuft,lock){
 // Two offset clumps join under the cord. Offset the two ranks so the tips interleave.
 tuft(134,177,0,94,123,75,8,5,-12)
 tuft(235,164,-6,106,131,80,8,5,39)
 const layout=[
  [149,81,28,63,94,42,27,162,28,30],
  [132,100,36,68,124,80,30,241,28,36],
  [153,97,46,74,182,98,63,276,36,43],
  [174,95,34,114,234,91,87,330,23,43],
  [188,104,59,103,184,126,155,332,58,47],
  [184,106,65,191,185,115,172,301,52,36],
  [158,88,64,140,109,119,88,164,78,27],
  [215,142,54,252,205,101,214,317,49,39],
  [220,102,24,227,39,57,266,12,16,39],
  [209,97,42,267,51,44,316,51,21,35],
  [231,121,53,313,107,95,359,176,26,41],
  [233,148,42,320,158,66,356,271,21,42],
  [229,149,38,274,243,92,342,323,25,48],
  [239,154,33,236,227,66,295,308,22,32],
  [171,105,-45,131,69,-60,113,39,-21,23],
  [173,118,-66,66,106,-87,27,175,-29,46],
  [156,124,-48,85,192,-91,54,286,-27,46],
  [171,94,-65,127,178,-114,115,325,-53,47],
  [178,100,-65,211,197,-114,197,311,-32,45],
  [190,114,-54,300,142,-108,320,279,-43,49],
  [209,85,-38,320,64,-84,356,178,-16,48],
  [212,108,-35,252,177,-103,266,326,-21,44]]
 for(let [x,y,z,bx,by,bz,tx,ty,tz,w] of layout)
  lock([x,y,z],[bx,by,bz],[tx,ty,tz],w,26,5,3,'white')
 const curve=[[151,97,4],[173,80,54],[210,98,77],[237,133,91],[253,171,93],[259,206,91],[255,243,76],[242,263,60],[219,241,16]]
 for(let s of [-1,1]){
  tube('Gold_cord_'+s,curve.map(([x,y,z],i)=>[x+6*s,y-4*s+i*.55*s,z,7.8]),5,'gold')
  parts.at(-1).strand=s
 }
}


// Separate the front markings, reverse and side views. Ropes use circumferential coordinates.
export function paint(id,p,x,y,z,nx,ny,nz,color){
 const K=167.5/380,col=(v,u,h)=>color(v,u*K,h*K)
 const pair=(X,Y,t)=>mix(col(0,X,Y),col(1,380-X,Y),t)
 const flank=ramp(abs(nx)-abs(nz),.03,.63),back=ramp(-z,-8,8),side=nx<0?2:3
 const pro=(X,Y)=>col(side,190+(side===2?X:-X),Y)
 if(p.loop){
  const [X,Y,Z,rx,rz,r,a]=p.loop
  const u=((x-X)*cos(a)+(y-Y)*sin(a))/rx,v=(z-Z)/rz
  const d=clip(((y-Y)*cos(a)-(x-X)*sin(a))/r,-1,1)
  const angle=Math.atan2(v,u),braid=sin(angle*22-3*d),ridge=sin(angle*44-5.8*d)
  const base=col(0,100+6*d-11*u,211+18*u)
  const thread=col(0,255+u*24,255+d*4+u*7)
  const sample=id===49?base:id===50?thread:col(0,171+u*17,141+d*4+u*6)
  const shade=.84+.195*braid+.065*ridge-.52*abs(d)**2
  return [mix(sample,id===51?[208,153,95]:[190,128,62],.54).map(q=>q*shade),.69]
 }
 if(id===49){
  if(p.mat==='horn'){
   const X=190+(x-190)*.995
   let c=pair(X,y,back)
   const Y=18+(y-25)*.99
   c=mix(c,pro(z*.78,Y),.72*flank)
   return [c,.48]
  }
  let f=pair(190+(x-190)*.75,184+(y-169)*.84,back)
  let c=mix(f,pro(z*.82,183+(y-167)*.83),.62*flank)
  return [c.map(q=>q*(p.mat==='lock'?1.06:.91)),.78]
 }
 if(id===50){
  const small=p.name==='Short_tusk'||p.center?.[0]<180
  if(p.mat==='horn'){
   const flip=ramp(-(z-(small?12:-6)),-7,7)
   let c=pair(x,y,flip)
   c=mix(c,pro(z*.68,24+y*.60),.85*flank)
   return [c,.41]
  }
  const u=small?112+(x-125)*.84:245+(x-244)*.76
  const v=small?259+(y-259)*.85:296+(y-280)*.44
  const f=pair(u,v,back)
  const other=col(small?2:3,190+z*.77,276+(y-263)*.45)
  return [mix(f,other,.73*flank),.8]
 }
 if(id===51){
  if(p.mat==='talon'){
   const j=Number(p.name.at(-1)),flip=ramp([ -14,20,10 ][j]-z,-9,9)
   let c=pair(x,y,flip)
   const flankColor=pro(6+z*.69,clip(y,122,301))
   c=mix(c,flankColor,.42*flank)
   return [c,.35]
  }
  let c=pair(x,y,back)
  // Use clean strands beneath the overlapping claw roots.
  const source=x<233?col(0,150+(x-150)*.44,53+(y-70)*.25+z*.12):col(0,299+(x-297)*.19,146+(y-159)*.48+z*.15)
  const safe=c[0]<c[2]*1.37||c[0]>209
  c=mix(c,source,safe?.83:.25)
  const sideRuff=col(3,237+.57*z,64+.63*y)
  c=mix(c,sideRuff,.84*flank)
  return [c.map(q=>q*(p.mat==='lock'?1.08:.95)),.75]
 }
 if(id===52){
  if(p.mat==='nail')return [pair(x,y,ramp(-nz,-.4,.4)),.43]
  const front=col(0,x,y),rear=col(1,380-x,y)
  const lift=9*cos(x*.047+y*.011)+12*exp(-(((x-191)/30)**2))+.00048*(y-182)**2-7
  let c=mix(front,rear,ramp(lift-z,-3,3))
  const rim=pro((z-lift)*.92,y)
  return [mix(c,rim,.58*ramp(abs(nx)-abs(nz),.2,.83)),z>lift?.82:.61]
 }
 if(p.mat==='gold'){
  const d=p.strand
  const t=(y-78)/200
  const sample=col(0,251+3*d+4*sin(t*34+x*.4),180+14*sin(t*6))
  const sh=.86+.23*cos(y*.55+x*.37+z*.23)-.16*abs(nx)
  return [mix(sample,[210,143,65],.55).map(v=>v*sh),.62]
 }
 const front=col(0,x,y),rear=col(1,380-x,y)
 let c=mix(front,rear,back)
 let s=pro(z*.81,38+y*.86)
 if(s[0]>s[2]*1.18)s=rear
 if(c[0]>c[2]*1.17)c=mix(s,rear,.6)
 c=mix(c,s,max(flank*.88,(1-ramp(abs(z),12,59))*.92))
 const raised=p.mat==='white'
 const shade=raised?.98+.065*sin(x*.04+y*.025):.78
 return [c.map(q=>q*shade),.81]
}

