const {sin,cos,abs,min,max,PI,hypot}=Math,tau=PI*2
const sat=v=>min(1,max(0,v)),ramp=(v,a,b)=>{const t=sat((v-a)/(b-a));return t*t*(3-2*t)}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function sculpt(id,{T,shell,seq,parts}){
 const V=T.Vector3
 function rock(x,y,z,w,h,d,n=9,m=6,lean=0,mat='ore'){
  const seed=parts.length*31+id*13,ir=(j,i)=>sin(seed+i*31.7+j*53.2)
  const rings=seq(m,j=>{
   const t=j/(m-1),k=sin(.48+t*2.08)**.76*(.85+.22*t)
   return seq(n,i=>{
    const a=tau*(i+.22*ir(j,i))/n,r=k*(1+.14*ir(j+2,i)+.06*cos(a*3+seed))
    return [x+lean*(1-t)**2+w*r*cos(a),y+h*(2*t-1+.12*ir(j+8,i)*sin(t*PI)+.06*cos(3*a)),z+d*r*sin(a)]
   })
  })
  shell(mat+'_'+parts.length,rings,mat,[x+lean,y-h*1.1,z],[x,y+h*1.04,z])
  parts.at(-1).stone=[x,y,z,w,h,d]
 }
 function prism(root,tip,r,n,m,mat='crystal'){
  const base=new V(...root),end=new V(...tip),axis=end.clone().sub(base),L=axis.length(),t=axis.clone().normalize()
  const u=t.clone().cross(new V(0,0,1)).normalize(),v=u.clone().cross(t)
  const shoulder=max(.47,1-1.42*r/L),offset=parts.length*.68
  let rings=seq(m,j=>seq(n,i=>{
   const a=tau*i/n+offset,l=j===0?0:j===m-1?shoulder+.044*cos(3*a):shoulder*(j-.2)/(m-1)
   const R=r*(1+.04*cos(3*a))*(j===0?.73:j===1?.96:1+.018*sin(j*2.7+a))
   return base.clone().addScaledVector(axis,l).addScaledVector(u,R*cos(a)).addScaledVector(v,R*sin(a)).toArray()
  }))
  shell(mat+'_'+parts.length,rings,mat,root,tip)
  parts.at(-1).prism=[...root,...t.toArray(),...u.toArray(),...v.toArray(),L,r,shoulder]
 }
 if(id===15||id===16){
  const am=id===15
  const spires=am?[
   [[83,134,-5],[84,6,-6],24],[[62,137,-13],[48,47,-25],13],
   [[98,137,0],[128,47,-9],20],[[63,136,9],[35,60,11],17],[[75,142,39],[84,88,45],17]]:
   [[[85,136,-6],[83,6,-6],21],[[77,139,-10],[46,41,-21],15],
   [[89,139,7],[132,54,9],17],[[63,139,14],[30,88,23],12]]
  for(const [a,b,r] of spires)prism(a,b,r,6,6)
  rock(83,129,0,56,17,40,12,4,0,'matrix')
  for(let i=0;i<12;i++){
   let a=tau*i/12+.15,q=sin(7*i+2)
   rock(83+48*cos(a),134+4*sin(3*a),36*sin(a),15+q*3,(am?12:9)+q*3,12,6,3,2*q,'matrix')
  }
  if(am){
   rock(80,146,45,11,7,9,6,3,0,'matrix')
   rock(111,143,34,10,7,10,6,3,0,'matrix')
   rock(42,140,29,9,6,9,5,4,0,'matrix')
  }else{
   for(let [x,y,z,w,h,d] of [[52,123,30,27,9,17],[74,114,24,21,10,19],[87,127,39,33,10,17],[121,123,22,25,9,21],[102,120,-28,31,9,20],[61,120,-23,27,10,19]])rock(x,y,z,w,h,d,5,3,-4,'snow')
  }
 }else if(id===17){
  // Concentric rings trace the rough exterior, raised agate lip, then deep crystal bed.
  const rows=[[.45,-34],[.78,-26],[.94,-14],[1,1],[.96,15],[.86,23],[.76,25],[.69,23],[.59,14],[.44,4],[.23,-1]]
  const outline=a=>1+.064*sin(3*a+.3)+.033*cos(7*a)+.027*sin(11*a)
  shell('Geode',rows.map(([s,z],j)=>seq(24,i=>{
   let a=i*tau/24,r=s*outline(a)*(1+.033*sin(i*7+j*9))
   return [83+69*r*cos(a)+2*sin(j),84+69*r*sin(a)-6*max(0,-sin(a))*r,z+2*sin(a*5+j)]
  })),'shell',[83,84,-37],[83,84,-3])
  for(let i=0;i<19;i++){
   let outer=i<12,a=outer?i*tau/12:(i-12)*tau/7+.23,R=outer?38:19
   const x=83+R*cos(a),y=84+R*sin(a),h=outer?24:28
   prism([x,y,outer?2:-8],[x-8*cos(a)+3*cos(4*a),y-8*sin(a)-6,h+7*sin(5*a)],outer?10:9,6,2,'druze')
  }
 }else{
  const seams={
   12:[[80,71,-16,42,55,33,10,8,19],[76,108,23,46,29,28,10,8,13],[126,92,-1,30,30,26,9,7,5],[36,92,-8,24,31,22,9,7,1],[135,126,16,24,14,18,8,6,4],[104,137,43,13,9,12,8,6,1],[38,134,25,13,9,13,8,6,-1],[22,123,8,12,9,13,8,6,-1]],
   13:[[84,69,-12,54,53,35,11,9,14],[65,101,21,39,35,31,11,9,-7],[39,89,-8,25,32,22,9,7,-4],[124,88,-6,32,31,26,10,8,-3],[120,119,20,22,15,20,9,6,2],[147,117,6,11,8,11,8,6,0],[91,133,33,12,7,11,8,6,0]],
   14:[[63,69,-17,44,55,32,11,9,21],[114,88,2,40,45,31,11,9,2],[58,120,23,29,25,23,10,8,-6],[33,102,-9,16,21,17,9,6,2],[24,118,10,12,11,13,8,7,-4],[105,135,31,20,12,16,9,6,1],[138,125,18,14,10,14,9,6,0]]
  }
  seams[id].forEach(row=>rock(...row))
 }
}

