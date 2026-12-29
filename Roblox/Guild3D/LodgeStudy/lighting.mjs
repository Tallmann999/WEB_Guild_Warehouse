// Orthographic visibility passes for ambient occlusion, indexed by world position
export function visibility(vtx,ix){
 const count=36,S=768,R=.77
 const shadow=[]
 for(let i=0;i<count;i++){
  const y=(i+.5)*1.6/count-.6,a=i*2.39996323,w=Math.sqrt(1-y*y),c=Math.cos(a),s=Math.sin(a)
  let pixels=new Float32Array(S*S).fill(-1000)
  const vx=[],vy=[],vz=[]
  for(let j=0;j<vtx.length;j+=3){
   let X=vtx[j]+25,Y=vtx[j+1]-175,Z=vtx[j+2]-33
   vx.push((X*c-Z*s)*R+S/2)
   vy.push((Y*w-y*(X*s+Z*c))*R+S/2)
   vz.push((X*s+Z*c)*w+Y*y)
  }
  for(let j=0;j<ix.length;j+=3){
   const A=ix[j],B=ix[j+1],C=ix[j+2],x=vx[A],y=vy[A],z=vz[A]
   let u=vx[B]-x,v=vy[B]-y,p=vx[C]-x,q=vy[C]-y,d=u*q-p*v
   if(Math.abs(d)<.001)continue
   const x0=Math.max(0,Math.ceil(Math.min(x,vx[B],vx[C]))),x1=Math.min(S-1,Math.floor(Math.max(x,vx[B],vx[C])))
   const y0=Math.max(0,Math.ceil(Math.min(y,vy[B],vy[C]))),y1=Math.min(S-1,Math.floor(Math.max(y,vy[B],vy[C])))
   for(let b=y0;b<=y1;b++)for(let k=x0;k<=x1;k++){
    let t=((k-x)*q-(b-y)*p)/d,r=((b-y)*u-(k-x)*v)/d
    if(t>=0&&r>=0&&t+r<=1){
     let depth=z+t*(vz[B]-z)+r*(vz[C]-z),index=b*S+k
     if(pixels[index]<depth)pixels[index]=depth
    }
   }
  }
  shadow.push({y,c,s,w,pixels})
 }
 return function(f,u,v){
  if(f.m==='light'||f.m==='brass'||f.m.x||f.coords.length!==4)return 1
  const i=f.base*3,n=f.n
  const point=k=>(vtx[k]*(1-u)+vtx[k+3]*u)*(1-v)+(vtx[k+9]*(1-u)+vtx[k+6]*u)*v
  let X=point(i)+25+n.x*1.6,Y=point(i+1)-175+n.y*1.6,Z=point(i+2)-33+n.z*1.6
  let total=0,occ=0
  for(let j=0;j<count;j++){
   let {y,c,s,w,pixels}=shadow[j]
   let fac=(n.x*s+n.z*c)*w+n.y*y
   if(fac<.08)continue
   let x=Math.round((X*c-Z*s)*R+S/2),b=Math.round((Y*w-y*(X*s+Z*c))*R+S/2),z=(X*s+Z*c)*w+Y*y
   let d=pixels[b*S+x]-z
   total+=fac
   if(d>.6)occ+=fac*(.66+.34*Math.max(0,1-d/94))
  }
  return 1-.64*occ/total
 }
}
