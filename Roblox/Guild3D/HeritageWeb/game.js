const $=q=>document.querySelector(q),V=T.Vector3,v=(...a)=>new V(...a),pi=Math.PI,clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x)),scene=new T.Scene(),lines=false
const canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.localClippingEnabled=true
const camera=new T.PerspectiveCamera(51,1,.08,590),sun=new T.DirectionalLight(0xffeed5,2.1),sky=new T.HemisphereLight(0xfffcf4,0xe8c5bc,1.77)
sun.position.set(-25,40,23);sun.target.position.set(1,0,-6);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-42,right:42,top:40,bottom:-40,near:.1,far:132})
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0002;sun.shadow.normalBias=.04
scene.add(sky,sun,sun.target);scene.background=new T.Color(0x9accee);scene.fog=new T.FogExp2(0xc9e0ec,.0058)
for(let [x,y,z,p] of [[4,7,-11,48],[9,9,-14,48],[0,6,-3,31],[-5,7,2,12],[5,7,2,12]]){
 let l=new T.PointLight(0xffda92,p,21);l.position.set(x,y,z);scene.add(l)
}
function resize(){camera.aspect=innerWidth/innerHeight;renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.setSize(innerWidth,innerHeight,false)}
resize();window.onresize=resize
let stages=[],kits=[],goods={},cast={},shop=['Наследство','Своя лавка','Дом гильдии'],layers=[],bag,parcel,stamp,coins,visitor,guest,stage,clock=0,sceneTime=0,flyTime=0,view='yard',viewAge=0,orbit=0,distance=1,drag,paused=false,lock=false,manual=false,act,keys=Object.keys(food).map(Number),fans=['Torn','Mirra','Rowan','Bran','Finn'],clients=['Gaston','Elmir','Hald','Lyra','Taven','Elf'],storage='lootkeeper-web-heritage-v3'
const start=()=>({version:3,stage:0,coins:80,deliveries:0,bags:0,phase:'offer',cargo:[],stock:{},need:[],packed:[],pay:0,picked:0})
let s=start()
try{let saved=JSON.parse(localStorage.getItem(storage));if(saved?.version===3)s=saved}catch{}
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
$('#audio').onclick=()=>{muted=!muted;$('#audio').textContent=muted?'×♫':'♫';sound(830)}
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
 $('#loading').textContent='Раскладываем припасы…'
 for(let [name,spec] of Object.entries(people)){
  let g=generate(T,spec);g.visible=false;g.getObjectByName('HumanoidRootPart').visible=false;g.traverse(m=>{if(m.isMesh)m.castShadow=true})
  cast[name]=g;scene.add(g)
 }
 const loader=new T.TextureLoader()
 await Promise.all(keys.map(async id=>{
  let d=food[id],g=new T.BufferGeometry()
  for(let [name,a,size] of [['position',d.pos,3],['normal',d.normal,3],['uv',d.uv,2]])g.setAttribute(name,new T.BufferAttribute(new Float32Array(bytes(a).buffer),size))
  g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(d.idx).buffer),1))
  let [map,normalMap]=await Promise.all([loader.loadAsync(d.albedo),loader.loadAsync(d.relief)])
  map.flipY=normalMap.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  let m=goods[id]=new T.Mesh(g,new T.MeshStandardMaterial({map,normalMap,normalScale:new T.Vector2(.29,.29),roughness:.72}));m.castShadow=true;m.receiveShadow=true
 }))
 show(s.stage);enter('yard');$('#loader').hidden=true;document.body.dataset.ready='true';requestAnimationFrame(tick)
}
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
function cash(n){
 s.coins+=n
 let el=document.createElement('span');el.className='gain';el.innerHTML=(n>0?'+':'')+n+' <span class="coin">✦</span>';$('#float').append(el)
 let b=$('#bank').getBoundingClientRect()
 el.animate([{left:'48%',top:'49%',opacity:0},{left:'48%',top:'42%',opacity:1,offset:.25},{left:'48%',top:'40%',opacity:1,offset:.52},{left:b.left+'px',top:b.top+'px',opacity:0}],{duration:1150,easing:'ease-in-out'}).onfinish=()=>{el.remove();$('#bank').animate([{transform:'scale(1.18)'},{transform:'scale(1)'}],240)}
 n>0?chime():sound(220,.19,.08,'triangle')
}
let timer
function toast(m){let e=$('#toast');e.textContent=m;e.style.opacity=1;clearTimeout(timer);timer=setTimeout(()=>e.style.opacity=0,1950)}
function visit(){
 let next=cast[['request','order','seal','give'].includes(s.phase)?clients[s.deliveries%clients.length]:fans[s.bags%fans.length]]
 if(next===guest)return
 if(guest){let last=guest;last.visible=false}
 guest=next;guest.visible=true;sceneTime=clock
}
function walker(){
 if(!guest)return
 guest.visible=!['upgrade','repair','sort'].includes(s.phase)&&!flyTime
 blob.visible=guest.visible;if(!guest.visible)return
 let age=clock-sceneTime,dist=view==='yard'?Math.max(0,27-(clock-viewAge)*4):Math.max(0,8.5-age*6.2),z=dist-6.2,ground=stage===2?-4.93:-1.73
 let y=ground*clamp(z/(stage===2?6.6:4.5))+(stage===2?.06:0),x=2.98*smooth(-z/5.5)-.14*Math.max(0,z-12),walk=dist>.01
 guest.position.set(x,y+Math.abs(Math.sin(age*10))*(walk?.114:.031),z);guest.rotation.y=walk?-.18:0
 for(let side of ['Left','Right']){
  let sign=side==='Left'?1:-1
  for(let k of ['UpperLeg','LowerLeg','Foot','UpperArm','LowerArm','Hand']){
   let p=guest.getObjectByName(side+k);if(!p)continue
   let arm=k.includes('Arm')||k==='Hand',d=(arm?-1:1)*sign*(walk?Math.sin(age*10)*.36:Math.sin(age*2)*.018),h=arm?3.8:2.22
   p.rotation.x=d;p.position.z=p.userData.source.z+(p.userData.source.y-h)*Math.sin(d)
  }
 }
 blob.position.set(x,y+.024,z);blob.scale.set(1.44,.85,1)
}

