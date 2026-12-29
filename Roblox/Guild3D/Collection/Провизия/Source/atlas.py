import sys,os,json
from pathlib import Path
import numpy as np
from PIL import Image
minerals=sys.argv[1:2]==['--minerals']
trophies=sys.argv[1:2]==['--trophies']
plants=sys.argv[1:2]==['--plants']
gear=sys.argv[1:2]==['--gear']
if minerals or trophies or plants or gear:sys.argv.pop(1)
root=Path(__file__).resolve().parents[1]
os.chdir(root.parent/'Снаряжение' if gear else root.parent/'Растения' if plants else root.parent/'Трофеи' if trophies else root.parent/'Минералы' if minerals else root)
sys.path.insert(0,str(Path('../../.tools/unwrap').resolve()))
import xatlas
from scipy import ndimage as ndi
work=Path(os.environ['TMP'])/'guild-food'
for id in sys.argv[1:]:
 a=json.loads((work/(id+'.json')).read_text(encoding="utf-8"))
 p=np.array(a['p'],dtype='f4')
 f=np.array(a['f'],dtype='uint32')
 stats=[]
 for obj in a['parts']:
  t=f[obj['begin']:obj['begin']+obj['count']]
  A,B,C=p[t].transpose(1,0,2)
  norm=np.cross(B-A,C-A)
  volume=(A*norm).sum()/6
  assert abs(volume)>1 and np.linalg.norm(norm,axis=1).min()>1e-5,obj
  if volume<0:t[:]=t[:,::-1]
  edges={(u,v) for tri in t for u,v in zip(tri,np.roll(tri,1))}
  assert len(edges)==len(t)*3 and all((v,u) in edges for u,v in edges)
  stats.append([obj["name"],len(t),round(float(volume),2)])
 print(id,stats,flush=True)
 a['f']=f.tolist()
 atlas=xatlas.Atlas()
 atlas.add_mesh(p,f)
 po=xatlas.PackOptions();po.padding=9;po.resolution=1536;po.rotate_charts=True
 co=xatlas.ChartOptions()
 if (minerals and id == '13') or (trophies and id == '63'):
  co.normal_deviation_weight=5.0
  co.max_cost=1.1
 atlas.generate(chart_options=co,pack_options=po)
 mapping,idx,uv=atlas[0]
 assert np.array_equal(mapping[idx],f)
 a.update(mapping=mapping.tolist(),idx=idx.tolist(),uv=(.008+uv*.984).tolist(),charts=atlas.chart_count)
 (work/(id+'.uv')).write_text(json.dumps(a))
 src=np.array(Image.open('Art/'+id+'.png').convert('RGB').resize((1254,1254),Image.Resampling.LANCZOS))
 # The flower and root swatches are narrower than the normal edge padding.
 if (plants and id in ('8','9','11')) or (gear and id in ('18','19','20','21','25')):
  src.tofile(work/(id+'.rgb'))
  continue
 mask=ndi.binary_fill_holes((src[:,:,1]<197)|(src[:,:,2]<169))
 # Extend the painted pixels beyond the ink outline.
 mask=ndi.binary_erosion(mask,iterations=12)
 if not minerals and not trophies and not plants and not gear:mask &= (src.max(2)>44)
 inds=ndi.distance_transform_edt(~mask,return_distances=False,return_indices=True)
 yy,xx=np.indices(mask.shape)
 sy,sx=inds
 my=np.clip(2*sy-yy,0,len(src)-1);mx=np.clip(2*sx-xx,0,len(src)-1)
 good=mask[my,mx]
 src[np.where(good,my,sy),np.where(good,mx,sx)].tofile(work/(id+'.rgb'))
