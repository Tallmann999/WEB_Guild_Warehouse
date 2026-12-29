import bpy,bmesh,json
from pathlib import Path
p=Path(__file__).resolve().parents[2]
assert Path(bpy.data.filepath).name=='Inventory.blend'
sc=bpy.context.scene
assert len(sc.objects)==84
q=[]
for obj in sc.objects:
 i=obj['WebID'];d=obj.data
 tex=next(n.image for n in d.materials[0].node_tree.nodes if n.type=='TEX_IMAGE')
 assert tex.packed_file and len(d.uv_layers)>0
 assert d.materials[0].node_tree.nodes.get('Principled BSDF').inputs['Base Color'].links[0].from_node.image==tex
 bm=bmesh.new();bm.from_mesh(d)
 assert all(e.is_manifold for e in bm.edges)
 assert len(bm.faces)<=1000 and all(f.calc_area()>1e-10 for f in bm.faces)
 bm.free()
 q.append((i,len(d.polygons),tex.size[0]))
assert sorted(k[0] for k in q)==list(range(84))
print('PASSED',len(q),min(t for i,t,n in q),max(t for i,t,n in q),sum(t for i,t,n in q),sum(n==384 for i,t,n in q))
