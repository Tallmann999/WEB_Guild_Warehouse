// Run from InteriorStudy. Preserve only texture samples referenced by existing Fit demo.
const fs=require('node:fs'), {PNG}=require('pngjs')
function patch(path,from,to){
 const s=fs.readFileSync(path,'utf8')
 if(!s.includes(from))throw Error(path)
 fs.writeFileSync(path,s.replace(from,to))
}
const {width,height,data}=PNG.sync.read(fs.readFileSync('art/ruin-entry-v3.png'))
const out=new PNG({width,height})
out.data.fill(0)
let count=0
for(const m of fs.readFileSync('fit.js','utf8').matchAll(/swatch\((\d+),(\d+),(\d+),(\d+)\)/g)){
 const [,x,y,w,h]=m.map(Number)
 for(let row=y-2;row<y+h+2;row++){
 const a=(row*width+x-2)*4
 data.copy(out.data,a,a,a+(w+4)*4)
 }
 count++
}
if(count!==7)throw Error('check UV')
fs.writeFileSync('fit-uv.png',PNG.sync.write(out))
patch('fit.mjs',"pics:['cottage','lodge-cutaway','ruin-entry-v3'].map(n=>'data:image/png;base64,'+b64('art/","texture:'data:image/png;base64,'+b64('fit-uv.png'),pics:['1-front','3-plan','1-inside'].map(n=>'data:image/png;base64,'+b64('Stages/")
patch('fit.js','loadAsync(data.pics[2])','loadAsync(data.texture)')
patch('fit.js','Б · Художественный разрез','Б · План гильдии')
patch('fit.js','Новая расстановка','Прототип до фиксации планов')
patch('fit-template.html','Большой дом · эскиз','Зал гильдии')
fs.writeFileSync('build.cjs',"require('./stages.cjs')\nrequire('node:fs').copyFileSync('Stages.html','Plan.html')\n")

