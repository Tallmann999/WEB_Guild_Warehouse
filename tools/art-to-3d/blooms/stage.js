// The comparison rows stay apart at every angle, including straight down.
function gallery(object,i,xStep,yStep,center,contact){
 updates.push(()=>{
  const a=yaw*D,b=elev*D
  const x=(i%3-1)*xStep,y=(i<3?1:-1)*yStep
  object.position.set(x*Math.cos(a)-y*Math.sin(a)*Math.sin(b),center+y*Math.cos(b),-x*Math.sin(a)-y*Math.cos(a)*Math.sin(b))
  if(contact){contact.position.copy(object.position);contact.position.y-=.01}
 })
}
const daisy='art/orbit-pair/flower.glb'
const blooms=[daisy,...Object.keys(data.models)]
extensions.series={first:true,label:'Все цветы',reference:'../overviews/01-orbit.png',build(){
 for(const [i,id] of blooms.entries()){
  const flower=place(id,{clip:'Solar_breeze',phase:i*.13})
  shadow(0,-.01,0,4.6,3.8)
  gallery(flower,i,4.51,2.18,0,shadows.at(-1))
 }
 return {name:'Цветник',desc:'Шесть сортов · порядок открытия семян',center:[0,1.66,0],motion:'Ветер',duration:6,pose:[0,46],fit:(a,b,k)=>Math.max(7.21/k,5.22)}
}}
for(const [i,id] of blooms.entries()){
 const label=['Ромашка','Мак','Лаванда','Василёк','Подсолнух','Пион'][i]
 extensions[i?id:'daisy']={label,reference:'../orbit-pair/flower.png',build(){
  place(id,{clip:'Solar_breeze'})
  shadow(0,-.01,0,4.6,4)
  return {name:label,desc:i?'Семена · нужно заказов '+[0,1,2,4,8,12][i]+' · '+[0,2,4,7,10,15][i]+' мон.':'Белая астра · бесплатные семена',duration:6,motion:'Ветер',center:records[id].center.toArray(),radius:2.6,pose:[15,30]}
 }}
}