// Product views rendered from the same Three.js meshes as Atelier.
const {chromium}=require('playwright')
const {pathToFileURL}=require('url'),path=require('path'),fs=require('fs')
const code=String.raw`
const tag=(tag,pr,cls,txt)=>{const a=document.createElement(tag);a.className=cls;a.textContent=txt;pr.appendChild(a);return a}
function render(){}
async function plates(){
 document.head.insertAdjacentHTML('beforeend','<style>body{margin:0;display:block;background:#0d252c;color:#faf2d9;font-family:Segoe UI,Arial}h2{font-size:38px;letter-spacing:-1px;margin:0}header,footer{display:none}.top{height:120px;display:flex;justify-content:space-between;align-items:center;margin:0 32px}.gold{color:#e2bf7b;font-size:19px;letter-spacing:1px}#layer{position:relative;margin:0 24px}#board{display:grid;grid-template-columns:repeat(7,196px);grid-auto-rows:193px}.item{margin:5px;border-radius:12px;background:radial-gradient(ellipse at 42% 42%,#455b5c,#243e43 70%);display:flex;flex-direction:column;justify-content:space-between;border:1px solid #456065;align-items:center;position:relative}.item span{align-self:start;margin:6px 10px;font-size:13px;font-weight:600;letter-spacing:1px;color:#dac590}.item div{padding:0 3px 8px;display:flex;align-items:center;height:34px;text-align:center;line-height:16px;font-weight:600;font-size:15px}.bottom{line-height:60px;margin:0 34px;color:#adc4c0}canvas{position:absolute;height:auto;left:0;top:0;filter:drop-shadow(3px 8px 7px #091c25a6);pointer-events:none}</style>')
 const extra=location.hash==='#extras', cols=extra?6:7, rows=extra?2:12, step=extra?229:196, H=193, W=cols*step
 document.body.replaceChildren()
 const head=tag('div',document.body,'top','')
 tag('h2',head,'',extra?'Дополнения для долины':'Лавка гильдии  /  84 находки')
 tag('div',head,'gold',extra?'12 НОВЫХ МОДЕЛЕЙ':'THE LOOTKEEPER   •   3D')
 const layer=tag('div',document.body,'','');layer.id='layer'
 const b=tag('div',layer,'',''); b.id='board';b.style.gridTemplateColumns='repeat('+cols+','+step+'px)'
 const nodes=[]
 for(let i=0;i<rows*cols;i++){
  const id=i+(extra?84:0)
  const t=tag('div',b,'item','');tag('span',t,'',('0'+id).slice(-2));tag('div',t,'',items[id].name)
  nodes.push(detail(id))
 }
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
 renderer.setPixelRatio(1);renderer.setSize(W,rows*H);renderer.setScissorTest(true)
 layer.appendChild(renderer.domElement)
 const scope=new T.OrthographicCamera(-1,1,1,-1,.1,80);scope.position.set(.35,6.6,2.1);scope.lookAt(0,0,0)
 tag('div',document.body,'bottom',extra?'Бытовые предметы, реликвии и фигурки для карты охоты':'Модели по карточкам WEB_Guild_Warehouse    /    Номера соответствуют ID в Inventory.csv')
 while(nodes.some(n=>n.material.map&&!n.material.map.image?.complete))await new Promise(r=>setTimeout(r,60))
 nodes.forEach((m,i)=>{
  const w=step-12,h=140,x=step*(i%cols)+6,y=H*(rows-1-Math.floor(i/cols))+42
  if(!extra){
   m.rotation.x=([30,31,32,35,36,38,39,40,41,43,44,45,47,48].includes(i)?-.18:-1.02)
   m.rotation.y=.32
   if([18,19,20,21,22].includes(i))m.rotation.z=-.49
  }else if(i>=5){m.rotation.x=-1.05;m.rotation.y=.18}
  const bbox=new T.Box3().setFromObject(m),size=bbox.getSize(new T.Vector3()),center=bbox.getCenter(new T.Vector3())
  const half=Math.max(size.z*.98+size.y*.25,size.x*h/w)*.556
  scope.left=-half*w/h;scope.right=-scope.left;scope.top=half;scope.bottom=-half;scope.updateProjectionMatrix()
  m.position.sub(center);scene.add(m);renderer.setScissor(x,y,w,h);renderer.setViewport(x,y,w,h);renderer.render(scene,scope);scene.remove(m)
 })
 document.body.dataset.ready='true'
}
plates().catch(e=>console.log(e.message))
`
;(async()=>{
let html=fs.readFileSync('dist/Atelier.html','utf8')
let source=html.slice(0,html.indexOf("const target=new T.Vector3(),v=new T.Vector3()"))+code+'</script></html>'
fs.mkdirSync('proof',{recursive:true})
const temp=path.resolve(process.env.TMPDIR||'proof','sample-atlas.html')
fs.writeFileSync(temp,source)
const b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
for(const extra of [true,false]){
 let pg=await b.newPage({viewport:{width:1420,height:extra?566:2496},offline:true});pg.setDefaultTimeout(45000)
 pg.on('pageerror',err=>console.log(err.message.slice(0,200)));pg.on('console',e=>console.log(e.text().slice(0,120)))
 await pg.goto(pathToFileURL(temp).href+(extra?'#extras':''))
 await pg.waitForSelector('body[data-ready]')
 await pg.screenshot({path:'proof/'+(extra?'Extras':'Inventory')+'.jpg',quality:94})
 await pg.close()
}
}finally{await b.close()}})()
