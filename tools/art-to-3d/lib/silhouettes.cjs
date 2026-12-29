'use strict'
const {dep}=require('./deps.cjs')
const sharp=dep('sharp')

// The sheet can have letterboxing. Estimate its actual background just inside
// the imported frame, independently of the colour used to pad the square.
function background(data,n,[w,h]){
 const k=n/Math.max(w,h),dx=Math.floor((n-w*k)/2)+2,dy=Math.floor((n-h*k)/2)+2
 const channels=[[],[],[]]
 function add(x,y){
  for(let c=0;c<3;c++)channels[c].push(data[(x+y*n)*3+c])
 }
 for(let x=dx;x<n-dx;x++){add(x,dy);add(x,n-dy-1)}
 for(let y=dy;y<n-dy;y++){add(dx,y);add(n-dx-1,y)}
 return channels.map(a=>a.sort((x,y)=>x-y)[a.length>>1])
}

// Find connected objects on the whole sheet. A profile can extend past a
// third of the image, so cutting into six equal rectangles loses details.
function components(rgb,n,bg,threshold,frame){
 const labels=new Int32Array(n*n),queue=new Int32Array(n*n),boxes=[]
 const k=n/Math.max(...frame)
 const dx=Math.round((n-frame[0]*k)/2),dy=Math.round((n-frame[1]*k)/2)
 for(let y=dy;y<n-dy;y++)for(let x=dx;x<n-dx;x++){
  const i=x+y*n,p=i*3
  const d=(rgb[p]-bg[0])**2+(rgb[p+1]-bg[1])**2+(rgb[p+2]-bg[2])**2
  if(d>threshold**2)labels[i]=-1
 }
 for(let i=0;i<labels.length;i++){
  if(labels[i]!==-1)continue
  const id=boxes.length+1
  let l=n,t=n,r=0,b=0,count=1
  queue[0]=i;labels[i]=id
  for(let j=0;j<count;j++){
   const p=queue[j],x=p%n,y=Math.floor(p/n)
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
   for(let v=Math.max(0,y-1);v<=Math.min(n-1,y+1);v++)
    for(let u=Math.max(0,x-1);u<=Math.min(n-1,x+1);u++){
     const a=u+n*v
     if(labels[a]===-1){labels[a]=id;queue[count++]=a}
    }
  }
  boxes.push({id,l,t,w:r-l+1,h:b-t+1,count})
 }
 const main=boxes.filter(o=>o.count>n*n*.001).sort((a,b)=>b.count-a.count)
 if(main.length<6||main[6]?.count>main[5].count*.2)
  throw Error('Expected six isolated silhouettes in a 3 × 2 layout, found '+main.length+'. Check background, margins and draft.threshold.')
 const views=main.slice(0,6).sort((a,b)=>a.t+a.h/2-b.t-b.h/2)
 const ordered=[]
 for(const row of [views.slice(0,3),views.slice(3)]){
  row.sort((a,b)=>a.l+a.w/2-b.l-b.w/2)
  for(const o of row){
   const col=ordered.length%3,half=Math.floor(ordered.length/3)
   if(Math.abs((o.l+o.w/2)/n*3-col-.5)>.49||
      Math.abs((o.t+o.h/2)/n*2-half-.5)>.49||
      o.l<=dx||o.t<=dy||o.l+o.w>=n-dx||o.t+o.h>=n-dy)
    throw Error('Clipped or misplaced silhouette '+(ordered.length+1)+'. Leave margins around each view.')
   ordered.push(o)
  }
 }
 return {ordered,labels}
}

function cutout({l,t,w,h,id},labels,rgb,n){
 const mask=Buffer.alloc(w*h),pixels=Buffer.alloc(w*h*3)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const p=l+x+n*(t+y),q=x+w*y
  if(labels[p]===id)mask[q]=255
  for(let c=0;c<3;c++)pixels[q*3+c]=rgb[p*3+c]
 }
 const inside=(u,v)=>u>=0&&u<1&&v>=0&&v<1&&!!mask[Math.floor(v*h)*w+Math.floor(u*w)]
 return {box:[l,t,w,h],w,h,mask,pixels,inside}
}

