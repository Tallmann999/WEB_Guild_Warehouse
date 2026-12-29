import {PNG} from './geometry.mjs'
import fs from 'node:fs'
const {min,max,sin,abs,pow,round,floor,cos,PI}=Math,cl=x=>max(0,min(1,x))
const maps={},sheets={}
function tex(n,src,x,y,w,h,scale=1){maps[n]={src,x:x%150,y:y%434,w,h,scale}}
// Coordinates measured in QA/detail.png, the first 375 source pixels of each sheet at 40%.
tex('oak',26,24,193,96,7);tex('end',26,29,216,25,18);tex('worn',26,27,64,104,10)
tex('stain',41,164,809+400,90,27);tex('dark',27,178,225,96,12,.84)
tex('rim',26,22,187+16,107,6);tex('beam',39,980,752,21,68)
tex('oldFace',26,22,84,127,29);tex('plainFace',26,22,214,127,24);tex('facing',26,23,344,126,28)
tex('teal',27,188,340,86,35);tex('pad',27,163,327,131,60)
tex('oldPad',27,184,68,85,10);tex('felt',35,329,763,82,57)
tex('grain',28,333,391,88,12);tex('brass',46,511,1199,28,44);tex('pull',54,917,1072,111,53)
tex('tack',46,482,1184,82,83);tex('patina',36,518,483,12,10)
tex('journal',29,471,45,43,38);tex('paper',29,533,46,40,37);tex('pages',29,477,85,35,10)
tex('ink',29,475,48,38,31);tex('woven',29,487,376,17,26);tex('eye',29,499,351,49,39)
tex('leather',31,817,21,13,22);tex('steel',31,816,65,14,30);tex('parcel',30,634,82,31,34)
tex('twine',30,678,77,5,39,1.3);tex('scroll',30,619,211,42,30)
tex('leaf',30,670,359,9,10,1.25);tex('cap',31,824,181,20,19);tex('stem',31,810,232,25,21)
tex('blue',31,814,342,17,47,1.2);tex('ice',31,807,348,8,27,1.4)
tex('book',32,924,329,109,23);tex('book2',32,925,362,105,19);tex('seats',33,52,462,45,42)
tex('pillow',33,30,606,88,88);tex('clock',34,193,475,66,66)
tex('rug',35,313,751,119,84);tex('runner',35,345,592,56,117)
tex('flag',36,498,600,57,116);tex('board',36,462,771,131,58)
tex('fern',37,660,475,11,8);tex('plant',37,666,605,21,24,1.2)
tex('clay',37,662,661,31,29);tex('redClay',38,807,475,17,21)
tex('potion',38,802,658,43,25,1.3);tex('amber',38,803,804,38,27)
tex('damage',40,50,896,66,59);tex('plaster',40,51,1042,60,54)
tex('tile',40,34,1211,63,61);tex('floor',40,69,1211,28,27)
tex('crumb',41,195,1071,17,12);tex('stone',47,630,1193,76,15)
tex('crate',44,340,911,81,68);tex('honey',46,516,942,20,17);tex('wax',46,506,1060,30,33)
tex('fire',46,518,1040,8,9,1.45);tex('seal',53,770,1177,96,99);tex('iron',44,358,1057,32,5)
tex('lamp',36,516,507,21,34,1.4);tex('darkwood',32,966,62,20,12)
tex('copper',34,197,840,50,8);tex('rock',54,961,1212,31,30)
const solids={black:0x261815,ivory:0xffe6b7,gold:0xe4a337,rope:0xb9844b,amberLight:0xffcf5a,white:0xeee7d9,trim:0xc29550,bronze:0x754622,sky:0xb4d8ec}
const accent=new Set('oldFace plainFace facing pad eye journal paper pull book book2 pillow clock rug runner flag board damage tile crate seal tack'.split(' '))
function raw(name,u,v){
 if(solids[name]){let value=solids[name];return [value>>16,(value>>8)&255,value&255]}
 let e=maps[name];if(!e)throw Error('missing swatch '+name)
 let img=sheets[e.src]??=PNG.sync.read(fs.readFileSync('../InteriorStudy/Atlas/sheets/'+e.src+'.png'))
 let x=(e.x+cl(u)*e.w)*2.5,y=(e.y+cl(v)*e.h)*2.5,i=4*(floor(y)*img.width+floor(x)),s=img.width*4,r=x-floor(x),t=y-floor(y),b=img.data
 return [0,1,2].map(c=>((b[i+c]*(1-r)+b[i+c+4]*r)*(1-t)+(b[i+c+s]*(1-r)+b[i+c+s+4]*r)*t)*e.scale)
}
function value(m,u,v,w,h){
 if(m==='ripped'){
 let a=raw('teal',u,v),x=329+u*92,y=449+v*119,i=4*(floor(y%434*2.5)*1448+floor(x%150*2.5)),b=sheets[35]??=PNG.sync.read(fs.readFileSync('../InteriorStudy/Atlas/sheets/35.png'))
 return b.data[i]>210?a:[...b.data.slice(i,i+3)]
 }
 if(m==='sack'&&abs(u-.5)<.087&&v>.324&&v<.747)return raw('eye',(u-.413)/.174,(v-.324)/.423)
 if(m==='sack')m='woven'
 if(m==='flag'&&v>.8&&abs(u-.5)<.5-(v-.8)*2.5)return raw('teal',u,v)
 if(m==='oldPad'){let base=raw('teal',u,v),a=raw('oldPad',u,v);return a.map((q,i)=>min(190,.75*q+.23*base[i]))}
 if(!accent.has(m)&&!solids[m]&&maps[m].w>maps[m].h*1.6&&w<h*.85)[u,v]=[v,1-u]
 if(m==='darkwood'&&w>5&&h>4){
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
 let col=raw(m,u,v)
 return col
}
function pack(parts,n,scale){
 let p=parts.map((a,i)=>({i,w:max(4,round(a.w*scale))+6,h:max(4,round(a.h*scale))+6})).sort((a,b)=>b.h-a.h||b.w-a.w)
 let lines=[]
 for(let a of p){
 let l=lines.find(l=>l.h>=a.h&&l.x+a.w<=n)
 if(!l){let y=lines.length?lines.at(-1).y+lines.at(-1).h:0;if(a.w>n||y+a.h>n)return null;l={x:0,y,h:a.h};lines.push(l)}
 a.x=l.x+3;a.y=l.y+3;l.x+=a.w;a.w-=6;a.h-=6
 }
 return p.sort((a,b)=>a.i-b.i)
}
export function bake(o){
 let n=o.tex,low=0,high=n*6,res
 for(let i=0;i<19;i++){let q=(low+high)/2,a=pack(o.parts,n,q);if(a){res=a;low=q}else high=q}
 if(!res)throw Error(o.name+' pack')
 let base=new PNG({width:n,height:n}),orm=new PNG({width:n,height:n})
 base.data.fill(42);orm.data.fill(0)
 for(let p=3;p<base.data.length;p+=4)base.data[p]=orm.data[p]=255
 let xyz=[],ns=[],uv=[],ix=[],svg=''
 for(let [i,a] of o.parts.entries()){
 let {x,y,w,h}=res[i],m=a.m
 let metal=/^(brass|tack|pull|gold|copper|iron|steel|bronze|patina)$/.test(m),gloss=/^(amber|potion|blue|ice|seal|cap|lamp)$/.test(m)
 for(let j=-3;j<h+3;j++)for(let k=-3;k<w+3;k++){
 let u=cl((k+.5)/w),v=cl((j+.5)/h),edge=min(u*w,v*h,(1-u)*w,(1-v)*h),t=(x+k+(y+j)*n)*4
 let color=value(m,u,v,a.w,a.h),light=1
 if(a.xyz.length===4&&!accent.has(m)&&edge<2.2)light=(edge<.85?1.13:.94)
 if(metal)light*=.92+.19*cos((u+v*.45)*9)
 if(m==='cap'||m==='sack'||m==='potion'||m==='amber')light*=.84+.16*sin(v*PI)+.07*cos(u*34)
 for(let c=0;c<3;c++)base.data[t+c]=min(255,round(color[c]*light))
 orm.data[t]=255;orm.data[t+1]=metal?95:gloss?76:180;orm.data[t+2]=metal?152:0
 }
 let off=xyz.length/3,local=a.uv.map(([u,v])=>[x+.5+u*(w-1),y+.5+v*(h-1)])
 for(let p of a.xyz)xyz.push(...p.toArray())
 for(let p of a.ns)ns.push(...p.toArray())
 for(let [u,v]of local)uv.push(u/n,v/n)
 ix.push(...a.idx.map(i=>off+i))
 for(let i=0;i<a.idx.length;i+=3)svg+='M'+a.idx.slice(i,i+3).map(i=>local[i].map(x=>x.toFixed(2)).join(',')).join('L')+'Z'
 }
 o.geo={xyz,ns,uv,ix};o.base=base;o.orm=orm;o.islands=res.length
 fs.writeFileSync('Textures/'+o.name+'.png',PNG.sync.write(base))
 fs.writeFileSync('Textures/'+o.name+'-MR.png',PNG.sync.write(orm))
 fs.writeFileSync('UV/'+o.name+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 '+n+' '+n+'"><rect width="100%" height="100%" fill="#132325"/><path d="'+svg+'" fill="#214846" stroke="#90eed5" stroke-width="'+n/1400+'"/></svg>')
}
