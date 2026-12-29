import bpy,json,sys
from pathlib import Path
assert bpy.app.background
bpy.ops.wm.read_factory_settings(use_empty=True)
p=Path(__file__).parent.parent
bpy.context.scene.render.fps=30
assert bpy.ops.import_scene.gltf(filepath=str(p/'Thorn_R6_v2.glb'),disable_bone_shape=True)=={'FINISHED'}
obs=[o for o in bpy.context.scene.objects if o.type=='MESH']
rig=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
print('Meshes in scene',[(o.name,len(o.data.loop_triangles)) for o in obs],len(rig.data.bones),len(bpy.data.materials),len(bpy.data.actions))
assert len(obs)==11 and sum(len(o.data.loop_triangles) for o in obs)==1488
assert len(rig.data.bones)==7 and len(bpy.data.materials)==7
assert all(o.data.uv_layers.active and o.find_armature()==rig for o in obs)
assert all(any(n.type=='TEX_IMAGE' and n.image and n.image.size[0]>0 for n in m.node_tree.nodes) for m in bpy.data.materials)
assert bpy.data.actions
def pose(frame):
 bpy.context.scene.frame_set(frame)
 return {n:b.matrix.copy() for n,b in rig.pose.bones.items()}
def delta(a,b):
 return max(abs(a[i][j]-b[i][j]) for i in range(4) for j in range(4))
action=bpy.data.actions[0]
lo,hi=map(round,action.frame_range)
a,b,c=pose(lo),pose(lo+23),pose(hi)
assert max(delta(a[k],c[k]) for k in a)<.0001
assert delta(a['Right Arm'],b['Right Arm'])>.01
print('GLB reimport passed',lo,hi,action.name,len(obs))
