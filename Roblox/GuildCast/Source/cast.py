"""Parametric guild cast, local XYZ: face -Y, up Z. Blender 5.x."""
from math import *
import sys,json,random
import bpy,bmesh,numpy as np
from pathlib import Path
from mathutils import Vector as V, Euler, Matrix
from collections import defaultdict
OUT=Path(__file__).resolve().parents[1]
# code, name, job, complexion, hair, cloth, accent, gem, width, stature
roster=[
('A01_Finn','Финн','Следопыт','F8B477','633222','126D71','E57A32','45D9D5',.98,1),
('A02_Thorn','Торн','Охотник на чудовищ','D78F5F','302635','585E38','1D5359','E5AD4E',1.045,1.015),
('A03_Eira','Эйра','Эльфийка-лучница','FFBE8C','BE4827','47704A','D5B449','95DE6E',.935,1),
('A04_Nox','Нокс','Звездочёт','945134','E1D2F9','403572','316093','70CBFF',.96,1.01),
('A05_Pip','Пип','Воздухоплаватель','F3A169','29334E','C36227','33839C','7EE5ED',1,.965),
('A06_Mara','Мара','Корсар','C47B54','352338','952E40','293B61','E34542',.97,1),
('A07_Ulf','Ульф','Ледолаз','ECA068','F1C88C','31527E','5CADC4','8AD6FF',1.08,1.02),
('A08_Sol','Соль','Бард','A25E40','3B2530','873250','E09134','F65363',.97,.985),
('H01_Borin','Борин','Гном · сортировка','EC995C','AE431F','5C653D','963C2B','EAB250',1.11,.84),
('H02_Grik','Грик','Гоблин · упаковка','9FC356','35263B','516448','176067','E6AC4B',.90,.89),
('C01_Tom','Повар Том','Кухня','FFC087','4D3029','F3E0B8','C43632','DA4235',1.065,.97),
('C02_Mira','Мира','Алхимик','AD623F','8151A1','502976','B55598','65DCCF',.97,1),
('C03_Lev','Сэр Лев','Оружейная','F7AC73','6B3322','475F7A','AF253B','E44039',1.065,1.017),
('C04_Tess','Тесс','Каменщица','B86940','352738','966036','D6963B','F1A33A',1.03,.96),
('C05_Remi','Реми','Коллекционер','F3BA82','D3CBBD','245950','8A3449','68C3AA',1,1),
('C06_Agnes','Агнес','Архивариус','DF8A5E','D3D7E8','44416D','973C43','9F92ED',.95,.99),
('C07_Rune','Рун','Проводник','A5573C','35242B','1D6371','D78B37','58C5E0',.98,1.02),
('C08_Bee','Би','Курьер гильдии','FFC787','C96722','224567','BB372B','FFDB82',.92,.94)]
ink='211A28'; hide='643B2A'; tan='A45C33'; boot='452B29'; ivory='FFE6B7'; white='FFF6DB'; brass='E7AF55'; hi='FFDC84'; iron='7991AA'; steel='BCCAD1'; teal='173D44'; red='BC3F34'; pants='353045'
sides=(-1,1)
def mix(a,b,t=.22):
    return ''.join('%02X'%round(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t) for i in range(0,6,2))
def dark(a,t=.24): return mix(a,'211624',t)
def light(a,t=.23): return mix(a,'FFE3A0',t)
def pose(p,r=(0,0,0)):
    return Matrix.Translation(V(p))@Euler(tuple(radians(v) for v in r)).to_matrix().to_4x4()
