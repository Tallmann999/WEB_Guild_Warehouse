import * as T from '../../../vendor/three.module.min.js'
import fs from 'node:fs'
const ids=process.argv.slice(2)
for(let i of ids){
 const {p,f,parts}=JSON.parse(fs.readFileSync(process.env.TMP+'/guild-food/'+i+'.json'))
 const verts=p.map(a=>new T.Vector3(...a))
 const tri=f.map(t=>t.map(k=>verts[k]))
 const ray=new T.Ray(),pt=new T.Vector3()
 function test(A,B){
  let faces=tri.slice(B.begin,B.begin+B.count)
  for(let face of tri.slice(A.begin,A.begin+A.count))for(let j=0;j<3;j++){
   let x=face[j],y=face[(j+1)%3]
   ray.origin.copy(x);ray.direction.subVectors(y,x).normalize()
   for(let abc of faces)if(ray.intersectTriangle(...abc,false,pt)&&pt.distanceToSquared(x)<=x.distanceToSquared(y))return true
  }
  return false
 }
 let sets=parts.map((o,j)=>[j])
 for(let [j,a] of parts.entries())for(let [k,b] of parts.entries()){
  if(k<=j||sets[j]===sets[k])continue
  if(test(a,b)||test(b,a)){let s=[...sets[j],...sets[k]];for(let u of s)sets[u]=s}
 }
 console.log(i,[...new Set(sets)].map(a=>a.map(j=>parts[j].name).join(' ')))
}
