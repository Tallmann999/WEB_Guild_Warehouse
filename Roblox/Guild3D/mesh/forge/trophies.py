"""Lootkeeper • 27 trophy designs. Coordinates Y-up, +Z to viewer.
All surfaces are swept sections, convex shields, bent vanes or shells.
No image-to-height conversion or visibility tricks.
"""
from form import Mesh
from math import sin, cos, pi, sqrt, atan2, radians

BRIEF={
0:'Коготь с продольными рёбрами и сломанным корнем. В профиль кончик поднимается, у основания два витка.',
1:'Два дымчатых пера разной длины со стержнями. В профиль виден изгиб опахал, снизу выступают очины.',
2:'Слоновая кость с тёплой сердцевиной. Клык загнут вперёд и перехвачен двумя жгутами.',
3:'Оливковые чешуйки на выпуклой основе. Сбоку виден нахлёст рядов, на изнанке кожистые складки.',
4:'Короткая черепная коробка. Глубокие глазницы, скуловые дуги, носовые полости, затылок и зубцы.',
5:'Жемчужное крыло с бурым краем. Складчатые ячейки между лучами и округлый сустав в основании.',
49:'Два расходящихся рога с общей меховой перемычкой. Сзади читается перепад толщины и тёмные кончики.',
50:'Парные бивни светлой кости. Срезы закрыты мехом, два воротника из шнура.',
51:'Кисть из трёх тёмных глянцевых когтей. Каждый загибается к ладони, сверху мех и жгуты.',
52:'Рыжая пятнистая шкура с вытянутыми лапами и шерстяной бахромой. Пластины мягко выгнуты.',
53:'Пушистая связка с отдельными заострёнными прядями. Шнур охватывает складку по кругу.',
54:'Рулон шкуры с загнутым торцом. Мозаика чешуи поверх свёртка, поперечная обвязка.',
55:'Ряды киноварных пластин с янтарным основанием. Края приподняты, тыльная часть выгнута.',
56:'Три разноцветных пера охотника. За конусами опахал видны отдельные стержни, внизу обмотка.',
57:'Лапа с тремя растопыренными пальцами, чешуйчатой манжетой и крючьями, загнутыми внутрь.',
58:'Согнутые костяные пальцы. Светлые суставы и разная длина когтевых фаланг.',
59:'Череп дракончика с вытянутой пастью, крупными зубами, боковыми впадинами и затылочными шипами.',
60:'Гребень из красных шипов на скалистом основании. Высота и наклон меняются по длине гребня.',
61:'Рыжая перепонка, расходящиеся костяные лучи, коготь на суставе. Ткань провисает между пальцами.',
62:'Два рыжих кожаных рулона. Видны спирали сворачивания, свисающие кромки, кольцевой ремешок.',
63:'Отдельные светлые осколки кости с разной толщиной. На торцах открыта тёмная сердцевина.',
64:'Неровные изогнутые фрагменты панциря. Светлая эмаль, синие торцы и золотистые прожилки.',
65:'Парные зеркальные полумесяцы со светлым корнем и тёмными остриями. Полые золотые обоймы с ромбами.',
73:'Ядовитый клык с роговыми желтовато-зелёными рёбрами. На корне чешуйчатый венец.',
78:'Три морозных пера различного наклона. Светлый стержень и сине-сиреневые переливы.',
81:'Чёрный рог с шипами и лиловыми каплями. У среза неровная костяная кромка и кольцо порчи.',
82:'Синие перламутровые чешуйки. Пластины перекрывают друг друга и поднимаются по мере удаления от корпуса.'
}

TAU=2*pi
ivory='ebc289'
bone='f6d5a5'
tan='c08d56'
dark='42252a'
umber='75452b'
gold='e3a548'
rope='b57537'
black='291f26'

def mix(a,b,t):
    return tuple(x+(y-x)*t for x,y in zip(a,b))
def plus(a,b):
    return tuple(x+y for x,y in zip(a,b))
def unit(v):
    r=sqrt(sum(k*k for k in v))
    return tuple(k/r for k in v)
def mul(v,k):
    return tuple(a*k for a in v)
def delta(a,b):
    return tuple(j-i for i,j in zip(a,b))
def cross(a,b):
    x,y,z=a; u,v,w=b
    return (y*w-z*v,z*u-x*w,x*v-y*u)
