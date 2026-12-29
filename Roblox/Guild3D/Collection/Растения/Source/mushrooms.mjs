// Contours measured in a 627-square cell of each painting.
// A pileus has its own rolled lip and sculpted underside. Each stipe
// starts within the cap and curves independently towards its rounded foot.
const {sin,cos,PI,abs,min,max,atan2}=Math
const px=167.5/627,tau=2*PI
const clip=t=>Math.max(0,Math.min(1,t))
function ease(t,a,b){const u=clip((t-a)/(b-a));return u*u*(3-2*u)}
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const shade=(a,t)=>a.map(v=>v*t)

// Radius, height from crown to lip, position along the painted surface.
// Values beyond one return inward, following the fan of gills.
const profiles={
 crown:[[.24,.037,.06],[.55,.208,.26],[.81,.50,.53],[.965,.763,.77],[1,.934,.92],[.951,1,1],[.625,1.077,1.35]],
 bell:[[.25,.04,.055],[.67,.37,.38],[.92,.66,.68],[1,.90,.91],[.944,1,1],[.66,1.067,1.32]],
 bun:[[.35,.066,.084],[.75,.41,.42],[.986,.796,.82],[.957,1,1],[.65,1.05,1.34]],
 button:[[.44,.102,.127],[.83,.527,.56],[1,.879,.9],[.891,1,1]],
 moon:[[.16,.038,.045],[.33,.16,.172],[.51,.366,.382],[.72,.534,.557],[.925,.696,.729],[1,.866,.88],[.94,1,1],[.566,1.182,1.402]]
}
const groups={
 6:[
  // [profile, sides, centre x,z, radius x,z, peak, rim, tilt x,z, top drift x,z]
  {hat:['crown',20,362,-29,175,169,30,205,32,-32,7,-4],n:11,
   leg:[[363,171,-25,59],[364,235,-24,42],[351,313,-28,48],[337,419,-25,60],[332,488,-22,54],[333,514,-20,36]]},
  {hat:['bell',14,182,-38,139,130,172,314,-49,-16,-7,-13],n:10,
   leg:[[198,282,-34,53],[208,341,-32,40],[231,412,-13,46],[240,472,-5,53],[249,536,0,44],[252,556,0,30]]},
  {hat:['bun',10,472,14,86,80,273,358,16,-14,5,8],n:8,
   leg:[[474,332,15,38],[471,397,19,29],[447,483,12,36],[443,522,5,26]]},
  {hat:['button',9,398,81,66,61,379,456,4,-5,0,7],n:8,
   leg:[[398,440,79,31],[395,481,81,24],[390,531,81,34],[389,562,79,24]]}
 ],
 7:[
  {hat:['moon',24,273,-22,242,225,42,270,-41,-51,38,10],n:14,
   leg:[[283,257,-10,62],[285,339,-5,48],[294,401,4,50],[299,487,7,56],[296,530,7,50],[295,545,7,38]]},
  {hat:['bell',16,456,26,135,119,252,385,-4,-12,16,6],n:10,
   leg:[[458,360,37,52],[454,421,36,39],[450,478,38,44],[442,519,41,43],[442,537,42,30]]},
  {hat:['bun',10,166,-48,80,78,342,435,-12,-6,-3,-5],n:7,
   leg:[[166,416,-47,39],[166,469,-50,28],[172,512,-53,37],[173,532,-55,26]]}
 ]
}
export function sculpt(id,{parts,shell,seq}){
 const start=parts.length
 groups[id].forEach(({hat,n,leg},i)=>{
  const [kind,m,x,z,w,d,y,Y,tilt,lean,dx,dz]=hat
  const crest=profiles[kind],surface=[],shaft=[]
  // Normalized disc coordinates interpolate over the pole without any
  // angular seam. The underside reuses them with a separate height range.
  function capPoint(u,v,r,h,t,a,k){
   const f=i*1.72+id*.53, lobes=id===7?.049:.022
   const wave=lobes*(sin(4*a+f)+.53*cos(7*a-f)+.73*sin(3*a-f))
   const R=r*(1+wave*r)
   const edge=(.032*sin(3*a+f)+.019*cos(6*a-f))*r*r
   const gill=t>1&&r>0?(k%2?-.038:.038):0
   surface.push([r*u,r*v,t])
   return [(x+dx*(1-h)+w*u*R)*px,
     (y+(Y-y)*(h+edge+gill)+r*(tilt*u+lean*v))*px,
     (z+dz*(1-h)+d*v*R)*px]
  }
  const rings=crest.map(([r,h,t])=>seq(m,k=>{
   const a=tau*k/m+.1*i
   return capPoint(cos(a),sin(a),r,h,t,a,k)
  }))
  const bottom=kind==='moon'?1.105:1.034
  shell('Cap_'+i,rings,'cap',capPoint(0,0,0,0,0,0,0),capPoint(0,0,0,bottom,2,0,0))
  Object.assign(parts.at(-1),{index:i,surface})
  const [x0,y0,z0]=leg[0],[x1,y1,z1,r1]=leg.at(-1),base=y1+r1*.235
  function footPoint(X,H,Z,R,a){
   const u=cos(a),v=sin(a),t=(H-y0)/(base-y0)
   shaft.push([R?u:0,R?v:0,t])
   const width=R*(1+.035*sin(3*a+i+t)+.021*cos(5*a-.86*i))
   return [(X+width*u)*px,(H+R*(.04*sin(2*a+.64*t)+.087*u*(i===1?-1:1)))*px,(Z+width*v*.957)*px]
  }
  const stalk=leg.map(([X,H,Z,R])=>seq(n,k=>footPoint(X,H,Z,R,tau*k/n+.14*i)))
  shell('Stem_'+i,stalk,'stem',footPoint(x0,y0,z0,0,0),footPoint(x1,base,z1,0,0))
  Object.assign(parts.at(-1),{index:i,surface:shaft})
 })
 const triangles=parts.slice(start).reduce((s,p)=>s+p.count,0)
 if(triangles!==1000)throw Error('Mushroom budget: '+triangles)
}

