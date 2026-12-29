const $=q=>document.querySelector(q),V=T.Vector3,canvas=$('canvas'),msg=$('#msg'),PI=Math.PI
const labels=['Старая лавка','Восстановленная лавка','Дом гильдии'],layers=[],kits=[],urls=[],clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
let index=0,mode=0,view=0,night=false,cut=false,lines=false,showKit=true,dirty=true,stamp=0,clock=0,run=false,stop=6,focus='',az=.34,el=.245,zoom=1,ortho=true,whole=false
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.8));renderer.localClippingEnabled=true
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,240),walk=new T.PerspectiveCamera(63,1,.05,160)
const ground=new T.Mesh(new T.PlaneGeometry(250,220),new T.ShadowMaterial({opacity:.25}))
ground.rotation.x=-PI/2;ground.position.y=-1.66;ground.receiveShadow=true;scene.add(ground)
const sky=new T.HemisphereLight(0xfffaf3,0xe7d9de,1.75),sun=new T.DirectionalLight(0xffecd4,2.1)
sun.position.set(-25,38,19);sun.target.position.set(0,0,-12);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-44,right:44,top:40,bottom:-40,near:.1,far:132})
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0002;sun.shadow.normalBias=.035
scene.add(sky,sun,sun.target)
const lamps=[-1,1].map(s=>{let l=new T.PointLight(0xffab45,7,9);l.position.set(5.3*s,7.56,1.91);scene.add(l);return l})
const warmth=new T.PointLight(0xffbd66,48,25);warmth.position.set(-6,6,-5);scene.add(warmth)
function light(v){
 $('main').style.background=v>.5?'radial-gradient(ellipse at 50% 25%,#4a6672,#1e303d 77%,#101e28)':''
 sky.intensity=1.79-v*.92;sun.intensity=2.16-v*1.35;sky.color.set(0xfffaf3).lerp(new T.Color(0x88aaff),v)
 sun.color.set(0xffecd4).lerp(new T.Color(0x99baff),v)
 lamps.forEach(l=>l.intensity=6+v*18);warmth.intensity=49+v*92
}
const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
async function open(raw,i,interior=false){
 const v=new DataView(raw.buffer),len=v.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(raw.subarray(20,20+len))),start=len+28
 const textures=await Promise.all((j.images||[]).map(async b=>{
 let a=j.bufferViews[b.bufferView],k=start+(a.byteOffset||0),url=URL.createObjectURL(new Blob([raw.slice(k,k+a.byteLength)],{type:b.mimeType}))
 let t=await new T.TextureLoader().loadAsync(url);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=6
 if(!interior)urls[i]=url;else URL.revokeObjectURL(url)
 return t
 }))
 function read(n){
 let a=j.accessors[n],b=j.bufferViews[a.bufferView],m={VEC2:2,VEC3:3,VEC4:4,SCALAR:1}[a.type],C={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType]
 if(b.byteStride&&b.byteStride!==m*C.BYTES_PER_ELEMENT)throw Error('Раздельные буферы GLB обязательны')
 return new T.BufferAttribute(new C(raw.buffer,start+(b.byteOffset||0)+(a.byteOffset||0),a.count*m),m,a.normalized||false)
 }
 let group=new T.Group()
 function piece(name,g,p,meta,transform){
 let original=j.materials?.[p.material]||{},pbr=original.pbrMetallicRoughness||{},factor=pbr.baseColorFactor||[1,1,1,1],id=pbr.baseColorTexture?.index,tex=id===undefined?null:textures[j.textures[id].source]
 let glass=meta.layer==='glass',mat=new T.MeshStandardMaterial({map:tex,color:new T.Color(...factor),roughness:pbr.roughnessFactor??.9,metalness:pbr.metallicFactor??0,side:original.doubleSided?T.DoubleSide:T.FrontSide,opacity:factor[3],transparent:glass||original.alphaMode==='BLEND',depthWrite:!glass,vertexColors:g.hasAttribute('color'),emissiveMap:original.emissiveTexture?tex:null,emissive:new T.Color(...(original.emissiveFactor||[0,0,0]))})
 if(glass&&!name.startsWith('North')){mat.opacity=.47;mat.emissive.set(0xb46721);mat.emissiveIntensity=.62}
 if(pbr.metallicRoughnessTexture){let rm=textures[j.textures[pbr.metallicRoughnessTexture.index].source];rm.colorSpace=T.NoColorSpace;mat.roughnessMap=mat.metalnessMap=rm;mat.roughness=1;mat.metalness=1}
 let o=new T.Mesh(g,mat);o.name=name;o.applyMatrix4(transform);o.castShadow=!glass;o.receiveShadow=true
 const box=new T.Box3().setFromObject(o)
 o.userData={...meta,box,origin:o.position.clone(),q:o.quaternion.clone()}
 group.add(o)
 }
 function node(n,parent){
 let a=j.nodes[n],M=new T.Matrix4()
 if(a.matrix)M.fromArray(a.matrix);else M.compose(new V(...(a.translation||[0,0,0])),new T.Quaternion(...(a.rotation||[0,0,0,1])),new V(...(a.scale||[1,1,1])))
 M.premultiply(parent)
 if(a.mesh!==undefined)for(let p of j.meshes[a.mesh].primitives){
 let g=new T.BufferGeometry()
 for(let [key,k] of Object.entries({POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',COLOR_0:'color'}))if(p.attributes[key]!=null)g.setAttribute(k,read(p.attributes[key]))
 if(p.indices!=null)g.setIndex(read(p.indices))
 if(!g.attributes.normal)g.computeVertexNormals()
 if(i===2&&!interior){
 let offset=0
 const times={base:.1,walls:.38,entry:1.04,guardians:1.48,props:3.64,hall:1.26,masonry:.28,interior:2.48,gallery:1.76,roof:2.03,dormers:2.91,chimney:3.23}
 for(let [k,num] of Object.entries(docs[2].info.sections)){
 let h=new T.BufferGeometry()
 for(let key in g.attributes)h.setAttribute(key,g.attributes[key])
 h.setIndex(new T.BufferAttribute(g.index.array.slice(offset,offset+num*3),1));offset+=num*3
 h=h.toNonIndexed()
 let roof=['roof','dormers','chimney'].includes(k)
 piece(k,h,p,{layer:roof?'roof':k==='base'?'floor':'wall',t:times[k],move:k==='props'?[4,0,0]:[0,roof?3:1.3,0]},new T.Matrix4().makeTranslation(0,-62/13,-180/13))
 }
 }else piece(a.name||'item'+n,g,p,a.extras||{},M)
 }
 for(let q of a.children||[])node(q,M)
 }
 for(let n of j.scenes[j.scene||0].nodes)node(n,new T.Matrix4())
 if(interior&&i===2)group.position.y=.8/13;scene.add(group);group.visible=false;return group
}
function download(url,name){let a=document.createElement('a');a.href=url;a.download=name;a.click()}
function toggle(btn,b){$(btn).setAttribute('aria-pressed',String(b))}
function setIndex(n){
 index=n;focus=''
 $('#part').replaceChildren(new Option('Все модули',''),...layers[n].children.map(o=>new Option(o.name,o.name)))
 $('#name').textContent=labels[n];$('#stats').textContent=docs[n].info.triangles.toLocaleString('ru')+' треуг. · '+layers[n].children.length+' секций · GLB'
 $('#kit').hidden=!kits[n];$('#kit').title=n===2?'Включить новую обстановку или вернуть исходный зал':'Показать или скрыть предметы'
 document.querySelectorAll('#stage button').forEach((b,k)=>b.setAttribute('aria-pressed',k===n))
 $('#play').textContent=n===0?'▶ Ремонт':n===1?'▶ До гильдии':'↺ С начала'
}
function atlas(n){
 mode=n;$('#uv').hidden=!mode;$('#uv').style.transform=''
 if(mode)$('#uv').src=mode===1?'data:image/png;base64,'+docs[index].uv:urls[index]
 toggle('#unwrap',n===1);toggle('#atlas',n===2);dirty=true
}
function selectView(n,reset=true){
 if(reset){zoom=1;[az,el]=[[.34,.245],[0,.036],[-PI/2,.055],[PI,.062],[PI/2,.055],[0,PI/2-.001],[0,.04]][n]}
 view=n;ortho=view!==6
 if(n===5)cut=true;else if(reset)cut=false
 toggle('#cut',cut);document.querySelectorAll('#views button').forEach((b,k)=>b.setAttribute('aria-pressed',k===n))
 atlas(0)
}
function home(n){
 run=false;whole=false;clock=[0,6,10.8][n];setIndex(n);atlas(0);dirty=true
}
const boxSize=new V()
function draw(){
 let w=canvas.parentElement.clientWidth,h=canvas.parentElement.clientHeight,aspect=w/h
 renderer.setSize(w,h,false)
 let growth=smooth((clock-6)/1.5),target=new V(0,8.65+3.15*growth,-10.4-2*growth)
 let selected=layers[index].children.find(o=>o.name===focus)
 if(selected)selected.userData.box.getCenter(target)
 if(view===5)target.y=0
 let span=selected?selected.userData.box.getSize(boxSize).length()*1.14:view===5?35+13*growth:32.7+18.3*growth
 let band=selected?span:(view===2||view===4)?41+20*growth:56+19*growth
 let half=Math.max(span,band/aspect)/2/zoom
 Object.assign(cam,{left:-half*aspect,right:half*aspect,top:half,bottom:-half})
 cam.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(110).add(target);cam.lookAt(target);cam.updateProjectionMatrix()
 walk.position.set(0,5.23,-.83);walk.rotation.order='YXZ';walk.rotation.set(-el,az,0);walk.aspect=aspect;walk.fov=65/Math.sqrt(zoom);walk.updateProjectionMatrix()
 ground.visible=!focus&&view!==5;ground.position.y=-1.66-3.13*smooth((clock-6)/.6)
 renderer.render(scene,ortho?cam:walk)
}
const goldDust=new T.BufferGeometry(),dust=new Float32Array(150*3);goldDust.setAttribute('position',new T.BufferAttribute(dust,3))
const motes=new T.Points(goldDust,new T.PointsMaterial({color:0xffcc53,size:.105,sizeAttenuation:false,transparent:true,opacity:.93,depthTest:true,depthWrite:false}))
motes.frustumCulled=false;scene.add(motes);motes.material.size=3
function transition(o,amt,incoming,paired=false){
 let d=o.userData,pos=d.origin,delta=d.move||[0,1,0]
 o.position.copy(pos);o.quaternion.copy(d.q)
 const mat=o.material
 if(amt===0){o.visible=false;return}
 o.visible=true
 if(amt<1){
 let t=1-amt
 const fixed=paired&&/^(Entry\.|Gable\.(Porch|Bracket|Pennant|Sign)|Porch\.|Base\.)/.test(o.name)
 if(!fixed)o.position.addScaledVector(new V(...delta),t*(incoming?1:.6)*(paired?.28:1))
 if(!fixed&&d.layer==='door')o.rotation.y+=t*(pos.x>0?-.47:.47)
 if(d.layer==='sign')o.rotation.z+=.14*Math.sin(t*9)*t
 if(o.name.includes('Shutter'))o.rotation.y+=Math.sign(pos.x-14.5)*t*1.83
 let vertical=d.layer!=='roof'&&d.layer!=='flag',b=d.box,axis=vertical?'y':'x'
 let k=vertical?1:0
 const invert=paired&&!incoming
 let edge=b.min[axis]+(b.max[axis]-b.min[axis])*(invert?1-amt:amt)+(o.position[axis]-pos[axis])
 if(!d.clip)d.clip=[new T.Plane(new V(k?0:-1,k?-1:0,0),0)]
 d.clip[0].normal.set(k?0:-1,k?-1:0,0).multiplyScalar(invert?-1:1)
 d.clip[0].constant=invert?-edge:edge;mat.clippingPlanes=d.clip;mat.clipShadows=true
 }else if(mat.clippingPlanes)mat.clippingPlanes=null
 if(lines&&!d.wire){
 d.wire=new T.LineSegments(new T.WireframeGeometry(o.geometry),new T.LineBasicMaterial({color:0xf1ffca,transparent:true,opacity:.68}));o.add(d.wire)
 }
 if(d.wire){d.wire.visible=lines&&o.geometry.drawRange.count===Infinity;d.wire.material.clippingPlanes=mat.clippingPlanes}
}
function update(){
 const t=clock,pass=t>6?1:0,phase=t-pass*6,anim=(t>0&&t<6)||(t>6&&t<10.8)
 if(!anim&&index!==[0,6,10.8].indexOf(clock))setIndex([0,6,10.8].indexOf(clock));toggle('#night',night)
 $('#time').textContent=clock.toFixed(1).replace('.',',')+' с';$('#scrub').value=clock
 if(anim){
 msg.textContent=pass?phase<1.25?'Новые пролёты и витрины':phase<2.3?'Поднимается галерея':phase<3.5?'Кровля и мансарды':'Тележка и убранство':phase<1.15?'Убираем доски и старую тару':phase<2.05?'Расширяем основание и стены':phase<2.95?'Укладываем сланец':phase<4?'Ставни, фонари и вывеска':'Рассвет'
 $('#name').textContent=pass?'II → III':'I → II';$('#stats').textContent='Поэтапная сборка'
 }else msg.textContent=focus?focus+' · '+(docs[index].info.stats||docs[index].info.sections)[focus]+' треуг.':view===6&&!kits[index]?'Пустая оболочка · мебель загружается отдельно':''
 light(anim&&!pass?night?1-smooth((phase-4)/2):.28*(1-smooth((phase-4)/2)):night?1:0)
 let burst=null
 layers.forEach((g,n)=>{
 g.visible=anim?(n===pass||n===pass+1):index===n
 let k=kits[n]
 if(k)k.visible=g.visible&&showKit&&!focus&&(!anim||n===pass+(phase>3.1?1:0))
 if(!g.visible)return
 for(let o of g.children){
 let d=o.userData
 // The original hall bundles floor, pillars and old counters. Keep its floor,
 // and the nine end fittings in interior, only when previewing the new kit.
 if(n===2&&(o.name==='hall'||o.name==='interior')){
  const geom=o.geometry
  if(k?.visible&&o.name==='hall')geom.setDrawRange(0,12*3)
  else if(k?.visible)geom.setDrawRange(geom.attributes.position.count-108*3,108*3)
  else geom.setDrawRange(0,Infinity)
 }
 if((focus&&o.name!==focus)||(!focus&&cut&&(d.layer==='roof'||d.layer==='flag'||o.name==='Gable.Bracket'||o.name==='Gable.Sign'||o.name==='Slope.Splinters'||(n===2&&o.name==='interior'&&k?.visible)))){o.visible=false;continue}
 if(!anim){transition(o,1,true);continue}
 const incoming=n>pass
 let hit=d.t
 if(pass&&!incoming){
 hit=d.layer==='roof'?1.86:d.layer==='floor'?.14:o.name.includes('Owl')?1.38:o.name.startsWith('Freight')?2.29:o.name.startsWith('Entry')?1.02:.44
 }
 const duration=pass?.8:.43
 let q=smooth((phase-hit)/duration)
 transition(o,incoming?q:1-q,incoming,!pass&&docs[1-n].info.meta[o.name]?.t===hit)
 if(incoming&&q>0&&q<1)burst=o
 }
 })
 motes.visible=!!burst
 if(burst){
 let {min,max}=burst.userData.box
 for(let j=0;j<150;j++){
 let a=j*7.5198,u=(j*.618+.24*t)%1
 dust[3*j]=min.x+(max.x-min.x)*(j*.377%1)+Math.cos(a)*u*.27
 dust[3*j+1]=min.y+(max.y-min.y)*((j*.751+t*.62)%1)+u*.48
 dust[3*j+2]=max.z+Math.sin(j*.537)*u*.55
 }
 goldDust.attributes.position.needsUpdate=true
 }
}
function start(){
 if(run){run=false;$('#play').textContent='▶ Продолжить';return}
 if(clock===10.8)home(0)
 focus='';$('#part').value='';selectView(0);stop=clock<6?6:10.8;whole=stop>6
 if(clock===0||clock===6)clock+=.001
 run=true;stamp=performance.now();$('#play').textContent='Ⅱ Пауза'
}
function tick(t){
 if(run){clock=Math.min(stop,clock+Math.max(0,Math.min(.1,(t-stamp)/1000)));stamp=t;dirty=true
 if(clock>=stop){run=false;if(stop===6)night=false;setIndex(stop===6?1:2)}
 }
 if(dirty){update();draw();dirty=false}
 requestAnimationFrame(tick)
}
try{
 for(let i=0;i<3;i++)layers[i]=await open(bytes(docs[i].bin),i)
 document.querySelectorAll('#stage button').forEach((b,i)=>b.onclick=()=>home(i))
 document.querySelectorAll('#views button').forEach((b,i)=>b.onclick=()=>selectView(i))
 $('#play').onclick=start
 $('#again').onclick=()=>{home(clock>6?1:0);start()}
 $('#scrub').oninput=e=>{run=false;clock=+e.target.value;whole=clock>6;setIndex(clock===10.8?2:clock>=6?1:0);atlas(0);$('#play').textContent='▶ Продолжить';dirty=true}
 $('#wire').onclick=()=>{lines=!lines;toggle('#wire',lines);atlas(0)}
 $('#cut').onclick=()=>{cut=!cut;toggle('#cut',cut);atlas(0)}
 $('#kit').onclick=()=>{showKit=!showKit;toggle('#kit',showKit);atlas(0)}
 $('#night').onclick=()=>{night=!night;toggle('#night',night);atlas(0)}
 $('#unwrap').onclick=()=>atlas(mode===1?0:1);$('#atlas').onclick=()=>atlas(mode===2?0:2)
 $('#uv').onclick=e=>{let b=e.target.getBoundingClientRect();e.target.style.transformOrigin=(e.clientX-b.left)/b.width*100+'% '+(e.clientY-b.top)/b.height*100+'%';e.target.style.transform=e.target.style.transform?'':'scale(2.4)'}
 $('#save').onclick=()=>{let url=URL.createObjectURL(new Blob([bytes(docs[index].bin)],{type:'model/gltf-binary'}));download(url,index===2?'Lodge.glb':'House-'+(index+1)+'.glb');setTimeout(()=>URL.revokeObjectURL(url),4000)}
 $('#part').onchange=e=>{let s=e.target.value;home(index);focus=s;$('#part').value=s;selectView(0)}
 let pts=new Map(),length=()=>{let [a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{pts.set(e.pointerId,e);canvas.setPointerCapture(e.pointerId)}
 canvas.onpointerup=canvas.onpointercancel=e=>pts.delete(e.pointerId)
 canvas.onpointermove=e=>{let o=pts.get(e.pointerId);if(!o)return;let d=pts.size===2?length():0;pts.set(e.pointerId,e)
 if(d>0)zoom=T.MathUtils.clamp(zoom*length()/d,.61,6)
 else{az-=(e.clientX-o.clientX)*.008;el=T.MathUtils.clamp(el+(e.clientY-o.clientY)*.007,-1.55,1.57)}
 dirty=true}
 canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.61,7);dirty=true}
 canvas.ondblclick=()=>selectView(view)
 async function kit(buf,n){
 const prev=kits[n]
 kits[n]=await open(new Uint8Array(buf),n,true);if(prev){scene.remove(prev);prev.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()})}$('#kit').hidden=!kits[index];toggle('#kit',showKit);dirty=true
 }
 $('#load').onchange=async e=>{try{let n=index;await kit(await e.target.files[0].arrayBuffer(),n)}catch(e){alert('Не удалось открыть GLB. '+e.message)}}
 if(typeof kitData!=='undefined'&&kitData.length){for(let [n,data] of kitData.entries())if(data)await kit(bytes(data),n)}else if(location.protocol==='http:')fetch('/kits').then(r=>r.json()).then(list=>list.forEach(n=>fetch('/kit'+n).then(r=>r.arrayBuffer()).then(b=>kit(b,n-1)))).catch(()=>{})
 window.onresize=()=>dirty=true;new ResizeObserver(()=>dirty=true).observe($('main'))
 home(0);selectView(0);tick(0);document.body.dataset.ready='true'
}catch(e){msg.textContent=e.message;console.error(e)}

