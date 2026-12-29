'use strict'
const fs=require('node:fs'),path=require('node:path')
const {resolve}=require('./deps.cjs')
const {input}=require('../plan.cjs')
const {readSpec}=require('./brief.cjs')
const library=path.resolve(resolve('three'),'../..')
const read=file=>fs.readFileSync(file,'utf8')
function asModule(file){
 const code=read(path.join(library,file))
   .replaceAll('./three.core.min.js','core3')
   .replaceAll('../utils/BufferGeometryUtils.js','bufutils')
   .replaceAll('../utils/SkeletonUtils.js','skinutils')
 return 'data:text/javascript;base64,'+Buffer.from(code).toString('base64')
}
module.exports=function pack(out,batch,jobs,report,drafts){
 const imports={three:asModule('build/three.module.min.js'),core3:asModule('build/three.core.min.js'),
  loader:asModule('examples/jsm/loaders/GLTFLoader.js'),bufutils:asModule('examples/jsm/utils/BufferGeometryUtils.js'),
  skinutils:asModule('examples/jsm/utils/SkeletonUtils.js')}
 const data={title:batch.title||batch.id,camera:batch.camera,models:{},states:drafts?[]:batch.plotStates||[],extras:{}}
 for(const {id,name} of jobs){
   const file=path.join(out,id)
   const description=drafts?drafts[id]:{spec:readSpec(file+'.md')}
   data.models[id]={...report[id],name,...description,payload:fs.readFileSync(file+'.glb').toString('base64')}
 }
 for(const state of data.states)if(state.existingModel){
  data.extras[state.existingModel]=fs.readFileSync(input(state.existingModel)).toString('base64')
 }
 const embed=JSON.stringify(data).replaceAll('<','\\u003c')
 const custom=path.join(__dirname,'..',batch.recipeDir||batch.id,'stage.js')
 const view=read(path.join(__dirname,'viewer.js'))
   .replace('/* CUSTOM */',()=>!drafts&&fs.existsSync(custom)?read(custom):'')
   .replace('DATA_JSON',()=>embed)
 const html=read(path.join(__dirname,'template.html')).replace('IMPORTS_JSON',()=>JSON.stringify({imports}))
   .replace('<!-- LICENSE -->',()=>'<!--\n'+read(path.join(library,'LICENSE'))+'\n-->')
   .replace('VIEWER_JS',()=>view)
 fs.writeFileSync(path.join(out,'index.html'),html)
}
