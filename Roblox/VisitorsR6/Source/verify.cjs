const fs=require('node:fs'),path=require('node:path');
const kit=process.env.ART3D||path.join(require('node:os').homedir(),'.codex/skills/art-to-3d/scripts');
const validate=require(path.join(kit,'lib/check.cjs'));
for(const {id} of require('./cast.json')){
const root=path.resolve(__dirname,'..',id==='Thorn'?'../ThornR6/V2':id),stem=id+'_R6'+(id==='Thorn'?'_v2':'');
const file=path.join(root,stem+'.glb'),src=fs.readFileSync(file);
const offset=20+src.readUInt32LE(12),inputDoc=JSON.parse(src.toString('utf8',20,offset));
const scene=inputDoc.scenes[inputDoc.scene];
let changed=false;
for(const index of [...scene.nodes]){
 const parent=inputDoc.nodes[index];
 if(!parent.children || parent.matrix || parent.translation || parent.rotation || parent.scale)continue;
 parent.children=parent.children.filter(i=>{
  if(inputDoc.nodes[i].skin===undefined)return true;
  changed=true;scene.nodes.push(i);return false;
 });
 if(!parent.children.length)delete parent.children;
}
if(changed){
 const json=Buffer.from(JSON.stringify(inputDoc)),pad=Buffer.alloc((4-json.length%4)%4,32);
 const dst=Buffer.concat([src.subarray(0,20),json,pad,src.subarray(offset)]);
 dst.writeUInt32LE(dst.length,8);dst.writeUInt32LE(json.length+pad.length,12);
 fs.writeFileSync(file,dst);
}



const bytes=fs.readFileSync(path.join(root,stem+'.glb'));
const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
const counts=Object.fromEntries(doc.meshes.map(m=>[m.name,m.primitives.reduce((a,p)=>a+doc.accessors[p.indices].count/3,0)]));
const job={id:stem,quality:'light',kind:'prop',triangleMin:300,triangleLimit:1500,exception:'',clips:doc.animations.map(a=>a.name)};
if(job.clips.length!==2||!job.clips.includes('Walk')||!job.clips.includes('CarryIdle'))throw Error(stem);
validate(bytes,{id:job.id,loops:job.clips,limit:1500},job).then(r=>{
 const report={...r,LOD:0,trianglesByMesh:counts,visibleMeshes:doc.meshes.length,skins:doc.skins.length,joints:doc.skins[0].joints.length,usedTextureCount:doc.images.length};
 fs.writeFileSync(path.join(root,'LOD.json'),JSON.stringify(report,null,2));console.log(stem,r.triangles,r.bytes,r.errors,r.warnings);
}).catch(e=>{console.error(e.message.slice(0,600));process.exitCode=1});


}
