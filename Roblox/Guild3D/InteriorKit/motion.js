let intro=null,opened='',down=null
const ray=new T.Raycaster()
function drawer(e){
 if(!asset||obj||intro)return
 let r=canvas.getBoundingClientRect()
 ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera)
 let picked=ray.intersectObjects(asset.children,false)[0]?.object.name?.match(/^Rack\.Bin\d+/)?.[0]
 if(!picked)return
 opened=picked===opened?'':picked
 for(let m of asset.children)if(m.name.startsWith('Rack.Bin')){
  m.userData.startX=m.position.x
  m.userData.originX??=m.position.x
  m.userData.goalX=m.userData.originX-(opened&&m.name.startsWith(opened)?.34:0)
  m.userData.timer=performance.now()
 }
}
function tick(t){
 if(obj||!asset)return
 if(intro){
 let end=true
 for(let row of intro.list){
 let {m,base,wait,scale,shift}=row
 let k=Math.min(1,Math.max(0,(t-intro.start-wait)/440))
 if(k<1)end=false
 let u=(1-k)**3-1.42*k*(1-k)**2
 m.position.copy(base);m.position[shift]+=u*(shift==='z'?.54:.64)
 m.scale.copy(scale);m.scale.y*=Math.max(.0001,1-u)
 m.visible=k>0
 }
 dirty=true
 if(end){intro=null;$('#assemble').disabled=false}
 }
 for(let m of asset.children){
 let d=m.userData;if(d.timer===undefined)continue
 let k=Math.min(1,Math.max(0,(t-d.timer)/180))
 m.position.x=d.startX+(d.goalX-d.startX)*(3-2*k)*k*k
 if(k===1)delete d.timer;dirty=true
 }
}
$('#assemble').onclick=async()=>{
 if(obj||intro||!asset)return
 let from=stage
 angle=0
 if(from===3){stage=1;history.replaceState(null,'','#s1');await load();return}
 stage++;history.replaceState(null,'','#s'+stage);let stamp=ticket+1
 await load();if(ticket!==stamp)return
 let list=[]
 for(let m of asset.children){
 let id=m.name
 if(/^(Counter\.(Bag|Bell|Book)|Rack\.Bin|Light\.|Bench\.(Pack|Herb|Scroll|Mushroom|Gem|Knife)|Pack\.Seal)/.test(id))continue
 if(from===2&&/^(Bench|Rack)\./.test(id))continue
 let wait=id==='Counter.Body'?0:/^Bench/.test(id)?150:/^Rack/.test(id)?300:/^(West.Rug|Counter.Inlay|Boxes)/.test(id)?415:/^West.Library/.test(id)?540:/^West.(Seat|Round)/.test(id)?755:/^(Wall|Entry)/.test(id)?1230:980
 list.push({m,base:m.position.clone(),scale:m.scale.clone(),wait:wait+list.length*8,shift:id==='Counter.Inlay'?'z':'y'})
 }
 intro={list,start:performance.now()};$('#assemble').disabled=true;tick(intro.start);show()
}
canvas.addEventListener('pointerdown',e=>down=points.size>1?null:[e.x,e.y])
canvas.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.x-down[0],e.y-down[1])<5)drawer(e);down=null})

