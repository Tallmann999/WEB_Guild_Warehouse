from pathlib import Path
import bpy, json, math, sys, os, numpy as np, bmesh
from math import sin,cos,pi,radians,atan2
from mathutils import Vector,Matrix,Euler
V=Path(__file__).parent
id=sys.argv[sys.argv.index('--')+1]
spec=next(s for s in json.loads((V/'cast.json').read_text(encoding='utf8')) if s['id']==id)
P=(V.parent/('../ThornR6/V2' if id=='Thorn' else id)).resolve()
stem=id+'_R6'+('_v2' if id=='Thorn' else '')
parts=json.loads((P/'Parts.json').read_text())

assert bpy.app.background, 'Run only in a clean background Blender session'
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
C=bpy.context
print('Session',bpy.data.filepath,C.mode,[o.name for o in C.selected_objects])
bpy.ops.wm.read_factory_settings(use_empty=True)
S=C.scene
S.render.fps=30; S.frame_start=1; S.frame_end=91
C.preferences.filepaths.save_version=0
def coll(name):
 c=bpy.data.collections.new(name);S.collection.children.link(c); return c
rigs=coll('00   ·   R6')
cols={k:coll(f'{i:02} · '+label) for i,(k,label) in enumerate([('Body','R6'),*spec['labels'].items()],1)}
stage=coll('07   ·   Студия')
def mat(name,path=None,rgb=None,rough=.82):
 m=bpy.data.materials.new(name); ns=m.node_tree.nodes; bs=next(n for n in ns if n.type=='BSDF_PRINCIPLED')
 bs.inputs['Roughness'].default_value=rough; bs.inputs['Specular IOR Level'].default_value=.18
 if path:
  t=ns.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(str(path));t.location=(-420,220);t.image.pack()
  m.node_tree.links.new(t.outputs['Color'],bs.inputs['Base Color'])
 else:bs.inputs['Base Color'].default_value=(*rgb,1)
 return m

materials={k:mat(k,P/(k+'.png')) for k in sorted(set(p['tex'] for p in parts))}
if id=='Hald':
 bs=next(n for n in materials['Bag'].node_tree.nodes if n.type=='BSDF_PRINCIPLED')
 bs.inputs['Metallic'].default_value=.29
 bs.inputs['Roughness'].default_value=.38
arm=bpy.data.armatures.new('Six body parts')
rig=bpy.data.objects.new(id+' / R6',arm);rigs.objects.link(rig);C.view_layer.objects.active=rig;rig.select_set(True)
arm.display_type='STICK'; rig.show_in_front=False
assert bpy.ops.object.mode_set(mode='EDIT')=={'FINISHED'}
joints={'Root':((0,0,0),(0,0,.7),None),'Torso':((0,0,2.01),(0,0,4),'Root'),'Head':((0,0,4),(0,0,5.1),'Torso')}
for side,s in [('Right',-1),('Left',1)]:
 joints[side+' Arm']=((s*1.52,0,3.54),(s*1.52,0,2.0),'Torso')
 joints[side+' Leg']=((s*.50,0,2.02),(s*.50,0,0),'Torso')
for n,(p,q,parent) in joints.items():
 b=arm.edit_bones.new(n);b.head=p;b.tail=q
 if parent: b.parent=arm.edit_bones[parent]
bpy.ops.object.mode_set(mode='OBJECT')

allmesh=[]
# One selectable mesh for each R6 bone and detachable accessory.
merged={}
for p in parts:
 key=(p['bone'],p['group'],p['tex'])
 g=merged.setdefault(key,dict(verts=[],tri=[],uv=[]))
 offset=len(g['verts'])//3
 g['tri']+=[[i+offset for i in t] for t in p['tri']]
 g['verts']+=p['verts'];g['uv']+=p['uv']
