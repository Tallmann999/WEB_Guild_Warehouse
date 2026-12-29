const {chromium}=require('playwright')
;(async()=>{
let b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
let p=await b.newPage({viewport:{width:1080,height:670}})
p.on('pageerror',e=>console.log(e.message.slice(0,200)))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,120))})
await p.goto('http://127.0.0.1:48326/')
await p.waitForSelector('canvas[data-ready="house"]')
const result=await p.evaluate(async()=>{
let fail=[],checked=0
for(let r of db.catalog){
 let el=document.querySelector('[data-id="'+r.id+'"]')
 if(!el){fail.push(r.id);continue}
 el.click()
 let cv=document.querySelector('canvas')
 for(let alt of [false,true]){
 if(alt){if(!r.draft)continue;document.querySelector('#version button').click()}
 if(!alt&&!db.assets[r.id])continue
 for(let k=0;k<120&&cv.dataset.ready!==r.id+(alt?'_old':'');k++)await new Promise(r=>setTimeout(r,12))
 if(cv.dataset.ready!==r.id+(alt?'_old':''))fail.push(r.id)
 else checked++
 }
}
return {checked,fail}
})
console.log(result)
}finally{await b.close()}
})()
