from pathlib import Path
import sys,os,json
src=Path(__file__).resolve().parent
sys.path.insert(0,str(src))
import cast as c
from cast import bpy,OUT,V,pi,sin,cos,radians
work=Path(os.environ['GUILD_WORK'])
args=sys.argv[sys.argv.index('--')+1:]
sys.path.insert(0,str(Path(os.environ["GF_SKILLS"])/"blender-asset-qa"/"scripts"))
import review_shots
assert 'FINISHED' in bpy.ops.wm.open_mainfile(filepath=str(OUT/'GuildCast.blend'),load_ui=False)
obs=[o for o in bpy.context.scene.objects if o.type=='MESH']
assert len(obs)==18
for ob in obs:
    assert ob.parent.type=='ARMATURE' and len(ob.parent.data.bones)==17
    image,=[n.image for n in ob.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE']
    assert image.packed_file and list(image.size)==[512,512]
print('18/18 packed and rigged',flush=True)
for mode in ('random','wire'):
    print(review_shots.run(objects=['A02_Thorn'],out=str(work/(mode+'.png')),views=['front','right','back','three_quarter'],mode=mode,res=320))
