import {Geo} from './geo.mjs'
import {house} from './house.mjs'
import {valley} from './valley.mjs'
import {furnishings,sack,parcel,counterSide} from './fixtures.mjs'
import {items,names} from './catalog.mjs'
import {loot} from './loot.mjs'
import {person,joints} from './people.mjs'
export function models(){
 const world=new Geo('GuildWorld'), stock=new Geo('Stock'), cast=new Geo('Cast'),props=new Geo('Props')
 house(world);furnishings(world);valley(world)
 items.forEach((v,i)=>loot(stock.group('I'+i),i))
 for (let id in names){let g=cast.group(id); person(g,id); g.joints=joints(id)}
 sack(props.group('Sack'));parcel(props.group('Parcel'))
 // The first restoration removes grime and crossed boards. Equipment is unlocked as the guild grows.
 let damage=world.group('Disrepair')
 for(let j=0;j<4;j++){
  const x=-23.75-2.2+(j+.5)*4.035
  const panel=damage.group('Section'+(j+1),x,0,0)
  panel.box('Dust',0,8,17.64,4.03,7.63,.045,'54473B','Fabric',0,0,0,false,.46)
  for(let n=0;n<3;n++)panel.box('Shutter',0,5+n*1.72,17.51,4,.53,.17,n===1?'614633':'836651','Wood',0,0,4*Math.cos(j+n))
 }
 const rune=world.children.find(a=>a.name==='Interior').group('PairRune',...counterSide)
 for(const x of [-.32,.32]){
  rune.box('Brass',x,3.25,-2.69,.81,.053,.81,'DDA358','Metal',0,45)
  rune.box('Jade',x,3.279,-2.69,.56,.05,.56,'78DFC6','Neon',0,45)
 }
 const repair=node=>{
 for(let a of node.children){
 if(a.children)repair(a)
 if(a.name==='Spandrel'&&Math.abs(a.x)>4)a.w=1.53
 if(a.name==='AmberPane'&&node.name==='Lodge'||a.name==='Dormer'||a.name==='Mullion'&&a.z>18){a.z+=1.36}
 }
 }
 repair(world)
 return {world,stock,cast,props}
}
export function generate(T,spec){
 // Common scene graph. Both Studio and WebGL read the same Three.js transformations.
 const geometries={box:new T.BoxGeometry(1,1,1),ball:new T.SphereGeometry(.5,12,8),cyl:new T.CylinderGeometry(.5,.5,1,12).rotateZ(-Math.PI/2)}
 const corners=[[-1,-1,-1],[1,-1,-1],[-1,-1,1],[1,-1,1],[-1,1,1],[1,1,1]]
 const p=[0,1,2,2,1,3,2,3,4,4,3,5,0,2,4,1,5,3,0,4,5,0,5,1].flatMap(i=>corners[i].map(n=>n*.5))
 const wedge=geometries.wedge=new T.BufferGeometry()
 wedge.setAttribute('position',new T.Float32BufferAttribute(p,3));wedge.computeVertexNormals()
 let mats=new Map()
 function make(a){
 let g
 if(a.shape){
 const k=a.color+':'+a.mat+':'+a.transparency
 if(!mats.has(k)){
 const glow=a.mat==='Neon',metal=a.mat==='Metal'
 mats.set(k,new T.MeshStandardMaterial({name:k,color:'#'+a.color,roughness:metal?.39:.89,metalness:metal?.34:0,emissive:glow?'#'+a.color:0,emissiveIntensity:glow?.81:0,transparent:a.transparency>0,opacity:1-a.transparency,depthWrite:a.transparency<.5}))
 }
 g=new T.Mesh(geometries[a.shape],mats.get(k)); g.scale.set(a.w,a.h,a.d)
 }else{g=new T.Group();a.children.forEach(c=>g.add(make(c)))}
 g.userData.source=a;g.name=a.name
 g.position.set(a.x,a.y,a.z);g.rotation.set(...[a.rx,a.ry,a.rz].map(x=>x*Math.PI/180))
 return g
 }
 const root=make(spec);root.updateMatrixWorld(true);return root
}
