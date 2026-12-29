"""Blender background. Pass the Ten_Characters_Textured directory after --."""
import bpy,sys,json
from pathlib import Path
from mathutils import Vector
base=Path(sys.argv[-1])
report=[]
for f in sorted(base.glob('Character_*/Character_*.fbx')):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    assert 'FINISHED' in bpy.ops.import_scene.fbx(filepath=str(f),use_image_search=False)
    obs=[o for o in bpy.context.scene.objects if o.type=='MESH']
    def bounds(objects):
        v=[o.matrix_world @ p.co for o in objects for p in o.data.vertices]
        low=Vector(map(min,zip(*v))); high=Vector(map(max,zip(*v)))
        vec=lambda a: [round(x,4) for x in a]
        return dict(size=vec(high-low),center=vec((high+low)*.5),floor=round(low.z,5),tris=sum(len(o.data.loop_triangles) for o in objects))
    report.append(dict(name=f.stem,**bounds(obs),materials=len(set(s.material for o in obs for s in o.material_slots)),bones=sum(len(a.bones) for a in bpy.data.armatures),meshes={o.name:bounds([o]) for o in obs}))
    print(f.stem,bounds(obs))
Path(__file__).resolve().parents[1].joinpath("References.json").write_text(json.dumps(report,indent=2),encoding='utf8')
