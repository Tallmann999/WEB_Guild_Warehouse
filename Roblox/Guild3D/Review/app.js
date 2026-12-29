;(async()=>{
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],{assets,catalog,imgs,thumbs}=db
const shapes={up:'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',down:'M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5',x:'M5 5l14 14M19 5 5 19',search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2 6 6 6',sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',list:'M3 5h18M3 12h18M3 19h18',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',picture:'M3 4h18v16H3zM3 17l6-6 4 4 3-3 5 5M16 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z',cube:'M12 2 2 7.5v10L12 23l10-5.5v-10zM2 7.5 12 13l10-5.5M12 13v10',expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',plus:'M4 12h16M12 4v16',minus:'M4 12h16',reset:'M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7',spin:'M16 6c9 2 9 10 0 12M9 6C0 8-1 16 10 18l-3-3m3 3-3 3M12 2v12',wire:'M12 2 2 7.5v10L12 23l10-5.5v-10zM2 7.5 12 13l10-5.5M12 13v10M12 2v11L2 17.5M12 13l10 4.5',note:'M5 4h14v12l-4 4H5zM8 9h8M8 13h5',del:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',redo:'M3 21l5-1L21 7l-4-4L4 16zM14 6l4 4',ok:'M3 12l6 6L21 5'}
const ico=n=>'<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+shapes[n]+'"/></svg></i>'
$$('[data-i]').forEach(x=>x.outerHTML=ico(x.dataset.i))
const title={del:'Удалить',redo:'Переделать',ok:'Готово'},picurl=k=>'data:image/webp;base64,'+imgs[k],text=(q,t)=>$(q).textContent=t
let toastId;function toast(t){text('#toast',t);clearTimeout(toastId);toastId=setTimeout(()=>text('#toast',''),2700)}
const key='guild-review-v1',net=location.protocol==='http:'&&['127.0.0.1','localhost'].includes(location.hostname)
let state={},online=false
try{state=JSON.parse(localStorage.getItem(key))||{}}catch{}
if(net)try{const res=await fetch('/decisions');if(res.ok){const remote=await res.json();if((remote.time||0)>=(state.time||0))state=remote;online=true}}catch{}
state.data??={}
let entries=state.data,queue=Promise.resolve()
function save(){
 state.time=Date.now();const body=JSON.stringify(state);let stored=false
 try{localStorage.setItem(key,body);stored=true}catch{}
 text('#save',stored?'Сохранено в браузере':'Экспортируйте решения')
 if(online){text('#save','Сохранение…');queue=queue.then(async()=>{try{const r=await fetch('/decisions',{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:body.length<30000});if(!r.ok)throw Error();text('#save','✓ Сохранено')}catch{toast('Файл недоступен. Экспортируйте решения.');text('#save','Проверьте экспорт')}})}
}
text('#save',online?'Локальная библиотека':'В этом браузере')
const data=o=>entries[o.id]||{},valid=o=>!!assets[o.id],complete=o=>!!(data(o).art&&data(o).mesh)
let selected=catalog.find(x=>x.id===location.hash.slice(1))||catalog[0],items=[],filter='',old=false,pic=0,mode=0
const cat=$('#category'),stock=$('#stock'),side=$('#side'),query=$('#query'),list=$('#list'),aside=$('aside')
const groups=[...new Set(catalog.map(o=>o.cat))]
groups.forEach(c=>cat.add(new Option(c+' · '+catalog.filter(o=>o.cat===c).length,c)))
if((selected.collection || (selected.draft && selected.sheet && selected.thumb)) && location.hash)cat.value=selected.cat
const fns={pair:o=>o.sheet&&valid(o),sheet:o=>o.sheet,noart:o=>!o.sheet,blank:o=>!o.pics.length,model:valid,missing:o=>!valid(o),glb:o=>!!o.format,scene:o=>o.kind==='Сцена',old:o=>o.draft,note:o=>!!data(o).note}
for(const [v,f] of Object.entries(fns)){let opt=[...stock.options].find(a=>a.value===v);if(v!=='note')opt.text+=' · '+catalog.filter(f).length}
const normal=s=>s.toLowerCase().replaceAll('ё','е')
function matches(o){
 let d=data(o),fields=side.value?[d[side.value]]:[d.art,d.mesh,...(filter!=='wait'&&d.draft?[d.draft]:[])]
 return (!filter||(filter==='wait'?fields.includes(undefined)||fields.includes(''):fields.includes(filter)))&&(!cat.value||cat.value===o.cat)&&(!stock.value||fns[stock.value](o))&&normal([o.title,o.cat,o.id,o.desc,o.num==null?'':String(o.num).padStart(2,'0'),d.note].join(' ')).includes(normal(query.value.trim()))
}
function status(o,s,label,yes){
 let f=data(o)[s];return '<span class="'+(f||(!yes?'miss':''))+'">'+(f?ico(f):'')+(yes?'':'Нет ')+label+'</span>'
}
function listing(scroll=false){
 const all=catalog.filter(matches);items=groups.flatMap(g=>all.filter(x=>x.cat===g))
 const done=catalog.filter(complete).length
 text('#total',done+' / '+catalog.length);$('.track div').style.width=done/catalog.length*100+'%';text('#count',items.length+' из '+catalog.length)
 let html=''
 for(let g of groups){
 const set=items.filter(o=>o.cat===g);if(!set.length)continue
 html+='<h4>'+g+'<span>'+set.length+'</span></h4>'
 for(let o of set){
 const im=o.thumb||o.pics[0]?.id
 html+='<button class="row '+(o===selected?'sel':'')+'" data-id="'+o.id+'"><div class="thumb '+(o.draft&&!o.sheet?'item':'')+'">'+(im?'<img loading="lazy" alt="" src="data:image/webp;base64,'+thumbs[im]+'">':ico('cube'))+'</div><div><b>'+o.title+'</b><div class="status">'+status(o,'art',o.sheet?'4 вида':o.draft?'2D':'Арт',o.pics.length)+' · '+status(o,'mesh','3D',valid(o))+(data(o).draft?' · '+status(o,'draft','Эскиз',true):'')+'</div></div>'+(o===selected?'<div class="arrow">'+ico('right')+'</div>':'')+'</button>'
 }}
 const top=list.scrollTop
 list.innerHTML=html||'<p>Ничего не найдено</p><button id="emptyReset">Сбросить фильтры</button>'
 list.scrollTop=top
 if(scroll)list.querySelector('.sel')?.scrollIntoView({block:'nearest'})
 const i=items.indexOf(selected)
 text('#pos',i<0?'Вне фильтра':(i+1)+' / '+items.length);$('#next').disabled=!items.length||i===items.length-1;$('#prev').disabled=i<=0
 $('#filter').classList.toggle('sel',!!(side.value||stock.value||!$('#extra').hidden))
 $$('#pills button').forEach(b=>b.classList.toggle('sel',filter===b.dataset.v))
}
function changeFilters(){listing(true);if(items.length&&!items.includes(selected))select(items[0],false)}
for(let el of [cat,side,stock,query])el.oninput=changeFilters
$('#filter').onclick=()=>{$('#extra').hidden=!$('#extra').hidden;listing()}
$('#clear').onclick=()=>{cat.value=side.value=stock.value=query.value=filter='';changeFilters()}
for(const [v,l] of Object.entries({'':'Все',wait:'Без оценки',...title})){
 let b=document.createElement('button');b.title=l;b.setAttribute('aria-label',l);b.dataset.v=v;b.innerHTML=title[v]?ico(v):l;b.onclick=()=>{filter=filter===v?'':v;changeFilters()};$('#pills').append(b)
}
$('#catalog').onclick=()=>aside.classList.add('open');$('#close').onclick=()=>aside.classList.remove('open')
list.onclick=e=>{let b=e.target.closest('button');if(b?.dataset.id)select(catalog.find(o=>o.id===b.dataset.id));if(b?.id==='emptyReset')$('#clear').click()}
function step(n){let o=items[items.indexOf(selected)+n];if(o)select(o)}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1)
function votes(){
 for(let s of ['art','mesh']){
 let field=s==='mesh'&&old?'draft':s
 let area=$('#'+s+' .votes');area.innerHTML=''
 for(let k in title){
 let b=document.createElement('button'),active=data(selected)[field]===k
 b.className=k+(active?' sel':'');b.setAttribute('aria-pressed',active);b.innerHTML=ico(k)+title[k]
 b.title=(old&&s==='mesh'?'Ранняя форма · ':'')+title[k]+(k==='del'?' (только отметка)':'')
 b.disabled=k==='ok'&&!(s==='art'?selected.pics.length:valid(selected)||old)
 b.onclick=()=>{let d=entries[selected.id]??={};if(active)delete d[field];else d[field]=k;save();votes();listing();if(k==='del'&&!active)toast('Отмечено для удаления. Файлы сохранены.')}
 area.append(b)
 }
 }
}
$('textarea').oninput=e=>{(entries[selected.id]??={}).note=e.target.value;save()}
$('#export').onclick=()=>{
 let a=document.createElement('a'),payload={version:1,decisions:catalog.map(o=>({id:o.id,title:o.title,category:o.cat,...data(o)})),labels:title}
 a.href=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));a.download='guild-review-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('#import').onclick=()=>$('#file').click()
