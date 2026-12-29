const canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(1.65,devicePixelRatio))
const scene=new T.Scene(),sky=new T.Color(0xc3deea),camera=new T.PerspectiveCamera()
scene.background=sky;scene.fog=new T.Fog(sky,80,265)
const day=new T.HemisphereLight(0xfff8ec,0xffddb7,1.88)
scene.add(day)
const sun=new T.DirectionalLight(0xffe6c6,1.95)
sun.position.set(-25,56,35);scene.add(sun)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-43,right:43,top:40,bottom:-40,near:.1,far:145});sun.shadow.normalBias=.026;sun.shadow.bias=-.00023
const land=generate(T,data.v);scene.add(land)
const floor=63/13,r=data.ranges,oakMat=new T.MeshStandardMaterial({map,roughness:.88})
function part(name,start,end){
 const g=new T.BufferGeometry();for(let [n,a] of Object.entries(mesh.attributes))g.setAttribute(n,a)
 g.setIndex(new T.Uint16BufferAttribute(mesh.index.array.slice(start,end),1))
 const m=new T.Mesh(g,oakMat);m.name=name;scene.add(m);return m
}
part('Shell',0,r.hall)
part('Floor',r.hall,r.hall+36)
const original=[part('Runner',r.hall+36,r.hall+144)]
let j=r.hall+144
let truss=[]
for(let n=0;n<3;n++){
 for(let i=0;i<2;i++){
  part('Post',j,j+180);truss.push(part('Brace',j+180,j+216));j+=216
 }
 truss.push(part('Tie',j,j+36));j+=36
}
original.push(part('Old counter',j,r.masonry))
part('Masonry',r.masonry,r.interior)
const decking=r.gallery-3*(18*12+48+12+240+9*12)
original.push(part('Old tables',r.interior,decking))
part('Floorboards',decking,decking+18*36)
const top=part('Chandelier',decking+18*36,r.gallery-9*36)
part('Porch',r.gallery-9*36,r.gallery-4*36);truss.push(part('Gable ties',r.gallery-4*36,r.gallery-2*36));part('Gallery',r.gallery-2*36,r.roof)
const roof=part('Roof',r.roof,mesh.index.count)
const furnishing=new T.Group();scene.add(furnishing);furnishing.position.y=floor
const source=await new T.TextureLoader().loadAsync(data.texture)
function swatch(x,y,w,h){
 const t=source.clone(),W=source.image.width,H=source.image.height
 t.colorSpace=T.SRGBColorSpace;t.repeat.set(w/W,h/H);t.offset.set(x/W,1-(y+h)/H);t.anisotropy=4;t.needsUpdate=true
 return new T.MeshStandardMaterial({map:t,roughness:.85})
}
const oak=swatch(712,562,230,21),brown=swatch(1331,606,102,19),panel=swatch(546,600,579,83),felt=swatch(1077,382,61,38),rug=swatch(255,502,121,158),pages=swatch(556,479,176,65)
const brass=0xd39b4c,trim=0x5d3925,dark=0x39251f,green=0x204c50,linen=0xe6c591,red=0x88392b
const C=new Map(),cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,12,8),cyl=new T.CylinderGeometry(.5,.5,1,16),gem=new T.OctahedronGeometry(.5)
function add(parent,g,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 if(!C.has(color))C.set(color,color.isMaterial?color:new T.MeshStandardMaterial({color,roughness:color===brass?.4:.84,metalness:color===brass?.42:0}))
 const m=new T.Mesh(g,C.get(color));m.scale.set(w,h,d);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);parent.add(m);return m
}
const box=(...a)=>add(furnishing,cube,...a),round=(...a)=>add(furnishing,sphere,...a),disc=(...a)=>add(furnishing,cyl,...a)
const sides=[-1,1],pi=Math.PI
// Reception faces the +Z entry. Right return stays inside the column faces.
box(brown,.25,1.38,4.7,8.5,2.76,2.42)
box(oak,.25,2.9,4.7,8.9,.33,2.8)
box(panel,.2,1.49,5.94,7.44,1.72,.05)
for(let y of [.36,2.49])box(trim,.25,y,5.97,8.6,.21,.18)
for(let x of [-3.75,4.23]){
 box(trim,x,1.5,5.94,.39,3,.29)
 box(brass,x,2.89,6,.45,.37,.31)
}
box(trim,-2.14,3.124,4.7,2.43,.13,1.59)
box(pages,-2.14,3.21,4.7,2.29,.072,1.52)
box(red,-2.11,3.24,5.39,.07,.07,.62)
disc(dark,-.12,3.14,4.6,.99,.14,.99);round(brass,-.12,3.26,4.6,.9,.57,.9);disc(brass,-.12,3.6,4.6,.16,.22,.16)
round(linen,3.04,3.64,4.65,1.55,1.52,1.31)
disc(trim,3.04,4.29,4.65,.71,.12,.68);add(furnishing,new T.CylinderGeometry(.53,.27,.54,9),linen,3.04,4.55,4.65,1,1,1)
box(green,3.04,3.79,5.29,.43,.48,.06);round(brass,3.04,3.8,5.34,.32,.14,.06)
box(oak,6.65,2.9,-.65,4.1,.33,13.5)
box(felt,6.65,3.085,-.65,3.8,.05,13.13)
for(let x of [4.83,8.46]){
 box(brass,x,3.122,-.65,.047,.03,13)
 for(let z of [-7,-.5,5.82])box(trim,x,1.43,z,.36,2.86,.36)
 box(brown,x,2.54,-.58,.22,.38,13.25)
}
box(oak,6.65,.42,-.57,3.78,.26,13.32)
function cargo(i,x,y,z,s=1){
 const g=new T.Group();furnishing.add(g);g.position.set(x,y,z);g.scale.setScalar(s)
 const B=(...a)=>add(g,cube,...a),S=(...a)=>add(g,sphere,...a),D=(...a)=>add(g,cyl,...a)
 if(i===0){B(linen,0,.39,0,1.48,.78,1.03);B(trim,0,.4,0,.065,.82,1.04);B(trim,0,.4,0,1.49,.81,.062);D(red,0,.83,0,.29,.06,.29)}
 if(i===1){D(linen,0,.24,0,.44,1.35,.44,0,0,1.57);D(red,0,.24,0,.47,.12,.47,0,0,1.57)}
 if(i===2){for(let k=-1;k<=1;k++)add(g,gem,0x6ac9f5,k*.36,.48,0,.61,k?1.16:1.75,.65,0,0,-k*.5)}
 if(i===3){for(let k=-2;k<=2;k++)S(k%2?0x648331:0x9ca942,k*.245,.46,0,.36,1.22,.21,.4,0,-k*.44)}
 if(i===4){D(linen,0,.32,0,.36,.68,.36);S(0xbb5527,0,.67,0,1.15,.59,1.15)}
 if(i===5){B(0xc7d7e4,0,.12,-.36,.3,.11,1.4);B(brass,0,.13,.31,.89,.16,.15);D(trim,0,.13,.72,.21,.81,.21,1.57);g.rotation.y=.72}
}
;[0,1,2,3,5,4].forEach((v,i)=>cargo(v,6.65+(i%2?.28:-.3),3.12,-6.14+i*2.08,1.07))
// Two bays, two drawers per bay on each tier. Central post remains visible.
for(let [a,b] of [[-7.52,-.89],[.89,6.11]]){
 let m=(a+b)/2
 box(brown,10.82,5.82,m,.24,11.64,b-a)
 for(let z of [a,b])box(trim,9.94,5.82,z,2.12,11.64,.24)
 for(let y of [.28,3.28,6.86,10.91,11.53])box(oak,9.9,y,m,2.17,.23,b-a+.18)
 for(let n=0;n<2;n++)for(let q=0;q<2;q++){
  const z=m+(q-.5)*(b-a)*.468,y=3.4+3.58*n
  box(dark,9.89,y+.61,z,1.7,1.22,2.62);box(oak,8.98,y+.66,z,.16,1.32,2.69)
  box(brass,8.85,y+.64,z,.14,.37,1.17);box(dark,8.75,y+.65,z,.1,.17,.89)
  cargo((a<0?[[2,1],[1,2]]:[[3,0],[3,4]])[n][q],9.8,y+1.24,z,1.22)
 }
}
box(oak,9.75,5.78,6.3,.28,4.2,.22,0,0,-.35)

