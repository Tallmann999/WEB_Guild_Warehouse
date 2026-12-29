const {chromium}=require('playwright'),fs=require('fs')
process.chdir(__dirname)
const url=require('url').pathToFileURL(require('path').resolve('Helmet.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const errors=[]
 const p=await b.newPage({offline:true,viewport:{width:1360,height:1320}})
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 await p.goto(url+'#sheet');await p.waitForSelector('body[data-ready]',{timeout:10000})
 await p.screenshot({path:'Four.jpg',quality:95})
 await p.setViewportSize({width:1140,height:820});await p.goto(url);await p.reload();await p.waitForSelector('body[data-ready]')
 await p.screenshot({path:'Inspect.jpg',quality:93})
 await p.click('#unfold');fs.writeFileSync('Helmet-UV.png',Buffer.from((await p.locator('#uv').evaluate(u=>u.toDataURL())).split(',')[1],'base64'))
 await p.click('#home')
 const frame=()=>p.locator('#model').evaluate(el=>el.toDataURL().slice(-8000))
 const frames=new Set()
 for(const n of [0,1,2,3]){
  await p.click('[data-v="'+n+'"]');await p.waitForTimeout(100);frames.add(await frame())
 }
 if(frames.size!==4)throw Error('views')
 await p.mouse.move(550,340);await p.mouse.down();await p.mouse.move(662,401);await p.mouse.up()
 await p.mouse.wheel(0,-120);await p.waitForTimeout(180)
 if(frames.has(await frame()))throw Error('drag')
 await p.click('#home');await p.click('#inside');await p.waitForSelector('#inside.on');await p.waitForTimeout(400);await p.screenshot({path:'Inside.jpg',quality:94});await p.click('#wire');await p.click('#spin');await p.click('#home')
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(200)
 await p.screenshot({path:'Phone.jpg',quality:92})
 if(errors.length||await p.evaluate(()=>document.body.scrollWidth>innerWidth||document.body.scrollHeight>innerHeight))throw Error('viewer failed')
 console.log('Offline OK / Edge / four views / drag and zoom / mobile layout')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


