'use strict'
const {tau,rot,sum,lerp,shade,ramp,curve,mix}=require('../lib/mesh.cjs')
const {hypot,cos,sin,abs}=Math
module.exports=function nursery(ctx){
 const {g,s,src,v,paint}=ctx,{patch,polar,lathe,disk,ball,box,badge}=require('./shapes.cjs')(ctx)
 const {radius:R,domeY:H,apex:P}=s
 const glow=c=>shade(c,.42*ramp(c[0]-c[2],60,160))
 paint('conservatory',[9,9,1006,264],(u,t)=>{
  const a=(u-.5)*tau
  if(abs(a)<.528)return src(227+R*sin(a),291+178*t)
  const k=(u*12)%1
  return src(631+71*k,291+178*t)
 },.44,.02,glow)
 // Resample the glass between the radial braces on the overhead view.
 paint('pane',[10,295,1002,189],(u,t)=>{
  const a=((u*12)%1)*.41+.34,r=52+80*t
  const p=src(627+sin(a)*r,814-cos(a)*r)
  return lerp(p,[15,116,193],.15)
 },.28,.08,c=>shade(c,.16))
 patch('badge',[8,501,292,292],[167,213,118,98],.47,.05,c=>shade(c,c[1]>145?.37:0))
 patch('gold',[323,503,188,104],[189,138,76,15],.4,.17)
 patch('rib',[530,503,153,79],[608,689,14,55],.41,.2)
 patch('frame',[700,500,304,87],[188,147,73,11],.43,.2)
 patch('light',[751,606,116,116],[215,100,24,24],.29,.1,c=>shade(c,.85))
 patch('pot',[319,630,178,132],[88,439,47,29],.65)
 patch('bottom',[707,740,290,271],[885,699,272,259],.62,.12)
 patch('step',[13,817,282,171],[170,466,114,12],.81)
 patch('trim',[324,803,177,106],[189,141,74,7],.4,.18)
 paint('leaf',[516,621,181,212],(u,t)=>lerp([31,57,9],[147,194,30],.15+.35*sin(Math.PI*u)+.36*(1-t)+.3*ramp(abs(u-.5),.11,.01)),.67)
 paint('pink',[531,852,147,147],(u,t)=>lerp([217,29,116],[255,161,205],1-t),.54,0,c=>shade(c,.27))
 g.section('Gallery')
 lathe('conservatory',48,[[0,R,1],[9,R,.98],[H-20,R,0]])
 disk('bottom',48,0,R,false)
 lathe('frame',36,[[H-24,R-1],[H-20,R+4],[H-5,R+6],[H+1,R+1]])
 for(const h of [H-22,H-2])lathe('trim',36,[[h-3,R+7],[h+3,R+7]])
 for(let i=0;i<2;i++)box('step',[0,9+i*16,167-i*10],[126-11*i,17,68-13*i])
 g.section('Greenhouse')
 const rows=[[H,R,1],[H+42,R-12,.86],[H+76,R-38,.55],[P-12,78,.28],[P,38,0]]
 lathe('pane',36,rows)
 for(let k=0;k<12;k++){
  const a=tau*(k+.5)/12
  g.grid(2,4,(u,t,i,j)=>{
   const [y,r]=rows[j],b=(u-.5)*8/r
   return v(polar(a+b,r+1.6+2*sin(u*Math.PI),y+1+2*sin(u*Math.PI)),'trim',t,1-u)
  })
 }
 lathe('frame',16,[[P-4,43],[P+12,43]])
 lathe('trim',16,[[P+9,47],[P+15,47],[P+20,29]])
 disk('gold',16,P+20,29)
 ball('light',10,3,[0,P+32,0],17)
 badge('badge','gold',[0,H+13,R+6],59,32,28)
 g.section('Vines')
 // Each folded blade has a ridge and a point. Anchor the blade at the stem.
 function leaf(at,angle,l,w,droop){
  const pt=(x,y,z,u,t)=>v(sum(at,rot([x,y,z],0,angle)),'leaf',u,t)
  const a=pt(0,0,0,.5,1),b=pt(-w,12,l*.4,0,.56),c=pt(0,19,l*.45,.5,.5)
  const d=pt(w,12,l*.4,1,.56),e=pt(0,droop,l,.5,0)
  g.tri(a,b,c);g.tri(a,c,d);g.tri(c,b,e);g.tri(d,c,e)
  const h=pt(0,6,l*.48,.5,.45)
  g.tri(a,h,b);g.tri(a,d,h);g.tri(h,e,b);g.tri(d,e,h)
 }
 function blossom(at,angle){
  for(let i=0;i<5;i++){
   const a=tau*i/5
   const p=sum(at,rot([sin(a)*8,cos(a)*8,0],-36,angle))
   ball('pink',4,1,p,[7,7,6])
  }
  ball('light',4,1,sum(at,rot([0,5,6],0,angle)),6)
 }
 for(let i=1;i<10;i++){
  const a=tau*i/10,at=polar(a,146,H-3)
  for(let j=-2;j<=2;j++)leaf(at,i*36+j*33,39,14,(j%2===0?-21:-4))
  if(i%2!==0)blossom(polar(a,165,H+15),36*i)
 }
 for(const d of [-1,1]){
  const at=[d*114,0,127]
  lathe('pot',10,[[0,14],[7,22],[31,28],[35,31],[41,31]],{at})
  disk('pot',10,0,14,false,{at});disk('pot',10,41,31,true,{at})
  for(let j=0;j<9;j++)leaf(sum(at,[0,41,0]),j*40,44,18,j%2?-3:10)
  blossom(sum(at,[0,69,7]),0)
 }
}