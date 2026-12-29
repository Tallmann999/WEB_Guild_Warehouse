import * as T from '../vendor/three.module.min.js'
import {defs,PNG} from './geometry.mjs'
import './objects.mjs'
import {bake} from './bake.mjs'
import {layout} from './layout.mjs'
import fs from 'node:fs'
import {createRequire} from 'node:module'
const req=createRequire(import.meta.url),validator=req('./QA/audit/node_modules/gltf-validator')
const sharp=req('sharp')
const report={items:[],rooms:[],audit:[]}
const {min,max}=Math
function encode(entries,path){
 let arr=[...new Set(entries.map(c=>c.id))].map(id=>defs[id]).sort((a,b)=>b.tex-a.tex)
 let pixels=arr.reduce((s,c)=>s+c.tex**2,0),n=2**Math.ceil(Math.log2(Math.sqrt(pixels)))
 let base=new PNG({width:n,height:n}),mr=new PNG({width:n,height:n}),offset=0
 let j={asset:{version:'2.0',generator:'Guild InteriorKit · Three.js r179'},scene:0,scenes:[{nodes:entries.map((_,i)=>i)}],nodes:[],meshes:[],materials:[{name:'Guild',pbrMetallicRoughness:{baseColorTexture:{index:0},metallicRoughnessTexture:{index:1}}}],textures:[{source:0},{source:1}],images:[],accessors:[],bufferViews:[],buffers:[]}
 let binary=[],len=0
 function block(data,target){
 let v={buffer:0,byteOffset:len,byteLength:data.length,target};len+=data.length
 binary.push(data);if(len%4){binary.push(Buffer.alloc(4-len%4));len+=4-len%4}
 return j.bufferViews.push(v)-1
 }
 function accessor(a,size,index=false,pos=false){
 let bytes=index?new Uint16Array(a):new Float32Array(a)
 let info={componentType:index?5123:5126,type:['','SCALAR','VEC2','VEC3'][size],count:a.length/size,bufferView:block(Buffer.from(bytes.buffer),index?34963:34962)}
 if(pos){let box=new T.Box3().setFromArray(bytes);info.min=box.min.toArray();info.max=box.max.toArray()}
 return j.accessors.push(info)-1
 }
 // Morton order for disjoint power-of-two squares
 for(let o of arr){
 let {tex,geo:{xyz,ns,uv,ix}}=o,x=0,y=0
 for(let i=0;i<13;i++){x|=((offset>>2*i)&1)<<i;y|=((offset>>(2*i+1))&1)<<i}
 if(x+tex>n||y+tex>n)throw Error(o.name+' atlas')
 PNG.bitblt(o.base,base,0,0,tex,tex,x,y);PNG.bitblt(o.orm,mr,0,0,tex,tex,x,y);offset+=tex**2
 let uvs=uv.map((v,i)=>((i%2?y:x)+v*tex)/n)
 if(uvs.some(c=>c<0||c>1))throw Error('UV '+o.name)
 j.meshes.push({name:o.name,extras:{sheet:o.id,region:[x,y,tex,n],islands:o.islands},primitives:[{attributes:{POSITION:accessor(xyz,3,false,true),NORMAL:accessor(ns,3),TEXCOORD_0:accessor(uvs,2)},indices:accessor(ix,1,true),material:0}]})
 }
 for(let e of entries){
 let q=new T.Quaternion().setFromEuler(new T.Euler(...e.rot,'YXZ'))
 j.nodes.push({name:e.key,mesh:arr.indexOf(defs[e.id]),translation:e.pos,rotation:q.toArray(),scale:e.scale})
 }
 for(let p of [base,mr])j.images.push({mimeType:'image/png',bufferView:block(PNG.sync.write(p,{colorType:2,deflateLevel:5}))})
 j.buffers.push({byteLength:len})
 let json=Buffer.from(JSON.stringify(j));if(json.length%4)json=Buffer.concat([json,Buffer.alloc(4-json.length%4,32)])
 let buf=Buffer.concat([Buffer.alloc(20),json,Buffer.alloc(8),...binary])
 for(let [i,val] of [0x46546c67,2,buf.length,json.length,0x4e4f534a].entries())buf.writeUInt32LE(val,4*i)
 buf.writeUInt32LE(len,20+json.length);buf.writeUInt32LE(0x004e4942,24+json.length)
 fs.writeFileSync(path,buf)
 return {path,bytes:buf.length,atlas:n,instances:entries.length,unique:arr.length,triangles:entries.reduce((s,e)=>s+defs[e.id].tri,0),uniqueTriangles:arr.reduce((s,o)=>s+o.tri,0)}
}
async function audit(path){
 let z=await validator.validateBytes(new Uint8Array(fs.readFileSync(path)),{uri:path,maxIssues:32})
 report.audit.push({path,errors:z.issues.numErrors,warnings:z.issues.numWarnings,messages:z.issues.messages})
 if(z.issues.numErrors)throw Error(path+JSON.stringify(z.issues.messages.slice(0,2)))
}
for(let o of Object.values(defs)){
 if(o.tri>500)throw Error(o.name)
 bake(o)
 let path='Items/'+o.name+'.glb',out=encode([{id:o.id,key:o.name,pos:[0,0,0],rot:[0,0,0],scale:[1,1,1]}],path)
 let {id,title,tri,tex,name,slot,stages,islands,note,action,ext}=o
 report.items.push({id,title,tri,tex,name,slot,stages,islands,note,action,ext,...out})
 await audit(path)
}
for(let i=1;i<=3;i++){
 let data=layout(i),path='Interior-'+i+'.glb'
 let stats=encode(data,path);report.rooms.push(stats)
 await audit(path);console.log(stats)
 fs.writeFileSync('Placement-'+i+'.json',JSON.stringify(data,null,2))
 if(stats.triangles>12000)throw Error('stage budget')
}
fs.writeFileSync('QA/quality.json',JSON.stringify(report,null,2))
console.log(report.items.length,report.audit.reduce((s,a)=>s+a.warnings,0),'warnings')