def axes(a,b):
    d=unit(delta(a,b))
    u=unit(cross((0,0,1) if abs(d[2])<.9 else (1,0,0),d))
    return u,cross(d,u)
def frame(o,u,a,v,b):
    return plus(o,plus(mul(u,a),mul(v,b)))
def shell(m,rows,color,ends=True):
    n=len(rows[0]); end=(len(rows)-1)*n
    f=[]
    for j in range(len(rows)-1):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n
            f.append((a,b,b+n,a+n))
    if ends:f.extend((tuple(reversed(range(n))),tuple(range(end,end+n))))
    else:
        for i in range(n):
            k=(i+1)%n
            f.append((end+i,end+k,k,i))
    m.raw(sum(rows,[]),f,color)
def hoop(m,a,b,r,t,c,n=10):
    # Four closed sections around an arbitrary axis.
    u,v=axes(a,b)
    shell(m,[[frame(o,u,k*cos(i*TAU/n),v,k*sin(i*TAU/n)) for i in range(n)]
       for o,k in ((a,r),(b,r),(b,t),(a,t))],c,False)
def ridges(m,path,rs,n,colors):
    rows=[]
    for j,(o,r) in enumerate(zip(path,rs)):
        u,v=axes(path[max(0,j-1)],path[min(len(path)-1,j+1)])
        rows.append([frame(o,u,cos(i*TAU/n)*r*(.94 if i%2 else 1.03),v,sin(i*TAU/n)*r*(.94 if i%2 else 1.03)) for i in range(n)])
    shell(m,rows,colors)
def facet(m,p,u,v,d,w,h,c,th=.068):
    # Shingled plate with a keel, rounded shoulder, sharp tip and concave underside.
    outline=[(-.9,.45),(-.43,.95),(.43,.95),(.9,.45),(1,-.12),(.6,-.64),(0,-1.03),(-.6,-.64),(-1,-.12)]
    verts=[plus(frame(p,u,x*w,v,y*h),mul(d,-th*(.55*x*x+.48*y))) for x,y in outline]
    verts.extend([plus(p,mul(d,th*1.25)),plus(p,mul(d,-1.48*th))])
    f=[(9,(k+1)%9,k) for k in range(9)]+[(10,k,(k+1)%9) for k in range(9)]
    m.raw(verts,f,c)

def horn(m,i):
    a={0:['564036','896a4d','ceb08b'],2:['b17b48','f1c793','ffe1ae'],73:['4e6d23','8aaa37','dfe75e'],81:['302336','4a3852','8c6991']}[i]
    path=[(-.45,-.82,-.16),(-.38,-.6,-.1),(-.25,-.36,0),(.02,-.1,.08),(.2,.23,.11),(.26,.55,.09),(.22,.82,.02),(.12,1.08,-.13)]
    if i==81:path=[(-x*1.35,y*.92,z) for x,y,z in path]
    if i==2:path[4:]=[(.144,.173,.159),(.137,.486,.176),(.034,.744,.096),(-.203,1.025,-.111)]
    if i==73:path[4:]=[(.233,.144,.123),(.375,.413,.18),(.424,.738,.143),(.441,1.06,.023)]
    rs=[.28,.39,.39,.33,.23,.15,.077,.009] if i!=73 else [.232,.36,.33,.29,.238,.166,.11,.015]
    ridges(m,path,rs,12,a[1])
    # Deliberately offset the filaments along the swept surface.
    for j in range(7):
        t=TAU*(j+.45)/7
        pts=[]
        for k in range(2,7):
            u,v=axes(path[k-1],path[k+1]); r=rs[k]*.94
            pts.append(frame(path[k],u,r*cos(t),v,r*sin(t)))
        m.tube(pts,[.038,.037,.031,.023,.009],a[0 if j%3==0 else 2],4)
    u,v=axes(path[0],path[2])
    for j in range(9):
        t=TAU*j/9
        m.tube([frame(path[1],u,.25*cos(t),v,.25*sin(t)),frame(path[0],u,.21*cos(t),v,.21*sin(t)),frame(plus(path[0],(0,-.08*(j%3+1),0)),u,.25*cos(t),v,.25*sin(t))],[.122,.094,.035],[tan,'946646',ivory][j%3],5)
    for k in range(2):
        m.tube([mix(path[1],path[2],.03+k*.4),mix(path[1],path[2],.39+k*.4)],.415+k*.01, ('603079','ac50e1')[k] if i==81 else (umber,rope)[k],12)
    if i==81:
        for x,y,z in [(-.36,.18,.16),(-.18,-.05,.29),(.1,-.19,.41)]:
            m.tube([(x,y,z),(x,y-.2,z+.03),(x,y-.32,z+.02),(x,y-.36,z+.02)],[.055,.019,.05,.024],'a137d9',6)
    elif i==73:
        for j in range(8):
            t=TAU*j/8
            d=plus(mul(u,cos(t)),mul(v,sin(t)))
            facet(m,plus(path[2],mul(d,.377)),cross((0,1,0),d),(0,1,0),d,.16,.22,('b4be45','75992c')[j%2])
    else:
        m.tube([mix(path[1],path[2],.8),mix(path[1],path[2],.95)],.415,'e6b365',14)
        m.tube([mix(path[1],path[2],-.23),mix(path[1],path[2],.05)],.4,rope,14)
        m.ball(path[0],(.27,.21,.27),'654431',8,4)

