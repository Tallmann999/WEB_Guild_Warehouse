// All distances in studs. +Z is downhill from the shop, -X is the observatory side.
const DEG = 180 / Math.PI
const sin = a => Math.sin(a / DEG)
const cos = a => Math.cos(a / DEG)
const oak = '694631', iron = '3A3531', brass = 'C29453', crest = '15404B'
const rock = ['8A8880','A29B89','918F88','938978','777D77']
const ashlar = ['AEA597','B8AD9C','9F998F','ACA597','BCB3A4']
const turf = ['85934A','798B4B','738749','89944F','9B9E57']
const needles = ['2E5449','375F4A','4A704D','355746','477050']
const orchard = ['657F32','7E973A','5A752D','879F42','99A64A']

function randomSource() {
  let state = 0x54f17a9b
  function next() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
  return {
    range: (low, high) => low + next() * (high - low),
    pick: items => items[Math.floor(next() * items.length)]
  }
}

function radial(g, name, angle, r, y = 0) {
  return g.group(name, sin(angle) * r, y, cos(angle) * r, 0, angle)
}

function disc(g, name, x,y,z, radius, depth, color, mat, solid = false) {
  g.cyl(name, x,y,z, depth,2*radius,2*radius, color,mat, 0,0,90, solid)
}

// Two triangular wedges per facet give a real peaked roof and a closed silhouette.
// The outer ring of vertices sits at the circumradius, the seam at the apothem.
function spire(g, y, radius, height, sides, colors, mat, thickness, ribs = false) {
  const b = radius * sin(180 / sides), r = radius * cos(180 / sides)
  const length = Math.hypot(height, r), tilt = -DEG * Math.atan2(r, height)
  for (let i=0; i<sides; i++) {
    const bay = radial(g, 'Facet', 360*i/sides, r/2, y + height/2)
    for (const s of [-1,1]) {
      bay.wedge('Slope',s*b/2,0,0,thickness,length,b+0.045,colors[i%colors.length],mat,tilt,-90*s)
    }
    if (ribs) bay.box('StandingSeam',0,0,thickness*.64,.16,length+.1,.16,'35645B','Metal',tilt)
  }
}

function arch(g, y, radius, width, depth, count, mat = 'Limestone') {
  for (let i=0; i<count; i++) {
    const a = (i+.5)*180/count
    const key = i === (count-1)/2
    g.box(key?'Keystone':'Voussoir',radius*cos(a),y+radius*sin(a),0,
      width+(key ? .34 : 0), 2*(radius+width*.44)*Math.tan(Math.PI/(count*2))+.02,
      depth+(key ? .24 : 0),key?'D3C0A2':ashlar[i%5],mat,0,0,a)
  }
}

function lantern(g, x,y,z, size=1) {
  const q = g.group('Lamp',x,y,z)
  q.cyl('AmberPane',0,0,0,1.22*size,.85*size,.85*size,'FFC56B','Neon',0,0,90)
  disc(q,'Shade',0,.66*size,0,.68*size,.22*size,iron,'Metal')
  disc(q,'Base',0,-.66*size,0,.52*size,.21*size,iron,'Metal')
  for (const s of [-1,1]) q.box('Strap',s*.4*size,0,0,.1*size,1.32*size,.22*size,iron,'Metal')
}

function lampPost(g,x,y,z,angle) {
  const q = g.group('Waylight',x,y,z,0,angle)
  q.box('Foot',0,.81,0,1.45,1.64,1.45,'ABA499','Cobblestone')
  q.box('Cap',0,1.7,0,1.61,.28,1.61,'B9AC95','Limestone')
  q.box('Post',0,4.35,0,.53,5.6,.53,oak,'Wood')
  q.box('Crossbar',.89,6.53,0,2.85,.35,.36,oak,'Wood')
  q.box('Brace',.5,6.04,0,1.45,.24,.25,'4F3927','Wood',0,0,44)
  q.box('Chain',1.8,6.07,0,.13,.77,.13,iron,'Metal')
  lantern(q,1.8,5.08,0)
}

