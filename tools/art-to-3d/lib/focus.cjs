'use strict'
const fs=require('node:fs'),path=require('node:path')
const {root,input}=require('../plan.cjs')
const {dep}=require('./deps.cjs')

// Keep the crop separate from numbered artwork references. Several prompts
// already refer to the first and second images by number.
async function crop(job){
 const box=job.region
 if(!box)return
 const image=dep('sharp')(input(job.references[0]))
 const {width:w,height:h}=await image.metadata()
 if(!Array.isArray(box)||box.length!==4||!box.every(Number.isInteger)||
    box[0]<0||box[1]<0||box[2]<1||box[3]<1||box[0]+box[2]>w||box[1]+box[3]>h)
  throw Error(job.id+': invalid region on '+w+' × '+h+' art')
 const [left,top,width,height]=box
 return image.extract({left,top,width,height})
  .resize(512,512,{fit:'inside',withoutEnlargement:true}).png().toBuffer()
}

async function focus(batch,jobs){
 const dir=path.join(root,'.codex-cache','tmp',batch+'-focus')
 for(const job of jobs){
  const bytes=await crop(job)
  if(!bytes)continue
  fs.mkdirSync(dir,{recursive:true})
  const file=path.join(dir,job.id+'.png')
  fs.writeFileSync(file,bytes)
  job.focus=path.relative(root,file).replaceAll('\\','/')
 }
 return jobs
}
module.exports={crop,focus}