$('#file').onchange=async e=>{
 try{
 let f=e.target.files[0];if(!f)return
 if(f.size>4000000)throw Error()
 let incoming=JSON.parse(await f.text()),newData={}
 if(incoming.version!==1||!Array.isArray(incoming.decisions))throw Error()
 for(let item of incoming.decisions){
 if(!catalog.some(x=>x.id===item.id))continue
 let obj={}
 for(let k of ['art','mesh','draft'])if(item[k]){if(!Object.hasOwn(title,item[k]))throw Error();obj[k]=item[k]}
 if(typeof item.note==='string')obj.note=item.note.slice(0,3000)
 if(Object.keys(obj).length)newData[item.id]=obj
 }
 if(!Object.keys(newData).length)throw Error()
 text('dialog p','Найдено записей: '+Object.keys(newData).length+'. Совпадающие отметки и заметки будут заменены.')
 $('dialog').showModal();$('#cancel').onclick=()=>$('dialog').close()
 $('#ok').onclick=()=>{for(const k in newData)entries[k]={...entries[k],...newData[k]};save();$('dialog').close();select(selected)}
 }catch{toast('Выберите JSON с решениями из этой библиотеки.')}finally{e.target.value=''}
}
let ax=0,ay=0,az=1
const photo=$('#picture')
function artPos(){photo.style.transform='translate('+ax+'px,'+ay+'px) scale('+az+')'}
function showPic(i){
 pic=i;let p=selected.pics[i];photo.hidden=!p
 ax=ay=0;az=1;artPos()
 if(p){photo.src=picurl(p.id);photo.classList.toggle('pixel',p.label==='Карточка 2D')}
 $('#art .empty').hidden=!!p;$('#art .empty').innerHTML=ico('picture')+'<b>Нет отдельного макета</b><small>Нужен лист с четырьмя видами</small>'
 $('#choices').innerHTML=''
 for(let [j,v] of selected.pics.entries()){let b=document.createElement('button');b.textContent=v.label;b.classList.toggle('sel',j===i);b.onclick=()=>showPic(j);$('#choices').append(b)}
 const label=!p?'Нет арта':p.label.startsWith('Сцена')?'Общий кадр':p.label
 text('#art .badge',label);$('#art .badge').classList.toggle('warn',!p)
}
let drag
const layer=$('.artImage')
layer.onwheel=e=>{e.preventDefault();az=Math.max(1,Math.min(7,az*Math.exp(-e.deltaY*.002)));if(az===1)ax=ay=0;artPos()}
layer.onpointerdown=e=>{drag=[e.clientX-ax,e.clientY-ay];layer.setPointerCapture(e.pointerId)}
layer.onpointermove=e=>{if(drag&&az>1){ax=e.clientX-drag[0];ay=e.clientY-drag[1];artPos()}}
layer.onlostpointercapture=()=>drag=null;layer.ondblclick=()=>{ax=ay=0;az=az===1?2:1;artPos()}
for(let b of $$('.expand'))b.onclick=()=>{b.closest('section').classList.toggle('big');ax=ay=0;az=1;artPos()}
document.onkeydown=e=>{
 if($('#uvBox').open)return; if(e.key==='Escape'){$$('.big').forEach(s=>s.classList.remove('big'));aside.classList.remove('open')}
 if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||$('dialog').open)return
 if(['ArrowRight','ArrowLeft'].includes(e.key))step(e.key==='ArrowRight'?1:-1)
}