function fence(g, a,b, bays) {
  const [x,y,z] = a, dx = b[0]-x, dy = b[1]-y, dz = b[2]-z
  const q = g.group('SplitRail',x,y,z,0,DEG*Math.atan2(dx,dz))
  const run = Math.hypot(dx,dz)
  for (let j=0; j<=bays; j++) {
    q.box('Post',0,dy*j/bays+1.24,run*j/bays,.57,2.74,.56,'614532','Wood')
  }
  for (const h of [.88,2.07]) {
    q.box('Rail',.22,h+dy/2,run/2,.27,.39,Math.hypot(run,dy)+.3,'836044','Wood',
      -DEG*Math.atan2(dy,run))
  }
}

function land(g) {
  // The missing quadrant is the river bed. Its bevels form a walkable shore.
  const ground = (name,x1,x2,z1,z2,h,c) => {
    g.box(name,(x1+x2)/2,(h-18)/2,(z1+z2)/2,x2-x1,18+h,z2-z1,c,'Grass',0,0,0,true)
  }
  ground('ShopMeadow',-232,232,-181,56,0,'809048')
  ground('TowerBank',-232,2,56,278,0,'809048')
  ground('VillageBank',26,232,80,278,0,'809048')
  g.box('Riverbed',117,-12,167,230,11.5,222,'44797C','Slate',0,0,0,true)
  g.box('Millwater',117,-6.14,167,230,.58,222,'4B939E','SmoothPlastic',0,0,0,true)
  g.wedge('Foreshore',117,-3,60,230,6,8,'8E9558','Grass',0,180,0,true)
  g.wedge('SouthBank',129,-3,76,206,6,8,'878D51','Grass',0,0,0,true)
  g.wedge('WestBank',5.5,-3,167,222,6,7,'778441','Grass',0,-90,0,true)
  g.wedge('EastBank',22.5,-3,179,198,6,7,'778441','Grass',0,90,0,true)
  // Physical limits sit inside the far cliff line, well beyond the village.
  for (const s of [-1,1]) {
    g.box('CliffEdge',s*200,17,50,1,54,394,'8396A1','SmoothPlastic',0,0,0,true,1)
    g.box('CliffEdge',0,17,50+s*191,407,54,1,'8396A1','SmoothPlastic',0,0,0,true,1)
  }
}

function road(parent, name, points, width, {pick,range}, raised=false) {
  const route = parent.group(name)
  for (let i=1;i<points.length;i++) {
    const [x,y,z] = points[i-1], [xx,yy,zz] = points[i]
    const dx = xx-x, dz = zz-z, dy = yy-y, run = Math.hypot(dx,dz)
    const len = Math.hypot(run,dy), incline = -DEG*Math.atan2(dy,run)
    const turn = route.group('Bend',(xx+x)/2,(yy+y)/2,(zz+z)/2,0,DEG*Math.atan2(dx,dz))
    const q = turn.group('Grade',0,0,0,incline)
    if (raised) {
      q.box('Earthworks',0,-6.4,0,width+14,11.65,len+2,'788B44','Grass',0,0,0,true)
      q.box('Roadbed',0,-1.02,0,width+2.25,1.84,len+.6,'988D7E','Rock',0,0,0,true)
    }
    const face = .07 + i*.012
    q.box('Pavers',0,face-.18,0,width,.36,len+.35,'ADA394','Cobblestone',0,0,0,true)
    const sections = Math.ceil(len/(name==='Forecourt'?2.9:7.7))
    for (const s of [-1,1]) {
      if (i===1 && points.length>2 && s===1 && name==='TownWay') continue
      for (let j=0; j<sections; j++) {
        q.box('Curb',s*(width/2+.24),face-.04,(j+.5)*len/sections-len/2,
          .71,range(.54,.65),len/sections-.04,pick(ashlar),'Limestone',0,range(-1,1))
      }
    }
    // Occasional worn slabs break up the continuous small cobbles on the route.
    for (let j=0;j<Math.ceil(len*(name==='Forecourt' ? .73 : .24));j++) {
      const px = range(-.38,.38)*width, pz = range(-.47,.47)*len
      q.cyl('Flagstone',px,face-.02,pz,.085,range(.62,1.52),range(.53,1.06),
        pick(['BEB4A3','999287','A49B8E','C1B5A1']),'Slate',0,range(-22,22),90)
    }
    // On the climb a flat circular joint would cut into the incoming ramp.
    // Only the level bends need a full turning circle.
    if (i<points.length-1 && !dy) {
      disc(route,'Turn',xx,yy-.24,zz,width/2+.2,.61,'B0A692','Cobblestone',true)
    }
  }
}

