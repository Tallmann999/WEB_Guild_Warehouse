// Traces in the local 627 x 627 coordinates of each projection.
// Each row holds tip XYZ, the quadratic control point XYZ, half-width,
// roll, and a budget of eight triangles per unit of detail.
const leaves={
 8:[
  [317,12,-39, 279,143,35, 46,-.58,7],
  [153,133,-64, 242,135,-6, 37,.5,6],
  [475,137,-10, 371,151,-63, 35,-.49,6],
  [134,273,21, 244,207,-31, 29,.59,5],
  [494,273,-47, 408,205,-22, 30,-.47,5],
  [166,386,-39, 240,244,31, 31,.36,5],
  [444,382,72, 388,245,20, 32,-.32,5],
  [372,105,25, 328,154,51, 30,.56,4],
  [264,232,72, 312,261,64, 15,.57,3],
  [341,236,48, 309,263,60, 14,-.63,3]
 ],
 9:[
  [235,12,-63, 326,104,4, 42,-.75,6],
  [398,10,-33, 325,104,-81, 41,.57,6],
  [149,61,-56, 254,128,-32, 43,.28,6],
  [486,90,8, 365,125,-15, 41,-.65,6],
  [327,28,4, 282,117,55, 37,.59,5],
  [114,201,23, 218,198,40, 30,.63,5],
  [497,199,-86, 394,167,-34, 32,-.43,5],
  [151,333,-60, 230,217,-54, 35,-.35,4],
  [466,313,22, 404,225,-25, 30,.57,4],
  [422,346,75, 360,237,73, 34,-.22,4],
  [204,202,61, 264,213,50, 20,-.26,3],
  [381,205,42, 336,212,60, 21,.56,3]
 ]
}
const flowers={
 8:[[276,190,41,31,6,-.52,-.37],[347,165,59,29,6,.83,.41],[330,213,68,24,5,.25,-.30]],
 9:[[342,98,57,58,7,-.14,.38],[293,177,65,50,6,0,-.38]]
}
const {sin,cos,abs,min,max,PI,hypot}=Math,tau=PI*2,px=167.5/627
const clamp=(t,a=0,b=1)=>max(a,min(b,t))
const smooth=(t,a,b)=>{t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const widths=t=>Math.pow(max(0,sin(t*PI)),.78)*(.52+.92*t)

// Two separate midribs and two toothed edges. Join stations in order
// along the rib, keeping a narrow shoulder at the base of each tooth.
function blade({T,P,F,parts},A,row,index){
 const [x,y,z,cx,cy,cz,w,roll,k]=row
 const start=P.length,begin=F.length,surface=[]
 function point(t,u,h){
  const r=1-t,rad=widths(t)
  const dx=(cx-A[0])*r+(x-cx)*t,dy=(cy-A[1])*r+(y-cy)*t
  const factor=1/hypot(dx,dy),twist=roll*(.2+.88*t)
  const side=w*u*cos(twist),depth=w*u*sin(twist)
  const d=w*rad*(h>0?.23:h<0?-.19:-.055)
  const X=r*r*A[0]+2*r*t*cx+t*t*x+side*(-dy)*factor
  const Y=r*r*A[1]+2*r*t*cy+t*t*y+side*dx*factor
  const Z=r*r*A[2]+2*r*t*cz+t*t*z+depth+d
  surface.push([t,u,h*rad])
  return P.push(new T.Vector3(X,-Y,Z))-1
 }
 const root=point(0,0,0),tip=point(1,0,0)
 const ridgeCount=k===3?2:3
 const veins=[1,-1].map(s=>Array.from({length:ridgeCount},(_,i)=>
  point(ridgeCount===2?[.34,.73][i]:[.308,.532,.752][i],0,s)))
 const edgeCount=2*k-ridgeCount
 for(const sign of [-1,1]){
  const edge=[]
  const station=(t,r)=>edge.push(point(t,sign*widths(t)*r,0))
  station(.22,.81)
  let teeth=Math.floor((edgeCount-1)/2)
  for(let i=0;i<teeth;i++){
   const t=.39+.46*(i+.33)/teeth+.009*sign*cos(i+index)
   station(t,1.07)
   station(t+.046,.795)
  }
  if(edge.length<edgeCount)station(.902,1)
  for(const [back,rib] of veins.entries()){
   const face=(a,b,c)=>F.push((sign>0)!==!!back?[a,b,c]:[a,c,b])
   face(root,edge[0],rib[0])
   let i=0,j=0
   const tm=q=>surface[q-start][0]
   while(i<edge.length-1||j<rib.length-1){
    const tE=i+1<edge.length?(tm(edge[i])+tm(edge[i+1]))*.5:2
    const tR=j+1<rib.length?(tm(rib[j])+tm(rib[j+1]))*.5:2
    if(tE<tR){face(edge[i],edge[i+1],rib[j]);i++}
    else{face(edge[i],rib[j+1],rib[j]);j++}
   }
   face(edge[i],tip,rib[j])
  }
 }
 let volume=0
 for(const [a,b,c] of F.slice(begin))volume+=P[a].dot(P[b].clone().cross(P[c]))
 if(volume<0)for(let i=begin;i<F.length;i++)F[i].reverse()
 parts.push({name:'Leaf_'+index,index,mat:'leaf',start,end:P.length,begin,count:F.length-begin,surface})
}

// Tapered roots with real forks. The last point on each line is a
// single free tip. Every new fork starts on the axis of its parent.
const mainRoots=[
 [[0,0,0],[1,30,6],[1,68,16],[6,112,26],[4,152,40],[-14,190,20],[-11,220,9],[3,251,-9],[6,271,-18]],
 [[-8,0,0],[-21,38,12],[-49,78,38],[-73,112,54],[-84,146,52],[-88,183,66],[-76,212,59],[-70,257,43]],
 [[7,0,0],[20,38,-8],[43,81,-34],[57,122,-52],[64,163,-49],[53,198,-71],[48,242,-58]],
 [[-6,1,-1],[-32,30,-21],[-61,55,-42],[-97,68,-65],[-125,96,-71],[-141,123,-57],[-148,156,-52]],
 [[7,0,1],[27,38,27],[61,64,55],[92,74,57],[124,98,68],[137,137,69]],
 [[3,1,-5],[-5,52,-45],[-12,99,-31],[-37,142,-20],[-44,196,-9]],
 [[8,1,7],[10,54,16],[39,94,34],[42,135,35],[62,193,23]]
]
const forks=[
 [1,3,[-31,18,8],[-46,49,22],[-37,109,11]],
 [1,5,[-8,10,9],[-7,21,17],[-16,48,20]],
 [2,3,[22,18,-6],[37,47,-8],[43,78,15]],
 [2,2,[43,25,-20],[69,51,-25],[80,96,-16]],
 [3,2,[-2,22,-12],[-22,43,-17],[-31,72,-14]],
 [3,1,[-35,3,7],[-59,15,2],[-76,41,-14]],
 [4,2,[15,24,-14],[20,46,-19],[42,72,-22]],
 [0,4,[15,15,9],[19,44,21],[33,69,18]],
 [0,5,[-14,29,17],[-13,49,27],[0,76,37]],
 [5,2,[-21,8,2],[-44,42,-7],[-49,64,-18]],
 [4,1,[31,-2,2],[49,8,-9],[70,32,-14]]
]
function roots({T,seq,shell,parts,oval},id,X,Y){
 const ice=id===9
 oval('Root_collar',X,Y+2,0,23,29,17,ice?6:4,2,'collar')
 const axes=mainRoots.map((path,i)=>path.map(([x,y,z],j)=>{
  const t=j/(path.length-1)
  if(ice){
   // The blue rosette has a longer root system and a bent centre.
   const swing=[11,11,15,7,9,13,9][i]
   x=x*1.04+swing*sin(11*t+i)*min(1,2.7*t)
   z=z*1.08+13*sin(8*t+i*3)*t
   y=y*[1.11,1.02,1.16,1.2,1.11,1.34,1.18][i]
  }
  return new T.Vector3(X+x,Y+y,z)
 }))
 const add=(name,line,r,i)=>{
  const surface=[],m=line.length-1
  let axis=new T.Vector3(0,0,1)
  const rings=seq(m,j=>{
   const tangent=line[j+1].clone().sub(line[max(0,j-1)]).normalize()
   const a=tangent.clone().cross(axis).normalize(),b=a.clone().cross(tangent).normalize()
   axis=b
   const radius=r*((m-j)/m)**.86*(j===0?.97:1+.105*sin(i*7+4*j))
   return seq(3,u=>{
    const f=tau*u/3+.33*i+.16*j
    surface.push([j/m,cos(f),sin(f)])
    return line[j].clone().addScaledVector(a,radius*cos(f)).addScaledVector(b,radius*sin(f)).toArray()
   })
  })
  const inset=line[0].clone().sub(line[1]).normalize().multiplyScalar(.42*r).add(line[0])
  shell(name,rings,'root',inset.toArray(),line[m].toArray())
  Object.assign(parts.at(-1),{index:i,surface:[...surface,[0,0,0],[1,0,0]]})
 }
 axes.forEach((v,i)=>add('Taproot_'+i,v,[14,13,12,10,10,9,9][i]*(ice?1.06:1),i))
 forks.slice(0,ice?10:11).forEach(([n,k,a,b,c],i)=>{
  const origin=axes[n][k]
  const line=[origin,...[b,c].map((p,j)=>origin.clone().add(new T.Vector3(...p).lerp(new T.Vector3(...(j?c:a)),.44)))]
  add('Fork_'+i,line,4.35+(i%3)*.65,i+7)
 })
}
function bloom({T,parts,shell,tube,seq},A,fl,j,ice){
 const [x,y,z,length,n,angle,tilt]=fl
 const origin=new T.Vector3(x,y,z),e=new T.Vector3(cos(tilt),0,-sin(tilt))
 const f=new T.Vector3(.18*sin(tilt),Math.sqrt(1-.18**2),.18*cos(tilt)),g=e.clone().cross(f).normalize()
 function point(a,b,c){return origin.clone().addScaledVector(e,a).addScaledVector(f,b).addScaledVector(g,c).toArray()}
 // Flower stalk tucked into the crown and into the back of the disc.
 tube('Pedicel_'+j,[[...A,5],[...point(0,0,0),3.7]],3,'stem')
 for(let i=0;i<n;i++){
  const t=angle+tau*i/n,s=sin(t),c=cos(t),L=length*(1+.045*cos(3*i+j))
  const petal=(l,w,h)=>point((l*s+w*c)*L,(w*s-l*c)*L,h*L)
  const u=ice?.515:.61,w=ice?.213:.3
  const ring=[petal(u,w,.03),petal(u,0,.165),petal(u,-w,.03),petal(u,0,-.074)]
  shell('Petal_'+j+'_'+i,[ring],'petal',petal(.01,0,-.02),petal(1,0,ice?.015:.147))
  parts.at(-1).surface=[[u,1,0],[u,0,1],[u,-1,0],[u,0,-1],[0,0,0],[1,0,0]]
 }
 const R=ice?length*.207:length*.239
 shell('Pollen_'+j,[seq(8,i=>point(R*sin(tau*i/8),R*cos(tau*i/8),R*.52))],'gold',
  point(0,0,-R*.62),point(0,0,R*1.51))
}
export function sculpt(id,api){
 const {P,F}=api,ice=id===9,X=ice?306:314,Y=ice?313:342
 roots(api,id,X,Y)
 leaves[id].forEach((row,i)=>blade(api,[X+sin(i*4)*6,Y+4,cos(i*4)*3],row,i))
 flowers[id].forEach((fl,i)=>bloom(api,[X,Y-3,5],fl,i,ice))
 if(F.length!==1000)throw Error('Plant '+id+' has '+F.length+' triangles')
 P.forEach(v=>v.multiplyScalar(px))
}

// Inverse traces. Each sample follows a rib and a vector across the
// blade inside its ink outline, including the narrower side projections.
const green=[
 [[301,161,13,0],[300,125,32,1],[305,94,34,2],[311,55,17,3],[317,20,1,0]],
 [[314,292,12,0],[327,206,23,1],[322,137,35,-1],[315,79,25,-2],[309,22,1,0]],
 [[340,220,10,-4],[332,180,18,-6],[310,140,21,-14],[293,114,10,-9],[270,95,1,-1]],
 [[300,215,7,0],[296,162,12,3],[304,110,15,4],[317,55,11,5],[333,20,1,1]],
 [[333,309,6,6],[373,276,12,17],[416,259,4,19],[452,257,-4,12],[485,270,-1,1]],
 [[271,248,8,-3],[248,198,16,-10],[222,166,19,-18],[189,146,7,-10],[162,136,1,-2]]
]
const frost=[
 [[341,211,7,3],[367,167,10,9],[397,141,16,19],[442,116,8,12],[477,95,1,1]],
 [[310,263,7,-1],[314,219,24,-2],[311,174,28,-1],[308,127,18,-3],[304,85,1,0]],
 [[321,210,6,-3],[314,164,18,-7],[304,130,21,-14],[285,105,14,-10],[269,88,1,-1]],
 [[302,192,8,3],[301,143,17,7],[311,104,20,12],[335,51,13,9],[358,20,1,1]],
 [[355,252,4,6],[392,224,10,16],[429,208,3,18],[464,201,1,10],[489,199,0,1]],
 [[251,201,7,-2],[234,170,11,-7],[206,130,23,-19],[177,94,12,-10],[157,69,1,-1]]
]
function sampleBlade(color,tab,view,t,l){
 const f=clamp(t)*3.9999,k=Math.floor(f)
 const [x,y,dx,dy]=mix(tab[k],tab[k+1],f-k)
 return color(view,(x+dx*l)*px,(y+dy*l)*px)
}
export function paint(id,p,x,y,z,nx,ny,nz,color,local){
 const ice=id===9
 const at=(v,u,y)=>color(v,u*px,y*px)
 if(p.mat==='leaf'){
  const [t,u,h]=local, idx=p.index
  const w=max(widths(t),.0001),l=clamp(u/w,-1,1),edge=abs(l)
  const tab=ice?frost:green
  const b=idx===0?0:idx%3===0?4:idx%3===1?5:0
  const face=sampleBlade(color,tab[b],0,t,l)
  const rear=sampleBlade(color,tab[1],1,t,-l)
  const view=nx<0?2:3
  const side=sampleBlade(color,tab[view],view,t,l*(nx<0?1:-1))
  let c=mix(face,rear,smooth(-h/w,-.36,.27))
  c=mix(c,side,smooth(abs(nx)-abs(nz),.1,.64)*.68)
  const palette=ice?[76,117,148]:[102,125,44]
  if(ice?c[0]>168||c[0]>c[2]*.86:c[2]>122||c[2]>.86*c[1])c=palette
  const grain=sin(43*t-7*edge+idx*.7+sin(t*12)*.63)
  const flute=.86+.16*smooth(grain,-.58,.72)+.075*sin(81*t-9*edge)
  c=mix(c,palette,.12).map(v=>v*flute*(.49+.54*smooth(t,.05,.79))*(.92+.11*h/w+.045*sin(3*idx)))
  c=c.map((v,k)=>v*(ice?[.87,.99,1.08]:[.91,1.045,.86])[k])
  const vein=1-smooth(abs(u),.012,.059)
  const seam=1-smooth(abs(u-.07),.01,.066)
  c=mix(c,ice?[184,216,234]:[219,206,87],vein*(.27+.54*smooth(t,0,.36)))
  c=c.map(v=>v*(1-.18*seam-.32*smooth(edge,.76,.98)))
  return [c,(ice?.465:.68)-.14*vein]
 }
 if(p.mat==='stem')return [ice?[53,82,107]:[101,105,29],.65]
 if(p.mat==='gold'){
  let gold=ice?at(0,342+nx*8,98-ny*7):at(0,277+nx*4,190-ny*4)
  return [mix(gold,[243,178,42],.42).map(v=>v*(.8+.22*nz)),.46]
 }
 if(p.mat==='petal'){
  const [t,u,h]=local
  let c=ice?at(0,338+6*u-4*t,84-33*t):at(0,276+3*u,183-19*t)
  if(c[2]<127)c=[241,222,199]
  let a=(.73+.27*smooth(t,0,.64))*(.95+.13*h-.18*u*u+.035*sin(16*u))
  return [mix(c,ice?[238,238,241]:[255,237,214],.49).map(v=>v*a),.57]
 }
 const [t,u,v]=local||[.1,nx,nz]
 const theta=Math.atan2(v,u),i=p.index||0
 const height=.5+.5*sin(9*t+i)
 let c=ice?at(0,305+5*u+6*height,327+27*height):at(0,316+6*u+.8*height,353+47*height)
 if(c[2]>159||c[0]<65)c=ice?[134,92,60]:[168,122,61]
 const grain=.92+.22*sin(theta*5+.82*sin(8*t+i))+ .13*cos(11*theta-3*t)
 c=mix(c,ice?[147,103,63]:[169,112,46],.34).map(b=>b*grain*(.63+.43*smooth(t,.01,.25)+.19*v-.17*t))
 return [c,.79]
}
