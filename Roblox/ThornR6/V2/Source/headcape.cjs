// R6 local axes: Y up, Z forward. The UV helper accepts top-left texture pixels.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const dir=path.dirname(__dirname);process.chdir(dir);
const trim='Source/Trim-paint.png',face='Source/Head-paint.png',fur='Source/Fur-paint.png';
const TAU=Math.PI*2,{sin,cos}=Math,round=x=>Number(x.toFixed(7));
const out=[];
function mesh(name,group,tex,bone,size=1024){
 const p={name,group,bone,tex,verts:[],tri:[],uv:[]};out.push(p);
 const vert=(x,y,z)=>{p.verts.push(...[x,y,z].map(round));return p.verts.length/3-1};
 const tri=(...vs)=>{p.tri.push(vs.map(v=>v[0]));p.uv.push(...vs.flatMap(([i,x,y])=>[round(x/size),round(1-y/size)]))};
 const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)};
 return {p,vert,tri,quad};
}
// All sections are ordered from lower rim to upper rim. Each cap has its own UV island.
function lathe(m,N,sections,point,skin,caps,axis){
 const rings=sections.map((s,r)=>Array.from({length:N},(_,i)=>m.vert(...point(s,TAU*(i/N-.5),r,i))));
 const at=(i,j)=>[rings[j][i%N],...skin(i/N,j,i)];
 for(let j=1;j<sections.length;j++)for(let i=0;i<N;i++)m.quad(at(i,j-1),at(i+1,j-1),at(i+1,j),at(i,j));
 for(let d=0;d<2;d++){
  const [x,y,r]=caps[d],mid=[m.vert(...axis[d]),x,y];
  const v=i=>[rings[d?rings.length-1:0][i%N],x+r*sin(TAU*(i/N-.5)),y+(d?1:-1)*r*cos(TAU*(i/N-.5))];
  for(let i=0;i<N;i++)m.tri(v(i+1-d),v(i+d),mid)
 }
}
const head=mesh('Head','Body','Head','Head');
const profile=[[3.848,.409,.426,.148],[4.035,.575,.564,.076],[4.365,.638,.607,.029],[4.909,.64,.59,0],[5.104,.523,.506,-.035]];
lathe(head,16,profile,([y,w,h,z],a,r)=>[w*sin(a),y+(r===0?.146*(1-cos(a)):0),z+h*cos(a)],
 (s,j,i)=>[12+1000*([0,.05,.101,.15,.207,.28,.35,.427,.5,.573,.65,.72,.793,.85,.899,.95,1][i]),[516,437,325,87,13][j]],
 [[748,764,211],[247,770,220]],[[0,3.83,.142],[0,5.183,-.073]]);
const bun=mesh('Knot','Hair','Knot','Head',512);
const sections=[[5.088,.232,.194,-.139],[5.229,.255,.221,-.165],[5.305,.416,.321,-.2],[5.56,.459,.37,-.269],[5.714,.305,.258,-.305]];
lathe(bun,10,sections,([y,w,h,z],a,r,i)=>{
 const b=a+(r>1?.21*(r-1):0),bump=r>1?1+.068*cos(5*a+r):1;
 return [w*sin(b)*bump,y+(r>1?.032*cos(3*a+r):0)+.046*cos(a),z+h*cos(b)*bump]
},(s,j)=>[8+496*s,[244,213,181,70,8][j]],[[382,382,98],[127,382,110]],[[0,5.033,-.124],[0,5.78,-.31]]);