// Some sheets draw the underside looking down through the object. Only
// correct a clear disagreement, as near-symmetric shapes give no evidence.
function alignBottom(top,bottom,flip){
 if(flip===undefined){
  let advantage=0
  for(let y=0;y<48;y++)for(let x=0;x<48;x++){
   const u=(x+.5)/48,v=(y+.5)/48,a=top.inside(u,v)
   advantage+=Number(a!==bottom.inside(u,1-v))-Number(a!==bottom.inside(u,v))
  }
  flip=advantage>48*48*.1
 }
 if(flip){
  for(const [data,stride] of [[bottom.mask,bottom.w],[bottom.pixels,bottom.w*3]]){
   const src=Buffer.from(data)
   for(let y=0;y<bottom.h;y++)src.copy(data,(bottom.h-y-1)*stride,y*stride,(y+1)*stride)
  }
 }
 return flip
}

// Extend the colours from one pixel inside each contour. Background must
// never leak through the UV seams, even after JPEG compression and mipmaps.
function bleed({w,h,pixels,mask}){
 const seen=Buffer.alloc(w*h),queue=new Int32Array(w*h),data=Buffer.from(pixels)
 let end=0
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=x+y*w
  if(mask[i]&&mask[i-1]&&mask[i+1]&&mask[i-w]&&mask[i+w]){
   seen[i]=1;queue[end++]=i
  }
 }
 if(!end)throw Error('Silhouette is too thin for texture projection')
 function visit(i,j){
  if(seen[j])return
  seen[j]=1;queue[end++]=j
  for(let c=0;c<3;c++)data[j*3+c]=data[i*3+c]
 }
 for(let k=0;k<end;k++){
  const i=queue[k]
  if(i%w)visit(i,i-1)
  if(i%w<w-1)visit(i,i+1)
  if(i>=w)visit(i,i-w)
  if(i+w<w*h)visit(i,i+w)
 }
 return data
}

async function atlas(mesh,views,size){
 const {maps,colors}=require('./projection.cjs').projections(mesh,views,views.map(bleed))
 const tw=Math.floor(size/3),th=Math.floor(size/2),pad=6
 const tiles=await Promise.all(views.map(async (view,i)=>{
  const {w:width,h:height}=view,left=i%3*tw,top=Math.floor(i/3)*th
  const raw={width,height,channels:3}
  const w=tw-2*pad,h=th-2*pad
  view.uv=(u,v)=>[(left+pad+.5+u*(w-1))/size,(top+pad+.5+v*(h-1))/size]
  const input=await sharp(colors[i],{raw}).resize(w,h,{fit:'fill'})
   .extend({top:pad,bottom:pad,left:pad,right:pad,extendWith:'copy'}).png().toBuffer()
  const ref=await sharp(view.pixels,{raw}).joinChannel(view.mask,{raw:{width,height,channels:1}})
   .webp({quality:92}).toBuffer()
  view.preview='data:image/webp;base64,'+ref.toString('base64')
  return {input,left,top}
 }))
 const texture=await sharp({create:{width:size,height:size,channels:3,background:'#101b35'}})
  .composite(tiles).jpeg({quality:95,chromaSubsampling:'4:4:4'}).toBuffer()
 return {texture,maps}
}

async function analyze(file,job,asset){
 const n=job.sheetSize,frame=asset.sheetFrame||[n,n]
 const {threshold=32,swapSides=false,flipBottom}=asset.draft||{}
 if(flipBottom!==undefined&&typeof flipBottom!=='boolean')throw Error('Invalid draft.flipBottom')
 if(!Number.isFinite(threshold)||threshold<1||threshold>255||typeof swapSides!=='boolean')throw Error('Invalid draft threshold or swapSides')
 if(n<128||n>4096||frame.length!==2||!frame.every(v=>Number.isInteger(v)&&v>0)||Math.min(...frame)*n/Math.max(...frame)<48)
  throw Error('Invalid sheet frame or size for draft')
 const im=sharp(file)
 const meta=await im.metadata()
 if(meta.width!==n||meta.height!==n)throw Error('Wrong sheet size '+file)
 const rgb=await im.flatten({background:'#0e1933'}).toColourspace('srgb').raw().toBuffer()
 const bg=background(rgb,n,frame)
 const {ordered,labels}=components(rgb,n,bg,threshold,frame)
 if(swapSides)[ordered[2],ordered[3]]=[ordered[3],ordered[2]]
 const views=ordered.map(box=>cutout(box,labels,rgb,n))
 return {views,bg,flipped:alignBottom(views[4],views[5],flipBottom)}
}
module.exports={analyze,atlas}
