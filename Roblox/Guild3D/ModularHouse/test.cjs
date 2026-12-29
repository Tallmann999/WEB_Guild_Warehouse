const {chromium}=require('playwright')
;(async()=>{
let b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1140,height:775}});p.on('pageerror',console.error)
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
await p.goto(process.argv.includes('server')?'http://127.0.0.1:48332/':require('url').pathToFileURL(require('path').resolve('Дома.html')).href)
await p.waitForSelector('body[data-ready]',{timeout:27000})
const snap=async id=>{await p.waitForTimeout(275);await p.screenshot({path:'QA/'+id+'.jpg',quality:90});console.log(id)}
const pick=async(s,i)=>{await p.locator('#'+s+' button').nth(i).click()}
await snap('start');await pick('views',1);await snap('front')
await pick('stage',1);await snap('after')
await pick('views',0);await snap('workshop')
await pick('views',3);await snap('back');await pick('views',5);await snap('plan');await pick('views',6);await snap('walk')
await pick('stage',0);await pick('views',0);await p.click('#wire');await snap('mesh');await p.click('#wire')
await p.click('#play');await p.waitForTimeout(2200);await p.click('#play');await snap('repair')
await p.click('#play');await p.waitForFunction(()=>document.querySelector('#scrub').value==='6',{},{timeout:65000})
await snap('repaired');await p.click('#play');await p.waitForFunction(()=>document.querySelector('#scrub').value==='10.8',{},{timeout:65000})
await snap('guild')
await p.setViewportSize({width:390,height:844});await pick('stage',0);await snap('phone')
}finally{await b.close()}
})()
