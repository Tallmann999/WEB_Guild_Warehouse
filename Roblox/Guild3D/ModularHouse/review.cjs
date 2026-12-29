const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict'),sharp=require('sharp')
;(async()=>{
let b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:1366,height:850}}),errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
await p.goto(require('url').pathToFileURL(require('path').resolve('Дома.html')).href)
await p.waitForSelector('body[data-ready]',{timeout:45000})
const pick=async(s,i)=>{await p.locator('#'+s+' button').nth(i).click()}
const snap=async id=>{await p.waitForTimeout(300);await p.locator('main').screenshot({path:'QA/'+id+'.jpg',quality:94});console.log(id)}
const rows=[]
for(let n=1;n<=3;n++){
 await pick('stage',n-1)
 await pick('views',0);await snap('overview'+n)
 await pick('views',5);await snap('overhead'+n)
 await pick('views',6);await snap('lobby'+n)
 await pick('views',0)
 await p.click('#kit');assert.equal(await p.getAttribute('#kit','aria-pressed'),'false');await p.click('#kit')
 await p.click('#unwrap');await p.waitForFunction(()=>document.querySelector('#uv').naturalWidth===2048)
 await p.click('#atlas');await p.waitForTimeout(150);assert(await p.locator('#uv').isVisible())
 await p.click('#atlas')
 const download=p.waitForEvent('download');await p.click('#save')
 assert(fs.readFileSync(await (await download).path()).equals(fs.readFileSync(n===3?'../LodgeStudy/Lodge.glb':'House-'+n+'.glb')))
 let count=await p.locator('#part option').count()-1
 assert.equal(count,n===3?12:83)
 await p.selectOption('#part',n<3?'Entry.Owl1':'guardians')
 await p.waitForSelector('#msg:not(:empty)')
 if(n===1)await snap('owl')
 let note=await p.textContent('#msg')
 assert(!note.includes('NaN'));rows.push({stage:n,count,note,glbByteMatch:true})
 await p.selectOption('#part',{index:0})
}
await pick('stage',0)
await p.click('#night');await snap('dusk')
assert.equal(errors.length,0,errors.join(','))
fs.writeFileSync('QA/offline.json',JSON.stringify({rows,errors},null,2))
const frames=[]
for(let i=0;i<3;i++)for(let j=0;j<2;j++){
 let input=await sharp('QA/'+['overview','overhead'][j]+(i+1)+'.jpg').resize(920).toBuffer()
 let {height}=await sharp(input).metadata()
 frames.push({input,top:(height+6)*i,left:j*926})
}
await sharp({create:{width:1846,height:frames.at(-1).top*1.5-6,channels:3,background:'#173834'}}).composite(frames).jpeg({quality:93}).toFile('QA/compare.jpg')
}finally{await b.close()}
})()
