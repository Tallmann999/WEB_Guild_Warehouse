const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')
const server = http.createServer((req,res)=>{
 if(!['127.0.0.1:48384','localhost:48384'].includes(req.headers.host)||!['GET','HEAD'].includes(req.method)||!['/','/Collection.html'].includes(req.url)){
  res.writeHead(404).end()
  return
 }
 fs.readFile(path.join(__dirname,'Collection.html'),(err,html)=>{
  if(err){res.writeHead(500).end();return}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':html.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
  res.end(html)
 })
})
server.listen(48384,'127.0.0.1')

