const {chromium}=require('playwright'),assert=require('assert/strict')
;(async()=>{
let b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
const p=await b.newPage({viewport:{width:864,height:486}}),errors=[]
p.on('pageerror',e=>errors.push(String(e)))
await p.goto('http://127.0.0.1:48335/',{timeout:100000})
await p.waitForSelector('body[data-ready]',{timeout:80000})
let last='',start=0,stages=[],shot=false
const snap=async n=>p.screenshot({path:'QA/'+n+'.jpg',quality:90})
for(let i=0;i<350;i++){
 const [n,q,r,c]=await p.evaluate(()=>[document.body.dataset.stage,document.body.dataset.phase,document.body.dataset.view,document.querySelector('#amount').textContent])
 if(last!==n+q+r){
 console.log(n,q,r,c)
 last=n+q+r
 if(r==='repair'){start=Date.now();shot=false}
 if(start&&r==='yard'){stages.push((Date.now()-start)/1000);start=0;await snap('stage'+n)}
 }
 if(r==='repair'&&Date.now()-start>7600&&!shot){shot=true;await snap('build'+n)}
 if(n==='2'&&r==='table'&&q==='sort'){await snap('guild-sale');break}
 if(r!=='repair')await p.keyboard.press('Space')
 await p.waitForTimeout(330)
}
console.log(errors,stages)
assert.equal(stages.length,2)
assert.equal(errors.length,0)
}finally{await b.close()}
})()
