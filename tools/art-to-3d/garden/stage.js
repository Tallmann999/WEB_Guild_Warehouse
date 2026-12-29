// Optional batch-specific scene. The generic viewer also works without this file.
const gardenSpecs=id=>data.models[id].spec
const deck=gardenSpecs('bed').surface*gardenSpecs('bed').scale
const wet={tint:gardenSpecs('soil').wetColor,rough:gardenSpecs('soil').wetRoughness}
function tableView(height,side=2.42){
 return (a,b,k)=>{
  const width=side*(Math.abs(Math.cos(a))+Math.abs(Math.sin(a)))
  return Math.max(2.15,width*1.14/k,(width*Math.abs(Math.sin(b))+height*.5*Math.abs(Math.cos(b)))*1.23)
 }
}
function duel(y=0,scale=1){
 // A brief flash helps read the leaf contact at game scale.
 const shard=new T.OctahedronGeometry(1),glint=new T.MeshBasicMaterial({color:0xffe083})
 owned.push(shard,glint)
 for(let i=0;i<8;i++){
   const k=i*Math.PI/4+.17
   const fx=new T.Mesh(shard,glint);group.add(fx)
   updates.push(t=>{
     const u=((t%1.2)-.76)/.215
     fx.visible=u>=0&&u<1
     if(!fx.visible)return
     fx.position.set((.056+.32*u)*Math.cos(k)*scale,y+(.52+(.06+.36*u)*Math.sin(k))*scale,.16*scale)
     fx.rotation.z=k
     fx.scale.set(.108,.027,.03).multiplyScalar(Math.sin(Math.PI*u)**.65*scale)
   })
 }
 for(const side of [-1,1]){
  const x=side*.948*scale
  place('weed',{at:[x,y-.004,0],turn:-side*6,mirror:side===1,scale,clip:'Fight',phase:side===1?.5:0})
  shadow(x,y+.008,0,1.42*scale,.9*scale)
 }
}
extensions.bed={label:'Рамка',build(){
 place('bed');shadow(0,-.013,0,8,7.6)
 return {name:'Грядка',desc:'Ореховые бортики и латунные уголки',pose:[-25,33],center:[0,.32,0],fit:tableView(.68)}
}}
extensions.soil={label:'Земля',options:['Сухая','Влажная'],title:'Состояние',build(i){
 place('soil',i?wet:{});shadow(0,-.01,0,6.6,6.6)
 return {name:'Вскопанная земля',desc:'Три борозды и лунка для посадки',pose:[-24,36],center:[0,.21,0],fit:tableView(.49,2)}
}}
extensions.weed={label:'Сорняк',options:['Покачивание','Поединок'],build(i){
 const s=gardenSpecs('weed')
 if(i)duel()
 else {place('weed',{clip:'Sway'});shadow(0,.01,0,1.48,.93)}
 return {name:i?'Спор за грядку':'Сорняк',desc:i?'Два экземпляра с разными фазами атаки':'Корни держатся за почву, листья пружинят',pose:i?[0,14]:[-19,12],
  center:[0,.68,0],duration:i?s.fightSeconds:s.swaySeconds,motion:i?'Поединок':'Покачивание',
  fit:(a,b,k)=>Math.max(1.02,(i?2.16:1.04)/k,i?1.12+1.23*Math.abs(Math.sin(a)*Math.sin(b)):1.02)}
}}
extensions.sprout={label:'Росток',options:['Рост','Без воды','После полива'],build(i){
 place('sprout',{clip:'Grow',sample:(t,l)=>i===1?0:i===2?l:t-.4})
 shadow(0,0,0,.95,.62)
 return {name:'Росток астры',desc:'Два листа и перламутровый бутон',pose:[-17,16],center:[0,.8,0],radius:1.03,duration:i?0:3.1,motion:'Рост'}
}}
function waterEffect(x,z){
 const geo=new T.IcosahedronGeometry(.07,1),mat=new T.MeshBasicMaterial({color:0x79eaff})
 owned.push(geo,mat)
 for(let i=0;i<12;i++){
  const drop=new T.Mesh(geo,mat);group.add(drop)
  updates.push(t=>{
   const f=(t-i*.045)/.58,theta=i*2.4
   drop.visible=f>0&&f<1
   drop.position.set(x+1.6*(1-f)+Math.sin(theta)*f*.63,deck+.36+(1-f)*(2.6+f*1.7),z+Math.cos(theta)*f*.62)
   drop.scale.set(.74,1.35,.74).multiplyScalar(Math.max(0,Math.sin(f*Math.PI))**.35)
  })
 }
}
const names=['Сорняки','Земля','Посев','Полив','Цветение']
const notes=['Два сорняка делят место на грядке','Почва готова к посадке','Ростки ждут первого полива','Листья поднимаются, бутоны растут','Три белые астры с янтарными планетами']
extensions.plot={label:'Вся грядка',first:true,reference:'../overviews/01-orbit.png',title:'Стадия грядки',options:names,
 build(i){
  const state=data.states[i],step=state.step
  place('bed');shadow(0,-.015,0,8.5,8.25,.95)
  const cfg={name:step===1?'Вскопано':names[i],desc:notes[i],center:[0,.83,0],pose:[-11,32],fit:tableView(2.05),duration:0}
  if(step===0){duel(deck,1.04);cfg.duration=gardenSpecs('weed').fightSeconds;cfg.motion='Поединок'}
  if(step===1||step===4||step===2){
    const soil=place('soil',{at:[0,deck-.044,0],...(step===2?wet:{})})
    cfg.center=[0,.58,0]
    if(step===2) {
     waterEffect(.22,0)
     const mat=soil.children[0].getObjectByProperty('isMesh',true).material
     const white=new T.Color(0xffffff),dark=new T.Color(wet.tint)
     updates.push(t=>{const f=T.MathUtils.smoothstep(t,.34,1);mat.color.lerpColors(white,dark,f);mat.roughness=.89+f*(wet.roughness-.89)})
    }
  }
  if(step===2||step===4||step===3){
    cfg.center=[0,1,0]
    for(const [x,z,f,angle,delay] of [[0,-.61,1.06,1,0],[-1.11,.86,.78,-17,.16],[1.11,.88,.86,13,.08]]){
     if(step===3){
      place(state.existingModel,{at:[x,deck,z],scale:.498*f,turn:angle,clip:'Solar_breeze',phase:delay})
      cfg.duration=6;cfg.motion='Цветение'
     }else{
      place('sprout',{at:[x,.76,z],scale:f,turn:angle,clip:'Grow',sample:t=>step===4?0:t-.53-delay})
      if(step===2){cfg.duration=3.6;cfg.motion='Полив'}
     }
     shadow(x,step===3?deck+.008:.907,z,1.72*f,1.15*f,.59)
    }
  }
  return cfg
 }
}