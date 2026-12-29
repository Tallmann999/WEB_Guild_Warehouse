'use strict'
// Node >=18. Triangle coordinates are in studs, UVs are bottom-left based.
// Usage: node Roblox/ThornR6/V2/Source/uv-audit.cjs
const fs=require('node:fs'),path=require('node:path');
const spec=require('./cast.json').find(i=>i.id===process.argv[2]),root=path.resolve(__dirname,'..',spec.id==='Thorn'?'../ThornR6/V2':spec.id),out=path.join(root,'UV');
const read=f=>JSON.parse(fs.readFileSync(path.join(__dirname,f+'.json'),'utf8').replace(/^\uFEFF/,''));
const parts=JSON.parse(fs.readFileSync(path.join(root,'Parts.json')));
const labels=Object.fromEntries(parts.map(p=>[p.tex,({Body:'Тело',Head:'Голова',Knot:spec.labels.Hair,Shoulder:'Наплечники',Pack:'Мешок'})[p.tex]||spec.labels[p.group]]));
const {abs,min,max,sqrt,hypot}=Math;
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const orient=([x,y],[a,b],[u,v])=>(a-x)*(v-y)-(b-y)*(u-x);
const signed=t=>orient(...t)/2;
function stretch(a,b,c,uv,areaRatio){
 // Singular-value ratio of the 3D-to-UV affine map on one triangle.
 const x=sub(b,a),y=sub(c,a),u=sub(uv[1],uv[0]),v=sub(uv[2],uv[0]);
 const p=dot(x,x),q=dot(y,y),r=dot(x,y);
 const trace=(dot(u,u)*q+dot(v,v)*p-2*dot(u,v)*r)/(p*q-r*r);
 return (trace+sqrt(max(0,trace*trace-4*areaRatio*areaRatio)))/(2*areaRatio);
}
const segmentDist=(v,a,b)=>{
 const d=sub(b,a),p=sub(v,a),t=max(0,min(1,dot(p,d)/(dot(d,d)||1)));
 return hypot(p[0]-d[0]*t,p[1]-d[1]*t)
};
function clipArea(a,b) { // Sutherland–Hodgman in pixel space, both winding orders.
 let poly=a,sign=Math.sign(signed(b));
 for(let k=0;k<3&&poly.length;k++){
  const p=b[k],q=b[(k+1)%3],res=[];
  for(let i=0;i<poly.length;i++){
   const j=poly[i],l=poly[(i+1)%poly.length],r=sign*orient(p,q,j),s=sign*orient(p,q,l);
   if(r>=0)res.push(j);
   if((r>=0)!==(s>=0))res.push([j[0]+(l[0]-j[0])*r/(r-s),j[1]+(l[1]-j[1])*r/(r-s)]);
  }
  poly=res
 }
 let area=0;
 for(let j=2;j<poly.length;j++)area+=orient(poly[0],poly[j-1],poly[j])/2;
 return abs(area)
}
function connect(a,b){const x=leader(a),y=leader(b);if(x!==y)y.parent=x}
function leader(a){return a.parent?(a.parent=leader(a.parent)):a}
function measure(tex){
 const src=fs.readFileSync(path.join(root,tex+'.png'));
 const w=src.readUInt32BE(16),h=src.readUInt32BE(20);
 const tris=[],perPart=[],outline=[],internal=[],errors=[],collisions=[];
 let distance=Infinity,pair=null,border=Infinity,area=0,uvArea=0;
 for(const p of parts.filter(p=>p.tex===tex)){
  const edges=new Map(),num=p.tri.length,vs=p.verts;
  if(!num||vs.length%3||p.uv.length!==num*6||![...p.uv,...vs].every(Number.isFinite))throw Error(p.name+' invalid mesh');
  let vol=0,surf=0,pixel=0,smallest=Infinity,open=0,flipped=0;
  p.tri.forEach((face,i)=>{
   const id=p.name+'#'+i;
   if(face.length!==3||face.some(n=>!Number.isInteger(n)||n<0||n*3>=vs.length))throw Error(id+' invalid index');
   const [a,b,c]=face.map(n=>vs.slice(n*3,n*3+3));
   const size=hypot(...cross(sub(b,a),sub(c,a)))/2;
   vol+=dot(a,cross(b,c))/6;surf+=size;
   const uv=face.map((_,j)=>[w*p.uv[i*6+j*2],h*(1-p.uv[i*6+j*2+1])]);
   const px=abs(signed(uv));pixel+=px;smallest=min(smallest,px);
   for(const [x,y] of uv)border=min(border,x,w-x,y,h-y);
   if(size<1e-10||px<1e-6)errors.push({type:'degenerate',id,size,px});
   if(signed(uv)>0)errors.push({type:'mirrored UV',id});
   const t={id,uv,size,px,part:p.name,stretch:stretch(a,b,c,uv,px/size)};tris.push(t);
   for(let j=0;j<3;j++){
    const k=(j+1)%3,u=face[j],v=face[k],idx=min(u,v)+'/'+max(u,v);
    if(!edges.has(idx))edges.set(idx,[]);
    edges.get(idx).push({u,v,t,a:uv[j],b:uv[k]})
   }
  });
  for(const [idx,arr] of edges){
   if(arr.length!==2){open++;outline.push(...arr);errors.push({type:'edge multiplicity',part:p.name,idx,count:arr.length});continue}
   const [a,b]=arr;
   if(a.u!==b.v){flipped++;errors.push({type:'winding',part:p.name,idx})}
   if(hypot(...sub(a.a,b.b))<.0002&&hypot(...sub(a.b,b.a))<.0002){
    connect(a.t,b.t);internal.push(a)
   }else outline.push(a,b)
  }
  if(vol<=0)errors.push({type:'nonpositive volume',part:p.name,vol});
  area+=surf;uvArea+=pixel;
  const sorted=tris.slice(-num).sort((a,b)=>a.stretch-b.stretch);
  let cumulative=0;
  const percentile95=sorted.find(t=>(cumulative+=t.size)>=surf*.95);
  perPart.push({name:p.name,triangles:num,stretchRatio95ByArea:percentile95?.stretch,stretchRatioMax:sorted.at(-1).stretch,worstStretch:sorted.at(-1).id,volume:vol,openOrNonmanifold:open,windingErrors:flipped,area:surf,pixelArea:pixel,minimumTrianglePixels:smallest,pxPerStud:sqrt(pixel/surf)});
 }
 if(!tris.length)throw Error('Missing texture group '+tex);
 if(border<0)errors.push({type:'outside 0..1',border});
 for(let i=0;i<tris.length;i++)for(let j=i+1;j<tris.length;j++){
  const a=tris[i],b=tris[j];
  if(a.px<1e-6||b.px<1e-6)continue;
  const overlap=clipArea(a.uv,b.uv);
  if(overlap>1e-6){collisions.push({first:a.id,second:b.id,pixelsSquared:overlap});a.overlap=b.overlap=true}
 }
 for(let i=0;i<outline.length;i++)for(let j=i+1;j<outline.length;j++){
  const a=outline[i],b=outline[j];if(leader(a.t)===leader(b.t))continue;
  const d=min(segmentDist(a.a,b.a,b.b),segmentDist(a.b,b.a,b.b),segmentDist(b.a,a.a,a.b),segmentDist(b.b,a.a,a.b));
  if(d<distance){distance=d;pair=[a.t.id,b.t.id]}
 }
 if(collisions.length)distance=0;
 const chart=new Map();
 for(const t of tris){
  const key=leader(t).id;
  if(!chart.has(key))chart.set(key,{name:key,count:0,area:0,uvArea:0});
  const rec=chart.get(key);rec.count++;rec.area+=t.size;rec.uvArea+=t.px
 }
 const islands=Array.from(chart.values()).map(c=>({...c,pxPerStud:sqrt(c.uvArea/c.area)}));
 const summary={tex,w,h,triangles:tris.length,islands:islands.length,minimumGapPx:distance===Infinity?null:distance,minimumGapBetween:pair,borderPx:border,pxPerStud:sqrt(uvArea/area),coveragePercent:100*uvArea/(w*h),overlaps:collisions.length,errors:errors.length};
 return {summary,report:{...summary,perPart,islandDetails:islands,collisionDetails:collisions,errorDetails:errors},tris,internal,outline}
}
const results=Object.keys(labels).map(measure);
console.table(results.map(({summary:r})=>({map:r.tex,triangles:r.triangles,islands:r.islands,gap:r.minimumGapPx?.toFixed(3),border:r.borderPx.toFixed(3),density:r.pxPerStud.toFixed(1),overlap:r.overlaps,errors:r.errors})));
for(const {report:r} of results)if(r.errors||r.overlaps)console.log(r.tex,r.errorDetails.slice(0,20),r.collisionDetails.slice(0,15));
const sum=results.reduce((n,r)=>n+r.summary.triangles,0);
const ok=sum<=1500&&results.every(r=>!r.summary.errors&&!r.summary.overlaps&&r.summary.minimumGapPx!==0&&r.summary.borderPx>0)&&sum===parts.reduce((n,p)=>n+p.tri.length,0);
console.log('total',sum,'pass',ok);
if(!ok)process.exitCode=1;

