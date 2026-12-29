"""Set a clean catalog viewport in Blender and audit the actual packed data blocks."""
import bpy,sys,json
from pathlib import Path
from mathutils import Quaternion
D=Path(__file__).parent
out=D.parent/'dist'/'Inventory.blend'
bpy.ops.wm.open_mainfile(filepath=str(out))
report=json.loads((D/'report.json').read_text(encoding="utf-8"))
names=['Луковица','Морковь','Соус','Хлеб','Монета','Рунная плита','Амулет с драконом','Гримуар','Янтарное сердце','Портальный ключ','Слизень','Кабан']
cards=bpy.data.collections.new('01 • Карточки 2D')
extra=bpy.data.collections.new('02 • Дополнения')
scene=bpy.context.scene
for c in [cards,extra]:scene.collection.children.link(c)
for i in range(96):
    ob=next(o for o in scene.objects if o.get('WebID')==i)
    title=report[i]['title'] if i<84 else names[i-84]
    ob.name=f'I{i:02}  {title}'
    ob['Title']=title
    ob['Triangles']=len(ob.data.polygons)
    assert ob['Triangles']==report[i]['triangles'] and ob['Triangles']>=1000
    if i<84:
        mat=ob.data.materials[0]
        tex=next(n for n in mat.node_tree.nodes if n.type=='TEX_IMAGE')
        assert tex.image.packed_file
        mat.node_tree.nodes.active=tex
    for co in list(ob.users_collection):co.objects.unlink(ob)
    (cards if i<84 else extra).objects.link(ob)
    ob.select_set(False)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            a=area.spaces.active
            a.overlay.show_overlays=False
            a.shading.type='SOLID'
            a.shading.light='STUDIO'
            a.shading.color_type='TEXTURE'
            a.shading.show_cavity=True
            a.shading.cavity_type='WORLD'
            a.shading.background_type='VIEWPORT'
            a.shading.background_color=(.027,.058,.068)
            a.region_3d.view_distance=21
            a.region_3d.view_location=(12.93,-8.75,0)
            a.region_3d.view_perspective='ORTHO'
            a.region_3d.view_rotation=Quaternion((1,0,0),.13)
scene.view_settings.view_transform='Standard'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out),compress=True)
print('Verified and arranged all 96 meshes with 84 packed textures')
