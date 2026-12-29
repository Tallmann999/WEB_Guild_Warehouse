'use strict'
// A short request becomes a new batch outside the game's runtime. No external API or credentials.
const fs=require('node:fs'),path=require('node:path')
const {root,input}=require('./plan.cjs')
const {dep}=require('./lib/deps.cjs')
async function start([slug,object,art,coords],dry=false){
 if(!/^[a-z][a-z0-9-]*$/.test(slug||'')||!object||!art)throw Error('Usage: new.cjs slug "Object description" reference.png [x,y,width,height] [--dry-run]')
 const reference=path.relative(root,input(art)).replaceAll('\\','/')
 const {width:w,height:h}=await dep('sharp')(input(reference)).metadata()
 const box=coords?coords.split(',').map(Number):null
 if(box){
  const [x,y,width,height]=box
  if(box.length!==4||!box.every(Number.isInteger)||x<0||y<0||width<1||height<1||x+width>w||y+height>h)throw Error('Invalid area on '+w+' x '+h+' art')
 }
 const id='orbit-'+slug
 const batch={id,title:object,recipeDir:id,references:[reference],camera:{height:26.8,distance:29.7,projection:'orthographic'},
  defaults:{triangleLimit:1000,sheetSize:1024},assets:[{id:slug,name:object,
    subject:'Выдели только предмет «'+object+'». Воспроизведи его конструкцию и материал.'+
     (box?' Ищи его на первом рисунке в области от левого верхнего угла в пикселях (x, y, ширина, высота) ['+box.join(', ')+'] при размере '+w+' × '+h+'.':''),
    ...(box?{region:box}:{}),clips:[]}]}
 const design={[slug]:{seen:'',inferred:'',construction:'',material:'',motion:'',params:{scale:.01,texture:512}}}
 if(dry)return {batch,design}
 const file=path.join(__dirname,id+'.json'),folder=path.join(__dirname,id)
 if([file,folder,path.join(root,'art',id)].some(p=>fs.existsSync(p)))throw Error('Batch exists. Reuse it or choose a new slug')
 fs.mkdirSync(folder)
 const json=(file,value)=>fs.writeFileSync(file,JSON.stringify(value,null,2)+'\n',{flag:'wx'})
 json(file,batch)
 json(path.join(folder,'design.json'),design)
 return {manifest:path.relative(root,file).replaceAll('\\','/'),reference:[w,h],region:box}
}
module.exports=start
if(require.main===module)start(process.argv.slice(2).filter(s=>s!=='--dry-run'),process.argv.includes('--dry-run'))
 .then(x=>console.log(JSON.stringify(x,null,2))).catch(e=>{console.error(e.message);process.exitCode=1})