I=Matrix.Identity(4)
class Form:
    def __init__(self,id):
        self.id=id
        (self.code,self.name,self.job,self.skin,self.hair,self.co,self.ac,self.j,self.w,self.h)=roster[id]
        self.v=[];self.f=[];self.paint=[];self.uv=[];self.groups=defaultdict(list);self.b='UpperTorso'
        self.skeleton={};self.palette=[];self.chunks=[]
    def xyz(self,p):
        x,y,z=p
        # shorter helpers keep a full-volume head
        return V((x*self.w,y, z*self.h if z<3.86 else 3.86*self.h+(z-3.86)*(.97 if self.h<.91 else 1.0)))
    def bone(self,k,parent,head,tail):
        self.skeleton[k]=(parent,self.xyz(head),self.xyz(tail))
    def solid(self,c,rings,m=I,smooth=True,tag=''):
        n=len(rings[0]);k=len(rings)
        start=len(self.v)
        vs=[self.xyz(m@V(p)) for ring in rings for p in ring]
        self.v.extend(vs)
        self.groups[self.b].extend(range(start,len(self.v)))
        self.chunks.append((start,len(self.v),self.b,c,tag))
        if c not in self.palette:self.palette.append(c)
        idx=self.palette.index(c)
        # closed rings, each cap fan shares one rim vertex
        fs=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(k-1) for j in range(n)]
        for j in range(1,n-1):
            t=(k-1)*n
            fs.extend([(0,j+1,j),(t,t+j,t+j+1)])
        lo=V(tuple(map(min,zip(*vs))));hi=V(tuple(map(max,zip(*vs))))
        uvs=[tuple((v[i]-lo[i])/max(1e-6,hi[i]-lo[i]) for i in range(3)) for v in vs]
        for face in fs:
            a,b,d=(vs[j] for j in face[:3])
            norm=(b-a).cross(d-a)
            axis=max(range(3),key=lambda j:abs(norm[j]))
            u,v=[j for j in range(3) if j!=axis]
            self.f.append(tuple(start+j for j in face));self.paint.append(smooth)
            self.uv.extend([((idx%8+.075+.85*uvs[j][u])/8,(idx//8+.075+.85*uvs[j][v])/8) for j in face])
def lathe(c,profile,n=16,m=I,power=1,smooth=True):
    # z, x radius, y radius, x shift, y shift
    rings=[]
    for row in profile:
        z,w,*rest=row
        d,x,y=(rest+[0,0])[:3] if rest else (w,0,0)
        def f(a): return copysign(abs(a)**power,a)
        rings.append([(x+w*f(cos(t*tau/n)),y+d*f(sin(t*tau/n)),z) for t in range(n)])
    g.solid(c,rings,m,smooth,'lathe')
def box(c,p,size,r=(0,0,0),b=.04,m=I,top=1):
    x,y,z=[v*.5 for v in size]
    b=min(b,x*.48,y*.48,z*.46)
    def ring(a,d,h,s,rad):
        return [(u*s,v*s,h) for u,v in [(a-rad,d),(-a+rad,d),(-a,d-rad),(-a,-d+rad),(-a+rad,-d),(a-rad,-d),(a,-d+rad),(a,d-rad)]]
    g.solid(c,[ring(x-b,y-b,-z,1,b*.35),ring(x,y,-z+b,1,b),ring(x,y,z-b,top,b),ring(x-b,y-b,z,top,b*.35)],m@pose(p,r),False,'box')
def oval(c,p,sz,r=(0,0,0),m=I,n=10,l=6,power=1,smooth=True):
    a,b,d=sz
    lathe(c,[(d*sin(t),a*cos(t),b*cos(t)) for t in [pi*((i+.20)/(l-.60)-.5) for i in range(l)]],n,m@pose(p,r),power,smooth)
def cyl(c,p,r,h,rot=(0,0,0),m=I,n=12,top=1):
    b=min(.025,h*.19,r*.12)
    lathe(c,[(-h/2,r-b),(-h/2+b,r),(h/2-b,r*top),(h/2,r*top-b)],n,m@pose(p,rot))
def tube(c,points,widths,n=8,m=I,flat=1,smooth=True):
    pts=[V(pt) for pt in points]; rings=[];a=None
    for i,p in enumerate(pts):
        d=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
        if a is None:
            a=V((0,1,0)) if abs(d.y)<.91 else V((1,0,0))
        b=d.cross(a).normalized()
        a=b.cross(d).normalized()
        w=widths[i] if isinstance(widths,(list,tuple)) else widths
        rings.append([p+w*(a*flat*cos(t*tau/n)+b*sin(t*tau/n)) for t in range(n)])
    g.solid(c,rings,m,smooth,'tube')
def rod(c,a,b,r,m=I,n=8):
    tube(c,[a,b],r,n,m)
def badge(p,r,j,m=I):
    t=m@pose(p)
    cyl(boot,(0,.02,0),r*1.12,.10,(90,0,0),t,12)
    cyl(brass,(0,-.038,0),r,.08,(90,0,0),t,12)
    cyl(teal,(0,-.078,0),r*.81,.046,(90,0,0),t,12)
    for s in sides:
        tube(hi,[(-r*.76,-.105,s*.0017),(-r*.36,-.105,s*r*.245),(0,-.105,s*r*.3),(r*.36,-.105,s*r*.245),(r*.76,-.105,s*.0017)],[.006,r*.075,r*.08,r*.075,.006],6,t)
    oval(j,(0,-.105,0),(r*.166,.029,r*.38),m=t,n=6,l=4)
    for s in sides: tube(hi,[(0,-.105,s*r*.42),(0,-.105,s*r*.68)],[r*.065,.005],5,t)
def buckle(p,w,h,m=I,r=0):
    t=m@pose(p,(0,r,0))
    box(brass,(0,0,0),(w,.11,h),b=.035,m=t)
    box(boot,(0,-.047,0),(w-.095,.055,h-.09),b=.017,m=t)
    box(hi,(w*.32,-.085,0),(w*.38,.038,.045),b=.01,m=t)
def pouch(p,m=I,size=1):
    t=m@pose(p)@Matrix.Scale(size,4)
    box(hide,(0,0,0),(.48,.26,.45),b=.052,m=t)
    box(tan,(0,-.072,.09),(.51,.21,.23),b=.039,m=t)
    box(boot,(0,-.15,-.035),(.12,.085,.24),m=t)
    cyl(brass,(0,-.202,-.055),.044,.034,(90,0,0),t,8)
def strap(p,w,h,r,c=hide,m=I):
    t=m@pose(p,(0,r,0))
    box(c,(0,0,0),(w,.114,h),m=t)
    for s in sides:
        box(light(c,.30),(s*(w*.5-.031),-.057,0),(.012,.012,h-.064),b=.003,m=t)
def bottle(p,col,m=I):
    t=m@pose(p)
    lathe(col,[(-.19,.095),(-.14,.154),(-.012,.153),(.106,.078),(.16,.078)],10,t)
    cyl(brass,(0,0,.14),.106,.075,m=t,n=10)
    cyl(tan,(0,0,.207),.07,.08,m=t,n=8)
    oval(white,(-.072,-.135,-.016),(.027,.017,.057),(0,17,0),t,6,4)
def scroll(p,m=I,r=(0,0,0),size=1):
    t=m@pose(p,r)@Matrix.Scale(size,4)
    cyl(ivory,(0,0,0),.15,1.04,m=t)
    for s in sides:
        cyl(tan,(0,0,s*.532),.116,.028,m=t)
        cyl(white,(0,0,s*.548),.066,.022,m=t)
    cyl(red,(0,0,0),.159,.145,m=t)
    cyl(brass,(0,-.149,0),.073,.04,(90,0,0),t,10)

def body():
    id=g.id;c=g.co;a=g.ac;sk=g.skin;j=g.j
    heavy=id in (6,12,13)
    apron=id in (8,9,10,13)
    g.bone('Root',None,(0,0,0),(0,0,.4))
    g.bone('HumanoidRootNode','Root',(0,0,2.1),(0,0,2.4))
    g.bone('LowerTorso','HumanoidRootNode',(0,0,1.98),(0,0,2.55))
    g.bone('UpperTorso','LowerTorso',(0,0,2.55),(0,0,3.94))
    g.bone('Head','UpperTorso',(0,0,3.94),(0,0,5.08))
    for s,k in zip(sides,['Right','Left']):
        x=s*.421
        g.bone(k+'UpperLeg','LowerTorso',(x,0,2.07),(x,-.021,1.12))
        g.bone(k+'LowerLeg',k+'UpperLeg',(x,-.021,1.12),(x,0,.37))
        g.bone(k+'Foot',k+'LowerLeg',(x,0,.37),(x,-.39,.26))
        g.b=k+'UpperLeg'
        box(dark(c,.57) if id in (4,6,12,16) else pants,(x,0,1.59),(.743,.84,1.16),b=.089,top=1.095)
        g.b=k+'Foot'
        bootc=dark(iron,.41) if id==12 else boot
        box(ink,(x,-.115,.102),(.79,1.09,.204),b=.05)
        box(bootc,(x,-.108,.286),(.797,1.076,.36),b=.078,top=.93)
        box(iron if heavy else hide,(x,-.472,.301),(.803,.405,.308),b=.079,top=.916)
        g.b=k+'LowerLeg'
        box(bootc,(x,0,.744),(.693,.812,.84),b=.065,top=1.065)
        box(iron if heavy else hide,(x,0,1.07),(.784,.913,.242),b=.038,top=1.04)
        box(brass if heavy or id in (3,5,7,14) else tan,(x,0,.978),(.786,.914,.066),b=.019)
        box(hide,(x,-.006,.558),(.759,.86,.125),b=.024)
        buckle((x+.167*s,-.445,.561),.204,.165)
        if heavy:
            box(steel,(x,-.442,1.091),(.56,.234,.417),b=.091,top=1.1)
            box(iron,(x,-.544,1.095),(.21,.079,.208),(0,45,0))
    g.b='LowerTorso'
    box(dark(c),(0,0,2.175),(1.777,1.064,.533),b=.078,top=.925)
    if not apron:
        box(light(c),(0,0,1.984),(1.79,1.081,.066),b=.018)
        if id in (2,3,5,7,11,12,14,15,16):
            box(a,(0,-.556,1.995),(.614,.087,.65),b=.029,top=1.25)
            box(brass,(0,-.607,1.787),(.602,.022,.047),b=.009)
            box(hi,(0,-.614,1.947),(.162,.04,.162),(0,45,0))
    g.b='UpperTorso'
    box(c,(0,0,3.126),(1.60,1.016,1.601),b=.119,top=1.174)
    cyl(sk,(0,0,3.937),.432,.419)
    if apron:
        mat={8:hide,9:teal,10:ivory,13:'5D4339'}[id]
        box(mat,(0,-.535,3.012),(1.255,.165,1.12),b=.057,top=.893)
        for s in sides:
            strap((s*.459,-.572,3.636),.166,.703,s*11,hide)
            buckle((s*.43,-.657,3.493),.224,.216)
            strap((s*.299,.565,3.274),.163,1.514,s*27,hide)
        box(mat,(0,.559,2.836),(1.309,.119,.603))
        if id in (8,9):
            badge((0,-.632,3.021),.261,hi)
        elif id==10:
            for x in (-.26,.26):
                for i in range(3):cyl(boot,(x,-.628,2.849+.242*i),.049,.045,(90,0,0),n=8)
        else:
            pouch((-.25,-.704,2.994),size=1.03)
            for x in (.202,.403):
                box(iron,(x,-.674,3.096),(.075,.134,.606))
                box(hi,(x,-.688,3.314),(.125,.151,.208))
        g.b='LowerTorso'
        box(mat,(0,-.544,2.057),(1.597,.124,.818),b=.052,top=.927)
        box(light(mat),(0,-.613,1.738),(1.502,.027,.039),b=.009)
        g.b='UpperTorso'
    else:
        # insert, piped seams, lacing or double-breasted buttons
        box(dark(c,.36),(0,-.567,3.134),(.617,.13,1.246),b=.04,top=1.29)
        for s in sides:
            strap((s*.357,-.607,3.168),.092,1.22,s*6,light(c))
        if id in (0,1,2,4,6,7,17):
            for z in (2.788,2.938,3.088):
                for s in sides:rod(ivory,(-.104,-.646+s*.006,z+s*.056),(.104,-.646+s*.006,z-s*.056),.018,n=5)
            strap((0,-.658,3.169),.246,2.024,-53 if id not in (0,2) else 53)
            if id in (1,6):strap((0,-.734,3.169),.217,2.028,53,boot)
            buckle((.025,-.817 if id in (1,6) else -.739,3.184),.324,.31,r=41)
        elif id==12:
            box(iron,(0,-.592,3.124),(1.47,.343,1.167),b=.1,top=1.227)
            for s in sides:
                box(steel,(s*.309,-.764,3.16),(.631,.105,.139),(0,-s*28,0))
                box(brass,(s*.244,-.756,2.923),(.472,.081,.064),(0,-s*28,0))
        else:
            for s in sides:
                strap((s*.412,-.618,3.376),.276,.972,s*26,a)
                for z in (2.785,3.018,3.251):
                    cyl(brass,(s*.199,-.651,z),.053,.052,(90,0,0),n=9)
    g.b='LowerTorso'
    box(boot,(0,0,2.485),(1.856,1.239,.305),b=.041)
    box(hide,(0,-.595,2.485),(1.785,.162,.22),b=.037)
    buckle((0,-.697,2.483),.452,.357)
    pouch((-.616,-.705,2.344),size=1 if id not in (8,9,17) else 1.15)
    if id in (3,11,14,9):
        bottle((.476,-.724,2.4),j)
        bottle((.774,-.721,2.411),a)
    elif id in (0,4,7,15,16,17):
        scroll((.71,-.675,2.333),r=(0,12,0),size=.807)
    elif id==10:
        box(a,(.64,-.677,2.33),(.37,.163,.634),(0,-8,0))
        for i in range(2):box(white,(.67,-.767,2.106+i*.081),(.352,.036,.034),(0,-8,0))
    else: pouch((.631,-.682,2.395),size=.82)
    for s,k in zip(sides,['Right','Left']):
        arm=pose((s*1.126,0,3.681),(-5,-s*11,0))
        # forward lean below elbow
        elbow=arm@pose((0,0,-.841),(-7,0,0))
        g.bone(k+'UpperArm','UpperTorso',arm.translation,elbow.translation)
        g.bone(k+'LowerArm',k+'UpperArm',elbow.translation,elbow@V((0,0,-.663)))
        g.bone(k+'Hand',k+'LowerArm',elbow@V((0,0,-.663)),elbow@V((0,0,-1.005)))
        g.b=k+'UpperArm'
        sleeve=c if id!=12 else dark(c)
        box(sleeve,(0,0,-.332),(.741,.982,1.104),b=.118,m=arm,top=1.092)
        if heavy or id in (1,5,16):
            sc=iron if id in (12,13) else dark(c)
            box(sc,(0,0,-.031),(.994,1.152,.593),b=.139,m=arm,top=.878)
            box(brass if id not in (1,6) else tan,(0,0,-.254),(1.017,1.167,.107),b=.038,m=arm)
            for x in (-.263,.263):cyl(brass,(x,-.567,-.082),.046,.044,(90,0,0),arm,8)
        cuff=ivory if apron or id in (2,4,7) else a
        box(cuff,(0,0,-.713),(.819,1.04,.235),b=.057,m=arm)
        box(dark(cuff),(0,0,-.793),(.825,1.047,.048),b=.018,m=arm)
        g.b=k+'LowerArm'
        box(sk if apron or id in (2,4,7) else dark(c),(0,0,-.334),(.657,.793,.879),b=.072,m=elbow,top=1.057)
        glove=iron if id==12 else boot
        if not apron:
            box(glove,(0,0,-.425),(.713,.88,.57),b=.05,m=elbow,top=1.058)
            for z in (-.623,-.212):
                box(brass if id in (3,5,11,12,14,16) else tan,(0,0,z),(.771,.945,.083),b=.026,m=elbow)
            for z in (-.33,-.43,-.53):box(brass,(s*.132,-.456,z),(.156,.032,.029),(0,13*s,0),m=elbow)
        elif id in (8,13):
            box(boot,(0,0,-.53),(.709,.856,.211),m=elbow)
            cyl(brass,(0,-.434,-.53),.063,.036,(90,0,0),elbow,9)
        g.b=k+'Hand'
        hand=dark(iron) if id==12 else (hide if id in (1,4,6,13) else sk)
        box(hand,(0,0,-.872),(.656,.807,.545),b=.106,m=elbow,top=.988)
        box(hand,(-s*.277,-.176,-.83),(.231,.418,.331),(0,-s*15,0),b=.079,m=elbow)
    g.b='UpperTorso'
    if not apron or id==10:
        if id in (0,1,2,4,6,16,17,10):
            lathe(dark(a),[(3.59,.66,.68),(3.68,.862,.773),(3.86,.757,.711),(3.94,.634,.62)],18,power=.72)
            for s in sides:
                t=pose((s*.362,-.641+s*.016,3.748),(0,-s*17,0))
                box(a,(0,0,0),(1.067,.358,.238),b=.095,m=t)
            if id==10:
                for s in sides:box(red,(s*.119,-.794,3.461),(.188,.16,.512),(0,-s*18,0),top=1.22)
                oval(a,(0,-.826,3.668),(.185,.156,.148))
            else:badge((.468,-.809,3.742),.17,j)
        else:
            for s in sides:box(a,(s*.487,-.444,3.776),(.945,.528,.325),(0,-s*21,0),b=.061)
            badge((0,-.749 if id==12 else -.69,3.564),.2,j)

def lock(c,pts,w=.16,m=I):
    tube(c,pts,[w*x for x in ([.65,1,.04] if len(pts)==3 else [.62,1,.67,.042])],7,m,.74,False)
def feather(p,col,r=30,m=I,size=1):
    t=m@pose(p,(0,r,0))@Matrix.Scale(size,4)
    tube(col,[(0,0,0),(.016,0,.261),(.026,0,.539),(.001,.08,.829),(-.097,.148,1.016)],[.035,.13,.171,.12,.008],7,t,.42,False)
    tube(hi,[(0,-.024,-.095),(.006,-.066,.258),(.022,-.073,.544),(-.005,.028,.83)],[.028,.021,.015,.006],6,t)
    for i in range(3):
        z=.176+i*.142
        tube(light(col),[(.023,-.067,z),(.124,-.031,z+.096),(.2,.011,z+.214)],[.022,.052,.003],5,t,.54)
def glasses(x,y,z,r,m=I,lens=None):
    t=m@pose((x,y,z))
    if lens:
        cyl(boot,(0,.031,0),r*1.133,.15,(90,0,0),t,14)
        cyl(lens,(0,-.049,0),r*.944,.055,(90,0,0),t,14)
        oval(white,(-r*.34,-.08,r*.32),(.03,.017,.066),(0,32,0),t,6,4)
    rings=[]
    for i in range(17):
        b=i*tau/17
        rings.append([((r+.028*cos(a*tau/6))*cos(b),(-.066 if lens else 0)+.028*sin(a*tau/6),(r+.028*cos(a*tau/6))*sin(b)) for a in range(6)])
    # closed frame via overlapping, round capped arcs
    tube(brass,[(r*cos(i*tau/20),(-.066 if lens else 0),r*sin(i*tau/20)) for i in range(20)]+[(r,-.066 if lens else 0,-.013)],.025,7,t)
    oval(brass,(r,-.066 if lens else 0,0),(.035,.035,.038),m=t,n=7,l=4)
def face():
    id=g.id;c=g.co;a=g.ac;sk=g.skin;j=g.j;h=g.hair
    g.b='Head'
    lathe(sk,[(3.881,.485,.459),(3.923,.591,.534),(4.008,.674,.605),(4.1,.699,.628),(4.883,.699,.628),(4.998,.664,.61),(5.093,.568,.551),(5.123,.43,.441)],28,power=.704)
    def fy(x):
        return -.628*(1-(abs(x)/.699)**(2/.704))**(.704/2)
    wink=id in (4,7,17)
    happy=id in (4,7,9,17)
    stern=id in (1,5,8,12,13)
    for s in sides:
        if id in (2,9):
            mul=1.41 if id==9 else 1.105
            t=pose((s*.612,0,4.389))@Matrix.Scale(mul,4)
            tube(sk,[(0,0,0),(s*.213,-.014,.06),(s*.469,.021,.241),(s*.824,.104,.351)],[.128,.223,.156,.009],9,t,.606)
            tube('DA9459' if id==9 else 'DE8359',[(s*.106,-.112,.045),(s*.272,-.12,.1),(s*.594,.005,.286)],[.049,.119,.007],7,t,.26)
            cyl(brass,(s*.186,-.154,-.031),.055,.052,(90,0,0),t,8)
        else:
            oval(sk,(s*.674,-.009,4.369),(.122,.142,.185))
            if id in (5,7,14,16):oval(brass,(s*.728,-.09,4.25),(.063,.075,.096),n=8,l=4)
        x=s*.224; z=4.478
        if wink and s<0 or id==10:
            tube(ink,[(x+dx,fy(x+dx)-.009,z+.024-u) for dx,u in [(-.079,.047),(-.045,.012),(0,0),(.042,.013),(.079,.047)]],[.016,.025,.026,.025,.014],6)
        elif id==5 and s==-1:
            cyl(boot,(x,fy(x)-.025,z),.176,.083,(90,0,0),n=12)
            tube(boot,[(-.63,-.433,4.678),(-.429,-.58,4.58),(-.2,-.658,4.47),(.152,-.652,4.68),(.566,-.548,4.906)],.033,7)
            box(brass,(x,-.684,z),(.106,.039,.106),(0,45,0))
        else:
            oval('191322',(x,fy(x),z),(.063,.046,.128 if id not in (2,7,9,11) else .14),(0,0,s*7),n=12,l=7)
            oval(white,(x-.014,fy(x)-.044,z+.058),(.017,.013,.024),n=7,l=4)
        shift=.052 if stern else -.008
        tube(dark(h,.55) if id!=9 else ink,[(s*.08,-.634,4.702-shift),(s*.225,-.631,4.738),(s*.371,fy(.371)-.012,4.709+shift*.95)],[.026,.041 if stern else .027,.013],7)
        if id in (0,2,4,7,11,13,17):
            for i in range(3):
                x=s*(.366+.063*i)
                oval(mix(sk,red,.49),(x,fy(x)+.002,4.306+.042*(i%2)),(.021,.017,.022),n=6,l=4)
    if happy:
        tube(ink,[(x,fy(x)-.01,4.199+1.66*x*x) for x in (-.248,-.17,-.084,0,.085,.17,.248)],[.009,.057,.091,.096,.091,.057,.009],10,flat=.413)
        tube(white,[(x,fy(x)-.045,4.239+.903*x*x) for x in (-.191,-.131,0,.131,.191)],[.008,.03,.035,.03,.008],7,flat=.486)
        oval('ED7468',(0,-.672,4.156),(.077,.013,.024),n=9,l=4)
    elif id not in (6,8,10,14):
        tube(ink,[(x,fy(x)-.013,4.198+dz) for x,dz in [(-.203,.053),(-.126,.01),(-.034,-.012),(.065,-.006),(.157,.031),(.225,.097 if id in (1,5,12) else .068)]],[.011,.023,.024,.021,.018,.006],7)
    if id in (11,15,14):
        for s in sides:
            if id==14 and s==1:continue
            glasses(s*.236,-.711,4.464,.207)
            rod(brass,(s*.436,-.699,4.483),(s*.691,-.024,4.528),.023)
        if id!=14:rod(brass,(-.056,-.714,4.474),(.056,-.714,4.474),.026)
        else:
            tube(brass,[(-.37,-.707,4.316),(-.442,-.692,4.018),(-.588,-.475,3.985),(-.675,-.125,4.262)],.015,6)
    if id in (1,8,10,14,6):
        if id not in (10,14):
            long=id in (8,6)
            for i in range(9):
                x=(i-4)*.134
                z=4.012+.238*abs(x)
                hgt=(.667 if long else .266)*(1-.863*abs(x))
                y=fy(x)
                lock([h,dark(h),light(h,.11)][i%3],[(x,y+.055,z+.068),(x,y-.008,z-.028),(x*.95,y-.135,z-hgt*.55),(x*.825,y-.139,z-hgt)],.149)
            for s in sides:
                lock(h,[(s*.594,-.28,4.578),(s*.593,-.303,4.192),(s*.476,-.486,3.91)],.17)
        if id!=1:
            for s in sides:
                lock(dark(h,.135),[(s*.009,-.635,4.151),(s*.184,-.686,4.108),(s*.361,-.676,4.069),(s*.501,-.615,4.223 if id in (10,14) else 3.94)],.115 if id in (10,14) else .14)
    # hair mass and curved, tapered locks
    longhair=id in (3,5,7,11,17)
    depth=4.04 if longhair else 4.397
    lathe(dark(h,.12),[(depth-.075,.452,.239,0,.419),(depth,.628,.35,0,.381),(depth+.159,.695,.38,0,.362),(4.799,.73,.407,0,.307),(4.938,.693,.394,0,.284),(5.053,.497,.315,0,.232)],20,power=.651)
    for k in range(7):
        x=(k-3)*.17
        y=.71-.394*x*x
        lock([dark(h,.07),h,light(h,.059)][k%3],[(x-.068,y-.107,4.848),(x,y-.024,4.64),(x+.043,y,depth+.029),(x+.121,y-.016,depth-.151+.067*cos(k*2.7))],.133)
    for s in sides:
        lock(h,[(s*.538,.145,4.855),(s*.672,.208,4.701),(s*.685,.279,4.525),(s*.675,.326,depth-.107)],.114)
    for s in sides:
        lock(h,[(s*.414,-.185,5.041),(s*.599,-.237,4.811),(s*.674,-.239,4.642),(s*.651,-.285,4.372)],.168)
    if id not in (12,16,6,8,10,13,14,17,3,11):
        shift=.04 if id not in (1,2,9,15) else .128
        for i in range(4):
            x=-.412+i*.277
            z=4.944+shift+.076*sin(i*1.97)
            lock([dark(h,.07),h,light(h,.09),h][i],[(x+.23,-.218,z+.087),(x+.091,-.523,z+.043),(x-.092,-.599,z-.076),(x-.294,-.501,z-.253)],.16 if id not in (1,2,9,15) else .209)
    if id in (1,2,9,15):
        oval(h,(0,.086,5.041),(.738,.651,.296),n=14,l=6)
        for i in range(6):
            x=-.526+i*.204
            lock([h,light(h,.09),dark(h,.14)][i%3],[(x,.099,5.036),(x+.08,-.126,5.188),(x+(-1 if i<3 else 1)*.254,-.16,5.317+.082*cos(i*2.31))],.201)
        if id!=9:
            oval(h,(.135,.391,5.345),(.386,.341,.364),n=11)
            cyl(brass,(.103,.337,5.239),.341,.121)
            if id==2:
                for i in range(3):
                    lock([h,dark(h),light(h)][i],[(.192,.43,5.362),(.204+i*.149,.796,5.096),(.45+i*.151,.872,4.493),(.151+i*.268,.962,4.073-i*.181)],.263)
        else:
            lock(h,[(0,-.185,5.08),(-.185,-.47,5.154),(-.582,-.553,5.465)],.23)
    if id in (2,3,5,7,11,15,17):
        for s in sides:
            for i in range(3):
                lock([h,dark(h,.22),light(h,.125)][i],[(s*.49,.246-i*.118,4.914),(s*(.621+.051*i),.367-i*.207,4.614),(s*(.714+.062*i),.298-i*.232,4.078),(s*(.527+.121*i),.361-i*.285,3.594+.175*i)],.23-i*.023)

def hat():
    id=g.id;c=g.co;a=g.ac;sk=g.skin;j=g.j;h=g.hair
    g.b='Head'
    if id in (0,3,11,14):
        rad={0:1.101,3:1.29,11:1.23,14:1.039}[id]
        t=pose((0,0,4.995),(-4,6 if id!=11 else -6,-3))
        lathe(dark(c),[(-.052,rad*.96,rad*.88),(-.029,rad,rad*.925),(.049,rad*.99,rad*.911),(.088,.819,.72)],24,t)
        lathe(brass,[(0,rad*1.009,rad*.927),(.032,rad*1.006,rad*.927)],24,t)
        if id==0:
            lathe(c,[(.033,.819,.761),(.226,.722,.691),(.43,.673,.632),(.595,.591,.5,-.177),(.613,.332,.405,-.29)],18,t)
        elif id in (3,11):
            s=1 if id==11 else -1
            lathe(c,[(.019,.843,.748),(.284,.73,.664),(.617,.562,.524,-.061*s),(.886,.417,.368,.049*s), (1.166,.29,.26,.312*s),(1.281,.178,.174,.622*s),(1.326,.097,.097,.878*s),(1.377,.028,.029,.999*s)],18,t)
            lathe(a,[(.561,.611,.561,-.055*s),(.643,.567,.526,-.061*s)],18,t)
            for x,z,d in [(-.29,.411,.077),(.257,.747,.081),(.047,.97,.056)]:
                box(hi,(x*s,-d*1.76-(.413 if z<.5 else .205),z),(d,.099,d),(0,45,0),m=t)
            oval(brass,(s*1.029,.011,1.371),(.084,.086,.093),m=t)
            if id==3:
                rod(brass,(.016,-.458,1.126),(-.093,-.126,1.101),.05,t)
                tube(hi,[(.328,-.414,1.394),(.093,-.438,1.334),(-.041,-.44,1.175),(.044,-.448,.963),(.23,-.464,.923),(.36,-.46,1.014)],[.006,.056,.091,.081,.038,.006],8,t)
        else:
            lathe(dark(teal),[(.045,.782,.69),(.542,.79,.725),(.997,.883,.767),(1.048,.831,.724)],18,t)
            lathe(brass,[(.963,.882,.781),(.996,.898,.79)],18,t)
        lathe(a if id!=0 else hide,[(.104,.806,.752),(.269,.779,.729)],20,t)
        buckle((0,-.753,.192),.302,.253,m=t)
        if id==11:
            for i in range(3):
                x=.377+i*.143
                oval([ivory,red,ivory][i],(x,-.625,.261+.095*(i%2)),(.122,.129,.135),m=t,n=9)
        if id in (0,14):feather((.614,-.37,.103),a if id==0 else teal,33,t,.95)
    if id==4:
        lathe(hide,[(4.83,.763,.712),(5.135,.784,.708),(5.321,.624,.579),(5.48,.273,.307)],18)
        for s in sides:
            glasses(s*.334,-.72,5.044,.269,lens='386C81')
            box(boot,(s*.746,0,4.726),(.23,.591,.777),b=.098)
            cyl(brass,(s*.861,-.06,4.642),.231,.136,(0,90,0))
            cyl(a,(s*.938,-.06,4.642),.162,.08,(0,90,0))
        rod(brass,(-.109,-.735,5.065),(.109,-.735,5.065),.047)
    if id==5:
        t=pose((0,0,5.052),(1,-7,0))
        oval(dark(a),(0,.035,.038),(.816,.774,.57),m=t,n=16,l=7)
        for s in sides:
            box(a,(s*.569,-.623,.128),(1.332,.323,.582),(0,s*21,s*28),.112,t)
            box(brass,(s*.554,-.631,.374),(1.353,.352,.081),(0,s*21,s*28),.033,t)
        badge((0,-.951,.226),.234,hi,t)
        feather((-.66,-.057,.029),red,-38,t,1.21)
    if id in (6,8,13):
        mat=dark(a) if id!=6 else 'D0C2AE'
        lathe(mat,[(4.811,.731,.709),(5.012,.806,.738),(5.302,.758,.682),(5.506,.603,.545),(5.649,.329,.32),(5.684,.113,.11)],20)
        lathe(a,[(4.799,.76,.699),(4.84,.821,.767),(5.067,.82,.763),(5.101,.761,.696)],20)
        for i in range(32):
            t=i*tau/32
            box(light(a,.176),(.807*sin(t),-.752*cos(t),4.947),(.053,.056,.235),(0,0,degrees(t)),.021)
        if id==6:
            for s in sides:
                box(tan,(s*.712,0,4.62),(.266,.46,.53),(0,s*-11,0),b=.11)
                oval(ivory,(s*.809,0,4.552),(.178,.318,.347))
            oval(ivory,(0,0,5.678),(.226,.215,.228))
        if id==13:
            cyl(boot,(0,-.73,5.189),.292,.24,(90,0,0))
            cyl(brass,(0,-.863,5.189),.254,.127,(90,0,0))
            cyl(ivory,(0,-.935,5.189),.188,.045,(90,0,0))
    if id==7:
        oval(c,(.141,.088,5.118),(.947,.824,.382),(2,12,0),n=18,l=7)
        lathe(a,[(4.841,.787,.728),(4.978,.808,.737)],20)
        feather((-.527,-.432,4.967),a,-44,size=1.179)
        badge((-.543,-.563,4.992),.132,j)
    if id==10:
        lathe(white,[(4.801,.762,.69),(5.362,.817,.732),(5.516,.759,.651)],20)
        lathe(ivory,[(4.829,.78,.714),(4.945,.799,.726)],20)
        for i in range(8):
            t=i*tau/8
            oval(white,(.565*sin(t),.523*cos(t),5.511+.092*cos(t*3)),(.419,.411,.441),n=11)
        oval(white,(0,0,5.623),(.607,.595,.463),n=14)
    if id==12:
        lathe(iron,[(4.832,.795,.771),(5.019,.812,.763),(5.268,.712,.682),(5.476,.5,.477),(5.563,.176,.173)],20)
        lathe(brass,[(4.786,.831,.787),(4.926,.832,.783)],20)
        for s in sides:
            box(iron,(s*.717,-.08,4.504),(.284,.868,.826),(0,s*-7,0),.09)
            box(brass,(s*.677,-.504,4.49),(.095,.111,.808),(0,s*-7,0))
        tube(brass,[(0,-.769,4.856),(0,-.731,5.209),(0,-.469,5.482),(0,.023,5.559),(0,.571,5.302)],.063,8)
        box(brass,(0,-.809,4.871),(.324,.132,.324),(0,45,0))
        box(j,(0,-.864,4.871),(.201,.101,.201),(0,45,0))
        cyl(brass,(0,0,5.57),.158,.23)
        for i in range(5):
            lock(a if i%2 else red,[(0,0,5.629),(0,-.14+i*.101,5.977),(.076,.326+i*.15,6.12-i*.066),(.097,.816+i*.09,5.93-i*.126)],.172)
    if id==15:
        rod(brass,(-.089,.357,5.36),(.653,.444,5.766),.023)
        oval(red,(.659,.445,5.766),(.112,.101,.111))
        feather((-.631,-.181,4.7),ivory,-21,size=.847)
    if id==16:
        lathe(a,[(4.727,.778,.707),(4.924,.818,.754),(5.245,.662,.561),(5.428,.243,.23)],18)
        for s in sides:
            oval(light(a,.13),(s*.191,.012,5.001),(.699,.796,.224),(0,17*s,0),n=16)
            box('FADBA0',(s*.696,.252,4.077),(.248,.682,1.798),(0,-s*9,0),.094)
        badge((0,-.787,4.95),.193,j)
    if id==17:
        lathe(c,[(4.812,.734,.676),(5.127,.864,.779),(5.346,.687,.658),(5.456,.321,.322)],18)
        lathe(red,[(4.828,.814,.759),(5.02,.843,.773)],18)
        oval(boot,(0,-.636,4.835),(.79,.487,.074),(5,0,0),n=18)
        badge((0,-.792,5.069),.17,hi)
        for s in sides:
            for i in range(3):
                lock(white,[(s*.629,-.271+i*.017,4.981+i*.026),(s*.876,-.242,5.062+i*.079),(s*(1.231-.082*i),-.218,5.068+i*.199)],.094)

def extras():
    id=g.id;c=g.co;a=g.ac;sk=g.skin;j=g.j;h=g.hair
    g.b='UpperTorso'
    if id in (0,4,6,12,16,17):
        box(hide,(0,.847,3.142),(1.602,.811,1.674),b=.148)
        box(tan,(0,1.112,3.542),(1.621,.392,.682),b=.116)
        for s in sides:
            box(boot,(s*.491,1.253,3.228),(.147,.164,1.499),b=.051)
            buckle((s*.491,-1.301,3.158),.235,.231,pose((0,0,0),(0,0,180)))
        if id==17:
            for i,(z,w,d) in enumerate([(4.116,1.971,.665),(4.683,1.387,.477)]):
                box(tan if i else 'C98647',(0,1.043,z),(w,.951,d),b=.056)
                box(ivory,(0,1.039,z),(.105,.978,d+.013),b=.018)
                box(ivory,(0,1.044,z),(w+.014,.981,.076),b=.014)
                cyl(red,(0,1.554,z),.141,.061,(90,0,0))
        else:
            cyl('D5A361',(0,.975,4.114),.334,2.035,(0,90,0))
            for s in sides:
                cyl(boot,(s*.598,.975,4.114),.359,.134,(0,90,0))
                cyl(ivory,(s*1.019,.975,4.114),.27,.033,(0,90,0))
                cyl(tan,(s*1.045,.975,4.114),.153,.038,(0,90,0))
    if id in (1,2,3,5,7,11,14,15):
        box(dark(c),(0,.618,2.987),(1.993,.225,2.145),(7,0,0),b=.087,top=.816)
        box(a,(0,.741,1.998),(2.006,.247,.097),(7,0,0),b=.04)
        badge((0,-.669,3.111),.31,hi,pose((0,0,0),(0,0,180)))
    if id in (1,2):
        t=pose((.75,.829,3.643),(0,23,0))
        cyl(boot,(0,0,0),.309,1.473,m=t,top=1.189)
        cyl(tan,(0,0,.689),.393,.152,m=t)
        for i in range(4):
            q=t@pose(((i-1.5)*.117,(-1)**i*.112,.733),(0,(i-1.5)*7,0))
            length=.739+.151*sin(i*3.6)
            rod(ivory,(0,0,-.06),(0,0,length),.026,q)
            for s in sides:box('DCC8A1' if id==1 else red,(s*.041,0,length-.146),(.08,.064,.256),(0,s*13,0),m=q)
        if id==2:
            t=pose((-.352,1.24,3.043),(0,-26,0))
            tube(tan,[(-.29,0,-1.99),(.152,0,-1.708),(.451,0,-1.083),(.541,0,-.222),(.541,0,.22),(.451,0,1.083),(.152,0,1.709),(-.29,0,1.99)],[.028,.052,.059,.063,.063,.059,.052,.028],8,t)
            rod(ivory,(-.29,0,-1.99),(-.29,0,1.99),.011,t)
            rod(hide,(.541,0,-.257),(.541,0,.263),.081,t)
            box(boot,(0,.947,3.034),(.541,.612,.497))
        else:
            tube('CC904F',[(.467,.835,3.994),(1.065,.827,4.634),(1.387,.834,5.077),(1.453,.827,5.414),(1.377,.811,5.839)],[.174,.143,.105,.07,.009])
            for i in range(2):
                tube('E6B677',[(1.044+i*.307,.835,4.61+i*.404),(1.512+i*.272,.831,4.832+i*.442),(1.773+i*.207,.805,5.154+i*.541)],[.111,.079,.006])
    if id in (1,6):
        for s in sides:
            for k in range(6):
                if id==1 and s<0 and k==3:continue
                x=s*(.592+k*.18)
                t=k*.061
                lock(['B7AC9D','E4D9C0','857B80','CFC6B2'][k%4],[(x-.051*s,.124,4.125-t*.52),(x,-.185,4.061-t*.46),(x+.072*s,-.541,3.882-t*.57),(x+.216*s,-.731,3.47-t*.149+.115*cos(4*k))],.241)
        if id==1:
            t=pose((-1.239,-.434,3.991),(16,7,-13))
            oval('827B7A',(0,0,0),(.418,.439,.321),m=t,n=10,l=6,smooth=False)
            for s in sides:
                tube('A3978E',[(s*.232,-.014,.102),(s*.261,.031,.326),(s*.289,.184,.582)],[.135,.119,.007],6,t,.72,False)
                lock(iron,[(s*.121,-.145,.017),(s*.397,-.102,.045),(s*.569,-.12,-.168)],.166,t)
                box(ink,(s*.161,-.379,.021),(.131,.085,.044),(0,-s*28,0),m=t)
            box('E0D3BA',(0,-.394,-.111),(.376,.59,.274),(9,0,0),.091,t,1.071)
            box(ink,(0,-.677,-.097),(.231,.147,.152),b=.06,m=t)
    if id==3:
        box(boot,(-.888,.801,2.694),(.313,.468,.36),(0,-16,0))
        t=pose((-1.118,.896,3.231),(0,-16,0))
        rod(boot,(0,0,-2.015),(0,0,1.217),.067,t)
        cyl(brass,(0,0,1.207),.133,.239,m=t)
        for s in sides:
            tube(brass,[(s*.024,0,1.212),(s*.226,0,1.367),(s*.332,0,1.734),(s*.231,0,2.021)],[.094,.069,.056,.006],8,t)
        lathe(j,[(1.26,.025),(1.591,.231),(1.949,.024)],6,t,smooth=False)
    if id==11:
        # Field distillery in a brass cradle, corked and sealed
        t=pose((-1.062,.853,3.87),(0,-17,0))
        box(hide,(-.747,.711,3.436),(.517,.65,.651),b=.09)
        lathe('38988F',[(-.538,.276),(-.36,.41),(.041,.487),(.247,.397),(.469,.216),(.734,.219)],12,t)
        cyl(brass,(0,0,.661),.275,.137,m=t)
        cyl(tan,(0,0,.807),.176,.21,m=t)
        cyl(brass,(0,0,-.232),.465,.112,m=t)
        oval(white,(-.142,-.43,.107),(.043,.047,.124),(0,19,0),t)
    if id in (5,12):
        if id==5:box(hide,(.076,.995,3.25),(.565,.614,.381),(0,44,0))
        t=pose((.388,1.299,3.593),(0,44,0))
        box(boot,(0,0,-.961),(.294,.213,2.359),b=.052,m=t)
        box(brass,(0,0,.233),(.872,.211,.155),b=.045,m=t)
        cyl(hide,(0,0,.606),.097,.726,m=t)
        for i in range(4):cyl(brass,(0,0,.371+i*.122),.107,.046,m=t)
        oval(brass,(0,0,1.043),(.156,.148,.171),m=t)
    if id==6 or id==13:
        t=pose((-1.08,1.142 if id==6 else .672,3.363),(0,-24,0))
        cyl(hide,(0,0,-.209),.091,2.879,m=t)
        if id==6:
            tube(steel,[(-.7,0,1.119),(-.323,0,1.258),(0,0,1.255),(.271,0,1.224),(.526,0,1.007)],[.009,.095,.154,.103,.015],7,t)
        else:
            box(iron,(0,0,1.212),(.927,.462,.457),m=t)
            for s in sides:box(steel,(s*.456,0,1.212),(.143,.491,.482),m=t)
        cyl(brass,(0,0,1.034),.132,.256,m=t)
    if id==7:
        t=pose((-.132,.968,2.977),(0,43,0))
        oval(tan,(0,0,-.428),(.744,.305,.941),m=t,n=14,l=7)
        oval('E3AE61',(0,.228,-.428),(.703,.16,.861),m=t,n=14,l=7)
        box(hide,(0,.129,.983),(.241,.293,2.141),m=t)
        box(tan,(0,.082,1.934),(.346,.266,.545),m=t)
        cyl(boot,(0,.379,-.207),.225,.074,(90,0,0),t)
        for s in sides:
            for i in range(3):cyl(ivory,(s*.225,.116,1.788+i*.145),.047,.157,(0,90,0),t,8)
            rod(ivory,(s*.044,.409,-.942),(s*.044,.267,2.008),.013,t,6)
    if id==15:
        for i,col in enumerate((a,teal,hide)):
            box(col,(0,1.007,2.644+i*.357),(1.672-i*.078,.81,.349),b=.056)
            box(ivory,(0,1.112,2.642+i*.357),(1.699-i*.078,.632,.232))
        for s in sides:box(boot,(s*.462,1.031,2.998),(.123,.859,1.174))
        for s in sides:scroll((.714*s,.858,3.989),r=(0,s*28,0),size=1.267)
    if id==16:
        t=pose((-.975,1.285,3.617),(0,-21,0))
        rod(boot,(0,0,-2.419),(0,0,.972),.071,t)
        cyl(brass,(0,0,.913),.262,.124,m=t)
        cyl(j,(0,0,1.257),.194,.643,m=t,n=6)
        for i in range(4):
            x=.227*cos(i*pi*.5);y=.227*sin(i*pi*.5)
            rod(brass,(x,y,.919),(x,y,1.596),.028,t)
        cyl(brass,(0,0,1.654),.325,.251,m=t,top=.334)

def atlas():
    assert len(g.palette)<=64,g.palette
    res=512; tile=res//8
    pixels=np.zeros((res,res,4),dtype='f');pixels[:,:,3]=1
    y,x=np.mgrid[0:tile,0:tile]
    rnd=np.random.default_rng(g.id)
    for i,c in enumerate(g.palette):
        rgb=np.array([int(c[k:k+2],16)/255 for k in (0,2,4)])
        worn=c in (g.co,g.ac,hide,boot,tan,pants,ivory,dark(g.co),teal)
        textile=(.026*np.cos((3*x+y)*1.07)*np.sin(y*2.7)+rnd.normal(0,.026,(tile,tile))) if worn else 0
        tone=.943+.095*(y/tile)-.028*((x-tile*.5)/(tile*.5))**2+textile
        if c in (brass,steel,iron,hi):tone+=.036*np.sin(y*.24+x*.07)
        row,col=divmod(i,8)
        pixels[row*tile:(row+1)*tile,col*tile:(col+1)*tile,:3]=np.clip(tone[:,:,None]*rgb,0,1)
    g.dir=OUT/'FBX'/g.code
    g.dir.mkdir(exist_ok=True,parents=True)
    name=g.code+'_BaseColor'
    img=bpy.data.images.new(name,res,res,alpha=False)
    img.pixels.foreach_set(pixels.ravel())
    img.file_format='PNG';img.filepath_raw=str(g.dir/(name+'.png'));img.save()
    mat=bpy.data.materials.new('M_'+g.code);mat.use_nodes=True
    nd=mat.node_tree
    bs=next(n for n in nd.nodes if n.type=='BSDF_PRINCIPLED')
    bs.inputs['Roughness'].default_value=.69
    bs.inputs['Specular IOR Level'].default_value=.26
    tx=nd.nodes.new('ShaderNodeTexImage');tx.image=img;tx.location=(-410,260)
    nd.links.new(tx.outputs['Color'],bs.inputs['Base Color'])
    return mat
def instantiate(col):
    mat=atlas()
    mesh=bpy.data.meshes.new(g.code)
    mesh.from_pydata(g.v,[],g.f)
    uv=mesh.uv_layers.new(name='BaseColor')
    uv.data.foreach_set('uv',np.asarray(g.uv,dtype='f').ravel())
    mesh.polygons.foreach_set('use_smooth',np.asarray(g.paint,dtype=bool))
    bm=bmesh.new();bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bmesh.ops.triangulate(bm,faces=bm.faces[:],quad_method='BEAUTY')
    bm.to_mesh(mesh);bm.free()
    mesh.update()
    mesh.set_sharp_from_angle(angle=radians(47))
    ob=bpy.data.objects.new(g.code,mesh);col.objects.link(ob)
    ob.data.materials.append(mat)
    data=bpy.data.armatures.new('Bones_'+g.code)
    rig=bpy.data.objects.new('Rig_'+g.code,data)
    col.objects.link(rig)
    data.display_type='STICK';data.show_names=False
    bpy.context.view_layer.objects.active=rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    for k,(parent,head,tail) in g.skeleton.items():
        bone=data.edit_bones.new(k)
        bone.head=head;bone.tail=tail
        if parent:bone.parent=data.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    ob.parent=rig
    for name,ids in g.groups.items():
        ob.vertex_groups.new(name=name).add(ids,1,'REPLACE')
    mod=ob.modifiers.new('Bind','ARMATURE');mod.object=rig
    bpy.context.view_layer.update()
    rig.select_set(False)
    return ob,rig
def export(ob,rig):
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=rig
    for o in (ob,rig):o.select_set(True)
    dest=g.dir/(g.code+'.fbx')
    assert 'FINISHED' in bpy.ops.export_scene.fbx(filepath=str(dest),use_selection=True,object_types={'ARMATURE','MESH'},apply_scale_options='FBX_SCALE_UNITS',axis_forward='-Z',axis_up='Y',use_triangles=True,add_leaf_bones=False,bake_anim=False,path_mode='COPY',embed_textures=True,use_custom_props=False)
    assert (g.dir/(g.code+'_BaseColor.png')).read_bytes() in dest.read_bytes()
    bpy.ops.object.select_all(action='DESELECT')
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
def build(i):
    global g
    g=Form(i)
    body();face();hat();extras()
    col=bpy.data.collections.new(g.code+'   '+g.name)
    bpy.context.scene.collection.children.link(col)
    ob,rig=instantiate(col)
    print(g.code,len(ob.data.polygons),'tri',len(g.palette),'colors',list(ob.dimensions),flush=True)
    return ob,rig
if __name__=='__main__':
    args=sys.argv[sys.argv.index('--')+1:]
    reset()
    for i in (list(map(int,args)) or range(18)):
        build(i)
