const http = require('node:http'), fs = require('node:fs'), path=require('node:path')
const routes=new Map([
 ['/', ['Дома.html','text/html; charset=utf-8']],
 ['/1.glb',['House-1.glb','model/gltf-binary']],
 ['/2.glb',['House-2.glb','model/gltf-binary']],
 ['/spec',['ТЗ.md','text/plain; charset=utf-8']],
 ['/zip',['ModularHouse.zip','application/zip']],
 ['/preview',['QA/compare.jpg','image/jpeg']]
])
http.createServer((req,res)=>{
 if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end()
 const route=req.url.split('?')[0],r=routes.get(route)
 if(route==='/favicon.ico')return res.writeHead(204).end()
 if(!r)return res.writeHead(404).end()
 const file=path.join(__dirname,r[0])
 fs.stat(file,(err,stat)=>{
  if(err)return res.writeHead(404).end()
  res.writeHead(200,{'Content-Type':r[1],'Content-Length':stat.size,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
  if(req.method==='HEAD')return res.end()
  fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
 })
}).listen(48332,'127.0.0.1')
