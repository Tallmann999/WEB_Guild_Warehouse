from pathlib import Path
import json,os,subprocess
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit
base=Path(__file__).resolve().parents[1]
work=Path(os.environ['GUILD_WORK'])
meta=json.loads((base/'Validation.json').read_text(encoding="utf-8"))
ids=list(meta)
assert len(ids)==18
for name,f in zip(('text','bold','title','serif'),('segoeui','segoeuib','georgiab','georgia')):
    fm.registerFont(TTFont(name,'C:/Windows/Fonts/'+f+'.ttf'))
doc=base/'GuildCast.pdf'
pdf=Canvas(str(doc),pageCompression=1)
pdf.setAuthor('Гильдия трофеев')
pdf.setTitle('Лица гильдии · 18 персонажей')
iv='FAF1DB';dark='102F32';gold='DAAA5D';ink='173D40';muted='49615A';paper='F4E9D1';ochre='945223'
def col(s):return HexColor('#'+s)
def box(x,y,w,h,fill):
    pdf.setFillColor(col(fill));pdf.rect(x,H-y-h,w,h,stroke=0,fill=1)
def text(s,x,y,size=15,font='text',color=ink,align='l'):
    pdf.setFillColor(col(color));pdf.setFont(font,size)
    {'l':pdf.drawString,'r':pdf.drawRightString,'c':pdf.drawCentredString}[align](x,H-y,s)
def start(w,h):
    global W,H
    W,H=w,h;pdf.setPageSize((W,H));box(0,0,W,H,paper)
def rule(x,y,w,color=gold,h=1):
    box(x,y,w,h,color)
def eye(x,y,r):
    pdf.saveState();pdf.translate(x,H-y);pdf.setStrokeColor(col(gold));pdf.setLineWidth(r*.074)
    p=pdf.beginPath();p.moveTo(-r,0)
    p.curveTo(-r*.36,-r*.55,r*.35,-r*.55,r,0);p.curveTo(r*.35,r*.55,-r*.36,r*.55,-r,0)
    pdf.drawPath(p);pdf.setFillColor(col(gold))
    pdf.ellipse(-r*.17,-r*.34,r*.17,r*.34,stroke=0,fill=1)
    for j in [-1,1]:
        pdf.line(0,r*.56*j,0,r*.83*j)
    pdf.restoreState()
