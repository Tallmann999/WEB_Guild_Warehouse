'use strict'
const {project}=require('./hull.cjs')
const {T}=require('./mesh.cjs')

// Normal and depth maps for the actual simplified surface, not the voxel
// grid. A second projection must not copy paint from an occluding part.
function normals({size,points,indices}){
 const geometry=new T.BufferGeometry()
 const positions=points.flatMap(p=>p.map((x,i)=>x*size[i]))
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setIndex(indices)
 geometry.computeVertexNormals()
 return points.map((_,i)=>new T.Vector3().fromBufferAttribute(geometry.attributes.normal,i))
}

function depthMap({points,indices},i,normals,n){
 const projected=points.map(p=>project(i,p).map(v=>v*n))
 const depth=new Float32Array(n*n).fill(-1),normal=new Float32Array(3*n*n)
 const z=points.map(([x,y,z])=>[z,1-z,x,1-x,y,1-y][i])
 for(let j=0;j<indices.length;j+=3){
  const ia=indices[j],ib=indices[j+1],ic=indices[j+2]
  const [x0,y0]=projected[ia],b=projected[ib],c=projected[ic]
  const dx=b[0]-x0,dy=b[1]-y0,ex=c[0]-x0,ey=c[1]-y0
  const area=dx*ey-dy*ex
  if(area>=-1e-10)continue
  const x1=Math.max(x0,b[0],c[0]),y1=Math.max(y0,b[1],c[1])
  const na=normals[ia],nb=normals[ib],nc=normals[ic]
  for(let y=Math.floor(Math.min(y0,b[1],c[1]));y<y1;y++)
   for(let x=Math.floor(Math.min(x0,b[0],c[0]));x<x1;x++){
    const u=((x+.5-x0)*ey-(y+.5-y0)*ex)/area
    const v=((y+.5-y0)*dx-(x+.5-x0)*dy)/area,w=1-u-v
    if(u<0||v<0||w<0)continue
    const d=w*z[ia]+u*z[ib]+v*z[ic],p=x+y*n
    if(depth[p]>=d)continue
    depth[p]=d
    normal[p*3]=na.x*w+nb.x*u+nc.x*v
    normal[p*3+1]=na.y*w+nb.y*u+nc.y*v
    normal[p*3+2]=na.z*w+nb.z*u+nc.z*v
   }
 }
 return {depth,normal}
}

function unproject(i,u,v,d){
 switch(i){
  case 0:return [u,1-v,d]
  case 1:return [1-u,1-v,1-d]
  case 2:return [d,1-v,1-u]
  case 3:return [1-d,1-v,u]
  case 4:return [u,d,v]
  case 5:return [u,1-d,1-v]
 }
}
const pixel=(u,n)=>Math.max(0,Math.min(n-1,Math.floor(u*n)))

function projections(mesh,views,tiles){
 const n=256,ns=normals(mesh)
 const maps=views.map((view,i)=>{
  const {depth,normal}=depthMap(mesh,i,ns,n)
  let both=0,either=0
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const ref=view.inside((x+.5)/n,(y+.5)/n),hit=depth[x+y*n]>=0
   if(ref&&hit)both++
   if(ref||hit)either++
  }
  return {depth,normal,iou:Math.round(1000*both/either)/10}
 })
 // A profile of revolution already has continuous strips of paint. For
 // irregular objects blend the visible projections across the UV seams.
 if(mesh.shape==='round')return {maps,colors:tiles}
 const colors=views.map(({w,h},i)=>{
  const result=Buffer.from(tiles[i]),{depth,normal}=maps[i]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=(x+.5)/w,v=(y+.5)/h,p=pixel(u,n)+pixel(v,n)*n
   if(depth[p]<0)continue
   const point=unproject(i,u,v,depth[p]),[X,Y,Z]=point
   const nx=normal[3*p],ny=normal[3*p+1],nz=normal[3*p+2]
   const distances=[Z,1-Z,X,1-X,Y,1-Y]
   // Near the rim the artwork often includes the same sign or trim in
   // both elevations and the plan view. Prefer the upright illustration.
   const vertical=Math.max(.16,.88-1.6*Math.max(Math.abs(X-.5),Math.abs(Z-.5)))
   const weight=[nz*1.35,-nz*1.2,nx,-nx,ny*vertical,-ny*vertical]
   let total=0,r=0,g=0,b=0
   for(let k=0;k<6;k++){
    if(weight[k]<=0)continue
    const [a,t]=project(k,point),other=views[k]
    const behind=maps[k].depth[pixel(a,n)+pixel(t,n)*n]-distances[k]
    const amount=weight[k]**5*Math.min(1,Math.max(0,1.5-20*behind))
    if(amount===0)continue
    const q=(pixel(a,other.w)+pixel(t,other.h)*other.w)*3
    r+=amount*tiles[k][q];g+=amount*tiles[k][q+1];b+=amount*tiles[k][q+2]
    total+=amount
   }
   if(total>1e-6){
    const q=(x+y*w)*3
    result[q]=Math.round(r/total);result[q+1]=Math.round(g/total);result[q+2]=Math.round(b/total)
   }
  }
  return result
 })
 return {maps,colors}
}
module.exports={projections}
