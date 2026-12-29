import {readFileSync as file,writeFileSync as save,existsSync} from 'node:fs'
import {zstdCompressSync} from 'node:zlib'
function word(n){const b=Buffer.alloc(4);b.writeUInt32LE(n);return b}
function pad(buf){return Buffer.concat([buf,Buffer.alloc((4-buf.length%4)%4,32)])}
export function geometry(i){
 const a=JSON.parse(file('mesh/built/'+i+'.json'))
 const {v,f}=a.render||a
 const png=i<84?file('mesh/built/'+i+'.png'):null
 let data=Buffer.alloc(8+v.length*13+f.length*6)
 data.writeUInt16LE(v.length,0);data.writeUInt16LE(f.length,2)
 if(png){data.writeUInt16LE(png.readUInt32BE(16),4);data.writeUInt16LE(png.readUInt32BE(20),6)}
 let loc=8
 for(const x of v){
 for(const n of x.slice(0,3)){data.writeInt16LE(Math.round(n*10000),loc);loc+=2}
 for(const c of x.slice(3,6))data[loc++]=c
 for(const u of x.slice(6,8)){data.writeUInt16LE(Math.round(u*65535),loc);loc+=2}
 }
 for(const tri of f)for(let k of tri){data.writeUInt16LE(k,loc);loc+=2}
 let px=png?file('mesh/built/'+i+'.pixels'):Buffer.alloc(0)
 let encoded=zstdCompressSync(Buffer.concat([data,px])).toString('base64')
 const t={v:v,f:f.flat(),p:png?png.toString('base64'):null}
 return {encoded,t,glb:()=>{
 let views=[],accessors=[],chunks=[],attributes={},length=0
 function append(buf){const k=views.length;views.push({buffer:0,byteOffset:length,byteLength:buf.length});chunks.push(pad(buf));length+=chunks.at(-1).length;return k}
 function attr(key,rows,type='VEC3'){
 let a={bufferView:append(Buffer.from(Float32Array.from(rows.flat()).buffer)),count:v.length,type,componentType:5126}
 if(key==='POSITION'){
 a.min=[0,1,2].map(n=>Math.min(...rows.map(r=>r[n])))
 a.max=[0,1,2].map(n=>Math.max(...rows.map(r=>r[n])))
 }
 attributes[key]=accessors.push(a)-1
 }
 attr('POSITION',v.map(x=>x.slice(0,3)));attr('NORMAL',v.map(x=>x.slice(-3)))
 if(png)attr('TEXCOORD_0',v.map(x=>x.slice(6,8)),'VEC2')
 else attr('COLOR_0',v.map(x=>x.slice(3,6).map(c=>(c/255)**2.2)))
 const indices=accessors.push({bufferView:append(Buffer.from(Uint16Array.from(t.f).buffer)),count:t.f.length,type:'SCALAR',componentType:5123})-1
 const extra=png?{textures:[{source:0}],images:[{bufferView:append(png),mimeType:'image/png'}]}:{}
 let doc={asset:{version:'2.0',generator:'Blender MCP / The Lootkeeper'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:'I'+i,mesh:0}],meshes:[{primitives:[{attributes,indices,material:0}]}],materials:[{pbrMetallicRoughness:{metallicFactor:.03,roughnessFactor:.72,...(png?{baseColorTexture:{index:0}}:{})}}],buffers:[{byteLength:length}],bufferViews:views,accessors,...extra}
 let j=pad(Buffer.from(JSON.stringify(doc)))
 save('dist/models/I'+i+'.glb',Buffer.concat([Buffer.from('glTF'),word(2),word(28+j.length+length),word(j.length),Buffer.from('JSON'),j,word(length),Buffer.from('BIN\0'),...chunks]))
 }}
}
