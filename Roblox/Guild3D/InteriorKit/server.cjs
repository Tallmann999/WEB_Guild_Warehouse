const fs=require('node:fs'),path=require('node:path')
const routes={'/':['Интерьеры.html','text/html; charset=utf-8'],'/kit':['Интерьеры.zip','application/zip'],'/spec':['ТЗ.md','text/plain; charset=utf-8'],'/rooms':['QA/rooms.jpg','image/jpeg'],'/parts':['QA/parts.jpg','image/jpeg']}
for(let i=1;i<=3;i++)routes['/'+i+'.glb']=['Interior-'+i+'.glb','model/gltf-binary']
require('node:http').createServer((req,res)=>{
 if(!['GET','HEAD'].includes(req.method)||!Object.hasOwn(routes,req.url.split('?')[0])){res.writeHead(404);res.end();return}
 let [f,m]=routes[req.url.split('?')[0]],p=path.resolve(__dirname,f)
 if(!fs.existsSync(p)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':m,'Cache-Control':'no-store','Content-Length':fs.statSync(p).size,...(m==='application/zip'?{'Content-Disposition':'attachment; filename="InteriorKit.zip"'}:{})})
 if(req.method==='HEAD')res.end();else fs.createReadStream(p).pipe(res)
}).listen(48333,'127.0.0.1')
