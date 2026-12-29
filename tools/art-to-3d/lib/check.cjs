'use strict'
const {dep}=require('./deps.cjs'), assert=require('node:assert/strict')
module.exports=async function check(bytes,spec,job){
 const {issues,info}=await dep('gltf-validator').validateBytes(new Uint8Array(bytes),{maxIssues:200})
 if(issues.numErrors+issues.numWarnings>0)throw Error(spec.id+': '+JSON.stringify(issues.messages.slice(0,4)))
 const length=bytes.readUInt32LE(12),doc=JSON.parse(bytes.toString('utf8',20,20+length))
 assert(!doc.images.some(x=>x.uri),'External textures')
 const read=i=>{
  const a=doc.accessors[i],b=doc.bufferViews[a.bufferView],type={5126:Float32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType]
  const n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type]
  return new type(bytes.buffer,bytes.byteOffset+28+length+b.byteOffset+(a.byteOffset||0),n*a.count)
 }
 const clips=(doc.animations||[]).map(a=>a.name)
 assert.deepEqual(clips,job.clips,'Clips do not match manifest')
 for(const a of doc.animations||[]){
  let moving=false
  for(const s of a.samplers){
   const arr=read(s.output),k=arr.length/read(s.input).length
   if(arr.some((x,i)=>Math.abs(x-arr[i%k])>1e-4))moving=true
   if(spec.loops?.includes(a.name))assert.deepEqual([...arr.slice(0,k)],[...arr.slice(-k)])
  }
  assert(moving,'Static animation '+a.name)
 }
 for(const p of doc.meshes.flatMap(m=>m.primitives)){
  const uv=read(p.attributes.TEXCOORD_0),idx=read(p.indices),pos=read(p.attributes.POSITION)
  assert(uv.every(k=>k>=0&&k<=1),'UV outside atlas')
  for(let i=0;i<idx.length;i+=3){
   const [a,b,c]=idx.slice(i,i+3)
   const area=(data,n,x,y)=>(data[b*n+x]-data[a*n+x])*(data[c*n+y]-data[a*n+y])-(data[b*n+y]-data[a*n+y])*(data[c*n+x]-data[a*n+x])
   assert(Math.abs(area(uv,2,0,1))>1e-11,'Collapsed UV triangle '+i/3)
   assert(Math.hypot(area(pos,3,0,1),area(pos,3,1,2),area(pos,3,2,0))>1e-10,'Zero area '+i/3)
  }
 }
 assert(info.totalTriangleCount<=spec.limit)
 return {triangles:info.totalTriangleCount,bytes:bytes.length,materials:doc.materials.length,clips:clips.join(', '),errors:issues.numErrors,warnings:issues.numWarnings}
}