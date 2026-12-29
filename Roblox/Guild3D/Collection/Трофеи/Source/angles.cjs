// Regenerate after collections-check.cjs --fourth in Review.
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const names=require('./items.json'),fs=require('fs')
process.chdir(__dirname+'/..')
const blue=process.argv.includes('--blue')
const sixth=process.argv.includes('--sixth')
const fifth=process.argv.includes('--fifth')
const views=['front','back','side','right'],labels=['СПЕРЕДИ','СЗАДИ','СЛЕВА','СПРАВА']
;(async()=>{
 const all=createCanvas(1360,5*765)
 for(const [row,id] of (blue?[82]:sixth?[73,74,78,79,81]:fifth?[64,65,67,68,70]:[59,60,61,62,63]).entries()){
  const page=createCanvas(1360,765),g=page.getContext('2d')
  const art=await loadImage('Art/'+id+'.png')
  const text=(s,x,y,font,c='#f7e6c6')=>{g.fillStyle=c;g.font=font;g.fillText(s,x,y)}
  g.fillStyle='#102726';g.fillRect(0,0,page.width,page.height)
  text(id+'    '+names[id],24,41,'bold 32px Georgia')
  text('СВЕРХУ   /   АРТ-МОКАП          СНИЗУ   /   THREE.JS',868,40,'bold 16px Arial','#e6bd84')
  for(let k=0;k<4;k++){
   let x=25+k*330
   text(labels[k],x,78,'bold 17px Arial','#e6bd84')
   // Three source sheets have an off-centre gap between rows.
   const split=({64:355,67:364,68:340,79:344})[id]||380
   const top=k<2?0:split,h=k<2?split:760-split,scale=320/Math.max(380,h)
   g.fillStyle='#fffaef';g.fillRect(x,90,320,320)
   g.drawImage(art,k%2*art.width/2,top*art.height/760,art.width/2,h*art.height/760,x+(320-380*scale)/2,90+(320-h*scale)/2,380*scale,h*scale)
   const pic=await loadImage('QA/'+id+'-'+views[k]+'.png')
   const w=Math.min(pic.width,pic.height)
   g.drawImage(pic,(pic.width-w)/2,(pic.height-w)/2,w,w,x,420,320,320)
  }
  fs.writeFileSync('QA/'+id+'-compare.jpg',page.toBuffer('image/jpeg',96))
  all.getContext('2d').drawImage(page,0,row*765)
 }
 if(!blue)fs.writeFileSync(sixth?'Angles-6.jpg':fifth?'Angles-5.jpg':'Angles-4.jpg',all.toBuffer('image/jpeg',94))
})()
