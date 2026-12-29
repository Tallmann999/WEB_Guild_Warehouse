from pathlib import Path
import sys,os,json
src=Path(__file__).resolve().parent
sys.path.insert(0,str(src))
import cast as c
from cast import bpy,OUT,V,pi,sin,cos,radians
work=Path(os.environ['GUILD_WORK'])
args=sys.argv[sys.argv.index('--')+1:]
tools=Path(os.environ['GF_SKILLS'])
for path in ['blender-asset-qa','blender-character-rigging']:
    sys.path.insert(0,str(tools/path/'scripts'))
import qa_check, rig_check
# Blender 5.0 collection slice steps require a list.
import inspect
exec(inspect.getsource(rig_check.run).replace('verts = ob.data.vertices','verts = list(ob.data.vertices)'),vars(rig_check))
c.reset()
out={}
strict='final' in args
if strict:args.remove('final')
only=set(map(int,args))
previous=json.loads((OUT/'Validation.json').read_text(encoding="utf8")) if strict and only else {}
for n,i in enumerate(range(18) if strict or not only else sorted(only)):
    ob,rig=c.build(i)
    g=c.g
    if previous and i not in only:
        result=previous[g.code]
        assert result["mesh"]["pass"] and result["rig"]["pass"]
        assert result["mesh"]["objects"][g.code]["tris"]==len(ob.data.polygons)
        out[g.code]=result
        for node in ob.data.materials[0].node_tree.nodes:
            if node.type=='TEX_IMAGE':node.image.pack()
        rig.location.x=(n%6-2.5)*5.25
        rig.location.y=(n//6)*6
        continue
    findings=qa_check.run(objects=[ob.name],profile='roblox',eps=.00025,tol=.004,uv=strict)
    bones=rig_check.run(armature=rig.name,meshes=[ob.name],profile='roblox')
    print(findings['errors']+findings['warnings']+bones['errors']+bones['warnings'],flush=True)
    out[g.code]=dict(name=g.name,role=g.job,mesh=findings,rig=bones,size=[round(x,4) for x in ob.dimensions],eyes=round(g.xyz((0,0,4.478)).z,4),min_y_below_counter=round(min(p.y for p in g.v if p.z<3.1),4))
    if strict:
        assert findings['pass'] and bones['pass']
        c.export(ob,rig)
        for node in ob.data.materials[0].node_tree.nodes:
            if node.type=='TEX_IMAGE':node.image.pack()
    rig.location.x=(n%6-2.5)*5.25
    rig.location.y=(n//6)*6
    (work/'check.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf8')
if strict:
    (OUT/'Validation.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf8')
    for s in bpy.context.screen.areas:
        if s.type=='VIEW_3D':
            sp=s.spaces.active
            sp.shading.type='SOLID';sp.shading.color_type='TEXTURE'
            sp.overlay.show_overlays=False
            sp.region_3d.view_distance=33
            sp.region_3d.view_location=(0,5,2.9)
            sp.region_3d.view_rotation=V((0,1,-.58)).to_track_quat('-Z','Y')
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'GuildCast.blend'),compress=True)
