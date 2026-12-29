// Stand at the origin facing -Z. The same measurements drive the bind pose and
// the attachment locations. No object below a limb is a second rig segment.
const fabric = 'Fabric', metal = 'Metal', plain = 'SmoothPlastic'
const ink = '21191C', gold = 'D8A75D', brass = 'B98447', teal = '173D44'
const leather = '68422F', hide = '462B24', boot = '49342D', ivory = 'F8E3B8'
const iron = '566071', steel = '8994A1', linen = 'E2CEAF', mint = 'ACFCE1'
const sides = [-1, 1]

// Skin, hair, highlights, shirt, mantle, legwear, width, leg length, trunk,
// arm length, head size. A dwarf keeps a full-sized head and broad shoulders.
const cast = {
  Rowan:  ['C88B5C','342720','564139','514939','48583B','534438', .96,1.00,1.00,1.00,1.00],
  Bran:   ['CF956A','392A24','544238','394359','9F4434','303541',1.09,1.03,1.03,1.05,1.00],
  Torn:   ['DB995F','221D20','3A3033','584F31','23474D','46372D',1.05,1.00,1.00,1.03,1.00],
  Mirra:  ['A9AC60','E3D2B9','F3E2CB','62523A','58653C','5B4738', .97, .87, .92, .92, .97],
  Finn:   ['AE7149','30252A','4B3A39','61543E','9C463A','483938', .96, .99,1.00,1.00, .98],
  Elmir:  ['A77B5E','43343F','614955','392A42','654768','372E36', .97,1.02,1.01,1.05,1.00],
  Hald:   ['C78955','342222','50342B','46302A','985738','493F38',1.12,1.00,1.04,1.05,1.02],
  Lyra:   ['F5BD8D','603421','884E30','E2CAA6','624364','45333D', .91,1.02, .98,1.00, .97],
  Taven:  ['D3885D','47302B','654136','C2A885','E5CDA2','4D382A',1.13, .94,1.02,1.00,1.02],
  Gaston: ['9C593C','2D2120','50382D','EFE3CB','AE3E35','3D3540',1.01, .94, .96, .97, .99],
  Borin:  ['E9A465','853C20','B35B2A','565235','784935','3D3632',1.12, .60, .90, .85,1.03],
  Grik:   ['AFB863','332429','513A38','58553A',teal,    '464033', .85, .68, .84, .89,1.00],
  Keeper: ['F0AD78','4F291F','79432C','EBD5B9',teal,    '453844', .93,1.01, .99,1.00, .98],
  Elf:    ['F3B585','9D4424','C96C38','4F5430','656939','54413D', .91,1.06, .98,1.00, .97],
  Mage:   ['9BDEC8','D1FFEF','B4EBD5','2C505A','487780','325964', .97,1.03,1.00,1.02, .99],
}

function measurements(id) {
  if (!Object.hasOwn(cast, id)) throw new Error('Unknown guild character ' + id)
  const [skin,hair,light,shirt,cloak,pants,w,l,t,a,h] = cast[id]
  const d = (1 + w) / 2
  const ankle = .38*l, knee = 1.28*l, hip = 2.26*l, waist = hip+.62*t
  const neck = waist+1.24*t, root = (waist+hip)/2
  const shoulder = neck-.20*t, elbow = shoulder-.82*a, wrist = elbow-.78*a
  return {id,skin,hair,light,shirt,cloak,pants,w,l,t,a,h,d,ankle,knee,hip,
    waist,neck,root,shoulder,elbow,wrist,legX:.417*w,armX:1.19*w}
}

export function joints(id) {
  const r = measurements(id)
  const list = [
    ['Root', 'HumanoidRootPart', 'LowerTorso', 0,r.root,0],
    ['Waist', 'LowerTorso', 'UpperTorso', 0,r.waist,0],
    ['Neck', 'UpperTorso', 'Head', 0,r.neck,0],
  ]
  for (const s of sides) {
    const side = s < 0 ? 'Left' : 'Right'
    const arm = side+'UpperArm', forearm = side+'LowerArm'
    const thigh = side+'UpperLeg', shin = side+'LowerLeg'
    list.push(
      [side+'Shoulder','UpperTorso',arm,s*.838*r.w,r.shoulder,0],
      [side+'Elbow',arm,forearm,s*r.armX,r.elbow,0],
      [side+'Wrist',forearm,side+'Hand',s*r.armX,r.wrist,0],
      [side+'Hip','LowerTorso',thigh,s*r.legX,r.hip,0],
      [side+'Knee',thigh,shin,s*r.legX,r.knee,0],
      [side+'Ankle',shin,side+'Foot',s*r.legX,r.ankle,0],
    )
  }
  return list
}

