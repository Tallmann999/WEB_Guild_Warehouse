// Run from HeritageWeb84 with node rules-test.cjs. No browser storage is touched.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const root=__dirname

// Separate seeded streams for the dealer and for the simulated player's actions.
function random(seed){
 let x=seed>>>0
 return ()=>{
  x=(Math.imul(x,1664525)+1013904223)>>>0
  return x/4294967296
 }
}
function permutation(a,rng){
 const copy=a.slice()
 for(let n=copy.length;n>1;n--){
  const j=Math.floor(rng()*n)
  ;[copy[j],copy[n-1]]=[copy[n-1],copy[j]]
 }
 return copy
}
async function test(){
 const {items}=await import('../src/catalog.mjs')
 const goods=items.slice(0,84),ids=goods.map((item,n)=>n)
 assert.equal(goods.length,84)
 assert.ok(goods.every(item=>item.name&&Number.isInteger(item.cat)))
 const shopRules=vm.runInNewContext(fs.readFileSync(path.join(root,'rules.js'),'utf8')+'\nshopRules',{}, {filename:'rules.js'})
 const runs=128,orders=22
 const coverage=[],players=new Set(),firstBags=new Set(),stockMin=[],reloads={},studied=new Set()
 const dealt=ids.map(()=>0),sold=ids.map(()=>0),cashAtEnd=new Set()
 const checked={bags:0,draws:0,analyses:0,deposits:0,orders:0,buyerChanges:0,packed:0,blocked:0,reloads:0}
 let zeroSealed=0,zeroSold=0
 for(let seed=1;seed<=runs;seed++){
  const deal=random(seed),player=random(0xd3470000+seed)
  let r=shopRules(goods,deal),s=JSON.parse(JSON.stringify(r.create()))
  const expected=ids.map(()=>0),discovered=new Set(),clients=new Set()
  let cash=80,firstComplete=0,previous=s.buyer
  // A fresh factory must be able to resume every persisted phase, including partial orders.
  function reload(){
   const data=JSON.stringify(s)
   r=shopRules(goods,deal)
   s=JSON.parse(data)
   assert.equal(JSON.stringify(s),data)
   reloads[s.phase]=(reloads[s.phase]||0)+1;checked.reloads++
  }
  function blocked(name,...args){
   const before=JSON.stringify(s)
   assert.equal(r[name](s,...args),name==='store'?null:false,name+' unexpectedly succeeded')
   assert.equal(JSON.stringify(s),before,name+' changed state on rejection')
   checked.blocked++
  }
  function reconcile(){
   assert.equal(s.coins,cash)
   assert.ok(s.coins>=0)
   assert.ok(s.stock.every((q,i)=>Number.isInteger(q)&&q>=0&&q===expected[i]))
   assert.equal(s.known.length,discovered.size)
   assert.ok(s.known.every(id=>discovered.has(id)))
   assert.equal(new Set(s.known).size,s.known.length)
  }
  const poor={...s,coins:9}
  assert.equal(r.buy(poor),false);assert.equal(poor.coins,9)
  for(let turn=1;turn<=orders;turn++){
   assert.equal(s.phase,'offer');blocked('give');blocked('upgrade')
   assert.ok(r.buy(s));cash-=10;checked.bags++
   assert.equal(s.phase,'sack');assert.equal(s.bags,turn)
   assert.equal(s.cargo.length,8);assert.equal(new Set(s.cargo).size,8)
   assert.ok(s.cargo.every(x=>Number.isInteger(x)&&x>=0&&x<84))
   for(const id of s.cargo){dealt[id]++;checked.draws++}
   if(turn===1)firstBags.add(s.cargo.slice().sort((a,b)=>a-b).join(','))
   const slot=s.seal,unknown=s.cargo[slot]
   assert.ok(slot>=0&&slot<8)
   if(s.cargo.some(n=>!s.known.includes(n)))assert.ok(!s.known.includes(unknown))
   blocked('buy');blocked('study',slot);blocked('store',slot);blocked('call')
   reload();assert.ok(r.openBag(s));assert.equal(s.phase,'sort');blocked('openBag')
   blocked('study',(slot+1)%8);blocked('store',slot)
   const slots=permutation([0,1,2,3,4,5,6,7],player)
   for(let j=0;j<slots.length;j++){
    const i=slots[j],id=s.cargo[i]
    if(j===3)reload()
    if(slot===i){
     blocked('store',i)
     assert.ok(r.study(s,i));checked.analyses++;studied.add(id)
     assert.equal(s.studied,turn);assert.equal(s.seal,-1)
     if(id===0)zeroSealed++
     discovered.add(id);reload();blocked('study',i)
    }
    const result=r.store(s,i)
    assert.equal(result.id,id);assert.equal(result.fresh,!discovered.has(id))
    discovered.add(id);expected[id]++;checked.deposits++
    blocked('store',i);reconcile()
   }
   assert.equal(s.phase,'call');assert.ok(s.cargo.every(n=>n===null))
   if(s.known.length===84&&!firstComplete)firstComplete=turn
   if(turn<=11)assert.equal(s.known.length,Math.min(84,turn*8))
   reload();blocked('pack',unknown)
   // Request a different customer on some turns, before accepting the order.
   const swaps=turn>8&&(turn===9||player()<.46)?1:0
   for(let j=0;j<=swaps;j++){
    assert.ok(r.call(s))
    assert.equal(s.buyer,(previous+1)%8);previous=s.buyer
    if(j>0)checked.buyerChanges++
    assert.equal(s.phase,'request')
    assert.equal(s.need.length,turn<=2?2:3)
    assert.equal(new Set(s.need).size,s.need.length)
    assert.ok(s.need.every(n=>expected[n]>0&&discovered.has(n)))
    assert.equal(s.packed.length,0);assert.ok(s.pay>0)
    reconcile();reload()
   }
   clients.add(s.buyer);players.add(s.buyer)
   assert.ok(r.accept(s));assert.equal(s.phase,'order');blocked('call');blocked('accept');blocked('seal')
   const wrong=ids.find(n=>expected[n]&&!s.need.includes(n))
   assert.notEqual(wrong,undefined);blocked('pack',wrong)
   const order=permutation(s.need,player),price=s.pay
   for(const n of order){
    assert.ok(r.pack(s,n));checked.packed++;expected[n]--;sold[n]++
    if(n===0)zeroSold++
    reload();blocked('pack',n);blocked('call');reconcile()
   }
   assert.equal(s.phase,'seal');blocked('give');assert.ok(r.seal(s));reload()
   assert.equal(s.phase,'give');blocked('seal');assert.ok(r.give(s))
   cash+=price;checked.orders++
   assert.equal(s.deliveries,turn);assert.equal(s.pay,0)
   reload();blocked('give');reconcile()
   if(turn===2||turn===4){
    assert.equal(s.phase,turn===2?'repair':'upgrade')
    assert.ok(r.upgrade(s))
    if(turn===2)cash-=30
    blocked('upgrade');reconcile()
   }
   assert.equal(s.stage,turn<2?0:turn<4?1:2)
   assert.equal(s.phase,'offer')
  }
  assert.equal(firstComplete,11)
  assert.equal(clients.size,8)
  assert.equal(s.studied,orders)
  assert.equal(s.known.length,84)
  assert.ok(s.known.includes(0))
  assert.equal(s.stock.reduce((sum,n)=>sum+n,0),orders*8-(orders*3-2))
  cashAtEnd.add(s.coins);coverage.push(firstComplete);stockMin.push(Math.min(...expected))
 }
 assert.equal(firstBags.size,runs)
 assert.ok(dealt.every(n=>n>=2*runs))
 assert.ok(zeroSealed>0&&zeroSold>0)
 assert.equal(checked.analyses,runs*orders)
 const report={status:'PASS',source:'rules.js',catalog:'../src/catalog.mjs',itemIDs:[0,83],runs,seeds:[1,runs],ordersPerRun:orders,
  ...checked,reloadedPhases:reloads,distinctOpeningBags:firstBags.size,
  completeByBag:Math.max(...coverage),allItemsPerRun:84,distinctIDsStudied:studied.size,distinctIDsSold:sold.filter(Boolean).length,
  buyerIndices:[...players].sort(),id0:{name:goods[0].name,draws:dealt[0],analyses:zeroSealed,sold:zeroSold},
  minimumStockAtEnd:Math.min(...stockMin),balancesAfter22Orders:[...cashAtEnd],drawsByID:dealt}
 const dest=path.join(root,'QA','Rules.json')
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.writeFileSync(dest,JSON.stringify(report,null,2)+'\n')
 console.log(JSON.stringify({...report,drawsByID:undefined},null,2))
}
test().catch(error=>{console.error(error);process.exitCode=1})
