const fs=require('fs')
function patch(file,pairs){
 let s=fs.readFileSync(file,'utf8')
 for(let [a,b] of pairs){if(!s.includes(a))throw Error(a);s=s.replace(a,b)}
 fs.writeFileSync(file,s)
}
patch('build.mjs',[
["box(x,h-.83,z,1.02,1.45,1.06,wood)","box(x,h-1.11,z,1.02,1.37,1.06,wood)"],
["box(x,h-.4,z+.54,1.19,1.18,.26","box(x,h-1.29,z+.54,1.08,1.04,.26"],
["box(0,11.51,.49,1.13,1.06,.22","box(0,11.21,.61,1.13,1.06,.22"],
["bar(k*(ext+.14),10.57,0,top,.39,.66,.55","bar(k*(ext+.14),10.34,0,top-.48,.39,.61,.55"],
["3.55", "3.55"], 
["let reach=1.65+j*1.35","let reach=3.12+j*1.72"],
["box(0,19.05,-3.22,.64,.48,11.67","box(0,19.05,-4.06,.64,.48,13.43"],
["for(let k of sides)box(k*(R+.5),10.47,-D/2+s*.25,1.19,.74,.34,wal)",""],
["let vertical=h>w||m===plank","let vertical=h>w||m===plank"],
["if(mossy&&a/w<.29)col=grab(43,58,60,225,54,rep(a,10),v)","if(mossy&&a/w<.29)col=grab(43,58,60,225,54,rep(a,10),v)"],
["[86,162,210,252]","[86,162,210,252]"],
["[229,152,125,169]","[229,152,122,131]"],
["[85,50,194,88]","[85,50,194,153]"],
["else if(m==='glass')col=old?[132,148,150]:[165,199,211]","else if(m==='glass')col=f.section.includes('North')?[122,161,182]:[244,165+51*v,74+68*v]"],
["div(span[0],l,0,H,old?split:wall);div(q,span[1],0,H,old?(small?crack:split):wall)","div(span[0],l,0,H,old?(rear?crack:small?wall:split):wall);div(q,span[1],0,H,old?(small?split:rear?split:wall):wall)"],
["div(l,q,0,lo)","div(l,q,0,lo,small&&old?crack:wall)"],
["bar(0,11.48,0,top,.33","bar(0,11.48,0,top-.23,.33"],
["box(0,H-.38,0,w,.78,.9,wood)","box(0,H-.38,0,w,.78,.9,wood)"],
["let n=7,L=","let n=7,L="],
["a=u*w,b=v*h,dist","a=u*w,b=v*h,dist"],
["col=grab(40,71,850,249,129,rep(a,6),rep(b,4));lightness*=(t<.04?.69:1.04)*(old?.83:1.06)","col=grab(40,91,890,53,43,rep(a,2),rep(b,2));lightness*=(t<.05?.6:t<.13?1.18:1.06)*(old?.87:1.09)*(.97+.04*sin(floor(a/2)*56+floor(b/2)*33))"],
["'Gable.Pennant',3.51","'Gable.Pennant',3.51"],
["box(0,11.41,-D/2,R*2,.24,D,'ceiling')","box(0,11.41,-D/2,R*2,.24,D,'ceiling')"],
["let j=m.row","let j=m.row"],
["let x=-halfRoof","let x=-halfRoof"],
["box(0,19.05,-4.06,.64,.48,13.43,'ridge')","box(0,19.05,-4.06,.64,.48,13.43,'ridge')"],
["const atlas=2048",`// Exposed end-trim, raised verge, stepping stones and dark reveal
for(let s of sides){
 unit('Verge.'+s,2.77,[s*.85,.6,0],'roof')
 at(s*(R+1.09),0,-D/2,s*PI/2,()=>{
  for(let k of sides){
   bar(k*(ext+.12),10.61,0,top-.09,.02,.56,.4,wood)
   bar(k*(ext+.12),10.85,0,top+.16,.162,.13,.19,trim)
  }
 })
 bar(s*7.42,11.04,0,18.99,2.57,.51,.31,oak)
 bar(s*7.43,11.2,0,19.16,2.74,.092,.13,trim)
}
unit('Entry.Sill',1.14,[0,-.17,.23],'floor')
box(0,-.135,.24,7.36,.28,.52,rock)
if(old){
 unit('Slope.Splinters',1.02,[0,1.9,.97],'wear')
 at(0,H-.77,ext-D/2,0,()=>{
 for(let [X,Y] of [[-10.63,5.9],[13.17,3.98]]){
 let y=Y*slant/9
 box(X,y,-.4,2.95,3.93,.12,dark)
 for(let s of sides){
 bar(X+s*1.04,y-.54,X+s*.75,y+.81,-.22,.21,.17,wal)
 shape([[X+s*1.46,y-.76],[X+s*.62,y-.24],[X+s*1.38,y+.27]],.14,.18,'ridge')
 }
 }
 },tilt)
}
const atlas=2048`],
["let t=1","let t=1"]
].filter(([a,b])=>a!==b))
patch('show.js',[
['if(n>=5)cut=true','if(n===5)cut=true'],
['0,8.35,-10.7','0,index===2?11.8:8.65,-10.4'],
['(view===5?47:44):view===5?34:27.5','(view===5?48:51):view===5?35:32.7'],
['74:(view===2||view===4)?39:54','75:(view===2||view===4)?41:56'],
["if(selected)selected.userData.box.getCenter(target)","if(selected)selected.userData.box.getCenter(target)"],
["function start(){","function start(){"],
["focus+' · '+layers[index].children.find(o=>o.name===focus).geometry.index?.count/3+' треуг.'","focus+' · '+(docs[index].info.stats||docs[index].info.sections)[focus]+' треуг.'"],
["walk.position.set(0,5.25,-.6)","walk.position.set(0,5.23,-.83)"],
["if(n===5)cut=true;","if(n===5)cut=true;"],
["if(selected)selected.userData.box.getCenter(target)","if(selected)selected.userData.box.getCenter(target)"],
["let o=new T.Mesh(g,mat);","if(glass&&!name.startsWith('North')){mat.opacity=.47;mat.emissive.set(0xb46721);mat.emissiveIntensity=.62}\n let o=new T.Mesh(g,mat);"],
["let group=new T.Group()","let group=new T.Group()"],
["let o=new T.Mesh(g,mat);","if(pbr.metallicRoughnessTexture){let rm=textures[j.textures[pbr.metallicRoughnessTexture.index].source];rm.colorSpace=T.NoColorSpace;mat.roughnessMap=mat.metalnessMap=rm;mat.roughness=1;mat.metalness=1}\n let o=new T.Mesh(g,mat);"],
["if(location.protocol==='http:')fetch('/kits')","if(typeof kitData!=='undefined'&&kitData.length){for(let [n,data] of kitData.entries())if(data)await kit(bytes(data),n)}else if(location.protocol==='http:')fetch('/kits')"],
["const boxSize=new V()","const boxSize=new V()"]
])
patch('pack.cjs',[["'\\n'+read('show.js')","'\\nconst kitData='+JSON.stringify([1,2,3].map(n=>{let p='../InteriorKit/Interior-'+n+'.glb';return fs.existsSync(p)?b64(p):null}))+'\\n'+read('show.js')"]])
patch('template.html',[["position:relative;background:radial-gradient","position:relative;overflow:hidden;background:radial-gradient"]])
