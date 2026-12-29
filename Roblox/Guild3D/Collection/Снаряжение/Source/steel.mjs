// Coordinates are taken directly from the face paintings. No item shares
// a mesh. The edge and reverse use their own quadrants when baking.
const {PI,sin,cos,abs,min,max,hypot}=Math
const TAU=2*PI
const clip=(t,a=0,b=1)=>max(a,min(t,b))
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const shade=(c,f)=>c.map(v=>v*f)
function ease(t,a,b){const u=clip((t-a)/(b-a));return u*u*(3-2*u)}
const units=id=>167.5/(id===19?768:627)

function tools(id,{shell,seq,parts,torus,P,oval}){
 const s=units(id),at=(x,y,z)=>[x*s,y*s,z*s]
 const radial=(name,kind,x,rows,n,offset=0)=>{
  // Inclined end rings keep the wrap continuous all around the grip.
  const rings=rows.map(([y,w,d=w,shift=0,tilt=0,slant=0])=>seq(n,i=>{
   const a=TAU*i/n+offset,u=cos(a),v=sin(a)
   return at(x+shift+w*u,y+tilt*u+slant*v,d*v)
  }))
  shell(name,rings,kind)
 }
 const strap=(name,kind,x,y,w,h,angle,lean=0)=>{
  radial(name,kind,x,[[y-h,w-3,w-3,0,angle,lean],[y,w,w,0,angle,lean],[y+h,w-3,w-3,0,angle,lean]],10)
 }
 const blade=(x,tip,rows)=>{
  // Asymmetric left and right rails trace the actual notches. Narrow
  // extra faces on both edges break the light along the bevel.
  const profile=[[-1,0],[-.83,.34],[-.065,1],[.065,1],[.83,.34],
                 [1,0],[.83,-.34],[.065,-1],[-.065,-1],[-.83,-.34]]
  const surface=[]
  const rings=rows.map(([y,l,r,d])=>profile.map(([u,v])=>{
   surface.push([u,v])
   return at(x+(u<0?l:r)*u,y,d*v)
  }))
  shell('Forged_blade',rings,'steel',at(x,tip,0),at(x,rows.at(-1)[0],0))
  Object.assign(parts.at(-1),{surface:[...surface,[0,0],[0,0]]})
 }
 const guard=(x,y,w,h,d)=>{
  const outline=[[-1,-.60],[-.94,-1],[-.79,-1],[.79,-1],[.94,-1],[1,-.60],
                 [1,.60],[.94,1],[.79,1],[-.79,1],[-.94,1],[-1,.60]]
  const rings=[[-1,.94,.79],[-.63,1,1],[.63,1,1],[1,.94,.79]]
  shell('Guard',rings.map(([v,u,a])=>outline.map(([i,j])=>at(x+w*u*i,y+h*v,d*a*j))),'guard')
 }
 const grip=(x,rows,n)=>radial('Wrapped_grip','grip',x,rows,n)
 const disk=(x,y,n,steps)=>{
  shell('Stepped_pommel',steps.map(([z,r])=>seq(n,i=>at(x+r*cos(TAU*i/n),y+r*sin(TAU*i/n),z))),
   'pommel',at(x,y,-28),at(x,y,28))
 }
 const loop=(x,y,r,d)=>{
  const first=P.length
  torus(0,x*s,0,r*s,r*s,d*s,'loop',18,6)
  // Rotate the ring into the face plane, leaving the central opening clear.
  for(let i=first;i<P.length;i++){
   const p=P[i]
   p.set(p.x,-y*s-p.z,p.y)
  }
  parts.at(-1).name='Open_pommel'
 }
 const stud=(x,y,z)=>oval('Stud',x*s,y*s,z*s,6*s,6*s,5.5*s,6,3,'stud')
 return {at,radial,strap,blade,guard,grip,disk,loop,stud}
}

