const $=q=>document.querySelector(q),V=T.Vector3,v=(...a)=>new V(...a),pi=Math.PI,clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),scene=new T.Scene(),lines=false
const canvas=$('#world'),renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.localClippingEnabled=true
const camera=new T.PerspectiveCamera(51,1,.08,590),sun=new T.DirectionalLight(0xffeed5,2.1),sky=new T.HemisphereLight(0xfffcf4,0xe8c5bc,1.77)
sun.position.set(-25,40,23);sun.target.position.set(1,0,-6);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-42,right:42,top:40,bottom:-40,near:.1,far:132})
sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0002;sun.shadow.normalBias=.04
scene.add(sky,sun,sun.target);scene.background=new T.Color(0x9accee);scene.fog=new T.FogExp2(0xc9e0ec,.0058)
for(let [x,y,z,p] of [[4,7,-11,48],[9,9,-14,48],[0,6,-3,31],[-5,7,2,12],[5,7,2,12]]){
 let l=new T.PointLight(0xffda92,p,21);l.position.set(x,y,z);scene.add(l)
}
function resize(){camera.aspect=innerWidth/innerHeight;renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.setSize(innerWidth,innerHeight,false)}
let changed=false;resize();window.onresize=()=>{resize();changed=true}
const rules=shopRules(stock),clients=createGuildCast(T,castData)
const categories=['Трофеи','Растения','Минералы','Снаряжение','Провизия']
const accents=[0xffb77e,0xbfe977,0x93dfff,0xf5c371,0xf59080]
const shop=['Наследство','Своя лавка','Дом гильдии']
const stages=[],kits=[],goods=[],cast=[],keys=Object.keys(stock).map(Number),storage='guild-heritage-84-local-v1'
let bag,parcel,guest,stage,clock=0,sceneTime=0,flyTime=0,view='counter',viewAge=0,orbit=0,distance=1,drag,paused=false,lock=false,act,thanksAt=-8,spot=null
let s=rules.create()
try{let saved=JSON.parse(localStorage.getItem(storage));if(saved?.version===1&&saved.stock?.length===84)s=saved}catch{}
function save(){try{localStorage.setItem(storage,JSON.stringify(s))}catch{}}
let context,muted=false
function sound(freq,dur=.15,vol=.09,type='sine',delay=0){
 if(!context||muted)return
 let a=context.createOscillator(),g=context.createGain(),t=context.currentTime+delay
 a.type=type;a.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 a.connect(g);g.connect(context.destination);a.start(t);a.stop(t+dur)
}
function chime(){sound(940,.32);sound(1450,.34,.06,'sine',.083)}
document.addEventListener('pointerdown',()=>{if(!context&&window.AudioContext)context=new AudioContext();if(context?.state==='suspended')context.resume()})
function toggleSound(){muted=!muted;$('#audio').textContent=muted?'×♫':'♫';$('#sound').textContent=muted?'Звук выключен':'Звук включён';sound(830)}
$('#audio').onclick=$('#sound').onclick=toggleSound
const gold=makeGold({target:$('#bank .coin'),bank:$('#bank'),amount:$('#amount'),layer:$('#float'),ping:sound})
function instanced(group){
 const root=new T.Group(),buckets={}
 group.traverse(o=>{if(o.isMesh&&o.material.opacity>.35)(buckets[o.userData.source.shape]??=[]).push(o)})
 for(let list of Object.values(buckets)){
 let m=new T.InstancedMesh(list[0].geometry,new T.MeshStandardMaterial({roughness:.88}),list.length)
 list.forEach((o,i)=>{m.setMatrixAt(i,o.matrixWorld);m.setColorAt(i,o.material.color)})
 m.receiveShadow=true;m.castShadow=true;root.add(m)
 }
 return root
}
for(let tree of valleySpec.children.find(x=>x.name==="Woods").children)if(tree.name==="AppleTree"&&tree.z===41){tree.x=tree.x>0?44:-44;tree.z+=9}
const world=instanced(generate(T,valleySpec));world.position.set(0,-1.7,-18);scene.add(world)
const blob=new T.Mesh(new T.CircleGeometry(1,30),new T.MeshBasicMaterial({transparent:true,opacity:.2,color:0x381e16,depthWrite:false}));blob.rotation.x=-pi/2;scene.add(blob)
async function init(){
 for(let i=0;i<3;i++){
  const g=await open(bytes(docs[i].bin),i),k=await open(bytes(docs[i].furniture),i,true);stages.push(g);kits.push(k)
  for(let o of k.children)if(/^Bench\.(Pack|Herb|Scroll|Knife|Mushroom|Gem)|Pack.Seal|Counter.Bag|\.Item$/.test(o.name))o.visible=false
  if(i===2){let hall=g.getObjectByName('hall'),extra=g.getObjectByName('interior');hall.geometry.setDrawRange(0,36);extra.geometry.setDrawRange(extra.geometry.attributes.position.count-324,324)}
 }
 bag=kits[0].getObjectByName('Counter.Bag').clone();parcel=new T.Group()
 for(let id of ['Bench.Pack','Pack.Seal']){let m=kits[0].getObjectByName(id).clone();m.visible=true;m.position.sub(v(11.18,3.1,-17.612));parcel.add(m)}
 scene.add(bag,parcel)
 $('#loading').textContent='Встречаем гостей гильдии…'
 await Promise.all(castData.map(async (d,i)=>{
   let g=cast[i]=await clients.make(i)
   g.visible=false
   g.scale.setScalar(4.96*d.h/d.eye)
   g.traverse(o=>{if(o.isMesh)o.castShadow=true})
   scene.add(g)
 }))
 $('#loading').textContent='Готовим 84 находки…'
 // Keep texture definitions encoded until the item is needed.
 for(let id of keys){
  const d=stock[id],g=new T.BufferGeometry()
  for(let [name,a,size] of [['position',d.pos,3],['normal',d.normal,3],['uv',d.uv,2]])g.setAttribute(name,new T.BufferAttribute(new Float32Array(bytes(a).buffer),size))
  g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(d.idx).buffer),1))
  g.center();g.computeBoundingBox()
  const size=g.boundingBox.getSize(v()),k=2/Math.max(...size.toArray())
  g.scale(k,k,k)
  let m=goods[id]=new T.Mesh(g,new T.MeshStandardMaterial({normalScale:new T.Vector2(.46,.46),roughness:.82}))
  m.castShadow=true;m.receiveShadow=true
 }
 await warm([...s.cargo,...s.need,...slots(),...s.deck.slice(0,8)])
 show(s.stage);resume();$('#loader').hidden=true;document.body.dataset.ready='true';requestAnimationFrame(tick)
}
const textureCache=new Map(),loader=new T.TextureLoader()
function textures(id){
 if(textureCache.has(id))return textureCache.get(id)
 const d=stock[id]
 const task=Promise.all([d.albedo,d.relief,d.surface].map(link=>link?loader.loadAsync(link):null)).then(([map,normalMap,roughnessMap])=>{
  for(let t of [map,normalMap,roughnessMap])if(t)t.flipY=false
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  Object.assign(goods[id].material,{map,normalMap,roughnessMap,roughness:roughnessMap?1:.74,needsUpdate:true})
 })
 textureCache.set(id,task)
 return task
}
const warm=ids=>Promise.all([...new Set(ids)].filter(x=>x!=null).map(textures))
function show(n){
 stage=n;stages.forEach((g,i)=>{g.visible=kits[i].visible=i===n
 if(i===n)for(let o of g.children)transition(o,1,true)})
 world.position.y=n===2?-4.93:-1.73
}
const jobs=[],group=new T.Group(),ring=new T.Mesh(new T.RingGeometry(.89,.94,36),new T.MeshBasicMaterial({color:0xf9d179,side:T.DoubleSide}))
scene.add(group,ring);ring.rotation.x=-pi/2;ring.visible=false
function tween(length,cb,done){jobs.push({start:clock,length,cb,done})}
function arc(o,end,to,time=.54,done){
 let start=o.position.clone(),base=o.scale.x,r=o.rotation.y
 tween(time,t=>{let u=smooth(t);o.position.lerpVectors(start,end,u);o.position.y+=Math.sin(t*pi)*1.6;o.scale.setScalar(base+(to-base)*u);o.rotation.y=r+u*2*pi},done)
}
const particles=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),160),dummy=new T.Object3D()
scene.add(particles);particles.frustumCulled=false;particles.count=0
let sparks=[]
function burst(point,n=24,strength=2.2){
 for(let i=0;i<n;i++)sparks.push({pos:point.clone(),dir:v(Math.random()-.5,Math.random()*1.45,Math.random()-.5).multiplyScalar(strength),size:strength*.037,at:clock,c:new T.Color([0xffdc83,0xffffcf,0x8bf6dd,0xffb339][i%4])})
 if(sparks.length>160)sparks=sparks.slice(-160)
}
function dust(){
 sparks=sparks.filter(p=>clock-p.at<.86)
 particles.count=sparks.length;sparks.forEach((p,i)=>{let t=clock-p.at;dummy.position.copy(p.pos).addScaledVector(p.dir,t);dummy.position.y-=3*t*t;dummy.rotation.set(i+t*6,i,i*4);dummy.scale.setScalar(p.size*(1-t/.86));dummy.updateMatrix();particles.setMatrixAt(i,dummy.matrix);particles.setColorAt(i,p.c)})
 particles.instanceMatrix.needsUpdate=true;if(particles.instanceColor)particles.instanceColor.needsUpdate=true
}
let timer,newTimer
function toast(m){
 let e=$('#toast');e.textContent=m;e.style.opacity=1;clearTimeout(timer);timer=setTimeout(()=>e.style.opacity=0,1650)
}
function fresh(n){
 const e=$('#new')
 clearTimeout(newTimer)
 e.hidden=false;e.innerHTML=icon(n)+'<div><small>Новая запись  ·  '+s.known.length+' / 84</small><strong>'+stock[n].label+'</strong></div>'
 e.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],{duration:225,easing:'ease-out'})
 newTimer=setTimeout(()=>e.hidden=true,1350)
}
function visit(){
 let next=cast[['request','order','seal','give'].includes(s.phase)?s.buyer:8]
 if(s.phase==='call')next=null
 if(next===guest)return
 if(guest)guest.visible=false
 guest=next;sceneTime=clock;thanksAt=-8
}
function walker(){
 const visible=!!guest&&(['offer','sack','request','give'].includes(s.phase)||$('#act').disabled)&&view!=='table'&&!flyTime
 blob.visible=visible
 if(!guest)return
 guest.visible=visible;if(!visible)return
 let age=clock-sceneTime,dist=view==='yard'?Math.max(0,27-(clock-viewAge)*5):Math.max(0,7-age*7),z=dist-6.2,ground=stage===2?-4.93:-1.73
 let y=ground*clamp(z/(stage===2?6.6:4.5))+(stage===2?.06:0),x=2.98*smooth(-z/5.5)-.14*Math.max(0,z-12),walk=dist>.01
 guest.position.set(x,y,z);guest.rotation.y=pi-(walk?.23:.08)
 const thanking=clock-thanksAt<1.4
 clients.pose(guest,clock,thanking?'thanks':walk?'walk':age<2.8?'wave':'idle',thanking?clock-thanksAt:age-1)
 blob.position.set(x,y+.024,z);blob.scale.set(1.44,.85,1)
}
const shelf=i=>v(13.62,i<4?6.82:4.69,-17.4+i%4*2.6)
const icon=id=>'<img src="'+stock[id].icon+'" alt="">'
const category=id=>stock[id].cat
const packed=n=>s.packed.includes(n)
function slots(){
 const needed=s.need.filter(n=>!packed(n))
 const rest=keys.filter(n=>s.stock[n]>0&&!s.need.includes(n))
 const offset=(s.bags*3)%Math.max(rest.length,1)
 const ids=[...needed,...rest.slice(offset),...rest.slice(0,offset)].slice(0,8)
 const result=Array(8).fill(null)
 ids.forEach((id,i)=>result[(i*3+s.bags)%8]=id)
 return result
}
let targets=[],pedestals=[],hiddenMesh=null,hovered=null
const plate=new T.RingGeometry(.78,.805,64)
const findLight=new T.PointLight(0xffedcd,24,10)
findLight.position.set(8.42,7.44,-13.5);scene.add(findLight)
function model(id,pos,size,index,fn,sealed=false){
 const m=goods[id].clone()
 m.material=sealed?new T.MeshStandardMaterial({color:0x312849,roughness:.46,emissive:0x391266}):m.material.clone()
 const [yaw,pitch]=stock[id].pose
 m.position.copy(pos);m.scale.setScalar(size)
 const table=pos.x<13,samplePose=()=>table&&portraitSort()?[-1.42+pitch,yaw,0,'XYZ']:[pitch-(table?.63:.36),-pi/2+yaw,0,'YXZ']
 m.rotation.set(...samplePose())
 if(!Number.isFinite(m.quaternion.w))throw Error('Pose '+id)
 m.userData={id,fn,index,base:m.rotation.y,samplePose}
 group.add(m);if(fn)targets.push(m)
 if(sealed)hiddenMesh=m
 return m
}
function resetGroup(){
 hovered=null;targets=[];hiddenMesh=null;$('#sealIcon').hidden=true
 for(let m of group.children)m.material.dispose()
 for(let p of pedestals){if(!p)continue;scene.remove(p);p.material.dispose()}
 pedestals=[];group.clear();ring.visible=false
}
function portraitSort(){return s.phase==='sort'&&camera.aspect<.93}
function tablePos(i){
 return v(i<4?12.24:9.81,4.07,-17.19+(i%4)*2.46)
}
function decorate(scatter=false){
 resetGroup()
 bag.visible=view==='counter'&&['offer','sack'].includes(s.phase)
 bag.position.set(camera.aspect<.93?5.4:6.7,3.11,-9.6);bag.scale.setScalar(camera.aspect<.93?.95:1.16)
 parcel.visible=s.phase==='give'&&view!=='yard'||s.phase==='seal'&&view==='table'
 parcel.position.set(...(view==='counter'?[camera.aspect<.93?5.17:5.8,3.14,-9.56]:[11.15,3.13,-13.5]));parcel.scale.setScalar(1.32)
 if(view!=='table')return
 if(s.phase==='sort'){
  s.cargo.forEach((id,i)=>{
   if(id==null)return
   const dest=tablePos(i),sealed=i===s.seal
   const m=model(id,dest,.79,i,()=>sort(i),sealed)
   // Fit the projected silhouette of bulky items between the two rows.
   const a=m.geometry.getAttribute('position'),p=v()
   let span=1
   for(let j=0;j<a.count;j++){
    p.fromBufferAttribute(a,j).applyQuaternion(m.quaternion)
    const extent=portraitSort()?Math.max(Math.abs(p.x),Math.abs(p.z)) : Math.abs(p.x*.735+p.y*.678)
    span=Math.max(span,extent)
   }
   const size=Math.max(.56,Math.min(.79,.81/span))
   m.scale.setScalar(size)
   const pad=new T.Mesh(plate,new T.MeshBasicMaterial({transparent:true,opacity:sealed?.94:.52,color:sealed?0xdfafff:accents[category(id)],side:T.DoubleSide,depthWrite:false}))
   pad.position.copy(dest);pad.position.y=3.16;pad.rotation.x=-pi/2;scene.add(pad);pedestals[i]=pad
   if(scatter){m.scale.setScalar(.05);m.position.set(9.8,5.2,-13.5);arc(m,dest,size,.48+i*.043,()=>{burst(dest,7,1.3);sound(430+i*48,.11,.034)})}
  })
 }
 if(s.phase==='order'||s.phase==='seal'){
  parcel.visible=false
  slots().forEach((id,i)=>{
   if(id==null)return
   let m=model(id,shelf(i),.67,i,()=>pick(id))
   if(s.need.includes(id))m.material.emissive.set(0x392300)
   else m.material.color.setScalar(.68)
  })
  s.packed.forEach((n,i)=>model(n,packedPos(i),.82,i))
 }
}
function enter(mode,scatter=false){
 view=mode;viewAge=clock;orbit=0;distance=1
 findLight.visible=view==='table';visit();decorate(scatter);ui();save()
}
function resume(){enter(['sort','order','seal'].includes(s.phase)?'table':'counter')}
function safe(fn){if(!paused&&!lock&&!flyTime&&fn)fn()}
function labelBank(){
 $('#amount').textContent=s.coins;$('#status').textContent='Мешки  '+s.bags+'   ·   Заказы  '+s.deliveries
 $('#found').textContent=s.known.length+' / 84'
}
function ui(){
 document.body.dataset.lock=String(lock)
 document.body.dataset.phase=s.phase;document.body.dataset.view=view;document.body.dataset.stage=s.stage
 document.body.dataset.buyer=castData[s.buyer].id
 $('h1').textContent=shop[s.stage];labelBank()
 $('#outside').textContent=view==='yard'?'В лавку':'Двор'
 for(let el of ['#outside','#menu','#nav'])$(el).hidden=!!flyTime
 const tray=$('#tray'),other=$('#other')
 tray.replaceChildren();$('#progress').hidden=!flyTime;other.hidden=true;other.onclick=null
 function card(tag,title,hint,button,fn){
  $('#tag').textContent=tag;$('#title').textContent=title;$('#hint').textContent=hint
  $('#act').textContent=button;$('#act').hidden=!button;act=fn
 }
 function alt(title,fn){other.hidden=false;other.textContent=title;other.onclick=()=>safe(fn)}
 if(flyTime){card('Перестройка  •  '+(stage===0?'I → II':'II → III'),'Обновляем лавку','','',null);return}
 if(view==='yard'){card('Долина хранителей','У порога лавки','Потяните за экран, чтобы осмотреть двор.','За прилавок',resume);return}
 const buyer=castData[s.buyer],tag=buyer.name+'  ·  '+buyer.role,money='  ·  '+s.pay+' ✦'
 if(s.phase==='offer'){
  card('Поставка   ·   Финн','Мешок из похода','Внутри восемь находок. Одна из них под печатью.','Купить  ·  10 ✦',buy)
 }else if(s.phase==='sack'){
  card('Поставка   ·   Мешок '+s.bags,'Пора развязать мешок','Разложите находки по ящикам и изучите тайный предмет.','Открыть мешок',openSack)
 }else if(s.phase==='sort'){
  let left=s.cargo.filter(x=>x!=null).length
  const i=s.cargo.findIndex((x,k)=>x!=null&&k!==s.seal)
  card('Сортировка   ·   '+(8-left)+' / 8',s.seal>=0?'Что скрывает печать?':'Разложите находки',s.seal>=0?'Нажмите на предмет со знаком вопроса или начните с остальных.':'Нажмите на находку, чтобы отправить её на полку.',s.seal>=0?'Исследовать':'На полку',()=>sort(s.seal>=0?s.seal:i))
  if(i>=0&&s.seal>=0)alt('На полку',()=>sort(i))
 }else if(s.phase==='call'){
  card('Прилавок  ·  '+s.stock.reduce((a,b)=>a+b,0)+' в запасе','Лавка готова к торговле','Позвоните в колокольчик, чтобы принять заказ.','Позвать покупателя',callBuyer)
 }else if(s.phase==='request'){
  card(tag+money,'Заказ на '+s.need.length+' предмета',s.need.map(x=>stock[x].label).join(' · '),'Собрать',()=>{if(rules.accept(s))enter('table')})
  alt('Другой гость',callBuyer)
 }else if(s.phase==='order'){
  card(tag+money,'Соберите посылку','Нажмите на нужный товар в ящике или на его карточку.','Взять товар',()=>pick(s.need.find(n=>!packed(n))))
  s.need.forEach(n=>{
   const b=document.createElement('button'),ok=packed(n)
   b.className='token'+(ok?' ok':'');b.disabled=ok;b.innerHTML=icon(n)+(ok?'✓ ':'')+stock[n].label
   b.onclick=()=>safe(()=>pick(n));tray.append(b)
  })
 }else if(s.phase==='seal')card(tag+money,'Всё на месте','Оберните заказ и поставьте печать.','Упаковать',seal)
 else if(s.phase==='give')card('Выдача   ·   '+buyer.name,'Посылка готова','Передайте заказ покупателю.','Отдать  +'+s.pay+' ✦',give)
 else if(s.phase==='repair')card('Наследство   ·   2 / 2','Пора починить лавку','Обновим стены, кровлю и рабочий стол.','Ремонт  ·  30 ✦',upgrade)
 else if(s.phase==='upgrade')card('Своя лавка   ·   4 / 4','Гильдия признаёт лавку','Гильдия оплачивает перестройку и открывает новые заказы.','Открыть гильдию',upgrade)
}
$('#outside').onclick=()=>safe(view==='yard'?resume:()=>enter('yard'))
$('#act').onclick=()=>safe(act)
function debit(n){
 sound(235,.18,.068,'triangle')
 const e=document.createElement('span')
 e.style.cssText='position:fixed;color:#fff4bb;font:bold 24px Georgia;text-shadow:0 2px 6px #000'
 let b=$('#bank').getBoundingClientRect();e.style.left=b.left+12+'px';e.style.top=b.bottom+2+'px'
 e.textContent='−'+n;$('#float').append(e)
 e.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 46px'}],900).onfinish=()=>e.remove()
}
function buy(){
 if(!rules.buy(s))return
 debit(10);save();ui()
 lock=true;warm(s.cargo)
 const p=bag.position.clone()
 tween(.45,t=>{bag.position.y=p.y+.33*Math.sin(pi*t);bag.rotation.y=Math.sin(pi*t*2)*.24},()=>lock=false)
}
async function openSack(){
 if(lock||s.phase!=='sack')return
 lock=true;await warm(s.cargo)
 if(!rules.openBag(s)){lock=false;return}
 save();sound(180,.18,.06,'triangle')
 tween(.42,t=>{bag.scale.setScalar((camera.aspect<.93?.95:1.16)+.15*Math.sin(t*7));bag.rotation.z=.1*Math.sin(t*15)},()=>{
  bag.rotation.z=0;burst(bag.position,60,4);chime()
  arc(bag,v(11.25,3.6,-13.5),.09,.42,()=>{
   enter('table',true);burst(v(11,3.5,-13.5),48,3);tween(.82,()=>{},()=>lock=false)
  })
 })
}
function sort(i){
 if(lock||s.phase!=='sort'||s.cargo[i]==null)return
 if(s.seal===i){inspect(s.cargo[i],i);return}
 const m=targets.find(o=>o.userData.index===i),item=m&&rules.store(s,i)
 if(!item)return
 const {id,fresh:first}=item
 const end=shelf((category(id)+id*3)%8)
 if(pedestals[i])pedestals[i].visible=false
 sound(495+(8-s.cargo.filter(x=>x!=null).length)*59)
 targets=targets.filter(t=>t!==m);m.userData.fn=null
 if(first){fresh(id);burst(m.position,22);sound(1260,.28,.035,'sine',.09)}
 arc(m,end,.32,.49,()=>{m.visible=false;burst(end,14);sound(1170,.09,.03)})
 save()
 if(s.phase==='sort'){ui();return}
 lock=true;labelBank()
 tween(.72,()=>{},async()=>{
  await warm(slots());lock=false;enter('counter');chime()
 })
}
async function callBuyer(){
 if(lock||!rules.call(s))return
 lock=true;document.body.dataset.lock='true';save()
 sound(1165,.68,.10);sound(1780,.61,.038,'sine',.08)
 const bell=kits[stage].getObjectByName('Counter.Bell')
 if(bell){burst(bell.position,28);tween(.39,t=>bell.rotation.z=.16*Math.sin(pi*4*t)*(1-t))}
 await warm(slots());enter('counter')
 tween(1.02,()=>{},()=>lock=false)
}
function packedPos(i){return v(10.98,4.16,-15.72+i*2.22)}
function pick(id){
 if(paused||lock||s.phase!=='order')return
 const m=targets.find(o=>o.userData.id===id)
 if(!m)return
 if(!rules.pack(s,id)){toast(stock[id].label+' не входит в заказ');sound(185,.15,.06,'triangle');return}
 targets=targets.filter(t=>t!==m);m.userData.fn=null;m.material.emissive.set(0)
 sound(760);arc(m,packedPos(s.packed.length-1),.82,.5)
 if(s.phase==='seal'){lock=true;tween(.51,()=>{},()=>{lock=false;ui()})}
 ui();save()
}
function seal(){
 if(s.phase!=='seal'||lock)return
 lock=true;sound(195,.28,.14,'triangle')
 const things=group.children.filter(o=>o.position.x<12)
 tween(.5,t=>{for(let m of things){m.position.z+=(-13.5-m.position.z)*t;m.position.y+=(3.25-m.position.y)*t;m.scale.setScalar(.82*(1-t))}},()=>{
  parcel.visible=true;parcel.scale.setScalar(.05);burst(parcel.position);chime()
  tween(.45,t=>parcel.scale.setScalar(1.32*smooth(t)+.24*Math.sin(pi*t)),()=>{
   arc(parcel,v(camera.aspect<.93?5.17:5.8,3.14,-9.56),1.32,.68,()=>{rules.seal(s);lock=false;enter('counter')})
  })
 })
}
async function give(){
 if(lock||s.phase!=='give')return
 lock=true;thanksAt=clock
 const pos=v(3.12,3.43,-6.76)
 arc(parcel,pos,.66,.42,async()=>{
  const from=s.coins
  if(!rules.give(s)){lock=false;return}
  save();burst(parcel.position,44,3);parcel.visible=false
  const p=pos.project(camera)
  $('#act').disabled=true;$('#act').textContent='Оплата…';$('#title').textContent='Заказ выдан'
  $('#hint').textContent='Монеты поступают в кассу'
  await gold.rain({x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2,from,to:s.coins})
  $('#act').disabled=false
  const old=guest;guest=null;blob.visible=false
  tween(.56,t=>{old.position.z=-6.2+t*5;old.position.x=3*(1-t);old.rotation.y=pi*(1-smooth(t*2));clients.pose(old,clock,'walk',t)},()=>{old.visible=false;lock=false;enter('counter')})
 })
}
function upgrade(){
 if(stage>=2||lock)return
 if(stage===0)debit(30)
 lock=true;flyTime=clock;view='repair';resetGroup();bag.visible=parcel.visible=false;stages[stage+1].visible=true;ui();chime()
}
let lastBeat=-1
function movie(t){
 let k=clamp(t/15),phase=k*(stage===0?4.65:4.84),growth=smooth((phase-.4)/2.3)
 $('#progress div').style.width=100*k+'%'
 let beat=Math.floor(t*2.35)
 if(beat!==lastBeat){lastBeat=beat;if(t<12.5&&beat%2===0)sound(90+beat%5*11,.14,.12,'triangle')}
 let caption=stage===0?['Разбираем старые доски','Меняем стены и окна','Укладываем сланец','Устанавливаем фонари','Лавка восстановлена']:['Укрепляем основание','Собираем каркас','Поднимаем крышу','Обустраиваем галерею','Гильдия открыта']
 $('#title').textContent=caption[stage===0?phase<1.12?0:phase<2.1?1:phase<3.12?2:phase<4?3:4:phase<.64?0:phase<1.96?1:phase<3.12?2:phase<4.37?3:4]
 $('#hint').textContent=(15-t).toFixed(1).replace('.',',')+' с'
 let changing=[]
 for(let i=stage;i<=stage+1;i++){
  const incoming=i>stage
  kits[i].visible=incoming?phase>2.9:phase<=2.9
  for(let o of stages[i].children){
   let d=o.userData,hit=d.t
   if(stage===1&&!incoming)hit=d.layer==='roof'?1.86:d.layer==='floor'?.14:o.name.includes('Owl')?1.38:o.name.startsWith('Freight')?2.29:o.name.startsWith('Entry')?1.02:.44
   let q=smooth((phase-hit)/(stage===0?.43:.8))
   transition(o,incoming?q:1-q,incoming,stage===0&&docs[1-i].info.meta[o.name]?.t===hit)
   if(q>0&&q<1)changing.push(o)
  }
 }
 if(changing.length&&Math.random()<.54){let b=changing[Math.floor(Math.random()*changing.length)].userData.box
 burst(v(T.MathUtils.lerp(b.min.x,b.max.x,Math.random()),b.max.y,b.max.z),4,4)}
 if(stage===1)world.position.y=-1.73-growth*3.2
 let theta=pi*.14+pi*2*smooth(k),rad=(stage===0?47+growth*9:56+growth*14)*(1+.08*Math.sin(k*4*pi)),y=16+Math.sin(k*pi)*18+Math.sin(k*pi*6)*4
 camera.position.set(rad*Math.sin(theta),y,-10+rad*Math.cos(theta));camera.lookAt(0,stage===0?6.2:8,-10)
 if(k>=1){flyTime=0;lock=false;rules.upgrade(s);show(s.stage);enter('yard');chime();toast('✦  '+shop[s.stage]);burst(v(0,14,2),90,8)}
}
let last=0
function tick(ms){
 let dt=flyTime?(ms-last)/1000:Math.min(.25,(ms-last)/1000);last=ms
 requestAnimationFrame(tick)
 if(paused){lensFrame(dt);return}
 if(changed&&!lock){changed=false;decorate()}
 clock+=dt
 camera.fov=Math.max(50,Math.min(99,2*Math.atan(Math.tan(24*pi/180)*1.58/camera.aspect)*180/pi))
 if(view==='table')camera.fov=portraitSort()?Math.max(93,2*Math.atan(.385/camera.aspect)*180/pi):Math.max(60,Math.min(135,2*Math.atan(.695/camera.aspect)*180/pi))
 if(view==='counter')camera.fov=Math.max(53,Math.min(88,2*Math.atan(.60/camera.aspect)*180/pi))
 camera.updateProjectionMatrix()
 if(flyTime)movie(clock-flyTime)
 else if(view==='yard'){
  let a=.325+orbit,r=(stage===0?46:stage===1?53:65)*distance
  camera.position.set(r*Math.sin(a),stage===2?16:13,-10+r*Math.cos(a));camera.lookAt(0,stage===2?9:7.1,-9)
 }else if(view==='counter'){
  camera.position.set(3.88,5.86,-16.46);camera.lookAt(3.45,3.8,-7.42)
 }else{
  if(portraitSort()){
   camera.position.set(11.04,10.96,-12.50);camera.lookAt(11.04,4,-12.74)
  }else if(s.phase==='sort'){
   camera.position.set(5.5,10.6,-13.5);camera.lookAt(11.9,3.54,-13.5)
  }else{
   camera.position.set(4.01,9.45,-13.5);camera.lookAt(11.9,4.12,-13.5)
  }
 }
 walker()
 for(let j=jobs.length-1;j>=0;j--){
  let job=jobs[j],t=clamp((clock-job.start)/job.length)
  job.cb(t);if(t===1){jobs.splice(j,1);job.done?.()}
 }
 dust()
 if(hiddenMesh){
  hiddenMesh.material.emissiveIntensity=.9+.3*Math.sin(clock*4)
  hiddenMesh.rotation.y=hiddenMesh.userData.base+.36*Math.sin(clock*1.4)
 }
 renderer.render(scene,camera)
 if(hiddenMesh){
  const p=hiddenMesh.position.clone().project(camera),el=$('#sealIcon')
  el.hidden=false;el.style.left=(p.x+1)*50+'%';el.style.top=(1-p.y)*50+'%'
 }
 document.body.dataset.lock=String(lock)
}
const mouse=new T.Vector2(),ray=new T.Raycaster()

