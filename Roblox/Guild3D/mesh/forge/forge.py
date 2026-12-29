"""Blender headless modeling pass. Right-handed design coordinates: Y up, Z forward."""
from pathlib import Path
import bpy,bmesh,sys,json,numpy as np
from math import *
D=Path(__file__).parent
sys.path.insert(0,str(D))
from form import Mesh
import hero
first='--pilot' in sys.argv
draft='--draft' in sys.argv
modules=[hero]
if not first:
 import flora,gear,provisions,trophies
 modules.extend([flora,gear,provisions,trophies])
M=D.parent
out=M/('concept' if draft or first else 'built')
out.mkdir(exist_ok=True)
cards=json.loads((M/'cards.json').read_text(encoding='utf-8'))
F={i:mod for mod in modules for i in mod.BRIEF}
ids=[24,19,6] if first else [24,19,6]+[i for i in range(84) if i not in (24,19,6)]
assert all(i in F for i in ids)
(M/('pilot.md' if first else 'Design.md')).write_text('# Конструкция предметов и четыре вида\n\nСпереди проверять узнаваемость. Сбоку проверять толщину. Сзади — конструкцию креплений. В три четверти — посадку и материал. У тонких предметов показать также вид снизу в просмотрщике.\n\n'+'\n\n'.join('**%02d · %s**  \n%s'%(i,cards[i]['name'],F[i].BRIEF[i]) for i in ids),encoding='utf-8')
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
coll=bpy.data.collections.new('The Lootkeeper  /  84')
sc.collection.children.link(coll)
def material(name,metal,rough):
 mat=bpy.data.materials.new(name)
 mat.use_nodes=True
 nd=mat.node_tree.nodes
 node=nd.new('ShaderNodeVertexColor');node.layer_name='Pigment';node.location=(-420,250)
 bs=next(n for n in nd if n.type=='BSDF_PRINCIPLED')
 bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
 mat.node_tree.links.new(node.outputs['Color'],bs.inputs['Base Color'])
 return mat
