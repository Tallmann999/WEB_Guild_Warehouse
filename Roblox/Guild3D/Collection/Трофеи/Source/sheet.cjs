const {createCanvas,loadImage}=require('@napi-rs/canvas')
const sixth=process.argv.includes('--sixth')
const fifth=process.argv.includes('--fifth')
const fourth=process.argv.includes('--fourth')
const third=process.argv.includes('--third')
const second=process.argv.includes('--second')
const names=require('./items.json'),fs=require('fs')
process.chdir(__dirname+'/..')
const canvas=createCanvas(1600,828),g=canvas.getContext('2d')
const cream='#fff8e9',gold='#ecc98e',green='#102726'
function text(str,x,y,font,color){g.fillStyle=color;g.font=font;g.fillText(str,x,y)}
g.fillStyle=green;g.fillRect(0,0,1600,828)
text('Трофеи',30,56,'bold 42px Georgia',cream)
text('ГИЛЬДИЯ ТРОФЕЕВ     /     '+(sixth?'ШЕСТАЯ СЕРИЯ':fifth?'ПЯТАЯ СЕРИЯ':fourth?'ЧЕТВЁРТАЯ СЕРИЯ':third?'ТРЕТЬЯ СЕРИЯ':second?'ВТОРАЯ СЕРИЯ':'ПЕРВАЯ СЕРИЯ'),fourth||sixth?1155:1187,50,'bold 18px Arial',gold)
text('АРТ-МОКАП',31,100,'bold 18px Arial',gold)
text('МОДЕЛЬ   /   THREE.JS',31,452,'bold 18px Arial',gold)
;(async()=>{
 for(const [j,id] of (sixth?[73,74,78,79,81]:fifth?[64,65,67,68,70]:fourth?[59,60,61,62,63]:third?[54,55,56,57,58]:second?[49,50,51,52,53]:[0,1,2,4,5]).entries()){
  const x=30+j*310
  const art=await loadImage('Art/'+id+'.png')
  const pic=await loadImage('QA/'+id+'-view.png')
  g.fillStyle='#fffaef';g.fillRect(x,116,300,300)
  const crop=id===79?568:id===68?561:id===0||id===50||id===53?602:626
  g.drawImage(art,0,0,627,crop,x,116+(id===68||id===79?14:0),300,crop/627*300)
  const w=Math.min(pic.width,pic.height)
  g.drawImage(pic,(pic.width-w)/2,0,w,pic.height,x,466,300,300)
  text(String(id).padStart(2,'0'),x+6,803,'bold 18px Arial',gold)
  text(names[id],x+45,803,id===61||fifth||sixth?'bold 20px Georgia':'bold 23px Georgia',cream)
 }
 fs.writeFileSync(sixth?'Trophies-6.jpg':fifth?'Trophies-5.jpg':fourth?'Trophies-4.jpg':third?'Trophies-3.jpg':second?'Trophies-2.jpg':'Trophies.jpg',canvas.toBuffer('image/jpeg',96))
})()
