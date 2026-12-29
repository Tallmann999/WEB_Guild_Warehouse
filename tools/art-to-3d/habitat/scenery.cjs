'use strict'
const {sin,cos,hypot,sqrt,min,max,abs,PI,pow}=Math
const {tau,rot,sum,lerp,shade,ramp,curve,mix,clamp}=require('../lib/mesh.cjs')
const shapes=require('../stations/shapes.cjs')

// Coordinates are measured in the original square frame, before the 1024px import.
module.exports=ctx=>{
 const {s,m,g,v,src,paint}=ctx
 const {patch,polar,lathe,disk,ball,box,wrap}=shapes(ctx)
 const gold=c=>shade(c,.52*ramp(c[0],162,246)*ramp(c[1],94,199))
 if(s.id==='lamp'){
  // Indexed from top to bottom. Sample inwards to avoid the backdrop at grazing angles.
  const profile=[[85,7],[90,16],[101,19],[109,16],[113,30],[141,67],[174,94],[177,101],[185,103],[199,102],[210,81],[220,77],[242,86],[267,88],[290,78],[316,60],[320,59],[324,62],[342,61],[352,43],[423,44],[438,50],[445,65],[459,66],[463,88],[476,96],[483,97],[488,106],[523,109],[530,101]]
  const rows=profile.map(([y,r])=>[(y-85)/445,y,r*.92])
  wrap('lamp',[8,8,1008,720],rows,224,627,.48,.21,(c,u,t)=>shade(gold(c),ramp(t,.255,.32)*ramp(t,.55,.49)*1.8))
  patch('base',[8,744,270,270],[897,772,252,252],.65,.23)
  g.section('Brass and luminous glass')
  lathe('lamp',s.sides,profile.map(([y,r])=>[530-y,r,(y-85)/445]).reverse())
  disk('base',s.sides,0,101,false)
  disk('lamp',s.sides,445,7,true)
 }else if(s.id==='fence'){
  patch('timber',[8,8,288,530],[68,283,20,146],.57)
  patch('foot',[312,8,300,196],[60,434,60,21],.4,.34)
  patch('cap',[312,220,300,226],[66,226,48,37],.39,.38)
  patch('nail',[631,8,378,372],[90,295,26,27],.47,.31)
  paint('beam',[8,560,1008,446],(u,t)=>src(126+245*u,305+36*t-s.sag*(2*u-1)**2),.53)
  // 8 vertices make chamfered square wooden posts.
  for(const sign of [-1,1]){
   const x=sign*s.postOffset
   const post={at:[x,0,0],phase:PI/8}
   post.bend=([x,y,z],a)=>[x/max(abs(sin(a)),abs(cos(a))),y,z/max(abs(sin(a)),abs(cos(a)))]
   g.section('Post')
   lathe('timber',8,[[18,29],[196,29]],post)
   lathe('foot',8,[[0,32],[5,37],[21,37],[26,31]],post)
   disk('foot',8,0,32/cos(PI/8),false,{at:[x,0,0],phase:PI/8})
   lathe('foot',8,[[176,31],[180,33],[193,33],[196,29]],post)
   g.section('Finial')
   lathe('cap',8,[[195,29],[205,34],[220,34],[244,6]],post)
   disk('cap',8,244,6/cos(PI/8),true,{at:[x,0,0],phase:PI/8})
   for(const y of [92,149])box('nail',[x-sign*13,y,31],[32,33,12])
  }
  g.section('Curved rails')
  for(const y of [70,127]){
   const half=s.postOffset-25
   const yz=[[18,-16],[20,-12],[20,12],[18,16],[-18,16],[-20,12],[-20,-12],[-18,-16],[18,-16]]
   g.grid(7,8,(u,t,i,j)=>{
    const [dy,z]=yz[j]
    return v([(u*2-1)*half,y+dy+s.sag*(2*u-1)**2,z],'beam',u,.5-dy/44+z*.0025)
   },true)
  }
 }else if(s.id==='crystal'){
  // Each panel follows an actual facet in the reference, with bright edges.
  paint('gem',[8,8,704,584],(u,t)=>{
   const b=ramp(abs(u-.5),.44,.5)
   const top=t<.31
   const c=top?src(218+(u-.5)*57*max(.1,t/.31),132+t*308):
     src(203+39*u,225+(t-.31)*241+19*u)
   return lerp(c,[251,224,255],.76*b)
  },.3,.16,c=>shade(c,.47))
  patch('rock',[8,614,1008,395],[178,446,111,34],.81)
  g.section('Basalt')
  ball('rock',9,3,[0,41,0],[147,41,114])
  for(let j=0;j<8;j++){
   const a=j*tau/8
   ball('rock',6,2,polar(a,94,37,77),[59,38+j%3*8,50],0,[0,45*j,0])
  }
  g.section('Three amethysts')
  for(const sign of [0,-1,1]){
   const size=sign?.67:1
   const pos=[sign*52,46,sign?33:-29]
   for(let i=0;i<6;i++){
    const p=(j,r,y,q)=>v(sum(pos,rot(polar((i+j)*PI/3,r*size,y*size),sign?13:-5,11,-s.lean*sign)),'gem',j,q)
    const a=p(0,51,0,1),b=p(1,51,0,1),c=p(0,75,212,.332),d=p(1,75,212,.332)
    g.tri(a,b,c);g.tri(c,b,d);g.tri(c,d,p(.5,0,310,0))
   }
  }
 }else if(s.id==='pad'){
  patch('top',[8,8,490,490],[475,723,302,302],.43,.2,gold)
  patch('base',[520,8,490,490],[886,725,296,296],.63,.18)
  wrap('edge',[8,520,1008,493],[[0,298,145],[.13,306,153],[.85,348,152],[1,355,140]],216,627,.41,.38)
  const n=s.sides,r=s.radius
  g.section('Outer ring')
  lathe('edge',n,[[0,r-11],[5,r],[46,r],[53,r-5]])
  disk('base',n,0,r-11,false)
  g.section('Action plate')
  const rows=[[r-5,53],[134,58],[112,55],[105,49]]
  g.grid(n,3,(u,t,i,j)=>{
   const [q,y]=rows[j],a=tau*(u-.5)
   return v(polar(a,q,y),'top',.5+.5*q*sin(a)/151,.5+.5*q*cos(a)/151)
  })
  for(let i=0;i<n;i++){
   const vert=(a,r)=>v(polar(a,r,49),'top',.5+.5*r*sin(a)/151,.5+.5*r*cos(a)/151)
   g.tri(vert(0,0),vert(tau*i/n,105),vert(tau*(i+1)/n,105))
  }
 }else if(s.id==='wax'){
  patch('front',[8,8,490,490],[36,136,424,424],.4,.06,c=>shade(gold(c),.42))
  patch('back',[520,8,490,490],[503,137,424,424],.44,.04)
  patch('edge',[8,524,1008,484],[1023,231,102,204],.39,.05)
  const r=s.radius,o={at:[0,r,0],turn:[90,0,0]}
  g.section('Bevel')
  lathe('edge',6,[[-58,r-16],[-54,r-5],[-44,r],[42,r],[54,r-5],[58,r-16]],o)
  disk('front',6,58,r-16,true,o)
  disk('back',6,-58,r-16,false,o)
  g.section('Raised cells')
  for(const [x,y] of [[0,61],[-60,-46],[60,-46]]){
   const profile=[[73,56],[68,69],[62,76],[58,76],[52,68],[49,58]]
   g.grid(6,5,(u,t,i,j)=>{
    const [rad,z]=profile[j],a=tau*(u-.5),px=x+sin(a)*rad,py=y+cos(a)*rad
    return v([px,py+r,z],'front',.5+px/424,.5-py/424)
   },true)
  }
 }else if(s.id==='tree'){
  const trunk=[[0,535,215,56],[.19,480,222,38],[.35,443,209,33],[.56,393,192,22],[.72,350,211,15],[.88,314,230,12],[1,274,215,9]]
  paint('bark',[8,8,388,516],(u,t)=>{
   const [y,x,r]=curve(trunk,1-t)
   return src(x+r*sin(tau*(u-.5)),y)
  },.72)
  // Blend the view from above into the unobstructed back, in spherical coordinates.
  paint('leaves',[412,8,600,511],(u,t)=>{
   const a=tau*u,b=PI*(.5-t),d=cos(b)
   const top=src(622+96*d*sin(a),831+96*d*cos(a))
   const side=src(658+76*sin(2*a)*d,183-68*sin(b))
   return lerp(side,top,ramp(sin(b),.34,.77))
  },.71)
  paint('tips',[8,551,662,450],(u,t)=>src(664+18*(u-.5)*2,141+49*t),.63)
  paint('apple',[704,534,305,266],(u,t)=>{
   const b=(.5-t)*PI
   return src(224+17*sin(tau*(u-.5))*cos(b),184-18*sin(b))
  },.31,.09,c=>shade(gold(c),.52))
  patch('roots',[704,820,304,189],[144,503,51,19],.78)
  g.section('Trunk')
  lathe('bark',9,trunk.map(([t,y,x,r],i)=>[535-y,i?r*1.14:88,1-t]),{
   bend:([x,y,z],a,i)=>[x+trunk[i][2]-215,y,z+sin(i)*10]})
  disk('bark',9,0,88,false)
  for(const sign of [-1,1]){
   lathe('bark',6,[[104,23],[142,20],[166,16],[223,14]],{bend:([x,y,z],a,i)=>[x-15+sign*[0,49,94,109][i],y,z+12*i]})
  }
  g.section('Roots')
  for(let i=0;i<5;i++){
   const a=tau*i/5
   ball('roots',6,2,polar(a,76,19),[46,19,44],0,[0,72*i,0])
  }
  g.section('Lobed crowns')
  const tops=[[0,344,-24,119],[-109,225,37,93],[106,225,45,91]]
  for(let k=0;k<s.canopies;k++){
   const [x,y,z,r]=tops[k]
   const rings=[[-.84,0],[-.7,.58],[-.38,.95],[.06,1],[.5,.87],[.73,.54],[.84,0]]
   // The duplicate seam falls between two lobes.
   const vertex=(i,j)=>{
    const a=i/14*tau+k*1.1,[h,w]=rings[j]
    const q=w*(1+.075*cos(7*a+.4*j+k)),dy=.095*sin(7*a+1)*w
    return v([x+r*sin(a)*q,y+r*(h+dy),z+r*cos(a)*q],'leaves',i/14,1-j/6)
   }
   for(let j=0;j<6;j++)for(let i=0;i<14;i++){
    const p=(a,b)=>vertex(i+a,j+b)
    if(j>0)g.tri(p(0,0),p(1,0),p(0,1))
    if(j<5)g.tri(p(0,1),p(1,0),p(1,1))
   }
   for(let j=0;j<7;j++){
    const a=tau*j/7+k*.4
    const points=[[0,.78,.39],[-.33,.60,.84],[0,.12,1.09],[.33,.60,.84],[0,.72,.81]]
    const vs=points.map(([w,h,d])=>v(sum([x,y,z],rot([w*r,h*r,d*r],0,a*180/PI,0)),'tips',.5+w*1.48,(d-.39)/.70))
    for(let i=0;i<4;i++)g.tri(vs[4],vs[i],vs[(i+1)%4])
   }
  }
  g.section('Golden fruit')
  for(const [x,y,z] of [[8,351,92],[61,310,68],[-131,204,120],[-78,252,117],[120,222,130]].slice(0,s.fruit)){
   ball('apple',6,3,[x,y,z],27)
  }
 }else if(s.id==='pest'){
  paint('face',[8,8,670,350],(u,t)=>{
   const a=tau*(u-.5),b=(.5-t)*PI
   return lerp(src(1045+sin(a)*40,913-55*sin(b)),src(225+sin(a)*cos(b)*112,316-77*sin(b)),ramp(cos(a),0,.42))
  },.57)
  patch('shell',[8,379,556,542],[499,808,256,244],.38,.02)
  patch('body',[588,385,421,349],[971,798,145,194],.74)
  patch('foot',[590,753,206,251],[63,439,25,15],.59)
  patch('coral',[817,751,190,253],[159,152,19,17],.41)
  patch('leg',[699,8,306,354],[141,409,25,26],.62)
  const root=m.bone('Root',[0,0,0])
  const clip=m.clip('Buzz',s.duration)
  const jump=t=>pow(max(0,sin((t-.21)*PI/.55)),2)
  clip(root,t=>[0,s.lift*jump(t),0],40,'translation')
  clip(root,t=>[-9*jump(t),5*sin(tau*t),jump(t)*sin(7*tau*t)*4],48)
  g.section('Belly')
  ball('body',12,5,[0,100,-13],[130,81,138])
  g.section('Scowl')
  const head=m.bone('Scowl',[0,115,73],root)
  ball('face',14,6,[0,144,99],[117,89,80],head,[-24,0,0])
  clip(head,t=>[4*sin(tau*t*3),-10*sin(t*tau),0],24)
  for(const sign of [-1,1]){
   const side=sign<0?'L':'R'
   const hinge=m.bone('Shell_'+side,[0,190,35],root)
   clip(hinge,t=>[0,-sign*jump(t)*14,sign*jump(t)*(9+4*sin(12*tau*t))],64)
   g.section('Spotted shell')
   // Ellipsoid cut down the sagittal plane, with a folded lip.
   const vertex=(i,j)=>{
    const a=(i/10-.5)*PI,b=j/5*PI*.54
    const x=sin(b)*cos(a),z=sin(a)
    return v([sign*(2+150*x),92+142*cos(b)*cos(a),-27+151*z],'shell',.5+.49*sign*x,.5+z*.49,hinge)
   }
   for(let i=0;i<10;i++)for(let j=0;j<5;j++){
    const p=(a,b)=>vertex(i+a,j+b)
    if(i>0)g.tri(p(0,0),p(1,0),p(0,1),sign<0)
    if(i<9)g.tri(p(0,1),p(1,0),p(1,1),sign<0)
   }
   // Roll the outer edge down toward the belly.
   g.grid(8,1,(u,t)=>{
    const a=((u*8+1)/10-.5)*PI,b=PI*(.54+.04*t)
    const x=sin(b)*cos(a),z=sin(a)
    return v([sign*(2+(150-21*t)*x),92+142*cos(b)*cos(a),-27+151*z],'shell',.5+.49*sign*x*(1-.12*t),.5+z*.49,hinge)
   },sign<0)
   g.section('Feelers')
   const pos=[sign*21,212,111],antenna=m.bone('Feeler_'+side,pos,head)
   lathe('leg',5,[[0,8],[39,7],[66,6],[76,6]],{at:pos,joint:antenna,bend:([x,y,z],a,j)=>[x+sign*[0,6,21,40][j],y,z+6*j]})
   ball('coral',6,2,[sign*61,288,129],[17,14,15],antenna)
   clip(antenna,t=>[8*sin(5*tau*t),0,sign*11*sin(4*tau*t)],32)
   g.section('Tripod gait')
   for(let i=0;i<3;i++){
    const at=[sign*[62,102,79][i],80,66-79*i]
    const leg=m.bone('Leg_'+side+'_'+i,at,root)
    const dist=[23,59,46][i],reach=[57,2,-45][i]
    lathe('leg',6,[[-63,13],[-29,19],[-5,21],[4,21]],{joint:leg,at,bend:([x,y,z],a,j)=>[x+sign*dist*[1,1,.69,0][j],y,z+reach*[1,.9,.61,0][j]]})
    ball('foot',6,2,sum(at,[sign*dist,13-80,reach]),[23,14,24],leg)
    clip(leg,t=>[jump(t)*(12+6*sin(8*tau*t))*(i-1),0,sign*(12*jump(t)+6*(1+sin(tau*4*t+i*PI)*sign))],48)
   }
  }
 }
}