function sword({blade,guard,grip,disk,radial}){
 blade(313,16,[
  [34,8,7.5,4],[55,17,16,7],[79,25,24,10],[104,30,31,11],
  [154,32,33,12],[162,32,24,11],[170,32,32,12.5],[184,33,33,12.5],
  [192,33,28,12],[200,33,34,13],[262,35,35,13.3],[311,36,37,14],
  [319,32,26,13],[327,37,37,14],[372,38,38,14.5]
 ])
 guard(313,378,90,14,28)
 radial('Grip_collar','socket',313,[[385,29,25],[404,26,23]],6)
 grip(313,[
  [390,22,18],[401,25,20],[410,23,19,0,-4],[420,24.5,19,0,-6],
  [429,22,17,0,-8],[439,25,20,0,-11],[451,22,18,0,-10],
  [461,24,20,0,-10],[473,21.5,18,0,-9],[485,24,19,0,-6],
  [496,21,17,0,3],[508,23,19,0,6],[526,21,17]
 ],10)
 disk(313,551,16,[[-24,14],[-20,18],[-20,25],[-15,33],[-10,38],
                  [10,38],[15,33],[20,25],[20,18],[24,14]])
}

function dagger({blade,guard,grip,radial,loop}){
 // Original cells are 512 by 768, so the two axes of the art are scaled
 // independently at sample time. Geometry retains its original aspect.
 blade(256,25,[
  [42,6,6,1.9],[78,19,18,4.7],[118,30,30,5.3],[165,39,39,6.1],
  [221,45,46,6.7],[232,45,46,6.8],[242,44,32,6.7],[250,47,45,6.8],
  [261,46,38,6.6],[271,39,33,6.7],[286,48,38,6.9],[299,49,47,7],
  [307,48,48,7],[315,41,46,6.8],[337,50,48,7],[348,51,44,7],
  [360,41,50,7],[383,55,50,7.2],[411,53,52,7.3]
 ])
 guard(256,420,78,18,26)
 grip(256,[
  [429,38,28],[450,41,29],[463,37,26,0,7],[478,41,30,0,9],
  [494,36,26,0,4],[511,41,30,0,-3],[528,36,27,0,-6],
  [546,41,29,0,-8],[564,36,27,0,-10],[585,39,29,0,-9],
  [604,36,26,0,-5],[625,33,24]
 ],11)
 radial('Brass_link','link',256,[[612,20,15],[649,10,12]],11)
 loop(256,669,38,13)
}

function hatchet({blade,radial,at,strap,stud},{shell}){
 // Sections follow the concave beard and the convex cutting edge.
 const spans=[
  [301,126,301,55,20],[331,125,331,60,18],[360,129,374,62,15],
  [376,141,405,54,13],[384,155,426,40,12],[388,172,443,23,11],
  [389,184,462,53,11],[389,196,474,90,10.6],[387,209,478,127,10.3],
  [385,221,475,158,10],[381,235,465,199,9],[394,247,452,230,8.5],
  [403,262,438,257,7.5],[412,282,424,280,4.7]
 ]
 const rows=spans.map(([ax,ay,bx,by,d],i)=>{
  const flared=clip((i-2)/4)
  return [[0,.5],[.065,1],[.46,1],[.64,1-.21*flared],[1,.55-.46*flared],
          [1,-.55+.46*flared],[.64,-1+.21*flared],[.46,-1],[.065,-1],[0,-.5]].map(([f,v])=>
    at(ax+f*(bx-ax),ay+f*(by-ay),d*v))
 })
 shell('Bearded_head',rows,'axe',at(300,88,0),at(415,295,0))
 radial('Iron_eye','eye',264,[[50,48,32],[56,54,38],[126,54,38],[135,48,33]],12)
 radial('Ash_handle','wood',269,[
  [23,19,18],[32,29,27],[171,28,27],[270,27,26,3],[406,26,25,4],
  [510,27,25,3],[576,28,26,4],[596,18,18,4]
 ],12)
 strap('Copper_collar','brass',269,182,34,12,0)
 strap('Binding_top','cloth',269,210,34,25,-17)
 strap('Binding_cross','cloth',270,230,34,29,25,5)
 strap('Binding_tail','cloth',271,252,34,27,-32,6)
 radial('Lower_band','iron',273,[[435,29],[441,33],[469,33],[475,29]],12)
 strap('Oblique_band','iron',273,420,33,15,-14)
 stud(282,454,31)
}

