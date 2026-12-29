const {chromium}=require('playwright')
;(async()=>{
let b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1250,height:775}}),errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto('http://127.0.0.1:48333/#s1')
for(let stage of [1,2,3]){
 await p.waitForFunction(s=>document.body.dataset.ready==='s'+s&&!document.getElementById('assemble').disabled,stage)
 console.log('stage',stage,'ok')
 if(stage!==3)await p.click('#assemble')
}
await p.locator('#angles button').nth(3).click()
await p.waitForTimeout(500)
let shot=async n=>{let v=await p.screenshot({path:'QA/'+n+'.jpg',quality:92});return v}
let f=await shot('closed');await p.mouse.click(340,461);await p.waitForTimeout(560);let g=await shot('opened')
if(f.equals(g))throw Error('Drawer unchanged')
await p.mouse.click(340,461);await p.waitForTimeout(560);let h=await shot('again')
console.log('closed same',f.equals(h),'different',!f.equals(g))
await p.click('#night');await p.waitForTimeout(420);await p.click('#reset');await p.waitForTimeout(400);await shot('night')
await p.setViewportSize({width:390,height:844});await p.waitForTimeout(450);await shot('portrait')
console.log('mobile',await p.evaluate(()=>document.body.scrollWidth),errors)
if(errors.length)throw Error('Runtime error')
}finally{await b.close()}
})()
