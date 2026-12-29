'use strict'
const {dep}=require('./deps.cjs')
const {MeshoptSimplifier}=dep('three/addons/libs/meshopt_simplifier.module.js')
const {Vector3}=dep('three')

// Unit box coordinates: +Y up, +Z front. The left-facing profile is seen
// from +X, consistent with the viewer's camera buttons.
function project(i,[x,y,z]){
 switch(i){
  case 0:return [x,1-y]
  case 1:return [1-x,1-y]
  case 2:return [1-z,1-y]
  case 3:return [z,1-y]
  case 4:return [x,z]
  case 5:return [x,1-z]
 }
}

function circular(view){
 let error=0
 for(let y=0;y<40;y++)for(let x=0;x<40;x++){
  const u=(x+.5)/40,v=(y+.5)/40
  if(view.inside(u,v)!==((u-.5)**2+(v-.5)**2<=.25))error++
 }
 return error<65
}
function span(view,t){
 const {w,h,mask}=view,row=Math.min(h-1,Math.floor(t*h))*w
 let l=0,r=w-1
 while(l<w&&!mask[row+l])l++
 while(r>=l&&!mask[row+r])r--
 let gaps=0
 for(let i=l;i<=r;i++)if(!mask[row+i])gaps++
 return [(r+1-l)/w,gaps/w]
}
function roundObject(views){
 if(!views.slice(4).every(circular))return false
 // Rings cannot preserve openings, chimneys or separated arms.
 return views.slice(0,4).every(v=>{
  for(let i=0;i<80;i++)if(span(v,(i+.5)/80)[1]>.08)return false
  return true
 })
}

// Fit an elliptical cross-section at each height. Insert a new ring where
// linear interpolation currently loses the most of the measured profile.
function rings(views,limit){
 const steps=Math.max(...views.slice(0,4).map(v=>v.h))-1
 const sides=Math.max(8,Math.min(48,4*Math.round(Math.sqrt(limit/2)/4)))
 const budget=Math.floor(limit/(2*sides))
 if(budget<3)throw Error('Insufficient triangles for a closed ring model')
 const rows=[]
 for(let i=0;i<=steps;i++){
  const diam=views.slice(0,4).map(v=>span(v,(i+.5)/(steps+1))[0])
  rows.push([(diam[0]+diam[1])/4,(diam[2]+diam[3])/4])
 }
 const chosen=[0,steps]
 while(chosen.length<budget){
  let best=.001,at
  for(let j=1;j<chosen.length;j++){
   const a=chosen[j-1],b=chosen[j]
   for(let i=a+1;i<b;i++){
    const t=(i-a)/(b-a)
    const error=Math.max(...rows[i].map((r,k)=>Math.abs(r-(rows[a][k]*(1-t)+rows[b][k]*t))))
    if(error>best){best=error;at=i}
   }
  }
  if(at===undefined)break
  chosen.push(at);chosen.sort((a,b)=>a-b)
 }
 const points=[],indices=[]
 for(const row of chosen){
  const [rx,rz]=rows[row],base=points.length
  for(let i=0;i<sides;i++){
   const a=2*Math.PI*i/sides
   points.push([.5+rx*Math.sin(a),1-row/steps,.5+rz*Math.cos(a)])
   const p=base+i,q=base+(i+1)%sides
   if(base)indices.push(p-sides,p,q,q,q-sides,p-sides)
  }
 }
 const last=points.length-sides,top=points.push([.5,1,.5])-1,bottom=points.push([.5,0,.5])-1
 for(let i=0;i<sides;i++){
  const j=(i+1)%sides
  indices.push(top,i,j,bottom,last+j,last+i)
 }
 return {points,indices}
}

// Opposite views often differ by a few pixels. A soft vote per pair keeps
// the common contour while allowing small discrepancies in the artwork.
function field(views,n){
 const m=n-4,grid=new Float32Array(n**3)
 const pair=(a,b)=>a&&b ? 1 : (a||b ? .62 : 0)
 const xy=[],zy=[],xz=[]
 for(let j=0;j<m;j++)for(let i=0;i<m;i++){
  const u=(i+.5)/m,v=(j+.5)/m
  xy.push(pair(views[0].inside(u,1-v),views[1].inside(1-u,1-v)))
  zy.push(pair(views[2].inside(1-u,1-v),views[3].inside(u,1-v)))
  xz.push(pair(views[4].inside(u,v),views[5].inside(u,1-v)))
 }
 for(let z=0;z<m;z++)for(let y=0;y<m;y++)for(let x=0;x<m;x++)
  grid[x+2+n*(y+2+n*(z+2))]=xy[x+m*y]*zy[z+m*y]*xz[x+m*z]
 // Separable blur rounds voxel steps before extracting the isosurface.
 for(const d of [1,n,n*n]){
  const src=grid.slice()
  for(let i=d;i<grid.length-d;i++)grid[i]=(src[i-d]+2*src[i]+src[i+d])*.25
 }
 return grid
}

