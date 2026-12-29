const $=q=>document.querySelector(q),V=T.Vector3,canvas=$('canvas'),pi=Math.PI,half=pi/2,el=$('#select')
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.setPixelRatio(Math.min(1.65,devicePixelRatio))
let scene=new T.Scene(),camera,focus=new V(),dist=1,span=1,zoom=1,az=0,alt=0,stage=3,angle=0,side=0,obj=false,night=false,walls=true,ref=false,wire=false,ticket=0,asset,setting,env,loaded,dirty=true,last=0,particles
const cached=new Map(),types={5123:Uint16Array,5125:Uint32Array,5126:Float32Array},byId=id=>D.items.find(a=>a.id===id)
const read=b=>Uint8Array.fromBase64?Uint8Array.fromBase64(b):Uint8Array.from(atob(b),c=>c.charCodeAt(0))
async function glb(data){
 const raw=read(data),length=new DataView(raw.buffer).getUint32(12,true),j=JSON.parse(new TextDecoder().decode(raw.slice(20,20+length)))
 const chunk=i=>{let b=j.bufferViews[i],p=28+length+(b.byteOffset||0);return raw.subarray(p,p+b.byteLength)}
 const tex=await Promise.all(j.images.map(async a=>{
 let url=URL.createObjectURL(new Blob([chunk(a.bufferView)],{type:a.mimeType})),t=await new T.TextureLoader().loadAsync(url)
 URL.revokeObjectURL(url);t.flipY=false;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t}))
 const mats=j.materials.map(m=>{
 let p=m.pbrMetallicRoughness,map=tex[p.baseColorTexture.index],mr=tex[p.metallicRoughnessTexture?.index];map.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map,metalnessMap:mr||null,roughnessMap:mr||null,metalness:mr?.isTexture?.valueOf()?0.6:0,roughness:mr?1:.86,side:T.DoubleSide,transparent:m.alphaMode==='BLEND',opacity:p.baseColorFactor?.[3]??1,depthWrite:m.alphaMode!=='BLEND',emissiveMap:m.emissiveTexture?map:null,emissive:m.emissiveTexture?0xffbe55:0})})
 function attr(k){let a=j.accessors[k],b=chunk(a.bufferView),size={SCALAR:1,VEC2:2,VEC3:3}[a.type];return new T.BufferAttribute(new types[a.componentType](b.buffer,b.byteOffset+(a.byteOffset||0),a.count*size),size)}
 const meshes=j.meshes.map(m=>{let p=m.primitives[0],g=new T.BufferGeometry()
 for(let [key,k] of [['position','POSITION'],['normal','NORMAL'],['uv','TEXCOORD_0']])g.setAttribute(key,attr(p.attributes[k]))
 g.setIndex(attr(p.indices));return new T.Mesh(g,mats[p.material])})
 let result=new T.Group()
 for(let node of j.nodes){
 let o=meshes[node.mesh].clone();o.position.fromArray(node.translation);if(node.rotation)o.quaternion.fromArray(node.rotation);if(node.scale)o.scale.fromArray(node.scale)
 o.castShadow=!o.material.transparent;o.receiveShadow=true;o.name=node.name;o.userData={...node.extras,id:j.meshes[node.mesh].extras?.sheet}
 result.add(o)
 }
 return result
}
function get(path){if(!cached.has(path))cached.set(path,glb(D.glb[path]||D.houses[path]));return cached.get(path)}
async function model(id){return (await get(byId(id).path)).children[0].clone()}
async function shell(s){
 let g=D.houses[s]?(await get(s)).clone():new T.Group()
 if(D.houses[s])for(let t of [-1,1]){let m=await model('39-3');m.name='Rear.Trim'+t;m.scale.set(.81,1,.65);m.position.set(t*7.85,0,-[0,21,24][s]+.69);g.add(m)}
 if(s===1&&D.houses[s])for(let t of [-1,1]){let m=await model('40-1');m.name='Rear.Lime'+t;m.scale.set(1.37,.948,.038);m.position.set(t*12.6,0,-20.4);g.add(m)}
 for(let e of D.shell[s]){if(D.houses[s]&&!e.key.startsWith('Ceil.'))continue;let m=await model(e.id);m.name=e.key;m.position.fromArray(e.pos);m.rotation.set(...e.rot,'YXZ');m.scale.fromArray(e.scale);if(e.key.startsWith('Ceil.')){
 m.castShadow=false
 if(s===3&&e.key.endsWith('.0')){let cap=m.clone();cap.position.z+=27.69/4;g.add(cap)}
 }
 if(s===3&&/^(Rear|Side)/.test(e.key))m.scale.y*=1.04
 if(s===3&&e.key==='High')m.scale.y*=1.63
 g.add(m)}
 return g
}
const hemi=new T.HemisphereLight(0xfff3e5,0xe4cdb9,1.73),sun=new T.DirectionalLight(0xffebce,2.1),fill=new T.DirectionalLight(0xffdfb1,1.04)
scene.add(hemi,sun,fill,sun.target,fill.target)
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018;sun.shadow.bias=-.0002
function landscape(){
 env=new T.Group();scene.add(env)
 let map=new T.TextureLoader().load('data:image/webp;base64,'+D.sky,()=>dirty=true);map.colorSpace=T.SRGBColorSpace
 let material=new T.MeshBasicMaterial({map,color:night?0x344c77:0xfff3e7})
 const W=[0,36,44,53.38][stage],L=[0,21,24,27.69][stage]
 for(let [x,z,r] of [[-1.42,-L-4,0],...stage===3?[]:[[-W/2-3,-L/2,half]]]){
 let m=new T.Mesh(new T.PlaneGeometry(34,19.1),material);m.position.set(x,5.6,z);m.rotation.y=r;m.name='vista';env.add(m)}
}
function contact(root){
 let c=document.createElement('canvas');c.width=c.height=64
 let ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'#000c');g.addColorStop(.66,'#0005');g.addColorStop(1,'#0000')
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
 let mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),color:0x30170c,transparent:true,opacity:.83,depthWrite:false})
 let plane=new T.PlaneGeometry(1,1)
 for(let m of root.children){
 let box=new T.Box3().setFromObject(m),a=box.getCenter(new V()),b=box.getSize(new V())
 if(b.y<.09||(!obj&&box.min.y>3.14&&box.min.y<3.3)||(!obj&&box.min.y>.13&&Math.abs(box.min.y-3.1)>.055))continue
 let t=new T.Mesh(plane,mat);t.rotation.x=-half;t.position.set(a.x,box.min.y+(obj?-.001:.011),a.z);t.scale.set(b.x*1.52,b.z*1.55,1);env.add(t)
 }
}
function dispose(){
 if(env){env.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()});scene.remove(env)}
 if(asset){asset.traverse(m=>{if(m.isLineSegments){m.geometry.dispose();m.material.dispose()}});scene.remove(asset)}
 if(setting)scene.remove(setting)
 particles=null;env=asset=setting=null
}
function lights(){
 hemi.intensity=obj?2.16:night?.79:stage===1?1.64:1.9;hemi.color.set(night&&!obj?0xaac6ff:0xfff6ea)
 sun.intensity=night&&!obj?.43:obj?2.34:2.08;fill.intensity=night&&!obj?.28:obj?.91:1.15
 let org=obj?focus:new V(0,0,-13),r=obj?span:29
 sun.position.copy(org).add(new V(-.44,1,obj?.56:-.69).multiplyScalar(r*1.75));sun.target.position.copy(org)
 fill.position.copy(org).add(new V(8,5.5,10));fill.target.position.copy(org)
 Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.01,far:r*6});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=obj?r*.003:.021
 if(!obj){
 for(let m of asset.children.filter(m=>m.name.startsWith('Light.'))){
 let p=new T.PointLight(0xffa643,night?42:16,9,1.45);p.position.copy(m.position).add(new V(0,.728,.85));env.add(p)
 }
 let lamp=new T.PointLight(0xffb358,night?65:14,18,1.32);lamp.position.set(1,7,-8);env.add(lamp)
 if(stage===1){
 let g=new T.BufferGeometry(),a=[]
 for(let i=0;i<50;i++)a.push(-12+Math.sin(i*38)*3,1+Math.cos(i*49)*.87,-13+Math.sin(i*1.372)*5)
 g.setAttribute('position',new T.Float32BufferAttribute(a,3))
 particles=new T.Points(g,new T.PointsMaterial({color:0xffdf95,size:.045,transparent:true,opacity:.55,depthWrite:false}))
 env.add(particles)
 }
 }
}
function orbit(f,a,h,d,ortho=false){
 focus.set(...f);az=a;alt=h;dist=d;span=d;zoom=1
 camera=ortho?new T.OrthographicCamera(-1,1,1,-1,.012,260):new T.PerspectiveCamera(42,1,.05,260)
 dirty=true
}
function frame(){
 if(obj){
 let b=new T.Box3().setFromObject(asset),center=b.getCenter(new V()),s=b.getSize(new V())
 orbit(center.toArray(),[.58,0,half,pi,0,0,0][side],[.41,.03,.05,.035,1.57075,0,0][side],s.length()*1.14,true)
 }else{
 let W=[0,36,44,53.38][stage],L=-W/2+1.79,Dp=[0,21,24,27.69][stage]
 if(angle===0)orbit([0,4,-13],0,.135,stage===3?24.2:24)
 if(angle===1)orbit([0,0,-Dp*.5],0,1.57075,W*1.075,true)
 if(angle===2)orbit([8.79,3.1,-13],-.49,.759,12.67)
 if(angle===3)orbit([13.5,5.23,-13.5],-half,.151,11.38)
 if(angle===4)orbit([L+1,3.31,-Dp*.587],half,.179,15.46)
 if(angle===5)orbit([0,2.5,-Dp*.5],-.45,.77,W*1.25,true)
 }
 dirty=true
}
function show(){
 if(!asset||!camera)return
 let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
 renderer.setSize(w,h,false);let aspect=w/h
 let R=dist
 if(camera.isOrthographicCamera){
 let size=span/2/zoom
 let W=obj?size*Math.max(1,aspect):size*Math.max(1,aspect*.67)
 camera.left=-W;camera.right=W;camera.top=W/aspect;camera.bottom=-W/aspect;R=dist*1.7
 }else{
 camera.aspect=aspect;camera.fov=2*Math.atan(Math.max(.378,(angle===0?(stage===3?.965:.81):.68)/aspect))*180/pi;R=dist/zoom
 }
 camera.position.copy(focus).add(new V(Math.sin(az)*Math.cos(alt),Math.sin(alt),Math.cos(az)*Math.cos(alt)).multiplyScalar(R))
 camera.lookAt(focus);camera.updateProjectionMatrix()
 if(setting){
 setting.visible=walls
 for(let m of env.children)if(m.name==='vista')m.visible=walls&&alt<.52&&Math.abs(camera.position.x)<[0,18,22,26.69][stage]&&camera.position.z>-[0,21,24,27.69][stage]
 for(let m of setting.children){
 let outside=camera.position.z>-.25||alt>.6
 if(m.name.startsWith('Ceil.')){m.visible=alt<.52&&camera.position.y<9.96&&angle!==5;continue}
 let high=m.userData.layer==='roof'||m.name.startsWith('Slope.')
 let front=/^(Entry|Front|Gable|Freight|Porch|Garden)/.test(m.name)
 let cut=(camera.position.x<-[0,18,22,26.69][stage]&&/^(West|Side.-1)/.test(m.name))||(camera.position.x>[0,18,22,26.69][stage]&&/^(East|Side.1)/.test(m.name))||(camera.position.z<-[0,21,24,27.69][stage]&&/^(North|Rear|High|Low)/.test(m.name))
 m.visible=!cut&&!(high&&(outside||camera.position.y>9.6||angle===5))&&!(outside&&front)
 }
 }
 if(!obj){for(let node of asset.children)if(node.name==='Ceiling.Light')node.visible=alt<.6&&angle!==0}
 renderer.render(scene,camera);dirty=false
}
function ui(){
 let info=obj?byId(el.value):D.rooms[stage-1]
 $('#assemble').hidden=obj;$('#assemble').textContent=stage===3?'Вернуть I':'Улучшить →';$('#room').classList.toggle('on',!obj);$('#props').classList.toggle('on',obj)
 for(let id of ['#stages','#angles','#walls','#night'])$(id).hidden=obj
 for(let id of ['#items','#sides'])$(id).hidden=!obj
 for(let [q,n] of [['#stages',stage-1],['#angles',angle],['#sides',side]])[...$(q).children].forEach((a,i)=>a.classList.toggle('on',i===n))
 for(let [q,n]of [['#walls',walls],['#night',night],['#ref',ref],['#wire',wire]])$(q).classList.toggle('on',n)
 $('#tag').textContent=obj?info.title+' · '+info.id:['','I · Дедова лавка','II · После уборки','III · Дом гильдии'][stage]
 $('#shape').textContent=info.triangles.toLocaleString('ru')+' треуг. '+(obj?' · '+info.tex+'² · '+info.islands+' UV-остр.':'· обстановка')
 $('#tip').textContent=obj?info.note:(angle===3?'Нажмите на ящик, чтобы выдвинуть или убрать его · ':'Вращение мышью · Колесо или щипок для масштаба · ')+(!walls?'Только мебель':D.houses[stage]?'Разрез модели ModularHouse':'Примерочный зал с панорамным окном')
 let src=D.ref[obj?el.value:stage+(angle===1?'plan':'inside')]
 $('#compare').src='data:image/webp;base64,'+src;$('#compare').hidden=!ref
 $('#map').hidden=!obj||side<5
}
function wireup(){
 for(let m of asset.children){
 if(wire&&!m.children.length)m.add(new T.LineSegments(new T.WireframeGeometry(m.geometry),new T.LineBasicMaterial({color:0x83ffdd,transparent:true,opacity:.72})))
 for(let w of m.children)w.visible=wire
 }
 dirty=true
}
async function load(){
 intro=null;opened='';$('#assemble').disabled=false;let id=++ticket,info=obj?byId(el.value):D.rooms[stage-1]
 ui();$('#alert').hidden=false
 let model=(await get(info.path)).clone(),fit=obj?null:await shell(stage)
 if(ticket!==id)return
 dispose();loaded=info;asset=model;scene.add(asset);setting=fit;if(fit)scene.add(fit)
 if(obj)env=new T.Group(),scene.add(env);else landscape()
 contact(asset);frame();lights();wireup();show();$('#alert').hidden=true
 if(obj&&side>=5)uv()
 document.body.dataset.ready=obj?info.id:'s'+stage
}
function uv(){
 let m=asset.children[0],img=m.material.map.image,c=document.createElement('canvas'),ct=c.getContext('2d');c.width=c.height=1024
 ct.imageSmoothingEnabled=false;ct.drawImage(img,0,0,1024,1024)
 if(side===5){
 ct.fillStyle='#061d27a0';ct.fillRect(0,0,1024,1024);ct.strokeStyle='#8effd7';ct.lineWidth=1.36
 let g=m.geometry,u=g.attributes.uv,ix=g.index.array
 for(let i=0;i<ix.length;i+=3){ct.beginPath();for(let j of ix.slice(i,i+3))ct.lineTo(u.getX(j)*1024,u.getY(j)*1024);ct.closePath();ct.stroke()}
 }
 $('#map').src=c.toDataURL()
}
function run(t){
 requestAnimationFrame(run)
 tick(t);if(particles&&t-last>66&&!document.hidden){last=t;particles.position.y=.23*Math.sin(t*.001);particles.position.x=.13*Math.cos(t*.00078);dirty=true}
 if(dirty)show()
}
new ResizeObserver(()=>dirty=true).observe(canvas)
for(let o of D.items)el.add(new Option(o.id+' · '+o.title,o.id))
function nav(){let h=location.hash.slice(1);obj=!!byId(h);if(obj)el.value=h;else stage=Number(h[1])||3;if(stage>3)stage=3;side=0;load()}
function goto(id){if(location.hash==='#'+id)nav();else location.hash=id}
$('#room').onclick=()=>goto('s'+stage);$('#props').onclick=()=>goto(el.value)
el.onchange=()=>goto(el.value)
function next(d){el.selectedIndex=(el.selectedIndex+d+el.length)%el.length;goto(el.value)}
$('#prev').onclick=()=>next(-1);$('#next').onclick=()=>next(1)
for(let [n,b]of [...$('#stages').children].entries())b.onclick=()=>goto('s'+(n+1))
for(let [n,b]of [...$('#angles').children].entries())b.onclick=()=>{angle=n;frame();ui()}
for(let [n,b]of [...$('#sides').children].entries())b.onclick=()=>{side=n;ui();if(n>=5)uv();else frame()}
$('#reset').onclick=()=>{side=angle=0;frame();ui()}
$('#walls').onclick=()=>{walls=!walls;ui();dirty=true}
$('#night').onclick=()=>{night=!night;load()}
$('#wire').onclick=()=>{wire=!wire;wireup();ui()}
$('#ref').onclick=()=>{ref=!ref;ui()}
$('#compare').onclick=e=>e.target.classList.toggle('large')
$('#map').onclick=()=>{side=0;frame();ui()}
$('#download').onclick=()=>{let a=document.createElement('a');a.download=loaded.path.split('/').pop();a.href=URL.createObjectURL(new Blob([read(D.glb[loaded.path])],{type:'model/gltf-binary'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
const points=new Map()
function spacing(){let [a,b]=points.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
const clamp=v=>Math.min(5,Math.max(.38,v))
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,e)}
canvas.onpointermove=e=>{let p=points.get(e.pointerId);if(!p)return;let d=spacing();points.set(e.pointerId,e);if(d)zoom=clamp(zoom*spacing()/d);else{az-=(e.x-p.x)*.008;alt=Math.max(obj?-1.57:.012,Math.min(1.57075,alt+(e.y-p.y)*.007))}dirty=true}
canvas.onpointerup=canvas.onpointercancel=e=>points.delete(e.pointerId)
canvas.onwheel=e=>{zoom=clamp(zoom*Math.exp(-e.deltaY*.0011));dirty=true;e.preventDefault()}
canvas.ondblclick=frame
window.onhashchange=nav
window.addEventListener('unhandledrejection',e=>{$('#alert').hidden=false;$('#alert').textContent=e.reason})
window.onkeydown=e=>{if(e.target===el)return;let n=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;if(n)obj?next(n):goto('s'+((stage+2+n)%3+1))}
let intro=null,opened='',down=null
const ray=new T.Raycaster()
function drawer(e){
 if(!asset||obj||intro)return
 let r=canvas.getBoundingClientRect()
 ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera)
 let picked=ray.intersectObjects(asset.children,false)[0]?.object.name?.match(/^Rack\.Bin\d+/)?.[0]
 if(!picked)return
 opened=picked===opened?'':picked
 for(let m of asset.children)if(m.name.startsWith('Rack.Bin')){
  m.userData.startX=m.position.x
  m.userData.originX??=m.position.x
  m.userData.goalX=m.userData.originX-(opened&&m.name.startsWith(opened)?.34:0)
  m.userData.timer=performance.now()
 }
}
function tick(t){
 if(obj||!asset)return
 if(intro){
 let end=true
 for(let row of intro.list){
 let {m,base,wait,scale,shift}=row
 let k=Math.min(1,Math.max(0,(t-intro.start-wait)/440))
 if(k<1)end=false
 let u=(1-k)**3-1.42*k*(1-k)**2
 m.position.copy(base);m.position[shift]+=u*(shift==='z'?.54:.64)
 m.scale.copy(scale);m.scale.y*=Math.max(.0001,1-u)
 m.visible=k>0
 }
 dirty=true
 if(end){intro=null;$('#assemble').disabled=false}
 }
 for(let m of asset.children){
 let d=m.userData;if(d.timer===undefined)continue
 let k=Math.min(1,Math.max(0,(t-d.timer)/180))
 m.position.x=d.startX+(d.goalX-d.startX)*(3-2*k)*k*k
 if(k===1)delete d.timer;dirty=true
 }
}
$('#assemble').onclick=async()=>{
 if(obj||intro||!asset)return
 let from=stage
 angle=0
 if(from===3){stage=1;history.replaceState(null,'','#s1');await load();return}
 stage++;history.replaceState(null,'','#s'+stage);let stamp=ticket+1
 await load();if(ticket!==stamp)return
 let list=[]
 for(let m of asset.children){
 let id=m.name
 if(/^(Counter\.(Bag|Bell|Book)|Rack\.Bin|Light\.|Bench\.(Pack|Herb|Scroll|Mushroom|Gem|Knife)|Pack\.Seal)/.test(id))continue
 if(from===2&&/^(Bench|Rack)\./.test(id))continue
 let wait=id==='Counter.Body'?0:/^Bench/.test(id)?150:/^Rack/.test(id)?300:/^(West.Rug|Counter.Inlay|Boxes)/.test(id)?415:/^West.Library/.test(id)?540:/^West.(Seat|Round)/.test(id)?755:/^(Wall|Entry)/.test(id)?1230:980
 list.push({m,base:m.position.clone(),scale:m.scale.clone(),wait:wait+list.length*8,shift:id==='Counter.Inlay'?'z':'y'})
 }
 intro={list,start:performance.now()};$('#assemble').disabled=true;tick(intro.start);show()
}
canvas.addEventListener('pointerdown',e=>down=points.size>1?null:[e.x,e.y])
canvas.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.x-down[0],e.y-down[1])<5)drawer(e);down=null})


nav();requestAnimationFrame(run)
