// Coordinates refer to a single 380 x 380 quadrant of the recovered artwork.
const {sin,cos,hypot,PI,min,max,abs,exp,sqrt,atan2}=Math,tau=2*PI
const clip=(x,l=0,h=1)=>max(l,min(h,x)),ramp=(x,l,h)=>{let t=clip((x-l)/(h-l));return t*t*(3-2*t)}
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const bell=(x,y,w,h)=>exp(-((x/w)**2+(y/h)**2))
import {createRelief} from './relief.mjs'
export function sculpt(id,{T,P,F,parts,seq,shell,tube,oval,torus}){
 const last=()=>parts.at(-1)
 const relief=createRelief({T,P,F,parts})
 if(id===59){
  const rim=[[40,87],[84,115],[100,111],[138,114],[157,95],[165,74],[157,38],[185,42],[204,23],[231,54],[259,80],[265,101],[291,132],[315,161],[340,205],[349,229],[345,251],[350,282],[346,310],[338,337],[326,294],[312,265],[293,254],[282,273],[260,280],[240,271],[222,257],[206,249],[188,234],[174,247],[140,279],[134,258],[114,266],[118,241],[103,236],[77,250],[58,243],[42,230],[58,211],[51,181],[39,166],[52,153],[44,140],[53,132]]
  const eyes=[[211,182,32,31,0],[306,211,18,35,-.43],[121,169,17,13,-.54],[231,237,10,12,0]]
  const guides=[[204,66],[255,142],[258,196],[70,144],[303,248],[134,211],[182,132],[151,126],[221,112]]
  for(let [i,[X,Y,w,h,a]] of eyes.entries()){
   guides.push([X,Y])
   for(let r of (i<2?[.75,1.14]:[1.09]))for(let k=0;k<(i<2?9:6);k++){
    const x=w*r*cos(tau*k/(i<2?9:6)),y=h*r*sin(tau*k/(i<2?9:6))
    guides.push([X+x*cos(a)-y*sin(a),Y+x*sin(a)+y*cos(a)])
   }
  }
  relief('Cranium','bone',628,rim,[],guides,(x,y,e)=>{
   let depth=8+24*ramp(e,0,38)+17*bell(x-191,y-168,114,94)+8*bell(x-263,y-154,18,110)
   depth-=19*bell(x-154,y-123,52,16)
   for(let [i,[X,Y,w,h,a]] of eyes.entries()){
    const r=hypot(((x-X)*cos(a)+(y-Y)*sin(a))/w,((y-Y)*cos(a)-(x-X)*sin(a))/h)
    depth=mix([depth],[i<2?5:21],ramp(r,1.13,.53))[0]+4*exp(-(((r-1.11)*5)**2))
   }
   return [0,max(4,depth)*(.4+.6*ramp(y,327,272))]
  },.012)
  tube('Occipital',[[156,135,-6,16],[132,124,-4,23],[116,111,-2,19],[112,93,0,14],[115,77,2,8],[122,61,3,1]],7,'crest')
  const teeth=[[177,220,4,0,261,10],[199,226,-10,-20,289,15],[211,241,13,-4,282,10],[241,257,8,-11,317,12],[277,259,7,3,334,15],[299,250,-6,6,308,10]]
  teeth.forEach(([x,y,z,dx,Y,w],i)=>{
   tube('Fang_'+i,[0,.23,.58,.998].map(t=>[x+t*dx+5*sin(t*PI),y+(Y-y)*t,z*(1+.28*t),w*(1-t*t*.98)*(.75+.3*sin(PI*t))]),6,'ivory')
   Object.assign(last(),{x,y,z,dx,Y,w})
  })
 }
 else if(id===60){
  // The knobs sit in two staggered rows. Peaks lean away from their roots.
  const spines=[[71,257,17,85,123,29],[118,202,-16,180,38,38],[181,224,18,232,76,33],[247,210,-20,299,69,32],[302,210,-8,320,130,21],[217,248,62,246,199,16],[319,213,15,334,174,11]]
  shell('Ridge',seq(12,i=>seq(9,k=>{
   const t=i/11,a=tau*k/9,r=(.16+.89*sin(PI*t)**.54)*(1+.12*sin(2.4*i+1.9*k))
   return [23+t*330+5*cos(3*a),265-49*t+48*r*cos(a)+6*sin(3*i+a),56*r*sin(a)]
  })),'hide')
  spines.forEach(([x,y,z,X,Y,w],i)=>{
   const n=i<5?8:4,m=i<5?6:4,lean=i===0?-12:-8
   const axis=t=>[x+(X-x)*t*t+lean*sin(t*PI),y+(Y-y)*t,z+7*sin(t*PI+i)-3*t]
   const rings=seq(m,j=>seq(n,k=>{
    const t=j/(m-1),[u,v,d]=axis(t),a=tau*k/n,r=w*(.034+.99*(1-t)**.81+.088*sin(PI*t))
    return [u+r*cos(a),v+.29*r*cos(a),d+r*sin(a)]
   }))
   shell('Spine_'+i,rings,'horn')
   Object.assign(last(),{horn:i,x,y,X,Y,w,z,lean})
   if(i>=5)return
   const rows=seq(3,j=>seq(8,k=>{
    const a=tau*k/8,r=w*[1.22,1.31,1.055][j]
    return [x+r*cos(a)-3*j,y+[21,-3,-23][j]+(j===2?10*cos(PI*k):4*sin(k*3.1+i)),z+r*sin(a)]
   }))
   shell('Socket_'+i,rows,'hide')
  })
 }else if(id===61){
  const rim=[[165,20],[179,23],[230,63],[290,117],[307,149],[315,172],[300,166],[294,175],[309,195],[314,215],[320,227],[317,244],[319,275],[314,361],[299,325],[284,304],[273,295],[264,304],[260,294],[251,282],[241,291],[234,288],[222,302],[194,356],[195,315],[188,285],[177,291],[173,263],[166,262],[153,276],[151,267],[120,295],[77,327],[99,288],[110,249],[113,220],[109,198],[99,198],[108,182],[104,169],[91,163],[66,170],[104,132],[140,80]]
  const holes=[[[246,258],[247,245],[253,238],[263,249],[262,263],[272,269],[274,282],[268,287],[258,278],[252,273],[246,277],[241,269]],[[228,203],[231,194],[236,200],[234,214]]]
  const depth=(x,y)=>11*sin((y-18)*.012)+19*sin((x-169)*.041)*ramp(y,19,228)+.038*(x-200)
  relief('Patagium','skin',540,rim,holes,[[170,86],[179,149],[150,209],[211,170],[216,260],[265,188],[298,255],[123,152]],(x,y,e)=>[depth(x,y),1.2+3*ramp(e,0,23)])
  const ray=(name,pts,n)=>tube(name,pts.map(([x,y,r,d=0])=>[x,y,depth(x,y)+d,r]),n,'ray')
  ray('Leading',[[166,19,9],[176,28,8],[195,41,7],[221,62,7],[244,79,6],[265,96,7],[281,111,8],[299,130,9]],7)
  ray('Finger_A',[[163,22,6],[172,68,6],[176,102,5],[171,146,5],[161,183,5],[146,221,5],[124,264,4],[100,296,3],[76,327,1]],6)
  ray('Finger_B',[[173,28,6],[188,67,6],[199,106,5],[209,158,5],[215,204,5],[216,250,5],[211,293,4],[205,323,3],[195,355,1]],5)
  ray('Hook',[[293,123,10,1],[305,136,13,3],[316,150,10,9],[325,169,8,16],[331,190,5,21],[331,206,1,24]],6)
  oval('Wrist',168,22,depth(168,20),22,14,15,7,3,'joint')
  oval('Knuckle',299,130,depth(299,130)+4,17,17,18,6,3,'joint')
 }
 else if(id===62){
  const profile=[[-1,-.72],[-.93,-1],[.21,-1],[.94,-1],[1,-.55],[1,.64],[.93,1],[.21,1],[-.95,1]]
  for(let roll of [0,1]){
   const surface=[]
   const rows=seq(20,j=>profile.map(([v,u])=>{
    const f=j/19,s=(roll?-1:1),pinch=1-.18*exp(-(((v-.21)/.35)**2))
    const a=(roll?.15:.61)+(j-19)*.573+.42*v*ramp(f,.7,1)
    const r=(13+3.3*j+u*(7+5*f))*pinch
    const l=sin(j*3.4+roll*4+v)*5+3*sin(j*1.1-v)
    surface.push([f,v,u])
    return [185+v*(157+7*f)+l*abs(v)-11*sin(a)*ramp(-v,.3,1),182-s*(51+4*abs(v-.19)*sin(PI*f))+s*r*sin(a)+3*v+6*ramp(j,17,19), r*cos(a)+3*sin(f*PI+roll)+1.2*v+9*ramp(j,17,19)]
   }))
   shell('Scroll_'+roll,rows,'leather')
   // Bridge corresponding lips instead of spanning the cinched section
   // with a fan that can cut through the curled edge.
   const obj=last(),caps=obj.begin+obj.count-18
   const positive=F[caps+1].indexOf(obj.start+171)
   const forward=F[caps+1][(positive+1)%3]===obj.start+172
   F.length=caps
   for(let end of [0,1]){
    const a=obj.start+end*171,mid=obj.end-2+end
    P[mid].copy(P[a+2]).lerp(P[a+7],.5).lerp(P[a+1],.32)
    surface.push([(end?1:0),-.156,-.32])
    for(const f of [[0,1,8],[1,2,9],[2,7,9],[7,1,9],[1,7,8],[2,3,6],[2,6,7],[3,4,5],[3,5,6]]){
     if(!!end!==forward)f.reverse()
     F.push(f.map(k=>k===9?mid:a+k))
    }
   }
   Object.assign(last(),{roll,surface})
  }
  for(const s of [-1,1]){
   torus(0,0,0,130,64,10,'rope',14,4)
   const part=last();part.name='Binding_'+s;part.surface=[]
   for(let j=0;j<14;j++)for(let k=0;k<4;k++){
    const a=j*tau/14,b=k*tau/4,h=j<=7?j:14-j
    const Y=[122,110,79,38,-38,-79,-110,-122][h]
    const Z=(j<=7?1:-1)*[0,43,69,76,76,69,43,0][h]
    P[part.start+4*j+k].set(222+10*s+10*sin(b)+4*cos(a),-181-Y-10*cos(b)*cos(a),Z+10*cos(b)*sin(a))
    part.surface.push([cos(a),sin(a),cos(b),sin(b)])
   }
  }
  torus(0,0,0,17,15,9,'knot',7,4)
  last().name='Knot'
  for(let i=last().start;i<last().end;i++){
   let p=P[i];p.set(224+p.x,-162+p.z,84+p.y+2*sin(atan2(p.z,p.x)*3))
  }
 }else if(id===63){
  // The shattered facets are staggered in depth to retain all four profiles.
  const pieces=[
   [412,-28,31,[[87,305],[85,270],[91,191],[86,178],[100,143],[111,81],[144,40],[139,64],[172,24],[202,13],[189,49],[185,87],[209,60],[231,47],[224,81],[235,81],[219,108],[213,131],[184,152],[159,182],[148,207],[129,224]],[[149,90],[142,73],[137,100],[158,79],[154,104],[112,191],[105,196],[118,180],[161,120],[124,176],[102,238]]],
   [232,43,24,[[170,194],[208,201],[252,244],[267,271],[306,318],[311,347],[268,331],[256,336],[232,310],[215,292],[187,269],[175,248]],[[253,290],[239,276],[250,309],[265,302],[222,257],[258,269]]],
   [196,31,24,[[209,177],[224,147],[250,123],[268,84],[282,104],[290,144],[282,177],[277,225],[242,196]],[[239,172],[265,140],[273,121],[265,187]]],
   [160,1,18,[[108,342],[119,305],[117,292],[148,254],[186,294],[176,312],[145,322]],[[146,302],[151,281],[166,293]]]]
  pieces.forEach(([budget,Z,H,rim,guides],j)=>{
   relief('Shard_'+j,'shard',budget,rim,[],guides,(x,y,e)=>{
    const pore=j===0?.73*bell(x-149,y-90,9,16)+.65*bell(x-112,y-191,6,9):j===1?.71*bell(x-253,y-290,12,16):0
    const line=[189-.35*y,10+.83*y,308-.41*y,228-.27*y][j]
    let h=H*(.23+.46*ramp(e,0,23)+.35*exp(-abs(x-line)/14)+.042*sin(x*.5+y*.3))
    return [Z+6*cos(y*.027+j)+.08*(x-160),h*(1-pore)]
   },.022)
   last().shard=j
   if(j===1||j===2)for(let k=last().start;k<last().end;k++)P[k].y+=j===1?-6:6
  })
 }else throw Error('Unknown trophy '+id)
}