function lanes(g, random) {
  road(g,'Forecourt',[[0,0,22],[0,0,43]],12,random)
  road(g,'StarWay',[[0,0,43],[-17,0,59],[-43,4,73],[-58,10,97],[-58,10,114]],10,random,true)
  road(g,'TownWay',[[0,0,43],[-.7,0,53],[-4.5,0,72],[-4.5,0,84],[2,0,91]],9,random)
  road(g,'MarketLane',[[26,0,91],[39,0,91],[60,0,103],[71,0,128],[76,0,158]],9,random)
  road(g,'GardenLane',[[-5,0,31],[-24,0,31],[-35,0,22],[-37,0,-13]],7.5,random)
  disc(g,'Fork',0,-.33,43,7.7,.8,'ADA397','Cobblestone',true)
  // The face is turned toward the shop. The star and the cottage work without text.
  const marker=g.group('Wayfinder',-7.9,0,58.4,0,176)
  marker.box('Post',0,3.54,0,.53,7.18,.56,oak,'Wood')
  marker.box('StoneShoe',0,.52,0,1.14,1.27,1.16,'ADA496','Limestone')
  marker.ball('Knob',0,7.19,0,.72,.84,.72,brass,'Metal')
  for (const s of [-1,1]) {
    const board=marker.group(s>0?'Observatory':'Village',s*.69,5.23+s*.91,.38,0,0,s*4)
    board.box('Board',0,0,0,4.75,1.57,.26,oak,'Wood')
    board.box('Paint',0,0,.133,4.52,1.36,.055,s>0?crest:'78563C','Wood')
    board.box('Arrow',s*.61,0,.197,2.4,.15,.076,'F3D69B','Metal')
    for (const t of [-1,1]) {
      board.box('Tip',s*1.52,t*.21,.201,.89,.16,.08,'F3D69B','Metal',0,0,-s*t*32)
      if (s>0) board.box('Star',-1.34,0,.201,.16,1.09,.08,'EFC061','Metal',0,0,t>0?90:0)
      else board.box('Gable',1.33+.34*t,.18,.205,.94,.17,.08,'F3D69B','Metal',0,0,-t*38)
    }
    if (s>0) board.box('Sun',-1.34,0,.216,.56,.56,.08,'EFC061','Metal',0,0,45)
    else board.box('Chalet',1.33,-.18,.206,.92,.59,.08,'F3D69B','Metal')
  }
  for (const t of [
    [-8.3,0,37,0],[8.3,0,32,180],[-30.4,2,60,8],[6.8,0,85,90],[20.7,0,97,90],[8.6,0,47,180],[-22.4,.15,55,183],[-46.2,6.4,89,174],
    [-65.2,10,105,4],[-11,0,78,0],[37,0,97,90],[-41,0,9,0]
  ]) lampPost(g,...t)
  for (const t of [
    [[-9,0,37],[-28,0,37],3], [[9,0,28],[9,0,43],3],
    [[-16,0,66],[-39,4,79],4],[[-39,4,79],[-51.6,10,99],4],
    [[-67.5,10,100],[-67.5,10,111],2],[[-1.2,0,77],[-.6,0,62],3],
    [[34,0,83],[57,0,83],4],[[-43,0,22],[-43,0,-12],5]
  ]) fence(g,...t)
}

function bridge(g) {
  // A low crown with a continuous two-piece collision surface.
  for (const s of [-1,1]) {
    const ramp = g.group('Ramp',s*6,.82,0,0,0,-s*7.75)
    ramp.box('Deck',0,-.42,0,12.58,1.04,10.4,'B2A898','Cobblestone',0,0,0,true)
    for (const t of [-1,1]) {
      ramp.box('Parapet',0,1.06,4.89*t,12.32,2.11,.94,'948F87','Cobblestone',0,0,0,true)
      ramp.box('Coping',0,2.18,4.89*t,12.38,.29,1.11,'C5B59F','Limestone')
    }
    g.box('Footing',s*10.2,-4.4,0,4.25,8.35,10.3,'978F85','Cobblestone',0,0,0,true)
    for (const t of [-1,1]) {
      g.box('Corner',s*11.52,1.44,t*4.86,1.59,3.54,1.71,'A19A8E','Cobblestone',0,0,0,true)
      g.box('Crown',s*11.52,3.26,t*4.86,1.79,.4,1.92,'CCBBA2','Limestone')
    }
  }
  for (let i=-7;i<=7;i++) {
    const a=i*11.9
    const x=8.9*sin(a), y=-6.93+7.13*cos(a)
    g.box('BarrelVault',x,y,0,2.17,1.48,10.78,ashlar[(i+7)%5],'Limestone',0,0,-a)
    const top=1-Math.abs(x)*.136
    if (top-y>.75) g.box('Spandrel',x,(y+top)/2,0,1.87,top-y+.17,10.21,'958F87','Cobblestone')
  }
}