fs.mkdirSync(out,{recursive:true});
const save=(name,data)=>fs.writeFileSync(path.join(out,name),data);
const dec=(n,d=1)=>n===null?'—':Number(n.toFixed(d)).toLocaleString('ru-RU');
const q=n=>Number(n.toFixed(3));
const coord=p=>p.map(q).join(',');
const line=edges=>edges.map(({a,b})=>'M'+coord(a)+'L'+coord(b)).join('');
function svg({summary:r,outline,internal,tris}){
 const {w,h,tex}=r,label=labels[tex],s=w/1024;
 const distortion=tris.map(t=>{
  const color=t.stretch>=4?'#ff3e42':t.stretch>=2?'#ffb74b':'#2084c6';
  return '<path d="M'+t.uv.map(coord).join('L')+'Z" fill="'+color+'"><title>'+t.id+' · '+dec(t.stretch,2)+'×</title></path>'
 }).join('');
 const crossed=tris.filter(t=>t.overlap).map(t=>'M'+t.uv.map(coord).join('L')+'Z').join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}, UV-развёртка">
 <title>${label} · ${r.islands} UV · ${r.triangles} △</title>
 <rect width="100%" height="100%" fill="#202c2b"/>
 <image class="ink" href="../${tex}.png" width="${w}" height="${h}"/>
 <g class="stretch" style="display:none" opacity=".8">${distortion}</g>\n <g fill="none" stroke-linejoin="round" stroke-linecap="round">
  <path class="grid" d="${line(internal)}" stroke="#fff9db" opacity=".66" stroke-width="${q(1.05*s)}"/>
  <g class="rim">
   <path d="${line(outline)}" stroke="#102720" stroke-width="${q(4.2*s)}" stroke-opacity=".86"/>
   <path d="${line(outline)}" stroke="#7cf6cb" stroke-width="${q(2*s)}"/>
  </g>
  ${crossed?'<path d="'+crossed+'" fill="#ff4242" fill-opacity=".72"/>':''}
 </g>