const c=mesh('Winter mantle','Cape','Cape','Torso');
const rows=[],inner=[];
const tips=[],linTips=[];
const n=8;
const calc=(r,i)=>{
 const s=i*2/n-1,t=Math.abs(s);
 const w=[1.54,1.942,2.104,1.766][r],y=[4.30-.26*t,3.74-.154*t,2.42-.101*t,1.107-.23*t+.38*t**7][r]+Math.sin(i*4.44+.4*r)*.072;
 const z=[-.39+.362*t**3,-1.1+.537*t*t,-1.27+.601*t*t,-1.485+.612*t*t][r]+.101*Math.cos(3.24*i+.62*r);
 return [w*s+.045*sin(i+r*3),y,z];
};
const pair=(p,q,xyz,thickness,h)=>{const [x,y,z]=xyz;p.push(c.vert(x,y,z));q.push(c.vert(x*.979,y-h,z+thickness))};
for(let r=0;r<4;r++){
 const p=[],q=[];rows.push(p);inner.push(q);
 for(let i=0;i<=n;i++)pair(p,q,calc(r,i),[.116,.201,.174,.11][r],[.158,.085,.032,.01][r])
}
for(let i=0;i<n;i++){
 let [x,y,z]=calc(3,i+.5);pair(tips,linTips,[x+.097*cos(i*4.86)-.05*x,y-.335+.125*sin(i*3.93),z-.031],.083,-.013)
}
function mantle(rings,teeth,back){
 const pt=(r,i)=>{const id=r===4?teeth[i]:rings[r][i];
  const s=(i+(r===4?.5:0))/n;
  const u=(s-.5)*[.736,.92,1,.843,.823][r]+.5;
  const v=([0,.201,.523,.87,.96][r]+(r===4?.027*sin(i*3.93):0));
  return back?[id,617-u*604,13+v*617]:[id,644+u*366,13+v*373]};
 for(let r=0;r<3;r++)for(let i=0;i<n;i++){
  const quad=[pt(r,i),pt(r,i+1),pt(r+1,i+1),pt(r+1,i)];
  c.quad(...(back?quad:quad.reverse()))
 }
 for(let i=0;i<n;i++){
  const tri=[pt(3,i),pt(3,i+1),pt(4,i)];
  c.tri(...(back?tri:tri.reverse()))
 }
}
mantle(rows,tips,true);mantle(inner,linTips,false);
// Four binding strips. Arc length along the sawtooth hem prevents stretched fur.
function edge(ids,ins,x,y,w,h){
 let d=[0];for(let i=1;i<ids.length;i++)d.push(d.at(-1)+Math.hypot(...[0,1,2].map(j=>c.p.verts[ids[i]*3+j]-c.p.verts[ids[i-1]*3+j])));
 const pt=(i,b)=>[b?ins[i]:ids[i],x+w*d[i]/d.at(-1),y+h*b];
 for(let i=1;i<ids.length;i++)c.quad(pt(i,0),pt(i-1,0),pt(i-1,1),pt(i,1))
}
edge(rows[0],inner[0],12,672,480,26);
edge(rows.map(a=>a[n]),inner.map(a=>a[n]),519,672,484,26);
edge(rows.map(a=>a[0]).reverse(),inner.map(a=>a[0]).reverse(),12,736,494,27);
const hem=(a,t)=>a[3].flatMap((v,i)=>i===n?[v]:[v,t[i]]).reverse();
edge(hem(rows,tips),hem(inner,linTips),12,794,994,13);
const shoulder=mesh('Right shoulder','Cape','Cape','Torso');
lathe(shoulder,7,[[3.64,.786,.648],[3.948,.793,.68],[4.144,.694,.603],[4.252,.384,.38]],
 ([y,w,h],a,r,i)=>[-1.408+w*sin(a),y+(r==0?.104*Math.cos(3*a)+.11*sin(a):.05*sin(a)),.067+h*cos(a)],
 (s,j,i)=>[825+(s-.5)*[356,362,334,250][j],[563,534,511,479][j]-(j===0?10*Math.cos(3*TAU*(s-.5))+6*sin(TAU*(s-.5)):0)],[[604,922,89],[827,921,75]],[[-1.423,3.615,.03],[-1.413,4.29,.032]]);