// Paint landmarks of each visible cap. The profile of a mushroom that
// is obscured by its neighbour is taken from its exposed side.
// Each row holds the quadrant, peak X/Y, lip X/Y, half-width and tilt.
const capArt={
 6:[
  [[0,368,38,363,161,158,28],[1,236,39,258,229,157,-29],[2,274,42,289,143,161,-11],[3,332,42,332,194,163,40]],
  [[0,183,181,185,305,124,-46],[1,446,182,447,321,121,49],[2,253,176,249,302,103,-43],[0,183,181,185,304,123,-46]],
  [[0,483,281,484,343,72,17],[1,144,280,145,341,72,-14],[0,483,281,484,343,72,17],[3,383,272,378,349,69,18]],
  [[0,395,389,394,448,55,1],[2,430,389,425,441,52,5],[2,429,390,426,440,53,5],[3,239,399,241,446,52,-7]]
 ],
 7:[
  [[0,314,49,274,231,219,-36],[1,320,49,347,287,223,40],[2,303,43,286,212,214,-64],[3,319,43,339,214,209,59]],
  [[0,478,258,465,366,114,-4],[1,146,257,154,379,113,3],[0,478,258,465,366,114,-4],[3,381,265,380,361,114,-10]],
  [[0,161,349,164,425,68,-9],[1,468,348,463,424,68,11],[2,230,352,229,434,71,-4],[1,468,348,463,424,68,11]]
 ]
}
function paintedCap(id,i,u,v,t,color){
 const art=capArt[id][i]
 const sample=(side,l)=>{
  const [view,x0,y0,x1,y1,w,rake]=art[side]
  // Hold the individual spots in the painting on the sloping skin.
  // Leave the cream line around the lip to the transition to the gills.
  const a=clip(t),h=.89*a+.11*a*a
  const x=x0+(x1-x0)*h+w*l
  const y=y0+(y1-y0)*h+rake*l*(.48+.52*a)
  return color(view,px*x,px*y)
 }
 const d=(abs(v)-abs(u))/(.08+abs(v)+abs(u))
 const facing=id===6&&i===1?ease(d,-.245,-.058):ease(d,-.115,.115)
 const face=()=>v>0?sample(0,u):sample(1,-u)
 const side=()=>u<0?sample(2,v):sample(3,-v)
 let c=facing===1?face():facing===0?side():blend(side(),face(),facing)
 const red=id===6, mark=red?ease(c[1],138,207):ease(c[0]-c[2],0,58)
 const legible=red?[183,49,32]:[116,68,130]
 // Desaturate only occlusion painted into a folded margin.
 if(red?c[0]<96:c[2]<55&&c[0]<112)c=blend(c,legible,.66)
 let lip=ease(t+.009*sin(25*atan2(v,u)),.90,.997)
 c=blend(c,red?[250,194,132]:[136,87,104],lip*(red?.83:.41))
 const gain=((red ? .926 : .918)-.114*ease(t,.59,1))*(1-.05*mark)
 return [shade(c,gain),.55-.13*mark+.085*lip]
}

