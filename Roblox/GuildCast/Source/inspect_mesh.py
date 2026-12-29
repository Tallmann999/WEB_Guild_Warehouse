from pathlib import Path
import sys,os,json
src=Path(__file__).resolve().parent
sys.path.insert(0,str(src))
import cast as c
from cast import bpy,OUT,V,pi,sin,cos,radians
work=Path(os.environ['GUILD_WORK'])
args=sys.argv[sys.argv.index('--')+1:]
from mathutils.bvhtree import BVHTree
from collections import defaultdict
import inspect
sys.path.insert(0,str(Path(os.environ["GF_SKILLS"])/"blender-asset-qa"/"scripts"))
import qa_check
def diagnose(a,b,ts,vs):
    for typ,ls in [('co',a),('back',b)]:
        for i,j in sorted(ls)[:16]:
            print(typ,*[describe(ts[k][0]) for k in (i,j)])
def describe(i):
    g=c.g
    k=part[i];s,e,b,col,tag=g.chunks[k]
    return (k,col,tag,*[round(x,3) for x in sum(g.v[s:e],V())/(e-s)])
qa_check.diagnose=diagnose
exec(inspect.getsource(qa_check.run).replace('zf = _describe(zf_pairs)','diagnose(zf_pairs,contact_pairs,tris,verts); zf = _describe(zf_pairs)'),vars(qa_check))
c.reset()
for i in list(map(int,args)) or range(18):
    ob,rig=c.build(i)
    g=c.g
    part=[k for k,(s,e,*_) in enumerate(g.chunks) for t in range(s,e)]
    tris=[tuple(p.vertices) for p in ob.data.polygons]
    vol=defaultdict(float)
    for tri in tris:
        a,b,d=[g.v[i] for i in tri]
        vol[part[tri[0]]]+=a.cross(b).dot(d)/6
    for k,v in vol.items():
        if v<0:print("neg",describe(g.chunks[k][0]),v)
    bvh=BVHTree.FromPolygons(g.v,tris,all_triangles=True,epsilon=.0001)
    groups=list(range(len(g.chunks)))
    def root(k):
        while groups[k]!=k:k=groups[k]
        return k
    for k,m in bvh.overlap(bvh):
        a,b=(root(part[tris[j][0]]) for j in [k,m])
        if a!=b:groups[a]=b
    islands=defaultdict(list)
    for k in range(len(groups)):islands[root(k)].append(k)
    for vals in sorted(islands.values(),key=len,reverse=True)[1:]:print('island',len(vals),[describe(g.chunks[k][0]) for k in vals[:3]])
    r=qa_check.run(objects=[ob.name],profile='roblox',eps=.00025,tol=.004,uv=False)
    print(r['errors'],flush=True)
