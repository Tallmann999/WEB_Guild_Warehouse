local Visitor=require(game.ReplicatedStorage:WaitForChild("ThornVisitor"))
local function block(name,size,pos,color,mat)
 local p=Instance.new("Part")
 p.Name=name p.Anchored=true p.Size=size p.Position=pos p.Color=Color3.fromRGB(table.unpack(color))
 p.Material=mat or Enum.Material.Wood p.Parent=workspace return p
end
game:GetService("RunService"):BindToRenderStep("ThornVisitCamera",Enum.RenderPriority.Camera.Value+10,function()
 local camera=workspace.CurrentCamera
 camera.CameraType=Enum.CameraType.Scriptable
 camera.CFrame=CFrame.lookAt(Vector3.new(7.5,5.25,15),Vector3.new(0,2.77,-1.7))
 camera.FieldOfView=25
end)
local light=game.Lighting
light.ClockTime=13.25 light.Ambient=Color3.fromRGB(180,164,154) light.Brightness=2.1
block("Floor",Vector3.new(90,1,100),Vector3.new(0,-.5,0),{145,102,75},Enum.Material.WoodPlanks)
block("Carpet",Vector3.new(5,.04,19),Vector3.new(0,0,-6),{46,76,71},Enum.Material.Fabric)
for _,x in {-2.25,2.25} do
 block("Trim",Vector3.new(.08,.06,19),Vector3.new(x,0,-6),{201,159,90})
end
block("Wall",Vector3.new(100,22,1),Vector3.new(0,10,-13),{104,69,55},Enum.Material.WoodPlanks)
block("Wall",Vector3.new(1,22,44),Vector3.new(-7,10,-2),{128,89,65},Enum.Material.WoodPlanks)
for _,x in {-4,4} do
 block("Beam",Vector3.new(.65,13,1),Vector3.new(x,6,-12.3),{69,46,34})
end
block("Door",Vector3.new(7.5,11,.25),Vector3.new(0,5,-12.38),{49,41,38})
block("Counter",Vector3.new(6,2.4,1.3),Vector3.new(-2.2,1.2,3.8),{83,49,32})
block("CounterTop",Vector3.new(6.5,.25,1.75),Vector3.new(-2.2,2.5,3.8),{166,103,53})
block("Parcel",Vector3.new(1.3,.8,1),Vector3.new(-1.3,3.025,3.8),{191,138,84})
block("Twine",Vector3.new(.07,.82,1.02),Vector3.new(-1.3,3.025,3.8),{93,49,34})
for _,x in {-5.6,5.6} do
 block("Lantern",Vector3.new(.6,1.3,.5),Vector3.new(x,5.8,-12.1),{255,192,103},Enum.Material.Neon)
 for _,y in {5.06,6.54} do block("Brass",Vector3.new(.92,.2,.76),Vector3.new(x,y,-12.1),{88,56,36},Enum.Material.Metal) end
end
for _,z in {-10,-4,2,8} do
 block("Post",Vector3.new(.5,11,.42),Vector3.new(-6.34,5,z),{73,44,32})
end
for _,y in {0.4,2.5,8} do
 block("Wainscot",Vector3.new(.25,.22,46),Vector3.new(-6.4,y,-2),{86,50,33})
end
local player=game.Players.LocalPlayer
local function hide(char)
 for _,p in char:GetDescendants() do if p:IsA("BasePart") then p.LocalTransparencyModifier=1 end end
 local hrp=char:WaitForChild("HumanoidRootPart",8)
 if hrp then hrp.Anchored=true char:PivotTo(CFrame.new(24,7,18)) end
end
if player.Character then hide(player.Character) end
player.CharacterAdded:Connect(hide)
local door,desk=Vector3.new(0,.02,-9.6),Vector3.new(0,.02,0)
local visitor=Visitor.new(workspace)
while true do
 visitor:approach(door,desk)
 repeat task.wait(.1) until visitor.model:GetAttribute("State")=="Waiting"
 task.wait(3.5)
 visitor:depart()
 repeat task.wait(.1) until not visitor.connection
 task.wait(.65)
end
