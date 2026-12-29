const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
const url=require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'Наследство — 84 находки.html')).href
const delay=ms=>new Promise(r=>setTimeout(r,ms))
async function run(){
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  const phone=process.argv.includes('--phone'),w=phone?390:1240,h=phone?844:770
  const p=await browser.newPage({offline:true,viewport:{width:w,height:h}}),errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack||e).slice(0,420))})
  p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,220))})
  p.setDefaultTimeout(22000)
  const snap=async n=>{console.log(n,await p.locator('body').evaluate(o=>[o.dataset.phase,o.dataset.view,document.querySelector('#amount').textContent]));await p.screenshot({path:__dirname+'/QA/'+(phone?'m-':'')+n+'.jpg',quality:92})}
  const ready=async()=>p.waitForSelector('body[data-ready][data-lock=false]',{timeout:80000})
  const action=async (selector='#act')=>{await ready();await p.click(selector);await delay(170);await p.waitForFunction(()=>document.body.dataset.lock==='false')}
  const check=async phase=>p.waitForSelector('body[data-phase='+phase+'][data-lock=false]')
  await p.goto(url,{timeout:100000})
  await ready();await delay(1900);await snap('01-Finn')
  await action();await snap('02-Sack');await action();await check('sort');await snap('03-Loot')
  const point=await p.locator('#sealIcon').boundingBox();await p.mouse.click(point.x+point.width/2,point.y+point.height/2);await p.waitForSelector('#study[data-mode=mystery]');await snap('04-Unknown')
  await p.click('#reveal');await p.waitForSelector('#study[data-mode=new]');await delay(340);await snap('05-Discovery')
  await p.click('#reveal')
  await snap('06-New')
  for(let i=0;i<7;i++)await action()
  await check('call');await snap('07-Bell')
  await action();await check('request');await delay(1100);await snap('08-Tom')
  await action('#other');await check('request');await delay(680);await snap('09-Mira')
  await action();await check('order');await snap('10-Order')
  await action('#tray button:not(:disabled)');await action();await check('seal');await snap('11-Pack')
  await action();await check('give');await snap('12-Ready')
  await p.click('#act');await p.waitForSelector('#float canvas')
  await delay(400);await snap('13-Money')
  await check('offer')
  assert.equal(await p.textContent('#amount'),'110')
  await action('#nav');await snap('14-Book');await p.click('#store button:enabled');await snap('15-Study');await p.click('#closeStudy');await p.click('#back')
  await action('#outside');await snap('16-Yard')
  await p.reload({timeout:80000});await ready()
  assert.equal(await p.textContent('#amount'),'110')
  assert.equal(await p.textContent('#found'),'8 / 84')
  assert.deepEqual(errors,[]);console.log('PASS')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1})
