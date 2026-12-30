"""Preserve Studio's binary payloads, package only the changed scripts."""
from pathlib import Path
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parent
import sys
src = root / 'Lootkeeper-Workshop84.rbxlx'
dest = root / 'Lootkeeper-Rebuilt.rbxlx'
verify = '--verify' in sys.argv
data = src.read_bytes()
updates = []

scripts = {p.stem:p.read_text(encoding="utf-8").strip() for p in root.glob('*.luau') if not p.name.endswith('.spec.luau')}
for name, code in scripts.items():
    assert ']]>' not in code
    body = b'<ProtectedString name="Source"><![CDATA[' + code.encode() + b']]></ProtectedString>'
    key = f'<string name="Name">{name}</string>'.encode()
    at = data.find(key)
    assert at>0, name
    # Some decorative parts share a script name. Match the class as well.
    kind = {'Server':'Script', 'Client':'LocalScript'}.get(name,'ModuleScript')
    while True:
        script_start=data.rindex(b'<Item class=',0,at)
        if data.startswith(f'<Item class="{kind}"'.encode(),script_start): break
        at=data.index(key,at+len(key))
    start = data.rindex(b'<Item class=',0,at)
    stop = data.index(b'</Item>',at)
    a = data.index(b'<ProtectedString name="Source">',start,stop)
    b = data.index(b'</ProtectedString>',a,stop)+len(b'</ProtectedString>')
    updates.append((a,b,body))
pieces = []
pos=0
for a,b,raw in sorted(updates):
    pieces.extend((memoryview(data)[pos:a],raw))
    pos=b
pieces.append(memoryview(data)[pos:])
buf=b''.join(pieces)
doc=ET.fromstring(data if verify else buf)
seen=set()
for node in doc.iter('Item'):
    source=node.find("./Properties/ProtectedString[@name='Source']")
    if source is None: continue
    name=node.find("./Properties/string[@name='Name']").text
    if name in scripts:
        assert source.text.strip()==scripts[name] and name not in seen,name
        seen.add(name)
assert seen==scripts.keys()
guild=next(n for n in doc.iter("Item") if n.get("class")=="Folder" and n.findtext("./Properties/string[@name='Name']")=="Guild" and any(v.findtext("./Properties/string[@name='Name']")=="Rules" for v in n.findall("Item")))
assert set(scripts)-{'Client','Server'} <= {n.findtext("./Properties/string[@name='Name']") for n in guild.findall("Item")}
def named(node):
    return node.findtext("./Properties/string[@name='Name']")
world=next(n for n in doc.iter("Item") if n.get("class")=="Workspace")
objects={named(n):n for n in world.findall("Item")}
assert 'Photo' not in objects and 'GuildWorld' not in objects
garden=objects['StarfallGarden']
preview=objects['WorkshopPreview']
trees={}
faces={'Part':12,'WedgePart':8,'CornerWedgePart':6}
def count(m):
    return sum(faces.get(p.get('class'),0) for p in m.iter('Item'))
for obj in garden.findall("Item"):
    if named(obj) in ('AmberBower','JadeBower','SpireFir'):
        faceset=trees.setdefault(named(obj),[])
        faceset.append(count(obj))
        assert faceset[-1]<=2000
assert len(trees)==3
house=next(n for n in preview.findall("Item") if named(n)=='Starfall 1')
assert count(house)==2988
print('Triangles per tree',[(name,len(t),min(t),max(t)) for name,t in trees.items()])
print('Garden',count(garden),'triangles. House',count(house))
if not verify: dest.write_bytes(buf)
print((src if verify else dest).name,"verified",len(seen),"scripts and Guild hierarchy.")
