const fs=require('node:fs'),assert=require('node:assert/strict'),sharp=require('sharp')
const {chromium}=require('playwright')
process.chdir(__dirname)
const inventory=require('./inventory.json')
const cards=inventory.filter(x=>x.collection)
assert.equal(cards.length,82)
const plants=process.argv.includes('--plants')
const blue=process.argv.includes('--blue')
const sixth=process.argv.includes('--sixth')
const fifth=process.argv.includes('--fifth')
const fourth=process.argv.includes('--fourth')
const third=process.argv.includes('--third')
const second=process.argv.includes('--second')
const gear=process.argv.includes('--gear'),detailed=plants||gear
const timed=detailed||blue||fourth||fifth||sixth
const mineralRun=process.argv.includes('--minerals'),only=timed||mineralRun||third||second||process.argv.includes('--trophies')
const category=gear?'Снаряжение':plants?'Растения':mineralRun?'Минералы':'Трофеи',dir='../Collection/'+category+'/'
const gallery=cards.filter(x=>x.cat===category&&(detailed||mineralRun||(blue?x.num===82:sixth?[73,74,78,79,81].includes(x.num):fifth?[64,65,67,68,70].includes(x.num):fourth?x.num>=59&&x.num<=63:third?x.num>=54&&x.num<=58:second?x.num>=49&&x.num<=53:x.num<49)))
const first=gear?gallery[0].id:plants?'item6':blue?'item82':mineralRun?'item15':sixth?'item73':fifth?'item64':fourth?'item59':third?'item54':second?'item49':'item0'
if(plants)assert.deepEqual(gallery.map(x=>x.num),[6,7,8,9,10,11])
if(gear)assert.deepEqual(gallery.map(x=>x.num).sort((a,b)=>a-b),[18,19,20,21,22,23,25,26,27,28,29])
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({viewport:{width:1540,height:1010}}),errors=[]
 page.setDefaultTimeout(45000)
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,200))})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
 const url=require('node:url').pathToFileURL(process.cwd()+'/Library.html').href
 await page.goto(url+'#'+first,{timeout:120000})
 const ready=async id=>page.waitForSelector('canvas[data-ready="'+id+'"]')
 const go=async id=>{await page.locator('[data-id="'+id+'"]').click();await ready(id)}
 // Use the browser clock, excluding Playwright scrolling and actionability waits.
 const timeCard=async item=>{
  const from=await page.locator('#mesh canvas').getAttribute('data-ready')
  assert.equal(from,gallery.at(gallery.indexOf(item)-1).id)
  await page.locator('[data-id="'+item.id+'"]').evaluate(button=>{
   const canvas=document.querySelector('#mesh canvas'),id=button.dataset.id
   button.addEventListener('click',()=>{
    performance.mark(id+'-click')
    const observer=new MutationObserver(()=>{
     if(canvas.dataset.ready!==id)return
     observer.disconnect()
     performance.measure(id+'-ready',id+'-click')
    })
    observer.observe(canvas,{attributes:true,attributeFilter:['data-ready']})
   },{once:true})
  })
  await go(item.id)
  const ms=await page.evaluate(id=>performance.getEntriesByName(id+'-ready').at(-1).duration,item.id)
  return {from:Number(from.slice(4)),id:item.num,clickToReadyMs:Math.round(ms*10)/10,framesBeforeCapture:2}
 }
 await ready(first)
 assert.equal(await page.inputValue('#category'),category)
 await page.locator('#picture').evaluate(i=>i.decode())
 await page.screenshot({path:gear?'Gear.jpg':plants?'Plants.jpg':blue?'Trophies-82.jpg':mineralRun?'Minerals.jpg':sixth?'Trophies-6.jpg':fifth?'Trophies-5.jpg':fourth?'Trophies-4.jpg':third?'Trophies-3.jpg':second?'Trophies-2.jpg':'Trophies.jpg',quality:92})
 const layers=[],times=[]
 if(detailed)await go(gallery.at(-1).id)
 else if(blue)await go('item73')
 else if(fourth||fifth||sixth)await go("item58")
 for(const item of cards){
  if(only&&!gallery.includes(item))continue
  if(item.cat!==await page.inputValue('#category'))await page.selectOption('#category',item.cat)
  if(timed)await page.locator('[data-id="'+item.id+'"]').scrollIntoViewIfNeeded()
  if(detailed)times.push(await timeCard(item))
  else{
   const started=Date.now()
   await go(item.id)
   if(timed)times.push({id:item.num,clickToReadyMs:Date.now()-started,framesBeforeCapture:2})
  }
  await page.locator('#picture').evaluate(i=>i.decode())
  assert.equal(await page.locator('#mesh .ok').isEnabled(),true)
  assert.equal(await page.locator('#choices button').count(),item.num===48?4:item.num===23?3:2)
  assert.match((await page.innerText('#tris')).replace(/\s/g,''),/^1000/)
  if(detailed){
   assert.equal(await page.innerText('h1'),item.title)
   assert.deepEqual(await page.locator('#choices button').allTextContents(),['4 ракурса','Карточка 2D',...(item.num===23?['Исходный лист']:[])])
   assert.equal(await page.innerText('#choices .sel'),'4 ракурса')
  }
  if((second||third||blue||fourth||fifth||sixth)&&item.id===first){
   await page.locator('#choices button').last().click()
   await page.locator('#picture').evaluate(i=>i.decode())
   await page.locator('#choices button').first().click()
   await page.click('#version button');await ready(first+'_old')
   await page.click('#version button');await ready(first)
  }
  if(item.num===0)await page.screenshot({path:'Trophies.jpg',quality:91})
  if(item.num===33||item.num===34){await page.click('#spread');await page.click('#spread')}
  if(gallery.includes(item)){
   const row=gallery.indexOf(item)
   const snap=async (name,col)=>{
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const data=await page.locator('#mesh canvas').evaluate(c=>c.toDataURL().split(',')[1])
    const image=sharp(Buffer.from(data,'base64')).flatten({background:'#233635'})
    await image.clone().png().toFile(dir+'QA/'+item.num+'-'+name+'.png')
    if(col&&!detailed)layers.push({input:await image.resize(280,280,{fit:'cover'}).png().toBuffer(),top:row*280,left:280*col})
   }
   const front=sharp(dir+'Art/'+item.num+'.png').resize(560,560).extract({left:0,top:0,width:280,height:[68,79].includes(item.num)?250:280})
   if([68,79].includes(item.num))front.extend({top:15,bottom:15,background:'#fffaef'})
   if(!detailed)layers.push({input:await front.png().toBuffer(),top:row*280,left:0})
   await snap('view',1)
   for(let [n,key,col] of [[0,'front',2],[2,'back',3],[1,'side',4],...(timed?[[3,'right',null]]:[]),...(detailed?[[4,'top'],[5,'bottom']]:[]),[6,'four',null]]){
    await page.selectOption('#view',String(n));await snap(key,col)
   }
   await page.click('#wire');await snap('wire')
  }
  await page.click('#uv');await page.waitForSelector('#uvBox[open]')
  if(detailed){
   assert.equal(await page.innerText('#uvBox h2'),item.title+' · UV')
   await page.waitForFunction(()=>document.querySelector('#uvBox canvas').getContext('2d').getImageData(0,0,1,1).data[3]===255)
  }
  await page.click('#uvClose')
  if(detailed){
   if(item.num===23){
    await page.locator('#choices button').last().click()
    await page.locator('#picture').evaluate(i=>i.decode())
    assert.equal(await page.innerText('#art .badge'),'Исходный лист')
   }
   await page.locator('#choices button').nth(1).click()
   await page.locator('#picture').evaluate(i=>i.decode())
   assert.equal(await page.innerText('#art .badge'),'Карточка 2D')
   await page.locator('#choices button').first().click()
   await page.locator('#picture').evaluate(i=>i.decode())
   await page.click('#version button');await ready(item.id+'_old')
   assert.equal(await page.isVisible('#uv'),false)
   await page.click('#version button');await ready(item.id)
   assert.equal(await page.isVisible('#uv'),true)
  }
  console.log(item.num)
 }
 if(!detailed)await sharp({create:{width:1400,height:280*gallery.length,channels:3,background:'#233635'}}).composite(layers).jpeg({quality:95}).toFile(dir+(blue?'QA/82-overview.jpg':sixth?'Comparison-6.jpg':fifth?'Comparison-5.jpg':fourth?'Comparison-4.jpg':third?'Comparison-3.jpg':second?'Comparison-2.jpg':'Comparison.jpg'))
 if(detailed){
  const note='Проверка заметки '+category,testId=gallery[2].id
  await go(testId)
  await page.click('#art .ok');await page.click('#mesh .redo');await page.fill('textarea',note)
  await page.click('#version button');await ready(testId+'_old');await page.click('#mesh .del')
  await go(gallery[3].id)
  assert.equal(await page.inputValue('textarea'),'')
  await go(testId)
  assert.equal(await page.inputValue('textarea'),note)
  assert.equal(await page.locator('#art .ok.sel').count(),1)
  assert.equal(await page.locator('#mesh .redo.sel').count(),1)
  await page.click('#version button');await ready(testId+'_old')
  assert.equal(await page.locator('#mesh .del.sel').count(),1)
  await page.click('#version button');await ready(testId)
  await page.click('#pills [data-v=redo]')
  assert.deepEqual(await page.locator('#list .row').evaluateAll(rows=>rows.map(r=>r.dataset.id)),[testId])
 }
 if(second||third||blue||fourth||fifth||sixth){
  await go(blue?'item82':sixth?'item74':fifth?'item65':fourth?'item60':third?'item55':'item52')
  await page.click('#mesh .redo')
  await page.fill('textarea','Тест заметки трофея')
  await go(blue?'item73':sixth?'item81':fifth?'item70':fourth?'item63':third?'item58':'item53')
  await go(blue?'item82':sixth?'item74':fifth?'item65':fourth?'item60':third?'item55':'item52')
  assert.equal(await page.inputValue('textarea'),'Тест заметки трофея')
  assert.equal(await page.locator('#mesh .redo.sel').count(),1)
  await page.click('#pills [data-v=redo]')
  assert.equal(await page.locator('#list .row').count(),1)
 }
 if(!only){
  await page.selectOption('#category','Трофеи')
  await go('item0')
  await page.locator('#choices button').last().click()
  await page.locator('#picture').evaluate(i=>i.decode())
  await page.locator('#choices button').first().click()
  await page.click('#art .ok');await page.click('#mesh .redo');await page.fill('textarea','Тест заметки')
  await page.click('#version button');await ready('item0_old');await page.click('#mesh .del')
  await page.reload({timeout:120000});await ready('item0')
  assert.equal(await page.inputValue('textarea'),'Тест заметки')
  assert.equal(await page.locator('#art .ok.sel').count(),1)
  assert.equal(await page.locator('#mesh .redo.sel').count(),1)
  await page.click('#version button');await ready('item0_old');await page.waitForSelector('#mesh .del.sel')
  await page.click('#version button');await ready('item0')
  await page.click('#pills [data-v=redo]')
  assert.equal(await page.locator('#list .row').count(),1)
  await page.click('#filter');await page.click('#clear')
  for(let id of ['house-v2','item3','item24','Vault','hunter'])await go(id)
 }
 assert.deepEqual(errors,[])
 if(timed){fs.writeFileSync(dir+(detailed?'QA/Timings.json':blue?'QA/Timings-82.json':sixth?'QA/Timings-6.json':fifth?'QA/Timings-5.json':'QA/Timings-4.json'),JSON.stringify(times,null,2));console.log(times)}
 console.log('PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,650));process.exitCode=1})
