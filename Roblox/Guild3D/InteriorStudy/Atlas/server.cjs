const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
http.createServer((req,res)=>{
 let f=new Map([['/',['Дом.html','text/html; charset=utf-8']],['/archive',['Guild-Art.zip','application/zip']],['/spec',['ТЗ.md','text/plain; charset=utf-8']]]).get(req.url)
 if(!['127.0.0.1:48331','localhost:48331'].includes(req.headers.host)||!f||!['HEAD','GET'].includes(req.method))return res.writeHead(404).end()
 const p=path.join(__dirname,f[0])
 if(!fs.existsSync(p))return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':f[1],'Cache-Control':'no-store','Content-Length':fs.statSync(p).size,'X-Content-Type-Options':'nosniff',...(req.url==='/archive'?{'Content-Disposition':'attachment; filename=Guild-Art.zip'}:{})})
 fs.createReadStream(p).pipe(res)
}).listen(48331,'127.0.0.1')