const shelf=i=>v(13.86,(i<4?6.66:4.15),-17.4+i%4*2.6)
function icon(id){return '<img src="'+food[id].icon+'" alt="">'}
function category(id){return keys.indexOf(id)%8}
let targets=[]
function model(id,pos,size,index,fn){
 let m=goods[id].clone();m.material=m.material.clone();m.position.copy(pos);m.scale.setScalar(size);m.rotation.y=.55+index*.47;m.userData={id,fn,index};group.add(m);if(fn)targets.push(m);return m
}
function resetGroup(){hovered=null;targets=[];for(let m of group.children)m.material.dispose();group.clear();ring.visible=false}
function decorate(){
 resetGroup()
 bag.visible=view==='counter'&&s.phase==='offer'
 bag.position.set(6.7,3.11,-9.6);bag.scale.setScalar(1.16)
 parcel.visible=s.phase==='give'&&view!=='yard'||s.phase==='seal'&&view==='table'
 parcel.position.set(...(view==='counter'?[5.8,3.14,-9.56]:[11.15,3.13,-13.5]));parcel.scale.setScalar(1.32)
 if(view!=='table')return
 if(s.phase==='sort'){
  s.cargo.forEach((id,i)=>{if(id===null)return
   let m=model(id,v(i<2?10.04:12.06,3.14,-15.58+4.12*(i%2)),.94,i,()=>sort(i))
   if(clock-viewAge<.05){m.scale.setScalar(.05);let dst=m.position.clone();m.position.set(8.8,4.14,-10.7);arc(m,dst,.94,.52+i*.08)}
  })
 }
 if(s.phase==='order'){
  s.need.forEach((id,i)=>{
   if(s.packed.includes(i)){model(id,v(10.98,3.145,-15.65+i*2.1),.85,i);return}
   let m=model(id,shelf(category(id)),.76,i,()=>pick(i));m.material.emissive.set(0x492700)
  })
 }
 if(s.phase==='seal'){parcel.visible=false;s.need.forEach((id,i)=>model(id,v(10.98,3.145,-15.65+i*2.1),.85,i))}
 let used=new Set()
 for(let n of s.need)used.add(category(n))
 for(let [id,count] of Object.entries(s.stock)){
  if(count<=0||used.has(category(+id)))continue
  let k=category(+id);used.add(k);model(+id,shelf(k),.59,k)
 }
}
function enter(mode){view=mode;viewAge=clock;orbit=0;distance=1;visit();decorate();ui();save()}
function ui(){
 document.body.dataset.phase=s.phase;document.body.dataset.view=view;document.body.dataset.stage=s.stage
 $('h1').textContent=shop[s.stage];$('#amount').textContent=s.coins;$('#status').textContent='Посылки  '+s.deliveries+'   ·   Мешки  '+s.bags
 $('#outside').textContent=view==='yard'?'В лавку':'Двор'
 $('#outside').hidden=!!flyTime;$('#menu').hidden=!!flyTime
 let tray=$('#tray');tray.replaceChildren();$('#progress').hidden=!flyTime
 function card(tag,title,hint,button,fn){
  $('#tag').textContent=tag;$('#title').textContent=title;$('#hint').textContent=hint
  $('#act').textContent=button;$('#act').hidden=!button;act=fn
 }
 if(flyTime){card('Перестройка  •  '+(stage===0?'I → II':'II → III'),'Обновляем лавку','','',null);return}
 if(view==='yard'){card('Долина хранителей',s.bags===0?'Дедова лавка':'У порога лавки',s.bags===0?'Первый поставщик уже в пути.':'Потяните за экран, чтобы осмотреть двор.',s.bags===0?'За прилавок':'В лавку',resume);return}
 let tag=names[guest.name],money='  ·  '+s.pay+' ✦'
 if(s.phase==='offer'){
 let next=s.stage===1?'   •   До заказа '+(3-(s.bags-2)%3)+' меш.':''
 card('Поставка   •   '+tag,'Мешок провизии','Четыре находки для лавки'+next,'Купить  ·  10 ✦',buy)
 }else if(s.phase==='sort'){
 let left=s.cargo.filter(Boolean).length
 card('Сортировка   •   '+(4-left)+' / 4','Разложите провизию','Коснитесь продукта на столе. Он сам найдёт ящик.','Разложить',()=>sort(s.cargo.findIndex(Boolean)))
  }else if(s.phase==='request'){
 card('Покупатель   •   '+tag+money,'Заказ на провизию',s.need.map(x=>food[x].label).join(' · '),'Собрать',()=>{s.phase='order';enter('table')})
 }else if(s.phase==='order'){
 card('Заказ   •   '+tag+money,'Соберите посылку','Выберите товар на полке или коснитесь карточки.','Взять товар',()=>pick(s.need.findIndex((_,i)=>!s.packed.includes(i))))
 s.need.forEach((id,i)=>{
  let b=document.createElement('button'),ok=s.packed.includes(i)
  b.className='token'+(ok?' ok':'');b.disabled=ok;b.innerHTML=icon(id)+(ok?'✓ ':'')+food[id].label;b.onclick=()=>pick(i);tray.append(b)
 })
 }else if(s.phase==='seal')card('Заказ   •   '+tag+money,'Всё на месте','Осталось обернуть заказ и поставить печать.','Упаковать',seal)
 else if(s.phase==='give')card('Выдача   •   '+tag,'Посылка готова','Покупатель ждёт за прилавком.','Отдать  +'+s.pay+' ✦',give)
 else if(s.phase==='repair')card('Наследство   •   2 / 2','Пора починить лавку','Обновим стены, кровлю и рабочий стол.','Ремонт  ·  30 ✦',upgrade)
 else if(s.phase==='upgrade')card('Своя лавка   •   4 / 4','Гильдия признаёт лавку','Гильдия оплачивает перестройку и открывает новые заказы.','Открыть гильдию',upgrade)
}
function resume(){enter(['sort','order','seal'].includes(s.phase)?'table':'counter')}
function safe(fn){if(!paused&&!lock&&!flyTime&&fn)fn()}
$('#outside').onclick=()=>safe(view==='yard'?resume:()=>enter('yard'))
$('#act').onclick=()=>safe(act)
function buy(){
 if(s.coins<10){toast('Гильдия выдала аванс');s.coins+=10}
 lock=true;cash(-10);s.bags++
 const offset=(s.bags-1)*4%keys.length
 s.cargo=Array.from({length:4},(_,i)=>keys[(offset+i)%keys.length])
 s.need=[];s.packed=[];s.phase='sort';save()
 arc(bag,v(11.25,3.6,-13.5),.09,.57,()=>{burst(v(11,3.5,-13.5));lock=false;enter('table')})
}
function sort(i){
 if(lock||s.phase!=='sort'||!s.cargo[i])return
 let m=targets.find(o=>o.userData.index===i),id=s.cargo[i]
 if(!m)return
 let end=shelf(category(id));ring.position.copy(end);ring.rotation.x=0;ring.rotation.y=-pi/2;ring.position.x-=.4;ring.visible=true
 sound(490+(4-s.cargo.filter(Boolean).length)*96)
 s.cargo[i]=null;s.stock[id]=(s.stock[id]||0)+1;targets=targets.filter(t=>t!==m);s.picked++;m.userData.fn=null
 arc(m,end,.42,.48,()=>{burst(end,12);sound(1220,.1,.047);ring.visible=false})
 if(s.cargo.some(Boolean)){ui();return}
 lock=true
 tween(.6,()=>{},()=>{
  const ready=s.stage!==1||s.bags===5||s.bags===8
  if(ready){
   let available=Object.keys(s.stock).map(Number).filter(x=>s.stock[x]>0)
   let n=s.deliveries>1?3:2,categories=new Set()
   const offset=(s.bags-1)*4%keys.length
   for(let id of [keys[offset],keys[(offset+2)%keys.length],...available.sort((a,b)=>s.stock[b]-s.stock[a])]){
    if(s.stock[id]>0&&!categories.has(category(id))){s.need.push(id);categories.add(category(id))}
    if(s.need.length>=n)break
   }
   s.pay=[40,60,110,90][s.deliveries]??(115+s.deliveries%5*10)
   s.phase='request';chime();toast('Пришёл покупатель  ·  '+names[clients[s.deliveries%clients.length]])
  }else{s.phase='offer';toast('Запасы пополнены')}
  lock=false;enter('counter')
 })
}
function pick(i){
 if(paused||lock||s.phase!=='order'||i<0||s.packed.includes(i))return
 let id=s.need[i],m=targets.find(o=>o.userData.index===i)
 if(!m||!s.stock[id])return
 s.stock[id]--;s.packed.push(i);targets=targets.filter(t=>t!==m);m.userData.fn=null
 sound(760);arc(m,v(10.98,3.145,-15.65+i*2.1),.85,.54)
 if(s.packed.length===s.need.length){s.phase='seal';lock=true;tween(.54,()=>{},()=>{lock=false;ui()})}
 ui();save()
}
function seal(){
 lock=true;sound(195,.28,.16,'triangle')
 const things=group.children.filter(o=>o.position.x<12)
 tween(.5,t=>{for(let m of things){m.position.z+=(-13.5-m.position.z)*t;m.scale.setScalar(.85*(1-t))}},()=>{
  parcel.visible=true;parcel.scale.setScalar(.05);burst(parcel.position);chime()
  tween(.45,t=>parcel.scale.setScalar(1.32*smooth(t)+.24*Math.sin(pi*t)),()=>{
   arc(parcel,v(5.8,3.14,-9.56),1.32,.68,()=>{s.phase='give';lock=false;enter('counter')})
  })
 })
}
function give(){
 lock=true
 arc(parcel,v(3.12,3.37,-6.76),.67,.43,()=>{
 burst(parcel.position,50,4);cash(s.pay);s.deliveries++;s.need=[];s.packed=[];s.phase=s.deliveries===2?'repair':s.deliveries===4?'upgrade':'offer'
 save();$('#amount').textContent=s.coins
 let old=guest
 tween(.86,t=>{old.position.z=-6.2+t*5;old.position.x=3*(1-t);old.rotation.y=pi*smooth(t*3);parcel.position.copy(old.position);parcel.position.y=3;parcel.position.z+=.93},()=>{lock=false;enter('counter')})
 })
}

