const fs=require('fs'),assert=require('node:assert/strict'),validator=require('../QA/audit/node_modules/gltf-validator')
const read=p=>JSON.parse(fs.readFileSync(p,'utf8')),write=(p,o)=>fs.writeFileSync(p,JSON.stringify(o,null,2))
function source(file){
 let b=fs.readFileSync(file),l=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,l+20))
 const buf=i=>{let a=j.bufferViews[i],p=l+28+(a.byteOffset||0);return b.subarray(p,p+a.byteLength)}
 return {j,buf}
}
let audit=[]
async function save(file,sources){
 let out={asset:{version:'2.0',generator:'Guild / ClientBridge'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:[],images:[],textures:[],bufferViews:[],buffers:[],accessors:[]}
 let chunks=[],size=0,triangles=0
 function block(b,target){
 let v={buffer:0,byteOffset:size,byteLength:b.length,target}
 chunks.push(b);size+=b.length
 if(size%4){chunks.push(Buffer.alloc(4-size%4));size+=4-size%4}
 return out.bufferViews.push(v)-1
 }
 function accessor(a,buf,start,count){
 let width=({5123:2,5125:4,5126:4})[a.componentType]
 let data=buf(a.bufferView)
 if(start!==undefined)data=data.subarray(start*width,(start+count)*width)
 let copy={...a,count:count??a.count,bufferView:block(data,a.type==='SCALAR'?34963:34962)}
 if(start!==undefined){delete copy.min;delete copy.max}
 return out.accessors.push(copy)-1
 }
 for(let {src:{j,buf},accept=()=>true,lodge=false,role} of sources){
 let im=out.images.length,tx=out.textures.length,mat=out.materials.length
 for(let a of j.images)out.images.push({...a,bufferView:block(buf(a.bufferView))})
 for(let a of j.textures)out.textures.push({...a,source:a.source+im})
 for(let a of j.materials){
 let clone=structuredClone(a)
 for(let t of [clone.pbrMetallicRoughness.baseColorTexture,clone.pbrMetallicRoughness.metallicRoughnessTexture,clone.emissiveTexture])if(t)t.index+=tx
 out.materials.push(clone)
 }
 let attrs=new Map(),meshes=new Map()
 function add(n,key,start,count){
 let m=j.meshes[n.mesh],p=m.primitives[0]
 if(!meshes.has(key)){
 let attributes={}
 for(let [k,i] of Object.entries(p.attributes)){if(!attrs.has(i))attrs.set(i,accessor(j.accessors[i],buf));attributes[k]=attrs.get(i)}
 let indices=accessor(j.accessors[p.indices],buf,start,count)
 let id=out.meshes.push({...m,name:lodge?n.name:m.name,primitives:[{...p,attributes,indices,material:mat+p.material}]})-1
 meshes.set(key,id)
 }
 triangles+=(count??j.accessors[p.indices].count)/3
 out.scenes[0].nodes.push(out.nodes.length)
 out.nodes.push({...n,mesh:meshes.get(key),extras:{...n.extras,role}})
 }
 if(!lodge){for(let n of j.nodes)if(accept(n.name))add(n,n.mesh)}
 else{
 let first=0
 for(let [key,c] of Object.entries(read('../../LodgeStudy/quality.json').sections)){
 let k=c*3,offset=first
 first+=k
 if(key==='hall')k=36
 if(key==='interior'){offset+=k-324;k=324}
 let layer=['roof','dormers','chimney','interior'].includes(key)?'roof':key==='hall'||key==='base'?'floor':'wall'
 add({mesh:0,name:'Lodge.'+key,translation:[0,-62.8/13,-180/13],extras:{layer}},key,offset,k)
 }
 assert.equal(first,j.accessors[j.meshes[0].primitives[0].indices].count)
 }
 }
 assert.equal(out.nodes.length,new Set(out.nodes.map(n=>n.name)).size)
 out.buffers.push({byteLength:size})
 let js=Buffer.from(JSON.stringify(out));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,32)])
 let data=Buffer.concat([Buffer.alloc(20),js,Buffer.alloc(8),...chunks])
 ;[0x46546c67,2,data.length,js.length,0x4e4f534a].forEach((v,i)=>data.writeUInt32LE(v,4*i))
 data.writeUInt32LE(size,20+js.length);data.writeUInt32LE(0x004e4942,24+js.length)
 let result=await validator.validateBytes(new Uint8Array(data),{uri:file,maxIssues:8})
 let info={file,nodes:out.nodes.length,triangles,bytes:data.length,errors:result.issues.numErrors,warnings:result.issues.numWarnings}
 console.log(info);if(info.errors||info.warnings)throw Error(JSON.stringify(result.issues))
 fs.writeFileSync(file,data);audit.push(info)
}
let dynamic=name=>/\.Item$|^Counter\.Bag$|^Bench\.(Scroll|Herb|Gem|Knife|Mushroom|Pack)$|^Pack\.Seal$/.test(name)
async function run(){
 const common=read('../Placement-1.json')
 let points=common.filter(e=>dynamic(e.key)||/^Rack\.Bin\d+$/.test(e.key))
 let anchors={units:'stud',origin:'threshold',up:'+Y',inside:'-Z',placements:points,
 work:[9.20,3.11,-18.80,13.30,3.11,-8.20],
 slots:Array.from({length:6},(_,j)=>[j<3?10.1:12.26,3.21,-16.98+(j%3)*3.47]),
 slotsMaxXZ:[1.62,1.62],bins:points.filter(e=>/^Rack\.Bin\d+$/.test(e.key)).map(e=>({id:e.key,center:[14.44,e.pos[1]+.88,e.pos[2]],open:[-.34,0,0]})),
 station:{player:[5.6,0,-13.6],visitor:[3,0,-5.7],waiting:[.5,0,-2.5],dropoff:[6.75,3.11,-9.5]}}
 write('anchors.json',anchors)
 for(let s=1;s<=3;s++){
 let src=source('../Interior-'+s+'.glb')
 let table=read('../Placement-'+s+'.json')
 for(let p of points)assert.deepEqual(table.find(t=>t.key===p.key),p)
 let kit={src,accept:n=>!dynamic(n),role:'furniture'}
 await save('Interior-'+s+'.glb',[kit])
 let house={src:source(s===3?'../../LodgeStudy/Lodge.glb':'../../ModularHouse/House-'+s+'.glb'),lodge:s===3,role:'building'}
 await save('Shop-'+s+'.glb',[house,kit])
 }
 write('validation.json',audit)
}
run().catch(e=>{console.error(e);process.exitCode=1})

