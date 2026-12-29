// The Lootkeeper • original inventory sculpts. Coordinates are hundredths of a stud.
// Origin is the bearing surface. X right, Y up, +Z towards the customer.
// IDs 0–83 match WEB_Guild_Warehouse/dist/catalog.js, followed by local additions.
const satin = 'SmoothPlastic', cloth = 'Fabric', metal = 'Metal', rock = 'Slate', wood = 'Wood'
const bone = 'F6DFB3', cream = 'FFECC6', ochre = 'BE854A', brass = 'C38B43', gold = 'F9C363'
const iron = '515667', steel = '97A6BA', shine = 'D9E5E5', ink = '231D28', hide = '78452D'
const green = '557837', moss = '90AF48', blood = '8F2B35', coral = 'DA6041', mint = 'A9F2D5'
const both = [-1, 1], degrees = 180 / Math.PI

const pose = (g,n,x,y,z,rx=0,ry=0,rz=0) => g.group(n,x/100,y/100,z/100,rx,ry,rz)
function shape(method) {
  return (g,n,x,y,z,w,h,d,c,m=satin,rx=0,ry=0,rz=0,alpha=0) =>
    g[method](n,x/100,y/100,z/100,w/100,h/100,d/100,c,m,rx,ry,rz,false,alpha)
}
const box = shape('box'), oval = shape('ball'), wedge = shape('wedge'), cyl = shape('cyl')
const disk = (g,n,x,y,z,d,t,c,m=metal,alpha=0) => cyl(g,n,x,y,z,t,d,d,c,m,0,0,90,alpha)
const face = (g,n,x,y,z,d,t,c,m=metal) => cyl(g,n,x,y,z,t,d,d,c,m,0,90)
const bead = (g,n,x,y,z,d,c,m=satin) => oval(g,n,x,y,z,d,d,d,c,m)

function rod(g,n,a,b,d,c,m=wood) {
  const [x,y,z] = a, dx=b[0]-x, dy=b[1]-y, dz=b[2]-z, len=Math.hypot(dx,dy,dz)
  cyl(g,n,x+dx/2,y+dy/2,z+dz/2,len,d,d,c,m,0,
    Math.atan2(-dz,dx)*degrees,Math.atan2(dy,Math.hypot(dx,dz))*degrees)
}
function chain(g,n,points,d,c,m) {
  for(let i=1;i<points.length;i++) rod(g,n,points[i-1],points[i],d,c,m)
}
// Pointed tip extending from z towards local -Z.
function point(g,n,x,y,z,w,t,l,c,light=c,m=metal) {
  for (const s of both) wedge(g,n,x+s*w/4,y,z-l/2,t,w/2,l,s>0?c:light,m,0,0,-90*s)
}

