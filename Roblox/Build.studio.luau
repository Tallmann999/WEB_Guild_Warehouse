-- Edit-only. Rebuilds the authored set after syncing modules.
local root=game.ReplicatedStorage.Lootkeeper
local function module(name)
 local m=root[name]:Clone() m.Parent=root
 local b=require(m) m:Destroy() return b
end
local P,Stage=module("Props"),module("Stage")
local build=module("Shop")
local a=Instance.new("Model") a.Name="GuildShop" a.ModelStreamingMode=Enum.ModelStreamingMode.Persistent
build(a) Stage.tower(a)
local decor=Instance.new("Model") decor.Name="Renovation" decor.Parent=a
local function flag(cf,size,c)
 local p=Instance.new("Part") p.Size=size p.CFrame=cf p.Color=Color3.fromHex(c) p.Anchored=true p.CanCollide=false p.Material=Enum.Material.SmoothPlastic p.Parent=decor
end
local v,f,r=Vector3.new,CFrame.new,CFrame.Angles
for i=-6,6 do
 local pos=f(i*1.12,8.07+.033*i*i,-12.1)*r(0,0,i*.05)
 flag(pos,v(1.23,.085,.1),"FFD274")
 flag(pos*f(0,-.394,0),v(.88,.81,.11),i%2==0 and "18A59D" or "BA558F")
 flag(pos*f(0,-.40,.07)*r(0,0,.785),v(.33,.33,.06),"FFE368")
end
flag(f(0,1.58,-7.94),v(6,1.7,.18),"FFCE58")
flag(f(0,1.58,-7.79),v(5.77,1.49,.18),"166370")
for i=-2,2 do flag(f(i*1.08,1.58,-7.65)*r(0,0,.785),v(.61,.61,.12),"FFDB67") end
local preview=Instance.new("Model") preview.Name="Preview" preview.Parent=a
local function put(m,cf) m:PivotTo(cf) m.Parent=preview end
put(P.person(1),Stage.seat) put(P.sack(),Stage.front)
for i,c in module("Rules").colors do put(P.chest(i,Color3.fromHex(c)),Stage.bin(i)) end
for i,id in {3,9,4,5,10,7,2,1} do put(P.item(id),Stage.item(i)) end
local old=workspace:FindFirstChild("GuildShop") if old then old:Destroy() end
workspace.SpawnLocation.Transparency=1 workspace.SpawnLocation.CanCollide=false
for _,d in workspace.SpawnLocation:GetChildren() do if d:IsA("Decal") then d.Transparency=1 end end
workspace.Baseplate.Transparency=1
a.Parent=workspace
local L=game:GetService('Lighting')
L.ClockTime=13.8 L.Brightness=2.3 L.Ambient=Color3.fromRGB(124,102,120) L.OutdoorAmbient=Color3.fromRGB(161,160,174)
game:GetService("StarterGui").ScreenOrientation=Enum.ScreenOrientation.LandscapeSensor
L.ExposureCompensation=-.08 L.GlobalShadows=true
local cf,f=Stage.cam("desk",1.9)
workspace.CurrentCamera.CFrame=cf workspace.CurrentCamera.FieldOfView=f
workspace.CurrentCamera.Focus=cf*CFrame.new(0,0,-12)
return #a:GetDescendants()
