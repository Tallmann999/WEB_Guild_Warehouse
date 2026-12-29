const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
process.chdir(__dirname+'/..')
const start=Number(process.argv[2]||30);const canvas=createCanvas(1176,140+344*require('./series.cjs').batch(start).length),c=canvas.getContext('2d')
const text=(s,x,y,style,color)=>{c.fillStyle=color;c.font=style;c.fillText(s,x,y)}
const gold='#ecc98e',cream='#fff9ed',green='#102726',names=require('./items.json')
c.fillStyle=green;c.fillRect(0,0,1176,1860)
text('Провизия',32,58,'bold 44px Georgia',cream)
text('ГИЛЬДИЯ ТРОФЕЕВ     /     '+(start===30?'01 — 05':start===35?'06 — 10':start===40?'11 — 15':start===45?'16 — 20':start===69?'21 — 24':'25 — 28'),795,51,'bold 18px Arial',gold)
for(let [x,label] of [[35,'АРТ-МОКАП'],[423,'МОДЕЛЬ   /   THREE.JS'],[816,'ОБРАТНАЯ СТОРОНА']])text(label,x,107,'bold 18px Arial',gold)
;(async()=>{
for(let [row,i] of require('./series.cjs').batch(start).entries()){
 const y=126+row*344
 c.fillStyle='#233635';c.fillRect(24,y,1128,298)
 c.fillStyle='#fefaf0';c.fillRect(24,y,369,298)
 const trim=i===42||i===43?26:i===69||i===83?46:0
 if(i===48)c.drawImage(await loadImage('../../mesh/originals/48.png'),96,y+14,226,270)
 else c.drawImage(await loadImage('Art/'+i+'.png'),0,0,627,627-trim,60,y,298,298*(627-trim)/627)
 for(let [x,file] of [[432,'view'],[807,'back']])c.drawImage(await loadImage('QA/'+i+'-'+file+'.png'),x,y,298,298)
 text('ID '+i,34,y+330,'bold 17px Arial',gold)
 text(names[i],109,y+330,'bold 23px Georgia',cream)
}
fs.writeFileSync(start===30?'Comparison.jpg':start===35?'Next.jpg':start===40?'Third.jpg':start===45?'Fourth.jpg':start===69?'Fifth.jpg':'Sixth.jpg',canvas.toBuffer('image/jpeg',96))
})()






