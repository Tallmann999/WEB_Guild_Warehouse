// Build only from actual screenshots of the local versions.
const fs=require('node:fs')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
process.chdir(__dirname)
async function build(){
 const w=780,h=488,gap=20,header=120,pad=30,row=h+75
 const c=createCanvas(2*pad+2*w+gap,header+row*2+pad-5),g=c.getContext('2d')
 function box(x,y,a,b,color){g.fillStyle=color;g.fillRect(x,y,a,b)}
 function title(x,y,t,size,color='#ffefc9',font='Georgia'){
  g.font='bold '+size+'px '+font;g.fillStyle=color;g.fillText(t,x,y)
 }
 box(0,0,c.width,c.height,'#0e2423')
 title(pad,40,'ГИЛЬДИЯ ТРОФЕЕВ   /   НАСЛЕДСТВО',17,'#e9bd73','Arial')
 title(pad,90,'От мешка до первой продажи',40)
 title(c.width-415,87,'84 находки     /     8 покупателей',22,'#bbd6cf','Arial')
 const scenes=[
  ['QA/03-Loot.jpg','Восемь находок из похода'],
  ['QA/05-Discovery.jpg','Анализ предмета под печатью'],
  ['QA/09-Mira.jpg','Смена покупателя'],
  ['QA/13-Money.jpg','Продажа и пополнение кассы']
 ]
 for(const [i,[src,caption]] of scenes.entries()){
  const pic=await loadImage(src),x=pad+i%2*(w+gap),y=header+Math.floor(i/2)*row
  box(x,y,w,h+55,'#1c3835')
  const k=Math.min(w/pic.width,h/pic.height)
  g.drawImage(pic,x+.5*(w-pic.width*k),y+.5*(h-pic.height*k),pic.width*k,pic.height*k)
  title(x+18,y+h+36,'0'+(i+1),19,'#f3c987','Arial')
  title(x+64,y+h+36,caption,23)
 }
 fs.writeFileSync('QA/Обзор.jpg',c.toBuffer('image/jpeg',96))
}
build().catch(e=>{console.error(e);process.exitCode=1})