function stream(g,{pick,range}) {
  bridge(g.group('StoneBridge',14,0,91))
  for (let i=0;i<38;i++) {
    const z=range(62,202), x=i%2?range(2,8.8):range(19,25)
    if (z>84 && z<98) continue
    const y=-Math.min(5.85,(Math.min(x-2,26-x))*.86)
    const w=range(1.38,4)
    g.box('RiverRock',x,y-.35,z,w,w*.86,w*1.32,pick(rock),'Rock',range(-29,29),range(0,90),range(-27,27))
  }
  for (let i=0;i<43;i++) {
    const x=i<31?range(7.7,20.8):range(23,126)
    const z=i<31?range(65,216):range(63.8,72.4)
    g.ball('Ripple',x,-5.84,z,range(.11,.49),.07,range(1,6),
      pick(['92C5C6','D8E9DB','67B5B9','9FD0C4']),'SmoothPlastic',0,x>21?88:range(-12,12))
  }
}

function pennant(g, size) {
  const stripe = (name,x,y,z,w,h,d,c,mat,roll=0) =>
    g.box(name,x*size,y*size,z*size,w*size,h*size,d*size,c,mat,0,0,roll)
  stripe('Cloth',0,0,0,3.8,6,.1,crest,'Fabric')
  stripe('Rod',0,3.14,0,4.7,.19,.2,brass,'Metal')
  for (const s of [-1,1]) {
    stripe('Braid',s*1.83,0,.065,.09,6,.04,brass,'Metal')
    stripe('Hem',s*.93,-2.62,.077,2.01,.1,.04,brass,'Metal',-s*20)
    for (const t of [-1,1]) stripe('Eyelid',s*.67,t*.37,.12,1.56,.14,.12,'EAC479','Metal',-s*t*29)
  }
  stripe('Spindle',0,.02,.1,.08,2.9,.13,brass,'Metal')
  g.ball('Pupil',0,.01,.16*size,.52*size,1.28*size,.32*size,'EAC479','Metal')
}

function astrolabe(g) {
  for (const [pitch,yaw,roll,r] of [[15,14,23,2.94],[77,0,-18,3.55]]) {
    const q = g.group('Ecliptic',0,0,0,pitch,yaw,roll)
    for (let i=0;i<14;i++) {
      const a=i*360/14
      q.box('Arc',-sin(a)*r,cos(a)*r,0,2*r*Math.tan(Math.PI/14)+.08,.24,.28,brass,'Metal',0,0,a)
    }
  }
  g.cyl('Axis',0,0,0,8.35,.25,.25,'C99948','Metal',0,0,90)
  g.ball('Sun',0,0,0,2.19,2.19,2.19,'E4AD4F','Metal')
  g.ball('Star',0,4.1,0,.76,1.54,.76,'EDBB5A','Metal')
}

