const fs=require('fs'),v=require(process.argv[2]+'/audit/node_modules/gltf-validator')
process.chdir(__dirname+'/..')
;(async()=>{
 for(let i of require('./series.cjs').from(Number(process.argv[3]||30))){
  const r=await v.validateBytes(fs.readFileSync('Models/'+i+'.glb'))
  fs.writeFileSync('QA/'+i+'-validator.json',JSON.stringify(r,null,2))
  console.log(i,r.issues.numErrors,r.issues.numWarnings,r.issues.messages.slice(0,2))
  if(r.issues.numErrors||r.issues.numWarnings)process.exitCode=1
 }
})()