const script=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}))
const T=await import(script(db.module.replaceAll('./three.core.min.js',script(db.engine))))
const gen=(await import(script('export '+db.gen))).generate
const canvas=$('canvas'),stage=$('#mesh .stage'),world=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,100)
camera.position.z=10
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
let ambient=new T.HemisphereLight(0xfffaf0,0xffebdb,2.1)
world.add(ambient)
for(const [x,y,z,c,p] of [[-4,6,5,0xfff6e5,1.9],[4,2,2,0xd4e6ff,.83],[2,4,-4,0xffdb9e,1.3]]){
 let l=new T.DirectionalLight(c,p);l.position.set(x,y,z);world.add(l)
}
const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0))
const unpack=async b=>JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).text())
async function texture(b,flip=true){
 let url=URL.createObjectURL(new Blob([b],{type:'image/png'}))
 let t=await new T.TextureLoader().loadAsync(url);URL.revokeObjectURL(url)
 t.colorSpace=T.SRGBColorSpace;t.flipY=flip;t.anisotropy=4;return t
}
async function glb(raw){
 const size=new DataView(raw.buffer).getUint32(12,true),item=JSON.parse(new TextDecoder().decode(raw.slice(20,20+size)))
 const block=k=>{let b=item.bufferViews[k],off=28+size+(b.byteOffset||0);return raw.subarray(off,off+b.byteLength)}
 const attribute=k=>{
 let a=item.accessors[k],arr=block(a.bufferView),cls=({5126:Float32Array,5123:Uint16Array,5125:Uint32Array,5121:Uint8Array})[a.componentType],n={VEC2:2,VEC3:3,VEC4:4,SCALAR:1}[a.type]
 return new T.BufferAttribute(new cls(raw.buffer,arr.byteOffset+(a.byteOffset||0),a.count*n),n,!!a.normalized)
 }
 const maps=new Map()
 async function getTexture(slot,color=false){
  if(!slot)return null
  let key=slot.index+'-'+color
  if(!maps.has(key)){
   const image=item.images[item.textures[slot.index].source]
   maps.set(key,texture(block(image.bufferView),false).then(t=>{if(!color)t.colorSpace=T.NoColorSpace;return t}))
  }
  return maps.get(key)
 }
 const materials=await Promise.all(item.materials.map(async m=>{
  const p=m.pbrMetallicRoughness||{}
  const [map,normalMap,roughnessMap]=await Promise.all([getTexture(p.baseColorTexture,true),getTexture(m.normalTexture),getTexture(p.metallicRoughnessTexture)])
  return {map,normalMap,roughnessMap,metalnessMap:roughnessMap}
 }))
 const parts=item.meshes.map(m=>{const p=m.primitives[0],geo=new T.BufferGeometry()
 for(let [src,dest] of Object.entries({POSITION:'position',NORMAL:'normal',TANGENT:'tangent',TEXCOORD_0:'uv',COLOR_0:'color'}))if(src in p.attributes)geo.setAttribute(dest,attribute(p.attributes[src]))
 geo.userData.sections=m.extras?.parts;if(p.indices!=null)geo.setIndex(attribute(p.indices))
 const mat=item.materials[p.material],mro=mat.pbrMetallicRoughness,co=mro.baseColorFactor||[1,1,1,1]
 return new T.Mesh(geo,new T.MeshStandardMaterial({...materials[p.material],color:new T.Color(...co.slice(0,3)),vertexColors:!!geo.attributes.color,roughness:mro.roughnessFactor??.8,metalness:mro.metallicFactor??0,transparent:co[3]<1,opacity:co[3]}))})
 function node(i){let n=item.nodes[i],g=n.mesh!=null?parts[n.mesh].clone():new T.Group()
 if(n.translation)g.position.fromArray(n.translation);if(n.rotation)g.quaternion.fromArray(n.rotation);if(n.scale)g.scale.fromArray(n.scale)
 for(let k of n.children||[])g.add(node(k));return g}
 return node(item.scenes[0].nodes[0])
}
async function fetchModel(o,isOld){
 let raw=bytes(assets[o.id+(isOld?'_old':'')]),kind=isOld?'':o.format
 if(kind==='glb')return glb(raw)
 const src=await unpack(raw)
 if(!kind)return gen(T,src)
 let mat=new T.MeshStandardMaterial({map:await texture(bytes(src.image)),side:T.DoubleSide,roughness:.89}),obj=new T.Group()
 if(kind==='cast'){
 let packed=new Int16Array(await new Response(new Blob([bytes(src.data)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
 let buf=new T.InterleavedBuffer(Float32Array.from(packed,(v,i)=>v/(i%8<3?4096:32766)),8)
 let geo=new T.BufferGeometry()
 for(let [name,n,k] of [['position',3,0],['normal',3,3],['uv',2,6]])geo.setAttribute(name,new T.InterleavedBufferAttribute(buf,n,k))
 let body=new T.Mesh(geo,mat);body.rotation.x=-Math.PI/2;obj.add(body)
 }else for(let p of src.parts){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.verts,3));g.setIndex(p.tri.flat());g.computeVertexNormals();g=g.toNonIndexed();g.setAttribute('uv',new T.Float32BufferAttribute(p.uv,2));obj.add(new T.Mesh(g,mat))
 }
 return obj
}
let object,serial=0,spin=false,yaw=0,pitch=0,zoom=1,dirty=true,wire=false,base=0
function dispose(o){
 if(!o)return
 world.remove(o)
 const set=new Set();o.traverse(g=>{if(g.isMesh){set.add(g.geometry);set.add(g.material);for(const k of ['map','normalMap','roughnessMap','metalnessMap'])if(g.material[k])set.add(g.material[k])}});for(let m of set)m.dispose()
}
// Match the bottom row of the reference sheets. Keep legacy draft rotations.
function sheetViewOrder(){
 return selected.id==="house-v2" || (!old && ((selected.num>=59 && selected.num<=63)||[6,7,8,9,10,11,18,19,21,22,23,28,29,64,65,67,68,70,74,82].includes(selected.num)) && selected.collection)
}
function rotate(n=-1){
 spin=false;$('#turn').classList.remove('sel')
 mode=n;$('#view').value=n;zoom=1;yaw=base+(n<0?(old?-.41:selected.camera?.[0]??-.41):n<4?(sheetViewOrder()?1:-1)*Math.PI/2*n:0);pitch=n===4?Math.PI/2:n===5?-Math.PI/2:n<0?(old?.21:selected.camera?.[1]??.21):0;dirty=true
}
async function display(){
 const o=selected,current=++serial
 dispose(object);object=null;canvas.dataset.ready="";canvas.hidden=true;$('#float').hidden=true
 const msg=$('#mesh .empty');msg.hidden=false;msg.innerHTML='Загрузка…';text('#tris','')
 $('#version').innerHTML=''
 if(o.draft){let b=document.createElement('button');b.textContent=old?'К текущей версии':'Ранняя форма';b.onclick=()=>{old=!old;votes();display()};$('#version').append(b)}
 text('#mesh .badge',old?'Ранний прототип':o.kind==='Сцена'?'Из сцены':o.kind);$('#mesh .badge').classList.toggle('warn',old||!valid(o))
 for(let b of $$('#modelTools button,#view'))b.disabled=true
 $('#uv').hidden=!o.uv||old;wire=false;$('#wire').classList.remove('sel');rotate()
 if(!valid(o)&&!old){msg.innerHTML=ico('cube')+'<b>Нет текущей модели</b><small>'+(o.draft?'Доступна ранняя форма из исходников':'Отдельный объект пока не найден')+'</small>';return}
 try{
 let model=await fetchModel(o,old);if(current!==serial){dispose(model);return}
 let group=new T.Group();group.add(model);if(!model.isMesh){model.rotation.set(0,0,0);model.position.set(0,0,0)}
 let bounds=new T.Box3().setFromObject(group,true),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3())
 if(!Number.isFinite(size.length())||!size.length())throw Error('Пустая сцена')
 model.position.sub(center)
 let tris=0;model.traverse(m=>{if(m.isMesh)tris+=(m.geometry.index?.count||m.geometry.attributes.position.count)/3})
 assertTri(tris)
 object=group;object.userData.dim=size;world.add(object)
 ambient.intensity=o.id==="house-v2"?1.98:o.collection&&!old?2.1:o.uv&&!old?2.77:2.05
 base=old?0:o.yaw||0;rotate()
 canvas.hidden=false;msg.hidden=true;$('#float').hidden=false;text('#tris',tris.toLocaleString('ru')+' треуг.')
 for(let b of $$('#modelTools button,#view'))b.disabled=false
 if(!old&&[33,34].includes(o.num)){
 const b=document.createElement('button');b.id='spread';b.textContent='Раздвинуть перья'
 const geometry=model.geometry,points=geometry.attributes.position,original=points.array.slice()
 let open=false
 b.onclick=()=>{
  open=!open; b.textContent=open?'Собрать перья':'Раздвинуть перья'
  points.array.set(original)
  if(open)for(const {name,begin,count} of geometry.userData.sections){
   if(!name.includes('_'))continue
   const ids=new Set(geometry.index.array.slice(3*begin,3*(begin+count)))
   const c=new T.Vector3()
   for(let id of ids)c.add(new T.Vector3().fromBufferAttribute(points,id))
   c.divideScalar(ids.size).sub(center)
   const d=(name.startsWith('navy')?-.46:.48)+.09*(begin%5)
   for(let id of ids){
    points.setXYZ(id,points.getX(id)+c.x*.48,points.getY(id)+c.y*.52,points.getZ(id)+d)
   }
  }
  points.needsUpdate=true;geometry.computeBoundingBox();geometry.computeBoundingSphere()
  rotate();if(open){yaw=-.76;pitch=.18;zoom=.71}
 }
 $('#version').append(b)
}
if(o.roofStart){
   const b=document.createElement('button')
   let cut=false
   b.textContent='Без крыши'
   b.onclick=()=>{
    cut=!cut
    model.traverse(m=>{if(m.isMesh)m.geometry.setDrawRange(0,cut?o.roofStart:m.geometry.index.count)})
    b.textContent=cut?'Вернуть крышу':'Без крыши'
    rotate()
    if(cut){pitch=.95;zoom=.85}
    dirty=true
   }
   $('#version').append(b)
  }
  draw();canvas.dataset.ready=o.id+(old?'_old':'')
 }catch(e){console.error(o.id,e);msg.textContent='Не удалось открыть модель';canvas.dataset.ready='error'}
}
function assertTri(n){if(!Number.isInteger(n)||n<=0)throw Error('geometry')}
function draw(){
 if(!object)return
 const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return
 renderer.setSize(w,h,false);renderer.setScissorTest(true)
 let four=mode===6,k=four?2:1,X=w/k,Y=h/k,s=object.userData.dim
 for(let i=0;i<k*k;i++){
 let a=four?base+(sheetViewOrder()?[0,Math.PI,Math.PI/2,-Math.PI/2]:[0,Math.PI,-Math.PI/2,Math.PI/2])[i]:yaw,t=four?0:pitch
 object.rotation.set(t,a,0,'XYZ')
 const B=new T.Box3().setFromObject(object),dim=B.getSize(new T.Vector3())
 let fit=Math.min(X/(dim.x||1),Y/(dim.y||1))*(four?.86:.83)*zoom
 if(mode===-1)fit=Math.min(X/Math.hypot(s.x,s.z),Y/Math.max(s.y*1.12,Math.hypot(s.x,s.z)*.46+s.y*.59))*.92*zoom
 const cx=X/fit/2,cy=Y/fit/2
 camera.position.z=s.length()*2;Object.assign(camera,{left:-cx,right:cx,top:cy,bottom:-cy,far:s.length()*5});camera.updateProjectionMatrix()
 let v=[(i%2)*X,four&&i<2?Y:0,X,Y]
 renderer.setViewport(...v);renderer.setScissor(...v);renderer.render(world,camera)
 }
 dirty=false
}
new ResizeObserver(()=>dirty=true).observe(stage)
let last=0
function animate(now){if(spin){yaw+=Math.min(.045,(now-last)*.00057);dirty=true}last=now;if(dirty&&object)draw();requestAnimationFrame(animate)}
requestAnimationFrame(animate)
$('#view').onchange=e=>rotate(+e.target.value)
$('#turn').onclick=()=>{if(mode!==-1)rotate();spin=!spin;$('#turn').classList.toggle('sel',spin)}
$('#wire').onclick=()=>{wire=!wire;object?.traverse(m=>{if(m.isMesh)m.material.wireframe=wire});$('#wire').classList.toggle('sel',wire);dirty=true}
$('#reset').onclick=()=>{rotate();if(wire)$('#wire').click()}
function scale(s){zoom=Math.max(.35,Math.min(7,zoom*s));dirty=true}
$('#plus').onclick=()=>scale(1.2);$('#minus').onclick=()=>scale(1/1.2)

$('#uv').onclick=()=>{
 const pane=$('#uvBox'),cv=pane.querySelector('canvas'),ctx=cv.getContext('2d')
 cv.width=cv.height=1536
 text('#uvBox h2',selected.title+' · UV')
 if(selected.uvPic){
 const i=new Image();i.onload=()=>ctx.drawImage(i,0,0,1536,1536);i.src=picurl(selected.uvPic)
 }else{
 let init=false
 object.traverse(m=>{
 if(!m.isMesh||!m.geometry.attributes.uv)return
 const g=m.geometry,uv=g.attributes.uv
 if(!init){ctx.drawImage(m.material.map.image,0,0,1536,1536);init=true}
 ctx.beginPath()
 for(let n=0;n<(g.index?.count||uv.count);n+=3){
 for(let j=0;j<3;j++){
 let t=g.index?g.index.getX(n+j):n+j
 ctx[j?'lineTo':'moveTo'](uv.getX(t)*1536,(1-uv.getY(t))*1536)
 }
 ctx.closePath()
 }
 ctx.strokeStyle='#86ffef93';ctx.lineWidth=1;ctx.stroke()
 })
 }
 pane.showModal()
}
$('#uvClose').onclick=()=>$('#uvBox').close()
const touch=new Map(),dist=()=>{let [a,b]=touch.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{if(mode===6)rotate();canvas.setPointerCapture(e.pointerId);touch.set(e.pointerId,e);spin=false;$('#turn').classList.remove('sel')}
canvas.onpointermove=e=>{let p=touch.get(e.pointerId);if(!p)return;let d=touch.size===2?dist():0;touch.set(e.pointerId,e);if(d)scale(dist()/d);else{yaw+=(e.x-p.x)*.009;pitch+=(e.y-p.y)*.009;dirty=true}}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>touch.delete(e.pointerId)
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0015))}
canvas.ondblclick=()=>rotate()
function select(o,close=true){
 selected=o;old=false;if(close)aside.classList.remove('open')
 if(location.hash!=='#'+o.id)history.replaceState(null,'','#'+o.id)
 text('h1',o.title);text('#crumb',o.cat+'  /  '+(o.num==null?'№ '+String(catalog.indexOf(o)+1).padStart(3,'0'):'ID '+String(o.num).padStart(2,'0')))
 text('#description',o.desc||'');$('textarea').value=data(o).note||''
 canvas.dataset.ready='';listing(true);showPic(0);votes();display()
 if(!$('.big'))$('main').scrollTop=0
}
window.addEventListener('hashchange',()=>{const row=catalog.find(o=>o.id===location.hash.slice(1));if(row&&row!==selected){if(cat.value&&row.cat!==cat.value)cat.value=row.cat;select(row)}})
select(selected)
})().catch(err=>{console.error(err);document.querySelector('#toast').textContent='Ошибка запуска · '+err.message})
