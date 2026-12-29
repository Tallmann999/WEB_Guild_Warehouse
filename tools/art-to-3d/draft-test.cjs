'use strict'
const fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict')
const sharp=require('./lib/deps.cjs').dep('sharp')
const {plan,root}=require('./plan.cjs')
const {analyze}=require('./lib/silhouettes.cjs')
const {generate,draft}=require('./lib/draft.cjs')
const {crop}=require('./lib/focus.cjs')
const {reconstruct}=require('./lib/hull.cjs')
const {id,jobs}=plan('tools/art-to-3d/orbit-garden.json')
const batch=require('./orbit-garden.json')
const file=job=>path.join(root,'art',id,job.id+'.png')
const asset=job=>batch.assets.find(a=>a.id===job.id)

function closed({indices}){
 const edges=new Map()
 for(let i=0;i<indices.length;i++){
  const a=indices[i],b=indices[i%3===2?i-2:i+1]
  assert.notEqual(a,b)
  const key=a+','+b
  assert(!edges.has(key),'Duplicate directed edge '+key)
  edges.set(key,[a,b])
 }
 for(const [a,b] of edges.values())assert(edges.has(b+','+a),'Open edge')
}

async function test(){
 const [bed,weed,,sprout]=jobs
 const job={...bed,region:[722,506,86,99]}
 const meta=await sharp(await crop(job)).metadata()
 assert.deepEqual([meta.width,meta.height],[86,99])
 await assert.rejects(crop({...job,region:[0,0,5000,100]}),/invalid region/)
 const {views}=await analyze(file(weed),weed,asset(weed))
 assert.equal(views.length,6)
 assert(views[0].box[0]+views[0].w>weed.sheetSize/3,'Leaf tip was cropped')
 const hull=await reconstruct(views,weed.triangleLimit)
 assert.equal(hull.shape,'hull');closed(hull)
 assert(hull.indices.length/3<=weed.triangleLimit)
 await assert.rejects(reconstruct(views,1000,{size:[1,-1,1]}),/positive/)
 await assert.rejects(analyze(file(weed),weed,{...asset(weed),draft:{threshold:0}}),/threshold/)
 const blank=await sharp({create:{width:256,height:256,channels:3,background:'#111827'}}).png().toBuffer()
 await assert.rejects(analyze(blank,{sheetSize:256},{}),/six isolated silhouettes/)
 const aligned=await analyze(file(sprout),sprout,asset(sprout))
 assert(aligned.flipped)
 const unchanged=await analyze(file(sprout),sprout,{...asset(sprout),draft:{flipBottom:false}})
 assert(!unchanged.flipped)
 const round=await generate(file(bed),bed,{...asset(bed),draft:{shape:'round',size:[2,1,2]}})
 assert.equal(round.report.shape,'round')
 assert.deepEqual(round.report.size,[2,1,2])
 assert(round.report.triangles<=bed.triangleLimit)
 assert(round.previews.every(s=>s.startsWith('data:image/webp;base64,')))

 // Pack only one animated item as a static preview in an isolated cache.
 const tmp=path.join(root,'.codex-cache/tmp')
 fs.mkdirSync(tmp,{recursive:true})
 const out=fs.mkdtempSync(path.join(tmp,'draft-test-'))
 fs.copyFileSync(file(weed),path.join(out,'weed.png'))
 fs.writeFileSync(path.join(out,'weed.glb'),'original')
 await draft(out,batch,[weed],weed.id)
 const dir=path.join(out,'draft','weed')
 assert.equal(fs.readFileSync(path.join(out,'weed.glb'),'utf8'),'original')
 const report=JSON.parse(fs.readFileSync(path.join(dir,'report.json'))).weed
 assert.deepEqual(report.requestedClips,weed.clips)
 assert.equal(report.clips,'')
 assert(report.projections.every(v=>v.iou>75&&v.iou<=100))
 const html=fs.readFileSync(path.join(dir,'index.html'),'utf8')
 const bytes=fs.readFileSync(path.join(dir,'weed.glb'))
 assert(html.includes(bytes.toString('base64')))
 assert(html.includes('../../weed.png'))
 assert(!html.includes('extensions.plot='))
 console.log('Draft segmentation, orientation, closure, budgets, GLB and isolated viewer OK')
}
test().catch(error=>{console.error(error);process.exitCode=1})
