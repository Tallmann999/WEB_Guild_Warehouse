// The front and rear rows of the bouquet have different depths.
// Positions in each 627px cell. Angles describe the pitch and yaw of a bloom.
const flowers=[
 [164,100,-25,31,-.5,.15],[170,164,45,34,-.68,.04],[204,114,21,30,-.19,.18],
 [278,54,10,32,-.24,.31],[314,43,-35,31,-.10,.47],[308,102,53,33,.2,.04],
 [351,122,49,28,.32,.14],[375,53,-5,35,.23,.38],[409,96,39,33,.48,.03],
 [433,75,-18,28,.16,.28],[450,104,-54,28,.69,.19],[466,134,3,33,.53,.03]
]
const leaves=[
 [190,21,-40,228,70,-38,17],[237,58,66,247,110,73,18],
 [185,238,28,234,157,31,24],[216,262,-47,260,209,-25,17],
 [453,191,-49,383,154,-65,26],[438,248,53,397,187,65,23]
]
const roots=[
 [[319,269,8],[316,329,24],[293,379,34],[258,434,22],[271,475,29],[296,503,24],[293,559,15],[320,615,5]],
 [[307,261,-9],[300,342,-32],[266,398,-53],[255,451,-61],[236,501,-51],[237,593,-39]],
 [[332,269,10],[345,335,15],[373,371,45],[402,439,64],[446,461,61],[466,507,57]],
 [[325,265,-8],[321,369,-16],[340,441,-35],[379,493,-68],[365,544,-79],[390,590,-49]],
 [[302,262,2],[269,356,28],[208,389,45],[182,431,51]],
 [[333,269,-1],[363,350,-28],[430,388,-33],[470,437,-54]]
]
const branches=[
 [0,4,[248,504,45],[211,560,67]],[1,2,[212,442,-42],[176,499,-25]],
 [2,3,[428,495,39],[449,532,29]],[3,2,[320,492,-41],[342,539,-30]],
 [4,1,[241,357,25],[217,373,3]],
 [0,5,[310,536,49],[343,561,61]],[1,3,[230,480,-26],[207,532,-11]],
 [5,2,[450,413,3],[455,463,29]],[3,3,[394,505,-43],[412,555,-26]],
 [2,2,[409,391,37],[418,413,34]],[4,2,[190,407,27],[171,450,10]]
]
const {sin,cos,hypot,PI,abs,atan2}=Math,px=167.5/627,tau=2*PI
const clip=t=>Math.max(0,Math.min(1,t))
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function sculpt(id,{T,parts,seq,shell,P,torus,tube,F}){
 const V=T.Vector3
 function strand(name,path,r,kind,j){
  const line=path.map(p=>new V(...p)),surface=[],m=line.length-1
  let prev=new V(0,0,1)
  let rings=seq(m,i=>{
   const tangent=line[Math.min(i+1,line.length-1)].clone().sub(line[Math.max(i-1,0)]).normalize()
   const u=tangent.clone().cross(prev).normalize(),v=u.clone().cross(tangent).normalize()
   prev=v
   const radius=kind==='root'?r*(1-i/m)**.86:r*(1.14-.08*i/(m-1))
   return seq(3,k=>{
    let a=k*tau/3+.61*j+.24*i
    surface.push([i/(line.length-1),cos(a),sin(a)])
    return line[i].clone().addScaledVector(u,radius*cos(a)).addScaledVector(v,radius*sin(a)).toArray()
   })
  })
  const a=line[0].clone().sub(line[1]).setLength(r*.6).add(line[0])
  shell(name,rings,kind,a.toArray(),path.at(-1))
  Object.assign(parts.at(-1),{j,surface:[...surface,[0,0,0],[1,0,0]]})
 }
 roots.forEach((v,j)=>strand('Root_'+j,v,[18,16,15,14,12,11][j],'root',j))
 branches.forEach(([n,i,b,c],j)=>strand('Fibre_'+j,[roots[n][i],b,c],6.8,'root',j+6))
 for(let [j,[x,y,z,r,tilt,up]] of flowers.entries()){
  let tip=new V(x,y,z),side=new V(cos(tilt),0,-sin(tilt)),along=new V(sin(tilt)*sin(up),cos(up),cos(tilt)*sin(up))
  let normal=side.clone().cross(along)
  let at=(u,v,d)=>tip.clone().addScaledVector(side,u*r).addScaledVector(along,v*r).addScaledVector(normal,r*d).toArray()
  let bx=319+(x-318)*.118,bz=z*.33
  strand('Stem_'+j,[[bx,276,bz],[bx+(x-bx)*.37,259+(y-259)*.57,bz*.5+z*.44],at(0,0,-.055)],9,'stem',j)
  // Scalloped double-sided corolla with a raised disc on each face.
  const surface=[]
  const rim=seq(15,k=>{
   const angle=(Math.floor(k/3)+[0,.316,.684][k%3])*tau/5+j*1.7
   const radius=k%3===0?.575:1-.067*sin(3*k+j)
   const u=radius*cos(angle),v=radius*sin(angle)
   surface.push([u,v,0]);return at(u,v,.054*cos(angle*3))
  })
  shell('Bloom_'+j,[rim],'petals',at(0,0,.40),at(0,0,-.33))
  Object.assign(parts.at(-1),{j,surface:[...surface,[0,0,1],[0,0,-1]]})
 }
 leaves.forEach(([x,y,z,a,b,c,w],j)=>{
  const X=319+(x-319)*.08,Y=258,Z=z*.28,n=j===0?5:4
  const surface=[]
  let rings=[.38,.73].map(t=>seq(n,k=>{
   const dx=(a-X)*(1-t)+(x-a)*t,dy=(b-Y)*(1-t)+(y-b)*t
   const u=cos(tau*k/n),v=sin(tau*k/n),f=u*w*(1.12-.29*t)/hypot(dx,dy)
   const lerp=(p,q,r)=>p*(1-t)**2+2*t*(1-t)*q+t*t*r
   surface.push([t,u,v])
   return [lerp(X,a,x)-dy*f,lerp(Y,b,y)+dx*f,lerp(Z,c,z)+w*(v*.32+u*.36)]
  }))
  shell('Bract_'+j,rings,'leaf',[X,Y,Z],[x,y,z])
  parts.at(-1).surface=[...surface,[0,0,0],[1,0,0]]
 })
 for(let i=0;i<2;i++){
  const start=P.length
  torus(259+21*i,321,0,35,27,14,'rope',6,4,7)
  const phi=j=>(j%4+.5)*tau/4
  for(let j=0;j<24;j++){
   const a=(Math.floor(j/4)+.5)*tau/6,b=phi(j)
   P[start+j].set(321+(35+14*cos(b))*cos(a),-259-20*i+15*sin(b)+7*cos(a),(27+14*cos(b))*sin(a))
  }
  Object.assign(parts.at(-1),{name:'Cord_'+i,surface:seq(24,j=>[cos(phi(j)),sin(phi(j))])})
 }
 if(F.length!==1000)throw Error('Sun blossom '+F.length)
 P.forEach(v=>v.multiplyScalar(px))
}

