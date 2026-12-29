local r=require(game.ReplicatedStorage.Guild.Rules)
local log={}
for mode=1,2 do
 local s=r.new()
 for n=1,15 do
  assert(r.step(s,'buy',0))
  assert(not r.step(s,'buy',0))
  assert(r.step(s,'open',0))
  for i=1,6 do assert(r.step(s,'tap',i)) assert(not r.step(s,'tap',i)) end
  if s.phase=='parcel' then
   assert(not r.step(s,'pack',s.need[1]))
   assert(r.step(s,'unfold',0))
   assert(not r.step(s,'unfold',0))
   assert(not r.step(s,'pack',1))
   assert(not r.step(s,'send',0))
   while s.phase=='pack' do assert(r.step(s,'pack',s.need[1])) end
   assert(r.step(s,'send',0))
   assert(not r.step(s,'send',0))
  end
  if n==2 or n==8 then
   assert(r.step(s,'upgrade',0)) assert(not r.step(s,'upgrade',0))
   assert(r.finish(s)) assert(not r.finish(s))
  end
  if mode==2 and (n==5 or n==10) then assert(r.step(s,'hire',0)) end
  if n==1 or n==2 or n==5 or n==8 or n==15 then table.insert(log,{n,s.gold,s.stage,s.sent}) end
 end
 assert(s.gold>0 and s.stage==3 and s.sent==11)
end
return log