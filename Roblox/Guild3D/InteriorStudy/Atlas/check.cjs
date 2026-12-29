const {chromium}=require('playwright'),assert=require('node:assert'),fs=require('fs')
process.chdir(__dirname)
;(async()=>{
let b=await chromium.launch({channel:'msedge'});try{
let p=await b.newPage({viewport:{width:1366,height:900}}),errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
p.setDefaultTimeout(16000)
await p.goto('http://127.0.0.1:48331/')
await p.waitForFunction(()=>document.querySelector('#viewer canvas')?.width>400)
await p.screenshot({path:'desktop.jpg',quality:85})
await p.click('[data-side="2"]');await p.click('#full');await p.click('#more');await p.click('#exit')
await p.click('[data-v="2"]');await p.fill('textarea','проверка');await p.reload();await p.waitForSelector('textarea');assert.equal(await p.inputValue('textarea'),'проверка')
let [d]=await Promise.all([p.waitForEvent('download'),p.click('#export')])
await p.click('[data-v="2"]');await p.fill('textarea','')
await p.setInputFiles('#upload',await d.path());await p.waitForFunction(()=>document.querySelector('textarea').value==='проверка')
await p.fill('#search','ковёр');await p.locator('#list button').first().click();await p.waitForURL(/35-/);await p.fill('#search','')
await p.click('#guide');await p.waitForSelector('article');await p.click('article button')
console.log('controls ok')
console.log(await p.evaluate(async()=>{
 let total=0,bad=[]
 for(let a of cards){
 location.hash=a.id;render();await img.decode();paint()
 if($('#viewer canvas').width<=0||$('#viewer canvas').height<=0)throw Error(a.id)
 if(a.cells)for(let [n,v]of a.cells.entries()){side=n+1;paint();let canvas=$('#viewer canvas');if(canvas.width<120||canvas.height<120)bad.push(a.id);total++}
 }
 return [cards.length,total,bad]}))
await p.setViewportSize({width:390,height:844});await p.goto(require('url').pathToFileURL(require('path').resolve('Дом.html')).href+'#28-2')
await p.waitForFunction(()=>document.querySelector('#viewer canvas')?.width>400)
console.log('mobile',await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('main').scrollWidth]))
await p.screenshot({path:'mobile.jpg',quality:86})
await p.click('#menu');await p.click('button[data-id="28-3"]');await p.waitForURL(/28-3/)
console.log('offline ok',errors)
assert.equal(errors.length,0)
}finally{await b.close()}
})()
