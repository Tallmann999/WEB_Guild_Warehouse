import {oak,wal,edge,light,old,gold,cloth,stone,ash,iron,ink,pearl,mint,slate,line,ring,eye,banner,lamp,boxframe} from './geo.mjs'
import {loot} from './loot.mjs'
export function sack(g){
 g.ball('Hemp',0,.79,0,2.18,1.67,1.81,'AD885D','Fabric')
 g.ball('Gather',0,1.28,0,1.58,1.04,1.33,'B69062','Fabric')
 for(let j=0;j<3;j++)g.cyl('Twine',0,1.6+j*.074,0,.098,.95,.95,'795332','Fabric',0,0,90)
 for(let s of [-1,1]){g.ball('Lip',s*.29,1.98,0,.7,.76,.96,'C39E72','Fabric',0,0,-s*22);line(g,'Tie',0,1.65,s*.29,1.15,.79,.07,.07,wal)}
 eye(g,0,.78,.9,.91,'372722')
}
export function parcel(g){
 g.box('Paper',0,.56,0,2.32,1.12,1.74,'C49A6B','Cardboard')
 for(let side of [-1,1]){
 g.box('Cord',side*.59,.56,0,.055,1.16,1.8,wal,'Fabric')
 g.box('Fold',side*1.16,.54,0,.036,.67,1.12,'A87B53','Cardboard',45)
 }
 g.box('Thread',0,.59,0,2.36,1.13,.061,wal,'Fabric')
 g.cyl('Wax',0,1.19,0,.14,.71,.71,cloth,'SmoothPlastic',0,0,90)
 eye(g.group('Seal',0,1.27,0,-90),0,0,0,.53)
}
export function bin(g,id){
 // The inset lining and the open mouth stay visible in the close-up inventory view.
 const wood=['855038','58643F','405771','743D38'][id]
 const lining=['B4764B','72845A','5A7D96','99564C'][id]
 g.box('Foot',0,.08,0,3.1,.16,2.55,wal,'Wood')
 g.box('Lining',0,.18,0,2.84,.04,2.29,lining,'Fabric')
 for(let s of [-1,1]){
  g.box('Side',s*1.485,.74,0,.13,1.16,2.55,wood,'Wood')
  g.box('Front',0,.74,s*1.21,2.84,1.16,.13,wood,'Wood')
  g.box('Rim',0,1.34,s*1.21,3.14,.12,.17,old,'Metal')
  g.box('Edge',s*1.485,1.34,0,.17,.12,2.26,old,'Metal')
  g.box('Band',s*1.38,.7,1.29,.19,1.33,.09,wal,'Wood')
  for(let y of [.23,1.17])g.ball('Rivet',s*1.38,y,1.35,.11,.11,.06,gold,'Metal')
  g.box('Pull',s*.93,.76,1.28,.49,.15,.06,ink,'Wood')
 }
 g.box('Bezel',0,.75,1.305,1.23,1.13,.09,old,'Metal')
 g.box('Tag',0,.75,1.36,1.11,1.01,.04,ink,'Fabric')
 if(id===0){
  g.wedge('Fang',-.21,.73,1.41,.1,.76,.35,pearl,'Marble',0,90,166)
  g.ball('Loaf',.19,.7,1.42,.37,.67,.08,gold,'Wood',0,0,-29)
  for(const y of [.64,.79])g.box('Score',.19,y,1.47,.22,.04,.04,wal,'Wood',0,0,12)
 }else if(id===1){
  g.ball('Leaf',.04,.8,1.43,.46,.81,.083,mint,'Metal',0,0,-34)
  line(g,'Stem',-.31,.36,.15,.94,1.49,.051,.045,old)
 }else if(id===2){
  for(let s of [-1,0,1])g.box('Crystal',s*.26,.75,1.42,.17,s?.48:.76,.075,'B6E9FF','Metal',0,0,-s*19)
 }else{
  for(let s of [-1,1]){
   line(g,'Sword',-.37*s,.36,.37*s,1.12,1.42,.092,.07,pearl,'Metal')
   line(g,'Guard',-.08*s,.38,-.37*s,.68,1.46,.08,.05,gold,'Metal')
  }
 }
}
function rack(g){
 g.box('Shelf',0,3.26,0,15.14,.32,3.29,light,'Wood',0,0,0,true)
 g.box('Apron',0,2.92,0,14.92,.36,3.05,wal,'Wood')
 g.box('Runner',0,.28,0,14.98,.28,3.18,oak,'Wood',0,0,0,true)
 for(let x of [-7.2,-3.6,0,3.6,7.2]){
  g.box('Divider',x,1.61,0,.29,3.22,3,edge,'Wood',0,0,0,true)
  g.box('Collar',x,2.7,1.49,.41,.27,.15,old,'Metal')
  g.box('Shoe',x,.13,0,.45,.26,3.14,wal,'Wood')
 }
 for(let i=0;i<4;i++){
  const x=(i-1.5)*3.6
  for(let s of [-1,1])line(g,'Brace',x+1.66*s,1.97,x+.94*s,2.72,1.34,.19,.25,oak)
  bin(g.group('Bin'+i,x,3.42,0),i)
 }
}
// The long side follows +Z. Positive local depth faces the shopkeeper.
export const counterSide=[9.88,2,-3.85,0,-90]
export const shelfSide=[15.08,2,-3.85,0,-90]
function station(t,colour){
 table(t,15.2,3.1,7)
 t.box('Cloth',0,3.15,0,14.76,.1,6.56,colour,'Fabric')
 for(let s of [-1,1]){
  t.box('Stitch',0,3.207,3.11*s,14.41,.018,.042,old,'Fabric')
  t.box('Stitch',7.2*s,3.207,0,.042,.018,6.25,old,'Fabric')
 }
}
function improvements(q){
 const repair=q.group('Repaired')
 const trim=repair.group('DeskTrim',...counterSide)
 // A woven runner crosses the entrance; its brass border continues onto the workbench.
 repair.box('Runner',0,2.037,11.86,7.55,.069,11.62,cloth,'Carpet')
 repair.box('CounterInlay',0,5.109,4.2,3.16,.022,3.58,cloth,'Fabric')
 repair.box('Valance',0,4.92,5.93,12.72,.23,.08,old,'Metal')
 repair.box('ShelfInlay',13.4,5.25,-3.85,15.05,.14,.08,old,'Metal',0,-90)
 trim.box('Apron',0,2.59,3.41,14.78,.44,.12,cloth,'Fabric')
 for(const s of [-1,1]){
  repair.box('Braid',s*3.48,2.078,11.86,.13,.02,11.55,old,'Fabric')
  repair.box('Braid',s*1.43,5.124,4.2,.057,.014,3.55,gold,'Fabric')
  repair.box('Corner',s*5.99,3.53,5.86,.28,2.81,.19,old,'Metal')
  banner(repair,s*6.46,10.36,-17.35,1.92,6.6)
  for(const side of [-1,1]){
   trim.box('CornerPlate',s*7.11,3.227,side*2.98,.37,.026,.37,gold,'Metal',0,45)
  }
 }
 const guild=q.group('Renowned')
 const gild=guild.group('DeskGold',...counterSide)
 const fan=guild.group('Crest',0,11.87,-17.43)
 ring(fan,'Bezel',0,0,0,2.16,.19,.26,gold,'Metal',18)
 fan.cyl('Field',0,0,-.08,.24,4.25,4.25,cloth,'Fabric',0,90)
 eye(fan,0,0,.16,3.29)
 for(const s of [-1,1]){
  // Drawn velvet drapes and gold ropes sit behind the rack, clear of the open boxes.
  line(guild,'Swag',s*1.8,12.61,s*4.09,11.84,-17.35,.81,.29,cloth,'Fabric')
  line(guild,'Hem',s*1.8,12.21,s*4.09,11.44,-17.15,.09,.13,gold,'Fabric')
  line(guild,'Swag',s*4.09,11.84,s*7.65,13.69,-17.35,.81,.29,cloth,'Fabric')
  line(guild,'Hem',s*4.09,11.44,s*7.65,13.29,-17.15,.09,.13,gold,'Fabric')
  guild.box('Drop',s*4.09,11.17,-17.17,.43,.43,.15,gold,'Metal',0,0,45)
  gild.box('Fillet',0,3.09,s*3.52,15.21,.12,.053,gold,'Metal')
  gild.box('Guard',s*7.45,3.211,0,.11,.025,6.86,gold,'Metal')
  gild.box('Finial',s*7.45,3.24,-3.29,.24,.055,.24,gold,'Metal',0,45)
  {
   const border=gild.group('Embroidery',0,3.221,0,-90,0,s>0?0:180)
   for(const e of [-1,1]){
    line(border,'Stitch',e*.24,3.04,e*6.65,3.04,0,.047,.023,gold,'Fabric')
    line(border,'Stitch',e*6.65,3.04,e*7.1,2.59,0,.047,.023,gold,'Fabric')
    line(border,'Stitch',e*7.1,2.59,e*7.1,.12,0,.047,.023,gold,'Fabric')
   }
   border.box('Jewel',0,3.04,0,.24,.24,.027,gold,'Metal',0,0,45)
   border.box('Jewel',0,3.04,.018,.13,.13,.03,mint,'Glass',0,0,45)
  }
  guild.box('Plinth',s*3.96,3.51,5.85,2.29,1.85,.16,cloth,'Fabric')
  eye(guild,s*3.96,3.51,5.99,1.39)
  // Two polished brass candlesticks frame the scales and ledger.
  const x=s*5.96,z=5.59
  guild.cyl('Base',x,5.2,z,.17,.65,.65,old,'Metal',0,0,90)
  guild.cyl('Stem',x,5.67,z,.83,.16,.16,gold,'Metal',0,0,90)
  guild.cyl('Cup',x,6.08,z,.19,.51,.51,old,'Metal',0,0,90)
  guild.cyl('Candle',x,6.49,z,.64,.31,.31,pearl,'SmoothPlastic',0,0,90)
  guild.ball('Flame',x,7.02,z,.18,.44,.18,'FFD888','Neon')
 }
}
export function cabinet(g){
 g.box('Back',0,3.62,-1.16,15.1,7.22,.41,wal,'WoodPlanks',0,0,0,true)
 for(let i=0;i<6;i++)g.box('Pillar',-7.5+i*3,3.58,0,.28,7.1,2.41,oak,'Wood',0,0,0,true)
 for(let y of [.22,2.23,6.99,7.28])g.box('Shelf',0,y,0,15.74,.31,2.78,edge,'Wood',0,0,0,true)
 for(let j=0;j<5;j++){
 const x=(j-2)*3,r=g.group('Drawer'+(j+1),x,.45,0)
 r.box('Front',0,.8,1.32,2.69,1.63,.24,light,'Wood')
 r.box('Bottom',0,.1,0,2.55,.18,2.46,cloth,'Fabric')
 for(let s of [-1,1])r.box('Side',s*1.26,.55,0,.12,1,2.4,edge,'Wood')
 r.box('Handle',0,.54,1.68,1.26,.14,.18,gold,'Metal')
 for(let s of [-1,1])r.box('Grip',s*.55,.6,1.54,.15,.21,.31,old,'Metal')
 if(j%2)r.cyl('Lock',0,1.12,1.49,.14,.66,.66,old,'Metal',0,90)
 else r.box('Lock',0,1.12,1.49,.52,.52,.13,old,'Metal',0,0,j?45:0)
 r.ball('Keyhole',0,1.13,1.58,.12,.19,.08,ink)
 ring(g,'Arch',x,6.15,.98,1.39,.21,.32,light,'Wood',6,0,Math.PI,.48)
 let a=g.group('Relic'+(j+1),x,2.45,.32)
 loot(a,89+j)
 if(j===4)g.box('Bracket',x,5.75,.22,.1,1.7,.1,gold,'Metal')
 }
 banner(g,0,7.31,1.49,2.31,1.71)
 for(let x of [-6.4,6.4])lamp(g,x,8.29,.21)
}
function bookshelf(g,n=12){
 boxframe(g,0,4.29,0,n,8.57,1.62,wal,edge)
 const hues=['713F2F','456050','8D6C4C','513331','3E4653','30555A','885839']
 for(let j=0;j<4;j++){
 g.box('Ledge',0,.61+j*2.03,1.1,n,.17,1.35,light,'Wood')
 const count=Math.floor((n-.46)/.87)
 for(let i=0;i<count;i++){
 let x=(i-(count-1)*.5)*.87,h=1.1+.58*Math.abs(Math.sin(i*1.7+j*3))
 g.box('Book',x,.7+2.03*j+h*.5,1.25,.77,h,.76,hues[(i+2*j)%7],'Leather',0,0,i===count-1?-8:0)
 if(i%2===0)g.box('Trim',x,.95+j*2.03,1.65,.78,.06,.065,old,'Metal')
 }
 }
}
function table(g,w,h,d){
 g.box('Top',0,h-.23,0,w,.46,d,light,'Wood',0,0,0,true)
 g.box('Frame',0,h-.88,0,w-.39,.86,d-.44,edge,'Wood',0,0,0,true)
 for(let s of [-1,1])for(let t of [-1,1]){
 g.box('Leg',s*(w*.5-.51),h*.45,t*(d*.5-.51),.61,h*.9,.61,wal,'Wood',0,0,0,true)
 g.box('Cap',s*(w*.5-.51),h-.91,t*(d*.5-.51),.74,.48,.74,old,'Metal')
 }
}

