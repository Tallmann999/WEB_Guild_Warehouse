"""Validate and archive the complete local NPC kit. No cloud calls."""
import json,re,zipfile,base64,zlib,sys
from pathlib import Path
from statistics import median
base=Path(__file__).resolve().parents[1]
def read(n):
    return json.loads((base/(n+'.json')).read_text(encoding="utf-8"))
test=read('Validation')
check=read('Reimport')
ref=read('References')
viewer=(base/'Viewer.html').read_text(encoding="utf-8")
people=json.loads(viewer.split('const people=',1)[1].split(', $=id=>',1)[0])
assert len(ref)==10 and len(people)==len(test)==len(check)==18
assert all(x['floor']==0 and x['bones']==0 and x['materials']==1 for x in ref)
print('References:',len(ref),'median',median(x['size'][2] for x in ref))
print('Tallest',max(x['size'][2] for x in test.values()),'largest pose error',max(r[-1] for v in check.values() for r in v['pose'].values()))
print('Triangles',sum(v['tris'] for v in check.values()))
assert set(test)==set(check)
for p in people:
    k=p['id']
    d=test[k]; t=check[k]
    assert all(t['checks'].values()) and d['mesh']['pass'] and d['rig']['pass']
    stats=d['mesh']['objects'][k]
    assert not any(stats[x] for x in ('ngons','boundary_edges','duplicate_verts','zero_length_edges','uv_zero_area_faces','unweighted_verts','uv_oob_pct','nonmanifold_edges'))
    assert p['tris']==stats['tris']==t['tris'] and t['bones']==17
    assert len(zlib.decompress(base64.b64decode(p['data'])))==p['tris']*48
    folder=base/'FBX'/k
    fbx=(folder/(k+'.fbx')).read_bytes()
    png=(folder/(k+'_BaseColor.png')).read_bytes()
    assert base64.b64decode(p['image'])==png and png in fbx and len(fbx)==t['bytes']
    assert d['min_y_below_counter']*5.055/d['eyes']>-1.7045
views=sorted((base/'Views').glob('*.png'))
assert len(views)==6
assert (base/'GuildCast.pdf').stat().st_mtime>=max(f.stat().st_mtime for f in views)
assert (base/'Roster.png').stat().st_size>10000
assert (base/'GuildCast.blend').stat().st_size>1000000
archive=base.with_name('GuildCast_18.zip')
files=[p for p in base.rglob('*') if p.is_file() and p.suffix.lower() in {'.json','.py','.html','.pdf','.md','.fbx','.png','.blend'} and not any(s.startswith('.') for s in p.relative_to(base).parts)]
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as out:
    for p in sorted(files):out.write(p,p.relative_to(base.parent).as_posix())
with zipfile.ZipFile(archive) as checkzip:
    assert checkzip.testzip() is None
    assert sum(f.endswith('.fbx') for f in checkzip.namelist())==18
    assert sum(f.endswith('_BaseColor.png') for f in checkzip.namelist())==18
    print(archive,len(files),archive.stat().st_size,'bytes, CRC OK')
