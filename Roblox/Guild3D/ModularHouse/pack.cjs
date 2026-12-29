const fs=require('fs'),read=(p)=>fs.readFileSync(p,'utf8'),b64=p=>fs.readFileSync(p).toString('base64')
const js='const core=URL.createObjectURL(new Blob(['+JSON.stringify(read('../vendor/three.core.min.js'))+'],{type:"text/javascript"}));const mod='+JSON.stringify(read('../vendor/three.module.min.js'))+';const T=await import(URL.createObjectURL(new Blob([mod.replaceAll("./three.core.min.js",core)],{type:"text/javascript"})));'
const docs=['House-1','House-2','../LodgeStudy/Lodge'].map((f,i)=>({bin:b64(f+'.glb'),uv:b64(f+'-UV.png'),info:JSON.parse(read(i===2?'../LodgeStudy/quality.json':f+'.json'))}))
const html=read('template.html').replace('/*CODE*/',()=>js+'\nconst docs='+JSON.stringify(docs)+'\nconst kitData='+JSON.stringify([1,2,3].map(n=>{let p='../InteriorKit/Interior-'+n+'.glb';return fs.existsSync(p)?b64(p):null}))+'\n'+read('show.js')).replace('/*LICENSE*/',()=>read('../vendor/LICENSE'))
fs.writeFileSync('Дома.html',html)

