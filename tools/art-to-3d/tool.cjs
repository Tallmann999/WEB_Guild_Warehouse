'use strict'
const fs=require('node:fs'),path=require('node:path')
const {plan,root,input}=require('./plan.cjs')
const {brief,readSpec}=require('./lib/brief.cjs')
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const [command='plan',file=require('./plan.cjs').defaultManifest,id,source]=process.argv.slice(2)
async function main(){
 const batch=read(input(file)),{jobs}=plan(file,id)
 const out=path.join(root,'art',batch.id)
 const folder=batch.recipeDir||batch.id
 if(!/^[a-z][a-z0-9-]*$/.test(folder))throw Error('Use a recipe directory under tools/art-to-3d')
 const recipes=path.join(__dirname,folder)
 if(command==='plan'){
  await require('./lib/focus.cjs').focus(batch.id,jobs)
  return console.log(JSON.stringify(jobs,null,2))
 }
 if(command==='import')return require('./lib/import.cjs')(file,id,source)
 if(command==='draft')return require('./lib/draft.cjs').draft(out,batch,jobs,id)
 if(!['brief','build','check','pack'].includes(command))throw Error('Commands: plan import draft brief build check pack')
 if(id && command==='pack')throw Error('Pack the complete batch')
 const report={}
 const prompts=['# Image Generation · '+batch.title]
 for(const job of jobs){
  const asset=batch.assets.find(a=>a.id===job.id)
  const base=path.join(out,job.id),file=base+'.md'
  const sharp=require('./lib/deps.cjs').dep('sharp')
  const meta=await sharp(base+'.png').metadata()
  if(meta.width!==job.sheetSize||meta.height!==job.sheetSize)throw Error('Wrong sheet size '+base)
  if(command==='brief'){
   const design=read(path.join(recipes,'design.json'))[job.id]
   fs.writeFileSync(file,brief(job,design,asset,batch))
   console.log('Spec',file)
   continue
  }
  const spec=readSpec(file)
  if(spec.id!==job.id||!(spec.limit>0 && spec.limit<=job.triangleLimit)||!(spec.scale>0))throw Error('Invalid spec '+file)
  let bytes
  if(command==='build'){
   const ctx=await require('./lib/mesh.cjs').studio(spec,base+'.png')
   await require(path.join(recipes,job.id+'.cjs'))(ctx)
   bytes=await ctx.bake()
  } else bytes=fs.readFileSync(base+'.glb')
  report[job.id]=await require('./lib/check.cjs')(bytes,spec,job)
  if(command==='build')fs.writeFileSync(base+'.glb',bytes)
  prompts.push('## '+job.name,job.references.join(' · '),job.prompt)
 }
 if(command==='brief')return
 console.table(report)
 if(!id){
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n')
  fs.writeFileSync(path.join(out,'prompts.md'),prompts.join('\n\n')+'\n')
  if(['build','pack'].includes(command))require('./lib/pack.cjs')(out,batch,jobs,report)
 }
}
main().catch(e=>{console.error(e);process.exitCode=1})
