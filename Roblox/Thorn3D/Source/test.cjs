const {chromium}=require('playwright'),fs=require('fs'),sharp=require('sharp');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
 const p=await browser.newPage({viewport:{width:495,height:760}});
 p.on('pageerror',e=>console.log(e));p.on('console',e=>{if(e.type()==='error')console.log(e.text())});
 await p.goto(require('url').pathToFileURL(process.cwd()+'/Thorn.html')+'?clean');
 await p.waitForSelector('body[data-ready]',{timeout:10000});
 let comp=[];
 for(let i=0;i<4;i++){await p.locator('footer button').nth(i).evaluate(e=>e.click());comp.push({input:await p.screenshot(),left:i*495,top:0})}
 await sharp({create:{width:1980,height:760,channels:3,background:'white'}}).composite(comp).png().toFile('Views.png');
 await sharp('Views.png').resize(1440).png().toFile('QA/check.png');
 await p.setViewportSize({width:1250,height:820});
 await p.goto(require('url').pathToFileURL(process.cwd()+'/Thorn.html').href);
 await p.waitForSelector('body[data-ready]');
 await p.screenshot({path:'Preview.png'});
 for(const btn of await p.locator('nav button').all())await btn.click();
 await p.mouse.move(640,370);await p.mouse.down();await p.mouse.move(715,360);await p.mouse.up();await p.mouse.wheel(0,-200);await p.waitForTimeout(300);
 await p.screenshot({path:'QA/Detail.png'});
 await p.getByText('Сетка').click();await p.screenshot({path:'QA/Wire.png'});
 console.log('Three.js ready')
 }finally{await browser.close()}
})()
