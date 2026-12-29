from pathlib import Path
import bpy, json,sys
assert bpy.app.background
sys.path.insert(0,str(Path.home()/'.codex/skills/blender-asset-qa/scripts'))
import qa_check
base=Path(__file__).parent.parent
for c in json.loads((base/'Source/cast.json').read_text(encoding='utf8')):
 id=c['id']
 P=(base/('../ThornR6/V2' if id=='Thorn' else id)).resolve()
 stem=id+'_R6'+('_v2' if id=='Thorn' else '')
 bpy.ops.wm.open_mainfile(filepath=str(P/(stem+'.blend')),load_ui=False)
 obs=[o for o in bpy.context.scene.objects if o.type=='MESH' and o.get('module')]
 qa=qa_check.run(objects=[o.name for o in obs],profile='roblox')
 print('RESULT',id,qa['pass'],str(qa['errors'])[:350],str(qa['warnings'])[:350],str(qa.get('floating'))[:220])
 (P/'MeshQA.json').write_text(json.dumps(qa,ensure_ascii=False,indent=2),encoding='utf8')
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.context.scene.render.fps=30
 assert bpy.ops.import_scene.gltf(filepath=str(P/(stem+'.glb')),disable_bone_shape=True)=={'FINISHED'}
 meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
 assert sum(len(o.data.loop_triangles) for o in meshes)==qa['total_tris'] if 'total_tris' in qa else len(meshes)==len(obs)
 assert all(o.data.uv_layers.active and o.find_armature() for o in meshes)
 assert len(bpy.data.actions)==2
 for a in bpy.data.actions:print('CLIP',a.name,tuple(a.frame_range))
