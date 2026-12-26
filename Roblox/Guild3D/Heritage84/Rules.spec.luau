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
  assert(not r.step(s,"study",index%8+1))
  for j=1,8 do
   local i=(seed%2==0 and 9-j or j)
   local id=s.bag[i]
   if index==i then
    assert(r.step(s,"study",i) and not r.step(s,"study",i))
    assert(s.phase=="study" and r.public(s).bag[i]==id)
    assert(not r.step(s,"tap",i%8+1))
    studies+=1
   end
   collected[id]=true
   assert(r.step(s,"tap",i) and not r.step(s,"tap",i))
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
   if n==1 and j==1 then assert(s.client=="C01_Tom") end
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
  if n==2 or n==4 then
   assert(r.step(s,"upgrade",0) and not r.step(s,"upgrade",0))
   assert(r.finish(s) and not r.finish(s))
  end
  if seed%2==0 and (n==3 or n==5) then assert(r.step(s,"hire",0)) end
 end
 for _,client in r.customers do assert(clients[client]) end
 assert(s.gold>0 and s.stage==3 and s.sent==24)
end
local openings=0
for _ in first do openings+=1 end
assert(openings>12)
return runs,calls,sorts,studies,payments,openings
