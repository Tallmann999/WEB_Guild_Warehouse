const fs=require('fs')
let s=fs.readFileSync('../src/export.mjs','utf8').replace("../vendor/","../vendor/").replaceAll("from './","from '../src/").replace("new URL('../',","new URL('../',")
s=s.slice(0,s.indexOf('const detail='))+s.slice(s.indexOf('function script('),s.indexOf('let storage='))
s=s.replace('const s=models(),o={}',`const s=models(),o={}
const keep=new Set(['Terraces','Roads','River','CopperTower','SnowPeaks','Settlements','Woods','Verges'])
s.world.children=s.world.children.filter(x=>keep.has(x.name))
if(s.world.children.length!==8)throw Error(s.world.children.map(q=>q.name))
s.props.children=[]
s.stock.children=[]
`)
s=s.replace("const data='return {items=", "const data='return {items=")
s+=`
const {list,data:blocks}=JSON.parse(file('Heritage/bundle.json'))
const maps=JSON.parse(file('Heritage/Materials/maps.json'))
Object.assign(blocks,maps.blocks)
const blob=tag('Folder','Library','',Object.entries(blocks).map(([k,b])=>tag('Folder',k,'',b.match(/.{1,149000}/g).map((part,i)=>tag('StringValue',String(i+1),'<string name="Value">'+part+'</string>')).join(''))).join(''))
area='cast'
let assets=toXML(o.cast)+module('ModuleScript','Layout','return '+lua(list))+blob+module('ModuleScript','SurfaceMaps','return '+lua(maps.layout))+['Rig','Atlas','Rules','Chests','Orders','Parcel','Foley'].map(id=>script('ModuleScript',id,(id==='Rig'?'src/':'Heritage/')+id+'.luau')).join('')
`+fs.readFileSync('../src/export.mjs','utf8').split('let storage=')[1].split('mkdirSync(')[0].replace(/^/,'let storage=').replace("+script('ModuleScript','Rules','src/Rules.luau')+script('ModuleScript','Spill','src/Spill.luau')+script('ModuleScript','Rig','src/Rig.luau')","").replace('src/Client','Heritage/Client').replace('src/Server','Heritage/Server')
s+=`write('Heritage/'+(process.argv[2]||'Lootkeeper-Heritage-HD')+'.rbxlx',xml);console.log(stats,xml.length)`
fs.writeFileSync('assemble.mjs',s)