const {chromium}=require('playwright'),fs=require('fs'),{pathToFileURL}=require('url'),path=require('path')
;(async()=>{
let b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader','--disable-gpu-sandbox'].slice(0,1)})
try{
let p=await b.newPage({viewport:{width:1250,height:775},acceptDownloads:true});let errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,160))})
p.setDefaultTimeout(45000)
await p.goto(process.argv.includes('server')?'http://127.0.0.1:48333/':pathToFileURL(path.resolve('Интерьеры.html')).href,{timeout:60000})
async function ready(id){await p.waitForFunction(id=>document.body.dataset.ready===id,id);console.log(id)}
async function shot(name){await p.waitForTimeout(280);await p.screenshot({path:'QA/'+name+'.jpg',quality:90})}
await ready('s3');await shot('guild')
for(let s of [1,2,3]){
 await p.locator('#stages button').nth(s-1).click();await ready('s'+s)
 for(let n of [0,1,2,3,4,5]){await p.locator('#angles button').nth(n).click();await shot('s'+s+'-'+n)}
}
await p.click('#night');await p.waitForTimeout(380);await p.click('#walls');await shot('bare')
await p.click('#props');await ready('26-1')
let items=require('./QA/quality.json').items
for(let {id,name}of items){
 await p.selectOption('select',id);await ready(id)
 await p.waitForTimeout(120)
 await p.locator('canvas').screenshot({path:'QA/item-'+name+'.jpg',quality:86})
 await p.locator('#sides button').nth(5).click();await p.waitForFunction(()=>document.querySelector('#map').naturalWidth===1024)
 if(id==='29-3')await shot('bag-uv')
}
await p.click('#wire');await p.click('#ref');await p.click('#reset');await p.setViewportSize({width:390,height:844});await shot('mobile')
let [download]=await Promise.all([p.waitForEvent('download'),p.click('#download')])
console.log('mobile width',await p.evaluate(()=>document.body.scrollWidth),'download',fs.statSync(await download.path()).size,'errors',errors);if(errors.length)throw Error('page errors')
}finally{await b.close()}
})()