// Accessories are described in the limb's own frame. Keep the principal
// Body centred and unrotated so CFrame and local pivots survive either export.
function limb(g, name, x,y,z, sx,sy,sz, width,height,depth, tint, material, alpha=0) {
  const group = g.group(name,x,y,z)
  group.box('Body',0,0,0,width*sx,height*sy,depth*sz,tint,material,0,0,0,false,alpha)
  function shape(kind) {
    return (n,x,y,z,w,h,d,c,m=plain,rx=0,ry=0,rz=0) =>
      group[kind](n,x*sx,y*sy,z*sz,w*sx,h*sy,d*sz,c,m,rx,ry,rz)
  }
  function strip(n,x0,y0,x1,y1,z,width,depth,c,m=plain) {
    const dx=(x1-x0)*sx, dy=(y1-y0)*sy
    group.box(n,(x0+x1)*sx/2,(y0+y1)*sy/2,z*sz,Math.hypot(dx,dy)+.01,
      width,depth,c,m,0,0,Math.atan2(dy,dx)*180/Math.PI)
  }
  // The axis of a cylinder is local X even after the whole rig is turned.
  function disc(n,x,y,z,diameter,length,c,m=metal,axis='z') {
    const dia=diameter*sx
    group.cyl(n,x*sx,y*sy,z*sz,length*(axis==='z'?sz:sy),dia,dia,c,m,0,
      axis==='z'?90:0,axis==='y'?90:0)
  }
  return {box:shape('box'),ball:shape('ball'),wedge:shape('wedge'),disc,strip}
}

function eyeMark(p,x,y,z,size,paint=gold) {
  for (const s of sides) {
    p.strip('EyeRim',x,y+s*.24*size,x+.44*size,y,z,.048,.035,paint,metal)
    p.strip('EyeRim',x,y+s*.24*size,x-.44*size,y,z,.048,.035,paint,metal)
  }
  p.ball('Iris',x,y,z,.20*size,.38*size,.068,paint,metal)
  p.box('Compass',x,y,z+.016,.052,.83*size,.032,paint,metal)
}

function belt(p,r) {
  const {id} = r
  p.box('Belt',0,.12,0,1.685,.23,1.025,hide)
  p.box('Buckle',0,.12,-.544,.40,.265,.075,brass,metal)
  p.box('BuckleInset',0,.12,-.588,.30,.16,.032,hide)
  p.box('Tongue',.108,.12,-.615,.14,.042,.044,gold,metal)
  const x = id==='Grik'||id==='Keeper' ? -.57 : .57
  p.box('Pouch',x,-.06,-.576,.39,.45,.225,leather,plain,0,0,-5)
  p.box('Flap',x,.067,-.697,.41,.178,.065,'86553A',plain,0,0,-5)
  p.disc('Snap',x,.023,-.74,.083,.045,gold)
  if (id==='Keeper'||id==='Borin'||id==='Lyra') {
    p.strip('Pen',x-.025,.1,x-.085,.42,-.57,.048,.052,gold,metal)
    p.strip('Pen',x+.08,.1,x+.11,.36,-.57,.065,.060,ivory,'Wood')
  }
}

