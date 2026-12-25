import {readFileSync as file} from 'node:fs'
import {Vector3,Ray,Triangle} from '../vendor/three.module.min.js'
const raw=file(new URL('Scale.glb',import.meta.url)),z=raw.readUInt32LE(12),doc=JSON.parse(raw.toString('utf8',20,20+z))
if(raw.length!==raw.readUInt32LE(8)||raw.length!==z+28+doc.buffers[0].byteLength)throw Error('length')
const info=JSON.parse(file(new URL('quality.json',import.meta.url)))
const [v,n,u,f]=doc.accessors.map(a=>{
 const b=doc.bufferViews[a.bufferView],view=raw.subarray(z+28+b.byteOffset,z+28+b.byteOffset+b.byteLength)
 return new (a.componentType===5123?Uint16Array:Float32Array)(view.buffer.slice(view.byteOffset,view.byteOffset+view.length))
})
if(![...v,...n,...u].every(Number.isFinite)||Math.max(...f)>=v.length/3)throw Error('bad attributes')
for(let i=0;i<n.length;i+=3)if(Math.abs(new Vector3().fromArray(n,i).length()-1)>1e-4)throw Error('bad normal')
const vec=i=>new Vector3().fromArray(v,i*3)
const shapes=info.parts.map(part=>{
 const tris=[]
 let volume=0
 for(let i=part.begin*3;i<3*(part.begin+part.count);i+=3){
  let [a,b,c]=[vec(f[i]),vec(f[i+1]),vec(f[i+2])]
  let t=new Triangle(a,b,c)
  if(t.getArea()<1e-9)throw Error('zero area')
  volume+=a.dot(b.clone().cross(c))/6
  tris.push(t)
 }
 if(volume<=0)throw Error('inverted '+part.name)
 return tris
})
const hit=new Vector3()
function cross(t,r){
 const v=[t.a,t.b,t.c]
 return v.some((a,i)=>{
  const delta=v[(i+1)%3].clone().sub(a),len=delta.length()
  return new Ray(a,delta.normalize()).intersectTriangle(r.a,r.b,r.c,false,hit)&&hit.distanceTo(a)<=len
 })
}
const loose=shapes.slice(1).map((parts,i)=>parts.some(t=>shapes[0].some(r=>cross(t,r)||cross(r,t)))?null:i+1).filter(Boolean)
console.log({unattached:loose,positiveVolumes:shapes.length,triangles:f.length/3})
if(loose.length)process.exitCode=1
