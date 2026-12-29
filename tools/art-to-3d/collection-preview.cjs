'use strict'
// Inspect the actual embedded GLBs, save their maps losslessly, and render the public catalogue.
const {dep}=require('./lib/deps.cjs')
const {chromium}=dep('playwright'),sharp=dep('sharp')
const {root}=require('./plan.cjs'),{pathToFileURL}=require('node:url')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const filenames=['blooms','breeds','habitat']
const groups={blooms:'series',breeds:'swarm',habitat:'orchard'}
function extract(dir,list){
 const output=path.join(dir,'textures')
 fs.mkdirSync(output,{recursive:true})
 for(const a of list){
  const b=fs.readFileSync(path.join(dir,a.file+'.glb'))
  const n=b.readUInt32LE(12),doc=JSON.parse(b.toString('utf8',20,n+20))
  const m=doc.materials[0],p=m.pbrMetallicRoughness
  const maps={color:p.baseColorTexture,normal:m.normalTexture,finish:p.metallicRoughnessTexture,glow:m.emissiveTexture}
  a.maps=[]
  for(const [role,ref] of Object.entries(maps)){
   if(!ref)continue
   const image=doc.images[doc.textures[ref.index].source]
   const v=doc.bufferViews[image.bufferView],offset=n+28+(v.byteOffset||0)
   const file=a.id+'-'+role+(image.mimeType==='image/jpeg'?'.jpg':'.png')
   fs.writeFileSync(path.join(output,file),b.subarray(offset,offset+v.byteLength))
   a.maps.push(file)
  }
  assert.equal(a.maps.length,doc.images.length)
  a.tris=doc.meshes[0].primitives.reduce((t,p)=>t+doc.accessors[p.indices].count/3,0)
  a.bytes=b.length
  assert(a.tris<=1000)
 }
 return list
}
// Runs entirely in the offline test page.
function sheet({panels,cols,w,h}){
 const r=window.review
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.width=w*cols;canvas.height=h*Math.ceil(panels.length/cols)
 c.fillStyle='#0c1527';c.fillRect(0,0,canvas.width,canvas.height)
 for(const [j,{id,name,view=7,variant,t=.15}] of panels.entries()){
  const x=j%cols*w,y=Math.floor(j/cols)*h
  const gradient=c.createRadialGradient(x+.5*w,y+h*.43,0,x+.5*w,y+h*.45,w*.79)
  gradient.addColorStop(0,'#394e72');gradient.addColorStop(.64,'#1b2b48');gradient.addColorStop(1,'#101d33')
  c.fillStyle=gradient;c.fillRect(x+1,y+1,w-2,h-2)
  if(id!==r.view.active||variant!==undefined)r.select(id,variant)
  r.time(t)
  if(typeof view==='number')r.pose(view);else r.orbit(...view)
  const pad=name?42:0
  r.draw(w,h-pad);c.drawImage(r.cv,x,y)
  if(name){
   c.fillStyle='#fff5dd';c.font='600 25px Segoe UI, sans-serif';c.textAlign='center'
   c.fillText(name,x+.5*w,y+h-24,w-35)
  }
 }
 return canvas.toDataURL('image/jpeg',.95)
}
async function inspect(page,group,list){
 const qa=await page.evaluate(({group,list})=>{
  const r=window.review,frames={},colorSet=new Set()
  const check=(v,m)=>{if(!v)throw Error(m)}
  const frame=t=>{r.time(t);r.draw(154,154);return r.cv.toDataURL()}
  for(const a of list){
   r.select(a.id)
   const d=r.view.config.duration
   if(d){
    const s=frame(0),b=frame(d*.473)
    check(s!==b,'No motion: '+a.id)
    frames[a.id]=d
   }
  }
  if(group==='breeds'){
   for(let j=0;j<4;j++){
    r.select('swarm',j)
    const cohort=r.view.group.children.filter(x=>x.isGroup)
    check(cohort.length===6,'Missing bees')
    const bones=new Set()
    for(const bee of cohort){
     const skin=bee.getObjectByProperty('isSkinnedMesh',true)
     bones.add(skin.skeleton.bones[0])
     const cv=skin.material.map.image
     const bytes=cv.getContext('2d').getImageData(.7*cv.width,.49*cv.height,1,1).data
     colorSet.add(bytes.join(','))
    }
    check(bones.size===6,'Shared skeleton')
   }
   check(colorSet.size===4,'Family mark')
   const loaded=frame(0)
   document.querySelector('#controls + div button').click()
   check(loaded!==frame(0),'Cargo switch')
   document.querySelectorAll('#controls + div button')[1].click()
  }
  if(group==='habitat'){
   const signs=new Set(),areas=new Set()
   for(let j=0;j<6;j++){
    r.select('pad',j);r.pose(6);signs.add(frame(0))
    r.select('orchard',j);areas.add(frame(.34))
   }
   check(signs.size===6&&areas.size===6,'Duplicate action sign or land')
  }
  r.select(list[0].id);r.pose(7)
  const btn=document.querySelector('#play')
  if(r.view.config.duration){
   btn.click();check(btn.textContent==='Ⅱ','Play control')
   btn.click();check(btn.textContent==='▶','Pause control')
  }
  return {frames,colors:[...colorSet]}
 },{group,list})
 console.log(group,qa)
}
async function catalogue(browser,group){
 const manifest=require('./orbit-'+group+'.json'),dir=path.join(root,'art',manifest.id)
 const list=manifest.assets.map(({id,name})=>({id,name,file:id}))
 if(group==='blooms')list.unshift({id:'daisy',name:'Ромашка',file:'../orbit-pair/flower'})
 if(group==='breeds')list.unshift({id:'meadow',name:'Луговая',file:'../orbit-pair/bee'})
 extract(dir,list)
 const page=await browser.newPage({viewport:{width:990,height:732},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.goto(pathToFileURL(path.join(dir,'index.html')).href+'?review',{timeout:85000})
 await page.waitForSelector('body[data-ready]',{timeout:45000})
 const snap=async(name,panels,cols=3,w=408,h=402)=>{
  const raw=await page.evaluate(sheet,{panels,cols,w,h})
  fs.writeFileSync(path.join(dir,name+'.jpg'),Buffer.from(raw.split(',')[1],'base64'))
 }
 await inspect(page,group,list)
 const swarm=group==='breeds',island=group==='habitat',id=groups[group]
 const shots=list.map(a=>({...a,view:swarm?[52,24]:7,t:swarm?.012:.12}))
 if(island)shots.unshift({id,name:'Яблоневый сад'})
 await snap('preview',shots,island?4:3)
 await snap('game',shots.map((s,i)=>({...s,view:6,t:.21,variant:swarm?i%4:undefined})),island?4:3,330,330)
 if(island){
  await snap('scene',[{id,variant:0,t:.34}],1,1260,920)
  await snap('lands',Array.from({length:6},(_,variant)=>({id,variant,name:['Яблоневый сад','Маковое поле','Лавандовый холм','Голубая лагуна','Солнечный мыс','Сад фонарей'][variant],view:6})),3,494,426)
  await snap('actions',Array.from({length:6},(_,variant)=>({id:'pad',variant,view:6})),3,280,240)
 }
 if(swarm){
  await snap('families',Array.from({length:4},(_,variant)=>shots.map(s=>({...s,variant,view:[25,8],t:.11}))).flat(),6,224,208)
  await page.evaluate(()=>document.querySelector('#controls + div button').click())
  await snap('outbound',shots.map((s,i)=>({...s,variant:i%4,view:[40,13]})),3,330,330)
  await page.evaluate(()=>document.querySelectorAll('#controls + div button')[1].click())
 }
 if(process.argv.includes('--animate')){
  if(island)await movie(page,dir,'pest',48,392,392)
  await movie(page,dir,id,swarm?40:72,island?640:560,420)
 }
 assert.deepEqual(errors,[])
 await page.close()
 const total=list.reduce((s,j)=>s+j.bytes,0)
 console.log(group,total,'bytes,',list.map(j=>j.id+' '+j.maps.length).join(', '))
}
async function movie(page,dir,id,n,width,height){
 const duration=await page.evaluate(id=>{const r=window.review;r.select(id,0);r.pose(7);return r.view.config.duration},id)
 const frames=[]
 for(let i=0;i<n;i+=6){
  const pack=await page.evaluate(({i,n,w,h})=>{
   const r=window.review,canvas=document.createElement('canvas')
   canvas.width=w;canvas.height=h
   const c=canvas.getContext('2d')
   const bg=c.createRadialGradient(.5*w,.4*h,0,.5*w,.4*h,.74*w)
   bg.addColorStop(0,'#3b5273');bg.addColorStop(1,'#101d34')
   const data=[]
   for(let k=i;k<Math.min(n,i+6);k++){
    r.time(r.view.config.duration*k/n);r.draw(w,h)
    c.fillStyle=bg;c.fillRect(0,0,w,h);c.drawImage(r.cv,0,0)
    data.push(canvas.toDataURL('image/png').split(',')[1])
   }
   return data
  },{i,n,w:width,h:height})
  for(const frame of pack)frames.push(await sharp(Buffer.from(frame,'base64')).removeAlpha().raw().toBuffer())
 }
 const output=path.join(dir,id+'.webp')
 const ms=duration*1000
 const delay=Array.from({length:n},(_,i)=>Math.round((i+1)*ms/n)-Math.round(i*ms/n))
 await sharp(Buffer.concat(frames),{raw:{width,height:height*n,pageHeight:height,channels:3}})
   .webp({quality:85,effort:3,loop:0,delay}).toFile(output)
 const result=await sharp(output,{animated:true}).metadata()
 assert.equal(result.delay.reduce((a,b)=>a+b,0),ms)
 assert(result.pages>=2)
 console.log(output,result.pages)
}
;(async()=>{
 const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'
 const browser=await chromium.launch({executablePath:fs.existsSync(chrome)?chrome:undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  for(const group of filenames)if(!process.argv[2]||process.argv[2]==='--animate'||process.argv.includes(group))await catalogue(browser,group)
 }finally{await browser.close()}
})().catch(err=>{console.error(err.stack?.slice(0,600));process.exitCode=1})