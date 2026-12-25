import * as T from '../vendor/three.module.min.js'
const V=T.Vector3
export function hero(i){
 let p=[],f=[],labels=[],part=0
 function pt(x,y,z){labels.push(part);return p.push([(x-200)/190,(200-y)/190,z/190])-1}
 function link(a,b,closed=true){
  for(let k=0;k<a.length-(closed?0:1);k++){
   let l=(k+1)%a.length;f.push([a[k],a[l],b[l]],[a[k],b[l],b[k]])
  }
 }
 function close(a,invert){for(let j=2;j<a.length;j++)f.push(invert?[a[0],a[j],a[j-1]]:[a[0],a[j-1],a[j]])}
 function finish(start){
  let vol=0
  for(let k=start;k<f.length;k++){let [a,b,c]=f[k].map(a=>new V(...p[a]));vol+=a.dot(b.cross(c))}
  if(vol<0)for(let k=start;k<f.length;k++)f[k].reverse()
  part++
 }
 function rings(path,n=12){
  let start=f.length,prev
  for(let [x,y,z,rx,rz=rx,slope=0] of path){
   let a=Array.from({length:n},(_,k)=>{let r=k*2*Math.PI/n,c=Math.cos(r)*rx;return pt(x+c*Math.cos(slope),y+c*Math.sin(slope),z+Math.sin(r)*rz)})
   if(prev)link(prev,a);else close(a,true)
   prev=a
  }
  close(prev,false);finish(start)
 }
 function block(path){
  let start=f.length,prev
  for(let [x,y,z,w,d] of path){
   let a=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>pt(x+w*u,y,z+d*v))
   if(prev)link(prev,a);else close(a,true)
   prev=a
  }
  close(prev,false);finish(start)
 }
 if(i===6||i===7){
 const clusters=i===6?[[236,15,-51,116,151,211,337,.14],[117,107,33,93,222,158,359,-.34],[312,171,2,54,236,288,340,.21],[255,242,58,43,295,248,363,.04]]:[[174,23,-22,155,192,192,352,-.15],[300,156,56,82,252,282,348,-.1],[102,216,62,52,281,107,342,-.14]]
 for(let [x,y,z,r,h,xb,bot,t] of clusters){
  let H=h-y
  rings([[x,y,z,.12*r],[x,y+H*.16,z,r*.48,r*.48,t],[x,y+H*.48,z,r*.82,r*.82,t],[x,y+H*.74,z,r,r,t],[x,y+H*.87,z,r*.95,r*.95,t],[x,h,z,r*.4,r*.4,t]],12)
  let m=r*.29
  rings([[x,h-H*.17,z,m*1.17],[x,h+5,z,m*.76],[(x+xb)/2,(h+bot)/2,z,m],[xb,bot-12,z,m*1.03],[xb,bot,z,m*.65]],10)
 }
 }else if(i===24){
 rings([[200,9,0,6],[200,21,0,26],[200,37,0,61],[200,66,0,89],[200,103,0,111],[200,136,0,118],[200,139,0,125],[200,176,0,125],[200,179,0,107],[200,120,0,102],[200,70,0,70],[200,44,0,16]],20)
 let start=f.length,prev
 for(let [y,r,angle] of [[169,116,.93],[208,121,.86],[219,123,.27],[292,141,.22],[364,149,.17],[355,138,.17],[288,132,.22],[228,113,.27],[208,111,.86],[169,105,.93]]){
  let a=Array.from({length:25},(_,k)=>{let t=angle+(Math.PI-angle)*k/12;return pt(200+r*Math.sin(t),y-Math.max(0,y-220)*.51*Math.sin(t)**2,r*Math.cos(t))})
  if(prev)link(prev,a,false)
  if(!prev)var first=a
  if(!prev)var sides=[]
  sides.push([a[0],a[24]]);prev=a
 }
 link(prev,first,false)
 for(let j=0;j<2;j++)for(let k=0;k<4;k++){
  let a=[sides[k][j],sides[k+1][j],sides[8-k][j],sides[9-k][j]]
  if(j)a.reverse()
  f.push([a[0],a[1],a[2]],[a[0],a[2],a[3]])
 }
 finish(start)
 block([[200,164,119,20,10],[200,185,120,15,12],[200,317,139,16,12],[200,328,139,13,9]])
 }else if(i===18||i===19){
 let dagger=i===19,y=dagger?210:232
 let outline=dagger?[[10,1],[57,16],[101,24],[125,25],[141,20],[151,25],[160,23],[171,28],[179,25],[191,30],[198,26],[214,31]]:[[11,1],[45,14],[68,19],[91,20],[103,17],[113,21],[127,19],[137,21],[198,22],[206,19],[219,23],[235,24]]
 rings(outline.map(([y,w])=>[200,y,0,w,Math.min(w,4.2)]),4)
 let w=dagger?44:57
 block([[200,y,0,w-4,9],[200,y+4,0,w,11],[200,y+16,0,w,11],[200,y+20,0,w-4,9]])
 rings([[200,y+16,0,17],[200,y+26,0,dagger?22:16],[200,286,0,dagger?24:16],[200,329,0,dagger?21:15],[200,342,0,16]],16)
 if(dagger){
 let start=f.length,first,prev
 for(let j=0;j<22;j++){
  const t=2*Math.PI*j/22
  let a=Array.from({length:8},(_,k)=>{let v=2*Math.PI*k/8,r=20+9*Math.cos(v);return pt(200+Math.cos(t)*r,358+r*Math.sin(t),9*Math.sin(v))})
  if(prev)link(prev,a);else first=a
  prev=a
 }
 link(prev,first);finish(start)
 }else rings([[200,329,0,11],[200,340,0,21],[200,354,0,24],[200,368,0,17],[200,375,0,6]],16)
 }else if(i===65){
 for(let sign of [1,-1]){
 let path=[[157,21,2,-.92],[130,42,9,-.85],[100,77,18,-.63],[78,120,28,-.35],[75,165,34,.04],[89,202,39,.43],[106,228,42,.69],[109,231,48,.71],[119,242,49,.71],[139,266,48,.71],[143,272,51,.71],[158,290,51,.71],[161,294,43,.71],[149,280,37,.71],[138,268,30,.71]]
 rings(path.map(([x,y,r,a])=>[200+sign*(x-200),y,0,r,r,-a*sign]),16)
 }
 }
 return {p,f,labels}
}
