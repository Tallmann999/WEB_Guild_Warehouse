import {oak,wal,edge,light,old,gold,cloth,stone,ash,iron,ink,pearl,mint,slate,line,ring,eye,banner,lamp,boxframe} from './geo.mjs'
const plaster='DAC9AE'
function archWindow(g,x,bottom,z,w,h,panes=3){
 const a=g.group('Window',x,bottom,z),top=h-w*.22
 a.box('Pane',0,h*.5,0,w,h,.14,'96B5C3','Glass',0,0,0,true,.75)
 for(let sign of [-1,1]){
 a.box('Frame',sign*w/2,h/2,0,.32,h+.36,.56,edge,'Wood')
 a.box('Sill',0,sign<0?0:h,0,w+.54,.31,.74,oak,'Wood')
 }
 ring(a,'Arch',0,top,0,w/2,.27,.54,edge,'Wood',8,0,Math.PI,.44)
 a.box('Transom',0,top,0,w,.14,.32,edge,'Wood')
 a.box('Rail',0,h*.38,0,w,.135,.32,wal,'Wood')
 for(let j=0;j<panes;j++){
 const m=w/2-(j+.5)*w/panes
 if(j)a.box('Mullion',m+w/2/panes,top/2,0,.123,top,.29,wal,'Wood')
 for(let side of [-1,1])line(a,'Leaded',m-w/panes/2,top+side*(h-top)*.34+(h-top)*.39,m+w/panes/2,top-side*(h-top)*.34+(h-top)*.39,0,.075,.19,edge,'Wood')
 }
}
function pitched(g,x,z,width,length,y,raise,glazing=false){
 const half=width/2,a=Math.atan(raise/half)*180/Math.PI,s=Math.hypot(half,raise)
 for(let sign of [-1,1]){
 const r=g.group('Pitch',x+sign*width/4,y+raise/2,z,0,0,-a*sign)
 if(glazing){
 r.box('SkyGlass',0,0,0,s,.18,length,'ADCEDB','Glass',0,0,0,false,.78)
 for(let n=-2;n<=2;n++)r.box('GlazingBar',n*s/5,.04,0,.15,.23,length,wal,'Wood')
 for(let i=0;i<9;i++)r.box('Rib',0,0,-length*.5+i*length/8,s+.25,.38,.28,edge,'Wood')
 }else{
 r.box('Soffit',0,-.28,0,s,.42,length,edge,'WoodPlanks')
 let n=Math.ceil(s/1.3)
 for(let i=0;i<n;i++)r.box('Tile course',sign*((i+.5)*s/n-s/2),.015,0,s/n+.065,.27,length,i%3===0?'47556A':'394659','Slate',0,0,sign*4)
 }
 for(let side of [-1,1])r.box('Bargeboard',0,-.23,side*length/2,s+.24,.76,.44,wal,'Wood')
 r.box('Eaves',sign*s/2,-.26,0,.61,.8,length+.3,edge,'Wood')
 }
 g.box('Ridge',x,y+raise+.08,z,.74,.58,length+.7,slate,'Slate')
}
function gable(g,x,z,w,y,h,d=1){
 for(let side of [-1,1]){
 if(z<0)g.wedge('GlazedPediment',x+side*w/4,y+h/2,z,.24,h,w/2,'9AC6CD','Glass',0,-90*side,0,true,.72)
 else g.wedge('Pediment',x+side*w/4,y+h/2,z,d,h,w/2,plaster,'Plaster',0,-90*side)
 line(g,'Brace',x+side*w/2,y,x,y+h,z+d/2,.48,.42,edge)
 }
 g.box('Truss',x,y,z,w,.47,d+.25,wal,'Wood')
 g.box('Kingpost',x,y+h/2,z,.49,h,d+.31,wal,'Wood')
}
function conservatory(g){
 // Three continuous collision planes meet behind the timber piers.
 for(const s of [-1,1]){
  g.box('SideLight',s*17.65,7.36,0,18.5,10.72,.24,'9AC6CD','Glass',0,0,0,true,.72)
  for(let n=1;n<4;n++)g.box('Mullion',s*(8.4+n*4.62),7.36,0,.19,10.72,.46,wal,'Wood')
  g.box('Rail',s*17.65,9.72,0,18.5,.19,.48,wal,'Wood')
 }
 g.box('Rear',0,9.8,0,16.8,15.6,.24,'9AC6CD','Glass',0,0,0,true,.72)
 g.box('Sill',0,2.18,0,53.8,.36,.68,oak,'Wood')
 g.box('Rail',0,11.86,0,16.8,.29,.59,wal,'Wood')
 ring(g,'Fanlight',0,11.86,.02,8.35,.27,.54,edge,'Wood',16,0,Math.PI,.66)
 for(let i=-1;i<=1;i++)g.box('Mullion',i*3.6,7,0,.17,10,.45,wal,'Wood')
 for(let i=1;i<8;i++){
  const a=i*Math.PI/8
  line(g,'Fan',0,11.86,8.34*Math.cos(a),11.86+5.51*Math.sin(a),.04,.13,.32,wal)
 }
}
function owl(g){
 const grey='B9AD96',dark='877D6B'
 g.box('Plinth',0,1.95,0,3.8,3.8,3.6,'8C867D','Rock',0,0,0,true)
 g.box('Cap',0,3.86,0,4,.34,3.8,grey,'Limestone')
 g.box('Foot',0,.28,0,4.1,.56,3.97,stone,'Rock')
 g.ball('Body',0,5.55,0,2.77,3.29,2.45,grey,'Limestone')
 g.ball('Hood',0,7,0,2.89,2.84,2.4,ash,'Limestone')
 g.ball('Face',0,7.05,.68,2.53,2,.98,grey,'Limestone')
 for(let s of [-1,1]){
 g.ball('Ear',s*.56,7.15,1.09,.77,.77,.26,dark,'Slate')
 g.ball('Eye',s*.56,7.16,1.15,.62,.62,.27,'D9CEB9','Marble')
 line(g,'Brow',0,7.62,s*1.14,7.16,1.11,.22,.33,ash,'Limestone')
 g.ball('Wing',s*1.17,5.5,.19,.85,2.39,1.88,'AA9C85','Limestone',0,0,s*13)
 g.ball('Claw',s*.61,4.17,.77,.86,.54,.88,ash,'Limestone')
 for(let i=0;i<3;i++)line(g,'Feather',0,4.35+i*.4,s*(.63+i*.13),4.8+i*.35,1.01,.14,.24,ash,'Limestone')
 }
 g.wedge('Beak',0,6.81,1.27,.39,.69,.52,'857766','Slate',0,0,180)
 g.box('Amulet',0,6,1.19,.7,.7,.14,old,'Metal',0,0,45)
 g.box('Prism',0,6,1.29,.48,.48,.18,mint,'Neon',0,0,45)
 for(let i=-2;i<=2;i++){
 let h=2.61-.105*i*i
 g.cyl('Socket',i*.66,h,1.83,.14,.61,.61,old,'Metal',0,90)
 g.cyl('Gem'+(3+i),i*.66,h,1.92,.1,.43,.43,'252727','Slate',0,90)
 }
}
export function house(root){
 const g=root.group('Lodge')
 g.box('Footings',0,.88,0,54,1.74,36,stone,'Rock',0,0,0,true)
 g.box('Floor',0,1.865,0,54,.27,36,'B9AA98','Limestone',0,0,0,true)
 for(let n=0;n<5;n++)g.box('Steps',0,1.8-.4*n,18+n+.46,11.4,.4,1.11,'B2A898','Limestone',0,0,0,true)
 for(let s of [-1,1]){
 owl(g.group(s<0?'WestOwl':'EastOwl',s*7,.04,20.45))
 const wall=g.group('Flank',s*26.7,0,0,0,s*90)
 wall.box('Knee',0,3,0,36,2,.66,plaster,'Plaster',0,0,0,true)
 for(let n=-1;n<=1;n++)archWindow(wall,n*11.7,4.06,0,10.8,8.2,4)
 for(let j=0;j<4;j++)wall.box('Post',-17.5+j*11.66,7,0,.9,11,1.02,edge,'Wood',0,0,0,true)
 wall.box('Header',0,12.58,0,36,.65,1,wal,'Wood')
 const e=g.group('SideRoof',s*17.75,15,0,0,0,-s*14.75)
 e.box('Boards',0,-.25,0,21,.58,39,edge,'WoodPlanks')
 for(let i=0;i<16;i++)e.box('Slate',s*(i-7.5)*1.31,.1,0,1.4,.34,39,i%3?'3D495D':'48586C','Slate',0,0,s*5)
 for(let end of [-1,1]){
 e.box('Verge',0,-.34,end*19.55,21.6,.81,.56,wal,'Wood')
 if(end<0)g.wedge('GlazedGable',s*17.7,15,-18,.24,5.3,18.55,'9AC6CD','Glass',0,-90*s,0,true,.72)
 else g.wedge('Half gable',s*17.7,15,end*17.86,.75,5.3,18.55,plaster,'Plaster',0,-90*s)
 }
 e.box('Eaves',s*10.4,-.14,0,.52,.85,39.6,wal,'Wood')
 for(let k=-2;k<=2;k++){
 let z=k*8.81
 const openBay=k===0 || (s===1 && k===-1)
 if(openBay){
  g.box('TrussEnd',s*8.4,15.28,z,.85,4.56,.84,edge,'Wood')
 }else{
 g.box('Pier',s*8.4,9.78,z,.85,15.56,.84,edge,'Wood',0,0,0,true)
 g.box('Base',s*8.4,2.8,z,1.23,1.67,1.23,stone,'Rock')
 }
 g.box('Collar',s*8.4,13.9,z,1,.69,.97,old,'Metal')
 line(g,'Hammerbeam',s*8.4,13,s*4.25,20,z,.55,.69,edge)
 line(g,'Tie',s*8.38,17.2,s*27,12.24,z,.74,.73,edge)
 line(g,'Brace',s*26.6,9.3,s*22.2,13,z,.59,.65,edge)
 if(k===-2)lamp(g,s*7.84,11.5,z)
 }
 for(let z of [18,-18]){
 g.box('Timber',s*17.6,12.38,z,18.55,.65,.82,edge,'Wood',0,0,0,true)
 if(z<0)continue
 if(s<0){
 for(let k=0;k<3;k++){
 const x=-23.75+k*5.87
 archWindow(g,x,4,18,5.4,7.98,3)
 boxframe(g,x,3.78,18.51,5.11,.84,1.1,oak,edge,false)
 for(let q=-2;q<=2;q++){
 let x1=x+q*.96,h=4.31+Math.sin(k*43+q)*.12
 g.ball('Leaves',x1,h,18.76,1.28,.6,1,'4B692D','Grass')
 g.ball('Blossoms',x1,h+.25,19,.4,.32,.4,q%2?pearl:'E6D796','Fabric')
 }
 }
 g.box('Knee',-17.5,2.95,18,18,2,.67,plaster,'Plaster',0,0,0,true)
 }else{
 g.box('Wall',s*17.6,7.12,z,18.5,10,.64,plaster,'Plaster',0,0,0,true)
 for(let k of [12,22,26.5])g.box('Post',s*k,7,z,.47,10.2,.96,edge,'Wood')
 }
 }
 }
 conservatory(g.group('Conservatory',0,0,-18))
 gable(g,0,-18,17,17.6,7.45)
 gable(g,0,18,17,17.6,7.45)
 pitched(g,0,15,20,10,16.45,8.75)
 pitched(g,0,-3.9,20,28.2,16.45,8.75,true)
 for(let s of [-1,1]){
 g.box('Vestibule',s*6.86,9.7,18,3.8,15.7,.85,plaster,'Plaster',0,0,0,true)
 g.box('Jamb',s*4.96,6.63,18,.68,9.3,1.2,wal,'Wood',0,0,0,true)
 for(let p=0;p<6;p++){
 const x=(p+.5)*.8,h=10.4+3.46*Math.sqrt(1-(x/4.83)**2)
 g.box('Spandrel',x*s,(h+17.6)*.5,18,.835,17.6-h,.85,plaster,'Plaster')
 }
 const a=g.group('Door',s*4.61,2,18.25,0,89*s)
 a.box('DoorLeaf',-s*2.35,4.24,0,4.7,8.48,.39,oak,'WoodPlanks',0,0,0,true)
 for(const i of [1.1,7.4])a.box('Hinge',-s*2.32,i,0,4.72,.4,.49,iron,'Metal')
 a.ball('Handle',-s*3.94,4.3,.24,.4,.4,.4,old,'Metal')
 a.ball('Inside',-s*3.94,4.3,-.24,.4,.4,.4,old,'Metal')
 lamp(g,6.47*s,9.4,18.81,1.27)
 }
 ring(g,'Entrance',0,10.33,18,4.98,.65,1.46,wal,'Wood',16,0,Math.PI,.72)
 ring(g,'GrandArch',0,14.23,18.55,8.08,.41,.42,edge,'Wood',16,0,Math.PI,.8)
 banner(g,0,17.45,18.98,3.81,6.59)
 banner(g,0,16.67,17.21,3.53,5.31)
 g.box('Signarm',-8.5,12,19.5,4,.24,.4,iron,'Metal')
 g.box('Sign',-9.17,10.84,19.73,3.5,2,.39,wal,'Wood')
 eye(g,-9.17,10.86,19.98,1.94)
 for(let k of [-1,1])g.box('Chain',-9.17+k,11.92,19.7,.09,.65,.09,old,'Metal')
 g.box('Chimney',12,18,-7,3.07,8.9,3.9,stone,'Brick')
 g.box('Cornice',12,22.58,-7,3.5,.65,4.27,ash,'Limestone')
 for(let z of [-8,-6])g.cyl('Chimneypot',12,23.44,z,1.34,.9,.9,'8C5138','Brick',0,0,90)
 g.ball('Finial',0,25.89,19.05,.7,1.7,.7,old,'Metal')
 for(let s of [-1,1]){
 gable(g,s*17.81,18.59,6,16.14,2.7,.7)
 pitched(g,s*17.81,15.65,7,7.5,15.74,3.2)
 g.box('Dormer',s*17.81,14.9,18.2,6,2.7,1.01,edge,'Wood')
 g.box('AmberPane',s*17.81,14.92,18.74,3.7,2.28,.1,'EFBC71','Neon')
 for(let u of [-1,0,1])g.box('Mullion',s*17.81+u*.88,14.92,18.86,.12,2.3,.16,edge,'Wood')
 }
 let porch=g.group('Porch',18,0,21.4)
 porch.box('Platform',0,.42,0,17,.84,7.6,light,'WoodPlanks',0,0,0,true)
 porch.box('Apron',0,.2,4.4,17,.4,1.4,stone,'Cobblestone',0,0,0,true)
 for(let i of [-8,8]){
 porch.box('Pier',i,6,3,.78,11,.78,edge,'Wood',0,0,0,true)
 porch.box('Plinth',i,1.57,3,1.32,1.95,1.32,stone,'Rock',0,0,0,true)
 line(porch,'Brace',i,8.3,i*.69,10.9,3,.44,.51)
 }
 porch.box('Beam',0,10.83,3,17,.61,.75,wal,'Wood')
 porch.box('Roof',0,11.8,.2,18,.59,8.6,slate,'Slate',12)
 porch.box('Fascia',0,10.91,4.49,18.4,.79,.53,wal,'Wood')
 banner(porch,0,9.47,3.54,2.33,3.22)
 for(let i of [-5,5])lamp(porch,i,9.65,3,.87)
 boxframe(porch,0,2.28,-2.16,11,2.9,2.3)
 for(let i of [-2,2])boxframe(porch,i,1.49,-.41,3.9,1.16,1.3,edge,old)
 porch.box('Office',0,6.51,-3.1,11,4.23,.25,ink,'Wood')
 for(let j of [-3,0,3]){
 porch.box('Application',j+1,6.68,-2.88,1.77,2.49,.08,pearl,'Fabric',0,0,j*3)
 porch.ball('Pin',j+1,7.69,-2.81,.18,.18,.18,old,'Metal')
 }
}
