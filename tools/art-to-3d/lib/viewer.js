import * as T from 'three'
import {GLTFLoader} from 'loader'
import {clone} from 'skinutils'
const data=DATA_JSON
const $=id=>document.getElementById(id)
const D=Math.PI/180, testing=location.search.includes('review')
const cv=$('canvas'),renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:testing})
const scene=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.01,120)
const loader=new GLTFLoader(),records={},extensions={}
let group,active,variant,config,wire=false,yaw=0,elev=0,zoom=1,angle=7,drag,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,t=0,last,rate=1,raf
let updates=[],shadows=[],owned=[],placed=[],comparing=false
scene.add(new T.HemisphereLight(0xfffaff,0xffd5ec,1.92))
function light(c,i){const l=new T.DirectionalLight(c,i);scene.add(l);return l}
const key=light(0xffeddc,1.58),fill=light(0xe4f0ff,.77),rim=light(0xffefd8,2.1)
const plane=new T.PlaneGeometry(1,1)
const stamp=document.createElement('canvas');stamp.width=stamp.height=128
const ctx=stamp.getContext('2d'),fade=ctx.createRadialGradient(64,64,0,64,64,64)
fade.addColorStop(0,'rgba(9,4,20,.81)');fade.addColorStop(.58,'rgba(14,7,26,.42)');fade.addColorStop(1,'rgba(4,4,17,0)')
ctx.fillStyle=fade;ctx.fillRect(0,0,128,128)
const shadowTexture=new T.CanvasTexture(stamp)
function shadow(x,y,z,w,h,opacity=.83){
 const mat=new T.MeshBasicMaterial({map:shadowTexture,transparent:true,opacity,depthWrite:false})
 const o=new T.Mesh(plane,mat)
 o.position.set(x,y,z);o.rotation.x=-Math.PI*.5;o.scale.set(w,h,1)
 group.add(o);shadows.push(o);owned.push(mat)
}
async function load(id,payload){
 const bytes=Uint8Array.from(atob(payload),c=>c.charCodeAt(0))
 const result=await loader.parseAsync(bytes.buffer,'')
 const box=new T.Box3().setFromObject(result.scene)
 let tris=0
 result.scene.traverse(o=>{
  if(!o.isMesh)return
  tris+=o.geometry.index.count/3
  for(const name of ['map','normalMap','metalnessMap','roughnessMap','emissiveMap']){
   if(o.material[name])o.material[name].anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
  }
 })
 records[id]={...result,size:box.getSize(new T.Vector3()),center:box.getCenter(new T.Vector3()),tris,
  bytes:bytes.length,url:URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}))}
}
function place(id,{at=[0,0,0],scale=1,turn=0,mirror=false,clip,phase=0,sample,tint,rough}={}){
 const r=records[id],model=clone(r.scene),wrapper=new T.Group()
 wrapper.add(model);wrapper.position.fromArray(at);wrapper.scale.set(mirror?-scale:scale,scale,scale);wrapper.rotation.y=turn*D
 group.add(wrapper);placed.push(id)
 model.traverse(o=>{
   if(!o.isMesh)return
   o.frustumCulled=false
   if(o.skeleton)owned.push(o.skeleton)
   if(tint){o.material=o.material.clone();owned.push(o.material);o.material.color.set(tint);o.material.roughness=rough}
 })
 if(clip){
  const mixer=new T.AnimationMixer(model),motion=r.animations.find(a=>a.name===clip)
  const action=mixer.clipAction(motion)
  if(sample){action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true}
  action.play()
  updates.push(time=>{
   const seconds=sample?Math.min(motion.duration-.00001,Math.max(0,sample(time,motion.duration))):(time+phase*motion.duration)%motion.duration
   mixer.setTime(seconds)
  })
 }
 return wrapper
}
function buttons(el,labels,selected,fn){
 el.replaceChildren()
 labels.forEach((text,i)=>{
  const b=document.createElement('button');b.textContent=text;b.setAttribute('aria-pressed',String(i===selected))
  b.onclick=()=>fn(i);el.appendChild(b)
 })
}
function mark(id,i){[...$(id).children].forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)))}
const views=[[0,0],[180,0],[90,0],[-90,0],[0,90],[0,-90],[0,Math.atan2(data.camera.height,data.camera.distance)/D]]
function pose(i){
 angle=i;mark('angles',i);zoom=1
 ;[yaw,elev]=i===7?(config.pose||[26,22]):views[i]
 display()
}
function orbit(y,a){
 angle=-1;mark('angles',-1)
 yaw=y;elev=Math.max(-90,Math.min(90,a));display()
}
function scale(k){zoom=Math.min(3.4,Math.max(.63,k*zoom));display()}
function generic(id){
 const spec=data.models[id].spec
 const label=data.models[id].name
 return {label,options:spec.clips,build(i){
   const r=records[id],clip=spec.clips[i],anim=r.animations.find(a=>a.name===clip)
   place(id,{clip})
   const w=Math.max(r.size.x,r.size.z)
   shadow(0,-.008,0,w*1.35,w*1.1)
   const desc=data.models[id].previews?'Статичный черновик по шести видам':'Модель из листа проекций'
   return {name:label,desc,duration:anim?.duration||0,motion:clip,center:r.center.toArray(),radius:Math.max(w,r.size.y)*.71}
 }}
}
/* CUSTOM */
const entries={...Object.fromEntries(Object.keys(data.models).map(id=>[id,generic(id)])),...extensions}
const ids=Object.keys(entries).sort((a,b)=>Number(!!entries[b].first)-Number(!!entries[a].first))
function select(id,i,remember=false){
 if(!Object.hasOwn(entries,id))id=ids[0]
 if(group)scene.remove(group)
 owned.forEach(x=>x.dispose());owned=[];placed=[];shadows=[];updates=[]
 active=id;group=new T.Group();scene.add(group);t=0
 if(remember)history.replaceState(null,'','#'+id)
 const entry=entries[id]
 variant=i??entry.default??0
 config=entry.build(variant)
 const controls=$('controls')
 controls.replaceChildren();controls.hidden=!entry.options?.length
 if(entry.options?.length){
   const title=document.createElement('h2');title.textContent=entry.title||'Движение'
   const nav=document.createElement('div');nav.className='actions';nav.id='variants'
   controls.append(title,nav)
   buttons(nav,entry.options,variant,k=>select(id,k))
 }
 mark('assets',ids.indexOf(id))
 $('name').textContent=config.name
 $('subtitle').textContent=config.desc
 $('count').textContent=placed.reduce((n,k)=>n+records[k].tris,0).toLocaleString('ru-RU')
 const sum=Array.from(new Set(placed)).reduce((n,k)=>n+records[k].bytes,0)
 $('weight').textContent=Math.round(sum/1000)+' КБ'
 $('weightLabel').textContent=placed.length>1?'Уникальные GLB':'Размер GLB'
 const single=!!data.models[id]
 $('save').hidden=!single
 if(single){$('save').download=id+'.glb';$('save').href=records[id].url}
 const draft=!!data.models[id]?.previews
 $('reference').href=single?(data.models[id].reference||id+'.png'):entry.reference
 $('reference').textContent=single?'Лист ракурсов ↗':'Арт пасеки ↗'
 $('spec').href=single?id+'.md':'README.md'
 $('spec').textContent=draft?'Замеры ↗':single?'ТЗ модели ↗':'Состав сцены ↗'
 $('compare').hidden=!draft
 $('focus').hidden=!data.models[id]?.mockup
 $('mockup').hidden=true
 $('focus').setAttribute('aria-pressed','false')
 if(data.models[id]?.mockup)$('mockup').src=data.models[id].mockup
 $('playback').hidden=draft
 if(!draft)comparing=false
 $('motion').textContent=config.motion||'Обзор'
 $('time').disabled=$('play').disabled=!config.duration
 $('speed').hidden=!config.duration
 if(angle===7)pose(7);else display()
 play(playing)
}
function comparison(r,k){
 const model=data.models[active]
 if(!model?.previews)return
 $('compare').setAttribute('aria-pressed',String(comparing))
 $('subtitle').textContent=config.desc
 if(!comparing)return
 const img=$('original'),{x,y,z}=records[active].size
 if(img.getAttribute('src')!==model.previews[angle])img.src=model.previews[angle]
 const w=angle===2||angle===3?z:x,h=angle>=4?z:y
 img.style.width=w*50/(k*r)+'%'
 img.style.height=h*50/r+'%'
 $('subtitle').textContent='Совпадение силуэта · '+model.projections[angle].iou+'%'
}
function draw(w,h,dpr=1){
 const nW=Math.round(w*dpr),nH=Math.round(h*dpr)
 if(nW<2||nH<2||!group)return
 if(cv.width!==nW||cv.height!==nH)renderer.setSize(nW,nH,false)
 const a=yaw*D,b=elev*D,sn=Math.sin(a),cs=Math.cos(a),e=Math.sin(b),c=Math.cos(b)
 const k=w/h
 const r=(config.fit?config.fit(a,b,k):config.radius*Math.max(1,1/k))/zoom
 const origin=new T.Vector3(...config.center)
 camera.top=r;camera.bottom=-r;camera.left=-k*r;camera.right=k*r
 camera.position.set(26*c*sn,26*e,26*c*cs).add(origin)
 camera.up.set(-e*sn,c,-e*cs);camera.lookAt(origin);camera.updateProjectionMatrix()
 key.position.set(-4*cs+6*sn,6,6*cs+4*sn)
 rim.position.set(cs-4*sn,5,-sn-4*cs)
 fill.position.set(5*cs+2*sn,1.2,2*cs-5*sn)
 comparison(r,k)
 shadows.forEach(o=>o.visible=b>.02&&!wire&&!comparing)
 updates.forEach(fn=>fn(t))
 group.traverse(o=>{if(o.isMesh&&!shadows.includes(o))o.material.wireframe=wire})
 renderer.render(scene,camera)
 $('time').value=config.duration?t/config.duration*1000:0
}
function display(){
 if(angle<0||angle>=6)comparing=false
 // Measure the canvas after the comparison slider has taken its space.
 if(data.models[active]?.previews)$('overlay').hidden=$('comparison').hidden=!comparing
 draw(cv.clientWidth,cv.clientHeight,Math.min(devicePixelRatio||1,2))
}
function loop(now){
 if(!playing||testing||document.hidden||!config.duration)return
 if(last)t=(t+Math.min(.09,(now-last)/1000)*rate)%config.duration
 last=now;display();raf=requestAnimationFrame(loop)
}
function play(go){
 playing=go;cancelAnimationFrame(raf);last=0
 $('play').setAttribute('aria-label',go?'Пауза':'Воспроизвести')
 $('play').textContent=go&&config.duration?'Ⅱ':'▶'
 if(go&&!testing&&!document.hidden&&config.duration)raf=requestAnimationFrame(loop)
}
async function start(){
 await Promise.all([...Object.entries(data.models).map(([id,a])=>load(id,a.payload)),...Object.entries(data.extras).map(([id,payload])=>load(id,payload))])
 $('title').textContent=data.title
 buttons($('assets'),ids.map(id=>entries[id].label),0,i=>select(ids[i],undefined,true))
 buttons($('angles'),['Спереди','Сзади','Слева','Справа','Сверху','Снизу','Из игры','Объём'],7,pose)
 buttons($('speed'),['¼×','1×'],1,i=>{rate=[.25,1][i];mark('speed',i)})
 $('play').onclick=()=>play(!playing)
 $('time').oninput=e=>{play(false);t=config.duration*e.target.value/1000;display()}
 $('wire').onclick=()=>{wire=!wire;$('wire').setAttribute('aria-pressed',String(wire));display()}
 $('compare').onclick=()=>{
  $('mockup').hidden=true
  $('focus').setAttribute('aria-pressed','false')
  comparing=!comparing
  if(comparing&&(angle<0||angle>=6))pose(0)
  else display()
 }
 $('focus').onclick=()=>{
  const show=$('mockup').hidden
  $('mockup').hidden=!show
  $('focus').setAttribute('aria-pressed',String(show))
  if(show)pose(6)
 }
 $('split').oninput=()=>$('overlay').style.setProperty('--split',$('split').value+'%')
 $('minus').onclick=()=>scale(1/1.16);$('plus').onclick=()=>scale(1.16)
 cv.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,elev];cv.setPointerCapture(e.pointerId)}
 cv.onlostpointercapture=()=>drag=null
 cv.onpointermove=e=>{if(drag)orbit(drag[2]-(e.clientX-drag[0])*320/cv.clientWidth,drag[3]+(e.clientY-drag[1])*192/cv.clientHeight)}
 cv.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.001))}
 cv.onkeydown=e=>{
  if(e.code==='Space'){e.preventDefault();if(config.duration)play(!playing);return}
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault();orbit(yaw+((e.key==='ArrowLeft')-(e.key==='ArrowRight'))*10,elev+((e.key==='ArrowUp')-(e.key==='ArrowDown'))*10)
 }
 window.addEventListener('resize',display)
 window.addEventListener('hashchange',()=>select(location.hash.slice(1)))
 document.addEventListener('visibilitychange',()=>play(playing))
 select(location.hash.slice(1))
 if(testing)window.review={cv,select,draw,records,pose,orbit,time:n=>{t=n},renderer,get view(){return {active,variant,config,group}}}
 document.body.dataset.ready='true';$('loading').remove()
}
start().catch(e=>{console.error(e);$('loading').textContent='Ошибка загрузки 3D · '+e.message.slice(0,120)})
