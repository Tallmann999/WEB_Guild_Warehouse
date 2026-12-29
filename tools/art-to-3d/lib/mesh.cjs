'use strict'
const {dep}=require('./deps.cjs')
const T=dep('three'), sharp=dep('sharp')
const {sin,cos,hypot,sqrt,min,max,abs,atan2,PI,exp,pow,round}=Math,tau=2*PI,D=PI/180
const clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=x=>clamp(x)**2*(3-2*clamp(x))
const ramp=(t,a,b)=>smooth((t-a)/(b-a)),lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),shade=(c,k)=>c.map(x=>x*k)
const vec=a=>new T.Vector3(...a),sum=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i])
const rot=(a,rx=0,ry=0,rz=0)=>vec(a).applyEuler(new T.Euler(rx*D,ry*D,rz*D,'YXZ')).toArray()
function curve(rows,t){
 if(t<=rows[0][0])return rows[0].slice(1)
 for(let i=1;i<rows.length;i++)if(t<=rows[i][0])return lerp(rows[i-1].slice(1),rows[i].slice(1),(t-rows[i-1][0])/(rows[i][0]-rows[i-1][0]))
 return rows.at(-1).slice(1)
}

async function source(file,[width,height]){
 const {data,info}=await sharp(file).toColourspace('srgb').removeAlpha().raw().toBuffer({resolveWithObject:true})
 const n=info.width,h=info.height,k=Math.min(n/width,h/height)
 const ox=Math.floor((n-width*k)/2+.05),oy=Math.floor((h-height*k)/2+.05)
 return (x,y)=>{
  const u=clamp(ox+(x+.5)*k-.5,0,n-1.001),v=clamp(oy+(y+.5)*k-.5,0,h-1.001)
  const i=3*((u|0)+n*(v|0)),a=u%1,b=v%1
  const at=j=>mix(mix(data[j],data[j+3],a),mix(data[j+n*3],data[j+n*3+3],a),b)
  return [at(i),at(i+1),at(i+2)]
 }
}
function atlas(s=1024,init=[90,53,24]){
 const bytes=Buffer.alloc(s*s*3);for(let i=0;i<bytes.length;i+=3)for(let k=0;k<3;k++)bytes[i+k]=init[k]
 function patch(rect,fn,pad=6){
  const [x,y,w,h]=rect
  for(let j=-pad;j<h+pad;j++)for(let i=-pad;i<w+pad;i++){
   const X=x+i,Y=y+j
   if(X<0||Y<0||X>=s||Y>=s)continue
   const c=fn(clamp((i+.5)/w),clamp((j+.5)/h))
   const p=(Y*s+X)*3
   for(let k=0;k<3;k++)bytes[p+k]=clamp(round(c[k]),0,255)
  }
 }
 const image=()=>sharp(bytes,{raw:{width:s,height:s,channels:3}})
 return {patch,bytes,image}
}
const jpg=(a,size=512,quality=92)=>a.image().resize(size,size).jpeg({quality,chromaSubsampling:'4:4:4'}).toBuffer()
const at=([x,y,w,h],u,v)=>[(x+u*w)/1024,(y+v*h)/1024]
const quat=(a)=>new T.Quaternion().setFromEuler(new T.Euler(...a.map(t=>t*D),'ZXY')).toArray()
class Geometry{
 constructor(mat,scale){this.mat=mat;this.scale=scale;this.p=[];this.uv=[];this.indices=[];this.js=[];this.ws=[];this.colors=[];this.parts={}}
 section(name){this.label=name;this.parts[name]??=0}
 vertex(p,uv,j=0,color=[1,1,1]){
  const i=this.p.length/3
  this.p.push(...p.map(v=>v*this.scale));this.uv.push(...uv)
  if(Array.isArray(j)){this.js.push(j[2]===1?0:j[0],j[2]===0?0:j[1],0,0);this.ws.push(1-j[2],j[2],0,0)}
  else{this.js.push(j,0,0,0);this.ws.push(1,0,0,0)}
  this.colors.push(...color)
  return i
 }
 tri(i,j,k,rev=false){
  if(rev)this.indices.push(i,k,j);else this.indices.push(i,j,k)
  this.parts[this.label]++
 }
 grid(w,h,fun,rev=false){
  const rows=[]
  for(let j=0;j<=h;j++){
   const a=[];rows.push(a)
   for(let i=0;i<=w;i++){
    a.push(fun(i/w,j/h,i,j))
    if(i&&j){
     const b=rows[j-1];this.tri(b[i-1],b[i],a[i-1],rev);this.tri(a[i-1],b[i],a[i],rev)
    }
   }
  }
  return rows
 }
 // Surfaces with singular tips have fans instead of zero-area quads.
 loft(n,m,fn,rev=false){
  const rows=this.grid(n,m-1,(u,v,i,j)=>fn(u,(j+1)/(m+1),j+1),rev)
  for(let i=0;i<n;i++){
   const u=(i+.5)/n
   this.tri(fn(u,0,0),rows[0][i+1],rows[0][i],rev)
   this.tri(fn(u,1,m+1),rows.at(-1)[i],rows.at(-1)[i+1],rev)
  }
 }
 normals(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3));geo.setIndex(this.indices);geo.computeVertexNormals()
  const keys=[],join=new Map(),normal=geo.attributes.normal,n=[]
  for(let i=0;i<normal.count;i++){
   const p=this.p.slice(3*i,3*i+3).map(v=>round(v*1e5)).join('/')
   keys.push(p)
   const nn=new T.Vector3().fromBufferAttribute(normal,i)
   join.set(p,(join.get(p)||new T.Vector3()).add(nn))
  }
  keys.forEach(k=>{const q=join.get(k).normalize();if(q.lengthSq()<.5)throw Error('normal '+k);n.push(...q.toArray())})
  geo.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
  geo.computeTangents()
  this.tangents=geo.attributes.tangent.array
  return n
 }
}
class Model{
 constructor(spec){
  this.s=spec;this.shapes=[];this.bones=[];this.clips=[];this.materials=[];this.maps=[]
 }
 geometry(mat){const g=new Geometry(mat,this.s.scale);this.shapes.push(g);return g}
 bone(name,point,parent=-1){
  this.bones.push({name,point,parent})
  return this.bones.length-1
 }
 texture(name,bytes){const index=this.maps.length;this.maps.push({name,bytes});return {index}}
 clip(name,length,loop=true){
  const tracks=[]
  this.clips.push({name,tracks})
  return (bone,f,steps=32,path='rotation')=>{
   const time=[],keys=[]
   for(let i=0;i<=steps;i++){
    time.push(i/steps*length)
    const v=f(loop&&i===steps?0:i/steps)
    keys.push(...(path==='rotation'?(v.length===4?v:quat(v)):path==='scale'?v:v.map(x=>x*this.s.scale)))
   }
   tracks.push({bone,path,time,keys})
  }
 }
 save(){
  const {s}=this, rig=this.bones.length>0
  const total=this.shapes.reduce((a,g)=>a+g.indices.length/3,0)
  if(total>s.limit)throw Error('budget exceeded '+total)
  const bufferViews=[],accessors=[],blocks=[]
  let size=0
  function block(data,target){
   const b=Buffer.from(data.buffer,data.byteOffset,data.byteLength)
   bufferViews.push({buffer:0,byteOffset:size,byteLength:b.length,target})
   const pad=Buffer.alloc((4-b.length%4)%4);blocks.push(b,pad);size+=b.length+pad.length
   return bufferViews.length-1
  }
  function attr(list,type,kind=5126,target=undefined,bounds=false){
   const E=({5126:Float32Array,5123:Uint16Array,5121:Uint8Array})[kind],data=new E(list),units={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[type]
   if(!data.every(Number.isFinite))throw Error('nonfinite')
   const a={bufferView:block(data,target),componentType:kind,count:data.length/units,type}
   if(bounds){
    const extremes=f=>Array.from({length:units},(_,k)=>f(...data.filter((_,i)=>i%units===k)))
    a.min=extremes(min);a.max=extremes(max)
   }
   return accessors.push(a)-1
  }
  const primitives=this.shapes.map(g=>{
   console.log(s.id,g.indices.length/3,JSON.stringify(g.parts))
   const attributes={POSITION:attr(g.p,'VEC3',5126,34962,true),NORMAL:attr(g.normals(),'VEC3',5126,34962),TEXCOORD_0:attr(g.uv,'VEC2',5126,34962)}
   if(rig) Object.assign(attributes,{JOINTS_0:attr(g.js,'VEC4',5121,34962),WEIGHTS_0:attr(g.ws,'VEC4',5126,34962)})
   if(this.materials[g.mat].normalTexture)attributes.TANGENT=attr(g.tangents,'VEC4',5126,34962)
   if(g.colors.some(c=>c!==1))attributes.COLOR_0=attr(g.colors,'VEC3',5126,34962)
   return {attributes,indices:attr(g.indices,'SCALAR',5123,34963),material:g.mat}
  })
  const nodes=this.bones.map(({name,point,parent})=>({name,translation:sub(point,parent===-1?[0,0,0]:this.bones[parent].point).map(x=>x*s.scale)}))
  this.bones.forEach(({parent},i)=>{if(parent!==-1)(nodes[parent].children??=[]).push(i)})
  const ibm=[]
  this.bones.forEach(({point})=>ibm.push(...new T.Matrix4().makeTranslation(...point.map(x=>-x*s.scale)).elements))
  const skins=rig?[{joints:nodes.map((_,i)=>i),skeleton:0,inverseBindMatrices:attr(ibm,'MAT4')}]:undefined
  const model=nodes.push({mesh:0,skin:rig?0:undefined,name:s.id})-1
  const animations=this.clips.map(({name,tracks})=>{
   const samplers=[],channels=[],inputs=new Map()
   for(const {bone,path,time,keys} of tracks){
    if(!inputs.has(time.length))inputs.set(time.length,attr(time,'SCALAR',5126,undefined,true))
    channels.push({sampler:samplers.length,target:{node:bone,path}})
    samplers.push({input:inputs.get(time.length),output:attr(keys,path==='rotation'?'VEC4':'VEC3'),interpolation:'LINEAR'})
   }
   return {name,samplers,channels}
  })
  const images=this.maps.map(({name,bytes})=>({name,bufferView:block(bytes),mimeType:bytes[0]===137?'image/png':'image/jpeg'}))
  const doc={asset:{version:'2.0',generator:'Art to 3D'},scene:0,scenes:[{nodes:rig?[0,model]:[model]}],nodes,meshes:[{name:s.id,primitives}],skins,animations:animations.length?animations:undefined,materials:this.materials,images,textures:images.map((_,source)=>({source})),accessors,bufferViews,buffers:[{byteLength:size}]}
  const string=Buffer.from(JSON.stringify(doc)),json=Buffer.concat([string,Buffer.alloc((4-string.length%4)%4,32)])
  const u32=(...nums)=>Buffer.from(new Uint32Array(nums).buffer)
  const b=Buffer.concat([u32(0x46546c67,2,28+json.length+size,json.length,0x4e4f534a),json,u32(size,0x004e4942),...blocks])
  return b
 }
}


// All atlas regions use a 1024-unit square. The actual texture resolution is independent.
async function studio(spec,sheet){
 const m=new Model(spec), g=m.geometry(0), regions={}, color=atlas(), light=atlas(1024,[0,0,0]), finish=atlas(1024,[255,210,0])
 const src=await source(sheet,spec.sheetFrame)
 let glows=false,metal=false
 function paint(key,rect,sample,rough=.8,met=0,emit=null){
  regions[key]=rect
  color.patch(rect,sample)
  if(emit){glows=true;light.patch(rect,(u,v)=>emit(sample(u,v),u,v))}
  if(rough!==.8||met){metal=true;finish.patch(rect,()=>[255,rough*255,met*255])}
 }
 function vertex(p,key,u,v,j,c){
   if(!regions[key])throw Error('Missing UV region '+key)
   return g.vertex(p,at(regions[key],u,v),j,c)
 }
 async function bake(){
  const pbr={baseColorTexture:m.texture('Color',await jpg(color,spec.texture,94)),metallicFactor:0,roughnessFactor:.8}
  const mat={name:spec.id,pbrMetallicRoughness:pbr}
  if(glows){mat.emissiveTexture=m.texture('Glow',await jpg(light,256,92));mat.emissiveFactor=[.82,.82,.82]}
  if(metal){pbr.metallicFactor=1;pbr.roughnessFactor=1;pbr.metallicRoughnessTexture=m.texture('Finish',await jpg(finish,128))}
  // Reserve material 0 for the atlas, followed by any auxiliary surfaces (e.g. glass).
  m.materials.unshift(mat)
  return m.save()
 }
 return {m,g,src,v:vertex,paint,bake,s:spec}
}
module.exports={T,Model,Geometry,studio,atlas,jpg,at,curve,vec,sub,sum,rot,source,lerp,shade,ramp,smooth,clamp,mix,D,tau}