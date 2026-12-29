"""Pack the offline R6 v2 Studio preview. Requires Python 3.14+ and Pillow."""
from pathlib import Path
from base64 import b64encode,b64decode
from compression import zstd
from PIL import Image
import xml.etree.ElementTree as ET
import json, math

base=Path(__file__).resolve().parent
import sys
id=sys.argv[1]
spec=next(s for s in json.loads((base/'cast.json').read_text(encoding='utf8')) if s['id']==id)
out=(base.parent/('../ThornR6/V2' if id=='Thorn' else id)).resolve()
stem=id+'_R6'+('_v2' if id=='Thorn' else '')

root=ET.Element('roblox',version='4')
for k in ['null','nil']:
    ET.SubElement(root,'External').text=k

def item(parent,cls,name,**properties):
    obj=ET.SubElement(parent,'Item',{'class': cls,'referent': 'RBX'+str(sum(1 for _ in root.iter('Item')))})
    props=ET.SubElement(obj,'Properties')
    ET.SubElement(props,'string',name='Name').text=name
    for key,v in properties.items():
        ET.SubElement(props,'ProtectedString' if key=='Source' else 'string',name=key).text=v
    return obj

def chunks(parent,name,data):
    folder=item(parent,'Folder',name)
    blob=b64encode(zstd.compress(data,level=9)).decode('ascii')
    for n in range(0,len(blob),90000):
        item(folder,'StringValue',f'Chunk{n//90000:04d}',Value=blob[n:n+90000])
    print(name,len(data),'->',len(blob),'chars')
    return data

def raw(obj):
    return json.dumps(obj,separators=(',',':'),ensure_ascii=False,allow_nan=False).encode()
def load(path):
    return json.loads((base/path).read_text(encoding='utf-8-sig'))

parts=json.loads((out/'Parts.json').read_text())
motion=json.loads((out/'Motion.json').read_text())['Walk']
limits={p['tex']:(768 if p['tex']=='Head' else 512) for p in parts}
assert {p['tex'] for p in parts} == set(limits)
bones={'Head','Torso','Left Arm','Right Arm','Left Leg','Right Leg'}
assert len(motion)==31
for i,f in enumerate(motion):
    assert set(f)>=bones,(i,f.keys())
    assert all(len(f[k])==12 and all(map(math.isfinite,f[k])) for k in bones)
assert {p['bone'] for p in parts if p['group']=='Body'}==bones
groups={}
for p in parts:
    assert p['bone'] in bones,p['bone']
    group=p['group']
    assert group in {'Body','Bag','Belt','Wolf','Cape','Hair'},group
    g=groups.setdefault((group,p['bone'],p['tex']),dict(bone=p['bone'],group=group,tex=p['tex'],verts=[],tri=[],uv=[]))
    assert p['tex']==g['tex']
    assert all(map(math.isfinite,p['verts'])) and all(0<=q<=1 for q in p['uv']),p['name']
    for i in range(0,len(p['uv']),6):
        x,y,a,b,c,d=p['uv'][i:i+6]
        assert abs((a-x)*(d-y)-(c-x)*(b-y))>1e-10,p['name']
    count=len(p['verts'])//3
    assert len(p['verts'])==count*3
    assert len(p['uv'])==len(p['tri'])*6,p['name']
    assert all(len(t)==3 and min(t)>=0 and max(t)<count for t in p['tri'])
    offset=len(g['verts'])//3
    g['verts'].extend(round(x,7) for x in p['verts'])
    g['tri'].extend([[idx+offset for idx in face] for face in p['tri']])
    g['uv'].extend(round(x,7) for x in p['uv'])
assert len(groups)>=11
assert sum(len(g['tri']) for g in groups.values())<=1500
print([(k,g['tex'],len(g['tri'])) for k,g in groups.items()])
sp=item(root,'StarterPlayer','StarterPlayer')
scripts=item(sp,'StarterPlayerScripts','StarterPlayerScripts')
code=(base/'demo.luau').read_text(encoding='utf-8-sig').replace('Торн',spec['name']).replace('Thorn_R6_v2',stem).replace('Thorn',id)
for k,label in spec['labels'].items():code=code.replace('@@'+k+'@@',label)
main=item(scripts,'LocalScript',id+'Fitting',Source=code)
check={}
check['Geometry']=chunks(main,'Geometry',raw(sorted(groups.values(),key=lambda g:g['group']!='Body')))
check['Motion']=chunks(main,'Motion',raw(motion))
check['Idle']=chunks(main,'Idle',raw(json.loads((out/'Motion.json').read_text())['CarryIdle']))
for name,size in limits.items():
    with Image.open(out/(name+'.png')) as im:
        assert im.width==im.height and im.width>=size
        pixels=im.convert('RGBA').resize((size,size),Image.Resampling.LANCZOS).tobytes()
        assert len(pixels)==4*size*size
    check[name]=chunks(main,name,pixels)
payload=ET.tostring(root,encoding='utf-8')
doc=ET.fromstring(payload)
for group in doc.findall(".//Item[@class='Folder']"):
    name=group.find('./Properties/string').text
    bits=''.join(v.text for v in group.findall("./Item/Properties/string[@name='Value']"))
    assert zstd.decompress(b64decode(bits))==check[name],name
target=out/(stem+'.rbxlx')
target.write_bytes(payload)
print('Verified',target,len(payload),'bytes /',len(motion),'frames /',sum(len(g['tri']) for g in groups.values()),'tris')
