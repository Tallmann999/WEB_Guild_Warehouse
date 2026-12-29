local r=require(game.ReplicatedStorage.Guild.Rules)
local log={}
for _,route in {1,2,3} do
local s=r.new()
local function try(a,n)
 local ok=r.step(s,a,n or 0)
 assert(ok,table.concat({a,s.phase,s.bought,s.sent,s.gold}," / "))
 assert(s.gold>=0)
end
assert(not r.step(s,"send",0) and not r.step(s,"pack",5))
local result
for k=1,1300 do
 local p=s.phase
 if p=="offer" then
  if s.sent==2 and route==2 and not s.chosen then try("comfort",2)end
  try("buy")
 elseif p=="sack" then try("open")
 elseif p=="sort" then
  for i,t in s.bag do if t>=0 then try("tap",i)break end end
 elseif p=="pack" then try("pack",s.need[1])
 elseif p=="send" then
  local published=s.tower
  try("send")
  if s.sent==4 then assert(s.bought==8 and s.stage==2) end
  if published and (route~=3 or r.seals(s)==5) then result={round=s.sent,gold=s.gold,route=route} break end
 elseif p=="clean" then
  if s.repaired==0 then try("clean",4) assert(s.cleaned[4] and not r.step(s,"clean",4) and not r.step(s,"clean",5)) else try("clean") end
 elseif p=="contract" then try("sign",1)
 elseif p=="guild" then try("found",1)
 elseif p=="map" then
  if route==3 and r.seals(s)<5 then
   if s.pending==0 then try("route",1) else try("study") try("gift",s.revealed) end
  else try("route",route) end
 elseif p=="orb" then try("wipe")
 else try("upgrade")end
end
assert(result) table.insert(log,result)
end
return game.HttpService:JSONEncode(log)