function tower(g,{range,pick}) {
  // Origin at the tower threshold, world Y=10. The gallery floor is 22 studs higher.
  const hill = g.group('GraniteOutcrop')
  disc(hill,'Summit',0,-6,0,26,12,'87974E','Grass',true)
  for (let i=0;i<21;i++) {
    const a=360*i/21
    if (Math.abs(a-180)<21) continue
    const q=radial(hill,'Crag',a,25)
    q.box('Granite',0,-7,0,range(8,12),range(10,14),range(9,15),
      pick(rock),'Rock',range(-39,-17),range(-12,12),range(-14,14),true)
    q.ball('Moss',0,-1.7,-1.5,range(9,14),range(2.9,5.1),range(8,13),pick(turf),'Grass',8)
  }
  const core = g.group('RoundKeep')
  disc(core,'Drum',0,9.98,0,11.44,20,'AB9F8E','Cobblestone',true)
  for (const [y,r,d,c] of [
    [.31,11.89,.62,'8B8379'],[1.21,11.68,1.26,'9D978B'],[1.98,11.98,.33,'B4A994'],
    [17.71,11.64,.53,'B0A595'],[19.65,11.92,1.27,'9F978B'],[20.3,12.62,.4,'BCB2A3']
  ]) disc(core,'Stringcourse',0,y,0,r,d,c,'Limestone')
  for (const a of [54,99,225,279,333]) {
    const q=radial(core,'Loophole',a,11.38,9.8)
    q.box('Reveal',0,0,0,1.71,4.75,.39,'514339','Slate')
    q.box('Light',0,0,.21,1.08,4.18,.05,'F8BA60','Neon')
    q.box('Mullion',0,0,.26,.17,4.36,.1,iron,'Metal')
    q.box('Sill',0,-2.34,.1,2.38,.35,.72,'D0BA99','Sandstone')
  }
  const gate=radial(core,'ObservatoryEntrance',180,11.63)
  gate.box('Door',0,3.02,0,5.22,6.12,.69,'644331','WoodPlanks',0,0,0,true)
  gate.cyl('RoundHead',0,6.08,0,.67,5.22,5.22,'644331','WoodPlanks',0,90,0)
  for (const s of [-1,1]) {
    gate.box('Jamb',s*3.03,3.05,0,.99,6.11,1.36,'BBAC95','Limestone')
    gate.box('Impost',s*3.03,5.89,0,1.36,.51,1.72,'C7B79C','Sandstone')
    gate.box('Hinge',s*1.76,1.61,.39,1.59,.23,.14,iron,'Metal')
    gate.box('Hinge',s*1.76,5.64,.39,1.59,.23,.14,iron,'Metal')
    gate.ball('Handle',s*.48,3.25,.51,.47,.47,.47,brass,'Metal')
    gate.box('WallBracket',s*4.45,6.1,-.82,.3,.28,1.96,iron,'Metal')
    lantern(gate,4.45*s,5.31,0,1.07)
  }
  arch(gate,6.08,3.02,1.02,1.26,9)
  gate.box('DoorSeam',0,4.27,.36,.076,8.55,.09,iron,'Metal')
  gate.box('Threshold',0,.12,.58,7.92,.25,1.98,'B6AA91','Slate',0,0,0,true)
  pennant(radial(core,'Banner',141,11.81,12.15),1.61)

  const loft = g.group('ArcadedObservatory',0,22,0)
  disc(loft,'CorbelTable',0,-1.31,0,15.36,.62,'624A3A','Wood')
  disc(loft,'GalleryFloor',0,-.52,0,15.56,1.04,'9D9387','Slate',true)
  disc(loft,'GuildRug',0,.037,0,8.89,.06,brass,'Fabric')
  disc(loft,'Velvet',0,.079,0,8.7,.052,crest,'Fabric')
  for (let i=0;i<16;i++) {
    const q=radial(loft,'Balustrade',i*22.5,14.99)
    q.box('KneeBrace',0,-2.96,-2.36,.69,.76,4.85,oak,'Wood',-40)
    q.box('Newel',-2.95,1.26,0,.55,2.66,.58,oak,'Wood')
    q.box('Rail',0,2.49,0,6.19,.25,.55,'825740','Wood')
    q.box('Wall',0,.7,0,6.24,1.46,.65,'A99F90','Limestone',0,0,0,true)
    q.box('Guard',0,3.9,0,6.24,7.8,.4,'FFFFFF','SmoothPlastic',0,0,0,true,1)
  }
  // Columns at 45° intervals leave the shop and river visible between them.
  const apothem = 12*cos(22.5), radius = 12*sin(22.5)
  for (let i=0;i<8;i++) {
    const q=radial(loft,'Pier',i*45,12)
    q.box('Shaft',0,4.08,0,1.7,8.18,1.71,'BBAE9C','Limestone',0,0,0,true)
    for (const h of [.61,7.91]) q.box('Capital',0,h,0,2.31,.91,2.39,'A89D90','Limestone')
    q.box('Abacus',0,8.24,0,2.51,.33,2.6,'CAB89A','Sandstone')
    q.box('Spandrel',0,12,0,3.83,3.88,2.16,'908679','Cobblestone')
    const bay=radial(loft,'RoundArch',i*45+22.5,apothem)
    arch(bay,8.06,radius,1.29,1.57,9)
    bay.box('Beam',0,13.71,0,10.43,1.16,2.03,oak,'Wood')
    if (i===3 || i===5) pennant(q.group('Swallowtail',0,8.57,-1.42,0,180),.97)
  }
  disc(loft,'Coffer',0,14.44,0,13.82,.6,'6C4933','WoodPlanks')
  disc(loft,'Cornice',0,14.85,0,14.73,.34,'8A613F','Wood')
  const patina = ['39786D','49877C','579588','477F76','5B9582']
  spire(loft,15,14.92,7.23,12,patina,'Metal',.35,true)
  spire(loft,15,10.89,16.58,12,patina,'Metal',.32,true)
  disc(loft,'Finial',0,31.25,0,.97,.78,brass,'Metal')
  astrolabe(loft.group('Armillary',0,35.42,0))
}

