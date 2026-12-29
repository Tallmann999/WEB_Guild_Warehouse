local players=game:GetService("Players")
players.CharacterAutoLoads=false
local root=game:GetService("ReplicatedStorage"):WaitForChild("Lootkeeper")
local Rules=require(root.Rules)
local event=root.Action
local sessions={}
players.PlayerRemoving:Connect(function(player) sessions[player]=nil end)
event.OnServerEvent:Connect(function(player,act,i,serial)
 local t=os.clock()
 local u=sessions[player]
 if not u then u={s=Rules.new(),time=t,credit=24} sessions[player]=u end
 u.credit=math.min(24,u.credit+(t-u.time)*18)
 u.time=t
 if u.credit<1 then return end
 u.credit-=1
 local s=u.s
 if act=="sync" then event:FireClient(player,s,"sync",0) return end
 if serial~=s.serial then return end
 if act=="reset" then
  local old=s.serial
  s=Rules.new() s.serial=old+1 u.s=s
 elseif not Rules.step(s,act,i) then return
 elseif act=="buy" or act=="send" then s.serial+=1 end
 event:FireClient(player,s,act,i)
end)