// Six consistently split tetrahedra per cube. Shared intersections are
// indexed by the two grid points, before any UV seams are introduced.
function polygonize(grid,n,size){
 const offsets=[0,1,n,n+1,n*n,n*n+1,n*n+n,n*n+n+1]
 const cycle=[1,3,2,6,4,5,1],cut=.438
 const edges=new Map(),vertices=[],triangles=[]
 const xyz=i=>[i%n,Math.floor(i/n)%n,Math.floor(i/(n*n))]
 function crossing(a,b){
  const key=Math.min(a,b)*grid.length+Math.max(a,b)
  if(edges.has(key))return edges.get(key)
  const t=(cut-grid[a])/(grid[b]-grid[a]),p=xyz(a),q=xyz(b)
  const id=vertices.length/3
  for(let i=0;i<3;i++)vertices.push(((p[i]+(q[i]-p[i])*t-1.5)/(n-4))*size[i])
  edges.set(key,id)
  return id
 }
 const a=new Vector3(),b=new Vector3(),c=new Vector3()
 function face(i,j,k,outward){
  a.fromArray(vertices,3*i);b.fromArray(vertices,3*j);c.fromArray(vertices,3*k)
  if(b.sub(a).cross(c.sub(a)).dot(outward)>0)triangles.push(i,j,k)
  else triangles.push(i,k,j)
 }
 function tetra(ids){
  const inside=[],outside=[]
  for(const id of ids)(grid[id]>cut?inside:outside).push(id)
  if(!inside.length||!outside.length)return
  const outward=new Vector3(...xyz(outside[0])).sub(new Vector3(...xyz(inside[0]))).multiply(new Vector3(...size))
  if(inside.length===2){
   const [u,v]=inside,[s,t]=outside
   const i=crossing(u,s),j=crossing(u,t),k=crossing(v,t),l=crossing(v,s)
   face(i,j,k,outward);face(i,k,l,outward)
  }else{
   const [one,many]=inside.length===1?[inside,outside]:[outside,inside]
   face(...many.map(i=>crossing(one[0],i)),outward)
  }
 }
 for(let z=0;z<n-1;z++)for(let y=0;y<n-1;y++)for(let x=0;x<n-1;x++){
  const p=x+n*(y+n*z),sign=grid[p]>cut
  if(offsets.every(offset=>(grid[p+offset]>cut)===sign))continue
  for(let t=0;t<6;t++)tetra([p,p+offsets[cycle[t]],p+offsets[cycle[t+1]],p+offsets[7]])
 }
 return {vertices:new Float32Array(vertices),indices:new Uint32Array(triangles)}
}

function closedFaces(reduced){
 // Very small disconnected islands can collapse to two coincident,
 // oppositely wound faces. Remove both before computing bounds and normals.
 const faces=new Map()
 for(let i=0;i<reduced.length;i+=3){
  const face=reduced.slice(i,i+3),key=face.slice().sort().join(',')
  if(faces.has(key))faces.delete(key)
  else faces.set(key,face)
 }
 if(!faces.size)return
 // Every edge must occur once in each direction, including in thin leaves.
 const edges=new Set()
 for(const face of faces.values())for(let j=0;j<3;j++){
  const key=face[j]+','+face[(j+1)%3]
  if(edges.has(key))return
  edges.add(key)
 }
 for(const face of faces.values())for(let j=0;j<3;j++)
  if(!edges.has(face[(j+1)%3]+','+face[j]))return
 return faces
}

async function hull(views,limit,size){
 await MeshoptSimplifier.ready
 let raw,faces
 // A sub-pixel gap can cause separate surfaces to touch after reduction.
 // Resample at a different resolution rather than accepting a pinched edge.
 for(const n of [80,72,88,64]){
  raw=polygonize(field(views,n),n,size)
  if(!raw.indices.length)continue
  const target=Math.min(raw.indices.length,limit*3)
  const [reduced]=MeshoptSimplifier.simplify(raw.indices,raw.vertices,3,target,1,['Regularize','Prune'])
  if(reduced.length<=target)faces=closedFaces(reduced)
  if(faces)break
 }
 if(!faces)throw Error('Unable to fit a closed visual hull in '+limit+' triangles. Check the silhouettes or increase the budget.')
 const map=new Map(),points=[],indices=[]
 for(const face of faces.values())for(const i of face){
  if(!map.has(i)){
   const p=size.map((s,k)=>raw.vertices[3*i+k]/s)
   map.set(i,points.push(p)-1)
  }
  indices.push(map.get(i))
 }
 return {points,indices}
}

async function reconstruct(views,limit,{shape='auto',size}={}){
 if(!['auto','round','hull'].includes(shape))throw Error('Use draft.shape auto, round or hull')
 if(shape==='auto')shape=roundObject(views)?'round':'hull'
 if(!size){
  const [front,back,left,right,top,bottom]=views
  const width=(front.w/front.h+back.w/back.h)/2
  const depth=((left.w/left.h+right.w/right.h)+width*(top.h/top.w+bottom.h/bottom.w))/4
  const factor=2/Math.max(1,width,depth)
  size=[width*factor,factor,depth*factor].map(x=>+x.toFixed(5))
 }
 if(!Array.isArray(size)||size.length!==3||!size.every(x=>Number.isFinite(x)&&x>0))
  throw Error('Expected positive draft.size [width, height, depth]')
 const mesh=shape==='round'?rings(views,limit):await hull(views,limit,size)
 // Align the centre of the base to the origin and use the exact requested dimensions.
 for(let k=0;k<3;k++){
  const values=mesh.points.map(p=>p[k]),lo=Math.min(...values),hi=Math.max(...values)
  if(hi-lo<1e-5)throw Error('Flat hull. Check the six silhouettes.')
  for(const p of mesh.points)p[k]=(p[k]-lo)/(hi-lo)
 }
 return {...mesh,size,shape}
}
module.exports={reconstruct,project}
