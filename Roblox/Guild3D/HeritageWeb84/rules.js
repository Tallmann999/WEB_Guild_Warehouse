// Persistent, renderer-independent trade rules. Slots and IDs are zero-based.
function shopRules(goods,rng=Math.random){
 const ids=Object.keys(goods).map(Number)
 const want=[[4,0],[1,2],[3,0],[0,2],[3,2],[1,4],[2,0],[4,3]]
 const create=()=>({version:1,stage:0,coins:80,deliveries:0,bags:0,phase:'offer',cargo:[],stock:Array(84).fill(0),known:[],deck:[],need:[],packed:[],pay:0,buyer:7,seal:-1,studied:0})
 function shuffle(list){
  for(let i=list.length-1;i>0;i--){
   let j=Math.floor(rng()*(i+1));[list[i],list[j]]=[list[j],list[i]]
  }
  return list
 }
 function buy(s){
  if(s.phase!=='offer'||s.coins<10)return false
  s.coins-=10;s.bags++
  s.cargo=[];s.phase='sack'
  while(s.cargo.length<8){
   if(!s.deck.length)s.deck=shuffle(ids.slice())
   // Do not duplicate a find when the deck wraps mid-bag.
   const i=s.deck.findIndex(n=>!s.cargo.includes(n))
   s.cargo.push(s.deck.splice(i,1)[0])
  }
  const unseen=s.cargo.filter(n=>!s.known.includes(n))
  const pool=unseen.length?unseen:s.cargo
  s.seal=s.cargo.indexOf(pool[Math.floor(rng()*pool.length)])
  return true
 }
 function openBag(s){
  if(s.phase!=='sack')return false
  s.phase='sort';return true
 }
 function learn(s,n){
  if(s.known.includes(n))return false
  s.known.push(n)
  return true
 }
 function study(s,i){
  if(s.phase!=='sort'||s.seal<0||i!==s.seal)return false
  s.seal=-1;s.studied++
  learn(s,s.cargo[i])
  return true
 }
 function store(s,i){
  if(s.phase!=='sort'||s.seal===i||s.cargo[i]==null)return null
  let id=s.cargo[i],fresh=learn(s,id)
  s.cargo[i]=null;s.stock[id]++
  if(s.cargo.every(x=>x===null))s.phase='call'
  return {id,fresh}
 }
 function call(s){
  if(!['call','request'].includes(s.phase))return false
  const list=shuffle(ids.filter(n=>s.stock[n]>0))
  if(!list.length)return false
  s.buyer=(s.buyer+1)%8
  const prefer=want[s.buyer]
  const rank=n=>prefer.includes(goods[n].cat)?prefer.indexOf(goods[n].cat):2
  list.sort((a,b)=>rank(a)-rank(b))
  s.need=list.slice(0,s.deliveries<2?2:3)
  s.packed=[]
  s.pay=[40,60,110,90][s.deliveries]??(115+s.deliveries%5*10)
  s.phase='request'
  return true
 }
 function accept(s){
  if(s.phase!=='request')return false
  s.phase='order';return true
 }
 function pack(s,n){
  if(s.phase!=='order'||!s.need.includes(n)||s.packed.includes(n)||!s.stock[n])return false
  s.stock[n]--;s.packed.push(n)
  if(s.packed.length===s.need.length)s.phase='seal'
  return true
 }
 function seal(s){
  if(s.phase!=='seal')return false
  s.phase='give';return true
 }
 function give(s){
  if(s.phase!=='give')return false
  s.coins+=s.pay;s.deliveries++
  s.need=[];s.packed=[];s.pay=0
  s.phase=s.deliveries===2?'repair':s.deliveries===4?'upgrade':'offer'
  return true
 }
 function upgrade(s){
  if(s.phase!=='repair'&&s.phase!=='upgrade')return false
  if(s.stage===0)s.coins-=30
  s.stage++;s.phase='offer'
  return true
 }
 return {create,buy,openBag,study,store,call,accept,pack,seal,give,upgrade}
}
