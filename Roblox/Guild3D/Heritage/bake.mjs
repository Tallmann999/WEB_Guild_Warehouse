import fs from 'node:fs'
import {createRequire} from 'node:module'
import {zstdCompressSync} from 'node:zlib'
import * as T from '../vendor/three.module.min.js'
import {surfaces} from './surfaces.mjs'
const sharp=createRequire(import.meta.url)('sharp'),dir='../Collection/Провизия/Models/'
const list={},data={}
function put(k,b){data[k]=zstdCompressSync(b).toString('base64')}
async function bake(k,file,size){
 let b=fs.readFileSync(file),len=b.readUInt32LE(12),doc=JSON.parse(b.slice(20,20+len))
 const bytes=i=>{let v=doc.bufferViews[i],o=len+28+(v.byteOffset||0);return b.slice(o,o+v.byteLength)}
 function attr(i){let a=doc.accessors[i],v=bytes(a.bufferView),n=a.count*({SCALAR:1,VEC3:3,VEC2:2}[a.type])
 let C={5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array}[a.componentType]
 return new C(b.buffer,v.byteOffset+(a.byteOffset||0),n)}
 const ai=doc.materials[0].pbrMetallicRoughness.baseColorTexture.index
 let png=bytes(doc.images[doc.textures[ai].source].bufferView)
 let px=await sharp(png).resize(size,size,{fit:'fill'}).ensureAlpha().raw().toBuffer()
 if(px.length!==size*size*4)throw Error('RGB')
 for(let z=3;z<px.length;z+=4)px[z]=255
 put(k+'Tex',px)
 let groups=new Map(),table=list[k]={size,parts:[]}
 const identify=surfaces(k)
 function group(name,t,mat,tint){
  const key=[name,mat,tint].join('|')
  if(!groups.has(key))groups.set(key,{name,t,mat,tint,v:[],f:[]})
  return groups.get(key)
 }
 function walk(n,parent){
 let node=doc.nodes[n],M=new T.Matrix4()
 if(node.matrix)M.fromArray(node.matrix);else M.compose(new T.Vector3(...node.translation||[0,0,0]),new T.Quaternion(...node.rotation||[0,0,0,1]),new T.Vector3(...node.scale||[1,1,1]))
 M.premultiply(parent)
 if(node.mesh!==undefined)for(let p of doc.meshes[node.mesh].primitives){
 let a=p.attributes,v=attr(a.POSITION),uv=attr(a.TEXCOORD_0),f=attr(p.indices),normal=attr(a.NORMAL),mn=new T.Matrix3().getNormalMatrix(M),name=node.name
 const choices=identify(node,doc.meshes[node.mesh],v)
 function push(label,t,indices,matrix=M){
 const remap=new Map()
 for(let j=0;j<indices.length;j+=3){
 const surface=choices?.[indices[j]]
 const g=group(label,t,surface?.mat,surface?.tint)
 for(let z=0;z<3;z++){
 const i=indices[j+z],source=choices?.[i]
 if(source?.mat!==g.mat || source?.tint!==g.tint)throw Error('Mixed material triangle '+k+' '+name)
 if(!remap.has(i)){
 let point=new T.Vector3().fromArray(v,i*3).applyMatrix4(matrix),norm=new T.Vector3().fromArray(normal,i*3).applyNormalMatrix(mn)
 let coords=source?.uv??[uv[i*2],uv[i*2+1]]
 if(!coords.every(Number.isFinite))throw Error('Invalid UV '+k+' '+name)
 remap.set(i,g.v.length);g.v.push([...point.toArray(),...norm.toArray(),...coords])
 }
 g.f.push(remap.get(i))
 }}}
 if(k==='H3'){
 let o=0
 for(let [s,num] of Object.entries(JSON.parse(fs.readFileSync('../LodgeStudy/quality.json')).sections)){
 let sub=f.slice(o,o+num*3);o+=num*3
 if(s==='hall')sub=sub.slice(0,36)
 if(s==='interior')sub=sub.slice(-324)
 push(s,({base:.8,hall:1,walls:1.55,entry:1.94,guardians:2.6,props:3.58,masonry:1.31,interior:2.32,gallery:2.13,roof:2.57,dormers:2.99,chimney:3.28})[s],sub,new T.Matrix4().makeTranslation(0,-62.8/13,-180/13))}
 }else if(k.startsWith('H')){
 let id=name.split('.')[0],t=node.extras.t
 if(node.extras.layer==='glass')id='Glass'
 else if(name.startsWith('Front.'))id=name.includes('Boards')?'Boards':name.split('.').slice(0,2).join('')
 else if(name.includes('Boards'))id='Boards'
 else if(id==='Entry')id=name.split('.')[1].replace(/-?\d+$/,'')
 else if(id==='Gable')id=name.split('.')[1].replace(/-?\d+$/,'')
 else if(id==='Slope'||id==='Porch')id=name.includes('Splinter')?'Damage':id+name.split('.')[1].replace(/-?\d+$/,'')+Math.floor((Number(name.split('.')[2])||0)/3)
 push(id,t,f)
 }else if(k.startsWith('K')){
 if(/^Rack\.Bin0[1-8]|\.Item$|Bench\.(Scroll|Herb|Gem|Knife|Mushroom)/.test(name))continue
 let id=name==='Counter.Bag'?'Bag':/Bench\.Pack|Pack\.Seal/.test(name)?'Parcel':name.split('.')[0]
 push(id,2.7,f)
 }else push(k,0,f)
 }
 for(let q of node.children||[])walk(q,M)
 }
 for(let i of doc.scenes[doc.scene||0].nodes)walk(i,new T.Matrix4())
 let count=0
 for(let {v,f,name,t,mat,tint} of groups.values()){
 if(v.length>65535 || f.length>18000*3)throw Error('Part too large: '+k+' '+name)
 let box=new T.Box3()
 for(let p of v)box.expandByPoint(new T.Vector3(...p.slice(0,3)))
 let center=box.getCenter(new T.Vector3()).toArray(),sz=box.getSize(new T.Vector3()).toArray()
 let bin=Buffer.alloc(4+v.length*24+f.length*2),o=0
 function u(x){bin.writeUInt16LE(x,o);o+=2}
 u(v.length);u(f.length/3)
 for(let row of v){
 for(let j=0;j<3;j++){bin.writeFloatLE(row[j]-center[j],o);o+=4}
 for(let j=3;j<6;j++)bin.writeInt8(Math.round(row[j]*126),o++)
 o++;bin.writeFloatLE(row[6],o);bin.writeFloatLE(row[7],o+4);o+=8
 }
 f.forEach(u)
 let key=k+'x'+table.parts.length
 put(key,bin);table.parts.push({key,name,t,center,sz,mat,tint});count+=f.length/3
 }
 console.log(k,count,table.parts.length)
}
for(let n=1;n<4;n++){
 await bake('H'+n,n===3?'../LodgeStudy/Lodge.glb':'../ModularHouse/House-'+n+'.glb',1024)
 await bake('K'+n,'../InteriorKit/Interior-'+n+'.glb',1024)
}
for(let n of fs.readdirSync(dir).filter(n=>n.endsWith('.glb')))await bake('I'+parseInt(n),dir+n,512)
fs.writeFileSync('bundle.json',JSON.stringify({data,list}))