function spear({blade,radial,strap,at},{shell,parts}){
 blade(313,16,[
  [34,6,6,4],[60,14,13,7],[91,23,22,10],[128,35,34,14],
  [160,45,46,16],[166,49,49,17],[174,37,37,16],[182,29,28,15.5],
  [192,23,22,14.5],[202,19,18,14.5],[217,18,18,14]
 ])
 radial('Shaft','wood',309,[
  [210,17,16,3],[234,19,18,2],[269,18,17,1],[342,17.5,17],
  [428,17.3,17],[510,18,17],[597,18,17],[607,12,11]
 ],12)
 ;[[211,1],[222,-7],[234,-6],[244,8],[258,-9]].forEach(([y,slope],i)=>
  strap('Lashing_'+i,'rope',311,y,26-(i%2),10,slope,3*cos(i*2)))
 // The visible torn edges run along separate folded, closed ribbons. Each
 // tip is free of the shaft and bends away at a different depth.
 const tails=[
  [[310,251,13,8,9],[324,272,18,12,15],[332,302,22,11,15],
   [340,330,25,10,14],[343,355,26,14,10],[344,365,28,6,14],
   [346,392,29,11,16],[349,412,30,14,12],[351,425,31,15,20],
   [354,430,33,15,10],[355,452,32,14,12],[360,461,33,7,9],[365,494,34]],
  [[314,254,15,8,11],[334,274,24,14,13],[346,293,33,13,11],
   [355,310,38,14,14],[361,330,44,15,17],[359,330.5,47,10,8],
   [362,349,47,14,14],[368,370,48,15,14],[371,385,49,13,19],
   [373,389,49,10,9],[376,396,47,10,12],[382,408,46,6,8],[388,428,45]]
 ]
 tails.forEach((list,i)=>{
  const [X,Y,Z]=list.at(-1),[x,y,z]=list[0],local=[]
  const rings=list.slice(0,-1).map(([x,y,z,l,r],j)=>
   [[-1,0],[-.33,.79],[.16,1],[1,0],[.19,-.75],[-.43,-.86]].map(([u,v])=>{
    local.push([j,u,v])
    return at(x+(u<0?l:r)*u,y,z+v*5+u*(i?3:-4))
   }))
  shell('Ribbon_'+i,rings,'tail',at(x,y-5,z),at(X,Y,Z))
  Object.assign(parts.at(-1),{tail:i,surface:[...local,[0,0,0],[12,0,0]]})
 })
}

export function sculpt(id,api){
 const t=tools(id,api)
 ;({18:sword,19:dagger,20:hatchet,21:spear})[id](t,api)
 const count=api.parts.reduce((n,a)=>n+a.count,0)
 if(count!==1000)throw Error('Steel budget '+id+' = '+count)
}

