const {chromium}=require('playwright')
;(async()=>{const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1230,height:840}});p.on('pageerror',console.error)
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
await p.goto(process.argv.includes('offline')?require('url').pathToFileURL(require('path').resolve('Fit.html')).href:'http://127.0.0.1:48329/')
for(let i of [0,1,2,3,4,5]){
if(i)await p.locator('#tools button').nth(i).click({timeout:8000})
await p.waitForSelector('body[data-ready="'+i+'"]',{timeout:15000})
await p.waitForTimeout(300)
await p.screenshot({path:'fit'+i+'.jpg',quality:92})
console.log(i)
}
await p.click('#swap');await p.click('#swap')
for(let i=0;i<3;i++){await p.locator('#modes button').nth(i).click();await p.waitForFunction(()=>document.querySelector('img').naturalWidth>0)}
await p.locator('#modes button').nth(3).click()
await p.setViewportSize({width:390,height:844});await p.locator('#tools button').nth(0).click();await p.waitForTimeout(420)
console.log('mobile width',await p.evaluate(()=>document.body.scrollWidth))
}finally{await b.close()}})()
