// Each path is traced on its own branch of the four-view painting.
// X,Y use the front 627 px cell. Depth is the left profile's X minus 330.
// The last point in each path is a solid end, not a collapsed ring.
const scale=167.5/627
const {cos,sin,PI,hypot,atan2,abs,min,max}=Math
const roots=[
 ['Taproot',6,1,[
  [173,27,-54,11],[204,49,-43,23],[231,78,-29,24],[270,93,-22,27],
  [310,88,-4,32],[339,113,18,33],[352,157,40,37],[345,197,54,30],
  [323,237,62,27],[303,271,39,28],[304,306,23,26],[325,339,13,26],
  [362,363,24,25],[380,394,35,24],[381,435,44,23],[392,470,48,21],
  [417,491,35,20],[454,495,38,18],[486,514,59,15],[495,541,68,12],
  [486,573,49,8],[489,594,52,4],[494,605,60]
 ]],
 ['OuterEast',5,.99,[
  [346,158,40,24],[366,210,41,33],[403,241,47,30],[435,260,55,26],
  [457,291,53,24],[458,328,40,21],[469,356,38,21],[493,379,60,18],
  [521,397,80,16],[531,423,85,13],[530,453,80,9],[524,479,78,5],[521,492,77]
 ]],
 ['OuterWest',5,.94,[
  [321,219,43,21],[294,253,36,23],[259,291,7,26],[222,333,-24,24],
  [193,365,-33,22],[187,399,-38,20],[197,429,-56,16],[210,454,-68,12],
  [205,485,-65,8],[213,508,-58,5],[220,520,-56]
 ]],
 ['RearTwist',5,.81,[
  [318,86,-7,31],[293,138,-30,42],[270,184,-22,39],[248,228,-15,37],
  [237,266,-23,34],[247,311,-32,29],[239,364,-34,24],[251,392,-21,20],
  [267,420,-13,17],[259,471,-30,14],[268,499,-16,11],[296,527,7,10],
  [298,554,1,6],[304,577,7]
 ]],
 ['WestFork',5,.93,[
  [276,160,-20,22],[229,208,-24,23],[174,234,-47,23],[159,264,-58,19],
  [151,305,-68,16],[134,347,-73,13],[140,383,-62,10],[124,412,-67,7],
  [127,436,-63,5],[136,452,-59]
 ]],
 ['EastFork',4,.90,[
  [321,105,-17,27],[375,157,-21,34],[400,197,-23,26],[463,218,-32,23],
  [488,252,-47,17],[503,286,-54,14],[541,309,-57,11],[555,329,-71,7],[558,353,-72]
 ]],
 ['Hook',4,1,[
  [319,99,13,18],[272,91,28,21],[235,112,19,17],[207,137,-9,14],
  [183,141,-40,9],[168,155,-58]
 ]],
 ['WestSpur',4,.91,[
  [165,258,-53,13],[132,287,-49,12],[99,307,-69,10],[88,331,-82,8],[98,364,-86]
 ]],
 ['Sinew',4,.78,[
  [290,132,-18,24],[319,202,-38,33],[302,302,-16,26],
  [303,384,-22,16],[299,448,-34,12],[320,478,-24,7],[317,507,-19]
 ]],
 ['EastSpur',4,.93,[
  [461,330,39,18],[497,367,28,15],[545,378,41,14],[571,408,52,12],[561,453,51]
 ]],
 ['EastTwig',4,.87,[
  [472,231,-35,12],[490,251,-23,11],[519,266,-36,8],[555,263,-35]
 ]],
 ['WestTwig',4,.87,[
  [219,213,-28,13],[173,223,-14,12],[126,248,-1,8],[106,273,-3]
 ]],
 ['RearSpur',4,.83,[
  [352,205,20,19],[374,258,-5,18],[414,298,-16,15],[419,336,-11,11],[415,371,-17]
 ]]
]