// Preserve each artwork's aspect ratio even though its four quadrants
// are packed as a square for baking. Brush shadows at hidden junctions
// are reintroduced locally rather than projected onto neighbouring parts.
export function paint(id,p,X,Y,Z,nx,ny,nz,color,local){
 const s=units(id),x=X/s,y=Y/s,z=Z/s
 const dagger=id===19,wide=dagger?512:627,H=dagger?768:627
 const rx=167.5/wide,ry=167.5/H
 const tex=(v,a,b)=>color(v,rx*a,ry*b)
 const face=(a,b)=>z>=0?tex(0,a,b):tex(1,wide-a,b)
 const profile=(a,b)=>nx<0?tex(2,a,b):tex(3,wide-a,b)
 const metal=[151,136,119],gold=[181,129,66]
 const trim=(c,to)=>c[0]>234&&c[1]>231&&c[2]>208?to:c
 const flank=ease(abs(nx)-abs(nz),-.19,.18)
 const centre=dagger?256:313
 const band=(cx,hx,cz,hz,b)=>{
  const main=face(cx+clip(x-cx,-hx,hx),b)
  const edge=profile(cz+clip(z,-hz,hz),b)
  return mix(main,edge,flank)
 }
 switch(p.mat){
  case 'steel':{
   const [u,v]=local
   const x0=dagger?255:id===18?311:312
   const height=dagger?max(y,49):max(y,35)
   const f=.85+.07*ease(y,42,110)
   const edge=ease(abs(u),.80,1)
   const line=1-ease(abs(x-centre),.24,1.79)
   const origin=face(x0+(x-centre)*f,height)
   let c=trim(origin,metal)
   // Continue the patina onto the sharpened bevel. Keep the two
   // central faces clearly lit even when viewing the point end-on.
   const pro=profile((dagger?256:313)+z*(dagger?.48:.58),height)
   const cut=mix(trim(pro,metal),[194,179,161],.31)
   c=mix(c,cut,edge*.69)
   const value=clip((c[0]+c[1]+c[2]-110)/120)
   const ridge=(id===18&&y>277)?.19:.66
   c=mix(c,[254,245,222],(ridge*line+.21*ease(abs(u),.74,.91))*.94)
   c=mix([96,77,59],c,max(.38,value))
   const shadeAtFoot=1-.23*ease(y,...(dagger?[384,404]:id===18?[344,364]:[191,211]))
   return [shade(c,(.91+.045*abs(v))*shadeAtFoot),.45-.16*edge-.11*line]
  }
  case 'guard':{
   const h=dagger?420:378,hw=dagger?78:90,hh=dagger?18:14
   const a=abs(x-centre)/hw,b=abs(y-h)/hh,d=abs(z)/(dagger?26:28)
   const side=profile(centre+.70*z,(dagger?411:375)+(y-h)*.68)
   let c=mix(face(centre+(x-centre)*.90,h+(y-h)*.69),side,ease(a,.9,.99))
   c=trim(c,dagger?gold:metal)
   const border=ease(max(b,a),.56,.75)*(1-ease(max(b,a),.85,.99))
   c=mix(c,dagger?[251,206,117]:[251,236,202],.46*border)
   const value=1-.28*ease(b,.89,1)-.14*ease(a,.92,1)-.13*(1-ease(d,.5,1))
   return [shade(c,value),.48-.12*border]
  }
  case 'grip':{
   const [a,b]=dagger?[443,616]:[401,512]
   const cy=clip(y,a,b)
   const faceTexture=face(centre+(x-centre)*.82,cy)
   const sideTexture=profile(centre+z*.75,dagger?cy-6:cy)
   let c=mix(faceTexture,sideTexture,flank)
   const contact=.68+.33*ease(y,a-3,a+12)-.22*ease(y,b-10,b+6)
   return [shade(c,contact),.76]
  }
  case 'socket':return [shade(face(313+(x-313)*.60,397+.41*(y-396)),.72),.58]
  case 'pommel':{
   const r=hypot(x-313,y-551)
   const top=face(313+.88*(x-313),551+.88*(y-551))
   const lip=profile(313+z*.5,553+.86*(y-551))
   const band=ease(r,27,36)
   let c=mix(top,lip,band)
   const trimLight=1-.25*ease(r,30,38)
   return [shade(c,trimLight),.41+.12*band]
  }
  case 'loop':{
   const a=x-256,b=y-669,r=max(1,hypot(a,b))
   const sc=(37+.71*(r-37))/r
   const c=face(256+a*sc,669+b*sc)
   const side=profile(256+z*.76,clip(y-4,645,715))
   let out=mix(trim(c,gold),trim(side,gold),.67*ease(abs(nz),.76,.22))
   return [shade(out,.66+.35*ease(r,25,32)),.35]
  }
  case 'link':return [shade(trim(face(256+.58*(x-256),clip(y,627,645)),gold),.86),.38]
  case 'axe':{
   const c=face(x,clip(y,29,286))
   const q=trim(c,metal),f=ease(q[0],110,190)
   const side=profile(313+z*.46,clip(y,49,258))
   let iron=mix(q,trim(side,metal),.28*ease(abs(nz),.64,.18))
   if(c[0]<27)iron=mix(iron,[96,76,55],.65)
   const edge=ease(x,405,451)
   return [shade(iron,(.96+.04*edge)*(.55+.45*ease(x,306,330))),.61-.23*f]
  }
  case 'eye':{
   const cy=clip(y,56,125)
   const c=band(264,46,311,29,cy)
   const raised=ease(abs(y-91),30,37)
   return [shade(mix(trim(c,metal),metal,.11),.99-.28*raised),.49]
  }
  case 'brass':return [shade(face(269+(x-269)*.72,182+.45*(y-182)),.92),.42]
  case 'cloth':{
   const dx=x-270,sw=nx<0?z:-z
   // Map the crossing and the trailing lap separately. Never extend the
   // same horizontal strip of paint straight down across the angled turn.
   const cross=p.name==='Binding_cross'&&dx>0
   const dy=y+(cross?-.92:1.04)*dx
   const t=clip((dy-185)/104)
   const u=clip(dx/32,-1,1)
   const bandY=197+52*t-12*u
   const central=face(269+u*24,bandY)
   const edge=profile(311+sw*.65,199+53*t+9*sw/32)
   let paint=mix(central,edge,.57*flank)
   if(paint[1]>.6*paint[0])paint=central
   const q=dy+.37*z
   const crease=(1-ease(abs(sin((q-196)*PI/36)),.07,.23))
   const ridge=(1-ease(abs(sin((q-200)*PI/36)),.02,.37))
   const fibres=1+.096*sin(q*.94)+.052*sin(q*2.7+.15*z)
   const tint=mix(paint,[159,48,30],.26)
   return [shade(tint,fibres*(1+.18*ridge-.47*crease-.24*abs(ny))),.74]
  }
  case 'iron':{
   const t=p.name==='Lower_band',b=t?clip(y,443,466):clip(y,409,420)
   let c=band(273,22,313,20,b)
   if(c[0]-c[2]>54)c=mix(c,face(x,460),.85)
   return [shade(mix(c,metal,.22),.95-.22*abs(ny)),.48]
  }
  case 'stud':return [shade(face(282+.64*(x-282),452+.68*(y-454)),1.24),.32]
  case 'wood':{
   let c
   if(id===20){
    const cy=y<100?clip(y,29,44):y<190?clip(y,140,165):y<430?clip(y,310,396):clip(y,482,581)
    c=band(y<182?269:273,21,312,18,cy)
    if(y>189&&y<315)c=face(273+.61*(x-273),316+(y-189)*.51)
   }else{
    c=band(309,13,314,12,clip(y,285,596))
   }
   const grain=.96+.05*sin(.92*x+.63*z+.12*sin(y*.14))
   const darken=.35*ease(y,id===20?572:595,id===20?600:607)
   return [shade(c,grain-darken),.74]
  }
  case 'rope':{
   const r=clip(x-311,-18,18),cy=clip(y,208,257)
   const c=band(311,18,313,15,cy)
   const fibre=.96+.1*cos(.9*y-.38*r+.13*z)
   return [shade(c,fibre*(1-.28*abs(ny))),.79]
  }
  case 'tail':{
   const [t,u,v]=local
   const a=p.tail?(.22+.24*ease(y,277,348)):.15
   const X=p.tail?clip(x,324,385):clip(x,338,363)
   const Y=p.tail?clip(y,275,408):clip(y,345,467)
   let c=face(X,Y)
   // Keep the artist's scarlet fibres even on the thin folded edges.
   const patch=face(345+u*4+10*a,399+t*3)
   const saturated=clip((c[0]-c[1]*1.63)/44)
   c=mix(mix([157,48,30],patch,.36),c,saturated*.88)
   const rib=1-ease(abs(u),.06,.23)
   c=mix(c,[243,128,73],rib*.34)
   return [shade(c,(.7+.38*ease(t,.1,3))*(1-.43*ease(abs(u),.67,1)+.09*v)),.73]
  }
 }
 throw Error('Missing steel material '+p.mat)
}