export function paint(id,p,x,y,z,nx,ny,nz,color,local){
 const at=(v,u,y)=>color(v,u*px,y*px)
 const X=x/px,Y=y/px,Z=z/px
 const mul=(a,s)=>a.map(v=>v*s)
 if(p.mat==='petals'){
  const [u,v,h]=local,theta=atan2(v,u)-1.7*p.j
  const side=h>0?0:1
  const l=sin(5*theta),d=hypot(u,v)
  const grain=at(side,(side?348:277)+l*4,(side?47:48)-13*d)
  const pale=grain[0]>156&&grain[2]<219?grain:[237,174,80]
  const vein=cos(17*theta+.6*sin(14*d))
  const bloom=mul(mix(pale,[247,189,86],.52),(.75+.3*clip(d*2))*(.91+.105*vein)*(.64+.36*clip((.96-cos(theta*5))*2)))
  const heart=mul([206,109,27],.93+.26*cos(d*40)+.16*sin(theta*7))
  const a=(theta+tau*4)%(tau/5)-PI/5
  const rim=clip((hypot(sin(a)*d*1.35,(d*cos(a)-.61)*1.13)-.335)*10)
  const c=mix(heart,mul(bloom,1.08-.41*rim+.17*clip(1-abs(d-.71)*6)),clip((d-.21)*16))
  return [mul(c,.91+.11*sin(p.j*2.7)+.09*h),.6]
 }
 if(p.mat==='leaf'){
  const [t,u,h]=local
  const c=at(nz>0?0:1,nz>0?402+34*t+4*u:230-40*t+4*u,nz>0?194-12*t+5*u:191-6*t+6*u)
  let a=mix(c,[116,113,45],.55)
  a=mix(a,[181,157,73],.78*clip(1-abs(u)*9))
  return [mul(a,(.6+.47*t)*(.93+.15*h+.22*cos(46*t-8*abs(u)))),.68]
 }
 if(p.mat==='rope'){
  const [u,v]=local
  const a=atan2(Z/27,(X-321)/35)
  const coil=(p.name==='Cord_0'?12:13)*a-atan2(v,u)
  const c=at(0,304+16*cos(coil),260+3*sin(coil))
  return [mul(mix(c,[215,153,81],.65),.74+.27*cos(coil)+.058*sin(coil*6)),.77]
 }
 const [t,u,v]=local,q=atan2(v,u),i=p.j
 const bark=p.mat==='root'
 const raw=bark?at(0,323+u*5-8*t,299+35*t):at(0,315+u*4-7*t,228-65*t)
 const side=nx<0?2:3
 let other=at(side,side===2?325+7*u:302+7*u,272+7*v)
 const f=sin(q*4+.9*sin(t*13+i))
 let c=mix(raw,other,.23*abs(nx))
 if(c[2]>158||c[0]<42)c=[143,93,43]
 c=mix(c,bark?[129,73,32]:[152,101,46],.55)
 return [mul(c,(.91+.26*f+.11*cos(q*12+t*7))*(.93+.15*sin(i*7)+v*.12)),.74]
}