def twin(m,i):
    for s in (-1,1):
        p=[(.24,-.56,.04),(.45,-.42,.09),(.73,-.13,.14),(.8,.21,.11),(.72,.54,.04),(.55,.79,-.08),(.32,1,-.23)]
        if i==50:p=[(.4,-.64,.08),(.48,-.41,.03),(.55,-.16,-.02),(.57,.28,.05),(.48,.62,.18),(.37,.84,.26),(.17,.99,.3)]
        path=[(s*x,(y*.82 if i==49 else y)*(.87 if s<0 and i==50 else 1),z) for x,y,z in p]
        rs=[.202,.27,.25,.19,.124,.067,.008]
        m.tube(path if i==50 else path[:4]+[mix(path[3],path[4],.15)],rs if i==50 else rs[:4]+[.171],'e1c19b' if i!=49 else 'a8784f',10)
        if i!=50:
            m.tube([mix(path[3],path[4],.007),*path[4:]],[.201,.138,.074,.013], '4e3830',9)
        a,b=path[:2]
        if i==65:
            a=mix(a,b,-.32);b=mix(a,b,1.26)
            hoop(m,a,b,.297,.178,'a76b23',10)
            m.tube([mix(a,b,-.012),mix(a,b,.12)],.169,'47281c',8)
            for t in (0,.81):
                hoop(m,mix(a,b,t-.01),mix(a,b,t+.19),.321,.173,'f2bf57',7)
            # Round bosses on individual gold cuffs.
            u,v=axes(a,b)
            for j in range(6):
                t=j*TAU/6
                pt=frame(mix(a,b,.505),u,.292*cos(t),v,.292*sin(t))
                m.ball(pt,(.057,.057,.057),'ffda70',4,3)
        else:
            for j in range(3):
                m.tube([mix(a,b,j*.38-.18),mix(a,b,j*.38+.2)],.283, (rope,umber,rope)[j],8)
            o=mix(a,b,-.58)
            m.ball(o,(.31,.27,.3),umber,7,4)
            for j in range(5):
                t=j*TAU/5
                m.tube([plus(o,(.2*cos(t),.1,.23*sin(t))),plus(o,(.28*cos(t),-.19,.28*sin(t))),plus(o,(.22*cos(t),-.36,.22*sin(t)))],[.114,.09,.014],('4c3025','8b4e2a','b1763e')[j%3],6)
    if i==49:m.ball((0,-.52,0),(.58,.32,.36),'5a3623',8,5)

def scales(m,i):
    colors={3:['737343','a09249','a95532','5e6540','88914e'],55:['b72119','f55e27','dc361c','941a15','eb702d'],82:['395277','2596b2','5161af','90cfdf','7664a8']}[i]
    m.ball((0,-.04,0),(.72,.79,.43),('593925' if i!=82 else '253653'),12,6)
    for k in range(5):
        y=(k-2)*.317
        for j in range(6):
            t=TAU*(j+.5*(k%2))/6
            r=sqrt(1-(y/.842)**2)
            centre=(.715*r*sin(t),y,.422*r*cos(t))
            facet(m,centre,(cos(t),0,-sin(t)),(0,1,0),(sin(t),0,cos(t)),.35*r+.055,.374,colors[(k+3*j)%5],.097)
    m.ball((0,.735,0),(.38,.132,.24),colors[1],9,4)
    for j in range(6):
        t=TAU*j/6
        m.tube([(.32*sin(t),.67,.22*cos(t)),(.28*sin(t),.79,.138*cos(t)),(.126*sin(t),.84,.058*cos(t))],[.121,.086,.016],colors[j%5],5)
    for j in range(4):
        t=TAU*(j+.5)/4
        m.tube([(.31*sin(t),-.65,.221*cos(t)),(.24*sin(t),-.87,.19*cos(t)),(.152*sin(t),-1.04,.132*cos(t))],[.105,.091,.017],colors[(j+3)%5],4)