// Curved teeth, horns and talons. Kink the last section inwards to catch a rim light.
function tusk(g,size,s,c,tip,root) {
  const k=size
  face(g,'Socket',0,20*k,-49*k,40*k,17*k,root,wood)
  if(k>.85) face(g,'Collar',0,20*k,-40*k,39*k,6*k,c)
  oval(g,'Ivory',s*4*k,19*k,-19*k,36*k,37*k,65*k,c,satin,0,s*12)
  oval(g,'Curve',s*3*k,17*k,12*k,29*k,30*k,62*k,c,satin,0,-s*16)
  oval(g,'Point',-s*13*k,15*k,40*k,18*k,19*k,53*k,tip,satin,0,-s*44)
  oval(g,'Tip',-s*31*k,14*k,54*k,9*k,10*k,29*k,tip,satin,0,-s*65)
}
function horns(g,id) {
  if(id===51) {
    for(let i=-1;i<=1;i++) tusk(pose(g,'Talon',i*38,0,Math.abs(i)*10,0,i*12),i===0?.85:.7,1,'4D3741','F0B567','967050')
  } else if(id===49 || id===65 || id===50) {
    for(const s of both) {
      const pair=pose(g,'Paired horn',s*(id===50?24:33),0,0,0,s*17)
      if(id===65) tusk(pair,1,s,'D99834','FFDD7D','754329')
      else if(id===50) tusk(pair,.83,-s,cream,'FFFFFF','996045')
      else tusk(pair,1,s,'795138','E6BB75','34232A')
      if(id!==50) face(pair,'Ring',0,20,-28,37,8,id===65?'FFF1BE':'322938')
    }
    if(id!==50) cyl(g,'Yoke',0,18,-48,42,27,27,hide,wood)
  } else {
    const [main,end,base]={
      0:['74453A','281F2B','BC7752'],2:[bone,cream,ochre],
      73:['8FB945','E8FF77','486C24'],81:['472965','AC71E3','201E2F']
    }[id]
    const h=pose(g,'Beast tooth',8,0,0,0,id===0?-38:id===81?19:-13)
    tusk(h,id===81?1.12:1.14,1,main,end,base)
    if(id===73) {
      bead(h,'Venom',-46,8,66,16,'A8DF2F')
      bead(h,'Drop',-60,5,49,10,'C9EC53')
    }
    if(id===81) for(let j=0;j<3;j++) {
      face(h,'Runic band',j*2,22,-39+13*j,44-2*j,5,j%2?gold:end)
      oval(h,'Spur',-22,23,-25+20*j,12,16,44-5*j,main,satin,0,-51)
    }
  }
}
function feathers(g,id) {
  const hues = {1:['AD7446','F7D796','76503C'],56:['CF5335','167981','EFA43F'],78:['6294D7','B6E9FF','4DBCD1']}[id]
  for(let i=-1;i<=1;i++) {
    const spread=id===78?16:id===56?33:24
    const f=pose(g,'Plume',i*(id===78?17:21),0,i===0?-8:id===78?8:6,0,-i*spread)
    oval(f,'Vane',0,12,-10,id===78?27:38,24,100,hues[i+1],cloth)
    point(f,'Barbs',0,12,-39,id===78?24:31,9,id===56?19:29,hues[i+1],hues[i+1],cloth)
    rod(f,'Quill',[0,25,-50],[0,10,67],5,id===78?shine:bone)
    oval(f,'Eyespot',0,26,-34,id===78?12:19,9,id===78?39:24,id===56?'123D51':hues[(i+2)%3])
  }
  cyl(g,'Tie',0,10,53,28,20,20,brass,cloth)

}
function scales(g,id) {
  const [c,edge,vein]={3:['38714D','25443A','91BB6A'],55:['8F913F','515332','BABB68'],
    82:['3287AC','17365F','75D6E3']}[id]
  const rows=id===82?[[-32,10,-8,32],[32,10,-8,-32],[0,20,-28,0],[0,30,27,0]]:
    id===55?[[-29,10,-19,20],[29,10,-19,-20],[0,20,19,0]]:
      [[-25,10,-23,18],[25,10,-23,-18],[-26,19,9,16],[26,19,9,-16],[0,29,30,0]]
  for(const [x,y,z,r] of rows) {
    const a=pose(g,'Scute',x,y,z,0,r)
    oval(a,'Shadow lip',0,0,0,64,20,76,edge)
    oval(a,'Scale',0,5,0,58,18,67,c)
    if(id===82) point(a,'Spike',0,8,-20,38,11,26,vein,c,satin)
    else oval(a,'Ridge',0,13,1,9,6,56,vein)
    if(id===55) face(a,'Barb',0,12,22,12,43,vein,satin)
  }
}
function skull(g,dragon) {
  oval(g,'Skull',0,34,-8,94,68,85,bone)
  box(g,'Muzzle',0,27,30,49,43,54,cream)
  for(const s of both) {
    oval(g,'Cheek',s*32,25,11,45,43,51,bone)
    oval(g,'Eye socket',s*23,53,17,28,16,33,ink,satin,36,0,-s*14)
    oval(g,'Brow',s*25,63,4,43,11,15,cream,satin,0,-s*26)
    if(!dragon||s>0) face(g,'Nose',dragon?0:s*9,37,57,dragon?15:11,6,ink,satin)
    for(let i=dragon?1:0;i<2;i++) oval(g,'Fang',s*(9+14*i),14,53,12,23+5*i,13,bone)
    if(dragon) {
      oval(g,'Horn',s*42,48,-38,22,25,70,ochre,satin,17,-s*33)
      oval(g,'Tip',s*54,59,-61,13,15,41,cream,satin,33,s*15)
    }
  }
  if(dragon) oval(g,'Forehead crest',0,70,-16,13,24,56,'D6A75F',satin,17)
}
function wing(g,bat) {
  if(!bat) {
    for(const [x,z,r,w,h,c] of [[-25,-11,-30,65,112,'E39445'],[24,-7,15,65,102,'EDB65B'],[11,28,-32,55,72,'D56E37']]) {
      const m=pose(g,'Moth wing',x,0,z,0,r)
      oval(m,'Margin',0,10,0,w,20,h,'493245',cloth)
      oval(m,'Dust',0,14,0,w-10,16,h-15,c,cloth)
      oval(m,'Spot',0,22,-15,28,6,29,'38263D')
      oval(m,'Iridescence',0,27,-15,14,7,15,'79D0C2')
    }
    rod(g,'Rachis',[22,12,62],[-48,13,-50],7,'453042')
  } else {
    const joint=[0,24,-54], corner=[64,14,-20], base=[-62,11,48]
    const fan=[base,[-21,12,58],[27,11,50],[67,4,26],corner]
    for(let i=0;i<4;i++) {
      const p=fan[i], q=fan[i+1], x=(p[0]+q[0])/2, z=(p[2]+q[2])/2
      const section=pose(g,'Membrane',x*.51,12,(z-54)*.5,0,Math.atan2(x,z+54)*degrees)
      oval(section,'Leather',0,0,0,55,12,Math.hypot(x,z+54),'59344B',cloth)
      rod(g,'Finger',joint,p,8,'331D2F')
    }
    rod(g,'Spur',joint,corner,12,'38202E')
    bead(g,'Knuckle',0,24,-54,18,'663147')
    oval(g,'Hook',7,26,-64,10,9,28,bone,satin,0,-35)
  }
}
function pelt(g,id) {
  const [c,mark]={52:['CEA05E','57372A'],53:['F6EFDC','D5CCBA'],54:['5B8157','95A34D'],62:['A75631','D07846']}[id]
  if(id===62 || id===54) {
    box(g,'Leather flap',6,5,11,119,10,88,c,cloth)
    cyl(g,'Roll',0,23,-25,137,46,46,c,cloth)
    for(const s of both) {
      cyl(g,'Fold',s*68,23,-25,5,34,34,mark,cloth)
      cyl(g,'Hollow',s*71,23,-25,4,22,22,'322229',cloth)
      cyl(g,'Binding',s*39,24,-25,12,47,47,hide,cloth)
      box(g,'Tie',s*39,47,-25,15,6,15,brass,metal)
      if(id===54) for(let i=0;i<3;i++) oval(g,'Texture',s*(14+i*18),10,20+i*6,18,7,23,mark)
    }
  } else {
    oval(g,'Pelt',0,12,0,103,24,131,c,cloth)
    for(const s of both) {
      for(const q of both) oval(g,'Leg',s*44,10,q*40,35,20,78,c,cloth,0,s*q*44)
      for(let j=-1;j<=1;j++) oval(g,'Tuft',s*(28-j*8),22,30*j,18,8,id===52?22:47,mark,cloth,0,s*12)
    }
    oval(g,'Crown',0,23,-30,28,15,35,mark,cloth)
    oval(g,'Tail',-4,17,51,16,12,47,c,cloth,0,-15)
  }
}
function clawedPaw(g) {
  oval(g,'Paw',0,29,-17,104,58,95,hide,cloth)
  oval(g,'Pad',0,52,-10,65,17,48,'43232D')
  for(let j=-1.5;j<=1.5;j++) {
    const z=34-8*Math.abs(j)
    oval(g,'Toe',j*27,18,z,33,36,40,'995C3C',cloth)
    oval(g,'Toe pad',j*27,34,z,21,10,22,'3B2830')
    oval(g,'Claw',j*28,13,z+23,15,16,37,bone,satin,15)
  }
}
function fossil(g,id) {
  const c=id===76?'88CDED':cream, shade=id===76?'4195C3':'D2AB75'
  if(id===63) {
    for(const [x,z,r,l] of [[-41,-8,-21,68],[32,17,35,84],[18,-38,-57,62],[-17,39,13,37]]) {
      const a=pose(g,'Fragment',x,0,z,0,r)
      face(a,'Bone',0,12,0,24,l,c,satin)
      face(a,'Marrow',0,12,l/2,15,4,shade,satin)
      oval(a,'Epiphysis',0,17,-l/2,39,34,30,c)
    }
  } else {
    for(const s of (id===58?both:[0])) {
      const a=pose(g,'Bone',s*31,0,0,0,s*15)
      face(a,'Shaft',0,18,0,29,96,c,satin)
      for(const q of both) {
        face(a,'Joint',0,18,q*39,33,16,shade,satin)
        for(const t of both) bead(a,'Knob',t*12,18,q*49,36,c)
      }
      if(id===76) for(let j=-1;j<=1;j++) box(a,'Crystal',j*15,37,j*16,18,18,18,shine,metal,15,32,45)
      if(id===45) face(a,'Marrow',0,18,63,24,7,'BC7162',satin)
    }
  }
}
function carapace(g,spines) {
  if(spines) {
    oval(g,'Back',0,14,0,57,28,140,'564344')
    for(let i=-2;i<=2;i++) {
      const h=71-13*Math.abs(i)
      oval(g,'Vertebra',0,25,i*25,67-9*Math.abs(i),24,32,'996450')
      oval(g,'Thorn',0,h*.45+24,i*25-7,25,h,24,'4D2B3E',satin,-19)
      oval(g,'Tip',0,h*.88+23,i*25-17,14,h*.57,13,bone,satin,-25)
    }
  } else {
    oval(g,'Shell edge',0,13,0,132,26,146,'C9A768')
    oval(g,'Shell',0,26,0,125,48,138,'344132')
    for(let i=-1;i<=1;i++) {
      for(const s of both) oval(g,'Scute',s*33,36,i*34,48,27,51,'586A39',satin,0,0,-s*25)
      oval(g,'Carina',0,45,i*37,53,28,48,'8E954A',satin,-i*16)
    }
  }
}

