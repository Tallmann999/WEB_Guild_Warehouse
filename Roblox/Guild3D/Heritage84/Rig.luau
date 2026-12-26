local Atlas=require(script.Parent:WaitForChild("Atlas"))
local templates=script.Parent:WaitForChild("Cast")
local db=require(script.Parent.Catalog)
local Run=game:GetService("RunService")
local anim={}
local Rig={}
function Rig.create(id,parent,cf)
 local m,info=Atlas.actor(id)
 local limbs,links,joints={},{},{}
 if m then
  local root=Instance.new("Part")
  root.Name="HumanoidRootPart" root.Anchored=true root.Transparency=1 root.CanCollide=false
  root.Size=Vector3.new(1.7,1.8,.85) root.Position=Vector3.new(0,info.height,0)
  root.Parent=m limbs[root.Name]=root
  for _,part in info.parts do
   local limb=m[part.name]
   limb.Massless=true limbs[part.name]=limb
   local joint=({LowerTorso="Root",UpperTorso="Waist",Head="Neck"})[part.name]
   if not joint then
    local side=part.name:match("^Left") or "Right"
    local key=part.name:sub(#side+1)
    joint=side..({UpperArm="Shoulder",LowerArm="Elbow",Hand="Wrist",UpperLeg="Hip",LowerLeg="Knee",Foot="Ankle"})[key]
   end
   table.insert(joints,{joint,part.parent,part.name,table.unpack(part.pivot)})
  end
 else
 m=templates[id]:Clone()
 joints=db.joints[id]
 for _,p in m:GetChildren() do
  if p:IsA("Model") then
   local limb=p:FindFirstChild("Body")
   limbs[p.Name]=limb limb.Name=p.Name
   limb.Parent=m
   for _,v in p:GetDescendants() do
    if v:IsA("BasePart") then
     v.Massless=true
     local join=Instance.new("WeldConstraint")
     join.Part0=limb join.Part1=v join.Parent=v
     v.Anchored=false
    end
   end
   p.Name="Wear_"..p.Name
  end
 end
 m.Origin:Destroy()
 end
 local hrp=limbs.HumanoidRootPart
 local h=hrp.Position.Y
 for _,j in joints do
  local a,b=limbs[j[2]],limbs[j[3]]
  local function at(v)
   local attach=Instance.new("Attachment")
   attach.Name=j[1].."RigAttachment" attach.Position=v.CFrame:PointToObjectSpace(Vector3.new(j[4],j[5],j[6])) attach.Parent=v return attach
  end
  local c=Instance.new("AnimationConstraint")
  c.Name=j[1] c.Attachment0=at(a) c.Attachment1=at(b) c.IsKinematic=true c.Parent=b links[j[1]]=c
 end
 for name,v in limbs do v.Anchored=name=="HumanoidRootPart" v.CanCollide=false end
 local hum=Instance.new("Humanoid") hum.DisplayDistanceType=Enum.HumanoidDisplayDistanceType.None hum.HipHeight=h-hrp.Size.Y/2 hum.RequiresNeck=false hum.EvaluateStateMachine=false hum.Parent=m
 m.PrimaryPart=hrp m:PivotTo(cf*CFrame.new(0,h,0)) m.Parent=parent
 anim[m]={j=links,height=h,t=time(),cast=info~=nil,work=id=="Borin" or id=="Grik"}
 return m
end
function Rig.walk(m,finish,secs)
 local a=anim[m] if not a then return end
 a.from=m:GetPivot() a.to=finish*CFrame.new(0,a.height,0) a.start=time() a.duration=secs
end
Run.PreSimulation:Connect(function()
 local t=time()
 for m,a in pairs(anim) do
  if not m.Parent then anim[m]=nil continue end
  local j=a.j local stride=0
  if a.to then
   local f=math.clamp((t-a.start)/a.duration,0,1)
   stride=math.sin((t-a.start)*10)*.51
   m:PivotTo(a.from:Lerp(a.to,f)*CFrame.new(0,math.abs(stride)*.17,0))
   if f>=1 then a.to=nil stride=0 end
  end
  local bend=(a.work and .72+.56*math.sin(3*t) or .12+.08*math.sin(t*2))
  j.Neck.Transform=CFrame.Angles(.07*math.sin(t*1.72),.08*math.sin(t),0)
  j.Waist.Transform=CFrame.Angles(-bend*.1,0,0)
  j.LeftHip.Transform=CFrame.Angles(stride,0,0) j.RightHip.Transform=CFrame.Angles(-stride,0,0)
  j.LeftShoulder.Transform=CFrame.Angles(bend-stride,0,-.045)
  j.RightShoulder.Transform=CFrame.Angles(bend*.63+stride,0,.045)
  j.LeftElbow.Transform=CFrame.Angles(bend*.45,0,0)
  if a.cast then
   local pulse=math.sin((t-a.t)*2)
   j.RightElbow.Transform=CFrame.Angles(.11+math.max(0,stride)*.36,0,0)
   j.LeftKnee.Transform=CFrame.Angles(-math.max(0,-stride)*.65,0,0)
   j.RightKnee.Transform=CFrame.Angles(-math.max(0,stride)*.65,0,0)
   j.Waist.Transform=CFrame.Angles(.014*pulse,0,0)
   j.RightWrist.Transform=CFrame.Angles(.04*pulse,0,0)
  end
 end
end)
return Rig
