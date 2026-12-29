// Traces in the front 627px cell. The rim, crown, rivets, braces,
// arch of the handle and torn flap all stand proud of the wooden face.
const px=167.5/627, {PI,sin,cos,hypot,abs,atan2}=Math
const cx=313,cy=286,tau=2*PI
const clip=t=>Math.max(0,Math.min(1,t))
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function sculpt(id,{T,P,F,parts,seq,shell,tube}){
 function ring(n,x,y,r,z){return seq(n,i=>[x+r*cos(tau*i/n),y+r*sin(tau*i/n),z])}
 // Shallow dish, slightly flatter on the back.
 shell('Boards',[ring(32,cx,cy,222,-12),ring(32,cx,cy,222,16),ring(32,cx,cy,148,34)],
  'boards',[cx,cy,-19],[cx,cy,46])
 const start=P.length,begin=F.length
 const cuts=[[215,-22],[215,21],[256,23],[265,14],[265,-17]]
 const ix=(a,r)=>start+5*(a%32)+r%5
 for(let j=0;j<32;j++){
  const a=j*tau/32
  cuts.forEach(([r,z])=>P.push(new T.Vector3(cx+r*cos(a),-cy-r*sin(a),z)))
  for(let k=0;k<5;k++){
   let A=ix(j,k),B=ix(j+1,k),C=ix(j+1,k+1),D=ix(j,k+1)
   F.push([A,B,C],[A,C,D])
  }
 }
 let volume=0
 for(const [a,b,c] of F.slice(begin))volume+=P[a].dot(P[b].clone().cross(P[c]))
 if(volume<0)for(let f=begin;f<F.length;f++)F[f].reverse()
 parts.push({name:'Iron_rim',mat:'rim',start,end:P.length,begin,count:F.length-begin})
 const cap=(r,z)=>ring(16,315,277,r,z)
 shell('Boss',[cap(68,34),cap(68,49),cap(55,56),cap(34,80)],'boss',[315,277,28],[315,277,89])
 const rivets=[[192,76],[120,143],[74,283],[121,423],[264,520],
   [438,490],[519,402],[545,233],[502,140],[400,57]]
 for(const [j,[x,y]] of rivets.entries())
  shell('Rivet_'+j,[ring(6,x,y,10,26)],'rivet',[x,y,16],[x,y,34])
 for(const [j,y] of [184,386].entries()){
  const end=x=>[[-13,0],[-16,4],[-16,14],[-13,19],[13,19],[16,14],[16,4],[13,0]].map(([dy,z])=>[x,y+dy,-11-z])
  shell('Brace_'+j,[end(118),end(507)],'strap',[115,y,-21],[510,y,-21])
 }
 // Cross sections follow the handle up from its seat, leaving an air gap.
 const path=[[170,-20,29,18,0],[173,-51,30,17,.4],[198,-62,26,18,1.31],
   [285,-66,25,17,PI/2],[373,-62,27,18,1.84],[397,-51,30,17,PI-.4],[401,-20,29,18,PI]]
 const sections=path.map(([y,z,w,d,a])=>seq(8,i=>{
  let t=tau*(i+.5)/8
  return [312+w*cos(t),y+d*sin(t)*cos(a),z+d*sin(t)*sin(a)]
 }))
 shell('Leather_grip',sections,'grip',[312,170,-14],[312,401,-14])
 // Triangulate the two surfaces separately, retaining the notched contour.
 const edge=[[304,447],[356,442],[387,460],[384,505],[379,522],[384,541],
 [369,562],[357,544],[346,558],[333,589],[321,560],[317,547],[304,535],
 [311,519],[305,491],[311,469]]
 const n=edge.length
 const layer=back=>edge.map(([x,y])=>[x,y,32+(y<479?2:0)+4*sin(.127*x)+.036*(y-500)-(back?12:0)])
 shell('Frayed_cloth',[layer(false),layer(true)],'cloth',[341,510,39],[341,510,18])
 if(F.length!==1000)throw Error('Shield '+F.length)
 for(const p of P)p.multiplyScalar(px)
}
export function paint(id,p,x,y,z,nx,ny,nz,color){
 const X=x/px,Y=y/px,Z=z/px
 const r=hypot(X-cx,Y-cy),a=atan2(Y-cy,X-cx)
 const at=(v,u,h)=>color(v,u*px,h*px)
 const gain=(c,k)=>c.map(v=>v*k)
 const face=at(0,X,Y),rear=at(1,627-X,Y)
 const steel=at(2,310+10*sin(a*7)+Z*.13,288+221*sin(a))
 if(p.mat==='rim'){
  const side=nx<0?2:3
  const sideTex=at(side,(side===2?310:315)+(side===2?-Z:Z)*.62,287+(Y-286)*1.03)
  const d=clip((r-258)/5),h=clip((abs(nz)-.25)*1.6)
  const radius=219+38*clip((r-215)/45)
  const u=radius*cos(a),v=radius*sin(a)
  let c=nz>0?at(0,cx+u,286+v):at(1,314-u,286+v)
  c=mix(c,mix(steel,sideTex,.74),clip((1-h)+.6*d))
  return [gain(c,(.76+.2*h+.23*clip((Z-14)*.14))*(1-.35*clip((217-r)*.4))),.54]
 }
 if(p.mat==='boss')return [gain(face,.96),.39]
 if(p.mat==='rivet')return [mix(face,[125,78,43],.2),.36]
 if(p.mat==='strap')return [mix(rear,steel,.49*clip(1-abs(nz))),.59]
 if(p.mat==='cloth'){
  const t=at(0,334+12*sin(X*.23),457+57*sin(Y*.13))
  const c=face[1]<face[0]*.63?face:t
  return [gain(c,.79+.21*clip(nz)),.87]
 }
 if(p.mat==='grip'){
  const wrap=at(1,314+Math.max(-24,Math.min(24,312-X)),Math.max(159,Math.min(408,Y)))
  const edge=at(nx>0?3:2,nx>0?254+nx*6:367+nx*6,Math.max(165,Math.min(396,Y)))
  const c=mix(wrap,edge,.57*clip(1-abs(nz)))
  return [gain(c,.89+.1*abs(nz)),Y>198&&Y<375?.68:.49]
 }
 const red=face[0]>face[1]*1.8
 return [gain(nz>0?face:rear,1-.23*clip((r-202)/15)),red&&nz>0?.83:.68]
}