// Botanicals are laid towards the viewer so the cap, gills and stalk are visible together.
function mushroom(g,moon) {
  const cap=moon?'6CA7BD':'C5522D', rim=moon?'367093':'933921'
  const a=pose(g,'Toadstool',0,moon?43.5:53.15,-13,moon?16:15)
  oval(a,'Pileus',0,0,moon?-22:-12,moon?88:117,moon?88:107,moon?94:66,cap)
  face(a,'Rim',0,0,moon?10:1,moon?82:107,10,rim,satin)
  face(a,'Gills',0,0,moon?15:9,moon?74:94,9,bone,satin)
  for(let i=0;i<5;i++) {
    const rib=pose(a,'Gill',0,0,0,0,0,i*36)
    oval(rib,'Lamella',0,0,moon?21:15,6,moon?67:82,6,'D0A16B')
  }
  face(a,'Stalk',0,0,41,moon?26:38,64,cream,wood)
  oval(a,'Base',0,0,68,moon?34:44,moon?34:43,20,bone)
  for(const [x,y,z,d] of [[-21,43,-26,16],[22,44,-20,11],[4,32,-35,16],[38,27,-26,11]]) {
    bead(a,'Spot',x*(moon?.8:1),y*(moon?.84:1),z,d,moon?'E1FAF0':'F6BC78')
  }
}
function branch(g,id) {
  const bloom=id===9||id===11
  rod(g,'Stem',[0,8,66],[0,13,-56],10,green)
  for(const side of both) for(let j=0;j<(bloom?1:3);j++) {
    const a=pose(g,'Leaf',side*21,12+j*3,23-j*34+side*7,0,-side*53)
    oval(a,'Blade',0,0,0,29,14,66,j%2?'729236':moss,cloth)
    rod(a,'Vein',[0,7,-24],[0,5,27],3,'C7D16A')
  }
  if(bloom) {
    for(let i=0;i<(id===9?5:7);i++) {
      const petal=pose(g,'Corolla',0,19,-24,0,i*360/(id===9?5:7))
      oval(petal,'Petal',0,3,-27,id===9?18:24,16,id===9?54:49,id===9?(i%2?'7BCFE8':'BCEAFF'):(i%2?'FFC641':'F19628'),satin,17)
    }
    bead(g,'Pollen',0,29,-24,32,id===9?mint:'A45124')
    bead(g,'Stamen',-6,43,-23,10,cream)
  } else oval(g,'Bud',1,21,-54,28,18,42,green,cloth)
  for(const z of [43,50]) face(g,'Twine',0,10,z,20,7,bone,cloth)
}
function roots(g) {
  oval(g,'Rhizome',0,18,0,46,36,101,'BE7646',wood,0,-19)
  for(const s of both) {
    chain(g,'Root',[[0,14,-4],[38*s,12,6],[48*s,9,38]],12,ochre)
    chain(g,'Twig',[[10,16,-24],[38*s,14,-40],[34*s,11,-66]],9,'AA6A3B')
    rod(g,'Tip',[48*s,9,36],[34*s,9,59],7,hide)
  }
  rod(g,'Runner',[-9,15,28],[-4,10,71],13,'AF764C')
  oval(g,'Cut',14,21,-39,33,25,26,bone,wood)
}
function ore(g,id) {
  const c=id===12?'282A39':'626576', vein=id===13?shine:'F5BA46'
  for(const [x,z,r,d] of [[-31,-17,21,65],[23,-21,-31,68],[-2,21,38,72],[46,24,-16,34],[-49,34,11,27]]) {
    box(g,'Matrix',x,d*.31,z,d,.62*d,d*.83,c,rock,0,r)
    box(g,'Fracture',x,d*.57,z,d*.73,d*.36,d*.72,id===12?'414555':'7D8291',rock,12,r,15)
    if(id!==12) box(g,'Seam',x+4,d*.76,z,d*.55,d*.26,d*.31,vein,metal,4,r,-19)
  }
}
function crystals(g,id) {
  const [c,facet,peak]=id===16?['4ABEC4','9DE5DE','D7FEEF']:['8855B7','C18BEF','E8B9FF']
  if(id===17) {
    oval(g,'Geode',0,30,0,134,60,141,'524660',rock)
    oval(g,'Agate',0,44,0,122,52,124,'E7C7B4',rock)
    oval(g,'Hollow',0,52,0,101,44,104,'432A61',rock)
  } else {
    oval(g,'Bedrock',0,15,0,88,30,69,id===16?'3D8489':'50366A',rock)
  }
  for(const [i,s] of [-1,0,1].entries()) {
    const a=pose(g,'Prism',s*17,id===17?57:14,s===0?-8:7,0,0,-s*27)
    const w=i===1?35:25,h=(i===1?73:(s<0?43:53))*(id===17?.6:1)
    box(a,'Prism',0,h/2,0,w,h,w,c,satin,0,24)
    box(a,'Front facet',-w*.18,h/2,w*.4,w*.63,h,6,facet,satin,0,24)
    const tip=pose(a,'Crown',0,h,0,0,24)
    box(tip,'Termination',0,0,0,w*.71,w*.71,w,peak,satin,0,0,45)
    if(id!==17) oval(a,'Glint',1,h*.68,w*.59,4,h*.58,4,peak)
  }
}

