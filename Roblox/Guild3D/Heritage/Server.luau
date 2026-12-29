local Players=game:GetService("Players")
local G=game.ReplicatedStorage.Guild
local R=require(G.Rules)
local event=G.Action
local sessions={}
local function refresh(pl,rec,a,i)
 event:FireClient(pl,rec.s,a,i,rec.rev)
end
event.OnServerEvent:Connect(function(pl,a,i,rev)
 if typeof(a)~="string" or #a>12 then return end
 local rec=sessions[pl]
 if not rec then rec={s=R.new(),rev=0,last=time(),tokens=12} sessions[pl]=rec end
 local t=time()
 rec.tokens=math.min(12,rec.tokens+(t-rec.last)*10) rec.last=t
 if rec.tokens<1 then return end
 rec.tokens-=1
 if a=="ready" then refresh(pl,rec,a,0) return end
 if rev~=rec.rev then refresh(pl,rec,"sync",0) return end
 if a=="reset" then rec.s=R.new()
 elseif not R.step(rec.s,a,i) then refresh(pl,rec,"sync",0) return end
 rec.rev+=1 refresh(pl,rec,a,i)
 if a=="upgrade" then
  local s=rec.s
  task.delay(R.duration,function()
   if sessions[pl]==rec and rec.s==s and R.finish(s) then
    rec.rev+=1 refresh(pl,rec,"built",0)
   end
  end)
 end
end)
Players.PlayerRemoving:Connect(function(p) sessions[p]=nil end)
