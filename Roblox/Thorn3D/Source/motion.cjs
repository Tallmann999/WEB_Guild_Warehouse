const fs=require('fs');
const bone={},walk=[],idle=[];
function add(n,p,x,y,z){bone[n]=[p,(x-290)/113,(783-y)/128,z/120]}
add("Root","",290,783,0);add("LowerTorso","Root",285,516,0);add("UpperTorso","LowerTorso",285,430,0);add("Head","UpperTorso",290,225,0);
for(let s of ['Left','Right']){
 let r=s==='Right',x=r?218:356;
 add(s+'UpperLeg','LowerTorso',x,506,0);add(s+'LowerLeg',s+'UpperLeg',x,635,0);add(s+'Foot',s+'LowerLeg',x,727,0);
 add(s+'UpperArm','UpperTorso',...r?[179,255,1]:[403,255,0]);add(s+'LowerArm',s+'UpperArm',...r?[148,407,27]:[418,397,0]);add(s+'Hand',s+'LowerArm',...r?[218,341,92]:[414,504,25]);
}
const {sin,cos,PI,acos,atan2,hypot}=Math;
for(let i=0;i<=30;i++){
 const t=i/30,a=t*PI*2,p={},drop=.055+.091*cos(a)**2;
 p.LowerTorso=[0,0,0,-.045*sin(a),-drop,0];
 p.UpperTorso=[-.021+.014*cos(2*a),.054*cos(a),.018*sin(a)];
 p.Head=[.018+.016*sin(2*a),-.043*cos(a),-.014*sin(a)];
 for(let s of ['Left','Right']){
  let r=s==='Right',u=(t+(r?.5:0))%1,h=u>.5?(u-.5)*2:0;
  let z=u<=.5?.6-2.4*u: -.6*cos(PI*h)-.18*sin(PI*2*h);
  const height=221/128-drop-.22*sin(PI*h)**2,L1=129/128,L2=92/128,d=Math.min(L1+L2,hypot(height,z));
  const f=atan2(z,height)+acos((d*d+L1*L1-L2*L2)/(2*d*L1)),k=PI-acos((L1*L1+L2*L2-d*d)/(2*L1*L2));
  p[s+'UpperLeg']=[-f,0,0];p[s+'LowerLeg']=[k,0,0];p[s+'Foot']=[f-k+.14*sin(PI*h)**2,0,0];
  p[s+'UpperArm']=[(r?-.032:.24)*cos(a),0,0];p[s+'LowerArm']=[r?.019*sin(a):-.08+.05*sin(a),0,0]
 }
 walk.push(p);idle.push({UpperTorso:[.008*sin(a),.012*sin(a),0,0,.022*sin(a),0],Head:[-.02*sin(a),.038*sin(a),0],LeftUpperArm:[.023*sin(a),0,0]});
}
fs.writeFileSync('Source/motion.json',JSON.stringify({bone,walk,idle},(_,n)=>typeof n==='number'?+n.toFixed(7):n));
