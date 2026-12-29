import fs from 'node:fs'
import {createRequire} from 'node:module'
import {Geo} from '../src/geo.mjs'
import {person} from '../src/people.mjs'
import {names,items} from '../src/catalog.mjs'
import {valley} from '../src/valley.mjs'
const sharp=createRequire(import.meta.url)('sharp'),read=p=>fs.readFileSync(p,'utf8'),b64=p=>fs.readFileSync(p).toString('base64')
const world=new Geo();valley(world)
const persons={}
for(let k of Object.keys(names))persons[k]=person(new Geo(k),k)
const scripts=read('../ModularHouse/show.js')
const snippet=(a,b)=>{let i=scripts.indexOf(a),j=scripts.indexOf(b,i);if(i<0||j<0)throw Error(a);return scripts.slice(i,j)}
const library=snippet('const bytes=', 'function download').replace('if(!interior)urls[i]=url;else URL.revokeObjectURL(url)','URL.revokeObjectURL(url)').replace('mat.roughness=1;mat.metalness=1','mat.roughness=1;mat.metalness=1')+snippet('function transition(', 'function update(')
const models=['../ModularHouse/House-1','../ModularHouse/House-2','../LodgeStudy/Lodge'].map((f,i)=>({bin:b64(f+'.glb'),info:JSON.parse(read(i===2?'../LodgeStudy/quality.json':f+'.json')),furniture:b64('../InteriorKit/Interior-'+(i+1)+'.glb')}))
const food={}
for(let path of fs.readdirSync('../Collection/Провизия/Models').filter(f=>f.endsWith('.glb'))){
 const id=parseInt(path),raw=fs.readFileSync('../Collection/Провизия/Models/'+path),len=raw.readUInt32LE(12),j=JSON.parse(raw.subarray(20,20+len))
 const buf=n=>{let v=j.bufferViews[n],offset=len+28+(v.byteOffset||0);return raw.subarray(offset,offset+v.byteLength)}
 const geom=j.meshes[0].primitives[0],arr=n=>buf(j.accessors[n].bufferView).toString('base64')
 if(j.accessors[geom.indices].componentType!==5123||j.accessors[geom.indices].count!==3000)throw Error(path)
 const tex=async(n,w)=>'data:image/jpeg;base64,'+(await sharp(buf(j.images[n].bufferView)).resize(w,w).jpeg({quality:90}).toBuffer()).toString('base64')
 food[id]={label:items[id].name,pos:arr(geom.attributes.POSITION),normal:arr(geom.attributes.NORMAL),uv:arr(geom.attributes.TEXCOORD_0),idx:arr(geom.indices),albedo:await tex(0,512),relief:await tex(1,256),icon:'data:image/webp;base64,'+(await sharp('../mesh/originals/'+id+'.png').resize(104,104,{fit:'contain',background:'#00000000'}).webp().toBuffer()).toString('base64')}
}
const defs={docs:models,people:persons,valleySpec:world,food,names},html=read('page.html').replace('/*LICENSE*/',()=>read('../vendor/LICENSE')).replace('/*CODE*/',()=>[
 'const core=URL.createObjectURL(new Blob(['+JSON.stringify(read('../vendor/three.core.min.js'))+'],{type:"text/javascript"}));const mod='+JSON.stringify(read('../vendor/three.module.min.js'))+';const T=await import(URL.createObjectURL(new Blob([mod.replaceAll("./three.core.min.js",core)],{type:"text/javascript"})));',
 ...Object.entries(defs).map(([k,v])=>'const '+k+'='+JSON.stringify(v)+';'),
 'function generate'+read('../src/scene.mjs').split('export function generate')[1],library,read('game.js')].join('\n'))
fs.writeFileSync('Наследство.html',html)
console.log(Object.keys(food).length,'products',html.length,'bytes')
