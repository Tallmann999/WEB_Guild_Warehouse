// Build repeatable full HD PBR masters and client-side EditableImage buffers.
const fs=require('node:fs'),sharp=require('sharp'),{zstdCompressSync}=require('node:zlib')
const root='Materials/', out=root+'HD/'
const specs={
 // relief, base roughness, contrast, saturation, exposure (linear byte space)
 Oak:   [2.4,157,1.05,.68,1.02],
 Floor: [1.9,134,1,.70,.9],
 Slate: [3.3,207,1,.86,1.0],
 Lime:  [4.5,222,1.33,.82,.88],
 Roof:  [2.3,146,.92,.86,1],
 Details:[1.28,175,.93,.95,1.02],
 Cloth: [1.1,221,.79,.86,1],
}
const blocks={}, layout={}
const byte=x=>Math.min(255,Math.max(0,Math.round(x)))
const wrap=(v,m)=>(v+m)%m
function blendEdge(pixels,w,h,n,horizontal) {
 const step=horizontal?3:w*3, len=horizontal?w:h
 for(let row=0;row<(horizontal?h:w);row++){
  let start=row*(horizontal?w*3:3)
  for(let i=0;i<n;i++) {
   let t=i/n, a=.5*(1-t*t*(3-2*t))
   for(let c=0;c<3;c++){
    const l=start+i*step+c,r=start+(len-i-1)*step+c
    let d=a*(pixels[r]-pixels[l])
    pixels[l]=byte(pixels[l]+d);pixels[r]=byte(pixels[r]-d)
   }
  }
 }
}
function rgb(data,width,height){return sharp(data,{raw:{width,height,channels:3}})}
async function make(key){
 const [relief,roughness,contrast,saturation,exposure]=specs[key]
 const W=1920,H=1080
 let px=await sharp(root+'Source/'+key+'.png').removeAlpha().resize(W,H,{fit:'fill'}).raw().toBuffer()
 // Reduce baked orange highlights. Preserve the underlying tonal contrasts.
 const base=key==='Lime'?212:120
 for(let i=0;i<px.length;i+=3){
  let l=px[i]*.26+px[i+1]*.6+px[i+2]*.14
  for(let j=0;j<3;j++)px[i+j]=byte(((l+(px[i+j]-l)*saturation-base)*contrast+base)*exposure)
 }
 blendEdge(px,W,H,key==='Oak'?42:14,true)
 blendEdge(px,W,H,key==='Floor'?2:14,false)
 await rgb(px,W,H).png().toFile(out+key+'-Color.png')
 for(const [w,h] of [[W,H],[1024,576]]){
  const n=w*h
  const p=w===W?px:await rgb(px,W,H).resize(w,h,{fit:'fill'}).raw().toBuffer()
  const height=new Float32Array(n),normal=Buffer.alloc(3*n),rough=Buffer.alloc(n),metal=Buffer.alloc(n)
  for(let i=0;i<n;i++){
   let l=(.26*p[3*i]+.6*p[3*i+1]+.14*p[3*i+2])/255
   let cavity=key==='Slate'||key==='Floor'||key==='Roof'?Math.max(0,.35-l):0
   height[i]=l-cavity*1.35
   const brass=key==="Details" && i%w>=w/2 && i<n/2
   rough[i]=byte((brass?98:roughness)+(0.5-l)*47+cavity*57)
   if(brass)metal[i]=173
  }
  // Wrap derivatives across tile boundaries. Green is +Y (OpenGL).
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x
   let dx=0,dy=0
   for(let r of [1,3,7]){
    const f=relief*(r===1?1:r===3?.46:.21)
    dx+=f*(height[y*w+wrap(x-r,w)]-height[y*w+wrap(x+r,w)])
    dy+=f*(height[wrap(y+r,h)*w+x]-height[wrap(y-r,h)*w+x])
   }
   const norm=127.5/Math.sqrt(1+dx*dx+dy*dy)
   normal[3*i]=byte(127.5+norm*dx);normal[3*i+1]=byte(127.5+norm*dy);normal[3*i+2]=byte(127.5+norm)
  }
  const gloss=sharp(rough,{raw:{width:w,height:h,channels:1}})
  const metalness=sharp(metal,{raw:{width:w,height:h,channels:1}})
  if(w===W){
   if(key==="Details")await metalness.toColourspace("b-w").png().toFile(out+key+"-Metalness.png")
   await rgb(normal,w,h).png().toFile(out+key+'-Normal.png')
   await gloss.toColourspace('b-w').png().toFile(out+key+'-Roughness.png')
  }else{
   layout[key]={}
   for(let [kind,image,width] of [['ColorMap',rgb(p,w,h),w],['NormalMap',rgb(normal,w,h),w],['RoughnessMap',gloss,256],...(key==='Details'?[['MetalnessMap',metalness,256]]:[])]){
    const block='Map'+key+kind
    let buf=await image.resize(width,width*9/16).toColourspace('srgb').ensureAlpha().raw().toBuffer()
    if(buf.length!==4*width*width*9/16)throw Error('Incorrect texture size '+block)
    blocks[block]=zstdCompressSync(buf).toString('base64')
    layout[key][kind]={block,width}
   }
  }
 }
 console.log(key,'ready')
}
async function generate(){
 fs.mkdirSync(out,{recursive:true})
 let entries=[],i=0
 for(let k in specs){
  await make(k)
  if(k==='Details')continue
  const input=await sharp(out+k+'-Color.png').resize(480,270).png().toBuffer()
  entries.push({input,top:Math.floor(i/2)*270,left:i%2*480});i++
 }
 await sharp({create:{width:960,height:810,channels:3,background:'black'}}).composite(entries).jpeg({quality:92}).toFile(root+'Preview.jpg')
 fs.writeFileSync(root+'maps.json',JSON.stringify({layout,blocks}))
}
generate().catch(e=>{console.error(e);process.exitCode=1})