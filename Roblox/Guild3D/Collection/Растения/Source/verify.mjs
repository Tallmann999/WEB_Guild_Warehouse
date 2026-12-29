// Check the geometry and UVs actually present in each exported GLB.
// Call after bake.mjs. Does not read the temporary xatlas files.
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL(process.argv.includes('--gear')?'../../Снаряжение/':'../',import.meta.url)))
const ids=Object.keys(JSON.parse(read('Source/items.json')))
const det=([x,y],[a,b],[u,v])=>(a-x)*(v-y)-(b-y)*(u-x)
const sides=tri=>tri.map((a,i)=>[a,tri[(i+1)%3]])
// Convex separating axes. A common edge or point is allowed.
function separated(a,b){
 return sides(a).some(([p,q])=>b.every(v=>det(p,q,v)<=1e-14))
}
function measure(id){
 const file=read('Models/'+id+'.glb')
 const end=20+file.readUInt32LE(12)
 const {meshes,materials,accessors,bufferViews,images}=JSON.parse(file.subarray(20,end))
 assert.equal(meshes.length,1)
 assert.equal(meshes[0].primitives.length,1)
 assert.equal(materials.length,1)
 assert.equal(images.length,3)
 const {attributes,indices}=meshes[0].primitives[0]
 function vectors(j,size){
  const a=accessors[j],v=bufferViews[a.bufferView]
  const bytes=a.componentType===5126?4:2
  const base=end+8+(v.byteOffset||0)+(a.byteOffset||0)
  return Array.from({length:a.count},(_,i)=>Array.from({length:size},(_,k)=>{
   const at=base+i*(v.byteStride||size*bytes)+k*bytes
   return bytes===4?file.readFloatLE(at):file.readUInt16LE(at)
  }))
 }
 const p=vectors(attributes.POSITION,3),uv=vectors(attributes.TEXCOORD_0,2)
 const idx=vectors(indices,1).flat()
 assert.equal(idx.length,3000)
 assert.ok(uv.flat().every(v=>v>=0&&v<=1))
 const uvTriangles=[]
 const parts=meshes[0].extras.parts
 let triangles=0
 for(const part of parts){
  const edges=new Map()
  assert.equal(part.begin,triangles)
  for(let i=part.begin;i<part.begin+part.count;i++){
   const ix=idx.slice(3*i,3*i+3)
   const tri=ix.map(k=>uv[k])
   const signedArea=det(...tri)
   assert.ok(Math.abs(signedArea)>1e-14)
   if(signedArea<0)tri.reverse()
   const x=tri.map(v=>v[0]),y=tri.map(v=>v[1])
   uvTriangles.push({tri,x0:Math.min(...x),x1:Math.max(...x),y0:Math.min(...y),y1:Math.max(...y)})
   for(const [a,b] of sides(ix.map(k=>p[k].join(',')))){
    assert.notEqual(a,b)
    const key=a+'>'+b
    assert.ok(!edges.has(key),part.name+' duplicate directed edge')
    edges.set(key,b+'>'+a)
   }
  }
  for(const opposite of edges.values())assert.ok(edges.has(opposite),part.name+' open edge')
  triangles+=part.count
 }
 assert.equal(triangles,1000)
 uvTriangles.sort((a,b)=>a.x0-b.x0)
 let uvOverlaps=0
 for(let i=0;i<triangles;i++){
  const a=uvTriangles[i]
  for(let j=i+1;j<triangles;j++){
   const b=uvTriangles[j]
   if(b.x0>=a.x1)break
   if(a.y0>=b.y1||b.y0>=a.y1)continue
   if(!separated(a.tri,b.tri)&&!separated(b.tri,a.tri))uvOverlaps++
  }
 }
 const result={id:+id,triangles,closedParts:parts.length,uvOverlaps}
 console.log(result)
 assert.equal(uvOverlaps,0)
 return result
}
const report=ids.map(measure)
write('QA/geometry.json',JSON.stringify(report,null,2)+'\n')