function press(g){
 for(let s of [-1,1])g.cyl('Post',s*1.61,1.92,0,3.8,.26,.26,old,'Metal',0,0,90)
 g.box('Bar',0,3.8,0,3.78,.44,.61,old,'Metal')
 g.box('Base',0,.12,0,3.74,.22,2.1,iron,'Metal')
 g.cyl('Screw',0,3.31,0,2.93,.36,.36,edge,'Metal',0,0,90)
 for(let i=0;i<6;i++)g.cyl('Thread',0,2.21+i*.23,0,.09,.48,.48,old,'Metal',0,0,90)
 g.cyl('Stamp',0,1.92,0,.41,1.76,1.76,old,'Metal',0,0,90)
 g.cyl('Handle',0,4.74,0,3.18,.19,.19,edge,'Wood',0,0,-12)
 parcel(g.group('Package',0,.225,.1))
}
function bird(g){
 g.cyl('Foot',0,.08,0,.19,1.61,1.61,old,'Metal',0,0,90)
 for(let i=0;i<10;i++){
 const a=i/5*Math.PI,x=Math.sin(a)*.74,z=Math.cos(a)*.74
 g.cyl('Bars',x,1.09,z,1.95,.044,.044,gold,'Metal',0,0,90)
 g.group('Ribs',0,0,0,0,i*36).cyl('Cap',.36,2.3,0,.98,.054,.054,old,'Metal',0,0,-40)
 }
 g.box('Bar',0,.94,0,1.42,.09,.08,oak,'Wood')
 g.ball('Canary',0,1.26,0,.59,.63,.4,'F1B934')
 g.ball('Head',-.18,1.56,0,.44,.41,.42,'F9D050')
 g.ball('Beak',-.43,1.54,0,.17,.1,.15,'CD702A')
 for(let s of [-1,1])g.ball('Eye',-.26,1.61,s*.2,.062,.07,.07,ink)
}
export function cart(g){
 boxframe(g,0,1.68,0,4.55,1.42,3.81,oak,edge)
 for(let s of [-1,1]){
 let a=g.group('Wheel',s*2.39,1.29,0,0,90)
 ring(a,'Rim',0,0,0,1.2,.22,.21,wal,'Wood',12)
 for(let j=0;j<4;j++)a.box('Spoke',0,0,0,2.38,.1,.14,light,'Wood',0,0,j*45)
 a.cyl('Hub',0,0,0,.48,.43,.43,iron,'Metal',0,90)
 g.box('Shaft',s*1.41,1.08,3.26,.19,.22,4.73,wal,'Wood',8)
 }
 for(let i=0;i<3;i++)parcel(g.group('Delivery',0,2.39+(i===2?1.14:0),i===2?0:i*1.8-.9))
}
export function furnishings(root){
 const q=root.group('Interior')
 const a=q.group('Reception',0,2,4.2)
 boxframe(a,0,1.45,0,12.31,2.9,3.2,oak,edge)
 a.box('Polished',0,2.95,0,12.74,.32,3.66,light,'Wood',0,0,0,true)
 banner(a,0,1.51,1.78,2.51,2.48)
 a.box('Ledger',-3.05,3.23,0,2.67,.23,1.8,wal,'Leather')
 for(let s of [-1,1]){
  a.box('Page',-3.05+s*.61,3.42,0,1.22,.11,1.74,pearl,'Fabric',0,0,6*s)
  for(let i=0;i<6;i++)a.box('Line',-3.05+s*.61,3.49,-.61+i*.23,.87,.018,.026,edge,'Wood',0,0,6*s)
 }
 a.cyl('Scales',3.13,4.45,0,2.71,.14,.14,old,'Metal',0,0,90)
 a.cyl('Foot',3.13,3.19,0,.19,1,1,old,'Metal',0,0,90)
 a.cyl('Beam',3.13,5.77,0,2.26,.12,.12,old,'Metal')
 for(let s of [-1,1]){
  const x=3.13+s*1.1
  for(let t of [-1,1])line(a,'Chain',x,5.78,x+t*.52,4.63,0,.038,.038,gold,'Metal')
  a.ball('Pan',x,4.57,0,1.12,.21,1.12,old,'Metal')
 }
 a.ball('Bell',-1.97,3.3,-1.34,.82,.53,.82,gold,'Metal')
 a.ball('Button',-1.97,3.64,-1.34,.16,.18,.16,old,'Metal')
 station(q.group('Workbench',...counterSide),cloth)
 rack(q.group('Rack',...shelfSide))
 improvements(q)
 q.box('Rug',9.88,2.026,-3.85,15.92,.05,9.8,'18404B','Carpet',0,-90)
 cabinet(q.group('Archive',-16.7,2,-15.58))
 const desk=q.group('Appraisal',-22,2,-9,0,90)
 table(desk,7.42,2.81,4.7)
 desk.box('Cushion',0,3.07,.62,3.9,.45,2.33,cloth,'Fabric')
 ring(desk,'Lens',0,4.91,-.44,1.67,.17,.17,old,'Metal',18)
 desk.cyl('Optic',0,4.91,-.44,.09,3.31,3.31,mint,'Glass',0,90,0,false,.81)
 line(desk,'Arm',-1.56,5.31,-3.31,5.79,-.44,.24,.31,old,'Metal')
 line(desk,'Arm',-3.31,5.79,-3.56,2.88,-.44,.23,.27,old,'Metal')
 lamp(desk,3,3.93,-1.1)
 loot(desk.group('Pendant',0,3.31,.79),90)
 let pack=q.group('Bindery',23.6,2,-7,0,-90)
 table(pack,9.5,2.61,4.3)
 press(pack.group('Stamp',-1.52,2.61,0))
 parcel(pack.group('Wrapped',2,2.61,.12))
 for(let i=0;i<2;i++)bookshelf(q.group('Books'+i,13.4+i*8.46,2,-16.13),8.2)
 let perch=q.group('Perch',14.82,2,13)
 table(perch,3.48,2.6,3.48)
 bird(perch.group('Songbird',0,2.63,0))
 for(let i=0;i<2;i++){
 let sh=q.group('Stock'+i,-24.76,2,1.9+i*7.6,0,90)
 for(let y of [.29,3.35,6.47,9.69])sh.box('Shelf',0,y,0,7.39,.31,3.35,oak,'Wood',0,0,0,true)
 for(let x of [-3.61,3.61])sh.box('Frame',x,5,0,.36,10,3.28,edge,'Wood',0,0,0,true)
 for(let j=0;j<6;j++){
 const x=(j%2-.5)*3.29,y=Math.floor(j/2)*3.09+1.49
 boxframe(sh,x,y,0,3.04,1.93,2.47,j%3?edge:oak,iron)
 sh.box('Clasp',x,y,1.34,.42,.6,.18,gold,'Metal')
 }
 }
 cart(root.group('Wagon',24.6,0,28.46,0,21))
 const map=root.group('Expedition',-58,32,124)
 map.cyl('Base',0,1.52,0,3,6.2,6.2,edge,'Wood',0,0,90,true)
 for(let [y,r,c] of [[3,10.65,oak],[3.23,10.28,old],[3.36,9.97,'687954']])map.cyl('Map',0,y,0,.26,r,r,c,'Wood',0,0,90)
 for(let s of [-1,1]){
 map.cyl('Stand',s*2.53,3.62,.7,.31,2.72,2.72,old,'Metal',0,0,90)
 loot(map.group(s<0?'Slime':'Boar',s*2.53,3.8,.7),s<0?94:95)
 for(let k=0;k<8;k++)map.ball('Route',s*(.92+k*.26),3.49,3.55-k*.22,.14,.1,.14,mint,'Neon')
 }
 map.box('River',0,3.5,0,.71,.055,9.78,'599CBE','Glass',0,10)
 for(let i=0;i<8;i++)map.wedge('Peak',Math.cos(i*1.62)*3.54,3.94,-2.36+Math.sin(i)*.67,1.41,1.01,1.48,stone,'Rock',0,i*70)
 for(let k=0;k<3;k++)ring(map.group('Armillary',0,7.46,-2.1,0,k*64,k*30),'Orbit',0,0,0,2.14,.11,.14,gold,'Metal',16)
 map.ball('Orb',0,7.46,-2.1,2.62,2.62,2.62,'9BDBC8','Glass',0,0,0,false,.27)
 map.cyl('Mast',0,10.7,-2.1,3.7,.16,.16,old,'Metal',0,0,90)
}