for (bone,group,tex),g in merged.items():
 n=bone if group=='Body' else tex
 verts=[(x,-z,y) for x,y,z in np.array(g['verts']).reshape((-1,3))]
 faces=g['tri'];uv=g['uv']
 m=bpy.data.meshes.new(n)
 m.from_pydata(verts,[],faces);m.update()
 assert len(uv)==len(m.loops)*2
 m.uv_layers.new(name='UV').data.foreach_set('uv',np.asarray(uv,dtype=np.float32))
 m.materials.append(materials[tex])
 for poly in m.polygons:poly.use_smooth=True
 if group=='Body' and n!='Head':
  m.set_sharp_from_angle(angle=radians(33))
 o=bpy.data.objects.new(n,m);cols[group].objects.link(o);o.parent=rig
 o.vertex_groups.new(name=bone).add(range(len(verts)),1.0,'REPLACE')
 md=o.modifiers.new('R6','ARMATURE');md.object=rig
 o['module']=group
 allmesh.append(o)

 # Mark the actual UV borders as editable seams, independent of hard edges.
 seam={}
 for face in m.polygons:
  indices=list(face.loop_indices)
  for a,b in zip(indices,indices[1:]+indices[:1]):
   edge=m.edges[m.loops[a].edge_index]
   pair=tuple(sorted([(m.loops[i].vertex_index,tuple(m.uv_layers.active.data[i].uv)) for i in (a,b)]))
   if edge.index in seam and seam[edge.index]!=pair:edge.use_seam=True
   seam[edge.index]=pair
 o['island_map']=tex+'.png'
 assert not m.validate()
C.view_layer.update()
def move(n,ang,loc=(0,0,0)):
 pb=rig.pose.bones[n]; axis=pb.bone.matrix_local.to_3x3();r=Euler(tuple(map(radians,ang)),'XYZ').to_matrix()
 pb.rotation_mode='QUATERNION'
 pb.rotation_quaternion=(axis.inverted()@r@axis).to_quaternion()
 pb.location=axis.inverted()@Vector(loc)
 pb.keyframe_insert('rotation_quaternion',frame=frame,group=n)
 pb.keyframe_insert('location',frame=frame,group=n)
M=Matrix(((1,0,0,0),(0,0,1,0),(0,-1,0,0),(0,0,0,1)))
poses={}
for walk in [False,True]:
 rig.animation_data_clear()
 for p in rig.pose.bones:p.matrix_basis=Matrix.Identity(4)
 clip='Walk' if walk else 'CarryIdle'
 N=30 if walk else 90
 frames=[]
 for frame in range(1,N+2):
  t=((frame-1)%N)*math.tau/N
  lean=sin(t)
  bounce=.04*(1-cos(2*t)) if walk else .021*(1-cos(t))
  move('Torso',(0,1.3*lean if walk else 0,3.8*cos(t) if walk else 0),(-.052*lean if walk else 0,0,bounce))
  move('Head',(1.4+(1.45 if walk else 2.75)*cos((2 if walk else 1)*t-.65),-1.6+1.5*sin(t),-2+(-3.2*cos(t) if walk else 5*sin(t-.4))))
  for side,sign in [('Right',-1),('Left',1)]:
   rest=spec[side.lower()]
   carry=rest<=-34
   w=0 if spec['id']=='Bran' else (1.45 if carry else 23)
   angle=rest+(w*(-sign)*cos(t) if walk else (-1.75 if carry else 2.1)*lean)
   move(side+' Arm',(angle,0,0 if carry else sign*-4))
   # Solve the supporting sole against the floor. Cancel torso sway on planted legs.
   phase=((frame-1)/N+(0 if sign<0 else .5))%1
   t0=phase*math.tau
   a=radians(-20*cos(t0)) if walk else 0
   lift=(.196*max(0,-sin(t0))**2) if walk else 0
   leg=rig.pose.bones[side+' Leg']
   pivot=leg.bone.head_local
   ground=min((cos(a)*v.co.z+sin(a)*v.co.y) for v in bpy.data.objects[side+' Leg'].data.vertices)
   rot=Matrix.Rotation(a,4,'X')
   stride=.696*(1-4*phase) if phase<=.5 else .696*(4*phase-3)
   shift=Vector((0, -stride if walk else 0,lift-ground))
   
   # z up and front along -Y. Rotation X<0 moves the foot forward.
   shift.y=-(stride if walk and phase<=.5 else (.696*cos(t0) if walk else 0))
   top=rig.pose.bones['Torso']
   def basis(p):
    return p.bone.matrix_local @ p.matrix_basis @ p.bone.matrix_local.inverted()
   transform=Matrix.Translation(shift)@rot
   local=leg.bone.matrix_local
   leg.matrix_basis=local.inverted()@basis(top).inverted()@transform@local
   leg.keyframe_insert('rotation_quaternion',frame=frame,group=leg.name)
   leg.keyframe_insert('location',frame=frame,group=leg.name)
  C.view_layer.update()
  data={}
  for pb in rig.pose.bones:
   if pb.name=='Root':continue
   tr=M@pb.matrix@pb.bone.matrix_local.inverted()@M.inverted()
   data[pb.name]=np.round([*tr.translation,*np.array(tr.to_3x3()).flatten()],7).tolist()
  frames.append(data)
 act=rig.animation_data.action;act.name=clip;act.use_fake_user=True
 poses[clip]=frames
 assert max(abs(u-v) for k in frames[0] for u,v in zip(frames[0][k],frames[-1][k]))<.00001
