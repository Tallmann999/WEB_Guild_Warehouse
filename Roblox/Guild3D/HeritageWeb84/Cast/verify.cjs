const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
process.chdir(__dirname)
const dir=path.join(process.env.TEMP,'play84cast')
fs.mkdirSync(dir,{recursive:true})
fs.mkdirSync('QA',{recursive:true})
const source=p=>fs.readFileSync(p,'utf8')
const core=JSON.stringify(source('../../vendor/three.core.min.js')),mod=JSON.stringify(source('../../vendor/three.module.min.js'))
async function test(){
 const cast=createGuildCast(T,records)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1.68,1.68,1.68,-1.68,.1,10)
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(1320,1320)
 document.body.appendChild(renderer.domElement)
 camera.position.set(0,0,5)
 scene.background=new T.Color('#243937')
 const sun=new T.DirectionalLight(0xffeed5,2.1),sky=new T.HemisphereLight(0xfffcf4,0xe8c5bc,1.77)
 sun.position.set(-5,9,7)
 scene.add(sun,sky)
 const npcs=await Promise.all(records.map((_,i)=>cast.make(i)))
 for(const [i,n] of npcs.entries()){
  n.position.set((i%3-1)*1.12,.60-Math.floor(i/3)*1.10,0)
  scene.add(n)
  let tris=0
  n.traverse(o=>{if(o.isMesh)tris+=o.geometry.index.count/3})
  if(tris!==records[i].tris)throw Error('Incorrect triangles '+n.name)
  const box=new T.Box3().setFromObject(n,true)
  if(Math.abs(box.min.y-n.position.y)>.001||Math.abs(box.max.y-n.position.y-1)>.001)throw Error('Wrong floor or height '+n.name)
 }
 // Check the actual transformed foot vertices at intervals over a complete stride.
 for(const g of npcs){
  const feet=['LeftFoot','RightFoot'].map(k=>g.getObjectByName(k))
  for(let s=0;s<=32;s++){
   const t=s/32*Math.PI*2/8.6
   cast.pose(g,t,'walk',t)
   const box=new T.Box3()
   g.updateMatrixWorld(true)
   for(const foot of feet)box.expandByObject(foot,true)
   if(Math.abs(box.min.y-g.position.y)>.0001)throw Error('Boot floor contact '+g.name+' '+s)
  }
 }
 async function shot(action,t,angle){
  npcs.forEach((g,i)=>{g.rotation.y=angle;cast.pose(g,t+.32,action,t)})
  renderer.render(scene,camera)
  return [renderer.info.render.triangles,renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]]
 }
 window.shot=shot
 window.ready=true
}
async function run(){
 const html='<!doctype html><meta charset="utf-8"><script type="module">const core=URL.createObjectURL(new Blob(['+core+'],{type:"text/javascript"}));const mod='+mod+';const T=await import(URL.createObjectURL(new Blob([mod.replaceAll("./three.core.min.js",core)],{type:"text/javascript"})));const records='+source('cast.json')+';records.push('+source('Finn.json')+');\n'+source('cast.js')+'\n;('+test.toString()+')()</script>'
 const file=path.join(dir,'cast.html')
 fs.writeFileSync(file,html)
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({offline:true})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,180))})
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
  await page.goto(pathToFileURL(file).href,{timeout:90000})
  await page.waitForFunction(()=>window.ready,{},{timeout:50000})
  const expected=[...require('./cast.json'),require('./Finn.json')].reduce((n,p)=>n+p.tris,0)
  for(const [action,time,yaw] of [['idle',0,0],['walk',.21,.84],['wave',.52,0],['wave',.72,0],['thanks',.56,-.12]]){
   const [tris,data]=await page.evaluate(a=>window.shot(...a),[action,time,yaw])
   assert.equal(tris,expected)
   console.log(action,time,tris)
   fs.writeFileSync('QA/'+action+time+'.jpg',Buffer.from(data,'base64'))
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
