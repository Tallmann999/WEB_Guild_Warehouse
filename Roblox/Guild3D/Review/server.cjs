const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const port=Number(process.argv[2]||48325),host='127.0.0.1:'+port,valid=new Set(JSON.parse(fs.readFileSync('inventory.json','utf8').replace(/^\uFEFF/,'')).map(o=>o.id))
const file=port===48325?'decisions.json':'qa-decisions.json'
const files={'/':['index.html','text/html'],'/style.css':['style.css','text/css'],'/app.js':['app.js','text/javascript'],'/resources.js':['resources.js','text/javascript']}
http.createServer((req,res)=>{
 const end=(code,msg='')=>{res.writeHead(code);res.end(msg)}
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff')
 if(req.headers.host!==host||req.headers.origin&&req.headers.origin!=='http://'+host)return end(403)
 if(req.url==='/decisions'){
 res.setHeader('Content-Type','application/json; charset=utf-8')
 if(req.method==='GET')return end(200,fs.existsSync(file)?fs.readFileSync(file):'{}')
 if(req.method!=='POST'||req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return end(403)
 let str=''
 req.setEncoding('utf8');req.on('data',s=>{str+=s;if(str.length>1000000)req.destroy()})
 req.on('end',()=>{try{
 const {time,data}=JSON.parse(str)
 if(!Number.isSafeInteger(time)||Math.abs(time-Date.now())>3600000||!data||typeof data!=='object'||Array.isArray(data))throw Error()
 for(let [key,d] of Object.entries(data)){
 if(!valid.has(key)||!d||typeof d!=='object'||Array.isArray(d))throw Error()
 for(let [k,v] of Object.entries(d))if(k==='note'?typeof v!=='string'||v.length>3000:!['art','mesh','draft'].includes(k)||!['del','ok','redo'].includes(v))throw Error()
 }
 if(fs.existsSync(file)&&JSON.parse(fs.readFileSync(file)).time>time)return end(409)
 fs.writeFileSync(file+'.next',JSON.stringify({time,data},null,2));fs.renameSync(file+'.next',file);end(200,'{}')
 }catch{end(400,'{}')}});return
 }
 if(!['GET','HEAD'].includes(req.method)||!Object.hasOwn(files,req.url))return end(404)
 let [f,mime]=files[req.url];res.setHeader('Content-Type',mime+'; charset=utf-8');res.setHeader('Content-Length',fs.statSync(f).size)
 if(req.method==='HEAD')return res.end()
 fs.createReadStream(f).pipe(res)
}).listen(port,'127.0.0.1')
