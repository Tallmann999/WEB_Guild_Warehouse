import json,re
from pathlib import Path
p=Path(__file__).parent.parent
doc=(p/'mesh/Design.md').read_text(encoding="utf-8")
rows=[[int(i),t.strip(),d.strip()] for i,t,d in re.findall(r'\*\*(\d+) · (.*?)\*\*  \n([^\n]+)',doc)]
assert len(rows)==84
(p/'dist/Atlas.html').write_text((p/'src/atlas.html').read_text(encoding='utf-8').replace('PLACEHOLDER',json.dumps(rows,ensure_ascii=False)),encoding='utf-8')