// A pair of triangular prisms shares its ridge and closes the sides of each peak.
function ridge(g,base,rise,front,back,thickness,color,material) {
  g.wedge('Face',0,base+rise/2,-front/2,thickness,rise,front,color,material)
  g.wedge('Face',0,base+rise/2,back/2,thickness,rise,back,color,material,0,180)
}

function skyline(g,{pick,range}) {
  const origin=g.group('Alps',0,0,51)
  for (let i=0;i<27;i++) {
    const bearing=i*360/27+range(-5,5)
    const q=radial(origin,'Range',bearing,range(325,405))
    const peak=q.group('Peak',0,-16,0,0,range(59,121))
    const h=range(78,139), left=range(69,140), right=range(58,126), depth=range(58,124)
    ridge(peak,0,h,left,right,depth,pick(['728CA1','8299AF','66859D','7993AB']),'Rock')
    if (h>89) {
      const ratio=range(.18,.33)
      ridge(peak,h*(1-ratio),h*ratio+1,left*ratio+.8,right*ratio+.8,
        depth+1.6,pick(['D1DDE6','CBDCEB','E1E9EB']),'Snow')
    }
    q.box('Flank',range(-34,34),6,-46,range(59,123),range(54,118),77,
      pick(['596F7D','657C87','688283']),'Rock',range(-24,17),range(-28,26),range(-45,45))
    q.ball('Footland',0,-5,-122,range(124,198),range(52,106),range(85,145),
      pick(['597457','587461','566E56','637B59']),'Grass',0,0,range(-10,10))
  }
}

function castle(g,main) {
  const walls='D9CAB1', roofs=['3A556B','486882','405B74','334B62']
  g.box('Crag',0,-24,0,79,46,57,'757B77','Rock',4,17,5)
  g.ball('Terrace',0,-4,0,96,10,72,'82905F','Grass')
  g.box('Court',0,7,0,45,17,23,walls,'Limestone')
  const hall=g.group('GreatHall',0,0,0,0,90)
  ridge(hall,15,12,24,24,24,'435F78','Slate')
  for (const [x,z,r,h] of [[-21,10,6,22],[22,9,5,18],[6,-8,6.7,33],[-10,-9,4.3,25]]) {
    const q=g.group('Turret',x,0,z)
    disc(q,'Keep',0,h/2,0,r,h,walls,'Limestone')
    disc(q,'Cornice',0,h-.3,0,r+.95,1.77,'B4A995','Limestone')
    spire(q,h+.52,r+1.5,r*2.7,4,roofs,'Slate',.4)
    if (main) {
      q.box('ArrowSlit',0,h-4,r,1.49,4,.27,'505D61','Slate')
      q.box('ArrowSlit',r,h-4,0,.27,4,1.49,'505D61','Slate')
    }
  }
  for (let i=-3;i<=3;i++) g.box('Merlon',i*3.86,16.33,10.76,2.38,1.86,1.76,walls,'Limestone')
  g.box('Staff',6,53,-8,.43,11,.43,brass,'Metal')
  g.box('Pennon',11.4,55,-8,10.53,5.65,.32,crest,'Fabric',2,-4,-7)
  g.box('Device',10.7,55,-7.69,2.48,2.48,.41,brass,'Metal',0,0,45)
  if (!main) return
  g.box('Causeway',-47,-.6,4,54,4,9,walls,'Limestone')
  for (const x of [-35,-52,-69]) g.box('ViaductPier',x,-17.5,4,4.4,43,9.3,'CABB9F','Limestone')
  g.box('Gatehouse',-69,4.2,4,10,12,11,walls,'Limestone')
}