function hit(e){
 mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
 ray.setFromCamera(mouse,camera)
 let list=view==='yard'?[]:view==='counter'?[guest,bag,parcel,...kits[stage].children.filter(o=>o.name==='Counter.Book'||o.name==='Counter.Bell')].filter(o=>o?.visible):targets
 let obj=ray.intersectObjects(list,true)[0]?.object
 if(obj||view!=='table')return obj
 let best=Infinity
 for(let m of targets){
  let w=m.position.clone();w.project(camera)
  let d=Math.hypot((w.x-mouse.x)*innerWidth/2,(w.y-mouse.y)*innerHeight/2)
  if(d<best&&d<Math.max(33,innerHeight*.089)){obj=m;best=d}
 }
 return obj
}
canvas.onpointerdown=e=>{drag={x:e.clientX,angle:orbit};canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
 if(drag&&view==='yard'){orbit=drag.angle-(e.clientX-drag.x)*.008;return}
 if(paused||lock||flyTime)return
 let o=hit(e);canvas.style.cursor=o?'pointer':view==='yard'?'grab':'default'
 if(o===hovered)return
 if(hovered?.userData.fn)hovered.material.emissive.set(hovered===hiddenMesh?0x391266:s.phase==='order'&&s.need.includes(hovered.userData.id)?0x392300:0)
 hovered=o
 if(o?.userData.fn){
  o.material.emissive.set(o===hiddenMesh?0x662891:0x86550e)
  const id=o.userData.id
  $('#hint').textContent=o===hiddenMesh?'Печать гильдии  ·  Нажмите, чтобы изучить':stock[id].label+'   ·   '+categories[category(id)]
 }else if(view==='table'&&!lock&&['order','sort'].includes(s.phase))$('#hint').textContent=s.phase==='order'?'Выберите нужный товар в ящике или на карточке.':'Нажмите на предмет, чтобы положить его на полку.'
}
canvas.onpointerup=e=>{
 const moved=drag&&Math.abs(e.clientX-drag.x)>7;drag=null
 if(moved||lock||paused||flyTime)return
 let o=hit(e)
 if(view==='yard')resume()
 else if(o?.userData.fn)o.userData.fn()
 else if(view==='counter'&&o?.name==='Counter.Book')menu()
 else if(view==='counter'&&o?.name==='Counter.Bell'&&s.phase==='request')callBuyer()
 else if(view==='counter'&&o||view==='table'&&s.phase==='seal')safe(act)
}
canvas.onwheel=e=>{if(view==='yard')distance=T.MathUtils.clamp(distance+e.deltaY*.001,.74,1.77)}
canvas.onpointercancel=()=>drag=null