// The stipe swatches run along the grain in the painting. Keep the
// lighter fibres at the centre, away from the heavy silhouette outlines.
const strips={
 6:[[1,278,275,296,499,34],[1,397,359,375,517,24],[2,284,379,319,546,28],[0,201,356,248,528,28]],
 7:[[0,286,316,299,523,35],[1,339,335,327,539,36],[2,324,317,334,519,18],[0,454,420,444,516,21]]
}
function paintedStem(id,i,u,v,t,color){
 const art=strips[id],s=clip((t-.05)/.93),q=atan2(v,u)
 function grain(j,l){
  const [view,x0,y0,x1,y1,w]=art[(j+i)%4]
  const h=s*(1-i*.035)+(i%2?.054:0)
  return color(view,(x0+(x1-x0)*h+l*w)*px,(y0+(y1-y0)*h)*px)
 }
 const weight=ease(abs(v)-abs(u),-.19,.19)
 let c=blend(grain(u<0?2:3,u<0?v:-v),grain(v>0?0:1,v>0?u:-u),weight)
 const fibre=.975+.047*sin(27*q+1.6*t+.6*sin(9*q+5*t))+.035*sin(45*q-2*t)
 const light=(.39+.57*ease(t,.09,.48)-.22*ease(t,.77,1))*fibre
 const darken=.62*ease(t,.952,.998)
 c=blend(c,[204,162,112],.17)
 return [shade(blend(c,[87,54,32],darken),light),.73+.08*darken]
}

function paintedGills(id,i,u,v,t,color){
 const a=atan2(v,u),r=clip(2-t)
 const spokes=(i===0?35:i===1?23:16)*a
 const phase=spokes+.83*sin(4*a+2.9*r)+.2*sin(7*a-1.6*r)
 const pleat=.5+.5*cos(phase)
 const fan=.5+.5*cos(phase*2+.28*sin(6*a))
 const ink=ease(pleat,.61,.985)
 // Sample inside the large fan, tracing out from its attachment.
 let c=id===6?color(0,(424+47*r+5*sin(phase))*px,(219+9*r+6*sin(3*a))*px):
  color(2,(330+53*r+8*sin(phase))*px,(244-22*r+8*cos(4*a))*px)
 c=blend(c,[166,114,71],.57)
 const radial=.39+.66*ease(r,.08,.55)-.41*ease(r,.82,1)
 const fold=1.08-.43*ink-.152*fan+.06*sin(a*8+1.3*r)
 return [shade(c,radial*fold),.81]
}
export function paint(id,p,x,y,z,nx,ny,nz,color,local){
 const [u,v,t]=local,i=p.index
 if(p.mat==='stem')return paintedStem(id,i,u,v,t,color)
 if(t<.972)return paintedCap(id,i,u,v,t,color)
 const lower=paintedGills(id,i,u,v,t,color)
 if(t>1.015)return lower
 const upper=paintedCap(id,i,u,v,t,color)
 return [blend(upper[0],lower[0],ease(t,.972,1.015)),.69]
}
