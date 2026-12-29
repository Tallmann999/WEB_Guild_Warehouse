import * as T from '../vendor/three.module.min.js'
import {readFileSync as read, writeFileSync as write,existsSync,mkdirSync} from 'node:fs'
import {items,names} from './catalog.mjs'
import {generate,models} from './scene.mjs'
import {saveGLB} from './glb.mjs'
import {geometry} from './packmesh.mjs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const file=p=>read(p,'utf8'),mat={"Wood":512,"Basalt":788,"ClayRoofTiles":2307,"CeramicTiles":2306,"Sandstone":912,"DiamondPlate":1056,"Cobblestone":880,"Plaster":2310,"Slate":800,"Granite":832,"Plastic":256,"Salt":1392,"CrackedLava":804,"mesh":3,"Grass":1280,"Rock":896,"Neon":288,"Sand":1296,"Rubber":2311,"LeafyGrass":1284,"Carpet":2305,"RoofShingles":2308,"Water":2048,"Cardboard":2304,"Marble":784,"CorrodedMetal":1040,"Glacier":1552,"ForceField":1584,"Ground":1360,"Snow":1328,"Air":1792,"Glass":1568,"Ice":1536,"Asphalt":1376,"Brick":848,"Mud":1344,"Limestone":820,"Fabric":1312,"Leather":2309,"WoodPlanks":528,"Foil":1072,"SmoothPlastic":272,"Concrete":816,"Pebble":864,"Pavement":836,"Metal":1088}
const s=models(),o={}
for(let k in s)o[k]=generate(T,s[k])
const fixed=x=>Number(x.toFixed(5))
const quote=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const vec=(name,x,y,z)=>'<Vector3 name="'+name+'"><X>'+fixed(x)+'</X><Y>'+fixed(y)+'</Y><Z>'+fixed(z)+'</Z></Vector3>'
const pos=(name,m)=>{
 const e=m.elements
 return '<CoordinateFrame name="'+name+'"><X>'+fixed(e[12])+'</X><Y>'+fixed(e[13])+'</Y><Z>'+fixed(e[14])+'</Z>'+[0,1,2].map(i=>[0,1,2].map(j=>'<R'+i+j+'>'+fixed(e[j*4+i])+'</R'+i+j+'>').join('')).join('')+'</CoordinateFrame>'}