(P/'Motion.json').write_text(json.dumps(poses,separators=(',',':')))
S.frame_end=31


C.view_layer.update()
for ob in C.selected_objects:ob.select_set(False)
for ob in allmesh+[rig]:ob.select_set(True)
C.view_layer.objects.active=rig
S.frame_set(1)
total=sum(len(o.data.loop_triangles) for o in allmesh)
assert total<=1500 and len(allmesh)>=11 and all(len(v.groups)==1 and v.groups[0].weight==1 for o in allmesh for v in o.data.vertices)
assert bpy.ops.export_scene.gltf(filepath=str(P/(stem+'.glb')),export_format='GLB',use_selection=True,export_yup=True,export_image_format='JPEG',export_jpeg_quality=94,export_image_quality=94,export_animations=True,export_frame_range=False,export_animation_mode='ACTIONS',export_extras=True,export_optimize_animation_size=False)=={'FINISHED'}
S.frame_set(5)
for ob in allmesh:ob.select_set(False)
def place(ob,loc,target):
 ob.location=loc
 ob.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def light(name,loc,energy,size,color,aim=(0,0,2.7)):
 l=bpy.data.lights.new(name,'AREA');l.energy=energy;l.shape='DISK';l.size=size;l.color=color
 o=bpy.data.objects.new(name,l);stage.objects.link(o);place(o,loc,aim)
S.world=bpy.data.worlds.new('Dusk');S.world.color=(.34,.38,.48)
light('Key',(-4.2,-6.5,9),920,5.1,(1,.84,.69))
light('Fill',(5.6,-4,6),645,4.6,(.78,.88,1))
light('Rim',(1.8,3.8,7.9),1500,3.4,(1,.67,.40))
light('Halo',(-3,4,5),550,4,(.48,.76,1))
def plane():
 m=bpy.data.meshes.new('Studio');m.from_pydata([(-100,-100,-.005),(100,-100,-.005),(100,100,-.005),(-100,100,-.005)],[],[(0,1,2,3)])
 m.materials.append(mat('Slate',rgb=(.027,.058,.068)))
 o=bpy.data.objects.new('Ground',m);stage.objects.link(o)
plane()
cd=bpy.data.cameras.new('Portrait');cd.type='ORTHO';cd.ortho_scale=7.25;cam=bpy.data.objects.new('Portrait',cd);S.camera=cam;stage.objects.link(cam)
def angle(a):
 a=radians(a)
 place(cam,(18*sin(a)-.235,-18*cos(a),5.65),(-.235,0,2.745))
angle(-19)
S.render.engine='CYCLES';S.cycles.samples=4;S.cycles.max_bounces=2;S.cycles.use_denoising=True; S.cycles.use_adaptive_sampling=True
S.view_settings.view_transform='Khronos PBR Neutral'
S.render.resolution_x=750; S.render.resolution_y=820; S.render.resolution_percentage=100
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGB'
S.render.use_persistent_data=True
def render(file):
 S.render.filepath=str(file)
 assert bpy.ops.render.render(write_still=True)=={'FINISHED'}

S.render.resolution_x=940; S.render.resolution_y=982;S.cycles.samples=5
for screen in bpy.data.screens:
 for ar in screen.areas:
  if ar.type=='VIEW_3D':
   ar.spaces.active.region_3d.view_perspective='CAMERA'
   ar.spaces.active.shading.type='SOLID';ar.spaces.active.shading.color_type='TEXTURE'
   ar.spaces.active.overlay.show_overlays=False
for im in bpy.data.images:
 if im.packed_file:im.filepath='//'+im.name
S.render.filepath='//Portrait.png'
assert bpy.ops.wm.save_as_mainfile(filepath=str(P/(stem+'.blend')))=={'FINISHED'}
if 'render' in args:render(P/'Portrait.png')
print('EXPORT OK',id,total,len(allmesh))