// Forged equipment. The point, spine and cutting edge use different surfaces.
function blade(g,knife) {
  const w=knife?32:25, l=knife?55:82, z=knife?13:24
  box(g,'Steel',0,12,z-l/2,w,10,l,steel,metal)
  box(g,'Bevel',-w*.26,17,z-l/2,w*.47,5,l,shine,metal,0,0,8)
  box(g,'Fuller',0,18,z-l/2,4,4,l-12,iron,metal)
  point(g,'Point',0,13,z-l,w,12,31,steel,shine)
  box(g,'Quillons',0,12,z,knife?58:66,19,12,brass,metal)
  for(const s of both) bead(g,'Guard finial',s*(knife?27:31),12,z+1,15,gold,metal)
  face(g,'Grip',0,12,z+23,17,40,hide,wood)
  for(let i=0;i<3;i++) face(g,'Wrap',0,12,z+13+i*11,19,5,'432B2B',cloth)
  face(g,'Pommel',0,12,z+46,24,12,gold)
  bead(g,'Jewel',0,24,z,13,knife?'A64D32':'428694')
}
function axe(g) {
  face(g,'Haft',0,13,0,17,136,'79452C',wood)
  face(g,'Binding',0,13,44,21,48,'492837',cloth)
  for(const z of [25,62,-62]) face(g,'Band',0,13,z,24,7,brass)
  box(g,'Poll',-12,13,-33,42,26,34,iron,metal)
  box(g,'Cheek',21,13,-35,39,19,40,steel,metal,0,-8)
  box(g,'Beard',44,13,-26,27,19,64,steel,metal,0,5)
  box(g,'Bit',60,13,-23,10,12,69,shine,metal,0,5)
  disk(g,'Rivet',-5,28,-38,13,5,gold)
}
function spear(g) {
  face(g,'Ash',0,9,11,12,150,ochre,wood)
  face(g,'Butt',0,9,82,18,14,iron)
  face(g,'Socket',0,9,-38,18,24,iron)
  for(const z of [-31,-44,67,77]) face(g,'Inlay',0,9,z,18,5,brass)
  point(g,'Spearhead',0,9,-50,37,11,37,steel,shine)
  box(g,'Ridge',0,15,-62,5,5,39,shine,metal)
  face(g,'Leather grip',0,15,18,30,41,'604134',cloth)
  for(const z of [-1,37]) face(g,'Ferrule',0,15,z,30,5,brass)
}
function bow(g,cross) {
  const w=cross?63:68, z=cross?-34:-15
  for(const s of both) {
    chain(g,'Limb',[[0,10,z+6],[s*w*.49,9,z],[s*w*.84,9,z+18],[s*w,10,z+41]],10,hide)
    bead(g,'Horn nock',s*w,10,z+41,13,brass)
    rod(g,'String',[s*w,10,z+41],[0,10,cross?43:z+41],4,bone,cloth)
  }
  if(cross) {
    box(g,'Stock',0,10,7,23,20,127,hide,wood)
    box(g,'Butt',0,11,54,30,22,32,'593135',wood)
    box(g,'Firing lock',0,24,27,26,14,17,iron,metal)
    face(g,'Bolt',0,24,-21,6,83,bone,wood)
    point(g,'Arrowhead',0,24,-51,22,6,26,shine)
  } else {
    cyl(g,'Handle',0,15,z+5,37,30,30,'29393D',cloth)
    for(const s of both) cyl(g,'Band',s*17,15,z+5,6,30,30,gold,metal)
  }
}
function helmet(g) {
  disk(g,'Lining',0,22,0,114,42,ink,cloth)
  oval(g,'Dome',0,47,0,126,94,126,'666779',metal)
  disk(g,'Brow band',0,48,0,132,11,'ABA399')
  disk(g,'Skirt',0,8,0,129,16,iron)
  for(const s of both) {
    box(g,'Cheek guard',s*47,23,27,28,41,40,iron,metal,0,s*26)
    box(g,'Eye slit',s*23,33,54,46,15,12,'191927',satin,0,s*22)
    bead(g,'Rivet',s*42,48,51,8,brass,metal)
  }
  box(g,'Nasal',0,31,65,16,60,10,steel,metal,-4)
  oval(g,'Ridge',0,50,0,14,97,132,steel,metal)
  bead(g,'Keystone',0,49,71,12,gold,metal)
}
function armour(g,id) {
  if(id===25) {
    disk(g,'Rim',0,9,0,138,18,steel)
    disk(g,'Red lacquer',0,18,0,121,9,'A63435',wood)
    for(let i=0;i<8;i++) {
      const edge=pose(g,'Trim',0,0,0,0,i*45)
      bead(edge,'Rivet',0,18,64,7,gold,metal)
    }
    box(g,'Lozenge',0,23,0,66,5,66,brass,metal,0,45)
    box(g,'Enamel',0,27,0,50,5,50,'772F3B',metal,0,45)
    disk(g,'Collar',0,30,0,42,8,gold)
    oval(g,'Boss',0,33,0,34,23,34,iron,metal)
  } else if(id===26) {
    box(g,'Gauntlet',0,20,8,66,40,59,iron,metal)
    box(g,'Cuff',0,21,43,78,42,39,steel,metal)
    box(g,'Cuff edge',0,22,60,84,44,8,brass,metal)
    for(let i=-1.5;i<=1.5;i++) {
      oval(g,'Finger',i*18,16,-37,17,28,57-Math.abs(i)*6,steel,metal)
      oval(g,'Knuckle',i*18,35,-18,17,18,29,shine,metal)
    }
    oval(g,'Thumb',-38,17,-4,23,30,50,steel,metal,0,28)
    box(g,'Backplate',0,41,10,59,7,27,steel,metal)
  } else if(id===27) {
    for(const s of both) {
      const a=pose(g,'Boot',s*34,0,0,0,s*9)
      oval(a,'Sole',0,9,5,57,18,116,'30232B')
      oval(a,'Toe',0,21,18,54,41,84,hide)
      disk(a,'Calf',0,42,-20,49,78,hide,cloth)
      disk(a,'Opening',0,78,-20,55,15,ochre,cloth)
      disk(a,'Liner',0,86,-20,42,5,ink,cloth)
      disk(a,'Strap',0,42,-20,53,13,'46282A',cloth)
      box(a,'Buckle',0,42,8,20,16,5,gold,metal)
    }
  } else {
    box(g,'Hauberk',0,12,9,79,24,107,iron,metal)
    for(const s of both) {
      box(g,'Sleeve',s*48,12,-24,34,24,51,steel,metal,0,s*24)
      box(g,'Hem',s*57,14,-6,32,28,10,hide,cloth,0,s*24)
    }
    for(let i=-2;i<=2;i++) cyl(g,'Mail rows',0,25,i*16,77,11,11,i%2?steel:'69798B',metal)
    box(g,'Belt',0,31,30,84,10,16,hide,cloth)
    box(g,'Buckle',0,36,30,25,8,17,gold,metal)
    disk(g,'Collar',0,30,-40,42,12,brass)
    disk(g,'Neck',0,37,-40,30,6,ink,cloth)
  }
}
function rope(g) {
  for(let i=0;i<12;i++) {
    const link=pose(g,'Coil',0,0,0,0,i*30)
    cyl(link,'Braid',0,15,47,31,30,30,i%2?'CA924F':'D8A764',cloth)
  }
  cyl(g,'Binding',0,21,46,17,41,41,hide,cloth)
  rod(g,'Tail',[-30,14,36],[57,8,65],14,'E4B26E',cloth)
  bead(g,'Knot',48,14,62,23,ochre,cloth)
}

