const fs=require('fs'),parts=JSON.parse(fs.readFileSync('Source/geometry.json'));
let grid=new Map(),count=0,overlap=0,smallest=Infinity,largest=0,bounds=0;
function separated(A,B){
 for(let k=0;k<3;k++){
  const [x,y]=A[k],[u,v]=A[(k+1)%3],project=([a,b])=>(a-x)*(v-y)-(b-y)*(u-x);
  const orient=Math.sign(project(A[(k+2)%3]));
  if(B.every(p=>project(p)*orient<=1e-7))return true
 }
 return false
}
for(const {name,uv} of parts)for(let i=0;i<uv.length;i+=6){
 const [x,y,u,v,s,t]=uv.slice(i,i+6).map(n=>n*2048);
 let area=Math.abs((u-x)*(t-y)-(s-x)*(v-y))*.5;
 smallest=Math.min(smallest,area);largest=Math.max(largest,area);
 if(Math.min(x,y,u,v,s,t)<0||Math.max(x,y,u,v,s,t)>2048)bounds++;
 const pts=[[x,y],[u,v],[s,t]],tested=new Set();
 for(let a=Math.floor(Math.min(x,u,s)/32);a<=Math.floor(Math.max(x,u,s)/32);a++)for(let b=Math.floor(Math.min(y,v,t)/32);b<=Math.floor(Math.max(y,v,t)/32);b++){
  const key=a*100+b;
  if(!grid.has(key))grid.set(key,[]);
  for(let prev of grid.get(key))if(!tested.has(prev)){
    tested.add(prev);
    if(!separated(prev,pts)&&!separated(pts,prev))overlap++
  }
  grid.get(key).push(pts)
 }
 count++
}
const out={triangles:count,overlappingPairs:overlap,outOfBounds:bounds,smallestTexelArea:smallest,largestTexelArea:largest};
console.log(out);fs.writeFileSync('QA/UV.json',JSON.stringify(out,null,2));if(overlap||bounds||!smallest)process.exitCode=1;
