local r=require(game.ReplicatedStorage.Guild.Rules)
local runs=64
local calls,sorts,studies,payments=0,0,0,0
local first={}
for seed=1,runs do
 local s=r.new()
 local collected,clients={},{}
 for n=1,24 do
  assert(s.phase=="offer" and s.gold>=10)
  assert(not r.step(s,"buy",0/0))
  assert(not r.step(s,"buy",-1))
  assert(not r.step(s,"buy","0"))
  local balance=s.gold
  assert(r.step(s,"buy",0) and s.gold==balance-r.price)
  assert(not r.step(s,"buy",0))
  assert(r.step(s,"open",0))
  assert(not r.step(s,"open",0))
  local info=r.public(s)
  assert(#info.line==4 and info.nextGuest==info.line[1] and not info.cleanId)
  for k=2,4 do assert(info.line[k]~=info.line[k-1]) end
  assert(not info.deck and not info.queue and info.bag[s.sealed]==84)
  assert(#s.bag==8 and not r.step(s,"call",0))
  local used={}
  if n==1 then first[s.bag[1]]=true end
  for _,id in s.bag do
   assert(not used[id] and id>=0 and id<84 and r.bin(id) and r.category(id))
   used[id]=true
  end
  local index=s.sealed
  if n<=11 then assert(not s.known[s.bag[index]+1]) end
  assert(not r.step(s,"tap",index))
  assert(not r.step(s,"wash",index%8+1))
  for j=1,8 do
   local i=(seed%2==0 and 9-j or j)
   local id=s.bag[i]
   if index==i then
    assert(r.step(s,"wash",i) and not r.step(s,"wash",i))
    local value=s.gold
    for k=6,1,-1 do
     assert(r.public(s).bag[i]==84 and r.public(s).cleanId==id)
     assert(not r.step(s,"place",(i-1)*8+r.bin(id)))
     assert(r.step(s,"rub",k) and not r.step(s,"rub",k))
    end
    assert(s.gold==value+(s.known[id+1] and 0 or 12))
    assert(s.phase=="study" and r.public(s).bag[i]==id and not r.public(s).cleanId)
    assert(not r.step(s,"tap",i%8+1))
    studies+=1
   end
   collected[id]=true
   local dest=(i-1)*8+r.bin(id)
   assert(not r.step(s,"place",(i-1)*8+r.bin(id)%8+1))
   assert(r.step(s,"place",dest) and not r.step(s,"place",dest))
   local count=0 for _ in collected do count+=1 end
   assert(s.found==count and s.known[id+1] and s.stock[id+1]>0)
   sorts+=1
  end
  assert(s.phase=="call" and not r.next(s) and not r.step(s,"send",0))
  if n>=11 then assert(s.found==84 and s.known[1]) end
  local nextCalls=(seed%3==0 and 3 or 1)
  for j=1,nextCalls do
   local prev=s.last
   assert(r.step(s,"call",0) and prev~=s.client)
   clients[s.client]=true calls+=1
   if n==1 and j==1 then assert(s.client=="C01_Tom" and s.need[1]==30 and s.need[2]==42) end
   for _,id in s.need do assert(s.stock[id+1]>0) end
  end
  assert(not r.step(s,"pack",s.need[1]) and r.step(s,"unfold",0) and not r.step(s,"call",0))
  for i=0,83 do
   if not table.find(s.need,i) then
    local qty=s.stock[i+1]
    assert(not r.step(s,"pack",i) and s.stock[i+1]==qty)
    break
   end
  end
  while s.phase=="pack" do
   assert(not r.step(s,"send",0))
   local id=s.need[#s.need]
   assert(r.step(s,"pack",id) and not r.step(s,"pack",id))
  end
  balance=s.gold+s.pay
  assert(r.step(s,"send",0) and not r.step(s,"send",0) and s.gold==balance)
  payments+=1
  if seed%2==1 and n<=4 then
   local cost=r.shop[n].price
   assert(r.step(s,"shop",n) and s.gold==balance-cost)
   assert(not r.step(s,"shop",n))
  end
  if n%2==0 then
   assert(s.phase=="night" and r.step(s,"sleep",0) and s.day==1+n/2)
  end
  if n==2 or n==4 then
   assert(r.step(s,"upgrade",0) and not r.step(s,"upgrade",0))
   assert(r.finish(s) and not r.finish(s))
  end
  if seed%2==0 and (n==3 or n==6) then assert(r.step(s,"hire",0)) end
 end
 for _,client in r.customers do assert(clients[client]) end
 assert(s.gold>0 and s.stage==3 and s.sent==24)
end
-- Extended day, three suppliers, reserve check, gear and repeat protection.
do
 local s=r.new()
 assert(r.bin(76)==1 and r.bin(66)==r.bin(67))
 assert(not r.step(s,"shop",1))
 s.sent=3 s.day=2 s.gold=129
 assert(not r.step(s,"shop",3))
 s.gold+=1
 assert(r.step(s,"shop",3) and s.gold==40)
 for bag=1,3 do
  assert(r.step(s,"buy",0) and r.step(s,"open",0))
  local seal=s.sealed
  assert(r.step(s,"wash",seal))
  for j=1,6 do assert(r.step(s,"rub",j)) end
  assert(r.step(s,"place",(seal-1)*8+r.bin(s.bag[seal])))
  while s.phase=="sort" do
   local j=r.next(s)
   assert(r.step(s,"place",(j-1)*8+r.bin(s.bag[j])))
  end
  assert(r.step(s,"more",0)==(bag<3))
 end
 assert(r.step(s,"call",0) and s.tip==55 and s.pay==145)
 assert(not r.step(s,"shop",2))
end
local openings=0
for _ in first do openings+=1 end
assert(openings>12)
return runs,calls,sorts,studies,payments,openings
