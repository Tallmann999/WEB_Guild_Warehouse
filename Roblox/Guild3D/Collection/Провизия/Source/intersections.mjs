import * as T from '../../../vendor/three.module.min.js'
import fs from 'node:fs'
for(let id of process.argv.slice(2)){
 const {p,f,parts}=JSON.parse(fs.readFileSync(process.env.TMP+'/guild-food/'+id+'.json'))
 const pts=p.map(v=>new T.Vector3(...v)),ray=new T.Ray(),hit=new T.Vector3()
 const triangles=f.map(t=>t.map(i=>pts[i]))
 let n=0,problems=[]
 for(let part of parts){
  for(let j=part.begin;j<part.begin+part.count;j++)for(let k=0;k<3;k++){
   let x=f[j][k],y=f[j][(k+1)%3]
   if(x>y)continue
   ray.origin.copy(pts[x]);ray.direction.subVectors(pts[y],pts[x]).normalize()
   for(let i=part.begin;i<part.begin+part.count;i++){
    if(f[i].includes(x)||f[i].includes(y))continue
    if(ray.intersectTriangle(...triangles[i],false,hit)&&hit.distanceTo(pts[x])<pts[x].distanceTo(pts[y])-1e-6&&hit.distanceTo(pts[x])>1e-6){
     if(n<15)problems.push([part.name,j,i,x,y])
     n++
    }
   }
  }
 }
 console.log(id,n,problems)
}
