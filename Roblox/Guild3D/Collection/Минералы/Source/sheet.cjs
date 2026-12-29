const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
process.chdir(__dirname+'/..')
const names=require('./items.json'),c=createCanvas(1200,838),g=c.getContext('2d')
g.fillStyle='#102726';g.fillRect(0,0,c.width,c.height)
g.fillStyle='#fff9ed';g.font='bold 34px Georgia';g.fillText('Минералы',30,49)
g.fillStyle='#ecc98e';g.font='bold 18px Arial';g.fillText('ГИЛЬДИЯ ТРОФЕЕВ     /     12 — 17',860,45)
;(async()=>{
 for(const [j,id] of [15,16,17,12,13,14].entries()){
  const x=27+j%3*387,y=75+Math.floor(j/3)*375
  const image=await loadImage('QA/'+id+'-view.png')
  const w=Math.min(image.width,image.height*1.214)
  g.fillStyle='#233635';g.fillRect(x,y,372,310)
  g.drawImage(image,(image.width-w)/2,0,w,image.height,x,y,372,310)
  g.font='bold 18px Arial';g.fillStyle='#ecc98e';g.fillText(String(id),x+6,y+345)
  g.font='bold 23px Georgia';g.fillStyle='#fff9ed';g.fillText(names[id],x+45,y+345)
 }
 fs.writeFileSync('Minerals.jpg',c.toBuffer('image/jpeg',96))
})()
