import {readFileSync as read, writeFileSync as save} from 'node:fs'
import {Geo} from '../src/geo.mjs'
import {valley} from '../src/valley.mjs'
import {generate} from '../src/scene.mjs'
const txt=p=>read(p,'utf8'),b64=p=>read(p).toString('base64')
const v=new Geo('Valley');valley(v)
const lodge=txt('../LodgeStudy/page.html')
const loading=lodge.slice(lodge.indexOf('const raw='),lodge.indexOf('const renderer=')).replace('GLB_SOURCE',b64('../LodgeStudy/Lodge.glb'))
const intro=txt('../LodgeStudy/pack.mjs').split(" const js='")[1].split('\n const out=')[0]
const js='const core=URL.createObjectURL(new Blob(['+JSON.stringify(txt('../vendor/three.core.min.js'))+'],{type:"text/javascript"}));const mod='+JSON.stringify(txt('../vendor/three.module.min.js'))+';const T=await import(URL.createObjectURL(new Blob([mod.replaceAll("./three.core.min.js",core)],{type:"text/javascript"})));'
const report=JSON.parse(txt('../LodgeStudy/quality.json'))
if(report.triangles!==25840||report.sections.hall!==1628||report.sections.interior!==1968)throw Error('Recheck ranges for new Lodge.glb')
let offset=0,ranges={}
for(let [key,n] of Object.entries(report.sections)){ranges[key]=offset;offset+=n*3}
const data={ranges,v,texture:'data:image/png;base64,'+b64('fit-uv.png'),pics:['1-front','3-plan','1-inside'].map(n=>'data:image/png;base64,'+b64('Stages/'+n+'.png'))}
const html=txt('fit-template.html').replace('/*APP*/',()=>[js,loading,generate.toString(),'const data='+JSON.stringify(data),txt('fit.js')].join('\n'))+'\n<!--'+txt('../vendor/LICENSE')+'-->'
save('Fit.html',html)
console.log(ranges,html.length)