function limbs(g,r) {
  const {id,w,l,d,t,a,legX,armX,shoulder,elbow,wrist,hip,knee,ankle,skin,shirt,pants,cloak}=r
  const heavy=id==='Bran', smith=id==='Hald'
  const rolled=['Borin','Grik','Keeper','Taven','Gaston','Lyra'].includes(id)
  const gloves=['Hald','Finn','Elmir','Rowan'].includes(id)
  for (const s of sides) {
    const side = s<0 ? 'Left' : 'Right'
    const upper=limb(g,side+'UpperLeg',s*legX,(hip+knee)/2,0,w,l,d,
      .787,1.00,.785,pants,fabric)
    const shin=limb(g,side+'LowerLeg',s*legX,(knee+ankle)/2,0,w,l,d,
      .715,.92,.72,heavy?iron:boot,heavy?metal:plain)
    const foot=limb(g,side+'Foot',s*legX,ankle/2,-.102*d,w,l,d,
      .779,.38,1.005,heavy?iron:hide,heavy?metal:plain)
    foot.box('Sole',0,-.139,0,.802,.102,1.055,'302527')
    shin.box('BootCuff',0,.324,0,.795,.195,.825,heavy?steel:leather,heavy?metal:plain)
    if (heavy||id==='Elf'||id==='Rowan'||id==='Finn') {
      shin.box('AnkleBand',0,-.235,0,.755,.094,.764,heavy?steel:leather,heavy?metal:plain)
      shin.box('BootClasp',s*.238,.32,-.424,.136,.115,.046,brass,metal)
    }
    if (heavy) upper.box('KneeGuard',0,-.39,-.426,.718,.36,.15,steel,metal,0,0,s*4)
    const yTop=shoulder+.2*t
    const sleeve=limb(g,side+'UpperArm',s*armX,(yTop+elbow)/2,0,w,a,d,
      .671,(yTop-elbow)/a+.024,.802,smith?skin:shirt,smith?plain:fabric)
    const forearm=limb(g,side+'LowerArm',s*armX,(elbow+wrist)/2,0,w,a,d,
      .605,.80,.688,rolled||id==='Elf'?skin:heavy?steel:gloves?leather:shirt,heavy?metal:plain)
    const hand=limb(g,side+'Hand',s*armX,wrist-.207*a,0,w,a,d,
      .566,.43,.651,heavy?iron:gloves?hide:skin,heavy?metal:plain)
    if (rolled) {
      sleeve.box('TurnedSleeve',0,-.389,0,.716,.23,.844,linen,fabric)
      sleeve.box('Hem',0,-.452,0,.727,.062,.859,'F1DCBE',fabric)
    } else {
      forearm.box('Bracer',0,-.113,0,.65,.555,.739,heavy?iron:hide,heavy?metal:plain)
      forearm.box('WristBand',0,-.304,0,.681,.09,.767,heavy?gold:leather,heavy?metal:plain)
      if (id==='Torn'||smith) {
        forearm.strip('Stitch',-.075,-.13,.075,-.02,-.381,.031,.029,'D7AC79')
        forearm.strip('Stitch',-.075,-.02,.075,-.13,-.381,.031,.029,'D7AC79')
      }
    }
    if (heavy||id==='Elf'||id==='Elmir'||id==='Mage') {
      const m = heavy?metal:fabric
      sleeve.box('Mantle',s*.02,.215,0,.729,.593,.883,heavy?iron:cloak,m,0,0,s*5)
      sleeve.box('Border',s*.043,-.063,0,.76,.072,.907,gold,metal,0,0,s*5)
      if (heavy) sleeve.ball('Spaulder',0,.424,0,.858,.523,.937,steel,metal)
    }
    if (smith) {
      sleeve.box('ArmBand',0,.214,0,.69,.15,.813,hide)
      sleeve.box('ArmBadge',0,.213,-.42,.156,.156,.043,brass,metal,0,0,45)
    }
    if (id==='Torn') pelt(sleeve,s)
    if (id==='Rowan'||id==='Mirra') leaves(sleeve,s)
    if (s===1 && (id==='Hald'||id==='Elmir'||id==='Mirra'||id==='Mage')) tool(hand,r)
  }
}

function face(p,r) {
  const {id,skin,hair}=r
  const shadow=['Mirra','Rowan','Elmir','Mage'].includes(id)
  const smile=['Keeper','Lyra','Elf','Grik','Taven','Gaston'].includes(id)
  const brows=smile&&id!=='Grik'?-6:id==='Borin'||id==='Hald'?23:15
  const eyes=shadow?(id==='Mage'?mint:'FFE06B'):ink
  const base=shadow?'252127':skin
  for (const s of sides) {
    p.ball('Cheek',s*.557,0,0,.298,1.145,1.095,base)
    if (id==='Elf'||id==='Grik') {
      const gob=id==='Grik'
      const x=gob?1.12:.945, length=gob?1.26:.85, depth=gob?.56:.35
      p.wedge('Ear',s*x,.015,.04,.255,depth,length,skin,plain,180,-s*90)
      p.wedge('InnerEar',s*(x-.077),0,-.099,.044,depth*.62,length*.66,
        gob?'8F944C':'CD7951',plain,180,-s*90)
      p.ball('Lobe',s*.70,-.064,.044,.39,depth*.92,.332,skin)
      if (!gob) p.ball('GoldBead',s*.794,-.19,-.11,.117,.137,.117,gold,metal)
    } else if (!shadow) {
      p.ball('Ear',s*.679,-.112,-.02,.185,.338,.18,skin)
    }
    p.ball('Eye',s*.198,.014,-.558,.115,.213,.054,eyes,shadow?'Neon':plain)
    if (!shadow) {
      p.box('Brow',s*.211,.187+(s<0?.03:0),-.567,.294,
        smile&&id!=='Grik'?.049:.072,.043,ink,plain,0,0,s*brows)
      p.ball('Glint',s*.198-.016,.057,-.585,.034,.045,.02,'FFEDD6')
      if (['Lyra','Elf','Keeper'].includes(id)) {
        p.box('Lash',s*.257,.077,-.567,.089,.027,.031,hair,plain,0,0,38*s)
      }
    }
  }
  if (shadow) return
  if (id==='Torn') p.strip('Scar',.349,-.091,.52,-.30,-.564,.036,.027,'A75338')
  if (id==='Grik'||id==='Elf') {
    p.ball('Smile',0,-.264,-.553,.50,.222,.093,ink,plain,0,0,-6)
    p.ball('Teeth',0,-.251,-.582,.415,.143,.065,'FFF3D1',plain,0,0,-6)
    p.ball('UpperLip',0,-.139,-.571,.526,.126,.115,skin,plain,0,0,-6)
  } else {
    const grin=id==='Hald' ? -.05 : (smile?.084:.045)
    p.strip('Smile',-.2,-.242+grin,-.066,-.259,-.56,.035,.038,ink)
    p.strip('Smile',-.066,-.259,.085,-.259,-.56,.035,.038,ink)
    p.strip('Smile',.085,-.259,.181,-.259+grin*.64,-.56,.035,.038,ink)
  }
}

