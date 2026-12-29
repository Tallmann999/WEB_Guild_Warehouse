import os, bpy, json, sys, pathlib, importlib, math
from mathutils import Vector
root=pathlib.Path.cwd()
def write(f,d): (root/'QA'/f).write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf8')
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
parts=json.loads((root/'Source/geometry.json').read_text())
mat=bpy.data.materials.new('Thorn_LeatherAndPelt')
mat.use_nodes=True
nodes=mat.node_tree.nodes
bs=nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.92
im=nodes.new('ShaderNodeTexImage')
im.location=(-450,300)
im.image=bpy.data.images.load(str(root/'Thorn_BaseColor.png'))
mat.node_tree.links.new(im.outputs['Color'],bs.inputs['Base Color'])
def xyz(x,y,z):return ((x-290)/113,-z/120,(783-y)/128)
arm=bpy.data.armatures.new('Hunter')
rig=bpy.data.objects.new('Thorn',arm)
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
def bone(name,parent,p,q):
 b=arm.edit_bones.new(name);b.head=xyz(*p);b.tail=xyz(*q)
 if parent:b.parent=arm.edit_bones[parent]
bone('Root',None,(290,783,0),(290,704,0))
bone('LowerTorso','Root',(285,516,0),(285,430,0))
bone('UpperTorso','LowerTorso',(285,430,0),(290,225,0))
bone('Head','UpperTorso',(290,225,0),(300,90,-18))
for side,x,a in [('Right',218,[(179,255,1),(148,407,27),(218,341,92),(245,293,104)]),('Left',356,[(403,255,0),(418,397,0),(414,504,25),(415,556,30)])]:
 p='UpperTorso'
 for i,t in enumerate(['UpperArm','LowerArm','Hand']):
  bone(side+t,p,a[i],a[i+1]);p=side+t
 bone(side+'UpperLeg','LowerTorso',(x,506,0),(x,635,0))
 bone(side+'LowerLeg',side+'UpperLeg',(x,635,0),(x,727,0))
 bone(side+'Foot',side+'LowerLeg',(x,727,0),(x,761,77))
bpy.ops.object.mode_set(mode='OBJECT')
meshes=[]
for part in parts:
 name=part['name']
 m=bpy.data.meshes.new(name)
 a=part['verts']
 m.from_pydata([(x,-z,y) for x,y,z in zip(*[iter(a)]*3)],[],part['tri'])
 m.update()
 o=bpy.data.objects.new(name,m);scene.collection.objects.link(o)
 for poly in m.polygons:poly.use_smooth=True
 uv=m.uv_layers.new(name='UVMap')
 uv.data.foreach_set('uv',part['uv'])
 m.materials.append(mat)
 g=o.vertex_groups.new(name=part['bone']);g.add(list(range(len(m.vertices))),1.0,'REPLACE')
 o.parent=rig;o.modifiers.new('Skin','ARMATURE').object=rig
 meshes.append(o)
bpy.context.view_layer.update()
path=pathlib.Path(os.environ['GF_SKILLS'])/'blender-asset-qa/scripts'
sys.path.insert(0,str(path))
import qa_check
rep=qa_check.run(objects=[o.name for o in meshes],profile='roblox')
write('Geometry.json',rep)
print('RESULT',rep['pass'],rep['errors'][:18],rep['warnings'][:10])
if '--test' in sys.argv:sys.exit()
from mathutils import Matrix, Euler
sys.path.insert(0,str(pathlib.Path(os.environ['GF_SKILLS'])/'blender-character-rigging/scripts'))
import rig_check
# Blender 5 does not support stepped slices on bpy collections.
exec(compile(pathlib.Path(rig_check.__file__).read_text(encoding="utf-8").replace("verts[:: ", "list(verts)[:: "),rig_check.__file__,"exec"),rig_check.__dict__)
rr=rig_check.run(armature=rig.name,meshes=[o.name for o in meshes],profile='roblox')
write('Skeleton.json',rr)
print('RIG',rr.get('errors'),rr.get('warnings',[])[:3])
motion=json.loads((root/'Source/motion.json').read_text())
scene.render.fps=30
scene.frame_start=1;scene.frame_end=31
basis=Matrix.Rotation(math.pi/2,4,'X')
rig.animation_data_create()
acts=[]
for label,frames,stride in [('VisitIdle',motion['idle'],3),('VisitWalk',motion['walk'],1)]:
 act=bpy.data.actions.new(label)
 rig.animation_data.action=act
 act.use_fake_user=True
 for idx,frame in enumerate(frames):
  for pb in rig.pose.bones:
   spec=frame.get(pb.name,[0,0,0])
   local=Euler(spec[:3],'ZYX').to_matrix().to_4x4()
   if len(spec)>3:local.translation=Vector(spec[3:])
   cv=basis.inverted() @ pb.bone.matrix_local.to_3x3().to_4x4()
   pb.matrix_basis=cv.inverted() @ local @ cv
   pb.keyframe_insert(data_path='rotation_quaternion',frame=1+stride*idx,group=pb.name)
   pb.keyframe_insert(data_path='location',frame=1+stride*idx,group=pb.name)
 acts.append(act)