function steak(g,id) {
  const beast=id===30, herb=id===32, fire=id===80
  const body=fire?'D73E1F':herb?'A1462F':beast?'B63339':'C87557'
  const fat=fire?'FFAC3B':beast?'FCD1AE':herb?'DC9148':'F8B888'
  oval(g,'Cut',0,20,0,133,40,104,fat)
  oval(g,'Flesh',-4,29,-4,120,31,90,body)
  oval(g,'Tenderloin',-32,29,25,61,24,64,body)
  for(let i=-1;i<=1;i++) oval(g,'Marbling',i*25,43,-5,7,5,62-10*Math.abs(i),fat,satin,0,-28)
  if(beast) {
    disk(g,'Bone',31,40,-9,34,10,bone,satin)
    disk(g,'Marrow',31,46,-9,18,4,'944848',satin)
  } else if(herb) {
    for(let i=-1;i<=1;i++) {
      bead(g,'Pepper',i*22,46,16-11*i,9,ink)
      oval(g,'Thyme',i*21,48,-10,10,7,23,moss,cloth,0,42)
    }
  } else if(fire) {
    for(let i=-1;i<=1;i++) oval(g,'Ember',i*29,48,i*6,17,26,17,'FFAE38','Neon',0,0,-22)
  } else {
    oval(g,'Skin',2,14,-28,118,22,55,'618477')
    oval(g,'Skin curl',41,30,-21,25,14,55,'618477')
  }
}
function rack(g,large) {
  const c=large?'862E2F':coral
  oval(g,'Rack',0,23,11,145,46,90,c)
  oval(g,'Fat cap',0,24,36,142,36,38,'F4AC7B')
  for(let j=0;j<(large?5:4);j++) {
    const x=(j-(large?2:1.5))*(large?26:31)
    oval(g,'Rib',x,33,-17,16,16,large?113:95,bone,satin,9)
    oval(g,'Meat',x,41,12,26,21,large?73:62,large?'A94035':'CB4837')
    if(!large) bead(g,'Joint',x,40,-61,19,cream)
  }
}
function drumstick(g,id) {
  const fowl=id===33
  face(g,'Shank',0,32,-42,21,52,bone,satin)
  for(const s of both) bead(g,'Knuckle',s*10,33,-64,27,cream)
  oval(g,'Joint',0,30,-15,52,48,59,fowl?'EFAB64':'8F3826')
  oval(g,'Roast',0,36,17,86,72,103,fowl?'D38D45':'B54C2C')
  oval(g,'Cut',0,36,51,74,63,38,fowl?'FAD693':'A63F29')
  for(let i=-1;i<=1;i++) {
    oval(g,'Scoring',0,70-Math.abs(i)*3,i*17+16,53,5,5,'71251D',satin,0,-13)
    if(!fowl) oval(g,'Glaze',-3,69-Math.abs(i)*3,i*17+21,51,6,6,'DF7237',satin,0,-13)
  }
}
function gryphon(g) {
  const a=[-47,15,37],b=[-12,25,-36],c=[41,17,29]
  chain(g,'Wing bones',[a,b,c,[63,13,-24]],21,bone,satin)
  oval(g,'Drumette',-29,23,-2,49,46,84,'E79E50',satin,0,-26)
  oval(g,'Flat',14,21,-4,37,42,82,'AE4B2D',satin,0,39)
  for(const p of [a,b,c]) bead(g,'Joint',...p,28,ochre)
  for(const s of both) oval(g,'Grill',-28+s*6,44,-2-s*10,32,5,6,hide,satin,0,-23)
}
function slab(g,id) {
  if(id===38) {
    for(const [x,y,z,angle] of [[-30,18,-22,-9],[24,18,-21,15],[-25,18,28,8],[28,18,27,-13],[-5,54,-8,24]]) {
      box(g,'Cube',x,y,z,46,36,43,coral,satin,0,angle)
      box(g,'Fat',x+2,y+14,z,45,9,44,'F49873',satin,0,angle)
    }
  } else if(id===43) {
    for(let i=-1;i<=1;i++) {
      const strip=pose(g,'Jerky',i*34,0,0,0,i*8)
      box(strip,'Cured meat',0,9,0,36,18,117,'763C2C')
      for(const s of both) oval(strip,'Grain',s*8,18,s*8,7,6,91,'AB5635')
      box(strip,'Rind',0,12,55,33,16,11,'4F2C23')
    }
    cyl(g,'Bind',0,23,12,120,14,14,bone,cloth)
  } else {
    const fat=id===83?'F1B338':id===36?'FFE1A8':'FFEAC2', edge=id===83?'B96824':id===36?'C08E5B':'903735'
    for(let j=0;j<3;j++) {
      box(g,'Layer',0,7+j*14,0,116,14,72,j%2?edge:fat)
      cyl(g,'Roll',0,7+j*14,35,115,14,14,j%2?edge:fat,satin)
    }
    box(g,'Rind',0,43,0,116,7,72,edge)
    for(let i=-1;i<2;i++) oval(g,'Cut',i*28,47,0,7,6,70,fat,satin,0,-15)
  }
}
function links(g) {
  for(let i=-1;i<=1;i++) {
    const a=pose(g,'Sausage',i*39,0,0,0,i*8)
    oval(a,'Link',0,19,0,37,38,116,i===1?'AB3621':'CB5534')
    oval(a,'Skin',-5,36,-9,6,5,71,'EA8350')
    for(const s of both) bead(a,'Twist',0,19,s*57,13,'833425')
  }
  cyl(g,'String',0,24,51,98,8,8,bone,cloth)
}
function tail(g) {
  for(let i=0;i<6;i++) {
    const x=22-i*i*2, r=29-i*3
    oval(g,'Segment',x,r,19*i-53,2.4*r,r*2,43,i%2?'6E8549':'4D633E',satin,0,-i*9)
    oval(g,'Plate',x,2*r,19*i-55,r*.87,r,33,'BF952D',satin,-27,-i*9)
  }
  face(g,'Cut',22,28,-71,43,5,'DB7255',satin)
}
function beans(g) {
  oval(g,'Burlap',0,38,0,107,76,102,'B88352',cloth)
  disk(g,'Folds',0,64,0,84,21,'DBAA6B',cloth)
  disk(g,'Cord',0,57,0,94,8,hide,cloth)
  disk(g,'Opening',0,74,0,72,6,'66392A',cloth)
  for(let i=0;i<8;i++) {
    const t=i*Math.PI/4
    oval(g,'Bean',Math.cos(t)*24,77,Math.sin(t)*23,17,17,23,i%2?'BA4731':'E67C46',satin,0,i*47)
  }
  oval(g,'Bean',0,82,0,22,17,31,'D68857')
  for(const s of both) oval(g,'Spill',s*36,9,51,19,18,31,'A73F2B',satin,0,s*31)
}
function heart(g,magic) {
  const c=magic?'92364E':'A42632'
  for(const s of both) {
    oval(g,'Ventricle',s*16,24,3,57,48,103,c,satin,0,-s*21)
    oval(g,'Atrium',s*22,31,-16,55,46,56,magic?'C34467':'DA493A')
    face(g,'Valve',s*18,29,-49,19,35,blood,satin)
    face(g,'Opening',s*18,29,-66,12,5,'4F1729',satin)
    chain(g,'Vein',[[0,51,-25],[s*18,52,-9],[s*12,43,30]],6,magic?'D789FF':'ED8260',satin)
  }
  if(magic) box(g,'Essence',0,55,0,21,13,21,'F974B0','Neon',0,45)
}
function viscera(g,id) {
  if(id===48) {
    oval(g,'Tongue',0,16,3,68,32,131,'D46771')
    oval(g,'Root',0,23,-28,83,42,66,'942D40')
    oval(g,'Groove',0,32,19,6,4,72,'87263B')
    for(let i=-1;i<=1;i++) oval(g,'Ridge',0,43,-28+i*10,61,7,6,'BB4858')
  } else {
    for(let i=-1;i<=1;i++) {
      oval(g,'Liver',i*36,23,-i*14,62,46,91,id===71?'AF3822':'74243B',satin,0,-29)
      oval(g,'Vein',i*36,45,-i*14,7,6,57,id===71?'FFBD41':'B94749',satin,0,-27)
      if(id===71) oval(g,'Flame',i*38,50,-i*14,26,46,28,'FF843B',satin,0,0,-19)
    }
  }
}
function slime(g,swamp) {
  const c=swamp?'768B2F':'329FD3', light=swamp?'C6D344':'87EAFB'
  oval(g,'Puddle',0,11,0,124,22,123,c)
  oval(g,'Glob',-9,24,0,88,48,79,c)
  oval(g,'Film',-9,27,0,88,48,79,light,'Glass',0,0,0,.53)
  for(const [x,y,z,d] of [[39,17,37,32],[-42,12,42,22],[52,10,-33,20],[-23,42,14,16],[19,41,-7,11]]) {
    bead(g,'Bubble',x,y,z,d,light)
    bead(g,'Shimmer',x-3,y+d*.45,z,5,cream)
  }
  if(swamp) oval(g,'Duckweed',12,50,-18,29,6,23,green)
}
function gland(g,id) {
  const [shell,core,tissue]=id===68?['689423','C4EE44','375339']:['4D8DC9','AEF6FF','345D96']
  oval(g,'Sac',0,34,7,82,68,100,shell)
  oval(g,'Bladder',0,39,7,84,76,100,core,'Glass',0,0,0,.51)
  for(const s of both) {
    oval(g,'Lobe',s*34,28,-8,28,45,54,tissue,satin,0,s*25)
    oval(g,'Duct',s*15,38,-42,14,21,51,shell,satin,0,-s*29)
    bead(g,'Nodule',s*18,65,s*14,16,core)
  }
  bead(g,'Glow',0,71,7,13,core)
}
function eyes(g) {
  for(const s of both) {
    const a=pose(g,'Eye',s*33,32,s*25,22,-s*12)
    bead(a,'Sclera',0,0,0,64,cream)
    oval(a,'Iris',0,27,0,43,20,43,'D99129')
    oval(a,'Pupil',0,37,0,12,7,35,ink)
    bead(a,'Catchlight',-8,38,-6,9,'FFFFFF')
    oval(a,'Nerve',0,-12,-32,14,13,48,blood,satin,0,-s*22)
  }
}
function core(g) {
  bead(g,'Essence',0,49,0,80,'8863CB')
  oval(g,'Aura',0,49,0,98,98,98,'AA8DE8','Glass',0,0,0,.63)
  for(let i=0;i<8;i++) {
    const a=pose(g,'Brace',0,49,0,0,i*45)
    box(a,'Cage',0,0,46,42,10,8,gold,metal)
    if(i%2===0) bead(a,'Stud',0,0,50,12,mint)
  }
  box(g,'Sigil',0,93,0,26,11,26,mint,'Neon',0,45)
}
function silk(g) {
  face(g,'Spindle',0,39,0,32,133,hide,wood)
  for(const s of both) face(g,'Cap',0,39,s*50,78,11,brass)
  for(let i=-3;i<=3;i++) oval(g,'Silk',0,39,i*12,70,70,22,i%2?'D5D6DE':cream,cloth,0,i*3)
  chain(g,'Filament',[[22,27,33],[51,10,43],[61,4,-21],[46,4,-58]],6,cream,cloth)
}
function egg(g) {
  oval(g,'Shell',0,49,0,86,98,87,'356564')
  oval(g,'Crown',0,76,0,74,85,74,'438482')
  for(let i=0;i<6;i++) {
    const a=pose(g,'Scale',0,0,0,0,i*60)
    oval(a,'Speckle',0,51,40,25,32,12,i%2?gold:'B4BD59',satin,0,0,22)
    oval(a,'Spot',-5,84,34,14,17,9,brass)
  }
  oval(g,'Crest',0,117,0,25,9,24,gold)
}
function bottle(g,sauce) {
  const red=sauce?'BA4625':'7E1432'
  if(sauce) {
    disk(g,'Bottle',0,32,0,65,64,red,satin)
    disk(g,'Label',0,34,0,67,30,bone,cloth)
    oval(g,'Pepper',0,35,34,11,25,6,coral,satin,0,0,-28)
    oval(g,'Leaf',-3,46,35,13,7,6,green)
  } else {
    oval(g,'Blood',0,41,0,82,82,82,red)
    oval(g,'Glass',0,44,0,87,87,87,'EEC6D0','Glass',0,0,0,.65)
    disk(g,'Base',0,6,0,49,11,brass)
    disk(g,'Band',0,42,0,89,10,brass)
    face(g,'Seal',0,44,45,24,6,blood,satin)
    box(g,'Mark',0,44,49,12,12,5,gold,metal,0,0,45)
  }
  oval(g,'Shoulder',0,63,0,65,36,65,red)
  disk(g,'Neck',0,89,0,27,28,sauce?'7A3319':blood,satin)
  disk(g,'Lip',0,103,0,35,10,brass)
  disk(g,'Stopper',0,115,0,24,16,ochre,wood)
  oval(g,'Reflection',-17,65,29,7,23,5,'FFEAE1',satin,0,-11,-17)
}

