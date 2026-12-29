const fs=require('node:fs')
const photos=[1,2,3].flatMap(n=>['front','plan','inside'].map(v=>n+'-'+v))
const src=photos.map(n=>'data:image/png;base64,'+fs.readFileSync('Stages/'+n+'.png').toString('base64'))
let page=fs.readFileSync('page.html','utf8').replace(/<header>.*?<\/header>/s,`<header><h1>Дом гильдии</h1><section id="phase"><button>I · Наследство</button><button>II · Ремонт</button><button>III · Гильдия</button></section><section id="scene"><button>Фасад</button><button>Сверху</button><button>С порога</button></section></header>`)
.replace('План лавки','Три этапа лавки')
.replace('</style>',`section{display:flex;gap:4px}section button[aria-pressed=true]{color:#102a29;background:#f6cb83}#scene button[aria-pressed=true]{background:#b4e3d8}button:hover{border-color:#f6cb83}#save{margin-left:12px}nav{padding:7px}footer{min-height:32px}@media(max-width:850px){h1{display:none}header{gap:6px;padding:5px}nav{gap:4px}button{padding:7px 6px}#save{margin-left:0}}@media(max-height:520px){footer{display:none}button{padding:4px 6px;font-size:12px}}</style>`)
.replace('</nav>','<button id="save">Скачать PNG</button></nav>')
.replace("idx=scene.selectedIndex;const strip=idx>0&&idx<6;row=strip?phase.selectedIndex:0;phase.hidden=!strip;path=null;key='shop-plan-v1-'+idx+'-'+row",`const strip=false;path=null;key='guild-upgrades-'+names[idx]`)
.replace(/img=new Image\(\);img.onload=.*?\n/, `const shot=img=new Image();shot.onload=()=>{if(img!==shot)return;c.width=img.width;c.height=img.height;resize();draw();c.dataset.view=names[idx]};shot.src=sources[idx]\n`)
.replace(/\$\('#info'\).textContent=.*?\n/, `$('#info').textContent=['Дедова лавка до уборки. Повреждённые полки слева, рабочий стол справа.','После ремонта. Стены расчищены, окно восстановлено, стол и ящики на прежних местах.','Зал гильдии. Слева появился книжный уголок, рабочая зона не изменилась.'][Math.floor(idx/3)]\n`)
.replace(/scene.onchange=[\s\S]*?window.onhashchange=follow;follow\(\)/,`
const names=${JSON.stringify(photos)}
function follow(){
 idx=names.indexOf(location.hash.slice(1));if(idx<0)idx=3
 for(let [group,n] of [[phase,Math.floor(idx/3)],[scene,idx%3]])[...group.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===n))
 load()
}
function choose(s,v){location.hash=names[3*((s+3)%3)+(v+3)%3]}
for(let [n,b] of [...phase.children].entries())b.onclick=()=>choose(n,idx%3)
for(let [n,b] of [...scene.children].entries())b.onclick=()=>choose(Math.floor(idx/3),n)
window.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')choose(Math.floor(idx/3)+(e.key==='ArrowRight'?1:-1),idx%3)}
window.onhashchange=follow;follow()`)
.replace('IMAGES',()=>JSON.stringify(src))
fs.writeFileSync('Stages.html',page)
fs.writeFileSync('stage-preview.cjs',fs.readFileSync('preview.cjs','utf8').replaceAll('48328','48330').replaceAll('Plan.html','Stages.html'))
