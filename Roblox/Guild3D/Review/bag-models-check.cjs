// Offline check of the actual GLBs in Library.html, including the two studies.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const {chromium}=require('playwright')
const rows=require('./inventory.json').filter(x=>/^item\d+$/.test(x.id)).sort((a,b)=>a.num-b.num)
const additions=[11,18,19,20,21,22,23,25,26,27,28,29]
const frames=[]
process.chdir(__dirname)

async function contact(ids,cols,cell,heading,name){
 const margin=32,gap=10,top=118,h=cell+50
 const W=2*margin+cols*(cell+gap)-gap,H=top+Math.ceil(ids.length/cols)*(h+gap)+margin-gap
 const c=createCanvas(W,H),g=c.getContext('2d')
 const fill=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 const label=(x,y,text,font,color,align='left',max=W)=>{
  g.font=font;g.fillStyle=color;g.textAlign=align;g.fillText(text,x,y,max)
 }
 fill(0,0,W,H,'#0e2423')
 label(margin,37,'ГИЛЬДИЯ ТРОФЕЕВ   /   REVIEW','bold 17px Arial','#f3c987')
 label(margin,86,heading,'bold 38px Georgia','#fdf1d9')
 label(W-margin,82,ids.length+' моделей     /     Three.js','22px Arial','#b4d2c8','right')
 for(const [i,n] of ids.entries()){
  const x=margin+(i%cols)*(cell+gap),y=top+Math.floor(i/cols)*(h+gap)
  fill(x,y,cell,h,'#233635')
  const pic=await loadImage(frames[n])
  g.drawImage(pic,x,y,cell,cell)
  fill(x,y+cell,cell,50,'#193431')
  label(x+12,y+cell+32,String(n).padStart(2,'0'),'bold 16px Arial','#f3c987')
  label(x+46,y+cell+32,rows[n].title,'bold '+(cols===4?22:17)+'px Georgia','#f9efd8','left',cell-56)
 }
 fs.writeFileSync('../Collection/'+name+'.jpg',c.toBuffer('image/jpeg',96))
}
async function check(){
 assert.deepEqual(rows.map(x=>x.num),Array.from({length:84},(_,i)=>i))
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({offline:true,viewport:{width:1540,height:1010}}),errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
  await page.goto(pathToFileURL(path.resolve('Library.html')).href+'#item0',{timeout:120000})
  await page.waitForSelector('canvas[data-ready=item0]',{timeout:60000})
  await page.selectOption('#category','')
  for(const row of rows){
   const {id,num}=row
   assert.equal(row.kind,'GLB')
   await page.locator('#list [data-id="'+id+'"]').evaluate(b=>b.click())
   await page.waitForSelector('canvas[data-ready="'+id+'"]')
   const shot=await page.evaluate(async ({title,num,pics})=>{
    if(document.querySelector('h1').innerText!==title)throw Error(title)
    for(const p of pics){
     const im=new Image()
     im.src='data:image/webp;base64,'+window.db.imgs[p.id]
     await im.decode()
    }
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    const source=document.querySelector('#mesh canvas'),c=document.createElement('canvas')
    c.width=source.width;c.height=source.height
    const g=c.getContext('2d',{willReadFrequently:true})
    g.drawImage(source,0,0)
    const data=g.getImageData(0,0,c.width,c.height).data
    let x0=c.width,x1=-1,y0=c.height,y1=-1,count=0
    for(let i=3;i<data.length;i+=4)if(data[i]>40){
     const x=(i>>2)%c.width,y=Math.floor((i>>2)/c.width)
     x0=Math.min(x,x0);x1=Math.max(x,x1)
     y0=Math.min(y,y0);y1=Math.max(y,y1);count++
    }
    if(count<1000)throw Error('Пустой вид '+num)
    if(!x0||!y0||x1===c.width-1||y1===c.height-1)throw Error('Край кадра '+num)
    let w=x1-x0+1,h=y1-y0+1,m=360/Math.max(w,h)
    const out=document.createElement('canvas')
    out.width=out.height=410
    const ctx=out.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(c,x0,y0,w,h,(410-w*m)/2,(410-h*m)/2,w*m,h*m)
    return out.toDataURL().split(',')[1]
   },row)
   frames[num]=Buffer.from(shot,'base64')
   if(num%12===11)console.log(num+1,'/ 84')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
 await contact(additions,4,300,'Последние 12 находок','Находки-12')
 await contact(rows.map(r=>r.num),7,250,'Все находки из мешков','Находки-84')
}
check().catch(e=>{console.error(e.stack.slice(0,1500));process.exitCode=1})
