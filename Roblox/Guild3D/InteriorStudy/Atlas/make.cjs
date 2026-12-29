const fs=require('fs'),sharp=require('sharp'),JSZip=require('jszip')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8').trim(),save=(f,s)=>fs.writeFileSync(f,s)
const materials={
O:['56382b','Старый дуб','0.78','0','Серое волокно, светлые щепы, пыль в пазах. Шов по нижнему ребру.'],
W:['99582f','Медовый дуб','0.49','0','Доски вдоль длинной оси. Торцевые кольца отдельно, мягкая фаска 0,025.'],
T:['143a3d','Сукно и эмаль','0.86 / 0.41','0','На ткани мелкий ромб, на панно гладкая краска. Охристая нить без металличности.'],
B:['ca902f','Латунь','0.34','0.90','Тонкие риски вдоль канта, в углублениях коричневая патина. Для вышивки только оттенок.'],
H:['684028','Кожа и тёплая охра','0.61','0','Светлая кромка кожи и мелкая пора. На грибе гладкий верх с шероховатостью 0,38.'],
L:['c69e6e','Лён и бечёвка','0.88','0','Чередование нитей малоконтрастное. Стежки прятать на сгибах и снизу.'],
P:['efc790','Бумага и светлые детали','0.77','0','Затемнить кромку пергамента. Для воска тёплая слоновая кость и шероховатость 0,53.'],
F:['4f4944','Кованый металл','0.45','0.83','Тёмный оксид на петлях. У лезвия светлая сталь, риски к острию и шероховатость 0,26.'],
J:['5994a4','Стекло и самоцвет','0.19','0','Цвет меняется по наполнению. Стекло окна одним прозрачным слоем, самоцвет непрозрачный с рисованными гранями.'],
R:['ac3823','Сургуч','0.39','0','Тёмный красный центр, бугристый край, тонкая сетка трещинок под оттиском.'],
G:['78822c','Растения и природные тона','0.73','0','Листья от оливы до лайма. Сухие травы охристые. У канарейки жёлтый #F1B632 и мягкое перо.'],
C:['ad704c','Обожжённая глина','0.76','0','Светлый сухой скол, зернистая стенка, более тёмные основание и внутренняя полость.'],
S:['98857a','Тёплый камень','0.8','0','Крупные плоскости, лёгкая пористость, шов темнее плиты. Мох на уличных швах.'],
M:['dbb99c','Известь и кладка','0.89','0','Тёплое зерно без крупных пятен. В сколе кирпич #984F38 и серый раствор.'],
D:['414e65','Синий сланец','0.64','0','Верх матовый, на обломе светлее. По плиткам менять яркость в пределах 6%.']}
const pics={},cards=[],arc=new JSZip()
let spec=read('guide.md')+'\n\n## Палитра и материалы\n\nЦвета подбора. После HEX указаны шероховатость и металличность.\n\n'
for(let m of Object.values(materials))spec+=m[1]+' · #'+m[0]+' · '+m[2]+' / '+m[3]+'. '+m[4]+'\n\n'
const samples='Контрольные пробы sRGB по кадрам с порога. Среднее 11×11 пикселей с освещением, начало координат слева сверху. В порядке I, II, III. Балка (925,107) #583C2F / #814721 / #A35627. Кромка стойки (858,553) #BA8563 / #BA8051 / #C5814F. Панель стойки (799,612) #333735 / #854B24 / #193130. Физические параметры выше подобраны для пробной сборки и не извлекались из изображения.'
spec+=samples+'\n\n## Ведомость элементов\n\n'
const stages=['Наследство','После ремонта','Дом гильдии']
for(let [n,title] of stages.entries()){
 let k=n+1
 for(let [i,[name,pic,tip]] of [
 ['Четыре стороны',[24,25,23][n],['Слева одно окно, справа доски. Два повреждения переднего ската и вымпел с оборванным краем.','Слева две арки, справа раскрытые ставни. Граница пристройки читается по новой стойке.','Исходный лист готового дома. Три витрины, галерея, слуховые окна. На обороте требуется согласовать проём.'][n]],
 ['Фасад и сад',k+'-front','Основной силуэт, положение входа и внешний вид участка.'],
 ['План сверху',k+'-plan','Главный ориентир для расстановки. Две поверхности под 90°. Справа стеллаж с двумя уровнями по четыре ящика.'],
 ['С порога',k+'-inside','Главный ориентир для высот, освещения и рабочих предметов.'],
 ['Четыре стены',50+n,'Дополнительные ракурсы для обсуждения. Проёмы сверять с основным фасадом, мебель и декор с планом.']
 ].entries())cards.push({id:'h'+k+'-'+i,title:name,group:'Дома',stage:''+k,pic,tip,kind:i===0||i===4?4:1,tag:i>0&&i<4?'Эталон':n===2&&i===0?'Исходный лист':'Эскиз'})
}
for(let n of [55,56])cards.push({id:'seq'+n,title:n===55?'Уборка и ремонт':'Оформление зала',pic:n,stage:n===55?'12':'23',group:'Переходы',tip:n===55?'Четыре активные секунды и две секунды рассвета. Сначала мусор и окно, затем обшивка, стойка и свет.':'Предложено 4,8 с. После корпуса появляется библиотека, следом кресла, знамёна и канарейка.',kind:4,tag:'Раскадровка'})
let pic,group,r
for(let line of read('objects.txt').split(/\r?\n/)){
 if(!line)continue
 let a=line.split('|')
 if(a.length===2){pic=+a[0];group=a[1];r=0;continue}
 if(a.length!==7)throw Error(line)
 let [title,stage,size,m,slot,tip,action]=a,id=pic+'-'+(++r)
 cards.push({id,title,group,stage,pic,row:r-1,size,m:m.split(' '),slot,tip,action,kind:12,tag:'Деталь'})
 spec+='### '+id+' · '+title+'\n\n'+'Лист sheets/'+pic+'.png, ряд '+r+' сверху. Этапы '+stage.split('').join(', ')+'. Габарит '+size+' studs. Узел '+slot+'. Материалы — '+m.split(' ').map(c=>materials[c][1]).join(', ')+'.\n\n'+tip+' '+action+'\n\n'
}
if(cards.length!==95)throw Error(cards.length)
const split=(a,b,f)=>[0,...Array.from({length:b-1},(_,i)=>{let best=1e9,at;for(let p=Math.floor(a*(i+1)/b-a/b*.27);p<a*(i+1)/b+a/b*.27;p++){let cost=f(p)+Math.abs(p-a*(i+1)/b)*0.065;if(cost<best){best=cost;at=p}}return at}),a]
;(async()=>{
let all=[...new Set(cards.map(c=>c.pic))]
for(let pic of all){
 let p=typeof pic==='number'?'sheets/'+pic+'.png':'Stages/'+pic+'.png',buf=fs.readFileSync(p.startsWith('Stages')?'../'+p:p)
 arc.file(p,buf)
 let {data,info:{width:w,height:h}}=await sharp(buf).greyscale().raw().toBuffer({resolveWithObject:true})
 let img=pics[pic]={w,h,src:'data:image/webp;base64,'+(await sharp(buf).webp({quality:93}).toBuffer()).toString('base64')}
 if(cards.find(c=>c.pic===pic).kind===12){
 let ys=split(h,3,y=>{let s=0;for(let x=0;x<w;x+=2)s+=data[y*w+x]<204;return s})
 for(let c of cards.filter(c=>c.pic===pic)){
 let a=ys[c.row],b=ys[c.row+1],xs=split(w,4,x=>{let s=0;for(let y=a;y<b;y++)s+=data[y*w+x]<204;return s})
 c.rect=[0,a,w,b-a];c.cells=xs.slice(0,4).map((x,i)=>[x,a,xs[i+1]-x,b-a])
 }
 }else if(cards.find(c=>c.pic===pic).kind===4){
 let y=pic===25?478:pic===24?491:h/2
 let c=cards.find(c=>c.pic===pic)
 c.cells=[[0,0,w/2,y],[w/2,0,w/2,y],[0,y,w/2,h-y],[w/2,y,w/2,h-y]]
 }
}
save('ТЗ.md',spec)
let data={stages,materials,cards,pics,guide:read('guide.md'),samples}
let html=read('layout.html').replace('/*DATA*/',()=>JSON.stringify(data))
save('Дом.html',html)
arc.file('Дом.html',html);arc.file('ТЗ.md','\ufeff'+spec);arc.file('Ведомость.json',JSON.stringify({cards,materials},null,2))
await new Promise((ok,fail)=>arc.generateNodeStream({streamFiles:true}).pipe(fs.createWriteStream('Guild-Art.zip')).on('finish',ok).on('error',fail))
console.log(cards.length,all.length,html.length)
})()