def figure(i,cx,bottom,w,back=False):
    key=('Back' if back else 'Front')+str(1+i//6)
    h=w*615/420
    # Draw a viewport into the original six-character render.
    pdf.saveState();clip=pdf.beginPath()
    clip.rect(cx-w/2,H-bottom,w,h)
    pdf.clipPath(clip,stroke=0,fill=0)
    pdf.setFillColor(col('AD8A5F'));pdf.setFillAlpha(.19)
    pdf.ellipse(cx-.377*w,H-bottom+h*.074-.039*w,cx+.377*w,H-bottom+h*.074+.039*w,fill=1,stroke=0)
    pdf.setFillAlpha(1)
    pdf.drawImage(str(base/'Views'/(key+'.png')),cx-((i%6)+.5)*w,H-bottom,width=6*w,height=h,mask='auto')
    pdf.restoreState()
def cat(i):return 0 if i<8 else 1 if i<10 else 2
def label(i):return ['АВАНТЮРИСТЫ','ПОМОЩНИКИ','ПОЛУЧАТЕЛИ'][cat(i)]
def tag(i):return ['176461','A54E2F','674076'][cat(i)]
def details(i):return meta[ids[i]]
def header(s,sub,right):
    box(0,0,W,108,dark);rule(0,106,W,h=2);eye(59,54,30)
    text(s,112,58,35,'title',iv)
    text(sub,113,84,15,'text','C9D8C8')
    text(right,W-34,61,15,'bold',gold,'r')
def spread():
    start(1200,1154)
    header('Лица гильдии','Гильдия трофеев    /    Персонажи лавки','18   ПЕРСОНАЖЕЙ')
    for count,x,idx in [(8,74,0),(2,473,1),(8,856,2)]:
        labeltxt=['авантюристов','помощника','получателей посылок'][idx]
        box(x,131,12,12,tag([0,8,10][idx]))
        text(str(count)+' '+labeltxt,x+23,143,17,'bold',ink)
    rule(33,162,W-66,'C9B48C')
    for i in range(18):
        x=125+190*(i%6);y=163+323*(i//6);d=details(i)
        if i%6==0 and i:rule(33,y,W-66,'CEB894')
        text(ids[i][:3],x-82,y+33,12,'bold',tag(i))
        figure(i,x,y+258,177)
        text(d['name'],x,y+275,20,'title',ink,'c')
        text(d['role'],x,y+298,14,'bold',tag(i),'c')
    box(0,H-8,W,8,dark)
    pdf.showPage()
notes=[
'Находит тропы по следам зверей. В начале игры первым приносит мешок к стойке.',
'Возвращается с охоты на чудовищ. Волчья шкура на плече и рог за спиной видны из дверей.',
'Ведёт отряд по кронам деревьев. Приносит редкие побеги и стрелы с алым оперением.',
'Выходит в дорогу после заката. В его мешке попадаются осколки упавших звёзд.',
'Разведывает парящие острова с воздушного шара. Возит кристаллы и детали механизмов.',
'Меняет добычу из затонувших трюмов на провиант для команды.',
'Привозит ледяную руду с перевала. Узнать его можно по меховому воротнику и кирке.',
'Записывает песни старых дорог. Привозит реликвии из заброшенных трактиров.',
'Раскладывает обычные находки по ящикам. Откладывает загадочные вещи для хозяина лавки.',
'Собирает товары по списку и готовит коробку. Хозяину остаётся проверить заказ и отправить посылку.',
'Забирает первую посылку с грибом и морковью. После охоты на зверей ждёт ещё и лапу.',
'Заказывает растения, кристаллы и трофеи. После охоты на слизней забирает образец для эликсира.',
'Снабжает городской караул. Приходит за мечами, щитами, кристаллами и золотом.',
'Восстанавливает городские арки. Заглядывает за каменной плитой с рунической печатью.',
'Ищет уцелевшие медальоны. Проверяет оправу и каждый камень через монокль.',
'Собирает библиотеку башни. Приходит за пропавшим томом, найденным среди руин.',
'Ведёт караваны через ворота у моста. Забирает ключ, который открывает портал.',
'Забирает запечатанные заказы сразу для нескольких адресатов и развозит их по городу.'
]

def section(page,title,subtitle,idx):
    start(1320,784)
    header(title,subtitle,f'ГИЛЬДИЯ ТРОФЕЕВ   /   {page:02d}')
    cell=(W-62)/len(idx)
    for k,i in enumerate(idx):
        data=details(i)
        left=31+k*cell;cx=left+cell/2
        if k:box(left,138,1,584,'CFB995')
        text(ids[i][:3],left+18,158,16,'bold',tag(i))
        if len(idx)==2:
            figure(i,cx-98,581,306)
            figure(i,cx+152,566,216,True)
            tx=left+51
            text('Сотрудник лавки',left+cell-34,157,15,'bold',tag(i),'r')
        else:
            figure(i,cx-39,490,215)
            figure(i,cx+94,480,112,True)
            tx=left+18
        y=600 if len(idx)==2 else 526
        text(data['name'],tx,y,29,'title',ink)
        text(data['role'],tx,y+29,17,'bold',tag(i))
        for n,line in enumerate(simpleSplit(notes[i],'text',16,cell-(104 if len(idx)==2 else 42))):
            text(line,tx,y+61+21*n,16)
        rule(tx,722,cell-(104 if len(idx)==2 else 40),'CDAD78')
        text(ids[i]+'.fbx',tx,749,15,'bold',muted)
        height=('{:.2f}'.format(data['size'][2])).replace('.',',')
        text(height+' ед.',left+cell-(52 if len(idx)==2 else 22),749,14,'bold',muted,'r')
    box(0,H-8,W,8,dark)
    pdf.showPage()
spread()
section(2,'Авантюристы','Мешки с добычей   /   Лесные тропы и ночные вылазки',range(4))
section(3,'Авантюристы','Мешки с добычей   /   Дальние маршруты',range(4,8))
section(4,'Помощники','Сотрудники лавки   /   Сортировка и сборка заказа',[8,9])
section(5,'Получатели посылок','Том, Мира и сэр Лев уже заказывают товары в игре. Тесс пригодится для заказов на рунические плиты.',range(10,14))
section(6,'Получатели посылок','Будущие заказы   /   Реликвии и доставка по городу',range(14,18))
pdf.save()
subprocess.run(['pdftoppm','-png','-scale-to','1650','-f','1','-l','1','-singlefile',str(doc),str(base/'Roster')],check=True)
subprocess.run(['pdftoppm','-png','-scale-to','840','-f','2',str(doc),str(work/'sheet')],check=True)
print(doc,doc.stat().st_size)
