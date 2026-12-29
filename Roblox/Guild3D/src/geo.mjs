export class Geo{
 constructor(name='Valley',x=0,y=0,z=0,rx=0,ry=0,rz=0){Object.assign(this,{name,x,y,z,rx,ry,rz,children:[]})}
 group(...args){const g=new Geo(...args);this.children.push(g);return g}
 add(shape,name,x,y,z,w,h,d,color,mat='SmoothPlastic',rx=0,ry=0,rz=0,collide=false,transparency=0){
  color=String(color).replace('#','')
  if(![x,y,z,w,h,d,rx,ry,rz,transparency].every(Number.isFinite)||Math.min(w,h,d)<=0||!/^[a-f0-9]{6}$/i.test(color))throw new Error(JSON.stringify({name,x,y,z,w,h,d,color,mat,rx,ry,rz}))
  let part={shape,name,x,y,z,w,h,d,color,mat,rx,ry,rz,collide,transparency};this.children.push(part);return part
 }
 box(...args){return this.add('box',...args)} cyl(...args){return this.add('cyl',...args)}
 ball(...args){return this.add('ball',...args)} wedge(...args){return this.add('wedge',...args)}
}
export const oak='794A32',wal='482E24',edge='593B2C',light='986240',old='B88A49',gold='DDB268',cloth='153E46',stone='9C968B',ash='CFC3AC',iron='373F49',ink='17282E',ink2='20272F',pearl='F2DFBC',mint='9AFBD4',slate='404D64'
export function line(g,n,x1,y1,x2,y2,z,b,d,col=wal,mat='Wood'){
 const dx=x2-x1,dy=y2-y1
 return g.box(n,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(dx,dy)+b*.15,b,d,col,mat,0,0,Math.atan2(dy,dx)*180/Math.PI)
}
export function ring(g,n,x,y,z,r,w,d,col=old,mat='Metal',steps=14,from=0,to=Math.PI*2,ratio=1){
 const xy=t=>[x+Math.cos(t)*r,y+Math.sin(t)*r*ratio]
 for(let i=0;i<steps;i++){
 const a=from+(to-from)*i/steps,b=from+(to-from)*(i+1)/steps
 line(g,n,...xy(a),...xy(b),z,w,d,col,mat)
 }}
export function eye(g,x,y,z,s,c=gold){
 for(let side of [-1,1]){
 for(let sign of [-1,1])line(g,'Lid',x,y+side*.27*s,x+sign*.5*s,y,z,.075*s,.04*s,c,'Metal')
 g.wedge('Star',x,y+side*.405*s,z,.108*s,.34*s,.056*s,c,'Metal',0,90,side==1?0:180)
 }
 g.ball('Pupil',x,y,z,.175*s,.48*s,.095*s,c,'Metal')
}
export function banner(g,x,y,z,w,h){
 g.box('Felt',x,y,z,w,h,.12,cloth,'Fabric')
 for(let side of [-1,1])g.box('Braid',x+side*(w*.5-.09),y,z+.077,.075,h,.05,old,'Fabric')
 g.cyl('Rod',x,y+h*.5,z,w+.75,.18,.18,old,'Metal')
 for(let side of [-1,1])g.ball('RodEnd',x+side*(w/2+.39),y+h/2,z,.24,.31,.31,gold,'Metal')
 eye(g,x,y+.09*h,z+.095,w*.76)
 for(let s of [-1,1])line(g,'Chevron',x,y-h*.28,x+s*w*.49,y-h*.46,z+.085,.08,.04,gold,'Fabric')
}
export function lamp(g,x,y,z,s=1){
 g.cyl('LampGlass',x,y,z,s*1.25,s*.76,s*.76,'FFCB79','Neon',0,0,90)
 for(let side of [-1,1]){
 g.cyl('Bronze',x,y+side*s*.63,z,.16*s,.96*s,.96,edge,'Metal',0,0,90)
 for(let t of [-1,1])g.box('Grille',x+s*.28*side,y,z+t*s*.28,.064*s,1.3*s,.064*s,old,'Metal')
 }
 g.ball('Cap',x,y+s*.77,z,s*.86,s*.42,s*.86,old,'Metal')
 g.ball('Finial',x,y+s*1.02,z,s*.2,s*.28,s*.2,wal,'Metal')
}
export function boxframe(g,x,y,z,w,h,d,wood=oak,trim=wal,collision=true){
 g.box('Cabinet',x,y,z,w,h,d,wood,'WoodPlanks',0,0,0,collision)
 for(let j of [-1,1]){
 g.box('Lip',x,y+j*h*.45,z,w+.15,.15,d+.16,trim,'Wood')
 for(let k of [-1,1])g.box('Post',x+j*(w/2-.13),y,z+k*d*.5,.23,h,.11,trim,'Wood')
 }
}
export function tpl(g,name,fn){let a=g.group(name);fn(a);return a}
