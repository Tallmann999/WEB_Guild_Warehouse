let fs=require('fs')
function fix(f,a,b){let s=fs.readFileSync(f,'utf8');if(!s.includes(a))throw Error(a);fs.writeFileSync(f,s.replace(a,b))}
fix('bake.mjs',` let i=4*(floor((e.y+cl(v)*e.h)*2.5)*img.width+floor((e.x+cl(u)*e.w)*2.5))
 return [img.data[i]*e.scale,img.data[i+1]*e.scale,img.data[i+2]*e.scale]`,` let x=(e.x+cl(u)*e.w)*2.5,y=(e.y+cl(v)*e.h)*2.5,i=4*(floor(y)*img.width+floor(x)),s=img.width*4,r=x-floor(x),t=y-floor(y),b=img.data
 return [0,1,2].map(c=>((b[i+c]*(1-r)+b[i+c+4]*r)*(1-t)+(b[i+c+s]*(1-r)+b[i+c+s+4]*r)*t)*e.scale)`)
fix('bake.mjs',' let col=raw(m,u,v)',` if(m==='darkwood'&&w>5&&h>4){
 let k=u*11,f=k-floor(k),q=raw('oak',v,.48*f+.25+.15*sin(floor(k)*7))
 let tone=.46+.034*cos(floor(k)*93)+.036*sin(f*24+1.66*sin(v*5))+ .02*sin(f*75+v*5)
 return q.map(r=>r*(f<.035?.24:f>.96?.67:tone))
 }
 if(m==='leaf'){let q=raw(m,u,v);return [q[0]*.58,q[1]*.72,q[2]*.74]}
 if(m==='oak'||m==='worn'||m==='rim'){
 let k=v*max(1,round(min(w,h)/.78)),f=k-floor(k),q=raw(m,u,f)
 let tone=.92+.05*sin(89*f+3*sin(u*6+cos(f*11)))+.024*cos(26*u+f*128)
 return q.map(r=>r*((k>1&&f<.035)?.62:tone))
 }
 let col=raw(m,u,v)`)
fix('objects.mjs', "old?'oldFace':'end'", "old?'stain':'end'")
fix('layout.mjs',"11.167,3.998","11.167,3.943")
fix('layout.mjs',"10.675,3.1,-13.18,.1","10.675,3.1,-13.18,-.99")
fix('view.js',"if(s===1&&D.houses[s])",`if(D.houses[s])for(let t of [-1,1]){let m=await model('39-3');m.name='Rear.Trim'+t;m.scale.set(.81,1,.65);m.position.set(t*7.85,0,-[0,21,24][s]+.69);g.add(m)}
 if(s===1&&D.houses[s])`)
fix('view.js',"[-1.42,-L-4,0],[-W/2-3,-L/2,half],[W/2+3,-L/2,-half]","[-1.42,-L-4,0],...stage===3?[]:[[-W/2-3,-L/2,half]]")