function beard(p,r) {
  const {id,hair,light}=r
  const short=id==='Torn'
  p.box('BeardBase',0,-.464,-.364,1.16,.266,.477,hair)
  for (const s of sides) {
    p.ball('Whiskers',.516*s,-.369,-.43,.345,.532,.389,hair,plain,0,0,-s*31)
    if (!short) {
      p.ball('BeardCurl',.268*s,-.571,-.545,.39,.697,.379,hair,plain,0,0,21*s)
      p.ball('Moustache',s*.243,-.231,-.662,.611,.211,.185,light,plain,0,0,-s*17)
    }
  }
  p.ball('Chin',0,short?-.479:-.65,-.572,.487,short?.359:.815,.32,hair)
  if (!short) {
    p.ball('Braid',.052,-.722,-.639,.224,.71,.22,light,plain,0,0,-8)
    if (id==='Borin') p.disc('BeardCuff',0,-.935,-.62,.292,.106,gold,metal,'y')
  }
}

function locks(p,r) {
  const {id,hair,light}=r
  const gathered=['Torn','Hald','Lyra'].includes(id)
  const swept=['Elf','Lyra','Keeper','Taven'].includes(id)
  p.ball('Crown',0,.392,.075,1.63,.829,1.497,hair)
  p.box('Nape',0,.001,.439,1.355,.954,.41,hair)
  for (const s of sides) {
    p.ball('Temple',s*.619,.148,.098,.378,1.01,1.052,hair,plain,-16,0,s*13)
    p.ball('SideLock',s*.565,.102,-.452,.235,.85,.348,hair,plain,8,0,s*15)
    p.ball('Part',s*.366,.458,-.49,.914,.36,.484,
      s<0?light:hair,plain,0,0,s*(swept?-26:17))
    if (!swept) {
      p.wedge('Spikes',s*.47,.554,-.234,.644,.287,.994,hair,plain,0,-s*90,0)
      p.ball('Tuft',s*.181,.613,-.171,.452,.4,1.014,s<0?hair:light,plain,14,0,s*24)
    }
  }
  if (gathered) {
    const x=id==='Lyra'?.338:0
    p.disc('BunTie',x,.68,.282,.603,.161,brass,metal,'y')
    p.ball('Bun',x,.879,.381,.829,.555,.73,hair,plain,0,0,-17)
    p.ball('Twist',x+.046,.959,.407,.559,.395,.725,light,plain,0,0,23)
  }
  if (id==='Grik') {
    p.ball('Fringe',.186,.453,-.579,.945,.284,.319,hair,plain,0,0,-37)
    p.wedge('Peak',.366,.803,-.105,.671,.342,1.003,light,plain,180,-90)
  }
  if (id==='Keeper') {
    for (let i=0;i<6;i++) {
      const s=(i%2)*2-1
      p.ball('Plait',.09+i*.055+s*.07,.134-.257*i,.71,.666-i*.052,.467,.431,
        i%2?hair:light,plain,0,0,s*36)
    }
    p.disc('HairTie',.39,-1.34,.71,.337,.139,gold,metal,'y')
    p.ball('Tassel',.415,-1.53,.715,.36,.395,.293,hair)
  }
  if (id==='Elf') {
    p.ball('Ponytail',0,.587,.649,.604,.649,.636,hair)
    p.disc('HairBand',0,.519,.827,.534,.174,brass,metal)
    p.ball('Tail',0,.167,.962,.632,1.507,.618,light,plain,-19,0,-11)
    p.ball('Tail',-.196,-.527,1.16,.386,.933,.421,hair,plain,31,0,-26)
  }
}

