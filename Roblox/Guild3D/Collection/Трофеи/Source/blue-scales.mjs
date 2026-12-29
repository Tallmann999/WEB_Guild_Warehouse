// No shared front/back surface. The two sets of scales meet at a ring of
// edge scutes, whose broad faces are visible from the side views.
const px=167.5/627
const {abs,min,max,sin,PI}=Math
const clip=t=>max(0,min(1,t))
function ease(t,a,b){let q=clip((t-a)/(b-a));return q*q*(3-2*q)}

// Root XYZ, tip XYZ, half-width, lift at centre, painted patch.
// Keep these in 627px reference space so the uneven tips can be traced.
const plates=[
 [311,331,37,304,565,2,71,14,0],
 [244,323,30,196,538,32,68,34,3],
 [371,319,35,402,536,31,68,34,1],
 [202,214,21,101,489,36,69,28,5],
 [401,254,26,497,498,40,61,31,2],
 [249,236,51,202,449,95,59,38,5],
 [353,216,53,415,448,92,62,38,4],
 [303,228,70,307,418,126,56,35,2],
 [372,174,42,507,366,82,60,37,4],
 [258,151,23,225,346,130,60,31,1],
 [335,139,21,378,314,142,61,39,5],
 [285,109,38,132,260,94,58,27,4],
 [321,88,37,489,237,103,54,31,1],
 [343,91,48,265,252,157,53,43,6],
 [344,57,19,212,175,135,51,39,4],
 [303,54,24,398,167,133,54,36,5],
 [338,53,3,242,87,100,47,27,3],
 [293,56,4,389,93,105,46,26,2]
]
// Coordinates in the left or right profile: horizontal here is depth.
const flanks=[
 [293,256,106,323,498,124,62,47,8],
 [285,166,124,311,357,254,85,33,7],
 [296,113,88,361,261,218,87,31,8],
 [323,104,24,297,159,185,74,30,7]
]

export function sculpt(id,{T,P,parts,seq,shell}){
 const V=T.Vector3,mid=313
 const pos=q=>q.toArray().map(i=>i*px)
 const row=(y,w,d)=>seq(10,i=>[(mid+w*Math.cos(i*PI/5))*px,y*px,d*sin(i*PI/5)*px])
 shell('Mantle',[row(182,185,82),row(364,171,66)],'base',[mid*px,52*px,0],[mid*px,488*px,0])
 function scale(view,i,A,B,W,bow,patch,small){
  let flank=view>=2,sign=view%2?-1:1
  let axis=B.clone().sub(A).normalize()
  // Bend the width around the dome without flattening the central ridge.
  let normal=flank?new V(-sign,.12,0):new V(((A.x+B.x)/2-mid)/265,.04,sign)
  let across=axis.clone().cross(normal).normalize()
  normal=across.clone().cross(axis).normalize()
  const surface=[]
  function point(t,u,h){
   surface.push([t,u,h])
   const amp=sin(PI*t),r=amp*(1-.12*t)
   return pos(A.clone().lerp(B,t).addScaledVector(across,W*u)
    .addScaledVector(normal,bow*r+W*h*.32))
  }
  const rings=(small?[[.34,.9],[.69,.86]]:[[.26,.78],[.55,1],[.80,.72]]).map(([t,w])=>
   [point(t,w,0),point(t,0,w),point(t,-w,0),point(t,0,-.98*w)])
  shell(['Face','Reverse','Left','Right'][view]+'_'+i,rings,'scute',point(0,0,0),point(1,0,0))
  Object.assign(parts.at(-1),{view,patch,small,surface})
 }
 for(let sign of [1,-1]){
  const face=sign===1?0:1
  plates.forEach(([x,y,z,X,Y,Z,w,b,patch],i)=>{
   scale(face,i,new V(x,y,sign*z),new V(X,Y,sign*Z),w,b,patch,i>=16)
  })
  flanks.forEach(([u,y,d,U,Y,D,w,b,patch],i)=>{
   const at=(u,y,d)=>new V(mid-sign*d,y,u-mid)
   scale(face+2,i,at(u,y,d),at(U,Y,D),w,b,patch,true)
  })
 }
 // Match the width and depth measured independently in the two rows.
 for(const v of P){
  v.x=mid*px+(v.x-mid*px)*1.034
  v.z*=.82
 }
}

