// GuildCast NPCs. Raw bind translations and rigid per-bone corner groups
// extracted from the original FBX. Coordinates are Y-up, +Z toward the customer.
function createGuildCast(T,records){
 const cache=new Map(),rigs=new WeakMap()
 const bytes=str=>Uint8Array.from(atob(str),ch=>ch.charCodeAt(0))
 async function read(p){
  const packed=new Blob([bytes(p.data)]).stream().pipeThrough(new DecompressionStream('deflate'))
  const [buf,atlas]=await Promise.all([
   new Response(packed).arrayBuffer(),
   new T.TextureLoader().loadAsync('data:image/png;base64,'+p.image)
  ])
  atlas.colorSpace=T.SRGBColorSpace
  atlas.flipY=false
  atlas.anisotropy=4
  const material=new T.MeshStandardMaterial({map:atlas,roughness:.78,metalness:0})
  let offset=0
  function next(n,scale){
   const data=scale?new Int16Array(buf,offset,n):new Uint16Array(buf,offset,n)
   offset+=n*2
   return scale?Float32Array.from(data,x=>x/scale):data
  }
  const parts=p.joints.map(([name,parent,pos,n,count])=>{
   let g=null
   if(count){
    g=new T.BufferGeometry()
    g.setAttribute('position',new T.BufferAttribute(next(n*3,4096),3))
    g.setAttribute('normal',new T.BufferAttribute(next(n*3,32766),3))
    g.setAttribute('uv',new T.BufferAttribute(next(n*2,32766),2))
    g.setIndex(new T.BufferAttribute(next(count),1))
    g.computeBoundingSphere()
   }
   return {name,parent,pos,g}
  })
  if(offset!==buf.byteLength)throw Error('GuildCast '+p.id)
  return {parts,material}
 }
 async function make(i){
  const p=records[i]
  if(!p)throw Error('Unknown GuildCast guest '+i)
  if(!cache.has(i))cache.set(i,read(p))
  const {parts,material}=await cache.get(i)
  // Never animate the caller's root transform or share animated objects.
  const guest=new T.Group(),root=new T.Group(),bone={}
  guest.name=p.id;guest.userData.castId=i
  root.name='GuildCast';root.scale.setScalar(1/p.h);guest.add(root)
  const nodes=parts.map(({name,pos,g})=>{
   const node=g?new T.Mesh(g,material):new T.Group()
   node.name=name;node.position.fromArray(pos)
   if(g){node.castShadow=true;node.receiveShadow=true}
   bone[name]=node
   return node
  })
  parts.forEach(({parent},j)=>(parent<0?root:nodes[parent]).add(nodes[j]))
  // The boots rotate about the ankle. Keep the planted heel or toe on
  // the floor, using the original sole profile rather than a guessed height.
  const leg=['Left','Right'].map(side=>{
   const thigh=bone[side+'UpperLeg'],shin=bone[side+'LowerLeg'],foot=bone[side+'Foot']
   const a=foot.geometry.getAttribute('position'),sole=[]
   for(let j=0;j<a.count;j++)sole.push(a.getY(j),a.getZ(j))
   return {thigh,shin,foot,sole,y:bone.HumanoidRootNode.position.y+bone.LowerTorso.position.y+thigh.position.y}
  })
  rigs.set(guest,{b:bone,leg,phase:i*1.77,rest:bone.UpperTorso.position.y})
  return guest
 }
 const ramp=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
 function pose(guest,time,action='idle',elapsed=0){
  const rig=rigs.get(guest)
  if(!rig)return
  const {b,phase,rest}=rig,{sin,cos,max}=Math
  const e=Math.max(0,elapsed),breath=sin(time*2.52+phase)
  const waving=action==='wave'?ramp(e/.38)*ramp((1.8-e)/.42):0
  const thanks=action==='thanks'?ramp(e/.4)*ramp((1.3-e)/.58):0
  const walk=action==='walk'?1:0,stride=e*8.6
  const cycle=walk*sin(stride),lift=walk*cos(stride)
  const wave=waving*sin((e-.35)*12)
  b.Root.position.set(.048*lift,0,0)
  b.LowerTorso.rotation.set(0,.063*cycle,0)
  b.UpperTorso.position.y=rest+.019*breath
  b.UpperTorso.rotation.set(.013*breath+.055*walk+.26*thanks,
    .034*sin(time*1.47+phase)-.149*cycle+.11*waving,-.024*lift-.045*waving)
  b.Head.rotation.set(-.017*breath-.038*walk+.22*thanks-.067*waving,
    .058*sin(.98*time+phase)+.082*cycle-.12*waving,.036*sin(1.7*time+phase)-.08*waving)
  for(const side of ['Left','Right']){
   const right=side==='Right',sign=right?-1:1
   const greet=right?waving:0,wrist=right?wave:0
   const bow=right?thanks:0
   const flex=max(0,sign*lift)
   b[side+'UpperLeg'].rotation.x=-.37*sign*cycle-.17*flex
   b[side+'LowerLeg'].rotation.x=.49*flex
   b[side+'Foot'].rotation.x=.27*sign*cycle-.19*flex
   b[side+'UpperArm'].rotation.set(.38*sign*cycle+.03*breath-1.29*greet-.46*bow,
    -.21*greet+.69*bow,.021*sign*(1+breath)-.31*greet+.16*bow)
   b[side+'LowerArm'].rotation.set(-.05-.059*breath-.18*walk-1.5*greet-.76*bow,
    -.32*greet+.68*bow,-.28*greet+.36*wrist+.52*bow)
   b[side+'Hand'].rotation.set(.05*breath-.29*greet,-.11*greet,.32*wrist-.09*bow)
  }
  if(walk){
   let floor=Infinity
   for(const {thigh,shin,foot,sole,y} of rig.leg){
    const a=thigh.rotation.x,c=a+shin.rotation.x,d=c+foot.rotation.x
    const ankle=y+shin.position.y*cos(a)-shin.position.z*sin(a)+foot.position.y*cos(c)-foot.position.z*sin(c)
    const C=cos(d),S=sin(d)
    for(let i=0;i<sole.length;i+=2)floor=Math.min(floor,ankle+sole[i]*C-sole[i+1]*S)
   }
   b.Root.position.y=-floor
  }
 }
 // Geometry and materials are shared by instances. Dispose after scene teardown.
 async function dispose(){
  for(const pack of cache.values()){
   const {parts,material}=await pack
   for(const p of parts)p.g?.dispose()
   material.map.dispose();material.dispose()
  }
  cache.clear()
 }
 return {make,pose,dispose}
}