function hood(p,r) {
  const {id,cloak}=r
  const trim=id==='Rowan'?'788158':id==='Mage'?mint:brass
  p.box('HoodBack',0,.054,.4,1.559,1.422,.58,cloak,fabric)
  for (const s of sides) {
    p.box('Cowl',s*.636,-.12,-.009,.357,1.198,1.31,cloak,fabric,0,0,s*14)
    p.box('Hood',s*.358,.533,-.018,.966,.337,1.5,cloak,fabric,0,0,-s*33)
    p.strip('Border',s*.514,.276,s*.742,-.633,-.68,.083,.086,trim,fabric)
    p.strip('Border',s*.523,.254,0,.612,-.742,.074,.08,trim,fabric)
  }
  p.box('Mask',0,-.307,-.537,1.118,.463,.189,id==='Rowan'?'3C3731':'332837',fabric,0,0,5)
  if (id==='Mage') p.box('Moonstone',0,.52,-.784,.233,.233,.104,mint,'Neon',0,0,45)
}

function helmet(p) {
  p.box('GreatHelm',0,.03,.004,1.373,1.23,1.222,iron,metal)
  p.ball('Crown',0,.478,0,1.513,.667,1.392,steel,metal)
  p.box('Visor',0,.022,-.623,1.35,.221,.092,'191C24',metal)
  p.box('BrowBand',0,.189,-.64,1.415,.124,.091,steel,metal)
  p.box('Nasal',0,-.018,-.698,.136,1.268,.091,steel,metal)
  p.box('Diamond',0,.238,-.757,.191,.191,.055,gold,metal,0,0,45)
  for (const s of sides) {
    p.box('Guard',s*.606,-.158,-.569,.161,.838,.224,steel,metal)
    for (const i of [1,2,3]) p.box('Vent',s*(.116+.116*i),-.312,-.615,.065,.222,.026,'191C24')
    p.disc('Rivet',s*.549,.182,-.709,.086,.055,gold)
  }
  p.ball('Plume',0,.849,.245,.242,.462,1.103,'9F4434',fabric,-10)
}

function hat(p,r) {
  const {id,hair}=r
  if (id==='Borin') {
    p.ball('WoolCap',0,.535,.103,1.507,.827,1.473,'8D4028',fabric,-12)
    p.ball('Slouch',-.268,.54,.403,1.033,.587,1.009,'7C3924',fabric,20,0,-23)
    p.disc('RibbedBand',0,.431,0,1.753,.226,'A64F2E',fabric,'y')
    for (const s of sides) p.ball('Sideburn',s*.564,.078,-.344,.204,.796,.281,hair)
  } else if (id==='Gaston') {
    p.disc('Toque',0,.548,0,1.657,.512,'E9D7BB',fabric,'y')
    for (const s of [-1,0,1]) {
      p.ball('Pleat',s*.491,.874-Math.abs(s)*.102,0,.952,.771,1.446,'FFF1D7',fabric)
    }
    p.disc('ToqueBand',0,.363,0,1.681,.098,linen,fabric,'y')
  } else if (id==='Finn') {
    p.disc('Brim',0,.405,.035,2.184,.114,'79543A',fabric,'y')
    p.ball('Crown',0,.697,0,1.562,.799,1.421,'80593A',fabric)
    p.disc('Hatband',0,.541,0,1.562,.179,hide,plain,'y')
    p.box('Buckle',.37,.541,-.707,.22,.209,.081,brass,metal,0,-19)
    p.ball('Feather',.817,.896,-.159,.24,.962,.131,'CA7042',fabric,0,0,-44)
    p.strip('Quill',.447,.533,1.066,1.106,-.226,.036,.048,gold)
    p.box('Bandana',0,-.309,-.484,1.272,.478,.296,'9C463A',fabric,0,0,7)
  } else if (id==='Mirra') {
    p.ball('Brim',0,.385,.005,2.082,.302,2.008,'F4D6A5',fabric)
    p.ball('Cap',0,.622,.017,2.008,.665,1.915,'B24429',fabric)
    for (const s of [-1,0,1]) {
      p.ball('Spot',s*.524,.784-.085*Math.abs(s),-.631,.193,.139,.148,ivory)
    }
    p.disc('Stalk',.19,.973,.148,.223,.416,ivory,plain,'y')
    p.ball('YoungCap',.18,1.172,.142,.628,.319,.606,'D44D28',fabric)
  }
}

