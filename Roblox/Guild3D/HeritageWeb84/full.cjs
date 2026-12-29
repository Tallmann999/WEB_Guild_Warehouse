const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'Наследство — 84 находки.html')).href
const delay=ms=>new Promise(r=>setTimeout(r,ms))
async function run(){
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  const phone=process.argv.includes('--phone'),w=phone?390:920,h=phone?844:600
  const p=await browser.newPage({offline:true,viewport:{width:w,height:h}}),errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack||e).slice(0,420))})
  p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,220))})
  p.setDefaultTimeout(33000)
  const snap=async n=>{console.log(n,await p.locator('body').evaluate(o=>[o.dataset.phase,o.dataset.view,document.querySelector('#amount').textContent]));await p.screenshot({path:__dirname+'/QA/'+(phone?'m-':'')+n+'.jpg',quality:92})}
  const ready=async()=>p.waitForSelector('body[data-ready][data-lock=false]',{timeout:80000})
  const action=async (selector='#act')=>{await ready();await p.click(selector);await delay(170);await p.waitForFunction(()=>document.body.dataset.lock==='false')}
  const check=async phase=>p.waitForSelector('body[data-phase='+phase+'][data-lock=false]')
  await p.goto(url,{timeout:100000})
  await ready()
  const shots=[],flows=[],wallet=[110,160,230,310,455],acts=[]
  const step=async(phase,sel='#act')=>{
   await check(phase)
   const stamp=Date.now()
   await p.locator(sel).first().click({timeout:25000});await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
   acts.push({phase,ms:Date.now()-stamp})
  }
  for(let n=0;n<5;n++){
   if(n===2||n===4){
    await step(n===2?'repair':'upgrade')
    await p.waitForSelector('body[data-view=yard][data-stage="'+n/2+'"]',{timeout:85000})
    await snap('Stage-'+(n/2))
    await step('offer')
    await p.waitForSelector('body[data-view=counter]')
   }
   await step('offer');await step('sack');await check('sort')
   if(n===0||n===2||n===4)await snap('Bag-'+(n+1))
   if(n===0){
    const q=await p.locator('#sealIcon').boundingBox()
    await p.mouse.click(q.x+q.width/2,q.y+q.height/2)
   }else await step('sort')
   await p.waitForSelector('#study[data-mode=mystery]')
   await p.click('#reveal');await p.waitForSelector('#study[data-mode=new]')
   await p.click('#reveal')
   await p.waitForSelector('#study[hidden]',{state:'attached'})
   for(let i=0;i<7;i++){
    await p.keyboard.press('Space');await delay(90)
   }
   await check('call');await step('call');await check('request')
   if(n===4){
    for(let i=0;i<3;i++){await step('request','#other');await check('request');await snap('Visitor-'+(i+6))}
   }else await snap('Visitor-'+(n+1))
   await step('request')
   await check('order')
   const count=await p.locator('#tray button').count()
   for(let i=0;i<count;i++)await step('order','#tray button:not(:disabled)')
   await step('seal');await check('give');await step('give')
   if(n===0)await p.waitForSelector('#float canvas')
   if(n===0){await delay(380);await snap('Coins')}
   await check(['offer','repair','offer','upgrade','offer'][n])
   const status=await p.locator('body').evaluate(o=>({name:o.dataset.buyer,stage:o.dataset.stage,found:document.querySelector('#found').textContent,coins:+document.querySelector('#amount').textContent}))
   flows.push(status);console.log(status)
   assert.equal(status.coins,wallet[n]);assert.equal(status.found,(n+1)*8+' / 84')
  }
  assert.deepEqual(errors,[])
  fs.writeFileSync(__dirname+'/QA/Play.json',JSON.stringify({flows,errors},null,2))
  console.log('PASS')
 }catch(e){let page=browser.contexts()[0]?.pages()[0];if(page)console.log(await page.locator('body').evaluate(o=>[o.dataset.phase,o.dataset.view,o.dataset.lock,document.querySelector('#title').textContent]));throw e}finally{await browser.close()}
}
run().catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1})
