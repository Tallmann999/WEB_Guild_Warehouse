const fs=require('fs'),p=require('path');
process.chdir(p.dirname(__dirname));
const roster=require('./cast.json');
function card({id,name,role,art}) {
 const ref=id==='Thorn',d=ref?'../ThornR6/V2':id,stem=id+'_R6'+(ref?'_v2':'');
 const {triangles}=JSON.parse(fs.readFileSync(d+'/LOD.json','utf8'));
 const files=[['4 вида','index.html#quad'],['UV','UV/index.html'],['GLB',stem+'.glb'],['Blender',stem+'.blend'],['Studio',stem+'.rbxlx']];
 const links=files.map(([n,path])=>{
   if(!fs.existsSync(d+'/'+path.split('#')[0]))throw Error(d+'/'+path);
   return '<a href="'+d+'/'+path+'">'+n+'</a>'
 }).join('');
 return '<article><a class="open" href="'+d+'/index.html"><div class="meta"><span>'+(ref?'✦ Эталон V2':Number(art.split('-')[0])<=5?'Авантюрист':'Заказчик')+'</span><span>'+triangles.toLocaleString('ru')+' треуг.</span></div><img alt="" src="'+d+'/Preview.webp"><div class="label"><div><h2>'+name+'</h2><p>'+role+'</p></div><b aria-hidden="true">↗</b></div></a><footer>'+links+'</footer></article>'
}
const html=`<!doctype html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Гости лавки · The Lootkeeper</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#e9dfc8;color:#30251a;font:14px "Segoe UI",sans-serif}a{color:inherit;text-decoration:none}
header{background:#123a34;color:#fff4d9;border-bottom:3px solid #bd8f48}
nav,main{max-width:1370px;width:95%;margin:auto}
nav,footer,.meta,.label{display:flex;align-items:center;justify-content:space-between}
nav{height:60px}strong{font: bold 21px Georgia}strong i{color:#efc575;margin-right:8px}nav a:hover,aside a:hover{text-decoration:underline}
main{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;padding:20px 0}
article,aside{border-radius:11px;overflow:hidden;border:1px solid #cdb993;background:radial-gradient(ellipse at center,#fbf6e8,#f5edda);box-shadow:0 4px 11px #603c140e}
aside{background:radial-gradient(ellipse at top left,#23564a,#0f302b);color:#fff7e2;display:flex;flex-direction:column;justify-content:center;align-items:start;padding:clamp(18px,2.4vw,36px);position:relative}
aside:after{content:'';position:absolute;inset:8px;border:1px solid #dcb77166;border-radius:6px;pointer-events:none}
aside svg{color:#ecc980;width:62px}h1,h2,p{margin:0}h1,h2{font-family:Georgia}h1{font-size:clamp(32px,3.8vw,60px);line-height:1;margin:18px 0}aside p{line-height:1.55;color:#ebdfbd;font-size:15px}aside a{margin-top:22px;color:#edca84;font-weight:600}
.open{display:block;padding:13px 15px 11px}.open:hover b,.open:focus b{color:#fff4d9;background:#18443b}
.meta{color:#786246;font-size:12px}.meta span:first-child{letter-spacing:.09em;text-transform:uppercase;font-size:10px;font-weight:bold}
img{display:block;width:100%;height:clamp(218px,29vh,315px);margin:7px auto;object-fit:contain;mask-image:linear-gradient(to bottom,transparent,#000 3%,#000 95%,transparent),linear-gradient(to right,transparent,#000 5%,#000 95%,transparent);mask-composite:intersect;transition:transform .24s}
@media(prefers-reduced-motion:no-preference){.open:hover img{transform:translateY(-3px) scale(1.02)}}
h2{font-size:26px}.label p{color:#725e44;font-size:13px}.label b{border-radius:50%;border:1px solid #baa47c;font:20px/33px Georgia;text-align:center;width:35px;color:#17463e;flex:none}
footer{padding:0 11px;background:#fff9ec;border-top:1px solid #dfcfb2;color:#24564e;font-size:12px;font-weight:600}footer a{padding:12px 4px}footer a:hover{text-decoration:underline}
@media(max-width:1050px){main{grid-template-columns:repeat(3,1fr)}}@media(max-width:790px){main{grid-template-columns:repeat(2,1fr);gap:10px}}@media(max-width:530px){main{grid-template-columns:1fr;width:91%}aside{padding:24px}aside svg{display:none}aside h1{margin-top:0}strong{font-size:16px}nav{width:91%;font-size:12px}img{height:290px}}
</style></head>
<body><header><nav><strong><i>✧</i>The Lootkeeper</strong><a href="../Visitors2D/index.html">Эскизы героев ↗</a></nav></header>
<main><aside><svg viewBox="0 0 64 48" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 24Q32-4 61 24Q32 52 3 24ZM32 9C20 16 20 32 32 39C44 32 44 16 32 9ZM32 1v5M32 42v5M11 7l4 4M53 7l-4 4"/><path d="M32 16l4 8-4 8-4-8z" fill="currentColor"/></svg><h1>Гости лавки</h1><p>Пять авантюристов и два заказчика на базе R6. Выберите героя, чтобы увидеть его в движении и примерить снаряжение.</p><a href="../ThornR6/V2/index.html">Открыть Торна →</a></aside>${['Thorn','Gaston','Hald','Rowan','Bran','Mirra','Finn'].map(id=>card(roster.find(m=>m.id===id))).join('\n')}</main></body></html>`;
fs.writeFileSync('index.html',html);