function head(g,r) {
  const {id,h,neck}=r
  const shadow=['Mirra','Rowan','Elmir','Mage'].includes(id)
  const p=limb(g,'Head',0,neck+.613*h,0,h,h,h,1.164,1.153,1.10,
    shadow?'252127':r.skin,plain)
  if (id==='Bran') return helmet(p)
  face(p,r)
  if (['Torn','Borin','Taven','Hald','Mirra'].includes(id)) beard(p,r)
  if (['Elmir','Rowan','Mage'].includes(id)) hood(p,r)
  else if (['Borin','Gaston','Finn','Mirra'].includes(id)) hat(p,r)
  else locks(p,r)
  if (id==='Gaston') {
    for (const s of sides) p.ball('Moustache',s*.184,-.176,-.59,.41,.122,.145,r.hair,plain,0,0,13*s)
  }
  if (id==='Lyra') {
    for (const s of sides) {
      p.disc('Frame',s*.241,-.012,-.586,.422,.038,brass)
      p.disc('Lens',s*.241,-.012,-.613,.361,.031,'D9E5DD',plain)
      p.ball('Eye',s*.211,.008,-.639,.116,.193,.042,ink)
      p.ball('Glint',s*.184,.048,-.659,.045,.045,.024,'FFFFFF')
    }
    p.box('Bridge',0,.029,-.611,.09,.04,.035,brass,metal)
  }
}

function pelt(p,s) {
  const wool='BDAE9E', grey='908279', light='D8CBBA'
  p.ball('Pelt',0,.476,0,.98,.488,1.115,grey,fabric,0,0,s*9)
  for (const i of [-1,0,1]) {
    p.wedge('Fur',.273*i,.283-.079*i*s,-.41,.331,.495,.389,
      i===0?light:wool,fabric,0,0,180-s*18)
  }
  if (s<0) return
  p.ball('Wolf',.075,.65,-.498,.808,.613,.667,grey,fabric)
  p.ball('Muzzle',.075,.541,-.858,.507,.349,.616,light,fabric,-15)
  p.ball('Nose',.075,.523,-1.15,.236,.153,.147,ink)
  for (const side of sides) {
    p.wedge('WolfEar',.075+side*.237,.976,-.42,.206,.376,.271,wool,fabric,0,0,-side*15)
    p.ball('Ruff',.075+side*.265,.553,-.618,.287,.448,.353,wool,fabric,0,0,side*33)
    p.ball('WolfEye',.075+side*.169,.699,-.798,.179,.061,.071,ink,plain,0,0,side*22)
  }
}

function leaves(p,s) {
  for (const i of [-1,0,1]) {
    p.ball('Leaf',i*.201,.317-i*s*.093,-.31,.307,.727,.301,
      i===0?'788443':'52663A',fabric,0,0,s*36)
  }
  p.ball('LeafMantle',0,.423,0,.843,.43,.941,'617045',fabric)
}

function tool(p,r) {
  const {id,a,wrist}=r
  if (id==='Hald') {
    p.strip('Haft',-.081,-.428,.21,1.177,-.256,.156,.159,leather,'Wood')
    p.box('Hammer',.233,1.216,-.261,.971,.503,.479,iron,metal,0,0,-10)
    for (const s of sides) {
      p.box('Face',.233+s*.445,1.216-s*.079,-.26,.124,.557,.533,steel,metal,0,0,-10)
    }
    p.box('Pin',.233,1.21,-.512,.157,.157,.051,brass,metal,0,0,35)
    return
  }
  const hue=id==='Mage'?mint:id==='Mirra'?'D9482E':'A7DB4B'
  const bottom=-(wrist-.207*a-.135)/a
  p.strip('Staff',.116,bottom,.116,2.38,-.264,.123,.129,leather,'Wood')
  p.disc('Ferrule',.116,bottom,-.264,.161,.148,brass,metal,'y')
  for (const s of sides) {
    p.strip('Fork',.116,2.223,.116+s*.333,2.661,-.264,.113,.126,brass,metal)
  }
  p.disc('Collar',.116,2.227,-.264,.234,.207,gold,metal,'y')
  if (id==='Mirra') {
    p.disc('Stalk',.116,2.612,-.264,.245,.391,ivory,plain,'y')
    p.ball('Cap',.116,2.859,-.264,.887,.414,.81,hue,fabric)
    p.ball('Spot',.057,2.949,-.581,.163,.126,.125,ivory)
  } else {
    p.ball('Orb',.116,2.675,-.264,.508,.513,.51,hue,'Neon')
    p.ball('Glint',.012,2.788,-.47,.098,.098,.098,ivory,'Neon')
  }
}

