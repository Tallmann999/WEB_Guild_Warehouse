from pathlib import Path
import sys,os,json
src=Path(__file__).resolve().parent
sys.path.insert(0,str(src))
import cast as c
from cast import bpy,OUT,V,pi,sin,cos,radians
work=Path(os.environ['GUILD_WORK'])
args=sys.argv[sys.argv.index('--')+1:]
import numpy as np,base64,zlib
meta=json.loads((OUT/'Validation.json').read_text(encoding="utf8"))
assert 'FINISHED' in bpy.ops.wm.open_mainfile(filepath=str(OUT/'GuildCast.blend'),load_ui=False)
def encode(blob):return base64.b64encode(blob).decode('ascii')
data=[]
for k,details in meta.items():
    obj=bpy.data.objects[k]
    img,=[n.image for n in obj.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE']
    assert img.packed_file and list(img.size)==[512,512]
    assert len(obj.parent.data.bones)==17
    mesh=obj.data
    rows=len(mesh.loops)
    assert rows==details['mesh']['objects'][k]['tris']*3
    a=np.empty((rows,8),dtype='f')
    v=np.empty(len(mesh.vertices)*3,dtype='f')
    index=np.empty(rows,dtype='i')
    mesh.vertices.foreach_get('co',v)
    mesh.loops.foreach_get('vertex_index',index)
    a[:,:3]=v.reshape(-1,3)[index]
    vec=np.empty(rows*3,dtype='f')
    mesh.corner_normals.foreach_get('vector',vec)
    a[:,3:6]=vec.reshape(-1,3)
    vec=np.empty(rows*2,dtype='f')
    mesh.uv_layers.active.data.foreach_get('uv',vec)
    a[:,6:]=vec.reshape(-1,2)
    a[:,:3]*=4096;a[:,3:]*=32766
    assert np.abs(a).max()<32768
    raw=zlib.compress(np.round(a).astype('<i2').tobytes(),6)
    texture=(OUT/'FBX'/k/(k+'_BaseColor.png')).read_bytes()
    assert img.packed_file.data==texture
    data.append(dict(id=k,name=details['name'],role=details['role'],tris=rows//3,h=details['size'][2],eye=details['eyes'],data=encode(raw),image=encode(texture)))
page=(src/'viewer.template.html').read_text(encoding='utf8')
(OUT/'Viewer.html').write_text(page.replace('__DATA__',json.dumps(data,ensure_ascii=False)),encoding='utf8')
print('verified packed atlas bytes, triangle counts and bones for',len(data),'characters')
