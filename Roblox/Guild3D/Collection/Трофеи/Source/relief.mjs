// Coordinates refer to a single 380 x 380 quadrant of the recovered artwork.
const {sin,cos,hypot,PI,min,max,abs,exp,sqrt,atan2}=Math,tau=2*PI
const clip=(x,l=0,h=1)=>max(l,min(h,x)),ramp=(x,l,h)=>{let t=clip((x-l)/(h-l));return t*t*(3-2*t)}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const distance=(x,y,border)=>min(...border.map(([a,b],j)=>{
 const [c,d]=border[(j+1)%border.length],u=c-a,v=d-b,t=clip(((x-a)*u+(y-b)*v)/(u*u+v*v))
 return hypot(x-a-t*u,y-b-t*v)
}))
export function createRelief({T,P,F,parts}){
 // Paired sculpted surfaces with constrained edges, optional perforations
 // and a bevel ring. Split only internal edges, then relax the diagonals.
 function relief(name,mat,budget,rim,holes,guides,field,bevel=0){
  const loops=[rim,...holes],q=loops.flat(),boundary=q.length
  const toV=arr=>arr.map(([x,y])=>new T.Vector2(x,y))
  let tris=T.ShapeUtils.triangulateShape(toV(rim),holes.map(toV))
  const cross=(a,b,c)=>(q[b][0]-q[a][0])*(q[c][1]-q[a][1])-(q[b][1]-q[a][1])*(q[c][0]-q[a][0])
  const ccw=(a,b,c)=>cross(a,b,c)>0?[a,b,c]:[a,c,b]
  tris=tris.map(f=>ccw(...f))
  function adjacent(){
   const edges=new Map(),pairs=[]
   tris.forEach((f,i)=>f.forEach((a,k)=>{
    const b=f[(k+1)%3],c=f[(k+2)%3],other=edges.get(b*2048+a)
    if(other)pairs.push([a,b,c,other[0],i,other[1]])
    else edges.set(a*2048+b,[c,i])
   }))
   return pairs
  }
  const sq=(a,b)=>(q[a][0]-q[b][0])**2+(q[a][1]-q[b][1])**2
  function relax(){
   for(let it=0;it<25;it++){
    const used=new Set()
    for(const [a,b,c,d,i,j] of adjacent()){
     if(used.has(i)||used.has(j)||cross(c,d,b)<.0001||cross(d,c,a)<.0001)continue
     const cot=(a,b,c)=>(sq(a,c)+sq(b,c)-sq(a,b))/cross(a,b,c)
     if(cot(a,b,c)+cot(b,a,d)<-1e-6){
      tris[i]=[c,d,b];tris[j]=[d,c,a];used.add(i);used.add(j)
     }
    }
    if(!used.size)break
   }
  }
  relax()
  for(const [x,y] of guides){
   const h=q.push([x+.0021,y+.0013])-1
   const j=tris.findIndex(([a,b,c])=>min(cross(a,b,h),cross(b,c,h),cross(c,a,h))>0)
   if(j===-1)throw Error('guide outside '+[name,x,y])
   const [a,b,c]=tris[j];tris[j]=[a,b,h];tris.push([b,c,h],[c,a,h]);relax()
  }
  const count=budget/4+1-holes.length-(bevel?boundary:0)
  if(q.length>count)throw Error(name+' needs '+q.length+' available '+count)
  while(q.length<count){
   const [a,b,c,d,i,j]=adjacent().map(pair=>{
    const [x,y]=mix(q[pair[0]],q[pair[1]],.5)
    const clearance=min(...q.map(([u,v])=>(x-u)**2+(y-v)**2))
    return {pair,score:clearance}
   }).sort((e,f)=>f.score-e.score)[0].pair
   const m=q.push(mix(q[a],q[b],.5))-1
   tris[i]=[a,m,c];tris[j]=[b,m,d];tris.push([m,b,c],[m,a,d]);relax()
  }
  const begin=F.length,start=P.length,mid=[0,1].map(k=>rim.reduce((s,a)=>s+a[k],0)/rim.length)
  const data=q.map(([x,y],i)=>field(x,y,i<boundary?0:min(...loops.map(loop=>distance(x,y,loop)))))
  for(const s of [1,-1]){
   const off=P.length
   q.forEach(([x,y],i)=>P.push(new T.Vector3(x,-y,data[i][0]+s*data[i][1])))
   if(bevel)rim.forEach(([x,y],i)=>P.push(new T.Vector3(x+(x-mid[0])*bevel,-y-(y-mid[1])*bevel,data[i][0]+s*data[i][1]*.55)))
   for(const [a,b,c] of tris)F.push((s>0?[a,c,b]:[a,b,c]).map(v=>v+off))
  }
  const half=(P.length-start)/2,edge=new Map()
  for(let f of tris)f.forEach((a,k)=>{let b=f[(k+1)%3];if(!edge.delete(b*2048+a))edge.set(a*2048+b,[a,b])})
  const link=(a,b,c,d)=>F.push([a,b,c],[c,d,a])
  for(let [i,j] of edge.values()){
   const a=start+i,b=start+j,c=b+half,d=a+half,l=q.length
   if(bevel){link(a,b,b+l,a+l);link(a+l,b+l,c+l,d+l);link(d+l,c+l,c,d)}
   else link(a,b,c,d)
  }
  if(F.length-begin!==budget)throw Error(name+' '+(F.length-begin))
  parts.push({name,mat,start,end:P.length,begin,count:budget})
 }
 return relief
}
