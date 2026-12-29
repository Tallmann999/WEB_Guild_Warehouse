// Standalone UV/manifold verification and optional local turntable contact sheet.
// Run node wolf-test.cjs --preview to redraw the six views.
const path=require('node:path')
const root=process.env.ART_TO_3D || path.join(require('node:os').homedir(),'.codex/skills/art-to-3d/scripts')
const {T,atlas,source,vec,rot,sum,lerp,shade,ramp,mix}=require(path.resolve(root,'lib/mesh.cjs'))
const out=require('./wolf.json')
const tris=out.flatMap(p=>p.tri.map((vi,i)=>({name:p.name,idx:i,v:vi.map(x=>p.verts.slice(3*x,3*x+3)),uv:vi.map((x,j)=>[p.uv[6*i+2*j],1-p.uv[6*i+2*j+1]])})))
function hit(a,b){
 for(const q of [a,b])for(let i=0;i<3;i++){
  const [x,y]=q[i],[u,v]=q[(i+1)%3]
  const proj=([p,r])=>(p-x)*(v-y)-(r-y)*(u-x)
  const d=a.map(proj),e=b.map(proj)
  if(Math.max(...d)<=Math.min(...e)+1e-10||Math.max(...e)<=Math.min(...d)+1e-10)return false
 }
 return true
}
let err=0
for(const [i,t] of tris.entries()){
 for(let j=0;j<i;j++)if(hit(t.uv,tris[j].uv)){
   if(err++<15)console.log('Overlap',t.name,t.idx,tris[j].name,tris[j].idx)
 }
}
console.log('UV overlaps',err)
if(err)process.exitCode=1
async function render(){
 const S=1024,a=atlas(S,[221,205,186]),color=await source(path.resolve(__dirname,'../Wolf.png'),[1024,1024])
 const z=new Float32Array(S*S).fill(-100)
 const cam=[[0,0],[0,-19],[0,-95],[0,85],[0,180],[-81,0]]
 for(const [k,[pitch,yaw]] of cam.entries()){
  const dx=172+340*(k%3),dy=255+512*(k>2)
  const xfm=p=>vec(p).sub(vec([1.54,3.34,.51])).applyAxisAngle(vec([0,1,0]),yaw*Math.PI/180).applyAxisAngle(vec([1,0,0]),pitch*Math.PI/180)
  for(const t of tris){
   const ps=t.v.map(xfm),n=ps[1].clone().sub(ps[0]).cross(ps[2].clone().sub(ps[0])).normalize()
   if(n.z<0)continue
   const [[x0,y0,z0],[x1,y1,z1],[x2,y2,z2]]=ps.map(p=>[p.x*149+dx,-p.y*149+dy,p.z])
   const A=x1-x0,B=y1-y0,C=x2-x0,D=y2-y0,det=A*D-C*B
   if(Math.abs(det)<.01)continue
   for(let y=Math.floor(Math.min(y0,y1,y2));y<=Math.ceil(Math.max(y0,y1,y2));y++)for(let x=Math.floor(Math.min(x0,x1,x2));x<=Math.ceil(Math.max(x0,x1,x2));x++){
    const u=((x-x0)*D-(y-y0)*C)/det,v=((y-y0)*A-(x-x0)*B)/det,w=1-u-v
    if(Math.min(u,v,w)<0)continue
    const d=w*z0+u*z1+v*z2,i=x+y*S
    if(d<=z[i])continue
    z[i]=d
    const pos=[0,1].map(j=>(t.uv[0][j]*w+t.uv[1][j]*u+t.uv[2][j]*v)*S)
    const rgb=shade(color(...pos),.885+.2*n.dot(vec([-.4,.3,.85])))
    for(let j=0;j<3;j++)a.bytes[3*i+j]=Math.min(255,rgb[j])
   }
  }
 }
 await a.image().png().toFile(path.resolve(__dirname,'wolf-views.png'))
}
if(process.argv.includes('--preview'))render()
