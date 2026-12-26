// Check the local payloads, UV stream, and the XML hand-off before opening Studio.
const {readFileSync:read}=require('node:fs')
const {zstdDecompressSync:inflate}=require('node:zlib')
const assert=require('node:assert/strict')
const {layout,blocks}=require('../Heritage/Materials/maps.json')
const {list,data}=require('./bundle.json')
const place=read(process.argv[2]||'Lootkeeper-84-Play.rbxlx','utf8')
let total=0,mats={},icons=0
const scripts=[...place.matchAll(/<ProtectedString name="Source">([\s\S]*?)<\/ProtectedString>/g)].map(m=>{
 const raw=m[1]
 // Studio serializes short scripts with escaped UTF-8 bytes.
 if(raw.startsWith('<![CDATA['))return raw.slice(9,-3).trim()
 const xml=raw.replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(+n)).replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&apos;',"'").replaceAll('&amp;','&')
 return Buffer.from(xml,'latin1').toString('utf8').trim()
})
// Layout and SurfaceMaps contain the runtime UV/material references, independently
// of the binary blobs. A stale table must also fail the place check.
function lua(x){
 if(Array.isArray(x))return '{'+x.map(lua).join(',')+'}'
 if(typeof x==='object')return '{'+Object.entries(x).map(([k,v])=>'['+JSON.stringify(k)+']='+lua(v)).join(',')+'}'
 return JSON.stringify(x)
}
assert(scripts.includes('return '+lua(list)),'Layout mismatched')
assert(scripts.includes('return '+lua(layout)),'SurfaceMaps mismatched')
assert(scripts.includes(read('Rig.luau','utf8').trim()),'Rig mismatched')
assert(scripts.some(s=>s.includes('Коготь зверя')))
for(const x of ['Atlas','Foley','Orders','Chests','Client','Rules','Parcel','Server']){
 const s=read(x+'.luau','utf8')
 assert(scripts.includes(s.trim()),x+' mismatched')
}
const encoded=new Set([...place.matchAll(/<string name="Value">([A-Za-z0-9+/=]+)<\/string>/g)].map(m=>m[1]))
for(const block of Object.values({...data,...blocks})){
 for(let i=0;i<block.length;i+=149000)assert(encoded.has(block.slice(i,i+149000)),'Missing block in exported place')
}
const raw=k=>inflate(Buffer.from(data[k]||blocks[k],'base64'))
for(const [mat,spec] of Object.entries(layout)){
 for(const [kind,{width,block}] of Object.entries(spec)){
  assert.equal(raw(block).length,width*width*9/4)
  const png=read('../Heritage/Materials/HD/'+mat+'-'+kind.replace('Map','')+'.png')
  assert.equal(png.readUInt32BE(16),1920);assert.equal(png.readUInt32BE(20),1080)
 }
}
for(const [key,{size,parts}] of Object.entries(list)){
 assert.equal(raw(key+'Tex').length,size*size*4)
 if(key.startsWith('I')){assert(size>=512);icons++}
 if(key.startsWith('K')) {
  for(const name of ['Bag','Parcel'])assert.equal(parts.filter(p=>p.name===name).length,1)
  assert(!parts.some(p=>/^Bin/.test(p.name)))
 }
 for(let p of parts){
  total++
  const b=raw(p.key),v=b.readUInt16LE(0),f=b.readUInt16LE(2)
  assert.equal(b.length,4+24*v+f*6)
  assert(f>0&&f<=20000)
  for(let i=0;i<v;i++)for(let j of [0,4,8,16,20])assert(Number.isFinite(b.readFloatLE(4+i*24+j)))
  for(let i=4+24*v;i<b.length;i+=2)assert(b.readUInt16LE(i)<v)
  if(p.mat){assert(layout[p.mat]);mats[p.mat]=(mats[p.mat]||0)+1}
 }
}
assert.equal(icons,84)
const manifest=require('./manifest.json')
const crypto=require('node:crypto')
const rows=require('../Review/inventory.json').filter(x=>/^item\d+$/.test(x.id)).sort((a,b)=>a.num-b.num)
assert.equal(manifest.length,84+9)
assert.equal(new Set(manifest.map(r=>r.key)).size,manifest.length)
let buyers=0,meshes=0,triangles=0,detailMaps=0
for(const {key,file,sha256,triangles:expected} of manifest){
 const {parts,detail}=list[key]
 const hash=crypto.createHash('sha256').update(read(file)).digest('hex')
 assert.equal(hash,sha256,file)
 if(key.startsWith('I')){
  assert.equal(file,'../'+rows[Number(key.slice(1))].file)
  assert.equal(parts.length,1)
  assert.equal(expected,({I3:984,I24:940})[key]??1000)
  if(detail){
   assert.equal(raw(key+'Normal').length,detail**2*4)
   assert.equal(raw(key+'Rough').length,detail**2*4)
   detailMaps++
  }
  triangles+=expected
 }else{
  if(key.startsWith('C'))buyers++
  const live=new Set(['HumanoidRootPart'])
  assert.equal(parts.length,15)
  for(const p of parts){
   assert(live.has(p.parent)&&!live.has(p.name))
   assert.equal(p.pivot.length,3)
   assert(p.pivot.every(Number.isFinite))
   live.add(p.name)
   meshes++
  }
  assert(live.has('Head')&&live.has('RightFoot')&&live.has('LeftFoot'))
  const floor=Math.min(...parts.map(p=>p.center[1]-p.sz[1]*.5))
  assert(Math.abs(floor)<.02,key+' floor '+floor)
 }
 assert.equal(parts.reduce((sum,p)=>sum+raw(p.key).readUInt16LE(2),0),expected)
}
assert.equal(buyers,8);assert.equal(meshes,9*15);assert.equal(detailMaps,82)
console.log({buyers,meshes,triangles,detailMaps})
assert.equal(Object.keys(mats).length,7)
console.log({total,icons,mats,mb:(place.length/1e6).toFixed(1)})