</svg>`
}
const records=results.map(r=>r.report);
const count=records.reduce((n,r)=>n+r.islands,0);
save('report.json',JSON.stringify({ok,triangles:sum,parts:parts.length,islands:count,maps:records},null,2)+'\n');
for(const result of results)save(result.summary.tex+'.svg',svg(result)+'\n');
const metric=(k,v)=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>';
const panel=(r,idx)=>{
 const t=r.summary,n=t.tex;
 return `<article id="${n}" ${idx?'hidden':''}>
 <div class="picture">${svg(r)}</div>
 <aside>
  <div class="counter">0${idx+1} / 0${results.length}</div>
  <h2>${labels[n]}</h2>
  <p class="spec">${t.w} × ${t.h} px</p>
  <dl>
   ${metric('Треугольники',dec(t.triangles))}
   ${metric('Острова UV',t.islands)}
   ${metric('Занято',dec(t.coveragePercent)+' %')}
   ${metric('Плотность',dec(t.pxPerStud)+' пкс/студ')}
   ${metric('Между островами',dec(t.minimumGapPx,2)+' пкс')}
   ${metric('До края карты',dec(t.borderPx,2)+' пкс')}
   ${metric('Пересечения UV',t.overlaps)}
   ${metric('Ошибки сетки',t.errors)}
  </dl>
  <div class="downloads"><a href="../${n}.png">Текстура PNG ↗</a><a href="${n}.svg">Сетка SVG ↗</a></div>
 </aside>
 </article>`
};
save('index.html',`<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${spec.name} · Развёртки R6</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f8f2e5;color:#2d241d;font:15px/1.5 system-ui,sans-serif}
header{background:#173932;color:#fff4d5;border-bottom:2px solid #ba8c43;padding:17px max(5%,calc((100% - 1150px)/2));display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
b{font:700 21px Georgia,serif}header span{font-size:14px;color:#edce95}
main{width:min(90%,1150px);margin:24px auto}h1,h2{font:700 clamp(28px,3vw,42px)/1.14 Georgia,serif;margin:0}h2{font-size:clamp(28px,2.7vw,37px)}
a{color:#175248;text-underline-offset:3px}p{margin:7px 0;color:#685537}
nav,.switch,.downloads,footer{display:flex;align-items:center;flex-wrap:wrap;gap:8px 18px}
nav{margin:18px 0 16px;border-bottom:1px solid #ccbfa6}
nav a{text-decoration:none;line-height:2.6;font-weight:650;border-bottom:3px solid transparent}
nav [aria-current]{color:#8e4a0b;border-bottom-color:#b87829}
label{cursor:pointer;display:flex;align-items:center;gap:7px}
input{width:17px;height:17px;accent-color:#1e5749;margin:0}
article{display:grid;grid-template-columns: minmax(0,1fr) clamp(280px,28vw,360px);gap:clamp(20px,4vw,50px);margin-top:16px}
[hidden],.noink .ink,.norim .rim,.nogrid .grid{display:none}
.heat .stretch{display:inline!important}.heat .key{display:flex}.key{display:none;align-items:center;gap:8px 14px;flex-wrap:wrap;font-size:13px;margin:12px 0}.key span{padding:1px 9px;border-left:7px solid var(--t);background:#fffaf0}
.picture{background:#202c2b;display:grid;place-items:center;align-self:start;overflow:hidden;border-radius:8px}
.picture svg{width:100%;height:auto;max-height:min(75vh,820px);display:block}
.counter{color:#a56323;font:700 13px system-ui;letter-spacing:2px;margin:6px 0 14px}
.spec{font-variant-numeric:tabular-nums}dl{margin:18px 0}
dl div{display:flex;justify-content:space-between;gap:6px;padding:8px 0;border-bottom:1px solid #dcd0b8}dd{font-variant-numeric:tabular-nums;margin:0;font-weight:650;color:#174437}
.downloads{font-size:14px;margin:18px 0}footer{margin-top:24px;border-top:1px solid #d1c4ab;padding:18px 0;font-size:14px}
footer p{max-width:84ch;flex-basis:100%}
@media(max-width:740px){article{display:block}nav{gap:4px 14px}nav a{font-size:14px;line-height:2}.counter{margin:18px 0 6px}.switch{font-size:14px;gap:6px 12px}}
</style></head>
<body>
<header><b>The Lootkeeper · ${spec.name}</b><span>R6 &nbsp; / &nbsp; ${dec(sum)} △ &nbsp; / &nbsp; ${count} UV-островов</span></header>
<main>
<h1>Развёртки · ${spec.name}</h1>
<p>Зелёные линии показывают границы островов, светлые — рёбра треугольников.</p>
<nav aria-label="Выбор карты">${records.map(r=>'<a href="#'+r.tex+'">'+labels[r.tex]+'</a>').join('')}</nav>
<div class="switch">
<label><input type="checkbox" checked value="ink">Текстура</label>
<label><input type="checkbox" checked value="rim">Границы UV</label>
<label><input type="checkbox" checked value="grid">Треугольники</label>
<label><input type="checkbox" value="heat">Растяжение</label>
</div>
<div class="key"><strong>Разница масштабов по двум осям</strong><span style="--t:#2084c6">До 2×</span><span style="--t:#ffb74b">2–4×</span><span style="--t:#ff3e42">От 4×</span>
</div>
${results.map(panel).join('\n')}
<footer>
<a href="report.json">Подробный отчёт JSON</a>
<p>Отступы указаны в пикселях исходной карты по ближайшим точкам. Плотность рассчитана по общей площади поверхности. Учитываются пересечения треугольников на карте, открытые рёбра, ориентация граней и UV, вырожденные треугольники и выход за границы UV. Режим «Растяжение» показывает, насколько различаются наибольший и наименьший масштабы переноса рисунка на каждой грани.</p>
</footer></main>
<script>
const nav=[...document.querySelectorAll('nav a')],pages=[...document.querySelectorAll('article')];
function display(){
 const i=Math.max(0,nav.findIndex(a=>a.hash===location.hash));
 pages.forEach((p,j)=>{p.hidden=i!==j;if(i===j)nav[j].setAttribute('aria-current','page');else nav[j].removeAttribute('aria-current')})
}
for(const a of nav)a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();history.replaceState(null,'',a.hash);display()});
for(const el of document.querySelectorAll('input'))el.oninput=()=>el.value==='heat'?document.body.classList.toggle('heat',el.checked):document.body.classList.toggle('no'+el.value,!el.checked);
window.addEventListener('hashchange',display);display();
</script>
</body></html>\n`);
