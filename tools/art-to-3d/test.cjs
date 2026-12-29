'use strict'
const {plan,root}=require('./plan.cjs')
const fs=require('node:fs'),path=require('node:path')
const {dep}=require('./lib/deps.cjs'), assert=require('node:assert/strict')
const init=require('./new.cjs')
const manifest='tools/art-to-3d/orbit-garden.json'
async function test(){
 const {id,jobs}=plan(manifest)
 const dir=path.join(root,'art',id)
 assert.deepEqual(jobs.map(j=>j.id),['bed','weed','soil','sprout'])
 assert.equal(plan(manifest,'soil').jobs.length,1)
 assert.throws(()=>plan(manifest,'missing'))
 const args=['well','Колодец','art/overviews/01-orbit.png']
 const a=await init([...args,'722,506,86,99'],true)
 assert.deepEqual(a.batch.assets[0].region,[722,506,86,99])
 assert(a.batch.assets[0].subject.includes('722, 506, 86, 99'))
 await assert.rejects(init([...args,'0,0,5000,1400'],true))
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8')
 for(const job of jobs){
  const filename=path.join(dir,job.id+'.glb')
  const bytes=fs.readFileSync(filename)
  assert(html.includes(bytes.toString('base64')))
  const spec=require('./lib/brief.cjs').readSpec(path.join(dir,job.id+'.md'))
  const status=await require('./lib/check.cjs')(bytes,spec,job)
  const report=JSON.parse(fs.readFileSync(path.join(dir,'report.json')))
  assert.deepEqual(report[job.id],status)
  assert(fs.readFileSync(path.join(dir,'prompts.md'),'utf8').includes(job.prompt))
  assert.equal(job.views.length,6)
 }
 for(const [name,duration] of [['duel',2400],['watering',3600]]){
  const info=await dep('sharp')(path.join(dir,name+'.webp'),{animated:true}).metadata()
  assert(info.pages>1);assert.equal(info.delay.reduce((n,k)=>n+k,0),duration)
 }
 for(const base of [dir,__dirname]){
  for(const name of fs.readdirSync(base).filter(x=>x.endsWith('.md'))){
   const file=fs.readFileSync(path.join(base,name),'utf8')
   for(const [,link] of file.matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g)){
     if(!link.includes('://'))assert(fs.existsSync(path.resolve(base,decodeURIComponent(link))),name+' missing '+link)
   }
  }
 }
 console.log('Garden input, prompts, GLB reports, embedded payloads, links and both animation durations OK')
}
test().catch(error=>{console.error(error);process.exitCode=1})