function apron(p,b,r) {
  const {id,cloak}=r
  const front=id==='Gaston'?'FAECD4':cloak
  for (const s of sides) {
    p.strip('Suspender',s*.547,.646,s*.448,.137,-.485,.153,.088,hide)
    p.strip('BackStrap',s*.547,.646,-s*.508,-.618,.478,.15,.068,
      id==='Keeper'?teal:hide,fabric)
    p.box('Fastener',s*.466,.182,-.573,.209,.204,.069,gold,metal,0,0,-s*10)
    p.box('Inlay',s*.466,.182,-.615,.127,.121,.038,hide,plain,0,0,-s*10)
    if (id!=='Hald') {
      p.strip('Collar',s*.324,.619,s*.054,.286,-.494,.136,.073,linen,fabric)
    }
  }
  p.box('Bib',0,-.183,-.501,1.27,.863,.083,front,fabric)
  b.box('Apron',0,-.467,-.448,1.467,.956,.106,front,fabric)
  b.box('Trim',0,-.88,-.505,1.474,.062,.032,id==='Keeper'||id==='Grik'?'335962':leather,fabric)
  if (id==='Keeper'||id==='Grik') eyeMark(p,0,-.182,-.563,.717)
  if (id==='Keeper') {
    b.box('Skirt',0,-.438,.433,1.507,.98,.164,teal,fabric)
    for (const s of sides) b.ball('Bow',s*.116,.089,.549,.379,.174,.154,'305862',fabric,0,0,s*28)
    b.strip('Ribbon',0,.055,.107,-.619,.555,.122,.054,'305862',fabric)
  }
  if (id==='Hald') {
    b.strip('Tongs',-.535,-.645,-.374,.086,-.596,.064,.071,steel,metal)
    b.strip('Tongs',-.320,-.645,-.475,.086,-.596,.064,.071,steel,metal)
    b.disc('Hinge',-.423,-.149,-.657,.115,.066,brass)
  }
  if (id==='Borin') {
    p.box('ChestPocket',0,-.396,-.562,.546,.29,.092,leather)
    p.disc('Scroll',-.061,-.183,-.561,.154,.302,linen,plain,'y')
  }
}

function scarf(p,c) {
  p.box('Scarf',0,.566,0,1.509,.27,1.115,c,fabric,0,0,-4)
  p.ball('Fold',0,.429,-.454,1.544,.337,.421,c,fabric,0,0,7)
}

function quiver(p,id) {
  const s=id==='Elf'?1:-1
  p.box('Quiver',s*.627,.382,.648,.499,1.594,.482,leather,plain,0,0,-s*16)
  p.box('Rim',s*.834,1.097,.648,.546,.12,.527,brass,metal,0,0,-s*16)
  for (const i of [-1,0,1]) {
    const x=s*(.807+.142*i), tip=s*(1.008+.254*i), y=1.712-i*.11
    p.strip('Shaft',x,1.062,tip,y,.628,.055,.067,hide,'Wood')
    p.box('Vane',tip,y,.628,.108,.323,.114,ivory,fabric,0,0,-s*(16+9*i))
  }
  if (id==='Torn') {
    p.strip('Antler',-1.071,.716,-1.528,1.815,.716,.137,.127,'BC8955')
    p.strip('Antler',-1.334,1.323,-1.25,1.807,.716,.09,.078,'D2A168')
    p.strip('Antler',-1.397,1.48,-1.751,1.721,.716,.087,.082,'D2A168')
  }
  if (id==='Elf') {
    p.strip('Bow',.387,1.556,.789,.753,.994,.112,.119,brass,'Wood')
    p.strip('Bow',.789,.753,.582,-.691,.994,.114,.117,brass,'Wood')
    p.strip('Bow',.582,-.691,.023,-1.482,.994,.112,.119,brass,'Wood')
    p.strip('Cord',.387,1.556,.023,-1.482,.99,.032,.031,ivory)
  }
}

function travelGear(p,r) {
  const {id,cloak}=r
  p.box('Cloak',0,-.526,.519,1.779,2.324,.168,cloak,fabric,-4)
  scarf(p,cloak)
  for (const s of sides) {
    p.strip('Crossbelt',s*.734,.485,-s*.731,-.597,-.516+.032*s,.166,.076,leather)
  }
  p.box('Buckle',-.31,.177,-.603,.303,.233,.061,gold,metal,0,0,-36)
  p.box('Inlay',-.31,.177,-.643,.219,.143,.031,hide,plain,0,0,-36)
  if (id==='Torn'||id==='Elf'||id==='Rowan') quiver(p,id)
  if (id==='Torn'||id==='Elf') {
    p.disc('Brooch',-.636,.452,-.613,.301,.104,brass)
    p.disc('Enamel',-.636,.452,-.675,.232,.053,teal)
    p.box('Sigil',-.636,.452,-.717,.131,.131,.04,gold,metal,0,0,45)
  }
  if (id==='Elf') {
    eyeMark(p,-.312,-.517,.649,.79)
    for (const s of sides) p.strip('CloakTrim',s*.847,.52,s*.847,-1.657,.645,.064,.065,gold)
  }
  if (id==='Finn') {
    p.ball('LootSack',.196,-.03,.82,1.761,1.861,1.064,'815434',fabric)
    p.disc('SackTie',.256,.825,.81,.643,.176,hide,fabric,'y')
    p.ball('Gather',.253,.983,.815,.751,.283,.695,'976743',fabric)
    for (let i=0;i<5;i++) p.ball('Pearls',.72+i*.102,.625-.092*i,.713,.114,.142,.129,ivory)
    p.disc('GoldCup',.936,.699,.862,.458,.453,gold,metal,'y')
    p.disc('Stem',.936,.418,.862,.13,.339,gold,metal,'y')
  }
}

