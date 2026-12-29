// A turntable for the four scenery pieces and three interaction props.
// A shallow procedural display stand is not part of any GLB.
const orb=document.createElement('canvas');orb.width=orb.height=96
const tint=orb.getContext('2d'),haze=tint.createRadialGradient(48,48,0,48,48,48)
haze.addColorStop(0,'#fff');haze.addColorStop(.5,'#ffffff3b');haze.addColorStop(1,'#ffffff00')
tint.fillStyle=haze;tint.fillRect(0,0,96,96)
const halo=new T.CanvasTexture(orb)
const titles={lamp:'Фонарь',fence:'Ограда',crystal:'Друза',tree:'Яблоня',pad:'Площадка',wax:'Воск',pest:'Вредитель'}
const glyphs=['Мёд','Плюс','Продажа','Вода','Мастерская','Семена']
const areas=['Яблоневый сад','Маковое поле','Лавандовый холм','Голубая лагуна','Солнечный мыс','Сад фонарей']
const pairNames=['Ромашка · Луговая','Мак · Стрела','Лаванда · Бочонок','Василёк · Шмель','Подсолнух · Огонёк','Пион · Королева']
const ground=['#438879','#596b5f','#4e6090','#2b92a2','#9a7958','#414776']
function symbol(canvas,k,lit){
 const c=canvas.getContext('2d')
 c.save();c.scale(canvas.width/1024,canvas.height/1024);c.translate(253,253)
 c.beginPath();c.arc(0,0,162,0,Math.PI*2);c.clip()
 const gradient=c.createRadialGradient(0,0,27,0,0,171)
 gradient.addColorStop(0,lit?'#3f1904':'#7a390f')
 gradient.addColorStop(.8,lit?'#391400':'#652b0b')
 gradient.addColorStop(1,lit?'#ef780d':'#e1840c')
 c.fillStyle=gradient;c.fillRect(-168,-168,336,336)
 c.lineJoin=c.lineCap='round';c.lineWidth=16;c.strokeStyle='#ffec81';c.shadowColor='#ff9800';c.shadowBlur=canvas.width/52
 const paths=['','M-92 0H92 M0 -92V92',
  'M-85 -44L-2 -94L89 -45V55L-3 100L-85 51Z M39 -41H-16Q-52 -41 -45 -14Q-39 1 -2 1Q39 1 39 22Q39 44 -1 44H-40 M0 -62V63',
  'M0 -111C-25 -60 -76 -9 -76 24A76 76 0 0 0 76 24C76 -9 24 -60 0 -111Z M-42 19Q-43 50 -11 61',
  'M-93 54L1 -40Q-11 -105 59 -101L30 -65L58 -36L93 -66Q99 7 32 -5L-56 89Q-99 103 -93 54Z',
  'M0 94V12C-22 8 -85 6 -90 -64C-19 -60 -4 -21 0 12C2 -48 14 -84 87 -94Q90 -17 0 12 M-65 89Q0 68 65 89']
 c.stroke(new Path2D(paths[k]));c.restore()
}
function badgeMap(wrapper,k){
 if(!k)return
 wrapper.traverse(o=>{
  if(!o.isMesh)return
  const mat=o.material=o.material.clone();owned.push(mat)
  for(const name of ['map','emissiveMap']){
   const base=mat[name],c=document.createElement('canvas')
   c.width=base.image.width;c.height=base.image.height
   c.getContext('2d').drawImage(base.image,0,0)
   symbol(c,k,name==='emissiveMap')
   const map=new T.CanvasTexture(c);map.flipY=false;map.colorSpace=base.colorSpace
   map.anisotropy=base.anisotropy;owned.push(map);mat[name]=map
  }
 })
}
for(const [id,label] of Object.entries(titles)){
 extensions[id]={label,options:id==='pad'?glyphs:id==='lamp'?['Включён','Погашен']:undefined,title:id==='pad'?'Действие':'Стекло',build(i){
  const r=records[id],bug=id==='pest',o=place(id,{clip:bug?'Buzz':undefined})
  if(id==='pad')badgeMap(o,i)
  if(id==='lamp'&&i)o.traverse(x=>{if(x.isMesh){
    const material=x.material=x.material.clone();owned.push(material)
    material.emissiveIntensity=0;material.color.set('#aa9adc')
  }})
  const w=r.size.x,z=r.size.z
  const desc={lamp:'Латунь и стекло с сотами',tree:'Три кроны · пять золотых плодов',crystal:'Три призмы · свечение изнутри',fence:'Шаг повтора 3,12',pad:glyphs[i]+' · смена рисунка на одной сетке',wax:'Ресурс для мастерской',pest:'Ограничивает груз одной банкой'}
  shadow(0,-.013,0,w*1.52,Math.max(z*1.4,w*.35))
  return {name:data.models[id].name,desc:desc[id],motion:bug?'Взлёт':'Обзор',duration:bug?2.4:0,
   pose:id==='pad'?[0,52]:id==='wax'?[30,16]:bug?[26,23]:[23,26],
   center:r.center.toArray(),radius:Math.max(w,z,r.size.y)*(bug?.79:.65)}
 }}
}
function plinth(i){
 const layer=(y,h,a,b,color)=>{
  const geometry=new T.CylinderGeometry(a,b,h,40)
  const material=new T.MeshStandardMaterial({color,roughness:.8})
  if(y===-.13){
   const c=document.createElement('canvas');c.width=c.height=512
   const brush=c.getContext('2d')
   const fade=brush.createRadialGradient(256,246,64,256,256,258)
   fade.addColorStop(0,'#e1eeef');fade.addColorStop(.82,'#a8b8da')
   fade.addColorStop(.97,'#8293bc');fade.addColorStop(1,'#e5e3d8')
   brush.fillStyle=fade;brush.fillRect(0,0,512,512)
   let seed=1057
   const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   for(let j=0;j<3900;j++){
    brush.beginPath();brush.ellipse(rng()*512,rng()*512,2+rng()*6,1+rng()*3,rng()*6,0,6.284)
    brush.fillStyle=j%2?'#ffffff24':'#050c4014';brush.fill()
   }
   const map=new T.CanvasTexture(c);owned.push(map)
   material.map=map
  }
  const disk=new T.Mesh(geometry,material)
  disk.scale.z=.75;disk.position.y=y;group.add(disk);owned.push(material,geometry)
 }
 layer(-.13,.26,6.65,6.75,ground[i])
 layer(-.32,.12,6.74,6.67,'#deb575')
 layer(-.58,.4,6.67,6.18,'#383555')
 layer(-.88,.21,6.18,5.78,'#222747')
 // Subtle ground detail in a single draw.
 const geo=new T.CircleGeometry(1,6),mat=new T.MeshBasicMaterial({color:'#baedb7',transparent:true,opacity:.22,depthWrite:false})
 const flecks=new T.InstancedMesh(geo,mat,170),pt=new T.Object3D()
 group.add(flecks);owned.push(geo,mat,flecks)
 for(let j=0;j<170;j++){
  const phi=j*2.3999,r=6.38*Math.sqrt((j+.5)/170)
  pt.position.set(Math.sin(phi)*r,.002,Math.cos(phi)*r*.75)
  pt.rotation.set(-Math.PI/2,0,j*.63);pt.scale.set(.016+.035*(j%3),.024,1)
  pt.updateMatrix();flecks.setMatrixAt(j,pt.matrix)
 }
}
function fireflies(){
 const g=new T.OctahedronGeometry(1),m=new T.MeshBasicMaterial({color:0xffe98a})
 owned.push(g,m)
 for(let i=0;i<29;i++){
  const fx=new T.Mesh(g,m);group.add(fx)
  updates.push(t=>{
   const a=t*Math.PI/3+i*1.92
   fx.position.set(5.2*Math.sin(i*12.23)+.2*Math.cos(a),.8+(i%6)*.5+.32*Math.sin(a),1.73*Math.cos(i*3.49)+.26*Math.sin(a))
   const r=.009+.024*(1+Math.cos(2*a))
   fx.scale.set(r,1.56*r,r)
  })
 }
}
extensions.orchard={first:true,label:'Вместе',title:'Земля',reference:'../overviews/01-orbit.png',options:areas,build(i){
 const extra=k=>data.states[k].existingModel
 plinth(i)
 function prop(id,x,z,scale,turn=0){
  const o=place(id,{at:[x,0,z],turn,scale})
  const w=records[id].size.x*scale
  shadow(x,.012,z,w*1.5,Math.min(w*1.25,records[id].size.z*2*scale),.91)
  return o
 }
 prop('tree',-3.77,-1.54,.87,11)
 prop('tree',3.93,-1.84,.68,-16)
 for(const x of [-1.56,1.56])prop('fence',x,-3.04,1)
 for(const side of [-1,1]){
  prop('crystal',side*4.98,side*.4+.6,side<0?.85:1,-side*19)
  prop('lamp',side*3.18,1.21,.84)
  const glow=new T.SpriteMaterial({map:halo,color:0xffbc46,blending:T.AdditiveBlending,opacity:.43,transparent:true,depthWrite:false})
  owned.push(glow)
  const bloom=new T.Sprite(glow);bloom.position.set(side*3.18,1.41,1.21)
  bloom.scale.setScalar(2.2);group.add(bloom)
  prop('crystal',side*3.13,2.52,.46,side*52)
 }
 prop(extra(0),0,.22,1)
 for(const [x,z,f,yaw,phase] of [[0,-.52,1.1,0,0],[-1.11,1.1,.84,-21,.16],[1.11,1.1,.86,13,.08]]){
  place(extra(1+i),{at:[x,.48,z],scale:.51*f,turn:yaw,clip:'Solar_breeze',phase})
  shadow(x,.49,z,2*f,1.56*f,.71)
 }
 const bee=place(extra(7+i),{at:[1.95,3,.16],scale:.63,turn:-55,clip:'Courier_hover'})
 updates.push(t=>{
  const a=t*Math.PI/3
  bee.position.set(1.82+.37*Math.sin(a),3.12+.32*Math.cos(2*a),.23+.72*Math.cos(a))
  bee.rotation.y=D*(-38-20*Math.sin(a))
 })
 fireflies()
 return {name:areas[i],desc:pairNames[i],duration:6,motion:'Полёт',pose:[-9,33],center:[0,1.06,0],fit:(a,b,k)=>Math.max(7.43/k,4.95,6.6*Math.abs(Math.sin(b))+.95*Math.abs(Math.sin(a)))}
}}