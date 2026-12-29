// Blender emits mesh nodes below an identity armature object. In glTF skinned
// meshes belong at scene level; keep the joint hierarchy and skin intact.
const fs=require('node:fs'),path=require('node:path');
const file=path.resolve(__dirname,'../Thorn_R6_v2.glb'),src=fs.readFileSync(file);
const offset=20+src.readUInt32LE(12),doc=JSON.parse(src.toString('utf8',20,offset));
const scene=doc.scenes[doc.scene];
let changed=false;
for(const index of [...scene.nodes]){
 const parent=doc.nodes[index];
 if(!parent.children || parent.matrix || parent.translation || parent.rotation || parent.scale)continue;
 parent.children=parent.children.filter(i=>{
  if(doc.nodes[i].skin===undefined)return true;
  changed=true;scene.nodes.push(i);return false;
 });
 if(!parent.children.length)delete parent.children;
}
if(changed){
 const json=Buffer.from(JSON.stringify(doc)),pad=Buffer.alloc((4-json.length%4)%4,32);
 const dst=Buffer.concat([src.subarray(0,20),json,pad,src.subarray(offset)]);
 dst.writeUInt32LE(dst.length,8);dst.writeUInt32LE(json.length+pad.length,12);
 fs.writeFileSync(file,dst);
}