// Preserve glints painted on the individual facets without projecting a neighbour
// onto the sides of each transparent-looking (but opaque) prism.
export function paint(id,part,x,y,z,nx,ny,nz,color){
 const side=nx<0?2:3
 const rear=ramp(-z,-8,8),profile=ramp(abs(nx)-abs(nz),.03,.54)
 const face=(X,Y)=>mix(color(0,X,Y),color(1,167.5-X,Y),rear)
 if(part.mat==='crystal'){
  const [X,Y,Z,a,b,c,u,v,w,l,m,n,L,R,S]=part.prism
  const dx=x-X,dy=y-Y,dz=z-Z
  const t=sat((dx*a+dy*b+dz*c)/L),U=(dx*u+dy*v+dz*w)/R,V=(dx*l+dy*m+dz*n)/R
  const k=+part.name.split('_')[1],am=id===15
  const [tx,ty,bx,by,width,cap]= (am?
   [[84,7,82,102,21,32],[49,49,59,103,10,19],[128,49,101,117,16,30],[36,61,62,121,15,20],[84,89,74,137,14,19]]:
   [[83,7,83,103,17,38],[47,43,72,109,12,22],[131,56,95,119,13,28],[31,90,54,123,9,16]])[k]
  const shoulder=ty+cap,progress=t>S?(1-t)/(1-S):1
  const h=t>S?ty+cap*progress:by+(shoulder-by)*t/S
  const len=hypot(bx-tx,by-ty),cx=tx+(bx-tx)*(h-ty)/(by-ty)
  function sample(view,q){
   const f=view===1?167.5-cx:cx
   const fx=f+(view===1?1:-1)*q*width*(by-ty)/len,fy=h+q*width*(bx-tx)/len
   return color(view,fx,fy)
  }
  let col=mix(sample(0,U),sample(1,U),ramp(-V,-.15,.15))
  if(k===0){
   const s=color(side,83+V*width*(nx<0?-.8:.8),h)
   col=mix(col,s,profile*.95)
  }else if(abs(U)>.66){
   const sideColor=color(0,83+V*13,14+(1-t)*72)
   col=mix(col,sideColor,.63*ramp(abs(U),.64,.93))
  }
  if(am?col[2]<col[0]*.99:col[2]<col[0]*1.05)col=color(0,83+U*12,32+(1-t)*51)
  return [col.map(q=>q*(.84+.16*t)),.255]
 }
 if(part.mat==='snow'){
  let [X,Y,Z,W,H,D]=part.stone
  const fy=125+3.4*(y-Y)/H+2*(z-Z)/D
  return [mix(color(0,94+10*(x-X)/W,fy),[201,221,248],.38),.68]
 }
 if(part.mat==='matrix'){
  const [X,Y,Z,W,H,D]=part.stone
  const u=(x-X)/W,v=(y-Y)/H
  const c=id===15?color(0,94+8*u,141+8*v+2*nz):color(0,76+9*u,139+5*v+2*nz)
  return [c.map(q=>q*(.86+.08*cos(X))),.72]
 }
 if(id===17){
  const a=Math.atan2(y-84,x-83),s=hypot(x-83,y-84)/(69*(1+.064*sin(3*a+.3)+.033*cos(7*a)+.027*sin(11*a)))
  if(part.mat==='druze'){
   let col=color(0,80+(x-83)*.80,79+(y-84)*.77)
   if(col[2]<col[0])col=color(0,74+sin(y*.33)*12,76+cos(x*.32)*15)
   return [col.map(q=>q*(.64+.53*ramp(z,4,30))),.27]
  }
  let back=color(1,167.5-x,y)
  let rim=color(side,82+z*(nx<0?.89:-.89),y)
  back=mix(back,rim,.8*profile)
  const front=color(0,80+(x-83)*1.01,80+(y-84)*.98)
  const c=mix(front,back,max(ramp(-z,3,14),ramp(s,.78,.96)*ramp(24-z,0,20)))
  return [c.map(q=>q*(.54+.46*max(ramp(s,.41,.69),ramp(z,4,15),ramp(-z,3,14)))),.36+.38*ramp(s,.63,.74)]
 }
 const [X,Y,Z,W,H,D]=part.stone
 const f=face(83+(x-83)*.98,clipY(y))
 const flank=color(side,84+z*(side===2?.86:-.86),clipY(y))
 const c=mix(f,flank,.91*profile)
 const cap=color(z>0?0:1,84+(x-84)*.69,69+(z-Z)/D*28)
 return [mix(c,cap,.66*ramp(abs(ny),.53,.92)),id===12?.57:.36]
}
function clipY(y){return 80+(y-80)*.95}

// Keep the geometric ridge on the crystal and blend a little across rock faces.
// Split normals at existing triangle boundaries, retaining the packed UV atlas.
export function facets(T,pos,nrm,uv,idx,parts){
 const P=[],N=[],UV=[],lut=new Map()
 for(const part of parts)for(let f=part.begin;f<part.begin+part.count;f++){
  const face=idx[f],tri=face.map(i=>new T.Vector3(...pos[i]))
  const normal=T.Triangle.getNormal(...tri,new T.Vector3())
  const weight=({crystal:1,druze:.96,matrix:.76,ore:.67,shell:.5,snow:.33})[part.mat]
  idx[f]=face.map(i=>{
   let n=new T.Vector3(...nrm[i]).lerp(normal,weight).normalize()
   const key=i+':'+n.toArray().map(q=>Math.round(q*100)).join(',')
   if(!lut.has(key)){
    lut.set(key,P.length);P.push(pos[i]);N.push(n.toArray());UV.push(uv[i])
   }
   return lut.get(key)
  })
 }
 pos.splice(0,pos.length,...P);nrm.splice(0,nrm.length,...N);uv.splice(0,uv.length,...UV)
}

