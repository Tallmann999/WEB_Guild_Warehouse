const fs=require('node:fs'),path=require('node:path');
const cast=require('./cast.json'), ref=path.resolve(__dirname,'../../ThornR6/V2'),dir=id=>id==='Thorn'?ref:path.resolve(__dirname,'..',id);
async function build(spec){
const {id,name,art,role,labels:names}=spec,root=dir(id),read=(p,encoding='utf8')=>fs.readFileSync(path.resolve(root,p),encoding);
const parts=JSON.parse(read('Parts.json')),motion=JSON.parse(read('Motion.json'));
const tris=parts.reduce((s,p)=>s+p.tri.length,0);
if(tris>1500||motion.Walk.length!==31||parts.some(p=>p.uv.length!==p.tri.length*6))throw Error('Incorrect R6 bake');
const sharp=require('sharp'),maps={};
for(const key of new Set(parts.map(p=>p.tex))){
 const data=await sharp(path.join(root,key+'.png')).webp({quality:92,effort:5}).toBuffer();
 maps[key]='data:image/webp;base64,'+data.toString('base64');
}
const icons={
 camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 reset:'M4 10a8.6 8.6 0 1 1 1 7 M4 4v6h6',
 full:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
 frame:'M5 10V5h5 M14 5h5v5 M19 14v5h-5 M10 19H5v-5 M9 12h6 M12 9v6',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 split:'M3 4h18v16H3z M12 2v20 M6 16l2-3 2 3 M16 8h2 M16 12h2 M16 16h2',
 spin:'M7 17c-3-1-5-2.6-5-4.8C2 9.4 6.4 7 12 7s10 2.4 10 5.2-4.4 5.2-10 5.2 M15 14l-3.5 3.5L15 21 M12 3v8',
 expand:'M16 3h5v5 M8 21H3v-5 M21 3l-7 7 M3 21l7-7',
 close:'M5 5l14 14M19 5L5 19',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
 minus:'M5 12h14', plus:'M5 12h14 M12 5v14',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0 M16 16l5 5 M7 10.5h7 M10.5 7v7',
 options:'M3 7h8m4 0h6M3 17h3m4 0h11 M15 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M10 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 Wolf:'M3 3l6 4h6l6-4-1.6 7 1.6 5-4.4-.7L14 20l-2 1-2-1-2.6-5.7L3 15l1.6-5z M7 10l2.5 2 M17 10l-2.5 2 M10.5 17h3L12 19z',
 Bag:'M8.5 7 6.7 3c1.8-1 3.5 1 5.3 0s3.7 1 5.4 0L15 7 M8 7h8 M9 8C7 9 2 15 4 19c1 3 15 3 16 0 2-4-3-10-5-11 M14 7l4 4m-5-3 1 4',
 Cape:'M8 5a4 3 0 0 1 8 0l3 2c-1 3 .6 9 3 13-3-1-5 2-10 1-5 1-7-2-10-1C4 16 6 10 5 7z M8 5l4 4 4-4 M10 11l-2 7m6-7 2 7',
 Belt:'M2 7h20v7H2z M9 6h6v9H9z M12 10.5h4 M4 14v4l2 2h2l2-2v-3 M18 10h1 M5 10h1',
 Hair:'M5 9c-2-4 1-7 4-6q4-3 7 0 5 0 3 6l-3-3-3 2-5-2z M5 10c0 3 2 4 4 3q3-3 6 0c2 1 4 0 4-3v5l-3 4-4 3-4-3-3-4z M10 16h4',
 play:'M7 4l13 8L7 20z',pause:'M8 5v14M16 5v14',
 wire:'M12 2 2.8 7.5v9L12 22l9.2-5.5v-9z M3 7.5l18 9M3 16.5l18-9M12 2v20',
 cube:'M12 2 2.8 7.5v9L12 22l9.2-5.5v-9z M3 7.5l9 5 9-5 M12 12.5V22',
 save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 mouse:'M5 9a7 7 0 1 1 14 0v6a7 7 0 1 1-14 0z M12 6v4'
};
const src=f=>read(path.join(__dirname,f));
let page=src('viewer.html')
 .replace('<svg class="sigil"', '<a title="Все гости" aria-label="Все гости" style="color:inherit;display:flex" href="'+(id==='Thorn'?'../../VisitorsR6':'..')+'/index.html"><svg class="sigil"')
 .replace('</svg><select id="visitor"', '</svg></a><select id="visitor"')
 .replaceAll('Торн',name).replace('Охотник на чудовищ',role).replace('@@TYPE@@',Number(art.split('-')[0])<=5?'АВАНТЮРИСТ':'ЗАКАЗЧИК')
 .replace('@@GUESTS@@',()=>cast.map(m=>'<option value="'+path.relative(root,dir(m.id)).replaceAll('\\','/')+(m.id===id?'index.html" selected':'/index.html"')+'>'+m.name+'</option>').join(''))
 .replace(/@@(Hair|Wolf|Bag|Cape|Belt)@@/g,(_,k)=>names[k])
 .replace('/*STYLES*/',()=>src('styles.css'))
 .replace('/*APP*/',()=>src('app.js'))
 .replace('@@LAYERS@@',()=>Object.entries(names).map(([id,label])=>
 '<div class="row"><button class="layer" aria-pressed="true" data-layer="'+id+'">@'+id+'@<span>'+label+'</span><i></i></button><button class="focus" data-focus="'+id+'" title="Приблизить — '+label.toLowerCase()+'" aria-label="Приблизить — '+label.toLowerCase()+'">@search@</button></div>').join(''))
 .replace(/@([a-zA-Z]+)@/g,(token,id)=>icons[id]?'<svg aria-hidden="true" viewBox="0 0 24 24" class="i-'+id+'"><path d="'+icons[id]+'"/></svg>':token)
 .replace('/*LICENSE*/',()=>read(path.join(ref,'Source/vendor/LICENSE')))
 .replace('/*MAPS*/',()=>JSON.stringify(maps))
 .replace('/*BAKE*/',()=>JSON.stringify({parts,frames:motion.Walk,idle:motion.CarryIdle,id,labels:names}))
 .replace(/@@b64\(([^)]+)\)@@/g,(_,p)=>read(path.join(ref,p.replace('03-Thorn',art)),'base64'));
if(page.includes('@@')||page.includes('/*APP*/'))throw Error('Missing asset');
fs.writeFileSync(path.join(root,'index.html'),page);
console.log({id,tris,parts:parts.length,frames:motion.Walk.length,bytes:Buffer.byteLength(page)});

}
(async()=>{for(const m of cast)if(!process.argv[2]||process.argv.slice(2).includes(m.id))await build(m)})().catch(e=>{console.error(e);process.exitCode=1});