// Minimise anisotropy in already laid out islands. Keep the bands of painted cord fixed.
function relaxPart(p,w){
 const all=new Map(),edges=[];
 for(let i=0;i<p.tri.length;i++){
  const ids=p.tri[i],vs=ids.map((id,j)=>{
   const u=p.uv[i*6+j*2]*w,v=p.uv[i*6+j*2+1]*w;
   const key=id+':'+u+':'+v;
   if(!all.has(key))all.set(key,{x:u,y:v,u,v,fs:[]});
   return all.get(key)
  });
  const sq=(a,b)=>[0,1,2].reduce((s,c)=>s+(p.verts[3*ids[a]+c]-p.verts[3*ids[b]+c])**2,0);
  const a=sq(1,2),b=sq(0,2),c=sq(0,1),h=b+c-a,area=Math.sqrt(b*c-h*h*.25);
  const cost=()=>{
   const X=vs[1].x-vs[0].x,Y=vs[1].y-vs[0].y,R=vs[2].x-vs[0].x,S=vs[2].y-vs[0].y;
   const d=X*S-Y*R;
   if(d<1e-5)return 1e9;
   const metric=(b*(X*X+Y*Y)+c*(R*R+S*S)-h*(X*R+Y*S))/(area*d);
   return (metric-2)**2
  };
  edges.push(vs);for(const v of vs)v.fs.push(cost)
 }
 for(let step of [2,1,.5,.25])for(let iter=0;iter<10;iter++)for(const v of all.values()){
  const x=v.x,y=v.y,px=v.u,py=w-v.v;
  if(p.name==='Knot'&&py>202&&py<254)continue;
  const limit=p.name==='Knot'?8:py>657?5:18;
  let best=Infinity,dx=0,dy=0;
  for(const [a,b] of [[0,0],[step,0],[-step,0],[0,step],[0,-step]]){
   v.x=x+a;v.y=y+b;
   if(Math.min(v.x,w-v.x,v.y,w-v.y)<6||Math.abs(v.x-v.u)>limit||Math.abs(v.y-v.v)>limit)continue;
   if(p.name==='Right shoulder'&&py<657&&(v.x<641||w-v.y<415||w-v.y>630))continue;
   if(p.name==='Winter mantle'&&py<657&&((px<630&&v.x>619)||(px>630&&v.x<643)||w-v.y>635))continue;
   const cost=v.fs.reduce((s,f)=>s+f(),0)+.002*((v.x-v.u)**2+(v.y-v.v)**2);
   if(cost<best){best=cost;dx=a;dy=b}
  }
  v.x=x+dx;v.y=y+dy
 }
 p.uv=edges.flatMap(f=>f.flatMap(v=>[round(v.x/w),round(v.y/w)]))
}
for(const p of out)if(p.group!=='Body')relaxPart(p,p.group==='Hair'?512:1024);
async function bake(){
 const crop=(left,top,width,height)=>({left,top,width,height});
 const swatch=async(src,left,top,w,h,rect,mod)=>{let a=sharp(src);if(rect)a=a.extract(rect);a=a.resize(w,h,{fit:'fill'});if(mod)a=a.modulate(mod);return {input:await a.png().toBuffer(),left,top}};
 const atlas=(key,size,r)=>sharp({create:{width:size,height:size,channels:3,background:'#321e18'}}).composite(r).removeAlpha().png().toFile(key+'.png');
 const crown=crop(6,5,612,611),locks=crop(635,7,611,609),hide=crop(8,635,610,610);
 const tone={brightness:.86,saturation:.78};
 await atlas('Head',1024,[await swatch(face,0,0,1024,528),await swatch(trim,0,533,495,491,crown,tone),await swatch(trim,500,532,513,492,locks,tone)]);
 await atlas('Knot',512,[await swatch(trim,0,0,512,211,locks,tone),await swatch(trim,0,211,512,42,crop(634,847,616,114)),await swatch(trim,0,258,254,254,crown,tone),await swatch(trim,258,258,254,254,locks,tone)]);
 await atlas('Cape',1024,[await swatch(fur,0,0,1024,1024),await swatch(fur,0,0,631,644),await swatch(trim,633,0,391,398,hide),await swatch(fur,634,405,390,235,crop(350,371,808,485))]);
 fs.writeFileSync('Source/headcape.json',JSON.stringify(out));console.log(out.map(x=>[x.name,x.tri.length]));
}
bake().catch(e=>{console.error(e);process.exitCode=1});
