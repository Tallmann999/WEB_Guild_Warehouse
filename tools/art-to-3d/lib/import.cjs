'use strict'
const fs = require('node:fs')
const path = require('node:path')
const {root, plan, input} = require('../plan.cjs')
const {dep} = require('./deps.cjs')
async function sheet(manifest,id,source,replace=false) {
  const {id:batch, jobs:[job]} = plan(manifest,id)
  const dir=path.join(root,'art',batch)
  const target=path.join(dir,job.id+'.png')
  if (!id || !source) throw Error('Expected asset id and Image Generation output path')
  const im=dep('sharp')(source)
  const {width:w,height:h}=await im.metadata()
  const n=job.sheetSize
  const config=input(manifest),data=JSON.parse(fs.readFileSync(config,'utf8'))
  const targetJob=data.assets.find(a=>a.id===id)
  fs.mkdirSync(dir,{recursive:true})
  const bytes=await im.flatten({background:'#0e1933'}).resize(n,n,{fit:'contain',background:'#0e1933'}).png().toBuffer()
  fs.writeFileSync(target,bytes,{flag:replace?'w':'wx'})
  targetJob.sheetFrame=[w,h]
  fs.writeFileSync(config,JSON.stringify(data,null,2)+'\n')
  console.log(job.id, w,h,'->',n,n)
}
module.exports=sheet