function onion(g) {
  oval(g,'Bulb',0,42,0,96,84,96,'C27437')
  for(let i=0;i<8;i++) {
    const a=pose(g,'Scale',0,0,0,0,i*45)
    oval(a,'Skin',0,44,22,44,79,56,i%2?'E09547':'D6873D',satin,-9)
  }
  oval(g,'Neck',0,79,0,35,48,35,'D88336')
  for(let i=-1;i<=1;i++) oval(g,'Peel',i*9,99,0,11,30,10,i%2?ochre:'EAA446',satin,i*27,0,-i*14)
  disk(g,'Root',0,5,0,32,8,hide,wood)
}
function carrot(g) {
  oval(g,'Root',0,26,-8,55,52,84,'E46622')
  oval(g,'Root',0,20,20,41,38,77,'EE7522')
  oval(g,'Tip',0,14,55,22,21,59,'F38A27')
  for(let i=-1;i<=1;i++) {
    oval(g,'Greens',i*15,30,-60,18,18,56,i===0?green:moss,cloth,16,-i*31)
    oval(g,'Score',i%2?9:-6,48-i*5-i*i*3,i*16,22,4,5,'BC4E22')
  }
}
function bread(g) {
  oval(g,'Base',0,21,0,133,42,83,'AA542C')
  oval(g,'Crust',0,34,0,141,55,91,'CC7735')
  for(let i=-1;i<=1;i++) {
    const cut=pose(g,'Score',i*29,56-4*Math.abs(i),0,0,-28,-i*13)
    oval(cut,'Split',0,0,0,21,16,63,'7D4024')
    oval(cut,'Crumb',4,4,0,14,12,57,'F7CA78')
  }
}
function coin(g) {
  disk(g,'Crown',0,10,0,115,20,brass)
  disk(g,'Rim',0,19,0,118,8,gold)
  disk(g,'Field',0,23,0,102,5,'BB7321')
  for(let i=0;i<6;i++) {
    const a=pose(g,'Fluting',0,0,0,0,i*60)
    box(a,'Dentil',0,15,57,9,18,5,gold,metal)
  }
  eye(pose(g,'Device',0,27,0,-90),73)
}
// Shared eye of the guild for the coin, jewellery, binding and key.
function eye(g,w) {
  for(const s of both) {
    chain(g,'Lid',[[-w/2,0,0],[0,w*.24*s,0],[w/2,0,0]],w*.072,gold,metal)
    oval(g,'Ray',0,s*w*.37,0,w*.105,w*.28,w*.065,gold,metal)
  }
  oval(g,'Iris',0,0,0,w*.17,w*.38,w*.09,gold,metal)
}
function rune(g) {
  box(g,'Tray',0,10,0,157,20,83,'433944',metal)
  box(g,'Felt',0,20,0,143,6,71,'232F36',cloth)
  for(const s of both) {
    box(g,'Lip',s*73,19,0,12,29,85,iron,metal)
    face(g,'Stud',s*59,12,43,9,6,brass)
  }
  box(g,'Stone',0,79,0,115,111,55,'88776F',rock,0,0,-9)
  box(g,'Facet',-1,79,1,107,106,56,'766865',rock,0,0,24)
  box(g,'Face',-3,81,4,97,103,54,'A18C77',rock,0,0,-12)
  const spiral=[[-45,42],[-41,86],[-16,117],[23,125],[39,96],[28,62],[-3,54],[-21,69],[-17,91],[4,98],[15,85],[8,76],[-1,80]]
  chain(g,'Chisel',spiral.map(([x,y])=>[x,y,31]),8,'4E3D38',rock)
  chain(g,'Crack',[[21,124,30],[28,134,28],[22,143,28]],5,'4E3D38',rock)
  bead(g,'Inlay',-2,80,33,8,brass,metal)
}
function amulet(g) {
  box(g,'Case',0,12,0,155,24,110,'563625',wood)
  box(g,'Piping',0,24,0,156,6,111,brass,metal)
  box(g,'Cushion',0,32,0,149,15,105,'13363C',cloth)
  box(g,'Latch',0,21,59,25,17,9,gold,metal)
  const lid=pose(g,'Hinged cover',0,27,-46,-9)
  box(lid,'Walnut',0,65,0,155,130,16,'563625',wood)
  box(lid,'Bezel',0,65,8,151,126,6,brass,metal)
  box(lid,'Velvet',0,65,13,141,116,8,'164049',cloth)
  for(const s of both) {
    box(lid,'Hinge',s*52,0,7,23,10,12,gold,metal)
    box(lid,'Trim',s*67,118,17,19,20,8,gold,metal)
    chain(g,'Chain',[[s*61,144,-43],[s*39,122,-22],[0,119,-8]],4,gold,metal)
  }
  face(g,'Bail',0,116,-7,15,8,gold)
  const pendant=pose(g,'Locket',0,79,7,-24)
  face(pendant,'Gold',0,0,0,80,15,brass)
  face(pendant,'Lip',0,0,7,78,8,gold)
  face(pendant,'Enamel',0,0,11,66,6,'125871')
  eye(pose(pendant,'Guild mark',0,0,17),51)
}
function grimoire(g) {
  box(g,'Vellum',2,80,0,102,151,37,'DFC391',wood)
  for(const s of both) {
    box(g,'Binding',0,80,s*21,117,160,9,'613C30',cloth)
    box(g,'Corner',48,80+s*68,26,21,23,8,brass,metal)
    bead(g,'Nail',47,80+s*68,30,6,gold,metal)
    box(g,'Fillet',7,80+s*70,26,76,3,3,ochre,metal)
  }
  box(g,'Spine',-48,80,0,25,160,51,'41262A',cloth)
  for(const y of [15,40,120,145]) box(g,'Cord',-48,y,0,28,8,54,ochre,cloth)
  box(g,'Strap',0,57,0,121,22,58,'48272C',cloth)
  box(g,'Buckle',21,57,32,33,30,8,gold,metal)
  box(g,'Loop',21,57,37,22,19,4,hide,cloth)
  box(g,'Prong',12,57,41,16,4,4,gold,metal)
  box(g,'Ribbon',42,17,3,12,34,7,blood,cloth)
  eye(pose(g,'Gilding',6,108,29),54)
}
function amber(g) {
  disk(g,'Foot',0,7,0,135,14,brass)
  disk(g,'Base',0,17,0,127,11,'72452B')
  disk(g,'Bezel',0,26,0,132,9,gold)
  disk(g,'Bed',0,31,0,107,5,'263841',cloth)
  disk(g,'Stand',0,42,0,20,21,brass)
  disk(g,'Rest',0,51,0,34,7,gold)
  for(let j=-2;j<=2;j++) {
    const t=j*.54
    bead(g,'Rivet',64*Math.sin(t),17,64*Math.cos(t),7,gold,metal)
  }
  for(const s of both) {
    oval(g,'Amber',s*10,82,0,39,62,47,'F19C21',satin,0,0,-s*24)
    rod(g,'Aorta',[s*10,93,0],[s*19,126,0],12,'A45326',metal)
    disk(g,'Valve',s*19,126,0,15,7,gold)
    chain(g,'Fissure',[[0,108,19],[s*16,92,22],[s*6,71,22]],4,'FFE376','Neon')
  }
  oval(g,'Spark',0,81,20,14,31,12,'FFD860','Neon')
  // Bell jar uses a single continuous transparent shell to avoid layered alpha.
  oval(g,'Cloche',0,82,0,115,155,115,'BDDCE2','Glass',0,0,0,.79)
  disk(g,'Top',0,157,0,27,9,brass)
  bead(g,'Finial',0,170,0,21,gold,metal)
  oval(g,'Glint',-32,124,33,5,23,6,'E6F3FF',satin,0,0,-22,.24)
}
function portalKey(g) {
  box(g,'Plaque',0,91,-12,112,182,17,'443437',wood)
  for(const s of both) {
    box(g,'Bevel',s*53,91,-2,7,182,8,'784C33',wood)
    for(const q of both) face(g,'Stud',s*42,91+q*80,3,8,5,brass)
  }
  face(g,'Hook',0,169,6,12,26,brass)
  disk(g,'Shaft',0,63,14,13,92,brass)
  for(const y of [16,54,94,105]) disk(g,'Band',0,y,14,20,6,gold)
  box(g,'Bit',12,32,14,20,29,11,brass,metal)
  for(const y of [22,43]) box(g,'Tooth',25,y,14,17,9,12,gold,metal)
  for(let i=0;i<9;i++) {
    const a=pose(g,'Bow',0,137,14,0,0,i*40)
    box(a,'Ring',0,32,0,26,6,7,brass,metal)
  }
  eye(pose(g,'Portal',0,137,16),61)
}
function figurine(g,boar) {
  disk(g,'Pedestal',0,5,0,172,10,gold)
  disk(g,'Drum',0,15,0,164,17,'8A552D')
  disk(g,'Lip',0,26,0,168,6,gold)
  disk(g,'Velvet',0,29,0,153,5,boar?'543B32':'276059',cloth)
  if(!boar) {
    oval(g,'Foot',0,49,0,139,39,121,'57CC8B')
    oval(g,'Slime',0,69,0,131,105,114,'57CB93')
    oval(g,'Jelly',0,71,0,136,108,119,'B0FBD3','Glass',0,0,0,.58)
    for(const s of both) {
      oval(g,'Eye',s*23,85,53,13,19,9,ink)
      bead(g,'Catchlight',s*23-2,89,58,4,cream)
      bead(g,'Bubble',s*46,54,40,15,mint)
    }
    oval(g,'Smile',0,71,58,23,14,7,ink)
    oval(g,'Lip',0,77,59,24,8,6,'55CB91')
    oval(g,'Highlight',-30,109,26,19,9,16,'DCFFEA',satin,0,0,31)
    bead(g,'Sparkle',-45,100,29,9,mint)
  } else {
    const b=pose(g,'Wild boar',0,0,-6,0,33)
    oval(b,'Body',0,85,-13,82,79,119,'72452D',cloth)
    oval(b,'Head',0,87,38,82,68,71,'8D5739',cloth)
    oval(b,'Muzzle',0,75,68,51,39,41,'AD6842')
    oval(b,'Snout',0,74,85,42,28,13,'633729')
    for(const s of both) {
      for(const q of both) {
        box(b,'Leg',s*23,53,q*34-11,19,41,20,'75452F',wood,0,0,s*5)
        box(b,'Hoof',s*24,36,q*34-10,20,10,24,'392632',wood)
      }
      oval(b,'Ear',s*31,113,36,19,32,15,'A2683D',satin,-12,0,-s*38)
      oval(b,'Eye',s*21,94,67,9,14,9,ink)
      oval(b,'Brow',s*21,102,65,23,7,12,'482934',satin,0,0,s*18)
      oval(b,'Nostril',s*9,75,91,7,10,5,ink)
      oval(b,'Tusk',s*29,71,68,16,35,15,cream,satin,0,0,-s*46)
      oval(b,'Point',s*38,86,67,11,26,10,bone,satin,0,0,s*7)
    }
    for(let i=-1;i<=1;i++) oval(b,'Bristles',0,122,i*24-9,24,17,48,'412A27',cloth,32)
  }
}