def feathers(m,i):
    pal={1:('242132','454054','686376','9b835f'),56:('393044','ffe5a0','e9461f','ffad4b'),78:('7047ba','85d3fc','4679db','e0fdff')}[i]
    count=2 if i==1 else 3
    for j,angle in enumerate((-.35,.15) if count==2 else (-.57,.026,.55)):
        u=(cos(angle),-sin(angle),0)
        def mid(t):
            return ((.14+t*1.046)*sin(angle)+.086*sin(t*2.7),-.63+t*(1.71 if j==1 else 1.36),j*.106-.132-.22*t*t)
        p=[mid(t) for t in (-.22,.13,.42,.76,1)]
        m.tube(p,[.049,.055,.04,.027,.008],pal[3],6)
        for side in (-1,1):
            rows=[]
            for k,(t,w) in enumerate(((.02,.022),(.19,.132),(.32,.194),(.46,.22),(.47,.163),(.64,.21),(.75,.173),(.76,.106),(.85,.12),(1,.006))):
                pt=mid(t)
                edge=plus(plus(pt,mul(u,w*side)),(0,.39*w,-.47*w))
                rows.append([plus(pt,(0,0,.024)),plus(mix(pt,edge,.49),(0,0,.037)),edge,plus(pt,(0,0,-.029))])
            shell(m,rows,pal[j] if count==3 else pal[j+(side==1)])
            # diagonal markings
            for t in (.26,.47,.65):
                m.tube([plus(mid(t),(0,0,.02)),plus(plus(mid(t+.07),mul(u,.143*side)),(0,0,-.052))],[.018,.007],pal[3 if t!=.47 else 0],4)
    if i==1:
        for j in range(3):
            y=-.81+.083*j
            m.tube([(-.151,y,.048),(-.112,y+.06,.117),(.038,y+.103,.146),(.144,y+.092,.075)],.028,'eabb75',4)
    for j in range(4):
        y=-.78+j*.076
        m.tube([(0,y,0),(.005,y+.093,0)],.159+.015*j,(umber,rope,'dea552',rope)[j],10)

def skull(m,i):
    dragon=i==59
    m.ball((0,.21,-.2),(.76,.736,.695),ivory,10,6)
    m.ball((0,.36,.15),(.681,.491,.422),bone,9,5)
    z=.994 if dragon else .51
    m.ball((0,-.25,z*.63),(.441,.35,z*.77),ivory,9,5)
    for s in (-1,1):
        m.ball((s*.39,.112,.433),(.236,.229,.109),'3f2720',8,4,(-5,s*17,-s*12))
        # Angled hollow socket rim
        u=(.291,.051*s,-.104*s)
        v=(0,.283,0)
        rows=[]
        for r,q in ((1.15,.338),(1,.5),(.79,.52),(.68,.4)):
            rows.append([frame((s*.39,.112,q),u,r*cos(j*TAU/9),v,r*sin(j*TAU/9)) for j in range(9)])
        shell(m,rows,bone,False)
        m.tube([(s*.11,.33,.447),(s*.491,.477,.359),(s*.742,.46,.045),(s*(1.12 if dragon else .85),.82 if dragon else .494,-.453)],[.085,.15,.187,.017],ivory,7)
        m.tube([(s*.695,.09,.157),(s*.62,-.226,.146),(s*.322,-.352,z*.81)],[.12,.176,.085],bone,7)
        m.ball((s*.143,-.221,z*1.308),(.073,.135,.047),'452f23',6,3,(10,s*19,s*15))
        for j in range(4):
            t=j/3
            p=(s*(.081+.273*t),-.397,z*(1.063-.579*t*t))
            m.tube([p,plus(p,(0,-.12,.038)),plus(p,(-s*.018,-(.373 if j==2 else .228),.022))],[.081,.059,.009],'ffe4b1',5)
        if dragon:
            m.tube([(s*.24,.695,-.225),(s*.305,.915,-.384),(s*.347,1.235,-.748)],[.147,.13,.012],bone,6)

