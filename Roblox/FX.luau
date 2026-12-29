local F={}
local run=game:GetService("RunService")
local V,C,A=Vector3.new,CFrame.new,CFrame.Angles
local debris=game:GetService("Debris")
function F.anim(t,fn,done,delayTime)
 local start=os.clock()+(delayTime or 0)
 local con
 con=run.RenderStepped:Connect(function()
  local u=math.clamp((os.clock()-start)/t,0,1)
  if u>0 then
   if u>=1 then con:Disconnect() end
   fn(u,1-(1-u)^3)
   if u>=1 and done then done() end
  end
 end)
end
function F.spark(pos,col,n)
 local p=Instance.new("Part")
 p.Anchored=true p.Transparency=1 p.CanCollide=false p.CanQuery=false p.Size=V(.1,.1,.1)
 p.Position=pos p.Parent=workspace
 local e=Instance.new("ParticleEmitter")
 e.Texture="rbxasset://textures/particles/sparkles_main.dds"
 e.LightEmission=.8 e.LightInfluence=0 e.Rate=0 e.Color=ColorSequence.new(Color3.new(1,1,.6),col)
 e.Size=NumberSequence.new({NumberSequenceKeypoint.new(0,.3),NumberSequenceKeypoint.new(.24,.54),NumberSequenceKeypoint.new(1,0)})
 e.Speed=NumberRange.new(2,7) e.Drag=3 e.SpreadAngle=Vector2.new(180,180) e.Lifetime=NumberRange.new(.32,.68)
 e.Parent=p e:Emit(n or 17) debris:AddItem(p,1)
end
function F.fly(m,to,h,t,col,finalScale,done,delayTime)
 local cf=m:GetPivot()
 local scale=m:GetScale()
 local root=m:FindFirstChildWhichIsA("BasePart",true)
 local tr
 if root and col then
  tr=Instance.new("Trail")
  for i=0,1 do
   local att=Instance.new("Attachment")
   att.Position=root.CFrame:PointToObjectSpace(cf.Position+V(0,.45+.25*i,0))
   att.Parent=root tr["Attachment"..i]=att
   debris:AddItem(att,t+1)
  end
  tr.Color=ColorSequence.new(col,Color3.new(1,1,.85))
  tr.LightEmission=1 tr.Lifetime=.22 tr.FaceCamera=true
  tr.Transparency=NumberSequence.new(.06,1)
  tr.Parent=root debris:AddItem(tr,t+1)
 end
 local last=0
 F.anim(t,function(u)
  if not m.Parent then return end
  local a=u*u*(3-2*u)
  local b=math.sin(math.pi*u)
  m:PivotTo(cf:Lerp(to,a)*A(0,math.pi*2*a,0)+V(0,h*b,0))
  if u<1 then m:ScaleTo(scale+(finalScale-scale)*a+.1*b) end
  if col and u-last>.18 then last=u F.spark(m:GetPivot().Position+V(0,.42,0),col,3) end
 end,function()
  if not m.Parent then return end
  if tr then tr.Enabled=false end
  m:ScaleTo(finalScale) m:PivotTo(to)
  if col then F.spark(to.Position+V(0,.38,0),col,20) end
  if done then done() end
 end,delayTime)
end
function F.pop(m,d)
 local size=m:GetScale()
 F.anim(d or .25,function(u) if m.Parent then m:ScaleTo(size*(1+.14*math.sin(math.pi*u))) end end)
end
function F.glow(m,c)
 local h=Instance.new("Highlight")
 h.FillColor=c h.OutlineColor=Color3.new(1,.96,.6)
 h.FillTransparency=.68 h.OutlineTransparency=.1
 h.DepthMode=Enum.HighlightDepthMode.Occluded h.Adornee=m h.Parent=m
 return h
end
return F
