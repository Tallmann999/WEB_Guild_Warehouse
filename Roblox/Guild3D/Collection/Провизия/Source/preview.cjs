const fs=require('fs'),sharp=require('sharp'),read=p=>fs.readFileSync(p,'utf8')
process.chdir(__dirname+'/..')
const rev='../../Review/',review=p=>read(rev+p)
const db=JSON.parse(review('resources.js').slice('window.db='.length))
const catalog=[],assets={},imgs={},thumbs={}
;(async()=>{
const {attach}=require('../../Review/collections.cjs')
for(let n of require('./series.cjs').ids){
 const id='item'+n,o=db.catalog.find(o=>o.id===id),p=o.pics.find(p=>p.label==='Карточка 2D')
 imgs[p.id]=db.imgs[p.id];thumbs[p.id]=db.thumbs[p.id]
 assets[id+'_old']=db.assets[id+'_old']
 const queue=[]
 const props=attach(n,p,assets,(file,label)=>{
   const key=file.includes('/UV/')?'uv'+n:file.includes('/QA/')?'tech48':'a'+n
   queue.push([file,key]);return {id:key,label}
 })
 for(const [file,key] of queue)imgs[key]=(await sharp('../../Review/'+file).webp(file.includes('/UV/')?{lossless:true}:{quality:95}).toBuffer()).toString('base64')
 catalog.push({...o,...props,file:'Models/'+n+'.glb'})
}
const app=review('app.js').replace('guild-review-v1','guild-provisions-v1').replace('net=location.protocol','net=false&&location.protocol')
const code='window.db='+JSON.stringify({...db,catalog,assets,imgs,thumbs})
let script=s=>'<script>'+s.replace(/<\/script/gi,'<\\/script')+'</script>'
fs.writeFileSync('Preview.html',review('index.html').replace(/<title>.*?<\/title>/,'<title>Провизия · 28 моделей</title>').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+review('style.css')+'</style>').replace('<script src="resources.js"></script>',()=>script(code)).replace('<script defer src="app.js"></script>',()=>script(app))+'<!-- '+review('Three-LICENSE.txt')+' -->')
})()