def clawpack(m,i):
    paw=i==57; old=i==58
    base=(0,.48,-.17)
    m.ball(base,(.548,.345 if paw else .465,.395),'b3742b' if paw else (ivory if old else '68381f'),10,5)
    for k in range(4 if old else 3):
        t=(k-1.5)/1.5 if old else k-1
        root=(t*.341,.412,-.057)
        bend=(t*.506,.206,.238)
        nail=(t*(.682 if paw else .54),.015+.116*abs(t),.39)
        tip=(t*(.98 if paw else .686),-.853+.15*abs(t),.344 if paw else .198)
        if old:
            m.tube([root,bend,nail],[.083,.136,.092],bone,7)
            m.ball(nail,.158,ivory,7,4)
        else:
            m.tube([root,bend,nail],[.23,.22,.186],'df9737' if paw else 'a05a2e',8)
        m.tube([nail,plus(nail,(t*.151,-.241,.198)),mix(plus(nail,(t*.15,-.273,.226)),tip,.55),tip],[.165 if old else .206,.158,.092,.008], bone if old else '403036',9)
        if not old:
            m.tube([mix(bend,nail,.63),mix(bend,nail,1.04)],[.211,.204], 'f5b848' if paw else rope,8)
            m.tube([mix(bend,nail,.27),mix(bend,nail,.59)],.228,'9a531a' if paw else umber,7)
            m.tube([plus(nail,(0,-.009,.143)),plus(nail,(t*.137,-.239,.344)),plus(tip,(0,.153,.17))],[.028,.034,.008],'aa845b',5)
    m.tube([(0,.56,-.188),(0,.93,-.33),(0,1.077,-.345)],[.405,.313,.245],ivory if old else ('995924' if paw else '633a26'),10)
    if not old:
        for j in range(9):
            t=j*TAU/9
            h=(.409*cos(t),.502,-.17+.345*sin(t))
            m.tube([h,plus(h,(.095*cos(t),.23 if paw else .18,.063*sin(t))),plus(h,(.107*cos(t),.414 if paw else .273,.106*sin(t)))],[.106,.108,.015], ('e49d33','b8761d')[j%2] if paw else ('8a512c','aa7137')[j%2],5)
    else:
        for s in (-1,1):
            m.tube([(s*.24,.69,-.22),(s*.3,1.047,-.371),(s*.4,1.1,-.401)],[.17,.169,.103],bone,8)

def wing(m,i):
    moth=i==5
    pivot=(-.68,.874,.105)
    ends=([(-.55,-.505,-.22),(.031,-.834,.006),(.669,-1.03,-.236),(.702,-.296,-.337),(.417,.293,-.228)] if moth else [(-1,-.143,.047),(-.851,-.881,.2),(-.037,-1.028,.105),(.875,-.828,-.227),(.726,.214,-.262)])
    def node(j,t):
        x,y,z=mix(pivot,ends[j],t)
        return (x+sin(pi*t)*(-.209+.098*j),y+sin(pi*t)*.143,z+sin(pi*t)*(.12-.045*j))
    for j in range(len(ends)-1):
        for k in range(2):
            rows=[]
            for n in range(5):
                row=[]
                for l in range(3):
                    a=(k+l/2)/2; b=sin(a*pi)
                    t=.037+n*.235
                    if n==4:t+=b*(-.045 if moth else -.201)
                    x,y,z=mix(node(j,t),node(j+1,t),a)
                    z-=b*t*(.122 if moth else .178)
                    row.append((x,y,z))
                rows.append(row+list(reversed([plus(p,(0,0,-.045)) for p in row])))
            shell(m,rows,(['f4d18c','dec593','ecd5ae'] if moth else ['ad4d2c','d07444','e58b50'])[(j+k)%3])
    for j in range(len(ends)):
        pts=[node(j,t) for t in (0,.255,.49,.725,.977)]
        m.tube(pts,[.073,.056,.042,.034,.018] if not moth else [.048,.038,.026,.021,.015], '6f391d' if moth else '6b2d1f',6)
        if not moth:
            m.tube([plus(p,(0,0,.026)) for p in pts],[.051,.032,.026,.021,.01],'c48045',3)
    if moth:
        m.tube([node(j,.975) for j in range(5)],.033,umber,7)
        for j in range(4):
            for k in range(2):
                t=.55+.22*k
                p=mix(node(j,t),node(j+1,t),.49)
                m.ball(plus(p,(0,0,-.108*t)),(.048,.099,.039), '9a4829',4,3,(0,0,j*7))
    else:
        p=ends[-1]
        m.tube([pivot,(-.05,.663,-.066),p],[.113,.057,.086],tan,7)
        m.tube([p,plus(p,(.169,-.11,.041)),plus(p,(.213,-.364,.165))],[.103,.076,.008],bone,7)
    m.ball(pivot,.142,rope if moth else tan,7,4)

