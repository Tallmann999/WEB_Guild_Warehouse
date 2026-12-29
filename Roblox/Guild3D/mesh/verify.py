import json,struct,pathlib,csv,math,collections
from pathlib import Path
p=Path(__file__).parent
records=json.loads((p/'report.json').read_text(encoding="utf-8"))
names=json.loads((p/'cards.json').read_text(encoding="utf-8"))
rows=[]
for i in range(96):
 file=p.parent/'dist/models'/f'I{i}.glb'
 with file.open('rb') as stream:
  head=stream.read(20)
  assert head[:4]==b'glTF' and file.stat().st_size==struct.unpack('<I',head[8:12])[0]
  gltf=json.loads(stream.read(struct.unpack('<I',head[12:16])[0]))
  prim=gltf['meshes'][0]['primitives'][0]
  count=gltf['accessors'][prim['indices']]['count']//3
  assert (0<count<=1000 if i<84 else count>0) and count==records[i]['triangles']
  if i<84:assert gltf['images'][0]['mimeType']=='image/png'
 a=json.loads((p/f'built/{i}.json').read_text())
 verts=a['v']
 assert all(math.isfinite(x) for v in verts for x in v)
 edges=collections.Counter()
 bad=0
 for face in a['f']:
  a0,a1,a2=face
  for j,k in ((a0,a1),(a1,a2),(a2,a0)):edges[(j,k)]+=1
  A,B,C=[verts[j] for j in face]
  u=[B[j]-A[j] for j in range(3)];v=[C[j]-A[j] for j in range(3)]
  if sum((u[j]*v[(j+1)%3]-v[j]*u[(j+1)%3])**2 for j in range(3))<1e-18:bad+=1
 faults=sum(1 for (j,k),x in edges.items() if x!=1 or edges[(k,j)]!=1)
 source=names[i]['path'] if i<84 else 'original addition'
 title=records[i]['title'] if i<84 else ['Луковица','Морковь','Соус','Хлеб','Монета','Рунная плита','Амулет','Гримуар','Сердце','Портальный ключ','Слизень','Кабан'][i-84]
 rows.append([i,title,source,'I'+str(i)+'.glb',len(verts),count,faults,bad])
assert all(not r[6] and not r[7] for r in rows)
print('validated',len(rows),'min triangles',min(r[5] for r in rows),'max',max(r[5] for r in rows),'edges',sum(r[6] for r in rows),'degenerate',sum(r[7] for r in rows))
print([(row[0], row[7]) for row in rows if row[7]][:22])
with (p.parent/'dist'/'Inventory.csv').open('w',encoding='utf-8-sig',newline='') as fp:
 wr=csv.writer(fp,delimiter=';')
 wr.writerow(['ID','Предмет','Карточка','Модель','Вершины','Треугольники','Ошибки рёбер','Вырожденные грани'])
 wr.writerows(rows)
