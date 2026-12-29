const fs=require('fs')
let s=fs.readFileSync('show.js','utf8')
s=s.replace("scene.add(group);group.visible=false;", "if(interior&&i===2)group.position.y=.8/13;scene.add(group);group.visible=false;")
s=s.replace("if((focus&&o.name!==focus)",`// The original hall bundles floor, pillars and old counters. Keep its floor,
 // and the nine end fittings in interior, only when previewing the new kit.
 if(n===2&&(o.name==='hall'||o.name==='interior')){
  const geom=o.geometry
  if(k?.visible&&o.name==='hall')geom.setDrawRange(0,12*3)
  else if(k?.visible)geom.setDrawRange(geom.attributes.position.count-108*3,108*3)
  else geom.setDrawRange(0,Infinity)
 }
 if((focus&&o.name!==focus)`).replace("o.name==='Gable.Sign'))||(n===2&&o.name==='interior'&&k?.visible)","o.name==='Gable.Sign'||o.name==='Slope.Splinters'||(n===2&&o.name==='interior'&&k?.visible)))")
s=s.replace('if(d.wire){d.wire.visible=lines;', "if(d.wire){d.wire.visible=lines&&o.geometry.drawRange.count===Infinity;")
s=s.replace("let burst=null","let burst=null")
s=s.replace("if(k)k.visible=g.visible", "if(k)k.visible=g.visible")
s=s.replace("$('#kit').hidden=!kits[n]","$('#kit').hidden=!kits[n];$('#kit').title=n===2?'Включить новую обстановку или вернуть исходный зал':'Показать или скрыть предметы'")
s=s.replace("$('#stats').textContent=docs[n].info.triangles","$('#stats').textContent=docs[n].info.triangles").replace("+' секций'","+' секций · GLB'")
fs.writeFileSync('show.js',s)

