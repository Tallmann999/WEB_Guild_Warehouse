'use strict'
// Render the actual GLBs in the local viewer and encode the loop without an external service.
const {dep}=require('./lib/deps.cjs')
const {chromium}=dep('playwright'),sharp=dep('sharp'),fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url'),{root}=require('./plan.cjs')
const out=path.join(root,'art/orbit-garden')
async function movie(){
 const chrome=process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'
 const browser=await chromium.launch({executablePath:fs.existsSync(chrome)?chrome:undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:960,height:680},reducedMotion:'reduce'})
  await page.goto(pathToFileURL(path.join(out,'index.html')).href+'?review',{timeout:85000})
  await page.waitForSelector('body[data-ready]',{timeout:45000})
  const width=640,height=364
  for(const [name,id,variant,n] of [['duel','weed',1,48],['watering','plot',3,72]]){
    const frames=[]
    await page.evaluate(([id,variant])=>{window.review.select(id,variant);window.review.pose(7)},[id,variant])
    for(let i=0;i<n;i+=8){
     const pack=await page.evaluate(([i,n,w,h])=>{
      const {time,cv,draw,view}=window.review
      const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
      const ctx=canvas.getContext('2d')
      const bg=ctx.createRadialGradient(w/2,h*.33,8,w/2,h*.5,w*.66)
      bg.addColorStop(0,'#3b5273');bg.addColorStop(1,'#101d34')
      const data=[]
      for(let j=i;j<Math.min(n,i+8);j++){
       time(view.config.duration*j/n);draw(w,h);ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
       ctx.drawImage(cv,0,0);data.push(canvas.toDataURL('image/png').split(',')[1])
      }
      return data
     },[i,n,width,height])
     for(const frame of pack)frames.push(await sharp(Buffer.from(frame,'base64')).removeAlpha().raw().toBuffer())
    }
    const filename=path.join(out,name+'.webp')
    await sharp(Buffer.concat(frames),{raw:{width,height:height*n,pageHeight:height,channels:3}})
     .webp({quality:86,effort:3,loop:0,delay:Array(n).fill(50)}).toFile(filename)
    const result=await sharp(filename,{animated:true}).metadata()
    // WebP coalesces identical frames during the hold at the end of watering.
    const ms=result.delay.reduce((a,b)=>a+b,0)
    if(result.pages<2 || ms!==50*n || result.width!==width || result.pageHeight!==height)throw Error('WebP animation duration or dimensions differ')
    console.log(name,n,fs.statSync(filename).size)
  }
 }finally{await browser.close()}
}
movie().catch(e=>{console.error(e.message.slice(0,300));process.exitCode=1})