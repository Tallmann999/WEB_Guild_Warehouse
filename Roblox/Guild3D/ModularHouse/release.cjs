const fs=require('fs'),ZIP=require('jszip'),assert=require('assert/strict')
;(async()=>{
let zip=new ZIP(),one=require('./House-1.json'),two=require('./House-2.json')
const names=[...new Set([...Object.keys(one.stats),...Object.keys(two.stats)])]
let rows=['Модуль;Треугольники I;Треугольники II;Начало I (мс);Начало II (мс);Группа']
for(let id of names)rows.push([id,one.stats[id]??0,two.stats[id]??0,...[one,two].map(j=>j.meta[id]?Math.round(1000*j.meta[id].t):''),(one.meta[id]||two.meta[id]).layer].join(';'))
fs.writeFileSync('Модули.csv','\ufeff'+rows.join('\r\n'))
for(let n of [1,2]){
 let a=require('./QA/audit'+n+'.json').before,d=n===1?one:two
 assert(a.meshTriangles<=10000&&a.meshTriangles===d.triangles&&a.bytes===d.bytes)
 assert(!a.validation.numErrors&&!a.validation.numWarnings)
}
const files=['ТЗ.md','Модули.csv','Дома.html','build.mjs','export.mjs','pack.cjs','test.cjs','show.js','template.html','review.cjs','server.cjs','release.cjs',...fs.readdirSync('.').filter(n=>n.startsWith('House-')),...fs.readdirSync('QA').filter(n=>n.endsWith('.jpg')&&n!=='check.jpg'||/^(audit[12]|offline)\.json$/.test(n)).map(n=>'QA/'+n)]
for(let f of files)zip.file(f,fs.readFileSync(f))
let out=await zip.generateAsync({type:'nodebuffer',compression:'DEFLATE',compressionOptions:{level:4}})
await ZIP.loadAsync(out,{checkCRC32:true})
fs.writeFileSync('ModularHouse.zip',out)
console.log(names.length,files.length,out.length)
})()