// Broken bookcase on the opposite side and a remnant of the old rug
box(rug,-17.4,.12,1.3,6.45,.09,10.45)
for(let z of [-5,5])box(trim,-24.3,4.2,z,2.31,8.4,.28)
box(brown,-25.34,4.27,0,.33,8.47,10)
for(let i=0;i<5;i++){
 let h=i*1.93+.47,t=i===3?.24:i===1?-.13:0
 box(oak,-24.2,h,0,2.53,.22,10,t)
 if(i===2||i===0)for(let k=0;k<8;k++)box([red,trim,green,linen][k%4],-23.7,h+.94,-4.04+k*.54,1.06,1.57,.49)
}
for(let n=0;n<4;n++)box(n%2?red:trim,-22+n*.44,.2,.3+n*.95,1.75,.24,1.12,0,n*.58)
// Full-scale standing keeper
const skin=0xe6a16b,hair=0x482519,x=2.67,z=1.49
for(let d of sides){
 box(0x44332f,x+d*.52,1.04,z,.93,2.02,.92)
 box(0xf1dfbc,x+1.39*d,3.04,z,.76,1.71,.98,0,0,.11*d)
 box(skin,x+1.47*d,2.02,z,.76,.53,.9)
}
box(0xf5dfb9,x,3,z,2,2,1.1);box(green,x,2.84,z+.57,1.99,1.73,.11)
for(let d of sides)box(green,x+d*.65,3.67,z+.56,.22,.69,.14)
round(brass,x,3.16,z+.66,.71,.24,.062)
const face=add(furnishing,new T.CylinderGeometry(.934,.924,1.57,24),skin,x,4.76,z,1,1,1)
round(hair,x,5.46,z,2.27,1.19,2.19)
for(let d of sides){
 round(0x2a1812,x+.324*d,4.86,z+.876,.133,.3,.11)
 round(hair,x+.48*d,5.48,z+.68,1.33,.68,.71,0,0,-.47*d)
}
for(let n=-2;n<=2;n++)box(0x371810,x+n*.12,4.43+n*n*.036,z+.93-.008*n*n,.148,.056,.055,0,0,n*.48)
// Shallow mullioned window study, mapped to the inside face of the unmodified back wall
const pane=swatch(375,120,474,212)
pane.emissive=new T.Color(0xffffff);pane.emissiveMap=pane.map;pane.emissiveIntensity=.33