function village(g,{range,pick}) {
  castle(g.group('HighCourt',61,36,218,0,179),true)
  castle(g.group('BorderFort',-150,29,-107,0,32),false)
  const falls=g.group('SilverFalls',14,0,193)
  for (let j=-3;j<=3;j++) {
    const height=range(28,38)
    falls.box('Basalt',11*j,height/2-5,6,14,height+8,26,pick(rock),'Rock',range(4,17),range(-18,10),range(-9,9))
    falls.ball('Heather',11*j,height-2,8,17,6,29,pick(turf),'Grass')
  }
  for (let j=-1;j<2;j++) {
    const x=j*3.3
    falls.box('Cascade',x,11.87,-9.6,3.8,37.25,4.2,pick(['9DCCD2','7CAEB9','B9D7D5']),
      'SmoothPlastic',17,2,2*j)
    falls.ball('Spray',x,-5.27,-15,range(6,9),range(2,5),6,'D9E7DD','SmoothPlastic')
  }
  for (const [x,z,angle,w] of [
    [48,109,155,17],[72,92,-57,20],[93,120,-91,21],[46,139,96,23],
    [98,150,-114,21],[50,165,141,16],[-65,-28,52,16],[-88,-45,15,20]
  ]) {
    const q=g.group('HamletHouse',x,0,z,0,angle)
    const h=range(9,13), roofColor=pick(['505F70','475164','655553','384A61'])
    q.box('Plaster',0,h/2,0,w,h,13,pick(['D4BD97','DACAAC','C9AF8B']),'Sandstone',0,0,0,true)
    const roof=q.group('Gable',0,h-.15,0,0,90)
    ridge(roof,0,7,w/2+.92,w/2+.92,15,roofColor,'Slate')
    q.box('Chimney',w*.27,h+4,2,2.55,9.3,2.89,'A49788','Cobblestone')
    q.box('Fascia',0,h-.35,6.49,w+.44,.74,.57,oak,'Wood')
    q.box('Door',0,3.6,6.52,3.85,7.23,.47,oak,'WoodPlanks')
    for (const s of [-1,1]) {
      q.box('Corner',s*(w*.5-.3),h/2,6.5,.75,h,.75,oak,'Wood')
      q.box('Frame',s*w*.29,5.8,6.55,3.88,4.96,.79,'543930','Wood')
      q.box('Pane',s*w*.29,5.8,6.99,3.08,4.07,.15,'FFC06A','Neon')
    }
  }
}

function fruitTree(parent,x,y,z,height,angle,hero,{pick,range}) {
  const g=parent.group('AppleTree',x,y,z,0,angle)
  const h=height
  g.cyl('Trunk',.03*h,.245*h,0,.57*h,.109*h,.102*h,'5F432E','Wood',0,0,84,true)
  for (const s of [-1,1]) {
    g.cyl('Bough',s*.136*h,.518*h,s*.029*h,h*.49,h*.064,h*.062,'765135','Wood',0,s*15,s*43)
  }
  const clusters=hero?9:5
  for (let i=0;i<clusters;i++) {
    const a=360*i/clusters+range(-21,21)
    const r=(i===0?0:range(.21,.32))*h
    const px=sin(a)*r, pz=cos(a)*r, py=h*(i===0?.85:range(.64,.83))
    const w=range(.34,.55)*h
    g.ball('Crown',px,py,pz,w,h*range(.21,.36),w*.93,pick(orchard),'LeafyGrass',range(-22,17),a,range(-19,13))
    if (hero) {
      const s=range(.48,.84)
      g.ball('Fruit',px,py-.135*h,pz,s,s*1.1,s,pick(['C5C545','E2BD4B','D49837']),'SmoothPlastic')
      g.ball('Sprig',px-.7,py-.119*h,pz,2.2,.37,1.13,pick(orchard),'Grass',5,a,24)
    }
  }
}

