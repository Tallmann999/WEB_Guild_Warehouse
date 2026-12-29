"""Reverse triangulation along designed profile strips, retaining the exact game diagonal."""
import bpy,bmesh,json,csv,sys
from pathlib import Path
from collections import defaultdict,Counter
from mathutils import Vector
from math import *
D=Path(__file__).parent;R=D.parents[1]
sys.path.insert(0,str(D))
import hero,flora,gear,trophies,provisions
from form import Mesh
mods={i:lib for lib in [hero,flora,gear,trophies,provisions] for i in lib.BRIEF}
dist=R/'dist'
bpy.ops.wm.open_mainfile(filepath=str(dist/'Inventory.blend'))
sc=bpy.context.scene
stats=[]
for o in sorted(sc.objects,key=lambda o:o['WebID']):
 i=o['WebID'];d=o.data
 design=Mesh();mods[i].build(design,i)
 offset=0;panels=set();caps={};edges=set()
 def e(a,b):return tuple(sorted([a,b]))
 for v,fs,col in design.parts:
  for f in fs:
   f=[k+offset for k in f]
   edges.update(e(a,b) for a,b in zip(f,f[1:]+f[:1]))
   if len(f)==4:panels.add(frozenset(f))
  offset+=len(v)
 assert offset==len(d.vertices)
 pos=[v.co.copy() for v in d.vertices]
 faces=[list(f.vertices) for f in d.polygons]
 uv=[{l.vertex_index:tuple(d.uv_layers.active.data[l.index].uv) for l in (d.loops[k] for k in f.loop_indices)} for f in d.polygons]
 edgefaces=defaultdict(list)
 normals=[p.normal.copy() for p in d.polygons]
 for j,t in enumerate(faces):
  for a,b in zip(t,t[1:]+t[:1]):edgefaces[e(a,b)].append(j)
 seams=set();hard=set();candidates=[]
 for edge,pair in edgefaces.items():
  a,b=edge;j,k=pair
  if any(uv[j][p]!=uv[k][p] for p in (a,b)):seams.add(edge)
  angle=normals[j].angle(normals[k],pi)
  if angle>.91:hard.add(edge)
  if angle>.69 or edge in seams:continue
  t=faces[j]
  if t[(t.index(a)+1)%3]==b:a,b=b,a
  quad=[a,next(p for p in t if p not in edge),b,next(p for p in faces[k] if p not in edge)]
  native=frozenset(quad) in panels
  if not native and (edge in edges or angle>.018):continue
  normal=normals[j]+normals[k]
  points=[pos[p] for p in quad]
  delta=[q-p for p,q in zip(points,points[1:]+points[:1])]
  if any(u.cross(v).dot(normal)<1e-10 for u,v in zip(delta,delta[1:]+delta[:1])):continue
  skew=max(abs(u.normalized().dot(v.normalized())) for u,v in zip(delta,delta[1:]+delta[:1]))
  if skew>.985 or (not native and skew>.88):continue
  candidates.append((not native,skew+angle*.25,j,k,quad))
 used=set();new=[];tex=[]
 for _,score,j,k,q in sorted(candidates):
  if j in used or k in used:continue
  used.update((j,k));new.append(q);tex.append({**uv[j],**uv[k]})
 quads=len(new)
 for j,f in enumerate(faces):
  if j not in used:new.append(f);tex.append(uv[j])
 # Exact face and UV round-trip using a fixed first-to-third diagonal.
 def key(t,u):return tuple(sorted((p,*u[p]) for p in t))
 src=Counter(key(f,u) for f,u in zip(faces,uv))
 test=Counter(key(t,u) for f,u in zip(new,tex) for t in ([f] if len(f)==3 else [f[:3],[f[0],f[2],f[3]]]))
 assert src==test
 nd=bpy.data.meshes.new('Loops_%02d'%i)
 nd.from_pydata(pos,[],new);nd.update()
 nd.materials.append(d.materials[0])
 un=nd.uv_layers.new(name='SurfaceUV')
 for f,table in zip(nd.polygons,tex):
  f.use_smooth=True
  for k in f.loop_indices:un.data[k].uv=table[nd.loops[k].vertex_index]
 for ed in nd.edges:
  ed.use_seam=e(*ed.vertices) in seams
  ed.use_edge_sharp=e(*ed.vertices) in hard
 bm=bmesh.new();bm.from_mesh(nd)
 assert all(p.is_manifold for p in bm.edges)
 assert all(len(p.verts) in (3,4) and p.calc_area()>1e-10 for p in bm.faces)
 bm.free()
 o.data=nd;bpy.data.meshes.remove(d)
 o.show_all_edges=True;o['Quads']=quads;o['Seams']=len(seams)
 mod=o.modifiers.new('Game export • original diagonals','TRIANGULATE')
 mod.quad_method='FIXED';mod.show_viewport=False;mod.show_render=True
 stats.append((i,o['Title'],len(pos),quads,len(new)-quads,len(faces),len(seams),len(hard)))
 (D.parent/'built'/f'{i}.loops').write_text(json.dumps(new,separators=(',',':')))
with (dist/'Topology.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f,delimiter=';');w.writerow(['ID','Предмет','Вершины','Квады','Треугольные грани','В игре','UV-швы','Жёсткие рёбра']);w.writerows(stats)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(dist/'Inventory-Retopo.blend'),compress=True)
bpy.ops.wm.open_mainfile(filepath=str(dist/'Inventory-Retopo.blend'))
for o in bpy.context.scene.objects:
 assert len(o.data.uv_layers)==1 and all(n.image.packed_file for n in o.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE')
 assert len(o.data.polygons)==stats[o['WebID']][3]+stats[o['WebID']][4]
print('Retopo',len(stats),'quads',sum(r[3] for r in stats),'tri faces',sum(r[4] for r in stats),'game',sum(r[5] for r in stats),'min quads',min(r[3] for r in stats))
