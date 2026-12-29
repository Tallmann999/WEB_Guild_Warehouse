const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),{chromium}=require('playwright')
const mode=process.argv[2]||'final',pilot=mode==='pilot',draft=mode!=='final'
const N=pilot?[24,19,6]:[24,19,6,...Array.from({length:84},(_,i)=>i).filter(i=>![24,19,6].includes(i))]
let title=JSON.parse(fs.readFileSync('mesh/cards.json','utf8')).map(x=>x.name)
const hd=N.map(i=>JSON.parse(fs.readFileSync('mesh/'+(draft?'concept':'built')+'/'+i+'.json')))
if(!draft||pilot)for(let [k,d] of hd.entries()){if(d.render)hd[k]={...d.render,p:fs.readFileSync('mesh/'+(pilot?'concept':'built')+'/'+N[k]+'.png').toString('base64')}}
const dest=pilot?'Pilot':draft?'Concepts':'Turns'
fs.mkdirSync('proof/'+dest,{recursive:true})
const html=fs.readFileSync('dist/Atelier.html','utf8')
let vendor=html.slice(html.indexOf('const core=URL.createObjectURL'),html.indexOf('const items=[',html.indexOf('const core=URL.createObjectURL')))
if(vendor.length>3500000)throw Error('vendor '+vendor.length)
let page=`<!doctype html><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;color:#e8e4d7;background:#0d212a;font:600 19px "Segoe UI";font-variant-numeric:tabular-nums}header{height:94px;padding:12px 30px;display:flex;align-items:center;justify-content:space-between}h1{font-size:30px;font-weight:600;letter-spacing:-.7px}b{color:#e8be7d;font-size:16px;letter-spacing:1px}#labels{height:62px;display:flex;align-items:center;justify-content:space-around;color:#e3c797}canvas{display:block;background:radial-gradient(closest-side,#46575a,#243c43);background-size:25% 100%}
</style><header><h1></h1><b></b></header><main></main><div id="labels"><span>Спереди</span><span>Справа</span><span>Сзади</span><span>Три четверти</span></div><script type=module>
`+vendor+'\nconst data='+JSON.stringify(hd)+',ids='+JSON.stringify(N)+',title='+JSON.stringify(title)+',draft='+draft+';\n'+String.raw`
const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
const n=396,h=418
r.setSize(n*4,h);r.setScissorTest(true);document.querySelector("main").appendChild(r.domElement)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,100)
for(const [c,i,x,y,z] of [[0xffebcc,2.1,4,7,5],[0xb6e5ff,1.3,-4,1,-4],[0xffe6bd,.51,-4,0,3]]){
 let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)
}
scene.add(new T.HemisphereLight(0xfffaff,0x897362,1.57))
const shadow=new T.Mesh(new T.PlaneGeometry(1.9,.92),new T.ShaderMaterial({transparent:true,vertexShader:'varying vec2 st; void main(){st=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 st; void main(){gl_FragColor=vec4(.02,.05,.06,.6*pow(max(0.,1.-length(st-.5)*2.),2.));}'}))
shadow.rotation.x=-Math.PI/2;shadow.position.y=-.018;scene.add(shadow)
window.paint=async i=>{
 const {v,f}=data[i],id=ids[i],geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v.flatMap(a=>a.slice(0,3)),3))
 geo.setAttribute('color',new T.Float32BufferAttribute(v.flatMap(a=>a.slice(3,6).map(c=>(c/255)**2.2)),3))
 geo.setIndex(f.flat());geo.computeVertexNormals();geo.computeBoundingBox()
 const opts={vertexColors:!data[i].p,roughness:.5,metalness:.065}
 if(data[i].p){opts.map=await new T.TextureLoader().loadAsync('data:image/png;base64,'+data[i].p);opts.map.colorSpace=T.SRGBColorSpace;geo.setAttribute('normal',new T.Float32BufferAttribute(v.flatMap(a=>a.slice(-3)),3));geo.setAttribute('uv',new T.Float32BufferAttribute(v.flatMap(a=>[a[6],1-a[7]]),2))}
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial(opts))
 scene.add(mesh)
 let t=new T.Vector3(),size=new T.Vector3()
 geo.boundingBox.getCenter(t);geo.boundingBox.getSize(size)
 shadow.scale.x=Math.max(.35,size.x);shadow.scale.y=size.z
 for(let j=0;j<4;j++){
  const angle=[0,Math.PI/2,Math.PI,.72][j],tilt=j===3?.46:.086
  const w=Math.max(.92,Math.hypot(size.x,size.z)*.51)
  camera.left=-w;camera.right=w;camera.top=w*h/n;camera.bottom=-w*h/n;camera.updateProjectionMatrix()
  camera.position.set(Math.sin(angle)*Math.cos(tilt),Math.sin(tilt),Math.cos(angle)*Math.cos(tilt)).multiplyScalar(5).add(t)
  camera.lookAt(t);r.setViewport(j*n,0,n,h);r.setScissor(j*n,0,n,h);r.render(scene,camera)
 }
 document.querySelector('h1').textContent=String(id).padStart(2,'0')+'   /   '+title[id]
 document.querySelector('b').textContent=(draft?'ЭСКИЗ':'THE LOOTKEEPER')+'    •    '+f.length+' ТРЕУГОЛЬНИКОВ'
 scene.remove(mesh);geo.dispose();mesh.material.map?.dispose();mesh.material.dispose()
}
</script>`
const source=path.resolve(process.env.TMPDIR||'proof',dest+'.html');fs.writeFileSync(source,page)
;(async()=>{
let b=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{let pg=await b.newPage({offline:true,viewport:{width:1584,height:574}});pg.on('pageerror',err=>console.error(err.message.slice(0,120)));await pg.goto(pathToFileURL(source).href);await pg.waitForFunction(()=>window.paint!==undefined)
for(let i=0;i<N.length;i++){
 await pg.evaluate(k=>window.paint(k),i)
 await pg.screenshot({path:'proof/'+dest+'/'+N[i]+'.jpg',quality:94})
}
console.log(dest,N.length)
}finally{await b.close()}})()
