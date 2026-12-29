const stageButtons=[...document.querySelectorAll('#stage button')],angles=[...document.querySelectorAll('#views button'),$('#desk'),$('#counter')]
const P=PI/2,setView=k=>{
 view=k;[az,el]=[[.32,.26],[0,.06],[-P,.075],[PI,.075],[P,.075],[0,P-.001],[0,.095],[-P,.527],[PI+.035,.366]][k]
 zoom=1;cut=k===5;dirty=true
}
let replay=0
function go(k){
 run=false;clock=0;index=k;replay=Math.min(k,1);dirty=true
}
function animate(value){
 if(index===2)index=replay
 setView(0);clock=value;dirty=true
}
function partTime(o,old){
 let n=o.name,d=o.userData
 if(d.role==='furniture'){
 if(/^(Counter\.(Book|Bell)|Rack\.Bin)/.test(n))return 7.5
 if(n.startsWith('West')||n.startsWith('Wear'))return old?1.4:10.4
 if(n.startsWith('Counter'))return 7.2
 if(n.startsWith('Bench'))return 7.85
 if(n.startsWith('Rack'))return 8.38
 return 10.96
 }
 if(n.startsWith('Lodge.'))return ({base:2.1,hall:2.1,masonry:2.67,walls:4,entry:5.25,gallery:6.24,interior:7.2,roof:8.5,dormers:9.55,chimney:10.3,guardians:11,props:11.91})[n.slice(6)]
 if(old&&index===1)return d.layer==='floor'?2.1:d.layer==='roof'?3.1:n.startsWith('Entry')?4.8:3.88
 return Math.min(12.1,Math.max(0,((d.t??2.4)-.39)*3.76))
}
function frame(){
 const active=clock>0,expanded=index===2?1:index===1?smooth(clock/7):0
 const w=canvas.parentElement.clientWidth,h=canvas.parentElement.clientHeight,a=w/h
 renderer.setSize(w,h,false);light(night?1:0)
 ground.visible=view<5;ground.position.y=-1.66-expanded*3.13
 const u=clock/15
 if(active&&run){az=.32+2*PI*smooth(u);el=.26+.38*Math.sin(PI*u)}
 let target=new V(0,view===5?0:8.9+expanded*2.7,-10.7-expanded*2.25)
 let span=view===5?35+expanded*13:34+expanded*14+(active?10*Math.sin(PI*u):0)
 let half=Math.max(span,(58+expanded*22)/a)/zoom/2
 Object.assign(cam,{left:-half*a,right:half*a,top:half,bottom:-half})
 cam.position.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(110).add(target);cam.lookAt(target);cam.updateProjectionMatrix()
 if(view>=6){
 let base=[new V(0,5.25,-1),new V(2.45,9.9,-13.5),new V(3.1,7.65,-17.9)][view-6]
 walk.position.copy(base);walk.rotation.order='YXZ';walk.rotation.set(-el,az,0)
 walk.aspect=a;walk.fov=view===6?Math.min(145,2*Math.atan(Math.max(.525,.94/a)/zoom)*180/PI):Math.min(120,(Math.min(92,(view===7?56:54)+Math.max(0,1.44-a)*36))/zoom);walk.updateProjectionMatrix()
 }
 for(let [n,g]of layers.entries()){
 g.visible=n===index||active&&n===index+1
 if(!g.visible)continue
 for(let o of g.children){
 let d=o.userData,old=n===index,amount=1
 if((!showKit&&d.role==='furniture')||cut&&(d.layer==='roof'||d.layer==='flag'||/^(Gable|Slope|Ceiling|Lodge.interior)/.test(o.name))){o.visible=false;continue}
 if(active){
 let start=partTime(o,old)
 let steady=/^(Rack\.Bin|Counter\.(Book|Bell))/.test(o.name)||index===1&&/^(Bench|Rack)/.test(o.name)
 let p=steady?+(clock>=7.5):smooth((clock-start)/.93)
 amount=old?1-p:p
 }
 transition(o,amount,!old,false)
 }
 }
 let n=active&&clock>=7.5?index+1:index
 $('#name').textContent=active?labels[index]+' → '+labels[index+1]:labels[index]
 $('#stats').textContent=active?'Смена обстановки':docs[n].triangles.toLocaleString('ru')+' треуг. · дом с мебелью'
 $('#scrub').value=clock||index===2?clock||15:0
 $('#time').textContent=(+$('#scrub').value).toFixed(1).replace('.',',')+' с'
 $('#play').textContent=run?'Ⅱ Пауза':clock?'▶ Дальше':index===2?'↺ С начала':index?'▶ До гильдии':'▶ Ремонт'
 msg.textContent=active?(clock<2?'Разбираем старую отделку':clock<5?'Обновляем основание и стены':clock<7?'Ставим рамы и двери':clock<9?'Устанавливаем мебель':clock<11?'Собираем крышу':clock<13?'Крепим декор':'Лавка готова'):view===7?'Рабочая поверхность свободна для заказа':''
 for(let [i,b]of stageButtons.entries())b.setAttribute('aria-pressed',String(i===n))
 for(let [i,b]of angles.entries())b.setAttribute('aria-pressed',String(i===view))
 toggle('#kit',showKit);toggle('#cut',cut);toggle('#night',night)
 renderer.render(scene,view>=6?walk:cam)
}
function tick(t){
 if(run){
 clock+=Math.max(0,t-stamp)/1000;stamp=t
 if(clock>=15){run=false;clock=0;index++;setView(0)}
 dirty=true
 }
 if(dirty){frame();dirty=false}
 requestAnimationFrame(tick)
}
try{
 for(let i=0;i<3;i++)layers.push(await open(bytes(docs[i].bin),i))
 $('#kit').hidden=false
 stageButtons.forEach((b,k)=>b.onclick=()=>go(k))
 angles.forEach((b,k)=>b.onclick=()=>{run=false;setView(k)})
 $('#night').onclick=()=>{night=!night;dirty=true}
 $('#kit').onclick=()=>{showKit=!showKit;dirty=true}
 $('#cut').onclick=()=>{cut=!cut;dirty=true}
 $('#save').onclick=()=>{let doc=docs[index+(clock>=7.5?1:0)],url=URL.createObjectURL(new Blob([bytes(doc.bin)],{type:'model/gltf-binary'}));download(url,doc.file);setTimeout(()=>URL.revokeObjectURL(url),2000)}
 $('#play').onclick=()=>{
 if(run){run=false;dirty=true;return}
 if(index===2)go(0)
 replay=index;animate(clock);run=true;stamp=performance.now()
 }
 $('#again').onclick=()=>{go(replay);$('#play').click()}
 $('#scrub').oninput=e=>{run=false;let v=+e.target.value;if(index<2)replay=index;animate(v);az=.32+2*PI*smooth(v/15);el=.26+.38*Math.sin(PI*v/15)}
 let pts=new Map(),length=()=>{let [a,b]=[...pts.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
 canvas.onpointerdown=e=>{pts.set(e.pointerId,e);canvas.setPointerCapture(e.pointerId);run=false;dirty=true}
 canvas.onpointerup=canvas.onpointercancel=e=>pts.delete(e.pointerId)
 canvas.onpointermove=e=>{let o=pts.get(e.pointerId);if(!o)return;let d=length();pts.set(e.pointerId,e)
 if(d>0)zoom=T.MathUtils.clamp(zoom*length()/d,.61,6)
 else{az-=(e.clientX-o.clientX)*.008;el=T.MathUtils.clamp(el+(e.clientY-o.clientY)*.007,-1.55,1.57)}
 dirty=true}
 canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.61,7);dirty=true}
 new ResizeObserver(()=>dirty=true).observe($('main'))
 setView(0);tick(0);document.body.dataset.ready='true'
}catch(e){msg.textContent=e.message;console.error(e)}
