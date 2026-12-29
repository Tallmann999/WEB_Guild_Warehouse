const {createCanvas,loadImage}=require('@napi-rs/canvas')
const fs=require('node:fs')
const names=require('./items.json'), ids=require('./series.cjs').from(69)
process.chdir(__dirname+'/..')
const canvas=createCanvas(1440,814),ctx=canvas.getContext('2d')
ctx.fillStyle='#102726'
ctx.fillRect(0,0,1440,814)
ctx.font='bold 34px Georgia'
ctx.fillStyle='#fff9ed'
ctx.fillText('Провизия',30,49)
ctx.font='bold 18px Arial'
ctx.fillStyle='#ecc98e'
ctx.textAlign='right'
ctx.fillText('ГИЛЬДИЯ ТРОФЕЕВ     /     21 — 28',1407,45)
ctx.textAlign='left'
;(async()=>{
 for(let [j,id] of ids.entries()){
  const x=24+j%4*351,y=75+Math.floor(j/4)*363
  ctx.fillStyle='#233635'
  ctx.fillRect(x,y,339,298)
  ctx.drawImage(await loadImage('QA/'+id+'-view.png'),x+21,y,298,298)
  ctx.font='bold 18px Arial'
  ctx.fillStyle='#ecc98e'
  ctx.fillText(String(id),x+6,y+332)
  ctx.font='bold 23px Georgia'
  ctx.fillStyle='#fff9ed'
  ctx.fillText(names[id],x+43,y+332)
 }
 fs.writeFileSync('Final-eight.jpg',canvas.toBuffer('image/jpeg',96))
})()

