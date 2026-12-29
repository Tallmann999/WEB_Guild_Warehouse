const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const stage=$('#stage'),wait=$('#wait');
const blob=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}));
async function start(){
 const core=blob(atob('@@b64(Source/vendor/three.core.min.js)@@'));
 const mod=blob(atob('@@b64(Source/vendor/three.module.min.js)@@').replaceAll('./three.core.min.js',core));
 const T=await import(mod); URL.revokeObjectURL(core);URL.revokeObjectURL(mod);
 const {parts,frames,id,idle,labels}=/*BAKE*/;
 const views=[$('#drawing').src,'data:image/png;base64,@@b64(../../Visitors2D/Views/03-Thorn/02-facing-left.png)@@','data:image/png;base64,@@b64(../../Visitors2D/Views/03-Thorn/03-back.png)@@','data:image/png;base64,@@b64(../../Visitors2D/Views/03-Thorn/04-facing-right.png)@@'];
 const sketches=views.map(u=>{const im=new Image();im.src=u;return im});
 const degree=Math.PI/180,clamp=T.MathUtils.clamp,vec=(...a)=>new T.Vector3(...a);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 const canvas=renderer.domElement;stage.append(canvas);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.1,65);
 camera.position.z=20;
 const turn=new T.Group(),model=new T.Group();scene.add(turn);turn.add(model);
 const key=new T.DirectionalLight(0xffebce,2.1),fill=new T.DirectionalLight(0xf1f6ff,1.08),rim=new T.DirectionalLight(0xffdc98,2.3);
 key.position.set(-5.4,8.5,6.6);fill.position.set(6,2,5);rim.position.set(4,5,-4);
 scene.add(key,fill,rim,new T.HemisphereLight(0xfffbf4,0xffdac0,1.32));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.018;key.shadow.bias=-.00032;Object.assign(key.shadow.camera,{left:-4,right:4,bottom:-4,top:4,near:1,far:23});
 const load=new T.TextureLoader();
 function paint(fn,size){
  const c=document.createElement('canvas');c.width=c.height=size;fn(c.getContext('2d'),size);return new T.CanvasTexture(c)
 }
 const maps=/*MAPS*/,mats={};
 const material=map=>{
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  return new T.MeshStandardMaterial({map,roughness:.94})
 };
 await Promise.all(Object.entries(maps).map(async ([name,src])=>{mats[name]=material(await load.loadAsync(src))}));
 if(id==='Hald'){mats.Bag.metalness=.29;mats.Bag.roughness=.38}
 const simple=color=>new T.MeshStandardMaterial({color,roughness:.92});
 const blanks={Torso:simple('#1677b4'),Leg:simple('#acc254'),Arm:simple('#f9c931'),Head:material(paint((c,w)=>{
  c.fillStyle='#ffcd2a';c.fillRect(0,0,w,w);c.fillStyle=c.strokeStyle='#241507';c.lineCap='round';c.lineWidth=10;
  for(const x of [443,581]){c.beginPath();c.ellipse(x,212,15,28,0,0,7);c.fill()}
  c.beginPath();c.moveTo(420,285);c.quadraticCurveTo(512,420,604,285);c.stroke()
 },1024))};
 const uvTest=material(paint((c,w)=>{
  for(let i=0;i<32;i++)for(let j=0;j<32;j++){
   c.fillStyle=(i+j)%2?'#e7ded2':'#407c78';c.fillRect(i*32,j*32,32,32);
   c.fillStyle='#a35422';c.fillRect(i*32+13,j*32+13,6,6)
  }
 },1024));
 let revised=false,solo='';
 const wire=new T.MeshBasicMaterial({wireframe:true,color:0x293d35});
 const groups={},bones={},counts={};let visible={},fits={};
 // The body and accessories stay rigid. The six matrices already include the parent's movement.
 for(const b of Object.keys(frames[0])){
  const o=new T.Group();o.name=b;model.add(o);bones[b]=o;
 }
 function makeGeometry(p){
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.verts,3));g.setIndex(p.tri.flat());g.computeVertexNormals();
  const flat=g.toNonIndexed();g.dispose();flat.setAttribute('uv',new T.Float32BufferAttribute(p.uv,2));
  if(p.group==='Body'&&p.name!=='Head'){
   const n=flat.attributes.normal,pos=flat.attributes.position,a=vec(),b=vec(),c=vec(),normal=vec();
   for(let i=0;i<pos.count;i+=3){
    a.fromBufferAttribute(pos,i);b.fromBufferAttribute(pos,i+1);c.fromBufferAttribute(pos,i+2);
    normal.crossVectors(b.sub(a),c.sub(a)).normalize();
    if(Math.max(Math.abs(normal.x),Math.abs(normal.y),Math.abs(normal.z))>.995)
     for(let j=0;j<3;j++)n.setXYZ(i+j,normal.x,normal.y,normal.z);
   }
  }
  return flat;
 }
 
 const pivot={Wolf:[1.2,3.8,.01],Bag:[-1.6,3.98,-1.26],Cape:[0,3.94,-.44],Belt:[0,2.22,.5],Hair:[0,5.13,-.13]};
 for(const p of parts){
  const isBody=p.group==='Body',anchor=p.name==='Carry Strap'?null:pivot[p.group];
  let parent=bones[p.bone];
  if(anchor){
   if(!groups[p.group]){
    const g=new T.Group();g.name=p.group;parent.add(g);g.position.set(...anchor);groups[p.group]=g;
   }
   parent=groups[p.group]
  }
  const geo=makeGeometry(p);if(anchor)geo.translate(...anchor.map(v=>-v));
  const o=new T.Mesh(geo,mats[p.tex]);o.name=p.name;o.userData.layer=p.group;
  o.userData.skin=mats[p.tex];o.userData.tex=({Pack:'Bag',Shoulder:'Cape'})[p.tex]||p.tex;
 o.castShadow=o.receiveShadow=true;
  parent.add(o);counts[p.group]=(counts[p.group]||0)+p.tri.length;
 }
 const keys=Object.keys(labels),identity=()=>[100,0,0,0];
 keys.forEach(k=>{visible[k]=true;fits[k]=identity()});
 function refit(k){
  const [scale,dx,dy,dz]=fits[k],g=groups[k];
  g.scale.setScalar(scale/100);g.position.set(...pivot[k]).add(vec(dx/100,dy/100,dz/100));
 }
 const makeFrames=frames=>frames.map(frame=>Object.fromEntries(Object.entries(frame).map(([k,d])=>{
  const m=new T.Matrix4().set(d[3],d[4],d[5],d[0],d[6],d[7],d[8],d[1],d[9],d[10],d[11],d[2],0,0,0,1);
  return [k,[vec().setFromMatrixPosition(m),new T.Quaternion().setFromRotationMatrix(m).normalize()]]
 })));
 const clips=[makeFrames(idle),makeFrames(frames)];
 let translations=clips[1],travel=0,route=false;
 $('#visitor').onchange=e=>{location.href=e.target.value+(mode==='single'?'':'#'+mode)};
 $('#movement').onchange=e=>{
  route=e.target.value==='route';travel=0;frame=0;playing=true;translations=clips[e.target.value==='idle'?0:1];
  if(route)setMode('single');syncPlay();options(false);dirty=true
 };
 const lowered=new T.Matrix4().makeTranslation(-1.52,3.54,0).multiply(new T.Matrix4().makeRotationX(4*degree)).multiply(new T.Matrix4().makeRotationZ(-5*degree)).multiply(new T.Matrix4().makeTranslation(1.52,-3.54,0));
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let frame=3,playing=!still,spinning=false,base=false,lines=false,mode='single';
 function pose(){
  const i=Math.floor(frame),a=frame-i;
  for(const [k,o] of Object.entries(bones)){
   const [p,q]=translations[i][k],[p2,q2]=translations[i+1][k];
   o.position.lerpVectors(p,p2,a);o.quaternion.slerpQuaternions(q,q2,a)
  }
  if(!visible.Bag&&['Thorn','Finn','Rowan','Bran','Hald','Mirra'].includes(id)){
   bones.Torso.updateMatrix();const arm=bones['Right Arm'];
   arm.matrix.multiplyMatrices(bones.Torso.matrix,lowered);arm.matrix.decompose(arm.position,arm.quaternion,arm.scale);if(id==='Bran'){const other=bones['Left Arm'];other.position.copy(bones.Torso.position);other.quaternion.copy(bones.Torso.quaternion)}
  }
 }
 // The floor is transparent from below, including in the near-vertical view.
 const disk=paint((c,w)=>{
   c.translate(w/2,w/2);const a=w/2;
   function shadow(x,y,sx,sy,opacity){
    c.save();c.translate(x*a,y*a);c.scale(sx*a,sy*a);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(48,30,16,'+opacity+')');g.addColorStop(.58,'rgba(69,43,19,'+opacity*.38+')');g.addColorStop(1,'rgba(73,43,15,0)');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
   }
   shadow(.09,.04,.86,.64,.27);shadow(0,0,.53,.35,.55);
   for(const x of [-.17,.17])shadow(x,0,.32,.28,.8);
   c.strokeStyle='#ae885477';c.fillStyle='#996936bd';
   for(const radius of [.87,.93]){c.lineWidth=radius>.9?2.3:1.55;c.beginPath();c.arc(0,0,a*radius,0,Math.PI*2);c.stroke()}
   for(let i=0;i<96;i++){
    c.rotate(Math.PI/48);c.beginPath();c.moveTo(.89*a,0);c.lineTo((i%4?.907:.93)*a,0);c.stroke();
    if(i%12===11){c.save();c.translate(.93*a,0);c.rotate(Math.PI/4);c.fillRect(-7,-7,14,14);c.restore()}
   }
 },1024);
 disk.colorSpace=T.SRGBColorSpace;disk.anisotropy=8;
 const floor=new T.Mesh(new T.PlaneGeometry(6.6,6.6),new T.MeshBasicMaterial({map:disk,transparent:true,depthWrite:false}));
 floor.rotation.x=-Math.PI/2;floor.position.y=-.008;model.add(floor);
 const details={Head:[0,4.8,3.04,0,4.51,0],Knot:[-10,15,4.2,0,5.45,-.21],Wolf:[23,6,1.96,1.4,3.29,.49],Bag:[-131,11,1.37,-1.63,3.21,-.51],Cape:[177,4,1.34,0,2.4,-.54],Body:[-11,4,1.19,0,2.04,.2],Belt:[-9,6,2.36,0,1.76,.66]};
 function fitView(k){
 const key=k==='Hair'?'Knot':k;
 const bb=new T.Box3(),pt=vec();
 const frame0=new T.Matrix4();
 for(const p of parts.filter(p=>(({Pack:'Bag',Shoulder:'Cape'})[p.tex]||p.tex)===key)){
  const [v,q]=clips[1][7][p.bone];frame0.compose(v,q,vec(1,1,1));
  for(let i=0;i<p.verts.length;i+=3)bb.expandByPoint(pt.fromArray(p.verts,i).applyMatrix4(frame0))
 }
 const center=bb.getCenter(vec()),sz=bb.getSize(vec());
 const yaw=key==='Cape'&& !['Hald','Gaston'].includes(id)?175:key==='Bag'&&['Finn','Thorn','Rowan'].includes(id)?-137:key==='Head'?0:17;
 return [yaw,6,Math.min(4.5,4.52/Math.max(sz.y,sz.x,sz.z)),center.x,center.y,center.z];
 }
 for(const k of Object.keys(details))details[k]=fitView(k);
 const home=()=>solo?{yaw:details[solo][0],pitch:details[solo][1],zoom:details[solo][2],panX:0,panY:0,cx:details[solo][3],cy:details[solo][4],cz:details[solo][5]}:({yaw:-19,pitch:9.2,zoom:1,panX:0,panY:0,cx:-.235,cy:2.775,cz:0});
 let cam=home(),flight=null,width=0,height=0,dirty=true;
 const layout=()=>matchMedia('(max-width:950px) and (min-height:556px), (min-width:951px) and (max-width:1220px) and (min-height:640px)').matches?2:4;
 const vertical=()=>matchMedia('(max-width:600px) and (min-height:556px)').matches;
 const vp=(x,y,w,h)=>({x,y,w,h});
 function region(){
   if(mode!=='compare')return vp(0,0,width,height);
   return vertical()?vp(0,0,width,Math.floor(height/2)):vp(Math.floor(width/2),0,Math.ceil(width/2),height)
 }
 function renderView(c,r,grid=false){
   const aspect=r.w/r.h;
   const going=route&&!grid&&!solo&&mode==='single';
   const half=Math.max(grid?3.76:3.48,(grid?3.05:3.32)/aspect)/c.zoom*(going?1.54:1);
   const dx=c.panX*half*2,dy=c.panY*half*2;
   Object.assign(camera,{top:half+dy,bottom:-half+dy,left:-aspect*half+dx,right:aspect*half+dx});
   camera.updateProjectionMatrix();turn.rotation.set(c.pitch*degree,-c.yaw*degree,0,'XYZ');
   model.position.set(-c.cx,-c.cy,-c.cz);model.rotation.y=0;
   if(going){
    const t=travel%7.5,side=t<3.75?1:-1,z=t%3.75;
    model.rotation.y=(side>0?0:Math.PI)+Math.PI/2+Math.PI*clamp((z-3)/.75,0,1);
    model.position.x=side*(-4.176+2.784*Math.min(3,z));model.position.z=0;
   }
   floor.visible=!going&&!solo&&!lines&&c.pitch>1&&!grid&&mode==='single'&&c.zoom<1.85;
   renderer.setViewport(r.x,r.y,r.w,r.h);renderer.setScissor(r.x,r.y,r.w,r.h);
   renderer.render(scene,camera)
 }
 const cardinals=[0,-90,180,90];
 function draw(){
  pose();renderer.setScissorTest(true);
  if(mode==='quad'){
   const nx=layout(),ny=4/nx;
   for(let i=0;i<4;i++){
    const l=i%nx,t=Math.floor(i/nx);
    const x=Math.floor(l*width/nx),y=Math.floor((ny-1-t)*height/ny);
    const w=Math.floor((l+1)*width/nx)-x,h=Math.floor((ny-t)*height/ny)-y;
    const c={...home(),pitch:0,yaw:cardinals[i],cy:2.71,panY:-.038};
    if(i%2)c.cx=0;
    renderView(c,vp(x,y,w,h),true)
   }
  }else renderView(cam,region());
  renderer.setScissorTest(false);dirty=false
 }
 const pressed=(el,b)=>el.setAttribute('aria-pressed',String(b)),wrap=a=>((a%360)+360)%360,delta=a=>wrap(a+180)-180;
 let lastRef=-1,noticeTimer;
 function notice(t){const el=$('#notice');el.hidden=false;el.textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.hidden=true,2400)}
 function cameraUI(){
  const y=wrap(cam.yaw);
  $('#dial').style.transform='rotate('+y+'deg)';$('#angle').textContent=(Math.round(y)%360)+'°';
  $$('[data-angle]').forEach(b=>{const x=b.dataset.angle;pressed(b,x==='up'?cam.pitch>87:x==='down'?cam.pitch< -87:Math.abs(delta(y-x))<2&&Math.abs(cam.pitch)<5)});
  const ref=Math.round(y/90)%4;
  if(mode==='compare'&&lastRef!==ref){lastRef=ref;$('#art img').src=views[ref]}
  dirty=true
 }
 function resize(){
  width=Math.max(1,stage.clientWidth);height=Math.max(1,stage.clientHeight);
  renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(width,height,false);
  renderer.setScissorTest(false);renderer.clear();dirty=true
 }
 function spin(on){spinning=on;pressed($('#spin'),on);flight=null}
 function fly(target){
  spin(false);target.yaw=cam.yaw+delta(target.yaw-cam.yaw);
  if(still){cam=target;cameraUI();return}
  flight={from:{...cam},to:target,start:performance.now()}
 }
 function preset(a){
  const c=home();c.pitch=a==='up'?89.99:a==='down'?-89.99:0;
  c.yaw=c.pitch?0:Number(a);
  if(!solo){if(Math.abs(c.yaw)===90)c.cx=0;if(c.pitch)c.cy=2.76;}
  fly(c)
 }
 function focus(k){
  if(solo){solo="";refresh()}
  if(mode!=='single')setMode('single');
  if(!visible[k]){visible[k]=true;refresh()}
  const [yaw,pitch,zoom,cx,cy,cz]=fitView(k);fly({...home(),yaw,pitch,zoom,cx,cy,cz});
  if(innerWidth<=950)options(false)
 }
 function options(open){
  document.body.classList.toggle('open',open);$('#options').setAttribute('aria-expanded',open?'true':'false')
 }
 function setMode(name){
  if(solo){solo='';cam=home();refresh()}
  mode=name;spin(false);options(false);document.body.dataset.mode=name;
  $$('#modes button').forEach(el=>pressed(el,el.id===mode));
  $('#tiles').hidden=mode!=='quad';$('#art').hidden=mode!=='compare';
  $('#hint').innerHTML=mode==='quad'?'Выберите ракурс, чтобы развернуть его':baseHint;
  if(name==='compare')cam={...home(),pitch:0,yaw:0};else if(name==='single')cam=home();
  resize();cameraUI()
 }
 const baseHint=$('#hint').innerHTML;
 function togglePlay(){
  playing=!playing;syncPlay()
 }
 function syncPlay(){pressed($('#play'),playing);$('#play span').textContent=playing?'Пауза':'Оживить'}
 function refresh(){
  model.traverse(o=>{
   if(!o.userData.layer)return;
   const isBody=o.userData.layer==='Body';
   o.visible=solo?o.userData.tex===solo:(isBody||visible[o.userData.layer]);
   o.material=lines?wire:revised?uvTest:isBody&&base?blanks[o.name.split(' ').pop()]:o.userData.skin;
  });
 pressed($('#patch'),revised);let count=counts.Body;
  for(const k of keys){
   const b=$('[data-layer="'+k+'"]');pressed(b,visible[k]);refit(k);
   if(visible[k])count+=counts[k];
  }
  if(solo)count=parts.filter(p=>(({Pack:'Bag',Shoulder:'Cape'})[p.tex]||p.tex)===solo).reduce((a,p)=>a+p.tri.length,0);
  $('#inspect').value=solo;$('#exitPart').hidden=!solo;
  $('#count').textContent=count.toLocaleString('ru-RU');$('#all').textContent=keys.some(k=>visible[k])?'Снять всё':'Надеть всё';
  pressed($('#hero'),!base);pressed($('#base'),base);pressed($('#wire'),lines);syncPlay();dirty=true
 }
 const pointers=new Map();
 function pan(x,y){const r=region();cam.panX=clamp(cam.panX-x/r.h,-3,3);cam.panY=clamp(cam.panY+y/r.h,-3,3)}
 function zoom(factor){
  flight=null;
  const old=cam.zoom;cam.zoom=clamp(old*factor,.65,5);
  cam.panX*=cam.zoom/old;cam.panY*=cam.zoom/old;dirty=true
 }
 function turnBy(x,y){
  const a=region();cam.yaw-=x*325/Math.max(300,Math.min(a.w,a.h));cam.pitch=clamp(cam.pitch+y*200/Math.max(300,a.h),-89.99,89.99);cameraUI()
 }
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('pointerdown',e=>{
  if(mode==='quad')return;
  spin(false);canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
 });
 canvas.addEventListener('pointermove',e=>{
  const last=pointers.get(e.pointerId);if(!last)return;
  const dx=e.clientX-last.clientX,dy=e.clientY-last.clientY;
  if(pointers.size===2){
   const other=[...pointers.values()].find(p=>p.pointerId!==e.pointerId);
   const length=p=>Math.max(1,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY));
   zoom(length(e)/length(last));pan(dx/2,dy/2)
  }else if(e.shiftKey||e.buttons&6)pan(dx,dy);else turnBy(dx,dy);
  pointers.set(e.pointerId,e);dirty=true
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(evt,e=>pointers.delete(e.pointerId));
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?18:1),-520,520)*.00165))},{passive:false});
 canvas.ondblclick=()=>fly(home());window.addEventListener('blur',()=>pointers.clear());
 $$('#modes button').forEach(b=>b.onclick=()=>setMode(b.id));
 $('#sketch').onclick=()=>setMode('compare');
 for(const b of $$('[data-angle]')){
  b.onclick=()=>preset(b.dataset.angle);
  if(cardinals.includes(Number(b.dataset.angle))){
   const el=document.createElement('button');el.innerHTML='<span>'+b.textContent+'</span>';
   el.onclick=()=>{setMode('single');preset(b.dataset.angle)};$('#tiles').append(el)
  }
 }
 for(const b of $$('[data-layer]'))b.onclick=()=>{
  leaveSolo();const k=b.dataset.layer;visible[k]=!visible[k];refresh()
 };
 for(const b of $$('[data-focus]'))b.onclick=()=>focus(b.dataset.focus);
 $('#hero').onclick=()=>{leaveSolo();base=false;revised=false;refresh()};$('#base').onclick=()=>{leaveSolo();base=true;revised=false;refresh()};
 $('#all').onclick=()=>{leaveSolo();const show=!keys.some(k=>visible[k]);keys.forEach(k=>visible[k]=show);refresh()};
 $('#spin').onclick=()=>spin(!spinning);
 $('#play').onclick=togglePlay;
 $('#wire').onclick=()=>{lines=!lines;refresh()};
 function leaveSolo(){if(solo){solo='';refresh();fly(home())}}
 function inspect(key){
  if(mode!=='single')setMode('single');
  solo=key;lines=false;base=false;
  refresh();options(false);fly(home())
 }
 $('#inspect').onchange=e=>inspect(e.target.value);
 $('#exitPart').onclick=leaveSolo;
 $('#patch').onclick=()=>{revised=!revised;lines=false;refresh();options(false)};
 $('#restore').onclick=()=>{solo='';
 base=lines=revised=false;keys.forEach(k=>{fits[k]=identity();visible[k]=true});refresh();fly(home());updateFit()};
 $('#in').onclick=()=>zoom(1.25);$('#out').onclick=()=>zoom(.8);$('#reset').onclick=()=>fly(home());
 $('#options').onclick=()=>options(!document.body.classList.contains('open'));$('#shade').onclick=()=>options(false);
 $('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notice('Полный экран недоступен. Попробуйте F11.')}};
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){options(false);return}
  if(e.target.matches('input,select')||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key===' '&&!e.target.closest('button')){e.preventDefault();togglePlay()}
  if(mode==='quad')return;
  if(e.key==='+'||e.key==='=')zoom(1.25);
  if(e.key==='-')zoom(.8);
  if(e.key==='0'||e.key==='Home')fly(home());
  if('123456'.includes(e.key)&&e.key.length===1)preset(['0','-90','180','90','up','down'][Number(e.key)-1]);
  if(e.key.startsWith('Arrow')){
   e.preventDefault();spin(false);
   cam.yaw+=e.key==='ArrowRight'?10:e.key==='ArrowLeft'?-10:0;
   cam.pitch=clamp(cam.pitch+(e.key==='ArrowUp'?10:e.key==='ArrowDown'?-10:0),-89.99,89.99);cameraUI()
  }
 });
 function download(data,filename){
  const u=URL.createObjectURL(data),a=document.createElement('a');a.download=filename;a.href=u;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)
 }
 $('#capture').onclick=async()=>{
  if(mode==='compare')await sketches[lastRef].decode();
  draw();
  const img=document.createElement('canvas'),s=Math.min(3,2400/Math.max(width,height));
  img.width=Math.round(width*s);img.height=Math.round(height*s);
  const c=img.getContext('2d');c.scale(s,s);
  const bg=c.createRadialGradient(width*.5,height*.35,0,width*.5,height*.5,Math.max(width,height)*.8);
  bg.addColorStop(0,'#fffbed');bg.addColorStop(1,'#eadebf');c.fillStyle=bg;c.fillRect(0,0,width,height);
  c.drawImage(canvas,0,0,width,height);
  c.font='italic 16px Georgia';c.fillStyle='#704423';c.textAlign='center';
  if(mode==='quad'){
   const nx=layout(),ny=4/nx;
   for(let i=0;i<4;i++)c.fillText($('#tiles').children[i].textContent,(i%nx+.5)*width/nx,((i/nx|0)+1)*height/ny-16)
  }
  if(mode==='compare'){
   const ref=sketches[lastRef],a=$('#art img').getBoundingClientRect(),b=stage.getBoundingClientRect();
   const k=Math.min(a.width/ref.width,a.height/ref.height);c.globalCompositeOperation='multiply';
   c.drawImage(ref,a.x-b.x+(a.width-ref.width*k)/2,a.y-b.y+(a.height-ref.height*k)/2,ref.width*k,ref.height*k)
  }
  img.toBlob(res=>{if(res)download(res,''+id+'-R6-'+mode+'-'+Math.round(wrap(cam.yaw))+'.png');else notice('Не удалось создать снимок')},'image/png')
 };
 const controls=[['Размер',80,120],['Вправо',-24,24],['Вверх',-24,24],['Вперёд',-24,24]];
 const picker=$('#item');
 for(const k of keys)picker.add(new Option(labels[k],k));
 for(const [i,[name,min,max]] of controls.entries()){
   const el=document.createElement('label');
   el.innerHTML=name+'<output></output><input type="range" min="'+min+'" max="'+max+'" step="1">';
   $('#sliders').append(el);
   el.querySelector('input').oninput=e=>{const k=picker.value;fits[k][i]=Number(e.target.value);visible[k]=true;refresh();updateFit()}
 }
 function updateFit(){
  $$('#sliders label').forEach((el,i)=>{
   const x=fits[picker.value][i];
   el.querySelector('input').value=x;el.querySelector('output').value=i===0?x+'%':(x>0?'+':'')+(x/100).toFixed(2)
  })
 }
 function editFit(on){
  document.body.classList.toggle('fitting',on);$('#fit').hidden=!on;$('#dress').hidden=on;$('#panel').scrollTop=0;updateFit()
 }
 $('#adjust').onclick=()=>{leaveSolo();editFit(true)};$('#toDress').onclick=()=>editFit(false);
 picker.onchange=()=>{visible[picker.value]=true;updateFit();refresh()};
 $('#undo').onclick=()=>{fits[picker.value]=identity();refresh();updateFit()};
 $('#saveFit').onclick=()=>download(new Blob([JSON.stringify({id:'Visitor_R6_' + id + '',fits,visible,base,revised},null,2)],{type:'application/json'}),''+id+'-R6-v2.json');
 $('#loadFit').onclick=()=>$('#import').click();
 $('#import').onchange=async e=>{
  try{
   const f=e.target.files[0];if(!f)return;
   if(f.size>15000)throw Error();
   const cfg=JSON.parse(await f.text());
   if(cfg.id!=='Visitor_R6_' + id + ''||typeof cfg.base!=='boolean'||!keys.every(k=>
     typeof cfg.visible[k]==='boolean'&&Array.isArray(cfg.fits[k])&&cfg.fits[k].length===4&&
     cfg.fits[k].every((v,i)=>Number.isInteger(v)&&v>=controls[i][1]&&v<=controls[i][2])))throw Error();
   for(const k of keys){fits[k]=cfg.fits[k];visible[k]=cfg.visible[k]}
   solo='';base=cfg.base;fly(home());revised=cfg.revised===true;refresh();updateFit();notice('Настройки загружены')
  }catch{notice('Выберите файл настроек персонажа в формате JSON')}
  finally{e.target.value=''}
 };
 let last=0;
 function step(t){
  if(document.hidden){last=0;requestAnimationFrame(step);return}
  const dt=last?Math.min(.075,(t-last)/1000):0;last=t;
  if(playing){travel+=dt;frame=(frame+dt*30)%(translations.length-1);dirty=true}
  if(flight){
   const f=clamp((t-flight.start)/320,0,1),v=f*f*(3-2*f);
   for(const k in cam)cam[k]=T.MathUtils.lerp(flight.from[k],flight.to[k],v);
   if(f===1)flight=null;cameraUI()
  }
  if(spinning){cam.yaw=wrap(cam.yaw+dt*20);cameraUI()}
  if(dirty)draw();requestAnimationFrame(step)
 }
 new ResizeObserver(resize).observe(stage);window.addEventListener('resize',resize);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();wait.hidden=false;wait.textContent='Восстанавливаю 3D…'});
 canvas.addEventListener('webglcontextrestored',()=>{wait.hidden=true;resize()});
 resize();refresh();cameraUI();draw();wait.hidden=true;
 const modeHash=location.hash.slice(1);
 if(['quad','compare'].includes(modeHash))setMode(modeHash);else if(Object.hasOwn(details,modeHash))inspect(modeHash);
 document.body.dataset.ready='true';requestAnimationFrame(step)
}
start().catch(e=>{
 console.error(e);wait.textContent='Для 3D нужен WebGL 2. Откройте файл в Edge или Chrome с аппаратным ускорением.';
 stage.style.background='url(data:image/png;base64,@@b64(../../Visitors2D/Views/03-Thorn/01-front.png)@@) center / contain no-repeat';
 Object.assign(wait.style,{top:'auto',bottom:'0',padding:'8px',color:'#fff4df',background:'#163d38'});
 document.body.dataset.ready='error'
});
