import {readFileSync as file,writeFileSync as save,existsSync as exists,copyFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
import {createRequire} from 'node:module'
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')
const cards=JSON.parse(file('../mesh/cards.json')),lib=[]
for(let [f,t] of [['Scale.glb','Models/03.glb'],['Scale-BaseColor.png','Maps/03.png']])copyFileSync('../ScaleStudy/'+f,t)
for(let {id,name,cat} of cards){
 let n=String(id).padStart(2,'0')
 if(!exists('Models/'+n+'.glb'))continue
 let stats=id===3?{triangles:984,charts:81}:JSON.parse(file('Models/'+n+'.json'))
 const glb=file('Models/'+n+'.glb')
 let doc=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)))
 if(doc.accessors[3].count/3!==stats.triangles||stats.triangles>1000)throw Error(n)
 const icon='data:image/png;base64,'+file('../mesh/originals/'+id+'.png').toString('base64')
 const image=await loadImage('Art/'+n+'.png'),c=createCanvas(960,Math.round(image.height*960/image.width))
 c.getContext('2d').drawImage(image,0,0,c.width,c.height)
 const art='data:image/jpeg;base64,'+c.toBuffer('image/jpeg',90).toString('base64')
 lib.push({id,name,cat,...stats,brief:file('Specs/'+n+'.md','utf8').split('\n')[2],icon,art,glb:glb.toString('base64')})
}

 const js='const core=URL.createObjectURL(new Blob(['+JSON.stringify(file('../vendor/three.core.min.js','utf8'))+'],{type:"text/javascript"}));const mod='+JSON.stringify(file('../vendor/three.module.min.js','utf8'))+';const T=await import(URL.createObjectURL(new Blob([mod.replaceAll("./three.core.min.js",core)],{type:"text/javascript"})));'

 const out=file('page.html','utf8').replace('/*THREE*/',()=>js).replace('THREE_LICENSE',()=>file('../vendor/LICENSE','utf8')).replace('CATALOG_DATA',()=>JSON.stringify(lib))
 save('Collection.html',out)
 save('quality.json',JSON.stringify(lib.map(({glb,art,icon,...r})=>r),null,2))
 console.log(lib.length,out.length)
