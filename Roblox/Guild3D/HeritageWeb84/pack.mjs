import fs from 'node:fs'
import {createRequire} from 'node:module'
import {Geo} from '../src/geo.mjs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
import {items} from '../src/catalog.mjs'
import {valley} from '../src/valley.mjs'
const sharp=createRequire(import.meta.url)('sharp'),read=p=>fs.readFileSync(p,'utf8'),b64=p=>fs.readFileSync(p).toString('base64')
const world=new Geo();valley(world)
const scripts=read('../ModularHouse/show.js')
const snippet=(a,b)=>{let i=scripts.indexOf(a),j=scripts.indexOf(b,i);if(i<0||j<0)throw Error(a);return scripts.slice(i,j)}
const library=snippet('const bytes=', 'function download').replace('if(!interior)urls[i]=url;else URL.revokeObjectURL(url)','URL.revokeObjectURL(url)').replace('mat.roughness=1;mat.metalness=1','mat.roughness=1;mat.metalness=1')+snippet('function transition(', 'function update(')
const models=['../ModularHouse/House-1','../ModularHouse/House-2','../LodgeStudy/Lodge'].map((f,i)=>({bin:b64(f+'.glb'),info:JSON.parse(read(i===2?'../LodgeStudy/quality.json':f+'.json')),furniture:b64('../InteriorKit/Interior-'+(i+1)+'.glb')}))

// Use Review's live models. The two prototypes have their own primitive counts
// and contain only a base colour map. Never assume that id 0 is an empty slot.
const inventory=JSON.parse(read('../Review/inventory.json')).filter(r=>r.id==='item'+r.num).sort((a,b)=>a.num-b.num)
const cache=path.join(process.env.TMP,'play84','items')
fs.mkdirSync(cache,{recursive:true})
fs.mkdirSync('QA',{recursive:true})
const stock={},stats=[]
async function item(row){
 const id=row.num,raw=fs.readFileSync('../'+row.file),icon=fs.readFileSync('../mesh/originals/'+id+'.png')
 const digest=createHash('sha256').update('v2').update(raw).update(icon).digest('hex')
 const tmp=path.join(cache,digest+'.json')
 const len=raw.readUInt32LE(12),j=JSON.parse(raw.subarray(20,20+len))
 const buf=n=>{let v=j.bufferViews[n],offset=len+28+(v.byteOffset||0);return raw.subarray(offset,offset+v.byteLength)}
 const geom=j.meshes[0].primitives[0],arr=n=>{
  const a=j.accessors[n],offset=a.byteOffset||0,v=j.bufferViews[a.bufferView]
  if(v.byteStride||![5126,5123].includes(a.componentType))throw Error('Accessor '+id)
  const size=({VEC3:3,VEC2:2,SCALAR:1})[a.type]*(a.componentType===5123?2:4)
  return buf(a.bufferView).subarray(offset,offset+size*a.count).toString('base64')
 }
 const m=j.materials[geom.material],p=m.pbrMetallicRoughness,triangles=j.accessors[geom.indices].count/3
 if(j.accessors[geom.indices].componentType!==5123||triangles!==({3:984,24:940}[id]??1000)||items[id].name!==row.title)throw Error(row.file)
 const tex=async(ref,w)=>ref?'data:image/webp;base64,'+(await sharp(buf(j.images[j.textures[ref.index].source].bufferView)).resize(w,w).webp({quality:w===640?90:84}).toBuffer()).toString('base64'):null
 let data
 if(fs.existsSync(tmp))data=JSON.parse(read(tmp))
 else {
  data={pos:arr(geom.attributes.POSITION),normal:arr(geom.attributes.NORMAL),uv:arr(geom.attributes.TEXCOORD_0),idx:arr(geom.indices),albedo:await tex(p.baseColorTexture,640),relief:await tex(m.normalTexture,320),surface:await tex(p.metallicRoughnessTexture,160),icon:'data:image/webp;base64,'+(await sharp(icon).resize(144,144,{fit:'contain',background:'#00000000'}).webp({quality:90}).toBuffer()).toString('base64')}
  fs.writeFileSync(tmp,JSON.stringify(data))
 }
 stock[id]={...data,label:row.title,cat:items[id].cat,pose:row.camera||[-.26,.15]}
 stats[id]={id,file:row.file,triangles,sourceBytes:raw.length,packedBytes:JSON.stringify(stock[id]).length}
}
if(inventory.length!==84||inventory.some((r,i)=>r.num!==i))throw Error('84 items expected')
const queue=inventory.slice()
await Promise.all(Array.from({length:4},async()=>{while(queue.length)await item(queue.shift())}))
fs.writeFileSync('QA/Models.json',JSON.stringify(stats,null,2))
console.log('Models',stats.length,'triangles',stats.reduce((n,r)=>n+r.triangles,0))
if(process.argv.includes('--items'))process.exit(0)
const castData=JSON.parse(read('Cast/cast.json'))
castData.push(JSON.parse(read('Cast/Finn.json')))
if(castData.length!==9)throw Error('Expected 8 customers and Finn')
const defs={docs:models,valleySpec:world,stock,castData},html=read('page.html').replace('/*LICENSE*/',()=>read('../vendor/LICENSE')).replace('/*CODE*/',()=>[
 'const core=URL.createObjectURL(new Blob(['+JSON.stringify(read('../vendor/three.core.min.js'))+'],{type:"text/javascript"}));const mod='+JSON.stringify(read('../vendor/three.module.min.js'))+';const T=await import(URL.createObjectURL(new Blob([mod.replaceAll("./three.core.min.js",core)],{type:"text/javascript"})));',
 ...Object.entries(defs).map(([k,v])=>'const '+k+'='+JSON.stringify(v)+';'),
 'function generate'+read('../src/scene.mjs').split('export function generate')[1],library,read('Cast/cast.js'),read('gold.js'),read('rules.js'),read('game.js')].join('\n'))
fs.writeFileSync('Наследство — 84 находки.html',html)
console.log(Object.keys(stock).length,'products',html.length,'bytes')

