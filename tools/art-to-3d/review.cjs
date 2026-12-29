'use strict'
const {dep}=require('./lib/deps.cjs')
const {chromium}=dep('playwright'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
const {plan,root}=require('./plan.cjs')
const args=process.argv.slice(2),draft=args.includes('--draft')
const [manifest,selected]=args.filter(a=>a!=='--draft')
if(selected&&!draft)throw Error('Use --draft for individual model review')
const {id,jobs}=plan(manifest,selected)
const suffix=draft?'-draft'+(selected?'-'+selected:''):''
const tmp=path.join(root,'.codex-cache/tmp',id+suffix+'-review')
const out=path.join(root,'art',id,...(draft?['draft',selected||'']:[]))
const url=pathToFileURL(path.join(out,'index.html')).href
const save=(name,uri)=>fs.writeFileSync(path.join(tmp,name),Buffer.from(uri.split(',')[1],'base64'))
fs.mkdirSync(tmp,{recursive:true})
async function motion(page){
 return page.evaluate(()=>{
 const {select,draw,time,records}=window.review
 select('weed',1)
 const weeds=window.review.view.group.children.filter(o=>o.isGroup)
 const objs=weeds.map(ob=>{
  const mesh=ob.getObjectByProperty('isSkinnedMesh',true)
  const indices=mesh.geometry.attributes.skinIndex, hand=[],foot=[]
  for(let i=0;i<indices.count;i++){
   const j=indices.getX(i)
   const name=mesh.skeleton.bones[j].name
   if(name==='Blade_L'||name==='Curl_L')hand.push(i)
   if(name==='Root')foot.push(i)
  }
  return {mesh,hand,foot}
 })
 const frames=[]
 for(let i=0;i<120;i++){
  const t=i*.02
  time(t);draw(112,98)
  const lists=objs.map(({mesh,hand})=>hand.map(k=>mesh.localToWorld(mesh.getVertexPosition(k,mesh.position.clone()))))
  let best=99,at
  for(const a of lists[0])for(const b of lists[1]){
    const d=a.distanceTo(b)
    if(d<best){best=d;at=a.clone().lerp(b,.5)}
  }
  frames.push([t,best,...at.toArray()].map(x=>Number(x.toFixed(3))))
 }
 return [frames.slice(0,60).sort((a,b)=>a[1]-b[1]).slice(0,5),frames.slice(60).sort((a,b)=>a[1]-b[1]).slice(0,5)]
 })
}
;(async()=>{
 const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'
 const browser=await chromium.launch({executablePath:fs.existsSync(chrome)?chrome:undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1250,height:820},reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,200))})
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))})
 await page.goto(url+'?review',{timeout:85000})
 await page.waitForSelector('body[data-ready]',{timeout:35000})
 await page.screenshot({path:path.join(tmp,'ui.jpg'),quality:95})
 if(id==='orbit-garden'&&!draft){
   const events=await motion(page)
   console.log('Contacts',JSON.stringify(events))
   for(const hit of events)assert(hit[0][1]<.075,'Leaves missed each other')
 }
 const sheets=await page.evaluate(({ids,draft})=>{
  const {select,draw,pose,time,cv,orbit}=window.review
  function sheet(cols,w,h,panels){
    const c=document.createElement('canvas');c.width=cols*w;c.height=Math.ceil(panels.length/cols)*h
    const ctx=c.getContext('2d')
    for(const [j,[id,v,p,t=0]] of panels.entries()){
     const x=j%cols*w,y=Math.floor(j/cols)*h
     const gradient=ctx.createRadialGradient(x+w*.5,y+h*.45,w*.07,x+w*.5,y+h*.45,w*.8)
     gradient.addColorStop(0,'#354d70');gradient.addColorStop(1,'#111e37')
     ctx.fillStyle=gradient;ctx.fillRect(x,y,w,h)
     select(id,v);time(t)
     if(typeof p==='number')pose(p);else orbit(...p)
     draw(w,h);ctx.drawImage(cv,x,y)
    }
    return c.toDataURL('image/jpeg',.962)
  }
  const images={'angles.jpg':sheet(6,185,185,ids.flatMap(id=>[0,1,2,3,4,5].map(a=>[id,0,a,2.2])))}
  if(draft){
    const cols=ids.length===4?2:Math.min(3,ids.length)
    images['models.jpg']=sheet(cols,400,400,ids.map(id=>[id,0,7]))
    images['game.jpg']=sheet(cols,320,320,ids.map(id=>[id,0,6]))
  }else if(ids.includes('weed')&&ids.includes('bed')){
    images['models.jpg']=sheet(2,500,425,[['bed',0,7],['weed',0,7,.2],['soil',0,7],['sprout',0,7,2.2]])
    images['poster.jpg']=sheet(2,740,570,[['plot',0,[-9,24],.84],['plot',1,[-18,38],0],['plot',3,[-14,29],2.08],['plot',4,[-15,33],2.4]])
    images['sequence.jpg']=sheet(3,360,337,[['plot',0,7,.42],['plot',1,7],['plot',2,7],['plot',3,7,.79],['plot',3,7,2.61],['plot',4,7,2.4]])
    images['fight.jpg']=sheet(3,361,220,[0,.44,.67,.816,1,1.4,1.73,2,2.11].map(t=>['weed',1,[0,8],t]))
  }
  if(!draft&&ids.join(',')==='well,market,workshop,nursery,jar,seeds'){
    images['models.jpg']=sheet(3,510,490,ids.map(id=>[id,0,7,.55]))
    images['game.jpg']=sheet(3,352,352,ids.map(id=>[id,0,6,.42]))
    images['square.jpg']=sheet(1,1380,790,[['square',0,7,.77]])
    select('well',0);pose(6)
    const snapshot=t=>{
      time(t);draw(260,260)
      return cv.toDataURL()
    }
    const first=snapshot(0),{config,group}=window.review.view
    const wave=group.getObjectByName('Wave1'),drop=group.getObjectByName('Spray1')
    const r=wave.scale.x, y=drop.position.y
    if(first===snapshot(.32)||wave.scale.x<=r||Math.abs(drop.position.y-y)<.02)throw Error('Stationary water')
    if(first!==snapshot(config.duration))throw Error('Broken Flow loop')
  }
  return images
 },{ids:jobs.map(job=>job.id),draft})
 for(const [name,bytes] of Object.entries(sheets))save(name,bytes)
 console.log(tmp,Object.keys(sheets))
 if(draft){
  await page.locator('#assets button').first().click()
  await page.locator('#compare').click()
  for(let i=0;i<6;i++){
   await page.locator('#angles button').nth(i).click()
   const valid=await page.evaluate(async()=>{
    const img=document.getElementById('original')
    await img.decode()
    return img.clientWidth>0&&img.clientHeight>0&&document.getElementById('subtitle').textContent.includes('%')
   })
   assert(valid,'Reference mismatch at '+i)
  }
  await page.locator('#angles button').first().click()
  await page.locator('#split').fill('40')
  await page.screenshot({path:path.join(tmp,'comparison.jpg'),quality:95})
  await page.locator('#angles button').nth(7).click()
  assert.equal(await page.locator('#compare').getAttribute('aria-pressed'),'false')
  if(jobs[0].region){
   await page.locator('#focus').click()
   await page.locator('#mockup').evaluate(img=>img.decode())
   assert(await page.locator('#mockup').isVisible())
   await page.screenshot({path:path.join(tmp,'mockup.jpg'),quality:95})
  }
 }
 await page.setViewportSize({width:390,height:844})
 await page.locator('#assets button').first().click()
 await page.locator('#angles button').nth(6).click()
 await page.locator('#wire').click()
 assert.equal(await page.locator('#wire').getAttribute('aria-pressed'),'true')
 await page.locator('#wire').click()
 await page.screenshot({path:path.join(tmp,'mobile.jpg'),quality:92,fullPage:true})
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390)
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(err=>{console.error(err.message.slice(0,360));process.exitCode=1})