function uniform(p,b,r) {
  const {id,cloak}=r
  if (['Borin','Grik','Keeper','Hald','Taven','Gaston'].includes(id)) {
    apron(p,b,r)
    if (id==='Gaston') {
      scarf(p,cloak)
      for (const x of [-.218,.218]) {
        for (const y of [-.103,-.383]) p.disc('Button',x,y,-.566,.089,.048,brass)
      }
    }
    if (id==='Taven') {
      p.disc('Cask',0,-.09,.953,1.211,1.658,leather,'Wood','y')
      for (const y of [-.677,.497]) p.disc('Hoop',0,y,.953,1.277,.123,iron,metal,'y')
      b.box('Towel',-.482,-.382,-.616,.361,1.122,.132,linen,fabric,0,0,-6)
      b.box('TowelStripe',-.523,-.791,-.692,.376,.057,.032,'954737',fabric,0,0,-6)
    }
  } else if (['Rowan','Torn','Elf','Finn','Mirra'].includes(id)) {
    travelGear(p,r)
  } else if (id==='Bran') {
    p.box('Breastplate',0,0,-.464,1.48,1.156,.133,iron,metal)
    p.box('Tabard',0,-.905,.526,1.797,3.015,.187,cloak,fabric,-3)
    p.box('Crest',0,-.138,-.549,.539,.539,.08,cloak,fabric,0,0,45)
    eyeMark(p,0,-.129,-.606,.626)
    scarf(p,cloak)
    for (const s of sides) {
      p.ball('Fur',s*.742,.547,.011,.832,.546,1.163,'C69C6E',fabric,0,0,-s*18)
      p.disc('Pin',s*.647,.423,-.572,.23,.09,brass)
    }
  } else {
    p.box('Cape',0,-.926,.562,1.791,3.078,.209,cloak,fabric,-4)
    scarf(p,cloak)
    for (const s of sides) {
      p.strip('Braid',.689*s,.389,.24*s,-.619,-.508,.09,.059,gold,fabric)
      b.strip('Trim',.262*s,.024,.602*s,-1.533,-.465,.079,.063,gold,fabric)
    }
    b.box('Tabard',0,-.777,-.403,1.352,1.616,.133,cloak,fabric)
    eyeMark(b,0,-.839,-.516,.778,id==='Mage'?mint:gold)
    if (id==='Elmir'||id==='Mage') {
      for (const i of [-1,1]) {
        b.ball('Vial',-.52+.17*i,-.277,-.669,.267,.311,.23,i<0?'88D898':'A968A7','Glass')
        b.disc('Cork',-.52+.17*i,-.061,-.669,.136,.163,brass,plain,'y')
      }
    }
    if (id==='Lyra') {
      p.box('Satchel',0,.096,.826,1.456,1.258,.536,leather)
      p.box('Flap',0,.437,1.112,1.476,.544,.092,'84523A')
      p.strip('Quill',-.476,.569,-1.015,1.37,.841,.057,.061,gold)
      p.ball('Feather',-.89,1.196,.844,.237,.903,.103,ivory,fabric,0,0,35)
      b.box('Journal',-.52,-.122,-.641,.521,.701,.169,'66302C',plain,0,0,-11)
      b.box('Clasp',-.532,-.124,-.746,.164,.183,.059,gold,metal,0,0,-11)
    }
  }
}

export function person(g,id) {
  const r=measurements(id)
  const {w,l,t,d,root,neck,waist,shirt,pants,skin}=r
  limb(g,'HumanoidRootPart',0,root,0,w,t,d,1.684,1.85,.916,'FFFFFF',plain,1)
  const beltPart=limb(g,'LowerTorso',0,root,0,w,t,d,1.585,.636,.876,pants,fabric)
  const chest=limb(g,'UpperTorso',0,(waist+neck)/2,0,w,t,d,1.675,1.25,.931,shirt,fabric)
  chest.disc('Collar',0,.619,0,.691,.302,skin,plain,'y')
  limbs(g,r)
  head(g,r)
  belt(beltPart,r)
  uniform(chest,beltPart,r)
  return g
}
