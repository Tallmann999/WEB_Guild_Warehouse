import {readFileSync as file,writeFileSync as save} from 'node:fs'
export function pack(geom,png,report){
 const views=[],accessors=[],binary=[]
 let length=0
 const append=b=>{
  const id=views.push({buffer:0,byteOffset:length,byteLength:b.length})-1
  const pad=Buffer.alloc((4-b.length%4)%4);binary.push(b,pad);length+=pad.length+b.length;return id
 }
 for(const a of [geom.attributes.position,geom.attributes.normal,geom.attributes.uv,geom.index]){
  let extra=a===geom.attributes.position?{min:geom.boundingBox.min.toArray(),max:geom.boundingBox.max.toArray()}:{}
  const i=append(Buffer.from(a.array.buffer))
  views[i].target=a===geom.index?34963:34962
  accessors.push({bufferView:i,count:a.count,type:['','SCALAR','VEC2','VEC3'][a.itemSize],componentType:a===geom.index?5123:5126,...extra})
 }
 const image=append(png)
 const doc={asset:{version:'2.0',generator:'Guild / Three.js '+report.three},scene:0,scenes:[{nodes:[0]}],nodes:[{name:'Loot_'+report.id,mesh:0}],meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1,TEXCOORD_0:2},indices:3,material:0}]}],materials:[{name:'Card_'+report.id,pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:.84}}],textures:[{source:0}],images:[{bufferView:image,mimeType:'image/png'}],buffers:[{byteLength:length}],bufferViews:views,accessors}
 const raw=Buffer.from(JSON.stringify(doc)),json=Buffer.concat([raw,Buffer.alloc((4-raw.length%4)%4,32)])
 const word=i=>Buffer.from(Uint32Array.of(i).buffer)
 const glb=Buffer.concat([Buffer.from('glTF'),word(2),word(28+json.length+length),word(json.length),Buffer.from('JSON'),json,word(length),word(0x004e4942),...binary])
 save('Models/'+String(report.id).padStart(2,'0')+'.glb',glb)
}
