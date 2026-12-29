local templates=script.Parent.Cast
local db=require(script.Parent.Catalog)
local Run=game:GetService("RunService")
local anim={}
local Rig={}
function Rig.create(id,parent,cf)
 local m=templates[id]:Clone()
 local limbs={} local links={}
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
 local hrp=limbs.HumanoidRootPart
 local h=hrp.Position.Y
 for _,j in db.joints[id] do
  local a,b=limbs[j[2]],limbs[j[3]]
  local function at(v)
   local attach=Instance.new("Attachment")
   attach.Name=j[1].."RigAttachment" attach.Position=v.CFrame:PointToObjectSpace(Vector3.new(j[4],j[5],j[6])) attach.Parent=v return attach
  end
  local c=Instance.new("AnimationConstraint")
  c.Name=j[1] c.Attachment0=at(a) c.Attachment1=at(b) c.IsKinematic=true c.Parent=b links[j[1]]=c
 end
 for name,v in limbs do v.Anchored=name=="HumanoidRootPart" v.CanCollide=false end
 m.Origin:Destroy()
 local hum=Instance.new("Humanoid") hum.DisplayDistanceType=Enum.HumanoidDisplayDistanceType.None hum.HipHeight=h-hrp.Size.Y/2 hum.RequiresNeck=false hum.EvaluateStateMachine=false hum.Parent=m
 m.PrimaryPart=hrp m:PivotTo(cf*CFrame.new(0,h,0)) m.Parent=parent
 anim[m]={j=links,height=h,t=time(),work=id=="Borin" or id=="Grik"}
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
 end
end)
return Rig
