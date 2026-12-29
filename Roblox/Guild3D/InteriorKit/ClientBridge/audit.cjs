const fs=require('fs'),{zstdDecompressSync:unzip}=require('node:zlib'),assert=require('node:assert/strict')
const {data,list}=JSON.parse(fs.readFileSync('../../Heritage/bundle.json','utf8')),a=require('./anchors.json')
const read=k=>unzip(Buffer.from(data[k],'base64'))
const checks={},rows=[]
for(let [k,d] of Object.entries(list)){
 let count=0
 assert.equal(read(k+'Tex').length,d.size*d.size*4)
 for(let p of d.parts){
 let b=read(p.key),n=b.readUInt16LE(),t=b.readUInt16LE(2)
 assert(n>0&&t>0);assert.equal(b.length,4+n*20+t*6)
 let min=[Infinity,Infinity,Infinity],max=min.map(x=>-x)
 for(let j=0;j<n;j++){
 let off=4+j*20
 for(let r=0;r<3;r++){let q=b.readFloatLE(off+4*r);assert(Number.isFinite(q));min[r]=Math.min(min[r],q);max[r]=Math.max(max[r],q)}
 assert(Math.abs(Math.hypot(b.readInt8(off+12),b.readInt8(off+13),b.readInt8(off+14))/126-1)<.02)
 }
 for(let r=0;r<3;r++)assert(Math.abs(max[r]-min[r]-p.sz[r])<.001)
 for(let o=4+n*20;o<b.length;o+=2)assert(b.readUInt16LE(o)<n)
 p.triangles=t;count+=t
 }
 checks[k]={nodes:d.parts.length,triangles:count}
}
const products=Object.keys(list).filter(x=>/^I\d+$/.test(x))
assert.equal(products.length,28)
const pool=fs.readFileSync('../../Heritage/Rules.luau','utf8').match(/local pool=\{([^}]+)\}/)[1].split(',').map(Number)
assert.equal(pool.length,products.length)
const source=require('./validation.json')
for(let s of [1,2,3]){
 let p=list['K'+s].parts,house=list['H'+s].parts
 const name=n=>p.find(x=>x.name===n)
 const ground=house.find(x=>['Base','hall'].includes(x.name))
 assert(Math.abs(ground.center[1]+ground.sz[1]/2)<.01)
 assert.equal(p.filter(x=>/^Bin\d$/.test(x.name)).length,8)
 let delta=name('Bag').triangles+name('Parcel').triangles
 assert.equal(checks['K'+s].triangles-delta,source.find(x=>x.file==='Interior-'+s+'.glb').triangles)
 assert.equal(checks['K'+s].triangles+checks['H'+s].triangles-delta,source.find(x=>x.file==='Shop-'+s+'.glb').triangles)
 for(let n of ['Counter','Bench','Rack','Bag','Parcel',...a.bins.map((_,j)=>'Bin'+(j+1))]){
 let m=name(n),first=list.K1.parts.find(q=>q.name===n)
 for(let i of [0,2]){ // Compare undamaged back edge and far end of frame, not splinters.
 let ref=x=>x.center[i]+(n==='Rack'?(i===0?1:-1)*x.sz[i]/2:0)
 assert(Math.abs(ref(m)-ref(first))<.001)
 }
 }
 for(let [i,id] of pool.entries()){
 let m=list['I'+id].parts[0],slot=i%8,rack=name('Bin'+(slot+1)),target=a.bins[slot].center
 assert(Math.abs(target[2]-rack.center[2])<.001)
 let [x,y,z]=m.sz,deskScale=.81,shelfScale=.63
 assert(x*deskScale<1.63&&z*deskScale<1.63)
 assert(x*shelfScale/2+Math.abs(target[0]-14.67)<.925&&z*shelfScale/2<1.08)
 assert(y*shelfScale+target[1]<(slot<4?9.5:5.6))
 rows.push({stage:s,id,bin:slot+1,deskScale,shelfScale,binCenter:[target[0],target[1]+y*shelfScale/2,target[2]],benchCenterY:3.21+y*deskScale/2})
 }
}
assert.equal(a.slots.length,6)
for(let [i,[x,y,z]] of a.slots.entries()){
 assert(x-.855>=a.work[0]&&x+.855<=a.work[3]&&z-.925>=a.work[2]&&z+.925<=a.work[5])
 for(let [h,,k] of a.slots.slice(i+1))assert(Math.abs(x-h)>1.71||Math.abs(z-k)>1.85)
}
fs.writeFileSync('fit.json',JSON.stringify({checks,rows},null,2))
console.log('Verified',rows.length,'placements',Object.values(checks).reduce((a,r)=>a+r.nodes,0),'meshes')


