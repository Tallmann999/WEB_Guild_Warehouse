const fs=require('fs')
let s=fs.readFileSync('view.js','utf8')
s=s.replace("if(e.key.startsWith('Ceil.'))m.castShadow=false;g.add(m)",`if(e.key.startsWith('Ceil.')){
 m.castShadow=false
 if(s===3&&e.key.endsWith('.0')){let cap=m.clone();cap.position.z+=27.69/4;g.add(cap)}
 }
 if(s===3&&/^(Rear|Side)/.test(e.key))m.scale.y*=1.04
 if(s===3&&e.key==='High')m.scale.y*=1.63
 g.add(m)`)
.replace("stage===3?29:24","stage===3?24.2:24").replace("stage===3?.9:.81","stage===3?.965:.81")
.replace("if(!obj){for(let node","if(!obj){for(let node")
.replace("$('#room').classList",`$('#assemble').hidden=obj;$('#assemble').textContent=stage===3?'Вернуть I':'Улучшить →';$('#room').classList`)
.replace("'Вращение мышью · Колесо или щипок для масштаба · '","(angle===3?'Нажмите на ящик, чтобы выдвинуть или убрать его · ':'Вращение мышью · Колесо или щипок для масштаба · ')")
.replace("let id=++ticket,info", "intro=null;opened='';$('#assemble').disabled=false;let id=++ticket,info")
.replace("if(particles&&t","tick(t);if(particles&&t")
.replace('nav();requestAnimationFrame(run)',fs.readFileSync('motion.js','utf8')+'\nnav();requestAnimationFrame(run)')
fs.writeFileSync('view.js',s)
fs.writeFileSync('layout.html',fs.readFileSync('layout.html','utf8').replace('<button id="walls">','<button id="assemble">Улучшить →</button><button id="walls">'))

