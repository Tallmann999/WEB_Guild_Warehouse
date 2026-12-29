// The comparison rows stay apart at every angle, including straight down.
function gallery(object,i,xStep,yStep,center,contact){
 updates.push(()=>{
  const a=yaw*D,b=elev*D
  const x=(i%3-1)*xStep,y=(i<3?1:-1)*yStep
  object.position.set(x*Math.cos(a)-y*Math.sin(a)*Math.sin(b),center+y*Math.cos(b),-x*Math.sin(a)-y*Math.cos(a)*Math.sin(b))
  if(contact){contact.position.copy(object.position);contact.position.y-=.01}
 })
}
const meadow='art/orbit-pair/bee.glb', bees=[meadow,...Object.keys(data.models)]
const hives=['Луговые','Мастерицы','Садовницы','Фонарщицы']
const colours=['#ffad17','#10c5ba','#80c936','#ae72fb']
const labels=['Луговая','Стрела','Бочонок','Шмель','Огонёк','Королева']
let family=0,loaded=true
const cargoBar=document.createElement('div')
cargoBar.className='actions'
$('controls').insertAdjacentElement('afterend',cargoBar)
buttons(cargoBar,['Пустое ведро','С пыльцой'],1,k=>{
 loaded=!!k
 ;[...cargoBar.children].forEach((el,j)=>el.setAttribute('aria-pressed',String(j===k)))
 select(active,family)
})
// The basket has a dedicated UV island. Retint only the band around the basket.
function outfit(wrapper){
 wrapper.traverse(o=>{
  if(!o.isSkinnedMesh||o.material.transparent)return
  const image=o.material.map.image
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
  canvas.width=image.width;canvas.height=image.height
  c.drawImage(image,0,0)
  c.scale(image.width/1024,image.height/1024)
  c.fillStyle=colours[family];c.fillRect(440,471,580,59)
  c.fillStyle='#ffec94';c.fillRect(440,471,580,6);c.fillRect(440,525,580,6)
  if(!loaded){
   c.fillStyle='#6b3517';c.fillRect(208,647,198,198)
   // Lower the pollen surface into the bucket without changing the hinge or the rim.
   const geo=o.geometry=o.geometry.clone()
   owned.push(geo)
   const {position:p,skinIndex:skin}=geo.attributes
   const joint=o.skeleton.bones.findIndex(b=>b.name==='Pail_swing')
   for(let i=0;i<p.count;i++){
    if(skin.getX(i)!==joint)continue
    const y=p.getY(i),r=Math.hypot(p.getX(i),p.getZ(i)-1.12)
    const uv=geo.attributes.uv
    if(uv.getY(i)>.63&&uv.getY(i)<.83&&uv.getX(i)>.20&&uv.getX(i)<.4&&y>-1.41&&r<.45)p.setY(i,-1.64+(r/.45)**2*.14)
   }
   // All six meshes finish with three six-sided pollen cones.
   geo.setDrawRange(0,geo.index.count-18*3)
   geo.computeVertexNormals()
  }
  const map=new T.CanvasTexture(canvas)
  map.flipY=false;map.colorSpace=T.SRGBColorSpace
  o.material=o.material.clone();o.material.map=map
  owned.push(o.material,map)
 })
}
function showBee(id,x,y,turn,phase){
 const o=place(id,{at:[x,y,0],turn,phase,clip:'Courier_hover'})
 outfit(o)
 return o
}
const controls={title:'Семья · ободок ведра',options:hives,get default(){return family}}
extensions.swarm={...controls,get default(){return family},first:true,label:'Все породы',reference:'../overviews/01-orbit.png',build(i){
 family=i
 bees.forEach((id,j)=>gallery(showBee(id,0,0,0,j*.18),j,4.87,2.38,0))
 return {name:'Шесть пород',desc:hives[i]+' · '+(loaded?'обратный рейс':'вылет за пыльцой'),duration:2,motion:'Полёт',pose:[-46,14],center:[0,-.08,0],fit:(a,b,k)=>Math.max(7.6/k,5.14)}
}}
for(const [i,id] of bees.entries()){
 const label=labels[i]
 extensions[i?id:'meadow']={...controls,label,reference:'../orbit-pair/bee.png',get default(){return family},build(j){
  family=j
  showBee(id,0,0,0,0)
  shadow(0,-2.36,0,4.7,3)
  return {name:label,desc:'Базовый рейс '+['6,5','4,4','8','6,3','4,1','7'][i]+' с · '+['1 банка','1 банка','2 банки','2 банки','1 банка','3 банки'][i],duration:2,motion:'Полёт',pose:[50,18],center:[0,-.06,0],radius:2.86}
 }}
}