// Reuse the HD buildings exactly. Only the collectibles and segmented cast change.
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {zstdCompressSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import * as T from '../vendor/three.module.min.js'
const sharp=createRequire(import.meta.url)('sharp')
const {list,data}=JSON.parse(fs.readFileSync('../Heritage/bundle.json'))
for(const table of [list,data])for(const key in table)if(key.startsWith('I'))delete table[key]
const manifest=[]
function put(k,b){data[k]=zstdCompressSync(b).toString('base64')}
async function bake(k,file,actor){
 const b=fs.readFileSync(file),len=b.readUInt32LE(12),doc=JSON.parse(b.slice(20,20+len))
 const bytes=i=>{const v=doc.bufferViews[i],o=len+28+(v.byteOffset||0);return b.subarray(o,o+v.byteLength)}
 function attr(i){
  const a=doc.accessors[i],v=bytes(a.bufferView),n=a.count*({SCALAR:1,VEC3:3,VEC2:2}[a.type])
  const C={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[a.componentType]
  if(doc.bufferViews[a.bufferView].byteStride)throw Error('Interleaved '+k)
  return new C(b.buffer,v.byteOffset+(a.byteOffset||0),n)
 }
 const scene=doc.scenes[doc.scene||0],table=list[k]={size:512,parts:[]}
 const mat=doc.materials[0],pbr=mat.pbrMetallicRoughness
 async function texture(key,ref,size,scalar){
  const file=bytes(doc.images[doc.textures[ref.index].source].bufferView)
  const px=await sharp(file).resize(size,size,{fit:'fill'}).toColourspace('srgb').ensureAlpha().raw().toBuffer()
  if(px.length!==size*size*4)throw Error('Invalid map '+k)
  for(let i=0;i<px.length;i+=4){
   if(scalar!==undefined)px[i]=px[i+1]=px[i+2]=Math.round(px[i+1]*scalar)
   px[i+3]=255
  }
  put(k+key,px)
 }
 await texture('Tex',pbr.baseColorTexture,table.size)
 if(mat.normalTexture&&pbr.metallicRoughnessTexture){
  table.detail=256
  await texture('Normal',mat.normalTexture,table.detail)
  await texture('Rough',pbr.metallicRoughnessTexture,table.detail,pbr.roughnessFactor??1)
 }
 let total=0
 function walk(i,parent,parentName){
  const n=doc.nodes[i],M=new T.Matrix4()
  if(n.matrix)M.fromArray(n.matrix)
  else M.compose(new T.Vector3(...n.translation||[0,0,0]),new T.Quaternion(...n.rotation||[0,0,0,1]),new T.Vector3(...n.scale||[1,1,1]))
  M.premultiply(parent)
  const pivot=new T.Vector3().setFromMatrixPosition(M).toArray()
  if(actor&&n.name==='HumanoidRootNode')table.height=pivot[1]
  if(n.mesh!==undefined)for(const p of doc.meshes[n.mesh].primitives){
   const attrs=p.attributes,v=attr(attrs.POSITION),uv=attr(attrs.TEXCOORD_0),f=attr(p.indices),norm=attr(attrs.NORMAL)
   const points=[],normalMatrix=new T.Matrix3().getNormalMatrix(M),box=new T.Box3()
   for(let j=0;j<v.length;j+=3){
    const xyz=new T.Vector3().fromArray(v,j).applyMatrix4(M)
    const normal=new T.Vector3().fromArray(norm,j).applyNormalMatrix(normalMatrix)
    points.push({xyz,normal});box.expandByPoint(xyz)
   }
   const center=box.getCenter(new T.Vector3()),sz=box.getSize(new T.Vector3()).toArray()
   if(points.length>65535||f.length>20000*3||f.length%3)throw Error('Bad mesh '+k)
   const bin=Buffer.alloc(4+points.length*24+f.length*2)
   bin.writeUInt16LE(points.length,0);bin.writeUInt16LE(f.length/3,2)
   for(const [j,{xyz,normal}] of points.entries()){
    const o=4+j*24,local=xyz.sub(center).toArray()
    for(let a=0;a<3;a++){
      bin.writeFloatLE(local[a],o+a*4)
      bin.writeInt8(Math.round(normal.getComponent(a)*126),o+12+a)
    }
    bin.writeFloatLE(uv[j*2],o+16);bin.writeFloatLE(uv[j*2+1],o+20)
   }
   f.forEach((value,j)=>bin.writeUInt16LE(value,4+points.length*24+2*j))
   const key=k+'x'+table.parts.length
   put(key,bin)
   const part={key,center:center.toArray(),sz,t:0,name:actor?n.name:k}
   if(actor)Object.assign(part,{parent:parentName==='HumanoidRootNode'?'HumanoidRootPart':parentName,pivot})
   table.parts.push(part);total+=f.length/3
  }
  for(const child of n.children||[])walk(child,M,n.name)
 }
 // GLB faces +Z, the Roblox visitor and character root face -Z.
 const base=new T.Matrix4()
 if(actor){
  const scale=5.055/scene.extras.eye
  base.makeRotationY(Math.PI).scale(new T.Vector3(scale,scale,scale))
 }
 for(const i of scene.nodes)walk(i,base)
 if(actor?(table.parts.length!==15||!table.height):(table.parts.length!==1||total!==({I3:984,I24:940}[k]??1000)))throw Error('Unexpected mesh '+k)
 manifest.push({key:k,file,sha256:createHash('sha256').update(b).digest('hex'),triangles:total,parts:table.parts.length})
}
const cards=JSON.parse(fs.readFileSync('../Review/inventory.json')).filter(x=>/^item\d+$/.test(x.id)).sort((a,b)=>a.num-b.num)
if(cards.length!==84)throw Error('Expected all 84 models')
for(const [id,row] of cards.entries()){
 if(row.num!==id||row.id!=='item'+id)throw Error('Missing id '+id)
 await bake('I'+id,'../'+row.file,false)
 if(id%12===11)console.log(id+1,'/84')
}
for(const name of ['A01_Finn','C01_Tom','C02_Mira','C03_Lev','C04_Tess','C05_Remi','C06_Agnes','C07_Rune','C08_Bee']){
 await bake(name,'../HeritageWeb84/Cast/'+name+'.glb',true)
 console.log(name,list[name].parts.length)
}
fs.writeFileSync('bundle.json',JSON.stringify({data,list}))
fs.writeFileSync('manifest.json',JSON.stringify(manifest,null,2))
