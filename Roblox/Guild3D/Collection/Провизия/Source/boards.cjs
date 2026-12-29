const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
process.chdir(__dirname+'/..')
const sharp=require('sharp')
;(async()=>{
let c=createCanvas(1500,1030),ctx=c.getContext('2d')
ctx.fillStyle='#102726';ctx.fillRect(0,0,1500,1030)
let names=require('./items.json')
for(let [j,i] of [30,33,34].entries()){
 let x=20+j*490
 ctx.font='bold 30px Georgia';ctx.fillStyle='#fff9ed'
 ctx.fillText(names[i],x+4,55)
 ctx.drawImage(await loadImage('QA/'+i+'-view.png'),x,84,476,476)
 ctx.font='bold 21px Arial';ctx.fillStyle='#ecc98e'
 ctx.fillText(i===30?'Срез и боковая сторона':(i===33?'32 отдельных пера':'30 отдельных перьев'),x+4,607)
 let v=await loadImage('QA/'+i+'-'+(i===30?'back':'layers')+'.png')
 ctx.fillStyle='#233635';ctx.fillRect(x,636,476,368)
 ctx.drawImage(v,x+54,636,368,368)
}
fs.writeFileSync('Revised.jpg',c.toBuffer('image/jpeg',96))
let layers=[]
for(let i=30;i<40;i++)for(let v of ['view','wire'])layers.push({input:await sharp('QA/'+i+'-'+v+'.png').resize(260).png().toBuffer(),top:(i<35?0:520)+(v==='view'?0:260),left:260*(i%5)})
await sharp({create:{width:1300,height:1040,channels:3,background:'#233635'}}).composite(layers).jpeg({quality:90}).toFile('QA/mesh.jpg')
})()
