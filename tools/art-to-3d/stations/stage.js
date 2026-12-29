// Presentation only. All props come from the same GLB payloads as the single-object views.
const info={
 well:['Колодец','Струя, брызги и три волны · цикл 2,4 с',[22,30]],
 market:['Лавка мёда','Красный шатёр · три банки на двух полках',[-19,17]],
 workshop:['Мастерская','Модуль улучшений · коллектор на задней стенке',[22,20]],
 nursery:['Лавка семян','Стеклянный купол и цветущая галерея',[-17,20]],
 jar:['Банка мёда','Прозрачное стекло и янтарное наполнение',[18,15]],
 seeds:['Мешочек семян','Льняной мешочек с нашивкой',[15,16]]
}
for(const [id,[label,desc,pose]] of Object.entries(info)){
 const item=generic(id)
 extensions[id]={label,first:id==='well',build(){
   const base=item.build(0)
   return {...base,desc,pose,radius:base.radius*.985,motion:base.duration?'Поток':undefined}
 }}
}
extensions.square={
 label:'Вся площадь',reference:'../overviews/01-orbit.png',
 build(){
  for(const [id,x] of [['market',-5.45],['workshop',0],['nursery',5.45]]){
   place(id,{at:[x,0,-1.7]})
   shadow(x,-.03,-1.42,7.3,7.3)
  }
  place('well',{at:[0,0,5.45],clip:'Flow'})
  shadow(0,-.018,5.45,3.7,3.7)
  for(const [id,x] of [['jar',-5.9],['seeds',5.88]]){
   place(id,{at:[x,0,2.25],turn:x*-4})
   shadow(x,-.015,2.25,1.58,1.4)
  }
  return {name:'Торговая площадь',desc:'Шесть моделей вместе · пробная расстановка',pose:[-5,30],center:[0,2.2,.65],
   duration:records.well.animations[0].duration,motion:'Поток',
   fit(a,b,k){
    const x=8.65,z=6.1,c=Math.abs(Math.cos(a)),d=Math.abs(Math.sin(a))
    return Math.max((x*c+z*d)/k,3.45*Math.cos(b)+(x*d+z*c)*Math.abs(Math.sin(b)))
   }}
 }
}