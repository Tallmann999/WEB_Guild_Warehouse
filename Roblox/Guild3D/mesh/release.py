"""Validate and pack the local release. Include no machine configuration, caches or draft places."""
from pathlib import Path
import collections, csv, json, zipfile, xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]
dist=root/'dist'
place=dist/'Lootkeeper-Forge.rbxlx'
tree=ET.parse(place)
def property_of(obj, name):
    elem=obj.find(f"./Properties/*[@name='{name}']")
    return elem.text if elem is not None else ''
mods={property_of(x,'Name'):property_of(x,'Source') for x in tree.findall('.//Item') if x.attrib['class'] in {'ModuleScript','LocalScript','Script'}}
for k in ('Client','Server','Mesh','Rules','Rig'):
 assert mods[k].strip()==(root/'src'/f'{k}.luau').read_text(encoding='utf-8').strip(),k
assert all(mods[f'I{i}'].startswith("return [[") for i in range(96))
assert len(list((dist/'models').glob("*.glb")))>=113
assert len(list((root/'mesh/originals').glob("*.png")))==84
with open(dist/'Inventory.csv',encoding='utf-8-sig') as file:
 rows=list(csv.reader(file,delimiter=';'))[1:]
assert len(rows)==96 and all(int(row[-1])==int(row[-2])==0 and (int(row[5])<=1000 or int(row[0])>=84) for row in rows)
print('triangles',sum(int(r[5]) for r in rows[:84]),sum(int(r[5]) for r in rows))
files=[root/'README.md',root/'ТЗ.md',root/'Rebuild.ps1',place]+[dist/k for k in ('Inventory.blend','Inventory.csv','Atelier.html','Valley.glb','metrics.json')]
for pat in ['src/*','vendor/*','dist/models/*.glb','proof/Turns/*.jpg','proof/Concepts/*.jpg','proof/Pilot/*.jpg','proof/Inventory.jpg','proof/Desk.jpg','mesh/forge/*.py','mesh/Design.md','mesh/built/*.png','mesh/verify.py','mesh/release.py','dist/Atlas.html','mesh/*.json','mesh/originals/*.png','mesh/built/*.json','mesh/built/*.pixels']:
 files.extend(x for x in sorted(root.glob(pat)) if x.is_file())
out=root/'Lootkeeper-Forge.zip'
with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for f in files:z.write(f,'Guild3D/'+f.relative_to(root).as_posix())
with zipfile.ZipFile(out,'r') as z:
 assert z.testzip() is None
 assert all('cache' not in x and not x.endswith(('.lock','.log')) for x in z.namelist())
 print('release ok',len(z.namelist()),'files',out.stat().st_size)
