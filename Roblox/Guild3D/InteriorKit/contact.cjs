const sharp=require('sharp'),d=require('./QA/quality.json')
;(async()=>{for(let [n,list,cols,w,h] of [['parts',d.items.map(a=>'item-'+a.name),6,240,135],['rooms',[1,2,3].flatMap(i=>[0,1,2,3,4,5].map(k=>'s'+i+'-'+k)),3,415,243]]){
let arr=[]
for(let [i,f]of list.entries())arr.push({input:await sharp('QA/'+f+'.jpg').resize(w-2,h-2,{fit:'contain',background:'#243436'}).png().toBuffer(),top:(i/cols|0)*h,left:i%cols*w})
await sharp({create:{width:w*cols,height:h*Math.ceil(list.length/cols),channels:3,background:'#243436'}}).composite(arr).jpeg({quality:90}).toFile('QA/'+n+'.jpg')
}})()
