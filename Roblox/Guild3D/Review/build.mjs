import {execFileSync} from 'node:child_process'
import collection from './collections.cjs'
import fs from 'node:fs'
import {createRequire} from 'node:module'
import {deflateSync} from 'node:zlib'
import {models,generate} from '../src/scene.mjs'
import {names,items} from '../src/catalog.mjs'
const sharp=createRequire(import.meta.url)('sharp'),read=p=>fs.readFileSync(p,'utf8'),pack=v=>deflateSync(JSON.stringify(v)).toString('base64')
const {world,stock,cast,props}=models(),catalog=[],files={},assets={},imgs={},thumbs={},todo=new Map()
function art(f,label,source=f){
 if(!files[f]){
  if(!Buffer.isBuffer(source)&&!fs.existsSync(source))throw Error(f)
  files[f]='p'+Object.keys(files).length
  todo.set(source,files[f])
 }
 return {id:files[f],label}
}
const frame=n=>art('../../Roblox-реализм/images/'+String(n).padStart(2,'0')+'.png','Сцена '+String(n).padStart(2,'0'))
const locate=(q,n)=>q.children&&q.name===n?q:q.children?.map(x=>locate(x,n)).find(Boolean)
function scene(q){if(typeof q==='string')q=locate(world,q)||locate(props,q)||locate(cast,q);if(!q)throw Error('missing');return q}
const group=children=>({x:0,y:0,z:0,rx:0,ry:0,rz:0,name:'group',children})
const part=(parent,ids,filter=()=>true)=>group(scene(parent).children.filter(x=>ids.split(' ').includes(x.name)&&filter(x)))
function row(id,title,cat,ref,model,desc='',opts={}){
 if(catalog.some(a=>a.id===id))throw Error(id)
 const pics=(Array.isArray(ref)?ref:ref?[ref]:[]).map(r=>typeof r==='number'?frame(r):r)
 const rec={id,title,cat,pics,desc,kind:model?'Сцена':'Нет модели',...opts}
 if(model)assets[id]=pack(scene(model))
 catalog.push(rec);return rec
}
const home='Лавка',hall='Интерьер',box='Хранение',prop='Реквизит',land='Долина',tower='Башня',npc='Персонажи',vis='GuildCast'
const h=art('Lodge-four.png','4 ракурса'),house=scene('Lodge'),indoor=scene('Interior')
function stage(i){return group([house,{...indoor,children:indoor.children.filter(o=>!(/^(Repaired)$/.test(o.name)&&i<1||/^(Renowned|Stock|Perch|Books)/.test(o.name)&&i<2))},...(i===0?[scene('Disrepair')]:[])])}
const lodgeSpec=JSON.parse(fs.readFileSync('../LodgeStudy/quality.json','utf8'))
row('house-v2','Дом гильдии',home,[h,1,3],null,'Новая модель · Арочный вход, витрины и крытая выдача. Снимите крышу, чтобы рассмотреть зал.',{roofStart:lodgeSpec.roofStart,sheet:true,kind:'GLB',format:'glb',uv:true,file:'LodgeStudy/Lodge.glb',uvPic:art('../LodgeStudy/Lodge-UV.png','UV').id})
assets['house-v2']=fs.readFileSync('../LodgeStudy/Lodge.glb').toString('base64')
row('house','Дом · прежняя версия',home,[h,1,3],stage(2),'Уровень III · Задний и боковые фасады на листе — художественная версия.',{sheet:true})
row('house1','Дом до ремонта',home,[1,3],stage(0),'Уровень I · Пыль и заколоченные окна.')
row('house2','Дом после уборки',home,[1,3],stage(1),'Уровень II · Знамёна и латунные накладки.')
function rows(c,lines){for(let line of lines.trim().split('\n')){let [id,title,n,txt]=line.split('|');row(id,title,c,n.split(',').map(Number),scene(id),txt)}}
rows(home,`Lodge|Фасад и стены|1,3|Корпус без мебели
Porch|Окно выдачи|9,1
WestOwl|Западная сова|2,1
EastOwl|Восточная сова|1,2
Window|Арочное окно|1
Conservatory|Стеклянная галерея|3
Door|Створка двери|1
SideRoof|Боковой скат|1
Pitch|Кровля зала|1,3
Disrepair|Заколоченные окна|1
Repaired|Отделка после ремонта|3
Renowned|Отделка гильдии|3`)
row('sign','Подвесная вывеска',home,1,part(house,'Signarm Sign Chain Lid Star Pupil',x=>x.z>19&&x.x<0))
row('steps','Крыльцо',home,1,part(house,'Steps'))
row('chimney','Каминная труба',home,1,part(house,'Chimney Cornice Chimneypot'))
rows(hall,`Interior|Торговый зал|3,8
Reception|Прилавок|3,4
Workbench|Стол сортировки|5,3
Appraisal|Стол оценки|7
Bindery|Упаковочный стол|8
Books0|Книжный стеллаж|3,6
Perch|Стол с клеткой|4
Songbird|Канарейка|4
PairRune|Руны заказов|5
Crest|Герб гильдии|3
DeskGold|Окантовка стола|5`)
row('stairs','Лестница на галерею',hall,3,null,'На общем макете зала. Отдельной модели в сцене нет.')
rows(box,`Archive|Шкаф артефактов|6
Stock0|Стеллаж с сундуками|3
Rack|Полка сортировки|5,3|В действующей сцене четыре ящика.
Bin0|Трофеи и еда|5|Общий ящик в рабочей версии.
Bin1|Корзина растений|5
Bin2|Ящик минералов|5
Bin3|Ящик снаряжения|5`)
for(const [id,title,n] of [['Vault','Большой сундук',3],['Bin4','Пятый ящик · хлеб',5],['Packing','Стол сборки',8],...items.slice(84).map((a,i)=>['I'+(84+i),a.name,[5,5,0,5,0,6,7,6,6,6,10,10][i]])]){
 const is=id[0]==='I',num=+id.slice(1)
 row(id,title,is?(num>93?tower:num>88?'Артефакты':'Дополнения'):id==='Packing'?hall:box,n,null,'Отдельный экспорт из dist/models.',{kind:'GLB',format:'glb',file:'dist/models/'+id+'.glb',uv:false})
 assets[id]=fs.readFileSync('../dist/models/'+id+'.glb').toString('base64')
}
row('basket','Плетёная корзина с ручками',box,5,null,'Вариант из макета для растений.')
row('fang','Резной сундук для клыков',box,5,null,'Отдельное хранение трофеев по макету.')
row('stockChest','Сундук с полки',box,3,group(scene('Stock0').children.slice(6,14)))
for(let i=1;i<=5;i++){
 row('Drawer'+i,'Ящик шкафа № '+i,box,6,'Drawer'+i)
 row('Relic'+i,items[88+i].name+' · витрина','Артефакты',6,'Relic'+i)
}
rows(prop,`Sack|Мешок добычи|4,9
Parcel|Посылка|8,9
Seal|Восковая печать|8
Stamp|Пресс|8
Pendant|Футляр и кулон|7
Locket|Медальон|6,7
Wagon|Телега|9,1
Wheel|Колесо телеги|9`)
for(let [id,name,parent,set,n] of [['lens','Лупа','Appraisal','Lens Optic Arm',7],['bell','Звонок','Reception','Bell Button',9],['ledger','Журнал','Reception','Ledger Page Line',3],['scales','Весы','Reception','Scales Foot Beam Chain Pan',3],['board','Доска объявлений','Porch','Office Application Pin',9],['books','Книги','Books0','Book Trim',6]])row(id,name,prop,n,part(parent,set))
for(let [id,t,n] of [['roll','Рулон бумаги',8],['jars','Банки с ингредиентами',8],['barrel','Бочка',9],['cart','Ручная тележка',8],['basketSauce','Корзина с соусом',0]])row(id,t,prop,n,null)
rows(tower,`CopperTower|Башня гильдии|2
GraniteOutcrop|Скала под башней|2
RoundKeep|Основание башни|2
ObservatoryEntrance|Вход в обсерваторию|2
ArcadedObservatory|Обсерватория|10,2
Banner|Знамя башни|2
RoundArch|Каменная арка|10
Balustrade|Ограждение башни|2
Expedition|Карта охоты|10
Armillary|Армиллярная сфера|10
Slime|Слизень на карте|10
Boar|Кабан на карте|10`)
row('scope','Подзорная труба',tower,10,null)
rows(land,`Terraces|Берега и террасы|2
Roads|Дорожная сеть|2
Forecourt|Площадь у входа|1
StarWay|Тропа к башне|2
TownWay|Дорога в город|2
MarketLane|Рыночная улица|9
GardenLane|Садовая дорожка|1
Wayfinder|Указатель|2
Waylight|Фонарь у дороги|2
Lamp|Подвесной фонарь|1
SplitRail|Изгородь|2
River|Река и мост|2
StoneBridge|Каменный мост|2
SnowPeaks|Снежные горы|2
HighCourt|Королевский замок|1,2
BorderFort|Пограничная крепость|2
SilverFalls|Водопад|2
HamletHouse|Дом в деревне|2
Woods|Лес|2
AppleTree|Яблоня|1
Spruce|Ель|2
ForestLine|Дальние деревья|2
Wildflowers|Полевые цветы|2`)
row('world','Долина целиком',land,[2,1],world,'Общая сборка сцены с деталями всех уровней.')
row('sky','Небо и облака',land,2,null,'Освещение и время суток задаёт движок.')

