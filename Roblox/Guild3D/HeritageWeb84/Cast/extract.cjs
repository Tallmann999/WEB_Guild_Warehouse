// Reader for the binary FBX version exported by GuildCast. Only reads the
// Objects/Connections data needed to recover R15 vertex weights and pivots.
const fs=require('node:fs'),path=require('node:path')
const {inflateSync,deflateSync}=require('node:zlib')
const assert=require('node:assert/strict')
process.chdir(__dirname)
const source='../../../GuildCast'
function fbx(bytes){
 let i=23
 const u8=()=>bytes.readUInt8(i++), i16=()=>bytes.readInt16LE((i+=2)-2)
 const i32=()=>bytes.readInt32LE((i+=4)-4),u32=()=>bytes.readUInt32LE((i+=4)-4)
 const i64=()=>Number(bytes.readBigInt64LE((i+=8)-8))
 const f64=()=>bytes.readDoubleLE((i+=8)-8)
 const take=n=>bytes.subarray(i,i+=n)
 const str=n=>take(n).toString('utf8')
 const version=u32(),wide=version>=7500,ptr=wide?i64:u32
 assert.ok(version>=7400)
 function prop(){
  const type=str(1)
  if(type==='C')return !!u8()
  if(type==='I')return i32()
  if(type==='Y')return i16()
  if(type==='L')return bytes.readBigInt64LE((i+=8)-8).toString()
  if(type==='D')return f64()
  if(type==='F')return bytes.readFloatLE((i+=4)-4)
  if(type==='S')return str(u32()).split('\0')[0]
  if(type==='R')return take(u32())
  const n=u32(),zip=u32(),length=u32()
  const raw=take(length),data=zip?inflateSync(raw):raw
  const C={f:Float32Array,d:Float64Array,i:Int32Array,l:BigInt64Array,b:Uint8Array}[type]
  assert.equal(data.length,n*C.BYTES_PER_ELEMENT)
  return new C(data.buffer.slice(data.byteOffset,data.byteOffset+data.length))
 }
 function node(){
  const end=ptr(),n=ptr(),len=ptr(),key=str(u8())
  if(end===0)return null
  const start=i,a=Array.from({length:n},prop),c=[]
  assert.equal(i-start,len)
  while(i<end){const child=node();if(!child)break;c.push(child)}
  assert.equal(i,end)
  return {key,a,c}
 }
 const result={}
 for(let n=node();n;n=node())result[n.key]=n.c
 return result
}
function parse(id){return fbx(fs.readFileSync(source+'/FBX/'+id+'/'+id+'.fbx'))}

