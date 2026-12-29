// Check the transforms used by WebGL and Studio, after rounding for JSON.
const assert=require('node:assert/strict'),fs=require('fs'),p=require('path');
for(const {id} of require('./cast.json')){
 const dir=p.resolve(__dirname,'..',id==='Thorn'?'../ThornR6/V2':id);
 const parts=require(p.join(dir,'Parts.json')),clips=require(p.join(dir,'Motion.json'));
 const legs=parts.filter(q=>q.group==='Body'&&q.bone.endsWith(' Leg'));
 assert.equal(legs.length,2);
 const log={};
 for(const [name,frames] of Object.entries(clips)){
  assert.equal(frames.length,name==='Walk'?31:91);
  let worst=0,peak=[0,0],loop=0;
  for(const [key,a] of Object.entries(frames[0]))for(let i=0;i<12;i++)
    loop=Math.max(loop,Math.abs(a[i]-frames.at(-1)[key][i]));
  for(const frame of frames){
   const soles=legs.map(({bone,verts:v},j)=>{
    const m=frame[bone];let y=Infinity;
    for(let i=0;i<v.length;i+=3)y=Math.min(y,m[1]+m[6]*v[i]+m[7]*v[i+1]+m[8]*v[i+2]);
    peak[j]=Math.max(peak[j],y);return y
   });
   worst=Math.max(worst,Math.abs(Math.min(...soles)));
  }
  assert(worst<.0001&&loop<.00001,id+' '+name+' '+worst);
  if(name==='Walk')assert(peak.every(y=>y>.18));
  log[name]={frames:frames.length,maxLoopError:loop,maxSupportError:worst,peakLift:peak};
 }
 fs.writeFileSync(p.join(dir,'Contacts.json'),JSON.stringify(log,null,2));console.log(id,log.Walk.maxSupportError);
}