const sheets=fs.readdirSync('../../Visitors2D/Sheets').sort()
const sheet=i=>art('../../Visitors2D/Sheets/'+sheets[i],'4 ракурса')
for(let [i,[id,t]] of Object.entries(names).entries())row(id,t,npc,i<10?[sheet(i),...(id==='Torn'?[4]:[])]:{Borin:8,Grik:8,Keeper:3,Elf:9,Mage:10}[id],id,'Образ из сцены Guild3D.',{yaw:Math.PI,sheet:i<10})
row('quarter','Интендант короля',npc,sheet(10),null,'Лист персонажа из Visitors2D.',{sheet:true})
// The historic gallery uses the segmented Thorn viewer. R6 has its own gallery.
function originalThorn(name) {
 const file='../../Thorn3D/'+name
 if(fs.existsSync(file))return fs.readFileSync(file)
 const rev='1b9c57314535e603e4f9773b0fe28772a607d2ae'
 try{
  return execFileSync('git',['show',rev+':Roblox/Thorn3D/'+name],{maxBuffer:16*1024*1024,windowsHide:true})
 }catch(cause){
  throw new Error('Review needs the original Thorn sources. Use a full clone with Git history (git fetch --unshallow for shallow clones).',{cause})
 }
}
row('hunter','Торн · охотник',npc,[sheet(2),art('../../Thorn3D/Reference.png','Референс',originalThorn('Reference.png')),4],null,'Отдельная версия Thorn3D.',{sheet:true,kind:'GLB',format:'thorn',uv:true,file:'Thorn3D/Thorn.glb'})
const thorn=originalThorn('Thorn.html').toString('utf8')
assets.hunter=pack({parts:JSON.parse(thorn.split('for(const part of ')[1].split('){')[0]),image:thorn.split('data:image/png;base64,')[1].split("'")[0]})
const people=JSON.parse(read('../../GuildCast/Viewer.html').split('const people=')[1].split(', $=')[0])
for(let p of people){
 let a={Финн:sheet(4),Торн:sheet(2),Борин:8,Грик:8,Би:9}[p.name]
 row(p.id,p.name+' · '+p.id.slice(0,3),vis,a,null,p.role+' · Предпросмотр из GuildCast.',{sheet:!!a?.id,kind:'FBX',format:'cast',uv:true,file:p.id+'.fbx'})
 assets[p.id]=pack(p)
}
const categories=['Трофеи','Растения','Минералы','Снаряжение','Провизия']
for(let j of [24,3,19,...Array.from({length:84},(_,i)=>i).filter(i=>![24,3,19].includes(i))]) {
 const {cat,name}=items[j],id='item'+j,folder={24:'HelmetStudy/Helmet',3:'ScaleStudy/Scale'}[j]
 const pic={24:'HelmetStudy/Helmet-spherical.png',3:'proof/Lizard-Scales-4-Views.png',19:'DaggerStudy/Dagger-four.png'}[j]
 let pics=[...(pic?[art('../'+pic,'4 ракурса')]:[]),art('../mesh/originals/'+j+'.png','Карточка 2D')]
 let desc=({24:'Полый шлем со сферическим куполом.',3:'Чешуя из 26 отдельных пластин.',19:'Стальной кинжал с кольцом на рукояти.',65:'Для новой модели нужны округлые рога.'})[j]||(cat===1?'Без земли. У растений оставить корни.':'')
 const opts={num:j,sheet:!!pic,draft:true}
 if(folder){
  Object.assign(opts,{kind:'GLB',format:'glb',uv:true,file:folder+'.glb',uvPic:art('../'+folder+'-UV.png','UV').id})
  assets[id]=fs.readFileSync('../'+folder+'.glb').toString('base64')
 }
 const extra=collection.attach(j,pics.at(-1),assets,art)
 row(id,name,categories[cat],pics,null,desc,{...opts,...extra})
 assets[id+'_old']=pack(stock.children[j])
}
if(catalog.filter(o=>o.draft).length!==84)throw Error('cards')
for(const x of catalog)if(assets[x.id]&&!x.format&&JSON.parse((await import('node:zlib')).inflateSync(Buffer.from(assets[x.id],'base64'))).children.length===0)throw Error('empty '+x.id)
fs.writeFileSync('inventory.json',JSON.stringify(catalog,null,2))
const queue=[...todo]
await Promise.all(Array.from({length:4},async()=>{while(queue.length){
 const [p,id]=queue.shift()
 const pic=sharp(p)
 imgs[id]=(await pic.clone().resize(1950,1650,{fit:'inside',withoutEnlargement:true}).webp(p.includes('/UV/')?{lossless:true}:{quality:92}).toBuffer()).toString('base64')
 thumbs[id]=(await pic.resize(112,90,{fit:'cover',position:'centre'}).webp({quality:82}).toBuffer()).toString('base64')
}}))
const code=read('../vendor/three.module.min.js')
const data={catalog,assets,imgs,thumbs,engine:read('../vendor/three.core.min.js'),module:code,gen:generate.toString()}
fs.writeFileSync('resources.js','window.db='+JSON.stringify(data))
console.log('объекты',catalog.length,'модели',catalog.filter(x=>assets[x.id]).length,'листы',catalog.filter(x=>x.sheet).length,'без ориентиров',catalog.filter(x=>!x.pics.length).length)
console.log('снимки',todo.size,fs.statSync('resources.js').size)
