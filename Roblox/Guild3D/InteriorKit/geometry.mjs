import * as T from '../vendor/three.module.min.js'
import {createRequire} from 'node:module'
import fs from 'node:fs'
const require=createRequire(import.meta.url)
export const {PNG}=require('pngjs')
const V=T.Vector3,v=(...a)=>new V(...a),{min,max,abs,sin,cos,hypot,PI}=Math
export const tau=PI*2,sg=[-1,1]
export const defs={},meta={}
let sheet,r
for(let line of fs.readFileSync('../InteriorStudy/Atlas/objects.txt','utf8').trim().split(/\r?\n/)){
 let q=line.split('|')
 if(q.length===2){sheet=q[0];r=0;continue}
 let [title,stages,size,mat,slot,note,action]=q
 meta[sheet+'-'+(++r)]={title,stages,size,mat,slot,note,action}
}
let current,M
export function obj(id,name,fn,tex=256){
 current=defs[id]={id,name,...meta[id],parts:[],tex,tri:0}
 M=new T.Matrix4();fn()
 let b=new T.Box3()
 for(let p of current.parts)for(let a of p.xyz)b.expandByPoint(a)
 current.ext=b.getSize(v()).toArray()
 if(!meta[id])throw Error(id)
}
export function at(x,y,z,fn,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){
 let prev=M;M=M.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).scale(v(sx,sy,sz)).setPosition(x,y,z));fn();M=prev
}
function patch(pts,uv,idx,w,h,m,smooth=false){
 const xyz=pts.map(a=>v(...a).applyMatrix4(M)),ns=pts.map(()=>v())
 for(let i=0;i<idx.length;i+=3){
 let [a,b,c]=idx.slice(i,i+3),N=new T.Triangle(xyz[a],xyz[b],xyz[c]).getNormal(v())
 if(N.lengthSq()<.9)throw Error('degenerate '+current.name+' '+m)
 for(let j of [a,b,c])ns[j].add(N)
 }
 if(smooth)for(let j=0;j<pts.length;j+=smooth){let n=ns[j].clone().add(ns[j+smooth-1]);ns[j]=n.clone();ns[j+smooth-1]=n}
 for(let n of ns)n.normalize()
 current.parts.push({xyz,ns,uv,idx,w,h,m})
 current.tri+=idx.length/3
}
export function face(pts,m,uv=null){
 let [a,b,c]=pts.map(p=>v(...p)),d=v(...pts.at(-1)),w=a.distanceTo(b),h=a.distanceTo(d)
 patch(pts,uv||(pts.length===4?[[0,1],[1,1],[1,0],[0,0]]:[[0,1],[1,1],[.5,0]]),pts.length===4?[0,1,2,0,2,3]:[0,1,2],w,h,m)
}
export function box(x,y,z,w,h,d,m='oak',front=m,top=m,back=m,side=m){
 let a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2,u=z-d/2,g=z+d/2
 face([[a,l,g],[b,l,g],[b,t,g],[a,t,g]],front)
 face([[b,l,u],[a,l,u],[a,t,u],[b,t,u]],back)
 face([[b,l,g],[b,l,u],[b,t,u],[b,t,g]],side)
 face([[a,l,u],[a,l,g],[a,t,g],[a,t,u]],side)
 face([[a,t,g],[b,t,g],[b,t,u],[a,t,u]],top)
 face([[a,l,u],[b,l,u],[b,l,g],[a,l,g]],m)
}
// Profiles are ordered from base to crown, first and last column meet at the back seam.
export function lathe(x,y,z,profile,m,n=10,k=1,cap=true,warp=null,smooth=true,turn=tau){
 let pts=[],uv=[],ix=[],N=n+1,l=[0],radius=max(...profile.map(p=>p[1]))
 for(let j=1;j<profile.length;j++)l.push(l.at(-1)+hypot(profile[j][0]-profile[j-1][0],profile[j][1]-profile[j-1][1]))
 for(let j=0;j<profile.length;j++)for(let i=0;i<=n;i++){
 let [dy,r,dx=0,dz=0]=profile[j],a=i/n*turn-PI,rr=r*(warp?warp(a,j):1)
 pts.push([x+dx+rr*sin(a),y+dy,z+dz+rr*k*cos(a)])
 uv.push([i/n,1-l[j]/l.at(-1)])
 let q=j*N+i;if(i<n&&j<profile.length-1)ix.push(q,q+1,q+N+1,q,q+N+1,q+N)
 }
 if(smooth)patch(pts,uv,ix,radius*turn,l.at(-1),m,turn===tau?N:false)
 else for(let j=0;j<profile.length-1;j++)for(let i=0;i<n;i++){let q=j*N+i;face([pts[q],pts[q+1],pts[q+N+1],pts[q+N]],m)}
 if(cap)for(let j of [0,profile.length-1]){
 let [dy,r,dx=0,dz=0]=profile[j],a=[],b=[],indices=[]
 for(let i=0;i<n;i++){a.push(pts[j*N+i]);b.push([.5+.5*sin(i/n*tau-PI),.5-.5*cos(i/n*tau-PI)])}
 for(let i=1;i<n-1;i++)indices.push(...(j?[0,i,i+1]:[0,i+1,i]))
 patch(a,b,indices,r*2,r*2*k,Array.isArray(cap)?cap[j?1:0]:m)
 }
}
export function drum(x,y,z,r,h,m,n=10,cap=true){lathe(x,y-h/2,z,[[0,r],[h,r]],m,n,1,cap)}
export function ball(x,y,z,w,h,d,m,n=8){
 lathe(x,y,z,[[-.48*h,w*.17],[-.27*h,.425*w],[.04*h,.5*w],[.335*h,.37*w],[.48*h,.14*w]],m,n,d/w)
}
export function rod(a,b,r,m,n=5,end=r){
 let start=v(...a),delta=v(...b).sub(start),prev=M
 M=M.clone().multiply(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),delta.clone().normalize())).setPosition(start))
 lathe(0,0,0,[[0,r],[delta.length(),end]],m,n,1,false);M=prev
}
export function loop(x,y,z,R,r,m,n=12,s=4){
 let pts=[],uv=[],ix=[]
 for(let j=0;j<=s;j++)for(let i=0;i<=n;i++){
 let t=tau*i/n,a=tau*j/s,k=R+r*cos(a),q=pts.length
 pts.push([x+k*sin(t),y+r*sin(a),z+k*cos(t)]);uv.push([i/n,j/s])
 if(i<n&&j<s)ix.push(q,q+1,q+n+2,q,q+n+2,q+n+1)
 }
 patch(pts,uv,ix,tau*R,tau*r,m,n+1)
}
export function slab(poly,z,d,m,front=m,back=m){
 let x=poly.map(p=>p[0]),y=poly.map(p=>p[1]),w=max(...x)-min(...x),h=max(...y)-min(...y)
 let pt=poly.map(p=>new T.Vector2(...p))
 if(T.ShapeUtils.isClockWise(pt))poly=poly.slice().reverse()
 let ids=T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(...p)),[]).flat()
 for(let q of sg)patch(poly.map(p=>[...p,z+q*d/2]),poly.map(([a,b])=>[(a-min(...x))/w,1-(b-min(...y))/h]),q===1?ids:ids.slice().reverse(),w,h,q===1?front:back)
 for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length];face([[...a,z-d/2],[...b,z-d/2],[...b,z+d/2],[...a,z+d/2]],m)}
}
export function bevel(x,y,z,w,h,d,b,m,f=m,back=m){
 let path=(u,v,q)=>[[-u+q,-v],[u-q,-v],[u,-v+q],[u,v-q],[u-q,v],[-u+q,v],[-u,v-q],[-u,-v+q]].map(([i,j])=>[x+i,y+j])
 slab(path(w/2,h/2,b),z,d,m,f,back)
}
export function leaf(a,b,w,m){
 let A=v(...a),B=v(...b),C=A.clone().lerp(B,.53),D=B.clone().sub(A),S=v(0,1,0).cross(D).normalize().multiplyScalar(w/2)
 if(!S.lengthSq())S=v(w/2,0,0)
 let P=[A,C.clone().sub(S),C.clone().add(v(0,w*.27,0)),C.clone().add(S),B].map(a=>a.toArray()),I=[0,1,2,2,1,4,0,2,3,3,2,4]
 if(new T.Triangle(...P.slice(0,3).map(p=>v(...p))).getNormal(v()).y<0)I.reverse()
 for(let i=0;i<2;i++)patch(P,[[.5,1],[0,.49],[.5,.49],[1,.49],[.5,0]],i?I.slice().reverse():I,w,D.length(),m)
}
