import {writeFileSync as save} from 'node:fs'
export function exportScene(label,nodes,png){
 const views=[],accessors=[],binary=[]
 let length=0
 function append(b,target){
  const id=views.push({buffer:0,byteOffset:length,byteLength:b.length,target})-1
  const pad=Buffer.alloc((4-b.length%4)%4);binary.push(b,pad);length+=pad.length+b.length;return id
 }
 let doc={asset:{version:'2.0',generator:'Guild / Three.js r179'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:['Oak and stone','Glass','Lantern'].map((name,i)=>({name,pbrMetallicRoughness:{baseColorTexture:{index:0},baseColorFactor:[1,1,1,i===1?.26:1],metallicFactor:0,roughnessFactor:i===1?.27:.84},...(i===1?{alphaMode:'BLEND',doubleSided:true}:i===2?{emissiveTexture:{index:0},emissiveFactor:[.58,.42,.13]}:{doubleSided:true})})),textures:[{source:0}],images:[],buffers:[],bufferViews:views,accessors}
 for(let {name,center,g,meta} of nodes){
 const idx=accessors.length
 for(let a of [g.attributes.position,g.attributes.normal,g.attributes.uv,g.index]){
 let extra=a===g.attributes.position?{min:g.boundingBox.min.toArray(),max:g.boundingBox.max.toArray()}:{}
 const i=append(Buffer.from(a.array.buffer),a===g.index?34963:34962)
 accessors.push({bufferView:i,count:a.count,type:['','SCALAR','VEC2','VEC3'][a.itemSize],componentType:a===g.index?5123:5126,...extra})
 }
 doc.scenes[0].nodes.push(doc.nodes.length)
 doc.nodes.push({name,mesh:doc.meshes.length,translation:center,extras:meta})
 doc.meshes.push({name,primitives:[{attributes:{POSITION:idx,NORMAL:idx+1,TEXCOORD_0:idx+2},indices:idx+3,material:meta.layer==='glass'?1:name.includes('Lamp')?2:0}]})
 }
 doc.images.push({bufferView:append(png),mimeType:'image/png'});doc.buffers.push({byteLength:length})
 const raw=Buffer.from(JSON.stringify(doc)),json=Buffer.concat([raw,Buffer.alloc((4-raw.length%4)%4,32)])
 const word=i=>Buffer.from(Uint32Array.of(i).buffer)
 const glb=Buffer.concat([Buffer.from('glTF'),word(2),word(28+json.length+length),word(json.length),Buffer.from('JSON'),json,word(length),word(0x004e4942),...binary])
 save(label+'.glb',glb)
 return glb.length
}
