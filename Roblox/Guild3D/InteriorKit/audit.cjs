const fs=require('fs'),q=require('./QA/quality.json'),ok=require('node:assert')
let report=[]
for(let entry of [...q.items,...q.rooms]){
 let b=fs.readFileSync(entry.path),len=b.readUInt32LE(12),j=JSON.parse(b.slice(20,20+len))
 let geo=0,uv=0,count=0,peak=0
 function attr(i){let a=j.accessors[i],v=j.bufferViews[a.bufferView],off=28+len+v.byteOffset+(a.byteOffset||0),n=a.count*({VEC2:2,VEC3:3,SCALAR:1})[a.type];return new ({5123:Uint16Array,5126:Float32Array})[a.componentType](b.buffer,b.byteOffset+off,n)}
 for(let m of j.meshes){
 let n=0
 for(let p of m.primitives){
 let index=attr(p.indices),pos=attr(p.attributes.POSITION),map=attr(p.attributes.TEXCOORD_0)
 n+=index.length/3
 ok(map.every(a=>a>=0&&a<=1))
 for(let i=0;i<index.length;i+=3){
 let [a,h,c]=index.subarray(i,i+3)
 function d(k,t,u){return (k[t*h+u]-k[t*a+u])}
 function area(k,t,u,v){return d(k,t,u)*(k[t*c+v]-k[t*a+v])-d(k,t,v)*(k[t*c+u]-k[t*a+u])}
 if(Math.hypot(area(pos,3,0,1),area(pos,3,1,2),area(pos,3,2,0))<1e-10)geo++
 if(Math.abs(area(map,2,0,1))<1e-12)uv++
 }
 }
 peak=Math.max(peak,n);ok(n<=500);count+=n*j.nodes.filter(x=>x.mesh===j.meshes.indexOf(m)).length
 }
 ok(count===entry.triangles)
 if(!entry.id){
 let bins=j.nodes.filter(x=>/^Rack\.Bin\d+$/.test(x.name))
 ok(bins.length===8&&new Set(bins.map(x=>x.translation[2])).size===4&&new Set(bins.map(x=>x.translation[1])).size===2)
 ok(j.nodes.find(x=>x.name==='Counter.Body').translation.join(',')==='3,0,-9.5')
 }
 report.push({path:entry.path,peak,count,geo,uv})
}
console.log(report.filter(x=>x.geo||x.uv));console.log(report.length,'files, max',Math.max(...report.map(a=>a.peak)))
fs.writeFileSync('QA/mesh.json',JSON.stringify(report,null,2))

