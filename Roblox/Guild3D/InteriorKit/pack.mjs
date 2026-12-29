import {layout} from './layout.mjs'
import {readFileSync as file,writeFileSync as save,existsSync} from 'node:fs'
import {createRequire} from 'node:module'
const sharp=createRequire(import.meta.url)('sharp'),text=f=>file(f,'utf8'),b64=f=>file(f).toString('base64')
const report=JSON.parse(text('QA/quality.json'))
const script='const core=URL.createObjectURL(new Blob(['+JSON.stringify(text('../vendor/three.core.min.js'))+'],{type:"text/javascript"}));const mod='+JSON.stringify(text('../vendor/three.module.min.js'))+';const T=await import(URL.createObjectURL(new Blob([mod.replaceAll("./three.core.min.js",core)],{type:"text/javascript"})));'
const data={items:report.items,rooms:report.rooms,glb:{},shell:{},ref:{},houses:{}}
for(let s of [1,2,3]){
 data.shell[s]=layout(s,true)
 let path='../ModularHouse/House-'+s+'.glb'
 if(s<3&&existsSync(path))data.houses[s]=b64(path)
 for(let m of ['inside','plan'])data.ref[s+m]=(await sharp('../InteriorStudy/Stages/'+s+'-'+m+'.png').resize(1080).webp({quality:86}).toBuffer()).toString('base64')
}
for(let o of [...data.items,...data.rooms]){
 data.glb[o.path]=b64(o.path)
 if(!o.id)continue
 let [id,n]=o.id.split('-')
 data.ref[o.id]=(await sharp('../InteriorStudy/Atlas/sheets/'+id+'.png').extract({left:0,top:(n-1)*362,width:1448,height:362}).webp({quality:91}).toBuffer()).toString('base64')
}
data.sky=(await sharp('Valley.png').resize(1440).webp({quality:91}).toBuffer()).toString('base64')
save('Интерьеры.html',text('layout.html').replace('/*DATA*/',()=>script+'\nconst D='+JSON.stringify(data)+';\n'+text('view.js'))+'\n<!--'+text('../vendor/LICENSE')+'-->')

