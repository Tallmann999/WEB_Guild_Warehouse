local RS=game:GetService("ReplicatedStorage")
local Players=game:GetService("Players")
local Lighting=game:GetService("Lighting")
local root=RS:WaitForChild("Guild")
local R=require(root.Rules)
local remote=root.Action
local data={}
local places={
 shop={Vector3.new(0,5.25,.38),Vector3.new(0,5,4)},
 court={Vector3.new(.1,3.55,26.9),Vector3.new(0,4,18)},
 door={Vector3.new(-58,13.4,109),Vector3.new(-58,13.4,123)},
 top={Vector3.new(-58,35.35,132),Vector3.new(-58,35,124)}}
local function sync(pl,rec,a,i) remote:FireClient(pl,rec.s,a,i) end
local function move(pl,dest)
 local char=pl.Character
 local pair=places[dest]
 if char and pair then char:PivotTo(CFrame.lookAt(pair[1],pair[2])) end
end
remote.OnServerEvent:Connect(function(pl,a,i,cycle)
 if type(a)~="string" or #a>14 then return end
 local r=data[pl]
 if not r then r={s=R.new(),at=0,tok=35,last=0,session=0} data[pl]=r end
 local t=time()
 r.tok=math.min(35,r.tok+math.max(t-r.last,0)*22) r.last=t
 if r.tok<1 then return end r.tok-=1
 if a=="ready" then sync(pl,r,a,0) return end
 local s=r.s
 if a=="travel" then
  if type(i)~="string" or not places[i] or i=="top" and not s.tower or t-(r.move or -1)<.25 then return end
  r.move=t move(pl,i) return
 end
 if a=="pause" then r.paused=i==1 return end
 if a=="reset" then r.s=R.new() r.paused=false r.at=0 move(pl,"court") sync(pl,r,a,0) return end
 if cycle~=s.bought then return end
 if a=="clean" and (r.nextClean or 0)>t then return end
 if a=="tap" or a=="pack" or a=="open" or a=="buy" or a=="send" then
  local h=pl.Character and pl.Character:FindFirstChild("HumanoidRootPart")
  if not h or (h.Position-places.shop[1]).Magnitude>35 then return end
 end
 if R.step(s,a,i) then
  if a=="clean" then r.nextClean=t+.32 end
  r.at=t+(a=="open" and 1.65 or .9) sync(pl,r,a,i)
 end
end)
Players.PlayerRemoving:Connect(function(pl)data[pl]=nil end)
local lamps={}
local function light(obj,brightness,radius)
 local l=Instance.new("PointLight") l.Color=Color3.fromRGB(255,209,148)
 l.Range=radius l.Brightness=brightness l.Shadows=false l.Parent=obj return l
end
local world=workspace.GuildWorld
local outside={}
for _,v in world:GetDescendants() do
 if not v:IsA("BasePart") then continue end
 local lantern=v.Name=="AmberPane" and v.Parent.Name=="Lamp"
 if lantern or (v.Name=="LampGlass" and v.Position.Z>18) then
  local bulb=light(v,.25,lantern and 15 or 12)
  bulb.Color=Color3.fromRGB(255,191,119)
  table.insert(outside,bulb)
 elseif v.Name=="LampGlass" then
  table.insert(lamps,light(v,1.08,14))
 end
end
for _,p in {Vector3.new(10,11,-3.85),Vector3.new(0,11,5),Vector3.new(0,10,-13),Vector3.new(-16,10,-10),Vector3.new(-58,42,124)} do
 local v=Instance.new("Part") v.Name="TaskLight" v.Anchored=true v.Size=Vector3.one*.1 v.Position=p v.CanQuery=false v.CanTouch=false v.CanCollide=false v.Transparency=1 v.Parent=world
 light(v,.53,15)
end
Lighting.GlobalShadows=true Lighting.GeographicLatitude=35 Lighting.ShadowSoftness=.52
local folder=world.Lodge
local windows={}
for _,v in folder:GetDescendants() do if v.Name=="AmberPane" then table.insert(windows,v) end end
-- Independent of construction. 12 minutes per solar day.
while true do
 local t=time()
 Lighting.ClockTime=(16.6+t/30)%24
 local k=math.clamp(1.7*math.cos((Lighting.ClockTime-12)*math.pi/12)+.36,0,1)
 Lighting.Brightness=.88+1.25*k
 Lighting.Ambient=Color3.fromRGB(70,74,99):Lerp(Color3.fromRGB(129,123,118),k)
 Lighting.OutdoorAmbient=Color3.fromRGB(85,98,137):Lerp(Color3.fromRGB(162,169,185),k)
 for _,l in lamps do l.Brightness=.58-.42*k end
 for _,l in outside do
  l.Brightness=.12+(l.Parent.Name=="AmberPane" and .96 or .52)*(1-k*k)
  l.Parent.Color=Color3.fromRGB(255,202,123):Lerp(Color3.fromRGB(223,177,106),k)
 end
 for _,w in windows do w.Color=Color3.fromRGB(245,164,74):Lerp(Color3.fromRGB(121,160,169),k) w.Material=k>.59 and Enum.Material.Glass or Enum.Material.Neon end
 for pl,rec in pairs(data) do
  if not rec.paused and t>=rec.at then
   local a,i=R.worker(rec.s)
   if a and R.step(rec.s,a,i) then rec.at=t+(a=="tap" and .53 or a=="open" and 1.65 or .98) sync(pl,rec,a,i) end
  end
 end
 task.wait(.15)
end
