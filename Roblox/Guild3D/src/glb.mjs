import {writeFileSync} from 'node:fs'
// Binary glTF 2.0. Geometry buffers and material bindings are shared within a file.
export function saveGLB(root,path){
 const doc={asset:{version:'2.0',generator:'The Lootkeeper / Three.js r179'},scene:0,scenes:[{nodes:[0]}],nodes:[],meshes:[],materials:[],buffers:[],bufferViews:[],accessors:[]}
 const chunks=[],cache=new Map(),add=(arr,v)=>arr.push(v)-1
 let len=0
 function attr(a,bounds=false){
 const buf=Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength)
 const i=add(doc.bufferViews,{buffer:0,byteOffset:len,byteLength:buf.length})
 const off=(4-buf.length%4)%4
 chunks.push(buf,Buffer.alloc(off));len+=buf.length+off
 return add(doc.accessors,{bufferView:i,componentType:a.itemSize===1?5123:5126,count:a.count,type:a.itemSize===1?'SCALAR':'VEC3',...(bounds?{min:[-.5,-.5,-.5],max:[.5,.5,.5]}:{})})
 }
 function put(g){
 const n={name:g.name,translation:g===root?[0,0,0]:g.position.toArray(),rotation:g===root?[0,0,0,1]:g.quaternion.toArray(),scale:g.scale.toArray()}
 const index=add(doc.nodes,n)
 if(!g.isMesh){const list=g.children.filter(v=>!v.isMesh||v.material.opacity>0);if(list.length)n.children=list.map(put);return index}
 const m=g.material,geo=g.geometry,k=geo.uuid+m.uuid
 if(!cache.has(geo))cache.set(geo,{attributes:{POSITION:attr(geo.attributes.position,true),NORMAL:attr(geo.attributes.normal)},...(geo.index?{indices:attr(geo.index)}:{})})
 if(!cache.has(m))cache.set(m,add(doc.materials,{name:m.name,pbrMetallicRoughness:{baseColorFactor:[...m.color.toArray(),m.opacity],roughnessFactor:m.roughness,metallicFactor:m.metalness},emissiveFactor:m.emissive.toArray(),alphaMode:m.opacity<1?'BLEND':'OPAQUE'}))
 if(!cache.has(k))cache.set(k,add(doc.meshes,{primitives:[{...cache.get(geo),material:cache.get(m)}]}))
 n.mesh=cache.get(k)
 return index
 }
 put(root)
 doc.buffers.push({byteLength:len})
 const js=Buffer.from(JSON.stringify(doc)),str=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)])
 const word=x=>{let b=Buffer.alloc(4);b.writeUInt32LE(x);return b}
 writeFileSync(path,Buffer.concat([Buffer.from('glTF'),word(2),word(28+str.length+len),word(str.length),Buffer.from('JSON'),str,word(len),Buffer.from('BIN\0'),...chunks]))
}
