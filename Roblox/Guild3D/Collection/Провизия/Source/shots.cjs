const {chromium}=require('playwright'),fs=require('fs'),sharp=require('sharp')
process.chdir(__dirname+'/..')
;(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1540,height:1040}})
p.on('pageerror',e=>console.log(e.message.slice(0,200)))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,140))})
await p.goto(require('url').pathToFileURL(process.cwd()+'/Preview.html').href)
await p.waitForSelector('canvas[data-ready="item30"]',{timeout:10000})
await p.addStyleTag({content:'#mesh .stage{width:600px!important;height:600px!important;max-height:none!important} #mesh canvas{width:600px!important;height:600px!important}'})
const first=Number(process.argv[2]||30);let montage=[]
const series=require('./series.cjs').from(first)
for(let [row,i] of series.entries()){
 if(i>30)await p.locator('[data-id="item'+i+'"]').click()
 await p.waitForSelector('canvas[data-ready="item'+i+'"]')
 const snap=async (key,x)=>{
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 let buf=Buffer.from(await p.locator('#mesh canvas').evaluate(c=>c.toDataURL().split(',')[1]),'base64')
 let img=sharp(buf).flatten({background:'#233635'})
 await img.clone().png().toFile('QA/'+i+'-'+key+'.png')
 if(x!=null)montage.push({input:await img.resize(310,310).png().toBuffer(),left:x*310,top:row*310})
 }
 montage.push({input:await (i===48?sharp('../../mesh/originals/48.png').flatten({background:'#fff9ed'}):sharp('Art/'+i+'.png').extract({left:0,top:0,width:627,height:627})).resize(310,310,{fit:'contain',background:'#fff9ed'}).png().toBuffer(),left:0,top:row*310})
 await snap('view',1)
 if(i===48&&await p.locator('#choices button').count()===3){
  await p.locator('#choices button').nth(1).click()
  await p.locator('#picture').evaluate(el=>el.decode())
  await p.locator('#choices button').first().click()
 }
 if(i>=40){
  await p.click('#uv')
  await p.waitForSelector('#uvBox[open]')
  await p.click('#uvClose')
 }
 if([33,34].includes(i)){
 await p.click('#spread');await snap('layers');await p.click('#spread')
 }
 for(let [v,key,col] of [['0','front',2],['2','back',3],['1','side',4],['6','four',null]]){await p.selectOption('#view',v);await snap(key,col)}
 await p.click('#wire');await snap('wire')
 console.log(i)
}
await sharp({create:{width:1550,height:series.length*310,channels:3,background:'#223333'}}).composite(montage).jpeg({quality:94}).toFile(first===30?'QA/contact.jpg':'QA/contact-'+first+'.jpg')
}finally{await b.close()}
})()