mats=[material('Hand painted',.015,.64),material('Tempered',.32,.36),material('Enamel',.08,.27)]
report={}
for i in ids:
 m=Mesh();F[i].build(m,i)
 vs=[];fs=[];rgb=[]
 for v,f,c in m.parts:
  fs.extend([[len(vs)+k for k in face] for face in f]);vs.extend(v)
  rgb.extend([[int(c[j:j+2],16) for j in (0,2,4)]]*len(v))
 pts=np.array(vs,dtype=float)
 lo,hi=pts.min(0),pts.max(0)
 pts-=(lo+hi)/2
 pts*=1.53/max(hi-lo)
 pts[:,1]-=pts[:,1].min()
 data=bpy.data.meshes.new('I%d'%i)
 data.from_pydata([(x,-z,y) for x,y,z in pts],[],fs)
 data.update()
 bm=bmesh.new();bm.from_mesh(data)
 bmesh.ops.triangulate(bm,faces=list(bm.faces),quad_method='BEAUTY',ngon_method='EAR_CLIP')
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 bad=sum(not e.is_manifold for e in bm.edges)
 if bad or any(f.calc_area()<1e-10 for f in bm.faces):print('FAULT',i,bad,min(f.calc_area() for f in bm.faces),flush=True)
 for e in bm.edges:e.smooth=e.is_manifold and e.calc_face_angle(0)<.91
 for f in bm.faces:f.smooth=True
 bm.to_mesh(data);bm.free();data.update()
 ob=bpy.data.objects.new('I%02d  %s'%(i,cards[i]['name']),data);coll.objects.link(ob)
 ob.location=(i%12*2.15,-(i//12)*2.12,0)
 ob['WebID']=i;ob['Triangles']=len(data.polygons);ob['Title']=cards[i]['name']
 # Bake local occlusion from hemispherical samples. No projection of any card or silhouette.
 normals=np.array([(v.normal.x,v.normal.z,-v.normal.y) for v in data.vertices])
 colors=np.array(rgb,dtype=float)
 if i==24 and not draft:
  start=0
  for j,(verts,faces,colname) in enumerate(m.parts):
   for k in range(len(verts)):
    if (j==0 and k>=57) or (j==1 and k>=48) or (j==2 and k%9>=5) or (j==3 and k%4>=2):
     colors[start+k]=[35,24,22]
    elif j in (0,1,2):
     colors[start+k]*=np.array([.92,.98,1.055])
     if (k*1033)%29<3: colors[start+k]*=np.array([1.13,.77,.53])
   start+=len(verts)
 if i==19 and not draft:
  for k in range(80):
   colors[k]*=(1.24,.77,1.18,.92,1.21,.72,1.08,.88)[k%8]
 if i in (6,7) and not draft:
  for k,c in enumerate(colors):
   if c[0]>157 and c[1]<96:colors[k]*=np.array([1.08,1.13,.97])*(.84+pts[k][1]*.19)
   if c[1]>170 and c[0]>200 and c[2]<160:colors[k]*=.80+pts[k][1]*.17
 if not draft:
  from mathutils.bvhtree import BVHTree
  from mathutils import Vector
  tree=BVHTree.FromPolygons([v.co for v in data.vertices],[tuple(f.vertices) for f in data.polygons],all_triangles=True)
  directions=[Vector((cos(k*2.4)*sqrt(1-z*z),sin(k*2.4)*sqrt(1-z*z),z)) for k in range(32) for z in [(k+.5)/16-1]]
  for v in data.vertices:
   p=v.co+v.normal*.003;total=0
   for d in directions:
    w=d.dot(v.normal)
    if w<.04:continue
    hit=tree.ray_cast(p,d,.35)[3]
    if hit is not None:total+=w*(1-hit/.35)
   colors[v.index]*=max(.58,1.-total*.055)
 rng=np.random.default_rng(i)
 colors*=np.clip(1+normals[:,1:2]*.115+rng.normal(0,.037,(len(pts),1)),.75,1.26)
 colors=colors.clip(0,255).round().astype(int)
 col=data.color_attributes.new(name='Pigment',type='BYTE_COLOR',domain='POINT')
 for k,c in enumerate(colors):col.data[k].color_srgb=(*tuple(c/255),1)
 data.materials.append(mats[1 if 18<=i<=28 else 2 if 15<=i<=17 or i>=66 else 0])
 verts=[[*(round(x,5) for x in p),*map(int,c),0,0,*(round(x,5) for x in n)] for p,c,n in zip(pts,colors,normals)]
 tris=[list(p.vertices) for p in data.polygons]
 result={'v':verts,'f':tris}
 if not draft:
  from skin import paint
  result['render']=paint(i,ob,pts,normals,colors,M/'originals'/f'{i}.png',out,verts,tris)
 (out/f'{i}.json').write_text(json.dumps(result,separators=(',',':')))
 report[i]={'id':i,'title':cards[i]['name'],'vertices':len(verts),'triangles':len(tris),'nonManifold':bad}
 print('MESH',i,len(tris),flush=True)
if not first and not draft:
 for screen in bpy.data.screens:
  for a in screen.areas:
   if a.type=='VIEW_3D':
    v=a.spaces.active;v.shading.color_type='TEXTURE';v.shading.light='STUDIO';v.overlay.show_overlays=False
    v.region_3d.view_distance=21;v.region_3d.view_location=(11.82,-6.4,.4);v.region_3d.view_perspective='ORTHO'
    from mathutils import Quaternion
    v.region_3d.view_rotation=Quaternion((1,0,0),.81)
 old=json.loads((M/'report.json').read_text(encoding='utf-8'))
 (M/'report.json').write_text(json.dumps([report[i] for i in range(84)]+old[84:],ensure_ascii=False,indent=1),encoding='utf-8')
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.wm.save_as_mainfile(filepath=str(M.parent/'dist/Inventory.blend'),compress=True)
 assert sum(r['nonManifold'] for r in report.values())==0
 assert max(r['triangles'] for r in report.values())<=1000
print('DONE',len(report),sum(r['triangles'] for r in report.values()))