// For each distinct patch, follow its central vein and the painted section
// through the free end. Width vectors stop inside the neighbouring ink lines.
const samples=[
 [[298,410,7,0],[298,434,30,1],[296,465,41,0],[296,503,24,0],[295,532,1,0]],
 [[246,239,3,1],[245,265,24,12],[242,288,36,13],[232,319,20,7],[227,338,1,0]],
 [[306,283,3,1],[307,321,24,3],[308,349,38,0],[307,382,24,1],[307,410,1,0]],
 [[377,348,7,-4],[388,373,23,-14],[398,396,32,-17],[408,425,18,-7],[414,441,1,0]],
 [[318,85,3,3],[293,103,10,14],[263,126,19,23],[239,150,13,16],[217,168,1,1]],
 [[355,186,3,0],[365,219,24,-6],[372,247,40,-4],[375,280,26,-4],[377,307,1,0]],
 [[322,149,3,2],[307,173,23,14],[294,198,33,17],[279,226,18,8],[267,246,1,0]],
 [[276,145,3,0],[274,177,20,4],[273,202,30,1],[272,234,17,1],[271,256,1,0]],
 [[308,254,3,-2],[323,286,23,-12],[342,316,33,-15],[359,347,19,-9],[370,362,1,0]]
]

function width(t,small){
 if(small)return t<.34?t*.9/.34:t<.69?.9-.04*(t-.34)/.35:.86*(1-t)/.31
 return t<.26?t*.78/.26:t<.55?.78+.22*(t-.26)/.29:t<.8?1-.28*(t-.55)/.25:.72*(1-t)/.2
}
const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function paint(id,p,x,y,z,nx,ny,nz,color,local){
 if(p.mat==='base'){
  let a=color(nz<0?1:0,80+4*sin(x*.13+y*.15),115+4*sin(z*.43+y*.3))
  return [blend([12,15,37],a,.17),.7]
 }
 const [t,u,h]=local, w=max(.00001,width(t,p.small))
 const side=p.view%2?-1:1, lateral=u/w, edge=abs(lateral)
 const f=min(3.99999,4*clip(t)), k=Math.floor(f), tab=samples[p.patch]
 let [a,b,du,dv]=blend(tab[k],tab[k+1],f-k)
 // Match the mirror relationship of each pair of views.
 let l=lateral*(p.view<2?side:-side)
 let sx=a+du*l,sy=b+dv*l
 const raw=color(p.view,(side>0?sx:627-sx)*px,sy*px)
 // Keep deep blue body colour under the warm key light in Review.
 const pigment=ease(t,.54,.99),glaze=.12*sin(17*t+4*p.patch+2*l)
 const ink=[raw[0]*(.60+.25*pigment+glaze),raw[1]*(.59+.40*pigment+glaze*.55),raw[2]*1.05]
 const shine=ease(t,.28,.84)
 const rim=ease(edge,.70,.83)*ease(t,.43,.70)
 const ridge=(1-ease(abs(u),.005,.039))*ease(t,.22,.52)
 const frost=clip(rim*.84+ease(t,.953,.994)+ridge*.54)
 const lift=(.42+.61*ease(t,.26,.75))*(.97+.09*h)
 // Small coloured facets sampled across the painted scales. A low weight
 // preserves the broad colour gradients along the original vein.
 const fleck=color(p.view,(side>0?1:-1)*(11*l+7*t)+82,88+53*t+7*u)
 const sparkle=clip((fleck[1]-137)/99)*ease(t,.13,.42)
 // The cool turquoise transition and violet mid-tones are strongest
 // with the grain. Preserve some less reflective indigo scales at the tail.
 const glint=ease(t,.50,.78)*(1-ease(t,.82,1))
 const blue=p.patch===0?.12:p.patch===6?.92:.64
 let c=blend(ink,[251,237,201],frost)
 c[1]+=blue*glint*(1-frost)*36
 c[0]+=(1-frost)*ease(t,.18,.38)*(1-ease(t,.46,.74))*18
 c=c.map((v,k)=>v*(1+(fleck[2]-154)*.00072)+sparkle*[32,33,19][k])
 c=blend(c,[8,12,30],ease(edge,.833,.951))
 const inside=ease(-h/w,.01,.34)
 c=blend(c,[20,24,56],.78*inside)
 return [c.map(v=>v*lift),.61-.18*shine-.09*frost+.18*inside]
}
