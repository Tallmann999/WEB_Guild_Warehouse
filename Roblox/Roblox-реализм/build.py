"""Build the art book, local viewer and archive. Run in Python with reportlab and pypdf."""
from pathlib import Path
import json
from zipfile import ZipFile, ZIP_STORED
from reportlab.pdfgen import canvas
from reportlab import rl_config
rl_config.useA85 = 0
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader

root = Path(__file__).resolve().parent
scenes = json.loads((root / 'scenes.json').read_text(encoding="utf-8-sig"))
assert len(scenes) == 10
for name, font in (('main', 'georgia'),('body','segoeui'),('bold','segoeuib')):
    fm.registerFont(TTFont(name,'C:/Windows/Fonts/'+font+'.ttf'))

W,H = 1600,1192
out = root/'The-Lootkeeper.pdf'
c = canvas.Canvas(str(out),pagesize=(W,H),pageCompression=1)
c.setTitle('Гильдия трофеев  /  Roblox-реализм')
c.setAuthor('The Lootkeeper')
c.setSubject('Десять арт-мокапов волшебной лавки')
ink='#132F34'
paper='#F6F1E6'
gold='#C89B55'
copper='#855327'
def rect(x,y,w,h,color):
    c.setFillColor(HexColor(color))
    c.rect(x,y,w,h,fill=1,stroke=0)
def line(x,y,x1,y1,color,weight=1):
    c.setStrokeColor(HexColor(color))
    c.setLineWidth(weight)
    c.line(x,y,x1,y1)
def label(x,y,s,face,size,color,space=0):
    t=c.beginText(x,y)
    t.setFont(face,size)
    t.setFillColor(HexColor(color))
    t.setCharSpace(space)
    t.textOut(s)
    c.drawText(t)
def mark(x,y):
    c.saveState()
    c.translate(x,y)
    c.setStrokeColor(HexColor(gold))
    c.setFillColor(HexColor(gold))
    c.setLineWidth(2.6)
    p=c.beginPath()
    p.moveTo(-21,0)
    p.curveTo(-9,14,9,14,21,0)
    p.curveTo(9,-14,-9,-14,-21,0)
    p.close()
    c.drawPath(p)
    c.ellipse(-3.3,-8,3.3,8,fill=1,stroke=0)
    for i in [1,-1]:
        p=c.beginPath()
        p.moveTo(0,i*18)
        p.lineTo(-2.6,i*10)
        p.lineTo(2.6,i*10)
        p.close()
        c.drawPath(p,fill=1,stroke=0)
    c.restoreState()
def flow(text,x,y,w):
    size=26
    lines=[]
    s=''
    for word in text.split(' '):
        candidate = (s+' '+word).lstrip()
        if fm.stringWidth(candidate,'body',size)>w:
            lines.append(s)
            s=word
        else:
            s=candidate
    lines.append(s)
    if len(lines)>4:
        print('5+ lines',idx,lines)
    assert len(lines)<=5
    for j,s in enumerate(lines):
        label(x,y-j*33,s,'body',size,ink)
    return len(lines)
for idx,s in enumerate(scenes,1):
    num=f'{idx:02d}'
    c.bookmarkPage('art'+num)
    c.addOutlineEntry(num+'   '+s['name'].replace('|',' '),'art'+num)
    rect(0,0,W,H,ink)
    src=root/'images'/f'{num}.png'
    img=ImageReader(str(src))
    wi,hi=img.getSize()
    scale = min(W/wi,900/hi)
    w,h=wi*scale,hi*scale
    assert w>1520 and h>860,(src,w,h)
    c.drawImage(img,(W-w)/2,292+(900-h)/2,width=w,height=h)
    rect(0,0,W,292,paper)
    rect(0,288,W,4,gold)
    rect(0,0,W,60,ink)
    mark(73,30)
    label(118,22,'ГИЛЬДИЯ ТРОФЕЕВ','bold',19,paper,3)
    label(541,22,'ROBLOX-РЕАЛИЗМ','bold',18,'#E7C692',2.2)
    label(1046,22,'АРТ-МОКАПЫ','bold',18,paper,2.4)
    for k in range(10):
        rect(1260+18*k,27,13,6,gold if k+1==idx else '#527073')
        c.linkRect('',f'art{k+1:02d}',(1257+18*k,8,1274+18*k,52),relative=0,thickness=0)
    label(1466,21,num+' / 10','bold',22,paper,1)
    label(50,238,s['topic'].upper(),'bold',18,copper,2.3)
    label(541,238,s['left'].upper(),'bold',18,copper,2.3)
    label(1073,238,s['right'].upper(),'bold',18,copper,2.3)
    for x in [500,1031]:
        line(x,101,x,246,'#D6C9B2',1.5)
    for i,part in enumerate(s['name'].split('|')):
        size=min(55,428/fm.stringWidth(part,'main',1))
        assert size>44,(idx,size)
        label(47,166-i*61,part,'main',size,ink)
    n=flow(s['a'],541,192,456)
    m=flow(s['b'],1073,192,480)
    print(num,wi,hi,n,m,src.stat().st_size)
    assert n<=4 and m<=4
    c.showPage()
c.save()
pdf=PdfReader(str(out))
assert len(pdf.pages)==10 and len(pdf.outline)==10
for scene,page in zip(scenes,pdf.pages):
    assert scene['name'].split('|')[0] in page.extract_text()
    assert len(page['/Resources']['/XObject'])==1
print('PDF OK',out.stat().st_size)
if (root/'viewer.template.html').exists():
    page=(root/'viewer.template.html').read_text(encoding='utf-8')
    page=page.replace('/*SCENES*/[]',json.dumps(scenes,ensure_ascii=False))
    (root/'index.html').write_text(page,encoding='utf-8')
if (root/'prompts.md').exists():
    with ZipFile(root/'Lootkeeper-Art.zip','w',compression=ZIP_STORED) as z:
        for p in [out, root/'index.html',root/'prompts.md',root/'art-direction.md',*sorted((root/'images').glob('*.png'))]:
            z.write(p,p.relative_to(root))
    with ZipFile(root/'Lootkeeper-Art.zip') as z:
        assert len(z.namelist()) == 14 and z.testzip() is None
        print('Archive OK')