function upgrade(){
 if(stage>=2)return
 if(stage===0)cash(-30)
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
 if(k>=1){flyTime=0;lock=false;s.stage++;s.phase='offer';show(s.stage);enter('yard');chime();toast('✦  '+shop[s.stage]);burst(v(0,14,2),90,8)}
}
let last=0
function tick(ms){
 let dt=flyTime?(ms-last)/1000:Math.min(.11,(ms-last)/1000);last=ms
 requestAnimationFrame(tick)
 if(paused)return
 clock+=dt
 camera.fov=Math.max(50,Math.min(99,2*Math.atan(Math.tan(24*pi/180)*1.58/camera.aspect)*180/pi))
 if(view==='table')camera.fov=Math.max(59,Math.min(103,2*Math.atan(.84/camera.aspect)*180/pi))
 if(view==='counter')camera.fov=Math.max(53,Math.min(102,2*Math.atan(.72/camera.aspect)*180/pi))
 camera.updateProjectionMatrix()
 if(flyTime)movie(clock-flyTime)
 else if(view==='yard'){
  let a=.325+orbit,r=(stage===0?46:stage===1?53:65)*distance
  camera.position.set(r*Math.sin(a),stage===2?16:13,-10+r*Math.cos(a));camera.lookAt(0,stage===2?9:7.1,-9)
 }else if(view==='counter'){
  camera.position.set(3.88,5.86,-16.46);camera.lookAt(3.45,3.8,-7.42)
 }else{
  camera.position.set(4.01,8.94,-13.5);camera.lookAt(11.9,3.87,-13.5)
 }
 walker()
 for(let j=jobs.length-1;j>=0;j--){
  let job=jobs[j],t=clamp((clock-job.start)/job.length)
  job.cb(t);if(t===1){jobs.splice(j,1);job.done?.()}
 }
 dust()
 renderer.render(scene,camera)
}
const mouse=new T.Vector2(),ray=new T.Raycaster()
let hovered=null
function hit(e){
 mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
 ray.setFromCamera(mouse,camera)
 let list=view==='yard'?[]:view==='counter'?[guest,bag,parcel,...kits[stage].children.filter(o=>o.name==='Counter.Book'||o.name==='Counter.Bell')].filter(o=>o?.visible):targets
 let obj=ray.intersectObjects(list,true)[0]?.object
 if(obj||view!=='table')return obj
 let best=Infinity
 for(let m of targets){
  let w=m.position.clone();w.y+=.49;w.project(camera)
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
 if(hovered?.userData.fn)hovered.material.emissive.set(s.phase==='order'?0x492700:0)
 hovered=o
 if(o?.userData.fn){o.material.emissive.set(0x86550e);if(s.phase==='sort'){$('#hint').textContent=food[o.userData.id].label+'   •   ящик '+(1+category(o.userData.id))}}
}
canvas.onpointerup=e=>{
 const moved=drag&&Math.abs(e.clientX-drag.x)>7;drag=null
 if(moved||lock||paused||flyTime)return
 let o=hit(e)
 if(view==='yard')resume()
 else if(o?.userData.fn)o.userData.fn()
 else if(view==='counter'&&o||view==='table'&&s.phase==='seal')safe(act)
}
canvas.onwheel=e=>{if(view==='yard')distance=T.MathUtils.clamp(distance+e.deltaY*.001,.74,1.77)}
canvas.onpointercancel=()=>drag=null
let confirmReset=false
function menu(){
 if(flyTime||lock)return
 paused=true;$('#pause').hidden=false;confirmReset=false;$('#restart').textContent='Новая игра'
 $('#report').textContent='Книга лавки'
 $('#lead').textContent='Мешки — '+s.bags+'   •   Посылки — '+s.deliveries+'   •   Монеты — '+s.coins
 $('#store').innerHTML=Object.entries(s.stock).filter(([id,n])=>n>0).map(([id,n])=>'<span title="'+food[id].label+'">'+icon(id)+n+'</span>').join('')||'Пока на полках пусто'
 $('#guide').textContent='Пробел — действие. Клик по товару — сортировка. Выйдите во двор, чтобы осмотреть лавку со всех сторон. Вращайте камеру мышью или пальцем.'
}
function back(){paused=false;$('#pause').hidden=true}
$('#menu').onclick=menu;$('#back').onclick=back
$('#restart').onclick=()=>{if(!confirmReset){confirmReset=true;$('#restart').textContent='Сбросить прогресс?';return}back();s=start();show(0);enter('yard')}
window.onkeydown=e=>{
 if(e.repeat)return
 if(e.code==='Escape'){paused?back():menu();return}
 if(e.code==='Space'){e.preventDefault();safe(act)}
}
init().catch(e=>{console.error(e);$('#loading').textContent=e.message})



