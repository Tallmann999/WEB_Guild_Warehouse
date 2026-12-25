const {chromium}=require('playwright'),fs=require('fs')
process.chdir(__dirname)
const url=require('url').pathToFileURL(require('path').resolve('Collection.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const errors=[]
 const p=await b.newPage({offline:true,viewport:{width:864,height:720}})
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.goto(url,{timeout:100000});await p.waitForSelector('body[data-ready]',{timeout:30000})
 const rows=JSON.parse(fs.readFileSync('quality.json'))
 for(let r of rows){
  await p.selectOption('#item',''+r.id)
  await p.waitForFunction(n=>document.querySelector('h1').textContent===n,r.name,{timeout:4000})
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  await p.locator('#model').screenshot({path:'work/'+r.id+'.jpg',quality:88})
  await p.click('#unfold')
  const uv=await p.locator('#uv').evaluate(u=>u.toDataURL('image/png').split(',')[1])
  fs.writeFileSync('UV/'+String(r.id).padStart(2,'0')+'.png',Buffer.from(uv,'base64'))
  await p.click('#unfold')
  if(r.id===65||r.id===24||r.id===19||r.id===6){
   await p.click('#all');await p.screenshot({path:'Views-'+r.id+'.jpg',quality:94});await p.click('#home')
  }
 }
 await p.click('#all');await p.click('#unfold');await p.click('#home');await p.click('#art');await p.click('#art')
 await p.setViewportSize({width:390,height:844});await p.click('#next')
 await p.screenshot({path:'Mobile.jpg',quality:90})
 if(errors.length||await p.evaluate(()=>document.body.scrollWidth>innerWidth))throw Error('viewer failed')
 console.log('Offline OK / Edge / '+rows.length+' items')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
