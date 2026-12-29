// Run after "node collections-check.cjs --plants" in Review.
const fs=require('node:fs')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const category=process.argv.includes('--gear')?'Снаряжение':'Растения'
process.chdir(__dirname+'/../../'+category)
const names=JSON.parse(fs.readFileSync('Source/items.json'))

const ids=Object.keys(names).map(Number), views=['front','back','side','right']
const ink='#102826',panel='#193431',stage='#233635',paper='#fffaf0'
const cream='#f9efd8',gold='#f3c987',muted='#a8c9c1',rule='#3e5852'
const margin=30,gap=12,cell=300,left=270,top=166
const width=left+4*cell+3*gap+margin
const xAt=i=>left+i*(cell+gap)
const yAt=i=>top+i*(cell+gap)

function box(g,x,y,w,h,fill){
 g.fillStyle=fill
 g.fillRect(x,y,w,h)
}
function label(g,text,x,y,font,color=cream,align='left'){
 g.font=font
 g.fillStyle=color
 g.textAlign=align
 g.textBaseline='middle'
 g.fillText(text,x,y)
}
function page(title,headers,count){
 const canvas=createCanvas(width,yAt(count)-gap+margin)
 const g=canvas.getContext('2d')
 g.imageSmoothingEnabled=true
 g.imageSmoothingQuality='high'
 box(g,0,0,width,canvas.height,ink)
 label(g,'ГИЛЬДИЯ ТРОФЕЕВ   /   '+category.toUpperCase(),margin,28,'bold 16px Arial',gold)
 label(g,title,margin,75,'bold 40px Georgia')
 label(g,count===2?'1 000 треугольников':ids.length+' предметов    /    по 1 000 треугольников',width-margin,74,'22px Arial',muted,'right')
 box(g,margin,111,width-2*margin,1,rule)
 for(const [col,heading] of headers.entries()){
  label(g,heading,xAt(col)+cell/2,140,'bold 17px Arial',gold,'center')
 }
 return canvas
}

// Keep every source quadrant intact. For a model, only trim the known uniform
// background, including the thin ends of roots even in very wide screenshots.
function frame(image,index){
 if(index!==undefined){
  const w=image.width/2,h=image.height/2
  return {image,x:index%2*w,y:(index>>1)*h,w,h,art:true}
 }
 const {width:w,height:h}=image
 const g=createCanvas(w,h).getContext('2d')
 g.drawImage(image,0,0)
 const data=g.getImageData(0,0,w,h).data
 let x0=w,x1=-1,y0=h,y1=-1
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=4*(y*w+x)
  if(data[k]===35&&data[k+1]===54&&data[k+2]===53)continue
  x0=Math.min(x,x0);x1=Math.max(x,x1)
  y0=Math.min(y,y0);y1=Math.max(y,y1)
 }
 if(x1<0)throw Error('Пустой рендер '+image.src)
 return {image,x:x0,y:y0,w:x1-x0+1,h:y1-y0+1,art:false}
}
function draw(g,col,row,f){
 const x=xAt(col),y=yAt(row)
 const scale=(cell-(f.art?14:38))/Math.max(f.w,f.h)
 const w=f.w*scale,h=f.h*scale
 box(g,x,y,cell,cell,f.art?paper:stage)
 g.drawImage(f.image,f.x,f.y,f.w,f.h,x+(cell-w)/2,y+(cell-h)/2,w,h)
}

async function build(){
 const all=page('От рисунка к модели',['АРТ-МОКАП','3D   /   СПЕРЕДИ','3D   /   СЛЕВА','3D   /   СЗАДИ'],ids.length)
 const grid=all.getContext('2d')
 const nameWidth=left-gap-margin
 for(const [row,id] of ids.entries()){
  const sheet=await loadImage('Art/'+id+'.png')
  const art=views.map((_,k)=>frame(sheet,k))
  const model=await Promise.all(views.map(async key=>frame(await loadImage('QA/'+id+'-'+key+'.png'))))
  const number='№ '+String(id).padStart(2,'0')
  const pair=page(number+'   '+names[id],['СПЕРЕДИ','СЗАДИ','СЛЕВА','СПРАВА'],2)
  const g=pair.getContext('2d')
  for(const [i,title] of ['Арт-мокап','Модель'].entries()){
   box(g,margin,yAt(i),nameWidth,cell,panel)
   label(g,title,margin+22,yAt(i)+cell/2-14,'bold 28px Georgia')
   label(g,i?'Three.js':'Четыре ракурса',margin+22,yAt(i)+cell/2+24,'18px Arial',muted)
  }
  for(let k=0;k<4;k++){
   draw(g,k,0,art[k])
   draw(g,k,1,model[k])
  }
  fs.writeFileSync('QA/'+id+'-compare.jpg',pair.toBuffer('image/jpeg',96))

  const y=yAt(row),x=margin+22
  box(grid,margin,y,nameWidth,cell,panel)
  label(grid,number,x,y+85,'bold 22px Arial',gold)
  box(grid,x,y+111,46,2,gold)
  names[id].split(' ').forEach((word,n)=>label(grid,word,x,y+154+38*n,word.length>9?'bold 25px Georgia':'bold 29px Georgia'))
  ;[art[0],model[0],model[2],model[1]].forEach((f,col)=>draw(grid,col,row,f))
 }
 fs.writeFileSync('Обзор.jpg',all.toBuffer('image/jpeg',96))
}
build().catch(error=>{console.error(error);process.exitCode=1})
