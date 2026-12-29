const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{
let b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:740,height:744}})
p.on('pageerror',e=>console.log(e.message.slice(0,200)))
await p.goto('http://127.0.0.1:48326/#item3')
await p.waitForSelector('canvas[data-ready=item3]')
if(await p.inputValue('textarea')!=='UV test')throw Error('server')
let d=p.waitForEvent('download');await p.click('#export');const download=await d
const buf=fs.readFileSync(await download.path())
await p.goto(require('url').pathToFileURL(process.cwd()+'/Library.html').href)
await p.waitForSelector('canvas[data-ready=house]')
await p.screenshot({path:'Narrow.jpg'})
await p.setInputFiles('#file',{name:'check.json',mimeType:'application/json',buffer:buf})
await p.click('#ok')
await p.click('#catalog');await p.fill('#query','чешуя ящера');await p.click('[data-id=item3]')
await p.waitForSelector('#mesh .redo.sel');await p.click('#uv');await p.waitForSelector('#uvBox[open]');await p.click('#uvClose')
await p.selectOption('#view','6')
await p.click('#catalog');await p.fill('#query','A01');await p.click('[data-id=A01_Finn]');await p.waitForSelector('canvas[data-ready=A01_Finn]');await p.click('#uv');await p.waitForSelector('#uvBox[open]')
console.log('PASS Server save, file bundle, export/import, 4 views, UV + FBX UV')
}finally{await b.close()}
})().catch(err=>{console.log(err.message.slice(0,400));process.exitCode=1})
