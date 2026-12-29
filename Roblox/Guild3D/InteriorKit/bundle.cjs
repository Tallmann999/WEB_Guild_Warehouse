const fs=require('fs'),zip=new (require('jszip'))(),q=require('./QA/quality.json')
const data=q.items.map(a=>'## '+a.id+' · '+a.title+'\n\n'+a.triangles+' треуг. · '+a.islands+' UV-остр. · '+a.tex+'² · XYZ '+a.ext.join(' × ')+' · '+a.slot+'\n\n[GLB]('+a.path+') · [UV](UV/'+a.name+'.svg) · [Цвет](Textures/'+a.name+'.png) · [MR](Textures/'+a.name+'-MR.png)\n\n'+a.note+'\n\nПри интеграции в игру — '+a.action).join('\n\n')
fs.writeFileSync('Каталог.md','# Комплект зала · '+q.items.length+' моделей\n\nНомер соответствует листу и ряду исходного альбома. Габариты измерены до размещения в зале. Текст требований и анимации приведён для сверки модели с заданием.\n\n'+data)
const add=f=>zip.file(f,fs.readFileSync(f))
for(let dir of ['Items','Textures','UV'])for(let f of fs.readdirSync(dir))add(dir+'/'+f)
for(let s of [1,2,3]){add('Interior-'+s+'.glb');add('Placement-'+s+'.json');add('QA/s'+s+'-0.jpg')}
for(let f of ['Интерьеры.html','ТЗ.md','Каталог.md','QA/quality.json','QA/mesh.json','QA/parts.jpg','QA/rooms.jpg','QA/portrait.jpg','QA/opened.jpg','QA/bag-uv.jpg','QA/night.jpg'])add(f)
zip.file('Three-LICENSE.txt',fs.readFileSync('../vendor/LICENSE'))
const file='Интерьеры.zip'
zip.generateNodeStream({streamFiles:true,compression:'DEFLATE',compressionOptions:{level:4}}).pipe(fs.createWriteStream(file)).on('finish',async()=>{
let z=await require('jszip').loadAsync(fs.readFileSync(file),{checkCRC32:true})
console.log('CRC OK',Object.keys(z.files).length,fs.statSync(file).size)
})
