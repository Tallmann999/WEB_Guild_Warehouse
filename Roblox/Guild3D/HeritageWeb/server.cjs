const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
http.createServer((req,res)=>{
 if(req.url==='/favicon.ico')return res.writeHead(204).end()
 if(req.url!=='/'||!['GET','HEAD'].includes(req.method))return res.writeHead(404).end()
 let f=path.join(__dirname,'Наследство.html')
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':fs.statSync(f).size,'Cache-Control':'no-store'})
 if(req.method==='HEAD')return res.end()
 fs.createReadStream(f).on('error',()=>res.destroy()).pipe(res)
}).listen(48335,'127.0.0.1')
