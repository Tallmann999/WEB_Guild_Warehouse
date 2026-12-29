'use strict'
const fs=require('node:fs'),path=require('node:path')
const {analyze,atlas}=require('./silhouettes.cjs')
const {reconstruct,project}=require('./hull.cjs')
const {T,Model}=require('./mesh.cjs')
const check=require('./check.cjs')
const {crop}=require('./focus.cjs')

function texturedMesh(mesh,views,texture,spec){
 const {points,indices,size,shape}=mesh
 const model=new Model(spec),g=model.geometry(0)
 const vertices=points.map(([x,y,z])=>new T.Vector3((x-.5)*size[0],y*size[1],(z-.5)*size[2]))
 const mapped=new Map()
 model.materials.push({name:spec.id,pbrMetallicRoughness:{
  baseColorTexture:model.texture('Projections',texture),roughnessFactor:.94,metallicFactor:0
 }})
 function vertex(k,i){
  const key=k*6+i
  if(!mapped.has(key)){
   const uv=views[i].uv(...project(i,points[k]))
   mapped.set(key,g.vertex(vertices[k].toArray(),uv))
  }
  return mapped.get(key)
 }
 g.section(shape)
 for(let j=0;j<indices.length;j+=3){
  const ids=indices.slice(j,j+3)
  const [a,b,c]=ids.map(k=>vertices[k])
  const {x,y,z}=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a))
  // Favour a continuous front graphic. A ring's shoulders use the side
  // painting because the lid can obscure them in the top projection.
  const bias=shape==='round' ? .13 : .9
  const weights=[z*1.14,-z*1.1,x,-x,y*bias,-y*bias]
  const face=weights.indexOf(Math.max(...weights))
  g.tri(...ids.map(k=>vertex(k,face)))
 }
 return model.save()
}

async function generate(file,job,asset){
 const options=asset.draft||{}
 const {views,bg,flipped}=await analyze(file,job,asset)
 const mesh=await reconstruct(views,job.triangleLimit,options)
 const {texture,maps}=await atlas(mesh,views,Math.min(job.sheetSize,2048))
 const spec={id:job.id,limit:job.triangleLimit,scale:1,clips:[]}
 const bytes=texturedMesh(mesh,views,texture,spec)
 // A draft is intentionally static. The original clip contract is enforced
 // unchanged by build/check, never satisfied by an empty animation.
 const result=await check(bytes,spec,{...job,clips:[]})
 const projections=views.map((view,i)=>({name:job.views[i],box:view.box,iou:maps[i].iou}))
 const report={...result,shape:mesh.shape,size:mesh.size,background:bg,projections,
  flipBottom:flipped,swapSides:options.swapSides||false,requestedClips:job.clips}
 return {bytes,report,spec,previews:views.map(v=>v.preview)}
}

function notes(job,report,reference){
 const {projections,shape,size,triangles,requestedClips}=report
 return [
  '# '+job.name+' · черновик',
  '[Модель]('+job.id+'.glb) · [Сравнить](index.html#'+job.id+') · [Лист]('+reference+')',
  'Метод — '+(shape==='round'?'эллиптические сечения по профилям':'пересечение силуэтов')+
    '. Размер X × Y × Z — '+size.join(' × ')+'. Сетка — '+triangles+' из '+job.triangleLimit+' треугольников.',
  'Модель статична. '+(requestedClips.length?'Для финального рецепта нужны клипы '+requestedClips.join(', ')+'. ':'')+
    'Проверьте стыки текстур, скрытые углубления и тонкие детали.'+
    (report.flipBottom?' Для совмещения вид снизу отражён по вертикали.':'')+
    (report.swapSides?' Боковые виды поменяны местами.':''),
  '| Ракурс | Область на PNG, x, y, ширина, высота | Совпадение силуэта |',
  '| --- | --- | ---: |',
  ...projections.map(v=>'| '+v.name+' | '+v.box.join(', ')+' | '+v.iou+'% |'),
  '',
  'Сравнение на сетке 256 × 256 после вписывания каждого вида в единичный квадрат. '+
    'IoU равен отношению площади пересечения силуэтов к площади их объединения. Он не оценивает цвета, масштаб и внутренние детали.'
 ].map((text,i)=>i<4?text+'\n':text).join('\n')+'\n'
}

async function draft(out,batch,jobs,selected){
 const dir=path.join(out,'draft',selected||'')
 const results={},models={},report={}
 for(const job of jobs){
  const file=path.join(out,job.id+'.png'),asset=batch.assets.find(a=>a.id===job.id)
  const reference=path.relative(dir,file).replaceAll('\\','/')
  try{
   const mockup=await crop(job)
   const result=await generate(file,job,asset)
   report[job.id]=result.report
   models[job.id]={spec:result.spec,previews:result.previews,reference,
    mockup:mockup?'data:image/png;base64,'+mockup.toString('base64'):undefined}
   results[job.id]={bytes:result.bytes,notes:notes(job,result.report,reference)}
  }catch(e){throw Error(job.id+': '+e.message,{cause:e})}
 }
 fs.mkdirSync(dir,{recursive:true})
 for(const [id,result] of Object.entries(results)){
  fs.writeFileSync(path.join(dir,id+'.glb'),result.bytes)
  fs.writeFileSync(path.join(dir,id+'.md'),result.notes)
 }
 fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify(report,null,2)+'\n')
 require('./pack.cjs')(dir,batch,jobs,report,models)
 console.table(Object.entries(report).map(([id,r])=>({id,shape:r.shape,triangles:r.triangles,bytes:r.bytes,
  'min IoU %':Math.min(...r.projections.map(p=>p.iou)),errors:r.errors,warnings:r.warnings})))
 console.log('Static drafts:',path.join(dir,'index.html'))
}
module.exports={generate,draft}