def pelt(m,i):
    snow=i==53
    pal=['80879c','dce0f7','bcc5df','e0eafc'] if snow else ['9f461e','e0a35a','c76d36','d18235']
    if snow:
        for s in (-1,1):
            m.ball((s*.361,0,0),(.551,.536,.542),pal[0],10,5)
            for k in range(10):
                t=TAU*k/10
                x=.15+.17*(k%2);d=.354
                path=[(s*x,d*cos(t),d*sin(t)),(s*(.55+.158*(k%2)),.551*cos(t+.15),.541*sin(t+.13)),(s*(.874+.131*cos(3*t)+.087*(k%2)),.458*cos(t+.289)-.336-.094*cos(t*3),.526*sin(t+.297))]
                m.tube(path,[.145,.187,.007],pal[(k+int(s))%4],6)
        for x in (-.077,.077):
            hoop(m,(x-.081,0,0),(x+.081,0,0),.539,.364,'c68543' if x>0 else rope,12)
        return
    m.ball((0,-.01,-.018),(.585,.705,.294),pal[2],9,5)
    for sx in (-1,1):
        for sy in (-1,1):
            m.tube([(.344*sx,.373*sy,0),(.48*sx,sy*.654,-.067),(.634*sx,.894*sy,-.252),(.725*sx,.956*sy,-.205)],[.217,.172,.143,.069],pal[3 if sx==sy else 2],7)
        for j in range(8):
            y=(j-3.5)*.136; x=.524-.453*y*y
            m.tube([(sx*x,y+.1,-.04),(sx*(x+.088),y,-.072),(sx*(x+.221-.052*(j%2)),y-.145,-.143)],[.115,.102,.008],pal[(j+1)%3+1],5)
    for j in range(15):
        x=((j%3)-1)*.283+.121*cos(j*4)
        y=(j//3-2)*.212+.03*sin(j)
        z=.294*sqrt(max(.05,1-(x/.585)**2-(y/.705)**2))-.018
        m.ball((x,y,z),(.057+.021*(j%2),.082,.041),'633227',5,3,(0,0,j*65))

def roll(m,i):
    lizard=i==54
    for s in ([0] if lizard else [-1,1]):
        def pos(t,r,x):
            return (x,.42*s+r*cos(t),r*sin(t))
        rad=.515 if lizard else .381
        # Spiral skin wrapped around X. End cross-sections show the rolled thickness.
        rows=[]
        for j in range(23 if lizard else 19):
            t=j*(1.9*pi/12 if lizard else 1.94*pi/10)-2
            r=rad*(.366+.768*(j/(22 if lizard else 18)))
            x=.83+.024*sin(t*4+s)
            rows.append([pos(t,r,-x),pos(t,r,x),pos(t,r-.088,x),pos(t,r-.088,-x)])
        shell(m,rows, 'c99a51' if lizard else ('b05e34' if s>0 else '884024'))
        if lizard:
            for j in range(7):
                t=j*TAU/7
                d=(0,cos(t),sin(t))
                u=(1,0,0);v=(0,-sin(t),cos(t))
                for k in range(5):
                    x=-.634+k*.317+.021*(j%2)
                    facet(m,pos(t,.502,x),u,v,d,.212,.285,('637645','889445','b0a452','355b48')[(j+2*k)%4],.087)
        else:
            for k in range(2):
                x=.219*k-.13
                hoop(m,(x-.074,.42*s,0),(x+.073,.42*s,0),.435,.276,('68391d','c99046')[k],8)
            m.tube([(x,.42*s-.15,.371),(x+.032,.42*s,.442),(x-.013,.42*s+.14,.37)],.064,'e7ae54',6)
    if lizard:
        hoop(m,(-.123,0,0),(.123,0,0),.647,.438,'935026',12)
        hoop(m,(-.045,0,0),(.049,0,0),.667,.605,'e2a947',9)
    else:
        shell(m,[[(x,(.42 if cos(t)>0 else -.42)+r*cos(t),r*sin(t)) for t in (TAU*(j+.5)/16 for j in range(16))] for x,r in ((-.432,.432),(-.246,.432),(-.246,.36),(-.432,.36))], '79361e',False)
        m.box((-.339,0,.441),(.24,.193,.065),gold)
        m.box((-.339,0,.475),(.153,.113,.025),umber)
        m.box((-.339,0,.493),(.026,.109,.024),gold)

def fragments(m,i):
    if i==60:
        for j in range(7):
            x=.25*(j-3); y=.286+.67*sin(j*.46+.134)
            o=(x,-.321,.176*(-1)**j)
            m.ball(o,(.301,.287,.322),('645143','846040','75442a')[j%3],7,4)
            m.tube([o,plus(o,(.108,y*.499,.042)),plus(o,(.393,y,.008))],[.186,.152,.013],('962d27','ba4730','c43a28')[j%3],8)
            m.tube([plus(o,(0,.022,.111)),plus(o,(.099,y*.459,.173)),plus(o,(.317,y*.845,.084))],[.068,.036,.006],'e97642',5)
        for k in range(4):
            x=(k-1.5)*.31
            m.tube([(x,-.35,.27),(x+.027,-.17,.411),(x+.117,.063,.428)],[.141,.121,.011],'c2553c',6)
        return
    if i==63:
        for j,(x,y,z,t,h) in enumerate([(-.483,.378,-.15,-41,.443),(.202,.5,.122,36,.374),(.55,.168,-.221,-33,.294),(-.113,-.256,.07,54,.496),(-.662,-.441,-.306,-13,.337),(.47,-.5,.008,-41,.404)]):
            d=(sin(radians(t)),cos(radians(t)),-.272)
            a=plus((x,y,z),mul(d,-h)); b=plus((x,y,z),mul(d,h))
            u,v=axes(a,b)
            rows=[]
            for k,r in enumerate((.072,.146,.119,.162,.126)):
                rows.append([frame(mix(a,b,k/4+.072*sin(l*4+k)),u,r*cos(l*TAU/7),v,.84*r*sin(l*TAU/7)) for l in range(7)])
            shell(m,rows,bone if j%2 else ivory)
            m.tube([mix(a,b,.918),mix(a,b,1.04)],[.069,.063],tan,7)
            m.tube([mix(a,b,-.042),mix(a,b,.1)],[.059,.088],'b78350',6)
            m.tube([plus(mix(a,b,.851),mul(u,.05)),plus(mix(a,b,1.22),mul(u,.214))],[.092,.014],ivory,5)
        return
    # Chitin armour with chipped perimeter and gold seams.
    for j in range(5):
        t=TAU*j/5
        p=(.484*sin(t),.447*cos(t),.146*(-1)**j)
        u=(cos(t),-sin(t),0); v=(sin(t),cos(t),-.442); d=(sin(t)*.373,cos(t)*.373,1)
        def verts(r,z):
            return [plus(frame(p,u,.416*r*cos(a*TAU/12),v,r*(.42+.163*(a%2))*sin(a*TAU/12)),mul(d,z)) for a in range(12)]
        shell(m,[verts(.816,-.183),verts(1,-.068),verts(.936,.029),verts(.526,.125)],'536889')
        shell(m,[verts(.85,-.017),verts(.866,.063),verts(.435,.147)],('c4cea9','c4d2d4','b6cada')[j%3])
        m.tube([plus(frame(p,u,x,v,y),mul(d,h)) for x,y,h in ((-.23,.16,.08),(-.053,.066,.153),(.076,.097,.154),(.224,-.15,.095))],[.012,.025,.02,.012],gold,4)

def build(m,i):
    if i in (0,2,73,81):horn(m,i)
    elif i in (49,50,65):twin(m,i)
    elif i in (3,55,82):scales(m,i)
    elif i in (1,56,78):feathers(m,i)
    elif i in (4,59):skull(m,i)
    elif i in (51,57,58):clawpack(m,i)
    elif i in (5,61):wing(m,i)
    elif i in (52,53):pelt(m,i)
    elif i in (54,62):roll(m,i)
    elif i in (60,63,64):fragments(m,i)
    else:raise ValueError(i)
