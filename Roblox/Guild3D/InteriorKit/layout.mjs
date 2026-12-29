import {sg} from './geometry.mjs'
const Q=Math.PI/2
export function layout(stage,shell=false){
 let list=[],s=stage,old=s===1,n=old?1:2,W=[0,36,44,53.38][s],D=[0,21,24,27.69][s],L=-W/2+1.79,Z=-D+.905,cy=-D*.587
 function put(id,key,x,y,z,ry=0,sx=1,sy=sx,sz=sx,rx=0,rz=0){
 list.push({id,key,pos:[x,y,z],rot:[rx,ry,rz],scale:[sx,sy,sz]})}
 if(shell){
 put('39-'+n,'North.Window',0,2.35,Z)
 for(let sign of sg){
 let len=W/2-7.5
 for(let j=0;j<2;j++)put('40-'+n,'Rear.'+sign+'.'+j,sign*(7.5+len*(j+.5)/2),0,Z-.21,0,len/12,1,1)
 for(let j=0;j<4;j++)put('40-'+n,'Side.'+sign+'.'+j,sign*(W/2-.4),0,-D*(j+.5)/4,-sign*Q,D/24,1,1)
 for(let x of [7.85,W/2-.78])put('39-3','Post.'+sign+'.'+x,x*sign,0,Z+.06)
 }
 put('40-'+n,'Low',0,0,Z-.221,0,2.5,.235,1)
 put('40-'+n,'High',0,9.34,Z-.221,0,2.5,.066,1)
 for(let j=0;j<6;j++)for(let k=0;k<4;k++)put('47-'+n,'Ceil.'+j+'.'+k,W*((j+.5)/6-.5),10,-D*(k+.5)/4,0,W/36,1,D/16)
 for(let j=0;j<8;j++)for(let k=0;k<4;k++)put('40-3','Tile.'+j+'.'+k,W*((j+.5)/8-.5),0,-D*(k+.5)/4,0,W/48,1,D/24)
 return list
 }
 put('26-'+s,'Counter.Body',3,0,-9.5)
 if(s===3)put('36-3','Counter.Inlay',3,.636,-8.094)
 put('27-'+n,'Bench.Frame',11.25,0,-13.5,-Q)
 if(!old)put('27-3','Bench.Pad',11.25,3.051,-13.5,-Q)
 put('28-'+n,'Rack.Back',14.7,3.1,-13.5,-Q)
 for(let j=0;j<8;j++){
 let y=j<4?5.85:3.35,z=-17.4+j%4*2.6,k='Rack.Bin0'+(j+1)
 put('28-3',k,14.67,y,z,-Q)
 put('54-2',k+'.Pull',13.609,y+.375,z,-Q)
 let id=['30-2','31-3','30-3','31-2','31-3','30-2','30-3','30-1'][j]
 if(id==='30-2')put(id,k+'.Item',14.72,y+1,z,-Q,.93,.95,.93,0,1.08)
 else if(id==='30-3')put(id,k+'.Item',14.446,y+1.04,z,-Q,1.19,1.11,1.11,0,.31)
 else put(id,k+'.Item',14.641,y+.665,z,-Q,id==='30-1'?1:1.324)
 }
 put('29-1','Counter.Book',-.54,3.099,-9.438)
 put('29-2','Counter.Bell',2.24,3.1,-9.395)
 put('29-3','Counter.Bag',7.22,3.097,-9.536,-.15)
 put('30-1','Bench.Pack',11.18,3.1,-17.612,.17)
 put('53-3','Pack.Seal',11.167,3.943,-17.61)
 put('30-2','Bench.Scroll',10.48,3.1,-15.705,.46)
 put('30-3','Bench.Herb',11.927,3.1,-14.355,-.55,1.29)
 put('31-3','Bench.Gem',10.675,3.1,-13.18,-.99)
 put('31-1','Bench.Knife',11.87,3.105,-11.668,-.91,1.12)
 put('31-2','Bench.Mushroom',10.93,3.1,-9.62)
 for(let t of sg)put('36-1','Light.'+t,(s===3?13:10.45)*t,6.17,Z+.399,0,1.15)
 if(old){
 put('32-1','West.OldShelf',L,0,cy,Q)
 put('37-1','West.Fern',L,7.352,cy+.65,Q)
 put('38-1','West.Pot',L,1.958,cy-.12,Q)
 for(let i=0;i<3;i++)put('32-3','West.Books'+i,L+.06,[.438,3.69,5.576][i],cy+[-.6,.41,-.245][i],Q,1,1,1,0,[0,-.183,.21][i])
 put('35-1','West.Rug',L+3.68,0,cy)
 put('41-3','West.Splinter',L+.96,4.59,cy,Q,1.28,1,1,0,-.39)
 for(let i=0;i<4;i++)put('41-2','Wear.Rubble'+i,[L+1.35,L+2.25,L+1.24,12.34][i],.01,[cy+2.64,cy+3.1,cy-2.27,Z+1.26][i],i*1.4,.85)
 put('41-1','Wear.WebA',L-.94,7.973,cy+2.5,Q,1.34)
 put('41-1','Wear.WebB',-W/2+.92,7.96,Z+.41,0,1.36)
 put('41-1','Wear.WebC',13.54,8.491,-8.275,0,1.01)
 }else if(s===2){
 put('44-1','West.Crate1',L+.32,0,Z+1.726,.066,1.37)
 put('44-1','West.Crate2',L+.326,2.877,Z+1.66,-.116,.943)
 }else{
 put('35-2','Entry.Runner',0,0,-4.152)
 put('35-3','West.Lounge',L+5,0,cy)
 put('32-2','West.Library',L,0,cy,Q)
 for(let j=0;j<3;j++)for(let t of sg)put('32-3','Library.Vol'+j+'_'+t,L+.012,[.384,2.891,5.37][j]+1.013,cy+t*2.83-.41,Q,1.294,1.56,1.34,0,Q)
 put('34-3','Library.Orrery',L,5.374,cy,Q,1.122)
 put('38-2','Library.Green',L,2.893,cy-.545,Q,1.284)
 put('38-3','Library.Amber',L,2.893,cy+.539,Q,1.29)
 for(let t of sg){
 let a=Q-.208*t
 put('33-1','West.Seat'+t,L+3.473,.055,cy+3.19*t,a)
 put('33-2','Seat.Pillow'+t,L+3.137,1.573,cy+3.17*t,a,1,1,1,-.12)
 put('37-2','West.Plant'+t,L+1.276,.004,cy+5.623*t,0,1.189)
 put('37-3','Shelf.Ivy'+t,L+1.064,6.623,cy+t*3.419,Q)
 put('36-2','Wall.Flag'+t,t*10,3.714,Z+.306,0,1.292)
 put('37-3','Wall.Ivy'+t,t*7.791,5.659,Z+.727,0,1.246)
 }
 put('33-3','West.Round',L+5.126,.057,cy)
 put('34-1','Round.Clock',L+5.348,2.161,cy+.676,Q-.501)
 put('34-2','Round.Cage',L+5.126,2.161,cy-.457,Q)
 put('46-1','Cage.Perch',L+5.126,2.731,cy-.457,Q-.43)
 put('53-1','Ceiling.Light',0,7.511,-5)

 }
 return list
}