// The workbench and the collection book share one rotatable model viewer.
let viewer=null,probe=null,spin=0,tilt=0,grip=null,scanBusy=false
const lens=new T.Scene(),eye=new T.OrthographicCamera(-1.54,1.54,1.54,-1.54,.1,18)
eye.position.z=6
const keyLight=new T.DirectionalLight(0xffedcd,2.7),rimLight=new T.DirectionalLight(0xffdc92,3.8)
keyLight.position.set(-4,6,5);rimLight.position.set(1,3,-4)
lens.add(keyLight,rimLight,new T.HemisphereLight(0xfffffa,0xe5e2ff,1.92))
const sample=$('#sample'),study=$('#study')
function lensFrame(dt){
 if(!probe)return
 if(!grip&&!scanBusy)spin+=dt*.32
 probe.mesh.rotation.set(tilt,spin,0,'XYZ')
 viewer.render(lens,eye)
}
async function inspect(id,i=null){
 if(probe||lock)return
 if(!goods[id].material.map){
  lock=true;try{await textures(id)}finally{lock=false}
  if(i==null&&$('#pause').hidden)return
 }
 paused=true;$('#new').hidden=true
 if(!viewer){
  viewer=new T.WebGLRenderer({canvas:sample,alpha:true,antialias:true})
  viewer.setSize(640,640,false)
 }
 const hidden=i!=null
 const mesh=goods[id].clone()
 if(hidden)mesh.material=new T.MeshStandardMaterial({color:0x141328,roughness:.7,emissive:0x210f3d})
 lens.add(mesh)
 probe={id,i,mesh,hidden,fromBook:!$('#pause').hidden}
 ;[spin,tilt]=stock[id].pose
 study.hidden=false;study.dataset.mode=hidden?'mystery':'known'
 $('#kicker').textContent=hidden?'Мастерская гильдии':categories[category(id)]+'   /   № '+id
 $('#species').textContent=hidden?'Неизвестная находка':stock[id].label
 $('#detail').textContent=hidden?'Поверните силуэт и проведите анализ, чтобы снять печать.':'На полках — '+s.stock[id]+'. Потяните за предмет, чтобы повернуть.'
 $('#reveal').textContent=hidden?'Провести анализ':'Вернуться в книгу'
 lensFrame(0)
}
function closeLens(){
 if(!probe||scanBusy)return
 const {mesh,hidden,fromBook}=probe
 lens.remove(mesh);if(hidden)mesh.material.dispose()
 viewer.clear();probe=null;grip=null;study.hidden=true
 paused=fromBook
 if(!paused){decorate();ui()}
}
async function analyze(){
 if(!probe||scanBusy)return
 if(!probe.hidden){
  const i=probe.i
  closeLens()
  if(i!=null)sort(i)
  return
 }
 const {id,i,mesh}=probe
 scanBusy=true;$('#scan').hidden=false;$('#reveal').disabled=true;$('#reveal').textContent='Анализ…'
 $('#detail').textContent='Сверяем форму с записями гильдии…'
 for(let k=0;k<4;k++)sound(320+110*k,.29,.045,'triangle',k*.17)
 let anim=$('#scan').animate([{top:'5%',opacity:0},{top:'22%',opacity:1,offset:.15},{top:'92%',opacity:.5,offset:.56},{top:'5%',opacity:0}],{duration:930})
 await anim.finished
 const first=!s.known.includes(id)
 rules.study(s,i);save()
 mesh.material.dispose();mesh.material=goods[id].material;probe.hidden=false
 ;[spin,tilt]=stock[id].pose
 study.dataset.mode='new';$('#scan').hidden=true
 $('#kicker').textContent=first?'Новая находка    ✦    '+s.known.length+' / 84':'Печать снята    ✦    № '+id
 $('#species').textContent=stock[id].label
 $('#detail').textContent=categories[category(id)]+'   ·   '+(first?'Запись добавлена в книгу':'Такая запись уже есть в книге')
 $('#reveal').textContent='На полку';$('#reveal').disabled=false
 chime();sound(1880,.47,.045,'sine',.17)
 sample.animate([{filter:'brightness(3)',scale:'.73'},{filter:'brightness(1.2)',scale:'1.09',offset:.65},{filter:'none',scale:'1'}],500)
 for(let k=0;k<26;k++){
  const e=document.createElement('span'),a=k*2.4,r=32+Math.random()*22
  e.className='flare';e.textContent='✦'
  e.style.cssText='left:'+(50+Math.cos(a)*r)+'%;top:'+(50+Math.sin(a)*r)+'%;font-size:'+(9+Math.random()*21)+'px'
  $('#orb').append(e)
  e.animate([{opacity:0,scale:'.4',rotate:'-65deg'},{opacity:1,scale:'1.1',offset:.4},{opacity:0,scale:'.3',rotate:'64deg',translate:'0 -65px'}],{duration:680+Math.random()*430,delay:Math.random()*190}).onfinish=()=>e.remove()
 }
 scanBusy=false
}
sample.onpointerdown=e=>{grip=[e.clientX,e.clientY];sample.setPointerCapture(e.pointerId)}
sample.onpointermove=e=>{if(grip){spin+=(e.clientX-grip[0])*.012;tilt=T.MathUtils.clamp(tilt+(e.clientY-grip[1])*.012,-pi/2,pi/2);grip=[e.clientX,e.clientY]}}
sample.onlostpointercapture=()=>grip=null
$('#closeStudy').onclick=closeLens;$('#reveal').onclick=analyze
let confirmReset=false,filter=-1
function book(){
 $('#lead').textContent='Открыто '+s.known.length+' из 84   ·   Исследовано '+s.studied+'   ·   Заказов '+s.deliveries
 $('#filters').replaceChildren()
 for(let n=-1;n<5;n++){
  let b=document.createElement('button')
  b.textContent=(n===-1?'Все':categories[n])+'  '+s.known.filter(k=>n<0||category(k)===n).length
  b.className=filter===n?'chosen':''
  b.onclick=()=>{filter=n;book()};$('#filters').append(b)
 }
 const pane=$('#store');pane.replaceChildren()
 const rows=keys.filter(k=>filter===-1||category(k)===filter)
 rows.sort((a,b)=>s.known.includes(b)-s.known.includes(a)||a-b)
 for(let n of rows){
  const seen=s.known.includes(n),b=document.createElement('button')
  b.disabled=!seen;b.dataset.id=n
  b.innerHTML='<b>'+String(n).padStart(2,'0')+'</b>'+(seen?'<i>×'+s.stock[n]+'</i>'+icon(n)+stock[n].label:'<em>?</em>Не открыто')
  b.onclick=()=>inspect(n);pane.append(b)
 }
 pane.scrollTop=0
}
function menu(){
 if(flyTime||lock||probe)return
 paused=true;$('#pause').hidden=false;confirmReset=false;$('#restart').textContent='Новая игра'
 filter=-1;book()
}
function back(){paused=false;$('#pause').hidden=true}
$('#menu').onclick=$('#nav').onclick=menu;$('#back').onclick=back
$('#restart').onclick=()=>{
 if(!confirmReset){confirmReset=true;$('#restart').textContent='Сбросить прогресс?';return}
 back();s=rules.create();jobs.length=0;sparks=[];show(0);enter('counter');$('#new').hidden=true
}
window.onkeydown=e=>{
 if(e.repeat)return
 if(e.code==='Escape'){probe?closeLens():paused?back():menu();return}
 if(e.code==='Space'){e.preventDefault();probe?analyze():safe(act)}
}
init().catch(e=>{console.error(e);$('#loading').textContent=e.message})