const get=(n,key)=>n.c.find(t=>t.key===key)
const value=(n,key)=>get(n,key)?.a[0]
const xyz=(a,i)=>[a[i*3],a[i*3+2],-a[i*3+1]] // Blender Z up, face -Y -> Y up, face +Z
function extract(person){
 const {id,tris,h}=person,{Objects,Connections}=parse(id)
 const tex=fs.readFileSync(source+'/FBX/'+id+'/'+id+'_BaseColor.png')
 assert.equal(tex.toString('base64')===person.image,true,id+' texture differs from viewer')
 const geom=Objects.find(n=>n.key==='Geometry'&&n.a[2]==='Mesh')
 const v=value(geom,'Vertices'),indices=value(geom,'PolygonVertexIndex')
 const uvLayer=get(geom,'LayerElementUV'),normalLayer=get(geom,'LayerElementNormal')
 const uv=value(uvLayer,'UV'),ui=value(uvLayer,'UVIndex')
 const normal=value(normalLayer,'Normals'),ni=value(normalLayer,'NormalsIndex')
 assert.equal(indices.length,3*tris)
 assert.equal(ui.length,indices.length)
 assert.equal(ni.length,indices.length)
 const weight=new Array(v.length/3).fill(null),parts=[]
 const joints=Objects.filter(n=>n.key==='Model'&&n.a[2]==='LimbNode')
 const clusters=Objects.filter(n=>n.key==='Deformer'&&n.a[2]==='Cluster')
 assert.equal(joints.length,17)
 for(const j of joints){
  const [key,name]=j.a
  const pkey=Connections.find(n=>n.a[0]==='OO'&&n.a[1]===key)?.a[2]
  const parent=joints.findIndex(n=>n.a[0]===pkey)
  const cluster=clusters.find(n=>n.a[1]===name)
  assert.ok(cluster,name)
  const origin=[...value(cluster,'TransformLink').subarray(12,15)]
  const part={name,parent,origin,pos:[],norm:[],uv:[],idx:[],remap:new Map()}
  parts.push(part)
  const ids=value(cluster,'Indexes')||[],weights=value(cluster,'Weights')||[]
  ids.forEach((v,i)=>{
   assert.equal(weights[i],1)
   assert.ok(!weight[v])
   weight[v]=part
  })
 }
 assert.ok(weight.every(Boolean))
 assert.deepEqual(parts.filter(p=>p.parent===-1).map(p=>p.name),['Root'])
 let yMin=Infinity,yMax=-Infinity
 let start
 // Every source triangle is rigidly weighted to one joint. Preserve FBX normals,
 // UV seams, and winding while indexing corners within that joint only.
 for(let c=0;c<indices.length;c++){
  const raw=indices[c],i=raw<0?~raw:raw,part=weight[i]
  assert.equal(raw<0,c%3===2)
  if(c%3===0)start=part
  assert.ok(start===part,'A triangle spans multiple bones')
  const k=i+'|'+ni[c]+'|'+ui[c]
  if(!part.remap.has(k)){
   const n=part.pos.length/3
   part.remap.set(k,n)
   const p=xyz(v,i)
   yMin=Math.min(yMin,p[1]);yMax=Math.max(yMax,p[1])
   part.pos.push(...p.map((x,j)=>x-part.origin[j]))
   part.norm.push(...xyz(normal,ni[c]))
   part.uv.push(uv[ui[c]*2],1-uv[ui[c]*2+1])
  }
  part.idx.push(part.remap.get(k))
 }
 assert.ok(Math.abs(yMin)<.001 && Math.abs(yMax-h)<.001,id+' height '+[yMin,yMax,h])
 for(const p of parts){
  p.translation=p.origin.map((x,i)=>x-(p.parent<0?0:parts[p.parent].origin[i]))
  assert.ok(p.uv.every(x=>x>=0&&x<=1))
  assert.ok(p.pos.length<65535*3)
 }
 assert.equal(parts.filter(p=>p.idx.length).length,15)
 return {parts,tex}
}
const binary=typed=>Buffer.from(typed.buffer,typed.byteOffset,typed.byteLength)
const align=(b,byte=0)=>Buffer.concat([b,Buffer.alloc((4-b.length%4)%4,byte)])
function exportGLB(person,{parts,tex}){
 const {id,h,eye}=person
 const chunks=[],accessors=[],bufferViews=[],meshes=[],nodes=[]
 let offset=0
 function view(buf,target){
  const j=bufferViews.length
  bufferViews.push({buffer:0,byteOffset:offset,byteLength:buf.length,target})
  const padded=align(buf)
  chunks.push(padded)
  offset+=padded.length
  return j
 }
 function accessor(arr,size,bounds){
  const data=size===1?Uint16Array.from(arr):Float32Array.from(arr)
  const a={componentType:size===1?5123:5126,type:['','SCALAR','VEC2','VEC3'][size],count:arr.length/size,
   bufferView:view(binary(data),size===1?34963:34962)}
  if(bounds){
   a.min=[Infinity,Infinity,Infinity]
   a.max=[-Infinity,-Infinity,-Infinity]
   data.forEach((v,i)=>{a.min[i%3]=Math.min(a.min[i%3],v);a.max[i%3]=Math.max(a.max[i%3],v)})
  }
  return accessors.push(a)-1
 }
 for(const [i,p] of parts.entries()){
  const {name,translation}=p,node={name,translation}
  const children=parts.flatMap((q,j)=>q.parent===i?[j]:[])
  if(children.length)node.children=children
  if(p.idx.length){
   const attrs={POSITION:accessor(p.pos,3,true),NORMAL:accessor(p.norm,3),TEXCOORD_0:accessor(p.uv,2)}
   node.mesh=meshes.push({name,primitives:[{attributes:attrs,indices:accessor(p.idx,1),material:0}]})-1
  }
  nodes.push(node)
 }
 const images=[{bufferView:view(tex),mimeType:'image/png'}]
 const doc={asset:{version:'2.0',generator:'GuildCast rigid FBX conversion'},scene:0,
  scenes:[{name:id,nodes:[parts.findIndex(p=>p.parent<0)],extras:{h,eye}}],nodes,meshes,images,
  textures:[{source:0}],materials:[{name:id,pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:.78}}],
  accessors,bufferViews,buffers:[{byteLength:offset}]}
 const json=align(Buffer.from(JSON.stringify(doc)),32)
 const size=28+json.length+offset
 const u32=(...ints)=>binary(Uint32Array.from(ints))
 fs.writeFileSync(id+'.glb',Buffer.concat([u32(0x46546c67,2,size,json.length,0x4e4f534a),json,u32(offset,0x004e4942),...chunks]))
 return size
}
// One byte stream for offline use. The original 512 px atlas stays lossless.
// XYZ at 1/4096, normal and UV at 1/32766, followed by 16-bit triangle indices.
function web(person,model){
 const blocks=[]
 const joints=model.parts.map(p=>{
  const n=p.pos.length/3
  const pack=(arr,scale)=>{
   assert.ok(arr.every(x=>Math.abs(x*scale)<=32767))
   blocks.push(binary(Int16Array.from(arr,x=>Math.round(x*scale))))
  }
  pack(p.pos,4096);pack(p.norm,32766);pack(p.uv,32766)
  blocks.push(binary(Uint16Array.from(p.idx)))
  return [p.name,p.parent,p.translation,n,p.idx.length]
 })
 const data=deflateSync(Buffer.concat(blocks),{level:9}).toString('base64')
 return {...person,joints,data}
}
const viewer=fs.readFileSync(source+'/Viewer.html','utf8')
const all=JSON.parse(viewer.split('const people=')[1].split(', $=')[0])
const cast=all.filter(p=>/^C0[1-8]_/.test(p.id)||p.id==='A01_Finn').map(p=>{
 const model=extract(p),size=exportGLB(p,model),res=web(p,model)
 console.log(p.id,p.tris,size,'bytes',res.data.length+res.image.length,'web')
 return res
})
const people=cast.filter(p=>p.id.startsWith('C')).sort((a,b)=>a.id.localeCompare(b.id))
assert.equal(people.length,8)
fs.writeFileSync('cast.json',JSON.stringify(people))
fs.writeFileSync('Finn.json',JSON.stringify(cast.find(p=>p.id==='A01_Finn')))
