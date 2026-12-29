const fs=require('node:fs'),assert=require('node:assert/strict')
process.chdir(__dirname)
const resource=path=>JSON.parse(fs.readFileSync(path,'utf8').slice('window.db='.length))
const db=resource('resources.js'),old=process.argv[2]?resource(process.argv[2]):null
if(old)assert.deepEqual(old.catalog.map(c=>c.id),db.catalog.map(c=>c.id))
const stats={}
const plants=[]
for(const [i,row] of db.catalog.entries()){
 const before=old?.catalog[i]
 if(before){
 assert.equal(row.title,before.title)
 for(const pic of before.pics){
  const key=row.pics.find(p=>p.label===pic.label)?.id
  assert.ok(key&&db.imgs[key]===old.imgs[pic.id],row.id+' '+pic.label)
 }
 }
 if(!row.collection)continue
 if(old)assert.equal(db.assets[row.id+'_old']===old.assets[row.id+'_old'],true)
 const source=fs.readFileSync('../'+row.file)
 assert.ok(source.equals(Buffer.from(db.assets[row.id],'base64')))
 const json=JSON.parse(source.subarray(20,20+source.readUInt32LE(12)).toString())
 const p=json.meshes[0].primitives[0],m=json.materials[p.material]
 assert.ok(m.normalTexture&&m.pbrMetallicRoughness.metallicRoughnessTexture&&m.pbrMetallicRoughness.baseColorTexture)
 assert.equal(json.accessors[p.indices].count,3000)
 assert.ok(db.imgs[row.uvPic]&&db.imgs[row.pics[0].id]&&db.thumbs[row.thumb])
 const q=JSON.parse(fs.readFileSync('../Collection/'+row.cat+'/QA/'+row.num+'.json'))
 assert.equal(q.overlap,0)
 if(['Растения','Снаряжение'].includes(row.cat)){
  if(row.cat==='Растения')plants.push(row.num)
  assert.equal(row.file,'Collection/'+row.cat+'/Models/'+row.num+'.glb')
  assert.equal(row.sheet&&row.draft&&row.uv,true)
  assert.deepEqual(row.pics.map(pic=>pic.label),['4 ракурса','Карточка 2D',...(row.num===23?['Исходный лист']:[])])
  assert.ok(row.pics.every(pic=>db.imgs[pic.id])&&db.assets[row.id+'_old'])
  assert.equal(q.triangles,1000)
  assert.equal(q.parts.reduce((n,[,count])=>n+count,0),1000)
  assert.equal(json.meshes.length,1)
  assert.equal(json.meshes[0].primitives.length,1)
  assert.equal(json.materials.length,1)
  for(const key of ['NORMAL','TEXCOORD_0','TANGENT'])assert.equal(json.accessors[p.attributes[key]].count,json.accessors[p.attributes.POSITION].count)
 }
 const r=stats[row.cat]??={entries:0,triangles:0,bytes:0}
 r.entries++;r.triangles+=q.triangles;r.bytes+=source.length
}
assert.equal(stats['Трофеи'].entries,31)
assert.equal(stats['Провизия'].entries,28)
assert.equal(stats['Минералы'].entries,6)
assert.deepEqual(plants,[6,7,8,9,10,11])
assert.equal(stats['Растения'].triangles,6000)
assert.equal(stats['Снаряжение'].triangles,11000)
for(let n=0;n<84;n++){
 const key='item'+n,row=db.catalog.find(c=>c.id===key)
 assert.ok(row?.sheet&&db.assets[key]&&row.pics.length>=2,'Missing bag item '+key)
 assert.equal(Buffer.from(db.assets[key].slice(0,8),'base64').toString('ascii',0,4),'glTF',key)
}
console.log('84 / 84 GLB')
assert.equal(db.catalog.filter(row=>row.collection).length,82)
console.log(stats)
if(old)for(const [k,v] of Object.entries(old.assets))assert.ok(v===db.assets[k],k)
if(old)console.log('Retained all existing assets and pictures')
