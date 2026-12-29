// The transaction is committed by the caller. This layer only presents its receipt.
function makeGold({target,bank,amount,layer,ping}){
 const tau=2*Math.PI, {sin,cos,min,max}=Math
 const clamp=t=>max(0,min(1,t)),ease=t=>1-(1-clamp(t))**3
 const color=(grad,...colors)=>{
  colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v))
  return grad
 }
 function stamp(){
  // Minted face with concentric bevels, beading and a four-point guild seal.
  const tile=document.createElement('canvas')
  tile.width=tile.height=192
  const c=tile.getContext('2d',{willReadFrequently:true})
  c.translate(96,96)
  function disk(r,...stops){
   c.fillStyle=color(c.createLinearGradient(-r*.47,-r*.81,r*.47,r*.81),...stops)
   c.beginPath();c.arc(0,0,r,0,tau);c.fill()
  }
  disk(95,'#fffada','#ffb332','#a94800')
  disk(90,'#fffef1','#ffdf46','#f49204','#ffef79')
  disk(81,'#e47906','#ffcb2f','#bf5602')
  disk(76,'#ffc725','#fc9e07','#ffdb39')
  for(let i=0;i<24;i++){
   c.rotate(tau/24);c.beginPath();c.arc(0,-69,2.9,0,tau);c.fillStyle='#ffed87';c.fill()
  }
  disk(62,'#b95206','#ffb20e','#ffd946')
  disk(56,'#ec8900','#f59005','#ffbc0a')
  const seal=new Path2D('M0 -52 Q10 -9 48 0 Q10 9 0 52 Q-10 9 -48 0 Q-10 -9 0 -52Z')
  c.translate(1,5);c.fillStyle='#ad4705';c.fill(seal);c.translate(-1,-5)
  c.fillStyle=color(c.createLinearGradient(0,-39,0,45),'#ffffee','#fff5a6','#ffd032');c.fill(seal)
  c.fillStyle='#fffef1';c.fill(new Path2D('M0 -52 Q-10 -9 -48 0 L0 0Z'))
  c.fillStyle='#fab311';c.fill(new Path2D('M0 52 Q10 9 48 0 L0 0Z'))
  return tile
 }
 const face=stamp()
 let active=null
 function rain({x,y,from,to}){
  if(active)return active
  const value=to-from
  if(value<=0){amount.textContent=to;return Promise.resolve()}
  const cv=document.createElement('canvas')
  cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  cv.setAttribute('aria-hidden','true')
  layer.appendChild(cv)
  // Keep this brief transient layer independent of the WebGL renderer's GPU budget.
  const c=cv.getContext('2d',{willReadFrequently:true}),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
  let w,h,r,cx,cy,dx,dy,credited=0,finished=false,resume,frame,timeout
  const start=performance.now(),ox=x/innerWidth,oy=y/innerHeight
  const duration=1750,end=1480
  active=new Promise(resolve=>{resume=resolve})
  function resize(){
   w=innerWidth;h=innerHeight
   const dpr=min(devicePixelRatio||1,2)
   cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)
   c.setTransform(dpr,0,0,dpr,0,0)
   r=max(11,min(24,w*.036,h*.028))
   cx=max(r*2.7,min(w-r*2.7,w*ox));cy=max(r*4,min(h-r*2.7,h*oy))
  }
  resize()
  const count=min(value,quiet?5:8+Math.floor(clamp(value/125)*5))
  const mint=Array.from({length:count},(_,i)=>{
   const a=-2.1+4.2*(i+.22)/(count-.56)
   // Each coin has a separate launch time, travel plane and spin axis.
   return {i,a,launch:18+29*i,arrive:end-660*(count-1-i)/max(1,count-1),
    size:.86+.14*cos(i*2.47),spin:3.9+i*.19,tilt:.44*sin(1.7*i+.5)}
  })
  function point(coin,t){
   const {i,a,launch,arrive}=coin
   const f=clamp((t-launch)/(arrive-launch)),burst=ease(f/.57)
   const travel=clamp((f-.28)/.72)**1.77
   const spread=quiet?.38:1
   const reach=r*(i%2===0?8.65:5.85)*spread
   const sx=max(1.3*r,min(w-1.3*r,cx+sin(a)*min(reach,w*.35)*burst))
   const sy=max(1.3*r,min(h-1.3*r,cy-(cos(a)*reach+1.23*r)*burst+r*4.8*spread*f*f))
   const arc=r*(1.9*sin(a)+1.55*sin(i*3.71)+.54)*sin(Math.PI*travel)
   return {x:sx+(dx-sx)*travel+arc,y:sy+(dy-sy)*travel+.34*arc+r*sin(i*2.7)*1.78*sin(Math.PI*travel),f}
  }
  function aura(x,y,size,power){
   c.save();c.globalAlpha*=power
   const fill=c.createRadialGradient(x,y,0,x,y,size)
   fill.addColorStop(0,'#fffabe');fill.addColorStop(.24,'#ffb32b');fill.addColorStop(1,'#ff890000')
   c.fillStyle=fill;c.fillRect(x-size,y-size,size*2,size*2);c.restore()
  }
  function glitter(x,y,size,angle){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(size*.71,size)
   c.fillStyle='#fffee3'
   c.beginPath();c.moveTo(0,-1)
   for(let q=0;q<4;q++){c.quadraticCurveTo(.12,-.12,1,0);c.rotate(Math.PI/2)}
   c.fill();c.restore()
  }
  function coinAt(item,time){
   const {i,spin,tilt}=item,p=point(item,time),f=p.f
   const radius=r*item.size*(.18+.82*ease(f/.16))*(1-.5*f**5)
   const angle=(quiet?.6:spin)*Math.PI*f+i*2.97
   const wide=max(.045,Math.abs(cos(angle)))
   const thick=.245*radius*Math.abs(sin(angle))
   aura(p.x,p.y,2.2*radius,.37)
   c.save();c.translate(p.x,p.y)
   c.rotate(tilt+.24*sin(f*6+i))
   // The edge stays visible when the face rotates out of view.
   if(thick>1){
    const metal=color(c.createLinearGradient(0,-radius,0,radius),'#fff8a2','#f79810','#ffe344','#c15800','#8a3600')
    c.fillStyle=metal
    c.fillRect(-thick*.5,-radius,thick,radius*2)
    c.beginPath();c.ellipse(-thick*.5,0,radius*wide,radius,0,0,tau);c.fill()
   }
   c.translate(thick*.5,0);c.scale(wide,1);c.rotate(.3*sin(angle*.42))
   c.drawImage(face,-radius,-radius,2*radius,2*radius)
   const sweep=(f*3.2+i*.42)%1
   if(sweep<.61){
    c.beginPath();c.arc(0,0,radius*.98,0,tau);c.clip()
    const offset=radius*(sweep*4-1.23)
    c.fillStyle=color(c.createLinearGradient(offset-radius*.48,0,offset+radius*.48,radius*.38),'#ffffec00','#fffed9ac','#ffffec00')
    c.fillRect(-radius,-radius,2*radius,2*radius)
   }
   c.restore()
   const light=sin(f*13+i)
   if(light>.5)glitter(p.x-.51*radius*wide,p.y-radius*.79,radius*(light-.5)*1.6,.24)
  }
  function trail(item,time){
   let p=point(item,time)
   c.lineCap='round'
   for(let n=1;n<=10;n++){
    const q=point(item,time-10*n),a=1-n/11
    c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y)
    c.lineWidth=r*.62*a;c.strokeStyle='rgba(255,176,25,'+.3*a+')';c.stroke()
    c.lineWidth=r*.19*a;c.strokeStyle='rgba(255,246,170,'+.82*a+')';c.stroke()
    p=q
   }
  }
  function sparks(x,y,t,k,n){
   if(t<0||t>=1)return
   c.save();c.globalAlpha=(1-t)**.74
   for(let i=0;i<n;i++){
    const a=2.4*i,dist=k*(.55+.45*sin(i*2.83+.73)**2)*ease(t)
    const sx=x+cos(a)*dist,sy=y+sin(a)*dist+t*t*k*.34
    const size=r*(.14+.27*((i*11)%7)/6)*(1-t*.7)
    if(i%3===0){aura(sx,sy,3*size,.84);glitter(sx,sy,size*1.65,t)}
    else{c.fillStyle=i%2?'#ffbf35':'#fff496';c.beginPath();c.arc(sx,sy,size*.4,0,tau);c.fill()}
   }
   c.restore()
  }
  function receipt(t){
   if(t>1160)return
   const pop=clamp(t/210),zoom=.67+.33*ease(pop)+.17*sin(pop*Math.PI)
   c.save();c.translate(cx,cy+r*(1.15-.95*ease(t/1150)));c.scale(zoom,zoom)
   c.globalAlpha=clamp(t/85)*clamp((1160-t)/300)
   const size=Math.round(2.94*r),text='+'+value
   c.font='bold '+size+'px Georgia,serif';c.textAlign='center';c.textBaseline='middle'
   c.lineJoin='round';c.lineWidth=r*.38;c.strokeStyle='#522301'
   c.shadowColor='#250d03d0';c.shadowBlur=r*.57;c.shadowOffsetY=4
   c.strokeText(text,0,0);c.shadowBlur=0;c.shadowOffsetY=0;c.shadowColor='transparent'
   c.fillStyle=color(c.createLinearGradient(0,-r*1.17,0,r*.95),'#ffffff','#fff4a8','#ffd24a','#ffa72a')
   c.fillText(text,0,0)
   glitter(c.measureText(text).width*.5+3,-r*.89,r*.73,.15)
   c.restore()
  }
  function glint(age,last){
   const b=bank.getBoundingClientRect()
   const t=clamp(age/(last?255:125)),a=1-t
   c.save();c.globalAlpha=a
   c.strokeStyle='#ffec81';c.lineWidth=1+2*a
   c.shadowBlur=15;c.shadowColor='#ffc540'
   c.beginPath();c.roundRect(b.x,b.y,b.width,b.height,12);c.stroke()
   c.clip();c.shadowBlur=0
   const x=b.x+(b.width+36)*ease(t)-18
   c.fillStyle=color(c.createLinearGradient(x-18,b.y,x+18,b.y+12),'#ffffc000','#fff9b676','#ffffc000')
   c.fillRect(b.x,b.y,b.width,b.height);c.restore()
  }
  function finish(){
   if(finished)return
   finished=true;cancelAnimationFrame(frame);clearTimeout(timeout)
   if(credited<count)amount.textContent=to
   cv.remove();active=null;resume()
  }
  function tick(now){
   const t=max(0,now-start)
   if(t>=duration){finish();return}
   if(innerWidth!==w||innerHeight!==h)resize()
   let b=target.getBoundingClientRect()
   dx=b.x+b.width*.5;dy=b.y+b.height*.5
   c.clearRect(0,0,w,h)
   if(t<545){
    const f=t/545
    aura(cx,cy,r*(3+7*ease(f)),.9*(1-f))
    c.beginPath();c.arc(cx,cy,r*7*ease(f),0,tau)
    c.strokeStyle='rgba(255,235,154,'+.88*(1-f)**2+')';c.lineWidth=r*.35*(1-f);c.stroke()
   }
   if(!quiet)sparks(cx,cy,t/890,r*10.1,36)
   const flying=mint.filter(m=>t>=m.launch&&t<m.arrive)
   if(!quiet)for(const coin of flying)trail(coin,t)
   for(const coin of flying)coinAt(coin,t)
   receipt(t)
   const landed=mint.filter(m=>t>=m.arrive).length
   if(landed>credited){
    credited=landed
    amount.textContent=from+Math.round(value*landed/count)
    const last=landed===count
    const tone=800+700*landed/count
    ping(tone,last?.34:.105,.047,'sine',0)
    ping(tone*2.63,.068,.012,'sine',.003)
   }
   if(landed){
    const age=t-mint[landed-1].arrive,last=landed===count
    glint(age,last)
    aura(dx,dy,r*(last?2.45:1.78),.61*clamp(1-age/200))
    glitter(dx+r*.31,dy-r*.42,r*clamp(1-age/190),.23)
    sparks(dx,dy,age/(last?280:137),r*(last?3.13:1.74),last?16:6)
   }
   frame=requestAnimationFrame(tick)
  }
  amount.textContent=from
  ping(235,.11,.08,'triangle',0);ping(1720,.18,.043,'sine',.052)
  timeout=setTimeout(finish,duration+85)
  frame=requestAnimationFrame(tick)
  return active
 }
 return {rain}
}
