from pathlib import Path
import sys,os,json
src=Path(__file__).resolve().parent
sys.path.insert(0,str(src))
import cast as c
from cast import bpy,OUT,V,pi,sin,cos,radians
work=Path(os.environ['GUILD_WORK'])
args=sys.argv[sys.argv.index('--')+1:]
from mathutils import Matrix
from shutil import copyfile
import numpy as np
from collections import Counter
if args and args[0]=='dups':
    for i in list(map(int,args[1:])):
        c.reset()
        ob,rig=c.build(i)
        points={}
        for start,end,bone,color,what in c.g.chunks:
            for p in c.g.v[start:end]:
                u=tuple(round(k,5) for k in p)
                if u in points:print('duplicate',u,points[u],(bone,color,what))
                points[u]=bone,color,what
    raise SystemExit(0)
partial='partial' in args
meta=json.loads(((work/'check.json') if partial else (OUT/'Validation.json')).read_text(encoding='utf8'))
verified={}
def vec(v):return [round(float(x),5) for x in v]
def getverts(ob):
    ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    vs=ev.data.vertices
    a=np.empty(3*len(vs),'f')
    vs.foreach_get('co',a)
    q=np.asarray(ev.matrix_world)
    return (q[:3,:3]@a.reshape(-1,3).T).T+q[:3,3]
for k,data in meta.items():
    c.reset()
    path=OUT/'FBX'/k/(k+'.fbx')
    texture=path.with_name(k+'_BaseColor.png')
    if not path.exists():continue
    tmp=work/'RoundTrip'/k
    tmp.mkdir(exist_ok=True,parents=True)
    file=tmp/path.name
    copyfile(path,file)
    assert 'FINISHED' in bpy.ops.import_scene.fbx(filepath=str(file),use_image_search=False)
    sc=bpy.context.scene
    rig,=[o for o in sc.objects if o.type=='ARMATURE']
    ob,=[o for o in sc.objects if o.type=='MESH']
    mat,=ob.data.materials
    tx,=[node for node in mat.node_tree.nodes if node.type=='TEX_IMAGE']
    bpy.context.view_layer.update()
    start=getverts(ob)
    dims=np.ptp(start,axis=0)
    tris=len(ob.data.loop_triangles)
    bones=set(rig.data.bones.keys())
    uv=ob.data.uv_layers.active
    coords=np.array([p.uv[:] for p in uv.data])
    weights=Counter(len([w for w in v.groups if w.weight>.0001]) for v in ob.data.vertices)
    checks={'shape':max(abs(dims-data['size']))<.001,'floor':abs(start[:,2].min())<.0002,'topology':tris==data['mesh']['objects'][k]['tris'],'uv_bounds':len(ob.data.uv_layers)==1 and coords.min()>=0 and coords.max()<=1,'embedded':texture.read_bytes() in file.read_bytes(),'texture':list(tx.image.size)==[512,512] and tx.outputs[0].is_linked,'bones':len(bones)==17 and 'Root' in bones,'one_weight':set(weights)=={1},'scale':max(abs(x-1) for x in rig.scale)<1e-4}
    pose={}
    names=[v.name for v in ob.vertex_groups]
    assignment=np.array([names[max(v.groups,key=lambda a:a.weight).group] for v in ob.data.vertices])
    # Each rigid piece should undergo its joint transform, including all descendants.
    for joint,angle in [('RightUpperArm',70),('LeftLowerArm',80),('RightLowerLeg',85),('Head',26)]:
        bone=rig.pose.bones[joint]
        old=bone.matrix_basis.copy()
        base_matrix=rig.matrix_world @ bone.matrix
        affected=np.isin(assignment,[joint]+[b.name for b in bone.children_recursive])
        assert affected.any() and (~affected).any()
        bone.matrix_basis=Matrix.Rotation(radians(angle),4,'Z' if joint=='Head' else 'X')
        bpy.context.view_layer.update()
        moved=getverts(ob)
        dist=np.linalg.norm(moved-start,axis=1)
        pose[joint]=[angle,int((dist>.0001).sum()),round(float(dist.max()),3)]
        transform=np.asarray(rig.matrix_world @ bone.matrix @ base_matrix.inverted())
        expected=start.copy()
        expected[affected]=start[affected]@transform[:3,:3].T+transform[:3,3]
        err=float(np.linalg.norm(moved-expected,axis=1).max())
        pose[joint].extend([int(affected.sum()),round(err,7)])
        checks[joint]=np.isfinite(dist).all() and dist[affected].max()>.1 and err<.0001
        bone.matrix_basis=old
        bpy.context.view_layer.update()
    checks['pose_reset']=np.max(np.abs(getverts(ob)-start))<.0001
    print(k,'failed',[x for x,v in checks.items() if not v],vec(dims),vec(rig.scale),tris,pose,flush=True)
    verified[k]=dict(bytes=file.stat().st_size,tris=tris,dimensions=vec(dims),bones=len(bones),materials=len(ob.data.materials),pose=pose,checks={x:bool(v) for x,v in checks.items()})
dst=work/'reimport_trial.json' if partial else OUT/'Reimport.json'
dst.write_text(json.dumps(verified,indent=2),encoding='utf8')
if not partial:assert len(verified)==18 and all(all(d['checks'].values()) for d in verified.values())