export function paint(id,p,x,y,z,nx,ny,nz,color,local){
 const K=167.5/380,col=(v,u,h)=>color(v,u*K,h*K)
 const back=ramp(-nz,-.24,.24),pair=(X,Y)=>mix(col(0,X,Y),col(1,380-X,Y),back)
 const side=nx<0?2:3,sx=nx<0?1:-1
 const shade=(c,f)=>c.map(q=>q*f)
 if(id===59){
  if(p.mat==='ivory'){
   let t=clip((y-p.y)/(p.Y-p.y)),u=clip((x-p.x-p.dx*t-5*sin(t*PI))/p.w,-1,1)
   const source=col(0,279+u*10,274+52*t)
   return [shade(mix(source,[242,206,171],.28),(.78+.18*abs(nz)+.11*t)*(1-.18*u)),.4]
  }
  if(p.mat==='crest'){
   const t=clip((y-63)/65)
   const tooth=col(0,120-6*sin(PI*t)+7*nx,72+43*t)
   return [shade(tooth,1.1-.42*t),.57]
  }
  const main=pair(x,y)
  const flank=col(side,190+sx*z*.67,clip(22+(y-23)*1.03,29,342))
  const blend=.57*ramp(abs(nx)-abs(nz),.15,.85)
  let c=mix(main,flank,blend)
  const r=min(hypot((x-210)/32,(y-182)/32),hypot((x-306-.43*(y-211))/20,(y-211)/34))
  const hollow=1-ramp(r,.73,1.1)
  c=shade(c,(1-.2*hollow)*(.84+.19*abs(nz)))
  return [c,.62+.22*hollow]
 }
 if(id===60){
  if(p.mat==='horn'){
   const t=clip((y-p.y)/(p.Y-p.y)),cx=p.x+(p.X-p.x)*t*t+p.lean*sin(PI*t)
   const u=clip((x-cx)/(p.w*(.14+(1-t)**.81)),-1,1)
   const h=.14+.81*t
   const X=118+62*h*h-8*sin(PI*h),Y=187-147*h
   let c=pair(X+u*26*(1-h)**.65,Y)
   let gloss=exp(-(((u+.31)*12)**2))*(.62+.38*sin(53*t+3*p.horn))
   c=mix(c,[174,28,21],.26)
   return [shade(mix(c,[255,212,162],.48*gloss),.55+.53*ramp(t,0,.51)+.06*abs(nz)),.26+.11*(1-t)]
  }
  let f=pair(x,y)
  let dark=col(1,195+29*sin(x*.047+y*.021+z*.04),239+17*sin(y*.064+z*.041))
  if(f[0]>f[1]*2.05||f[0]<39)f=dark
  return [shade(mix(f,dark,.24+.63*ramp(abs(nx),.62,.91)),.83+.18*abs(nz)+.1*sin(x*.21)*sin(y*.19)),.79]
 }
 if(id===61){
  if(p.mat==='skin'){
   const c=pair(x,y)
   const d=.94+.09*sin(.036*x+.008*y)
   return [shade(c,d),.72]
  }
  let c=pair(x,y)
  const joint=p.mat==='joint',claw=p.name==='Hook'
  if(c[0]>1.8*c[1]||c[0]<64)c=col(0,175+6*nx,18+5*ny)
  const ivory=claw?[247,207,146]:joint?[219,163,91]:[193,123,72]
  let f=.74+.25*abs(nz)+.08*cos(4*x-3*y)
  return [shade(mix(c,ivory,.36),f),claw?.3:.52]
 }
 if(id===62){
  if(p.mat==='knot')return [shade(col(0,230+.77*(x-224),158+.71*(y-162)),1.09),.65]
  if(p.mat==='rope'){
   const [u,v,c,d]=local,a=atan2(v,u)
   const phase=54*a+2.8*d
   const raw=col(0,219+5*d+2*u,112+23*sin(4*a))
   const light=.84+.16*c+.18*cos(phase)-.27*ramp(-cos(phase),.71,1)+.06*sin(phase*4)
   return [shade(mix(raw,[206,141,72],.48),light),.69]
  }
  const [f,v,u]=local,edge=ramp(abs(v),.93,1)
  // The binding is a separate solid. Sample hide on either side of it.
  const X=v<.21?315+96*(v-.21):55+88*(v-.21)
  const Y=p.roll?242+.64*(y-239):124+.64*(y-126)
  let c=col(1,clip(X,67,315),Y)
  const front=col(0,clip(v<.21?197+66*(v-.21):251+96*(v-.21),111,326),p.roll?235+.49*(y-236):111+.4*(y-126))
  const cut=col(0,272+27*sin(23*f+u),68+23*cos(34*f-2*u))
  c=mix(c,front,ramp(z,8,47)*.36)
  // Overlay fine grain in material space, keeping the large highlights straight.
  const grain=col(1,212+((v+1)*261)%84,206+((f*631+u*5+12)%72))
  const g=clip((grain[0]-119)*.26,-18,18)
  c=c.map(channel=>channel+g)
  c=mix(c,cut,.46*edge+.42*ramp(f,.97,1))
  const light=(.84+.21*u+.33*edge)*(.55+.55*f)*(1-.19*ramp(abs(x-222),28,16))
  return [shade(c,light),.68-.14*u]
 }
 if(id===63){
  const dy=p.shard===1?6:p.shard===2?-6:0
  let base=pair(x,y-dy)
  const [cx,cz]=[[153,-28],[237,27],[247,31],[144,-2]][p.shard]
  let flank=col(side,190+sx*(z+(cx-184)*.17),y)
  let weight=ramp(abs(nx)-abs(nz),.03,.82)
  const porous=col(0,261+7*sin(x*.11+y*.04),155+19*cos(y*.1+z*.13))
  if(flank[0]<61||flank[2]>208)flank=porous
  let c=mix(base,mix(flank,porous,.32),weight*.72)
  return [shade(c,.85+.15*abs(nz)+.035*sin((z-cz)*1.3)),.69]
 }
 throw Error('No finish '+id)
}
