const fs=require('fs'),sharp=require('sharp'),assert=require('node:assert/strict')
process.chdir(__dirname+'/..')
;(async()=>{
 const layers=[],audit=[]
 const html=fs.readFileSync('Preview.html','utf8')
 const db=JSON.parse(html.split('<script>window.db=')[1].split('</script>')[0])
 const {ids,batch}=require('./series.cjs'),first=Number(process.argv[2]||40),group=batch(first)
 assert.equal(db.catalog.length,ids.length)
 for(let i of ids){
  const item=db.catalog.find(o=>o.num===i),buf=fs.readFileSync('Models/'+i+'.glb')
  assert.ok(buf.equals(Buffer.from(db.assets[item.id],'base64')))
  assert.ok(db.imgs[item.uvPic]&&db.imgs[item.pics[0].id])
  const meta=JSON.parse(buf.subarray(20,20+buf.readUInt32LE(12)).toString())
  const p=meta.meshes[0].primitives[0],tris=meta.accessors[p.indices].count/3
  assert.equal(tris,1000);assert.ok(meta.materials[0].normalTexture&&meta.materials[0].pbrMetallicRoughness.metallicRoughnessTexture)
  assert.ok(p.attributes.TEXCOORD_0!=null&&p.attributes.TANGENT!=null)
  if(i===48)assert.ok(db.imgs.tech48&&item.pics.length===3)
  if(!group.includes(i))continue
  const q=JSON.parse(fs.readFileSync('QA/'+i+'.json'))
  assert.equal(q.overlap,0)
  for(const [key,sz] of [['BaseColor',1536],['Normal',768],['Roughness',768],['UV',1536]]){
   const f=key==='UV'?'UV/'+i+'.png':'Maps/'+i+'-'+key+'.png'
   let a=await sharp(f).metadata();assert.equal(a.width,sz);assert.equal(a.height,sz)
  }
  audit.push({id:i,title:item.title,triangles:tris,bytes:buf.length,uvIslands:q.charts,overlap:q.overlap})
  for(const v of ['view','wire'])layers.push({input:await sharp('QA/'+i+'-'+v+'.png').resize(300).png().toBuffer(),top:v==='view'?0:300,left:300*group.indexOf(i)})
 }
 console.table(audit)
 await sharp({create:{width:300*group.length,height:600,channels:3,background:'#233635'}}).composite(layers).jpeg({quality:94}).toFile('QA/mesh-'+first+'.jpg')
})()