// Products lie on the sorting table. Relics and hunt markers stand upright on their own bases.
export function loot(g,id) {
  switch(id) {
    case 0: case 2: case 49: case 50: case 51: case 65: case 73: case 81: return horns(g,id)
    case 1: case 56: case 78: return feathers(g,id)
    case 3: case 55: case 82: return scales(g,id)
    case 4: case 59: return skull(g,id===59)
    case 5: case 61: return wing(g,id===61)
    case 6: case 7: return mushroom(g,id===7)
    case 8: case 9: case 11: return branch(g,id)
    case 10: return roots(g)
    case 12: case 13: case 14: return ore(g,id)
    case 15: case 16: case 17: return crystals(g,id)
    case 18: case 19: return blade(pose(g,'Weapon',0,0,0,0,-38),id===19)
    case 20: return axe(pose(g,'Hatchet',-10,0,0,0,25))
    case 21: return spear(pose(g,'Lance',0,0,0,0,-44))
    case 22: case 23: return bow(g,id===23)
    case 24: return helmet(g)
    case 25: case 26: case 27: case 28: return armour(g,id)
    case 29: return rope(g)
    case 30: case 32: case 35: case 80: return steak(g,id)
    case 31: case 40: return rack(g,id===40)
    case 33: case 39: return drumstick(pose(g,'Roast',0,0,0,0,-36),id)
    case 34: return gryphon(g)
    case 36: case 38: case 43: case 44: case 83: return slab(g,id)
    case 37: return links(g)
    case 41: return tail(g)
    case 42: return beans(g)
    case 45: case 58: case 63: case 76: return fossil(g,id)
    case 46: case 72: return heart(g,id===72)
    case 47: case 48: case 71: return viscera(g,id)
    case 52: case 53: case 54: case 62: return pelt(g,id)
    case 57: return clawedPaw(g)
    case 60: case 64: return carapace(g,id===60)
    case 66: case 67: return slime(g,id===67)
    case 68: case 79: return gland(g,id)
    case 69: return eyes(g)
    case 70: return core(g)
    case 74: return silk(g)
    case 75: return egg(g)
    case 77: case 86: return bottle(g,id===86)
    case 84: return onion(g)
    case 85: return carrot(pose(g,'Carrot',0,0,0,0,-41))
    case 87: return bread(g)
    case 88: return coin(g)
    case 89: return rune(g)
    case 90: return amulet(g)
    case 91: return grimoire(g)
    case 92: return amber(g)
    case 93: return portalKey(g)
    case 94: case 95: return figurine(g,id===95)
    default: throw new RangeError('Unknown loot ID ' + id)
  }
}

