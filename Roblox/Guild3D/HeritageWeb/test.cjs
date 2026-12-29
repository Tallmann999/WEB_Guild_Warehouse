const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict')
;(async()=>{
let b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1140,height:680}});p.on('pageerror',console.error)
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,350))})
await p.goto(process.argv.includes('server')?'http://127.0.0.1:48335/':require('url').pathToFileURL(require('path').resolve('Наследство.html')).href)
await p.waitForSelector('body[data-ready]',{timeout:32000})
const snap=async id=>{await p.waitForTimeout(500);await p.screenshot({path:'QA/'+id+'.jpg',quality:92});console.log(id)}
const wait=async q=>p.waitForSelector('body[data-phase='+q+']',{timeout:65000})
const go=async()=>p.keyboard.press('Space')
await snap('start');await go();await p.waitForTimeout(1150);await snap('counter')
await go();await wait('sort');await p.waitForTimeout(800);await snap('sort')
for(let i=0;i<4;i++){await go();await p.waitForTimeout(230)}
await wait('request');await p.waitForTimeout(1300);await snap('buyer')
await go();await wait('order');await snap('order')
await go();await go();await wait('seal');await p.waitForTimeout(740);await snap('seal')
await go();await wait('give');await snap('give')
await go();await wait('offer');await snap('sold')
assert.equal(await p.textContent('#amount'),'110')
}finally{await b.close()}
})()