for(let s of sides){
 box(oak,s*8.6,6.66,-12.53,.39,7.44,.45)
 box(oak,0,6.66+s*3.59,-12.48,17.65,.36,.63)
 
}
for(let i of sides)box(trim,14.07*i,6.2,-12.58,3.2,4.1,.2)
box(pane,0,6.66,-12.36,16.82,6.82,.06)
for(let i of [-14.07,14.07])box(pane,i,6.2,-12.41,2.78,3.68,.17)
for(let s of sides){
 box(oak,6.8,7.85+s*.74,-12.18,3.93,.44,.17,0,0,.38)
 box(trim,s*10.54,8.49,-12.2,1.1,1.79,1.03)
 box(0xffbf55,s*10.54,8.5,-11.97,.91,1.37,.91).material.emissive.setHex(0xff9922)
}
for(let i=-1;i<=1;i++)box(trim,4*i,6.65,-12.24,.14,6.82,.16)
for(let i of sides)box(trim,0,6.55+i*3.47,-12.2,17,.24,.34)
for(let d of sides) {
 box(trim,10.52*d,8.5,-11.92,1.08,.14,1.03)
 for(let t of sides)box(brass,10.52*d+.39*t,8.5,-11.51,.069,1.65,.069)
}
for(let n=0;n<6;n++){
 const f=(n-2.5)*.3
 round(hair,x+f,5.6-Math.abs(f)*.27,z+.9-f*f*.45,.45,.79,.43,.3,0,-.56+f*.42)
}
for(let n=0;n<3;n++)box(oak,-11.5+8*n,1.1,-12.68,7.86,1.8,.15)
for(let k=0;k<2;k++)for(let d of sides) {
 const z=k===0?-4.205:3.5
 for(let y of [3.39,6.97,10.93])box(brass,8.76,y,z+1.6*d,.15,.23,.22)
}
for(let n=0;n<4;n++){
 const k=n-1.5
 box(trim,10.55,5.61+1.09*k,6.31,.2,.79,.11,0,0,k*.3)
}
const lamp=new T.PointLight(0xffb969,49,15);lamp.position.set(1,13,4);furnishing.add(lamp)
scene.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}})
for(let m of [roof,top,...truss])m.castShadow=false
const controls=[...document.querySelectorAll('#tools button')],tabs=[...document.querySelectorAll('#modes button')]
let shot=0,mode=3,old=false,yaw=0,tilt=0,zoom=1,dirty=true
const views=[
 [[-14,63,38],[0,7.5,2],45],[[-1.28,11.02,15.24],[.24,8.53,-1.7],62],
 [[-5.48,15.45,11.5],[3.25,8.65,-.4],53],[[0,75,.01],[0,5,0],48],
 [[-18,23,68],[0,12,0],39],[[82,92,-97],[-11,1,44],48]
]
function sync(){
 const cut=[0,3].includes(shot)
 roof.visible=!cut
 truss.forEach(t=>t.visible=!cut)
 original.forEach(t=>t.visible=old);top.visible=old&&!cut;furnishing.visible=!old
 controls.forEach((b,i)=>b.classList.toggle('sel',shot===i||i===6&&old))
 tabs.forEach((b,i)=>b.classList.toggle('sel',mode===i))
 $('#swap').textContent=old?'Новая мебель':'Исходная мебель'
 $('#tools').hidden=mode!==3
 $('img').hidden=mode===3
 if(mode!==3)$('img').src=data.pics[mode]
 $('#tag').textContent=mode===3?(old?'Исходный зал':'Прототип до фиксации планов')+'  /  '+controls[shot].textContent:['А · Компактная лавка','Б · План гильдии','Утверждённая расстановка'][mode]
 $('footer').textContent=mode===3?'Перетащите для вращения · Колесо или щипок для масштаба · Двойной щелчок для сброса':'Арт-мокап · Для проверки расположения и размеров переключитесь на примерку в 3D'
 dirty=true
}
function reset(){yaw=tilt=0;zoom=1;sync()}
tabs.forEach((b,i)=>b.onclick=()=>{mode=i;sync()})
controls.forEach((b,i)=>b.onclick=()=>{if(i===6){old=!old;sync()}else{shot=i;reset()}})
const ptr=new Map(),length=()=>{const [a,b]=ptr.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);ptr.set(e.pointerId,e)}
canvas.onpointermove=e=>{const a=ptr.get(e.pointerId);if(!a)return
 const d=ptr.size===2?length():0;ptr.set(e.pointerId,e)
 if(d)zoom=T.MathUtils.clamp(zoom*length()/d,.55,4)
 else{yaw-=(e.x-a.x)*.008;tilt+=(e.y-a.y)*.007}
 dirty=true}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>ptr.delete(e.pointerId)
canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.0012),.55,4);dirty=true}
canvas.ondblclick=reset
function render(){
 if(dirty&&mode===3){
 const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/h
 renderer.setSize(w,h,false)
 let [eye,look,fov]=views[shot],center=new T.Vector3(...look),rel=new T.Vector3(...eye).sub(center),s=new T.Spherical().setFromVector3(rel)
 s.theta+=yaw;s.phi=T.MathUtils.clamp(s.phi-tilt,.0001,1.515)
 const ratio=Math.max(1,(shot===1||shot===2?1.15:1.55)/aspect)
 if(shot!==1&&shot!==2)s.radius*=ratio
 camera.position.copy(center).add(rel.setFromSpherical(s));camera.lookAt(center)
 camera.fov=fov;camera.aspect=aspect;camera.near=.04;camera.far=750;camera.zoom=zoom/(shot===1||shot===2?Math.min(ratio,1.65):1);camera.updateProjectionMatrix()
 renderer.render(scene,camera);dirty=false;document.body.dataset.ready=shot
 }
 requestAnimationFrame(render)
}
new ResizeObserver(()=>dirty=true).observe(canvas)
function hash(){let n=['#small','#big','#approved'].indexOf(location.hash);mode=n===-1?3:n;shot=({'#inside':1,'#desk':2,'#plan':3,'#street':4,'#valley':5})[location.hash]||0;reset()}
window.onhashchange=hash;hash();render()



