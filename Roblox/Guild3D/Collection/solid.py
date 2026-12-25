import sys,json,os
from pathlib import Path
import numpy as np
root=Path(__file__).resolve().parent
os.chdir(root)
sys.path.insert(0,str(root.parent/'.tools/unwrap'))
import mcubes, manifold3d as md, xatlas
from scipy import ndimage as ndi
def convert(i):
 src=json.loads(Path('work/'+i+'.json').read_text())
 if 'p' in src:
    p=np.asarray(src['p'],dtype=np.float32);t=np.asarray(src['f'],dtype=np.uint32)
 else:
    M=src['M']
    grid=np.fromfile('work/'+i+'.raw',dtype='f4').reshape((M,M,M))
    sm=ndi.gaussian_filter(grid,.77)
    labels,n=ndi.label(sm>-.16)
    sizes=np.bincount(labels.flatten());sizes[0]=0
    keep=np.argsort(sizes)[-(1 if int(i) in (0,42,69,79,75,74,78,2,4,73,49) else 15):]
    sm[(labels!=0)&(~np.isin(labels,keep)|(sizes[labels]<45))]=-1
    v,f=mcubes.marching_cubes(sm,-.16017)
    v=((v[:,::-1]-1.5)/(M-4)-.5)*np.array(src['size'])*[1,-1,1]
    if np.sum(np.cross(v[f[:,0]],v[f[:,1]])*v[f[:,2]])<0:f=f[:,::-1]
    m=md.Manifold(md.Mesh(np.ascontiguousarray(v,'f4'),np.ascontiguousarray(f,'uint32')))
    if m.is_empty():raise ValueError((i,m.status()))
    m=m.simplify(.003)
    lo,hi=.003,.24
    best=None
    for _ in range(10):
       mid=(hi+lo)/2
       s=m.simplify(mid)
       if s.num_tri()>994:lo=mid
       else:hi=mid;best=s
    if best is None:raise ValueError((i,m.num_tri()))
    mesh=best.to_mesh()
    p=mesh.vert_properties[:,:3].copy();t=mesh.tri_verts.copy()
 atlas=xatlas.Atlas()
 atlas.add_mesh(p,t)
 po=xatlas.PackOptions();po.padding=4;po.resolution=768
 atlas.generate(pack_options=po)
 mapping,idx,uv=atlas[0]
 Path('work/'+i+'.uv').write_text(json.dumps(dict(p=p.tolist(),f=t.tolist(),mapping=mapping.tolist(),idx=idx.tolist(),uv=uv.tolist(),charts=atlas.chart_count)))
for i in sys.argv[1:]:convert(i)
