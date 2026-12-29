const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8'),b64=p=>fs.readFileSync(p).toString('base64');
const data=read('Source/geometry.json');
fs.writeFileSync('Thorn.html',`<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Торн · Гильдия трофеев</title>
<style>body{margin:0;color:#432a22;background:radial-gradient(#fff9e9,#efe2cc);font:15px system-ui}canvas{display:block;touch-action:none;cursor:grab}aside,nav{position:fixed;left:3vw;top:5vh}b{font: bold 56px Georgia;display:block;margin:6px 0}small{font-weight:bold;letter-spacing:2px;color:#8f4a2d}nav{top:auto;bottom:4vh;display:flex;flex-direction:column;gap:6px}button{font:inherit;border:1px solid #bca88f;background:#fff9ed;color:inherit;border-radius:6px;cursor:pointer;padding:9px 14px}button:hover,button[aria-pressed=true]{background:#24483f;color:#fff4db}footer{position:fixed;bottom:4vh;left:50%;transform:translateX(-50%);white-space:nowrap}body.clean :is(aside,nav,footer){display:none} @media(max-width:850px){aside{top:12px}b{font-size:28px;display:inline;margin-right:10px}small{display:block;font-size:10px}nav{flex-direction:row;bottom:65px;flex-wrap:wrap;justify-content:center;left:0;right:0;gap:4px}footer{bottom:15px}button{font-size:12px;padding:7px}}</style>
<aside><small>ГИЛЬДИЯ ТРОФЕЕВ</small><b>Торн</b>Охотник на чудовищ<p>${JSON.parse(data).reduce((a,p)=>a+p.tri.length,0)} треугольника · 2048²</p></aside>
<nav><button id="play">Походка</button><button data-r="^Wolf">Волчья шкура</button><button data-r="^Mantle">Плащ</button><button data-r="^(HuntingPack|Pack|Spear|Shaft|Horn|Antler|Cord|Lace|Skull|Trophy)">Трофеи</button><button data-r="^(Baldric|Pouch|Sash|Belt|Clasp)">Ремни и пояс</button><button id="wire">Сетка</button><button id="reset">Сбросить</button></nav>
<footer><button>Спереди</button> <button>Влево</button> <button>Сзади</button> <button>Вправо</button></footer>
<script type="module">
const blob=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}));
const core=blob(atob('${b64('Source/vendor/three.core.min.js')}')),T=await import(blob(atob('${b64('Source/vendor/three.module.min.js')}').replaceAll('./three.core.min.js',core)));
const scene=new T.Scene(),r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}),cam=new T.OrthographicCamera(-4,4,4,-4,.1,80);
const canvas=r.domElement;document.body.appendChild(canvas);
const group=new T.Group();scene.add(group);cam.position.z=15;
const q=new URLSearchParams(location.search),clean=q.has('clean');if(clean)document.body.className='clean';
const texture=await new T.TextureLoader().loadAsync('data:image/png;base64,${b64('Thorn_BaseColor.png')}');texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
const mat=new T.MeshStandardMaterial({map:texture,roughness:.92}),wire=new T.MeshBasicMaterial({wireframe:true,color:0x382317});
const light=new T.DirectionalLight(0xfff6e8,1.55);light.position.set(-4,8,6);scene.add(light,new T.HemisphereLight(0xfffafa,0xf5ebed,2.13));
const rim=new T.DirectionalLight(0xffedcf,1.1);rim.position.set(3,5,-4);scene.add(rim);
for(const part of ${data}){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(part.verts,3));g.setIndex(part.tri.flat());g.computeVertexNormals();g=g.toNonIndexed();g.setAttribute('uv',new T.Float32BufferAttribute(part.uv,2));g.translate(0,-2.96,0);
 const m=new T.Mesh(g,mat);m.name=part.name;m.userData.bone=part.bone;group.add(m)
}
const motion=${read('Source/motion.json')};
function pose(frame){
 let world={};
 for(let [n,[p,x,y,z]] of Object.entries(motion.bone)){
  const [a,b,c,dx=0,dy=0,dz=0]=frame[n]||[0,0,0];
  const q=new T.Matrix4().makeTranslation(x+dx,y-2.96+dy,z+dz).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(a,b,c,'XYZ'))).multiply(new T.Matrix4().makeTranslation(-x,2.96-y,-z));
  world[n]=p?world[p].clone().multiply(q):q
 }
 group.children.forEach(o=>{o.matrixAutoUpdate=false;o.matrix.copy(world[o.userData.bone]);o.matrixWorldNeedsUpdate=true})
}
let running=false;
function tick(t){if(!running)return;pose(motion.walk[Math.floor(t*.03)%30]);draw();requestAnimationFrame(tick)}
const play=document.querySelector('#play');play.onclick=()=>{running=!running;play.ariaPressed=String(running);if(running)requestAnimationFrame(tick);else{pose({});draw()}};
let zoom=1,pitch=0,yaw=-.24,pan=0;
function draw(){group.rotation.set(pitch,yaw,0,'YXZ');group.position.y=pan;cam.zoom=zoom;cam.updateProjectionMatrix();r.render(scene,cam)}
function resize(){const a=innerWidth/innerHeight,h=clean?3.5:Math.max(innerWidth<850?4.7:3.86,2.3/a);Object.assign(cam,{top:h,bottom:-h,left:-a*h,right:a*h});r.setPixelRatio(Math.min(2,devicePixelRatio));r.setSize(innerWidth,innerHeight);draw()}
onresize=resize;resize();let drag;
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(!drag)return;const y=e.clientY-drag[1];yaw+=(e.clientX-drag[0])*.009;if(e.shiftKey||zoom>1.3)pan-=y*7/innerHeight/zoom;else pitch=T.MathUtils.clamp(pitch+y*.008,-1.3,1.3);drag=[e.clientX,e.clientY];draw()};
canvas.onlostpointercapture=()=>drag=null;canvas.onwheel=e=>{zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.65,4);draw()};
document.querySelectorAll('footer button').forEach((el,i)=>el.onclick=()=>{yaw=-i*Math.PI/2;pitch=pan=0;zoom=1;draw()});
document.querySelectorAll('[data-r]').forEach(el=>{el.ariaPressed='true';el.onclick=()=>{const show=el.ariaPressed!=='true';el.ariaPressed=String(show);group.children.filter(m=>new RegExp(el.dataset.r).test(m.name)).forEach(m=>m.visible=show);draw()}});
document.querySelector('#wire').onclick=e=>{const on=group.children[0].material===mat;group.children.forEach(m=>m.material=on?wire:mat);e.target.ariaPressed=String(on);draw()};
document.querySelector('#reset').onclick=()=>{if(running)play.click();document.querySelectorAll('[data-r][aria-pressed=false],#wire[aria-pressed=true]').forEach(el=>el.click());pitch=pan=0;yaw=-.24;zoom=1;draw()};
document.body.dataset.ready='true';
</script></html>`)
