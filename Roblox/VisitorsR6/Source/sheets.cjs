const {chromium}=require('playwright'),fs=require('fs'),p=require('path'),sharp=require('sharp');
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
 try{
 const w=await b.newPage({viewport:{width:980,height:752},reducedMotion:'reduce'});w.setDefaultTimeout(7500);
 let four=[];
 for(let id of ['Gaston','Hald','Bran','Rowan']){
 await w.goto(require('url').pathToFileURL(p.resolve(id,'index.html')).href);
 await w.waitForSelector('body[data-ready=true]');
 await w.addStyleTag({content:'header,aside,.identity,.tools,#compass,#tiles,#open,#exitPart{visibility:hidden!important}'});
 let samples=[];
 for(let i=0;i<6;i++){
 await w.keyboard.press(String(i+1));
 await w.waitForTimeout(330);
 let frame=await w.locator('#stage canvas').screenshot();
 let thumb=await sharp(frame).resize(364,401,{fit:'cover'}).png().toBuffer();
 if(!i)four.push({input:thumb,left:four.length*364,top:0});
 samples.push({input:thumb,left:i%3*364,top:Math.floor(i/3)*401})
 }
 await sharp({create:{width:1092,height:802,channels:3,background:'#f7efd9'}}).composite(samples).png().toFile(id+'/Views.png');
 console.log(id)
 }
 await sharp({create:{width:1456,height:401,channels:3,background:'#f7efd9'}}).composite(four).png().toFile('Fitting.png');
 } finally{await b.close()}
})()
