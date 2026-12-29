const fs=require('fs')
let s=fs.readFileSync('view.js','utf8')
s=s.replace("if(D.houses[s])return (await get(s)).clone()\n let g=new T.Group()",`let g=D.houses[s]?(await get(s)).clone():new T.Group()
 if(s===1&&D.houses[s])for(let t of [-1,1]){let m=await model('40-1');m.name='Rear.Lime'+t;m.scale.set(1.37,.948,.038);m.position.set(t*12.6,0,-20.4);g.add(m)}`)
.replace('for(let e of D.shell[s]){let m=',"for(let e of D.shell[s]){if(D.houses[s]&&!e.key.startsWith('Ceil.'))continue;let m=")
.replace("m.scale.fromArray(e.scale);g.add(m)","m.scale.fromArray(e.scale);if(e.key.startsWith('Ceil.'))m.castShadow=false;g.add(m)")
.replace(/function geometry[\s\S]*?function contact/,`function landscape(){
 env=new T.Group();scene.add(env)
 let map=new T.TextureLoader().load('data:image/webp;base64,'+D.sky,()=>dirty=true);map.colorSpace=T.SRGBColorSpace
 let material=new T.MeshBasicMaterial({map,color:night?0x344c77:0xfff3e7})
 const W=[0,36,44,53.38][stage],L=[0,21,24,27.69][stage]
 for(let [x,z,r] of [[-1.42,-L-4,0],[-W/2-3,-L/2,half],[W/2+3,-L/2,-half]]){
 let m=new T.Mesh(new T.PlaneGeometry(34,19.1),material);m.position.set(x,5.6,z);m.rotation.y=r;m.name='vista';env.add(m)}
}
function contact`)
.replace('orbit([0,3.8,-13],0,.187,stage===3?24:21)','orbit([0,4,-13],0,.135,stage===3?29:24)')
.replace('Math.max(.378,.68/aspect)','Math.max(.378,(angle===0?(stage===3?.9:.81):.68)/aspect)')
.replace('setting.visible=walls',`setting.visible=walls
 for(let m of env.children)if(m.name==='vista')m.visible=walls&&alt<.52&&Math.abs(camera.position.x)<[0,18,22,26.69][stage]&&camera.position.z>-[0,21,24,27.69][stage]`)
.replace("let high=m.userData.layer==='roof'||m.name.startsWith('Ceil.')",`if(m.name.startsWith('Ceil.')){m.visible=alt<.52&&camera.position.y<9.96&&angle!==5;continue}
 let high=m.userData.layer==='roof'||m.name.startsWith('Slope.')`)
.replace('Entry|Front|Gable|Freight|Porch','Entry|Front|Gable|Freight|Porch|Garden')
fs.writeFileSync('view.js',s)
fs.writeFileSync('pack.mjs',fs.readFileSync('pack.mjs','utf8').replace("save('Интерьеры.html'", "data.sky=(await sharp('Valley.png').resize(1440).webp({quality:91}).toBuffer()).toString('base64')\nsave('Интерьеры.html'"))