function woodland(g,random) {
  const {pick,range}=random
  for (const tree of [
    [-28,0,41,22,12,true],[20,0,41,20,-7,true],[-48,0,20,19,80,false],
    [40,0,28,21,0,false],[-24,0,79,16,56,false],[35,0,118,19,78,false],
    [29,0,146,17,105,false],[-76,10,118,18,24,false],[-6,0,138,22,54,false]
  ]) fruitTree(g,...tree,random)
  for (const [x,z,h] of [
    [-57,53,22],[-47,42,18],[-71,71,26],[-89,95,24],[-90,136,29],[-51,166,19],
    [-38,144,26],[-33,127,18],[109,61,23],[105,28,26],[63,18,25],
    [53,-27,24],[-56,-47,22],[-38,-54,19],[38,164,21],[107,162,28]
  ]) {
    const q=g.group('Spruce',x,0,z,0,range(65,118))
    q.cyl('Bark',0,h*.23,0,h*.46,1.38,1.38,oak,'Wood',0,0,90,true)
    if (Math.hypot(x,z-47)<106) {
      for (let j=0;j<2;j++) {
        const colors=j?['3E634A','426B50','52784E']:['2D5245','395B47','476649']
        spire(q.group('Whorl',0,0,0,0,j*42),h*(.16+.31*j),h*(.34-.09*j),h*.56,3,colors,'LeafyGrass',.26)
      }
    } else {
      for (let j=0;j<3;j++) {
        const r=h*(.29-.063*j)
        ridge(q.group('Whorl',0,0,0,0,j*54),h*(.12+.226*j),h*.44,r,r,r*1.27,pick(needles),'LeafyGrass')
      }
    }
  }
  const distant = g.group('ForestLine',0,0,45)
  for (let i=0;i<62;i++) {
    const a=360*i/62+range(-3,3), r=range(130,197)
    if (Math.abs(a-360)<13 || a<14) continue
    const q=radial(distant,'Fir',a,r)
    const h=range(19,47)
    ridge(q.group('Crown',0,0,0,0,range(71,109)),-1,h,h*.32,h*.3,h*.41,pick(needles),'LeafyGrass')
  }
}

function flowerbed(g,{range,pick},x,y,z,n) {
  const q=g.group('Wildflowers',x,y,z)
  q.ball('GroundCover',0,.14,0,3.27,.83,2.28,pick(turf),'LeafyGrass')
  for (let j=0;j<n;j++) {
    const xx=range(-1.39,1.39), zz=range(-.88,.88), h=range(.72,1.68)
    const hue=pick(['FFFADE','FFF4CD','F0BF46','AD8BCD','F6F1DB'])
    q.ball('Blade',xx,h*.44,zz,.24,h*1.42,.4,pick(orchard),'LeafyGrass',range(-27,27),0,range(-37,37))
    q.ball('Petals',xx,h,zz,.61,hue==='AD8BCD' ? .89 : .28,.55,hue,'SmoothPlastic',range(-37,37),0,range(-34,34))
    if (n>3) q.ball('Pollen',xx,h+.109,zz,.23,.22,.21,'E9AF36','SmoothPlastic')
  }
}

function gardens(g,random) {
  for (const s of [-1,1]) {
    for (const [x,z] of [[8.9,25],[8.95,29],[9.85,32],[9.71,40],[12.35,40.5]]) {
      flowerbed(g,random,s*x,0,z,4)
    }
  }
  for (const p of [[-15,0,47],[-23,0,54],[-33,1.6,60],[-30,3,73],
    [-59,7.9,85],[-63,8.85,90],[-49,9.9,102],[-68,10,116],[-46,10,114],
    [-10,0,66],[-11,0,74],[-9,0,90],[31,0,84],[33,0,99],[-28,0,25]]) {
    flowerbed(g,random,...p,2)
  }
}

export function valley(g) {
  const random = randomSource()
  land(g.group('Terraces'))
  lanes(g.group('Roads'),random)
  stream(g.group('River'),random)
  tower(g.group('CopperTower',-58,10,124),random)
  skyline(g.group('SnowPeaks'),random)
  village(g.group('Settlements'),random)
  woodland(g.group('Woods'),random)
  gardens(g.group('Verges'),random)
}