let seq=0,stats={world:0,stock:0,cast:0,props:0},area='world'
const tag=(kind,n,p='',c='',id='G'+(++seq))=>'<Item class="'+kind+'" referent="'+id+'"><Properties><string name="Name">'+quote(n)+'</string>'+p+'</Properties>'+c+'</Item>'
const module=(kind,name,src)=>tag(kind,name,'<ProtectedString name="Source"><![CDATA['+src+']]></ProtectedString>')
function part(g,n,manual){
 let a=manual||g.userData.source
 const m=g.matrixWorld.clone(), xyz=new T.Vector3(),q=new T.Quaternion(),sz=new T.Vector3()
 m.decompose(xyz,q,sz);m.makeRotationFromQuaternion(q).setPosition(xyz)
 let props=vec('size',...(manual?[.08,.08,.08]:sz.toArray()))+pos('CFrame',m)
 if(mat[a.mat]===undefined)throw Error('material '+a.mat)
 let canHit=!manual&&a.transparency<1 && (!['Grass','LeafyGrass'].includes(a.mat)||a.collide)
 props+='<bool name="Anchored">true</bool><bool name="CanCollide">'+!!a.collide+'</bool><bool name="CanQuery">'+canHit+'</bool><bool name="CanTouch">false</bool><bool name="CastShadow">'+(!manual&&a.transparency<.55&&Math.max(a.w,a.h,a.d)>.56&&a.mat!=='Neon')+'</bool><token name="Material">'+mat[a.mat]+'</token><Color3uint8 name="Color3uint8">'+(4278190080+parseInt(a.color,16))+'</Color3uint8><float name="Transparency">'+a.transparency+'</float><token name="TopSurface">0</token><token name="BottomSurface">0</token>'
 let kind=a.shape==='wedge'?'WedgePart':'Part',inside=''
 const oval=a.shape==='ball'&&(a.w!==a.h||a.h!==a.d)
 if(kind==='Part')props+='<token name="shape">'+(a.shape==='cyl'?2:a.shape==='ball'&&!oval?0:1)+'</token>'
 if(oval)inside=tag('SpecialMesh','Form','<token name="MeshType">3</token>'+vec('Scale',1,1,1))
 if(!manual)stats[area]++
 return tag(kind,n,props,inside)
}
const origin=g=>part(g,'Origin',{shape:'box',mat:'SmoothPlastic',transparency:1,color:'000000'})
function toXML(g,level=0){
 if(g.isMesh)return part(g,g.name)
 const marker=level===1&&area!=='world'||/^Bin[0-3]$/.test(g.name)||/^Drawer[1-5]$/.test(g.name)
 return tag(level===0&&area!=='world'?'Folder':'Model',g.name,'',(marker?origin(g):'')+g.children.map(v=>toXML(v,level+1)).join(''))
}
const camera=tag('Camera','Camera',pos('CFrame',new T.Matrix4().lookAt(new T.Vector3(10,9,65),new T.Vector3(0,10,14),new T.Vector3(0,1,0)).setPosition(10,9,65))+'<float name="FieldOfView">50</float>','','Opening')
const spawn=tag('SpawnLocation','Bridgehead',vec('size',6,.22,4)+pos('CFrame',new T.Matrix4().makeTranslation(0,.15,43))+'<bool name="Anchored">true</bool><bool name="Neutral">true</bool><float name="Transparency">1</float><int name="Duration">0</int>')
const world=tag('Workspace','Workspace','<Ref name="CurrentCamera">Opening</Ref><bool name="StreamingEnabled">false</bool>',camera+spawn+toXML(o.world))
function lua(x){if(Array.isArray(x))return '{'+x.map(lua).join(',')+'}';if(typeof x==='object')return '{'+Object.entries(x).map(([k,v])=>'['+JSON.stringify(k)+']='+lua(v)).join(',')+'}';return JSON.stringify(x)}
const data='return {items={'+items.map((v,i)=>'['+i+']='+lua([v.name,v.cat])).join(',')+'},names='+lua(names)+',joints='+lua(Object.fromEntries(s.cast.children.map(g=>[g.name,g.joints])))+'}'
const detail=Array.from({length:96},(_,i)=>geometry(i))
let assets=tag('Folder','Sculpt','',detail.map((v,i)=>module('ModuleScript','I'+i,'return [['+v.encoded+']]')).join(''))+script('ModuleScript','Mesh','src/Mesh.luau')
for(area of ['cast','props'])assets+=toXML(o[area])
function script(type,n,path){return existsSync(path)?module(type,n,file(path)):''}
let storage=tag('ReplicatedStorage','ReplicatedStorage','',tag('Folder','Guild','',assets+module('ModuleScript','Catalog',data)+tag('RemoteEvent','Action')+script('ModuleScript','Rules','src/Rules.luau')+script('ModuleScript','Spill','src/Spill.luau')+script('ModuleScript','Rig','src/Rig.luau')))
const player=tag('StarterPlayer','StarterPlayer','<float name="CameraMaxZoomDistance">20</float>',tag('StarterPlayerScripts','StarterPlayerScripts','',script('LocalScript','Client','src/Client.luau')))
const server=tag('ServerScriptService','ServerScriptService','',script('Script','Server','src/Server.luau'))
let light=tag('Lighting','Lighting','<float name="Brightness">2.3</float><string name="TimeOfDay">14:10:00</string><bool name="GlobalShadows">true</bool><Color3 name="Ambient"><R>0.38</R><G>0.36</G><B>0.34</B></Color3><Color3 name="OutdoorAmbient"><R>0.55</R><G>0.56</G><B>0.62</B></Color3>',tag('Atmosphere','Valley air','<float name="Density">0.225</float><float name="Haze">1.35</float><float name="Offset">0.18</float>'))
const xml='<roblox version="4"><External>null</External><External>nil</External>'+world+storage+player+server+light+'</roblox>'
mkdirSync('dist',{recursive:true})
const name=process.argv[2]||'Lootkeeper-Guild-v2'
write('dist/'+name+'.rbxlx',xml)
write('dist/metrics.json',JSON.stringify(stats,null,2))
console.log(name,stats,xml.length)
if(!process.argv.includes('--place')){
 const js=file('src/scene.mjs').split('export function generate')[1]
 let vendor=file('vendor/three.core.min.js'),moduleSrc=file('vendor/three.module.min.js')
 let html=file('src/studio.html').replace('/*DATA*/',()=> 'const items='+JSON.stringify(items)+',names='+JSON.stringify(names)+',spec='+JSON.stringify(s)+';\nfunction generate'+js)
 html=html.replace('/*VENDOR*/',()=> 'const core=URL.createObjectURL(new Blob(['+JSON.stringify(vendor)+'],{type:"text/javascript"}));const mod='+JSON.stringify(moduleSrc)+';const T=await import(URL.createObjectURL(new Blob([mod.replaceAll("./three.core.min.js",core)],{type:"text/javascript"})));')
 html=html.replace('/*DETAILS*/',()=> 'const hd='+JSON.stringify(detail.map(v=>v.t))+';')
 write('dist/Atelier.html',html)
 saveGLB(o.world,'dist/Valley.glb')
 mkdirSync('dist/models',{recursive:true})
 detail.forEach(d=>d.glb())
 for(const a of [o.cast,o.props])for(let c of a.children)saveGLB(c,'dist/models/'+c.name+'.glb')
 for(let n of ['Lodge','Archive','Reception','Rack','Repaired','Renowned','Workbench','WestOwl','Appraisal','Expedition','Bindery','Porch','Wagon','CopperTower',...Array.from({length:4},(_,i)=>'Bin'+i)]){
 let m=o.world.getObjectByName(n);if(m)saveGLB(m,'dist/models/'+n+'.glb')
 }
}
