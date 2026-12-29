const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path')
;(async()=>{
let b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1080,height:704}}),errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,250))})
await p.goto(process.argv.includes('server')?'http://127.0.0.1:48337/':pathToFileURL(path.resolve('Ремонт.html')).href)
await p.waitForSelector('body[data-ready]')
const shot=async n=>{await p.waitForTimeout(330);await p.screenshot({path:n+'.jpg',quality:92})}
for(let s of [1,2,3]){
 await p.locator('#stage button').nth(s-1).click()
 await p.locator('#views button').first().click()
 await shot('house'+s)
 await p.click('#desk');await shot('desk'+s)
 await p.locator('#views button').nth(5).click();await shot('plan'+s)
 if(s<3){
 await p.click('#play');await p.waitForTimeout(550);await p.click('#play')
 await p.locator('#scrub').evaluate(e=>{e.value=7.65;e.dispatchEvent(new Event('input'))})
 await shot('repair'+s)
 await p.locator('#scrub').evaluate(e=>{e.value=14;e.dispatchEvent(new Event('input'))})
 await p.click('#play')
 await p.waitForFunction(s=>document.querySelectorAll('#stage button')[s].getAttribute('aria-pressed')==='true'&&!document.querySelector('#name').textContent.includes('→'),s)
 }
}
await p.setViewportSize({width:390,height:844});await shot('mobile')
console.log('mobile width',await p.evaluate(()=>document.body.scrollWidth),'errors',errors)
if(errors.length)throw Error('page errors')
}finally{await b.close()}
})()
