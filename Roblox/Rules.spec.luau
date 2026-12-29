-- Run from Studio in a Play test on the server. No user state is involved.
return function()
 local r=require(game.ReplicatedStorage.Lootkeeper.Rules)
 local s=r.new()
 local function yes(a,i)
  assert(r.step(s,a,i or 0),a.." failed at "..s.round.." "..s.phase)
 end
 local function no(a,i)
  assert(not r.step(s,a,i or 0),"unexpected success: "..a)
 end
 local routes={}
 local log={}
 local seen={}
 no("send") no("open") no("upgrade") no("tap",1) no("buy","1")
 for n=1,40 do
  if s.phase=="upgrade" then
   local c=r.cost[s.rank+1] local pre=s.gold
   yes("upgrade") assert(s.gold==pre-c)
   no("upgrade")
  end
  if s.phase=="tower" then
   local j=1+n%2
   no("route",3) yes("route",j) routes[j]=true
  end
  local pre=s.gold
  yes("buy") no("buy") no("send")
  assert(s.gold==pre-r.price)
  if s.source>0 then assert(table.find(s.need,10+s.source) and s.bag[s.hidden]==10+s.source) end
  yes("open") no("open") no("tap",13) no("tap",0)
  for j,id in s.bag do
   if s.hidden==j then yes("tap",j) assert(s.bag[j]==id and s.hidden==0) end
   seen[id]=(seen[id] or 0)+1
   yes("tap",j) no("tap",j)
  end
  assert(s.phase=="pack")
  no("send")
  for id=1,12 do if not table.find(s.need,id) then no("pack",id) end end
  while s.phase=="pack" do
   local id=s.need[1] yes("pack",id) seen[id]-=1
   assert(s.stock[id]==seen[id] and seen[id]>=0)
  end
  local start=s.gold
  yes("send") no("send") assert(s.gold==start+s.reward)
  if n==1 then assert(s.gold==110) end
  if n<=12 then table.insert(log,{n,s.gold,s.rank,s.phase}) end
 end
 assert(routes[1] and routes[2])
 local second=r.new() assert(second.stock[3]==0 and second.gold==80)
 return log
end
