const fs=require('node:fs'),path=require('node:path')
const routes={'/':['Ремонт.html','text/html; charset=utf-8'],'/kit':['Shop.zip','application/zip'],'/spec':['README.md','text/plain; charset=utf-8'],'/rooms':['plan3.jpg','image/jpeg'],'/parts':['house3.jpg','image/jpeg']}
for(let i=1;i<=3;i++)routes['/'+i+'.glb']=['Shop-'+i+'.glb','model/gltf-binary']
require('node:http').createServer((req,res)=>{
 if(!['GET','HEAD'].includes(req.method)||!Object.hasOwn(routes,req.url.split('?')[0])){res.writeHead(404);res.end();return}
 let [f,m]=routes[req.url.split('?')[0]],p=path.resolve(__dirname,f)
 if(!fs.existsSync(p)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':m,'Cache-Control':'no-store','Content-Length':fs.statSync(p).size,...(m==='application/zip'?{'Content-Disposition':'attachment; filename="Shop.zip"'}:{})})
 if(req.method==='HEAD')res.end();else fs.createReadStream(p).pipe(res)
}).listen(48337,'127.0.0.1')