export function sculpt(id,{T,parts,shell,seq}){
 const V=T.Vector3
 for(const [j,[name,n,tone,path]] of roots.entries()){
  const curve=path.map(([x,y,z])=>new V(x,y,z)), rows=curve.length-1
  const toWorld=v=>v.multiplyScalar(scale).toArray()
  let previous=new V(0,0,1),length=0
  const surface=[]
  const rings=seq(rows,i=>{
   if(i>0)length+=curve[i-1].distanceTo(curve[i])
   const A=curve[max(0,i-1)],B=curve[i+1],C=curve[i]
   const tangent=B.clone().sub(A).normalize()
   const U=tangent.clone().cross(previous).normalize(),V=U.clone().cross(tangent).normalize()
   previous=V
   const radius=path[i][3]
   return seq(n,k=>{
    const a=2*PI*k/n+.24*sin(j*1.3+i*.55)
    const u=cos(a),v=sin(a)
    const r=radius*(1+.058*sin(3*a+j+.62*i))
    surface.push([length,u,v,C.x,C.y,C.z,radius])
    return toWorld(C.clone().addScaledVector(U,u*r).addScaledVector(V,v*r*.98))
   })
  })
  const start=curve[0].clone().sub(curve[1]).setLength(path[0][3]*.63).add(curve[0])
  const tip=curve[rows]
  surface.push([0,0,0,start.x,start.y,start.z,0],[length+tip.distanceTo(curve[rows-1]),0,0,tip.x,tip.y,tip.z,0])
  shell(name,rings,'bark',toWorld(start),toWorld(tip.clone()))
  Object.assign(parts.at(-1),{surface,tone,twig:j})
 }
}

const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
function ramp(t,a,b){
 const s=min(1,max(0,(t-a)/(b-a)))
 return s*s*(3-2*s)
}

// Keep all four painted projections in branch-local sections: the end of one
// root cannot pick up the contour of a neighbouring silhouette at a crossing.
export function paint(id,p,x,y,z,nx,ny,nz,color,local){
 const [length,u,v,cx,cy,cz,r]=local,j=p.twig
 const X=cx*.24+x/scale*.76,Y=cy*.24+y/scale*.76,Z=cz*.24+z/scale*.76
 const rear=ramp(-nz,-.24,.24),right=nx>0
 const face=blend(color(0,X*scale,Y*scale),color(1,(627-X)*scale,Y*scale),rear)
 // On the profile sheets the crown starts a few px higher, the toe lower.
 const profile=color(right?3:2,(right?297-Z:330+Z)*scale,(Y*1.037-9)*scale)
 const view=blend(face,profile,.64*ramp(abs(nx)-abs(nz),-.15,.66))

 // Thin ends have less painted width than the dilated exterior mask. Wrap a
 // clean band of the taproot around these ends, with longitudinal modulation.
 const theta=atan2(v,u),s=length*.042+j*1.9
 const offset=theta+.19*sin(.35*s)+.06*sin(2.1*s+3*theta)
 const t=sin(s*.68+.51*j)
 const bark=color(0,(350+16*sin(offset*2+.25*t)-3*t)*scale,(153+26*t)*scale)
 const usable=ramp(r,6,25)*(1-ramp(view[2],115,181))
 let c=blend(bark,view,.22+.66*usable)
 if(view[2]>166&&view[1]>205)c=bark
 const grain=sin(7*offset+.59*sin(1.11*s+theta))
 const slit=ramp(grain,.76,.98)*(.38+.62*ramp(sin(.74*s+3*theta),-.8,.67))
 const lips=ramp(grain,.29,.82)*(1-ramp(grain,.82,.95))
 const nicks=sin(23*offset+.51*sin(3.2*s)+1.4*sin(12*theta+s*.75))
 const shade=p.tone*(.93-.29*slit+.095*lips+.043*nicks+.05*sin(3*theta+.2*s))
 c=c.map((a,i)=>max([28,17,9][i],a*shade))
 return [c,.76+.09*slit-.09*lips]
}