scene.frame_set(1)
bpy.context.view_layer.update()
for act in acts:
 rig.animation_data.action=act
 for frame in [1,9,16,24,31]:
  scene.frame_set(frame)
  bpy.context.view_layer.update()
  deps=bpy.context.evaluated_depsgraph_get()
  for o in meshes:
   if o.name in ('Sole_Left','Sole_Right'):
    ev=o.evaluated_get(deps)
    pts=[ev.matrix_world@v.co for v in ev.data.vertices]
    print('POSE',act.name,frame,o.name,round(min(p.z for p in pts),4),round(sum(p.y for p in pts)/len(pts),4))
rig.animation_data.action=acts[0]
scene.frame_set(1)

bpy.ops.object.select_all(action='SELECT')
bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.gltf(filepath=str(root/'Thorn.glb'),export_format='GLB',export_animations=True,export_animation_mode='ACTIONS',export_all_influences=False,export_yup=True)
# Keep skinned mesh nodes at scene level. The armature wrapper is an identity node.
import struct
gpath=root/'Thorn.glb'
binary=gpath.read_bytes()
offset=20+struct.unpack_from('<I',binary,12)[0]
g=json.loads(binary[20:offset])
for idx in list(g['scenes'][0]['nodes']):
 obj=g['nodes'][idx]
 if not any(k in obj for k in ('rotation','scale','translation','matrix')):
  for child in list(obj.get('children',[])):
   if 'skin' in g['nodes'][child]:
    obj['children'].remove(child)
    g['scenes'][0]['nodes'].append(child)
src=json.dumps(g,separators=(',',':')).encode()
src+=b' '*(-len(src)%4)
gpath.write_bytes(binary[:8]+struct.pack('<II',len(binary)-offset+20+len(src),len(src))+binary[16:20]+src+binary[offset:])
bpy.ops.export_scene.fbx(filepath=str(root/'Thorn.fbx'),use_selection=True,apply_unit_scale=True,apply_scale_options='FBX_SCALE_ALL',add_leaf_bones=False,bake_anim=True,bake_anim_use_all_actions=True,bake_anim_use_nla_strips=False,bake_anim_simplify_factor=0,path_mode='COPY',embed_textures=True,axis_forward='-Z',axis_up='Y')
im.image.pack()
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   s=area.spaces.active;s.shading.type='MATERIAL';s.overlay.show_overlays=False;s.region_3d.view_distance=10;s.region_3d.view_location=(0,0,3);s.region_3d.view_rotation=(.7071,.7071,0,0);s.region_3d.view_perspective='ORTHO'
bpy.ops.object.select_all(action='DESELECT')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Thorn.blend'))
for ext in ['fbx','glb']:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 if ext=='fbx':bpy.ops.import_scene.fbx(filepath=str(root/'Thorn.fbx'))
 else:bpy.ops.import_scene.gltf(filepath=str(root/'Thorn.glb'))
 mm=[o for o in bpy.context.scene.objects if o.type=='MESH']
 print('EXTRA',[(o.name,len(o.data.vertices)) for o in mm if o.name not in {p['name'] for p in parts}])
 mm=[o for o in mm if o.name in {p['name'] for p in parts}]
 assert len(mm)==len(parts)
 pts=[o.matrix_world@v.co for o in mm for v in o.data.vertices]
 dims=[max(v[i] for v in pts)-min(v[i] for v in pts) for i in range(3)]
 result=dict(actions=[a.name for a in bpy.data.actions],meshes=len(mm),bones=sum(len(a.bones) for a in bpy.data.armatures),tris=sum(len(o.data.loop_triangles) for o in mm),bounds=dims,missing_uv=sum(not o.data.uv_layers for o in mm),unweighted=sum(not v.groups for o in mm for v in o.data.vertices),textures=[list(i.size) for i in bpy.data.images if i.type=='IMAGE'])
 print(ext,result);write(ext+'.json',result)
