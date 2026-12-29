local UI={}
local TS=game:GetService("TweenService")
local S=UDim2.fromScale
local rgb=Color3.fromHex
local cream=rgb("FFF7DF")
local ink=rgb("301C35")
local gold=rgb("FFCC4D")
local mid=Vector2.new(.5,.5)
function UI.make(parent,kind,name,x,y,w,h,bg,z)
 local a=Instance.new(kind)
 a.Name=name a.AnchorPoint=mid a.Size=S(w,h) a.Position=S(x,y)
 a.BorderSizePixel=0 a.BackgroundTransparency=bg and 0 or 1
 a.BackgroundColor3=bg or ink a.ZIndex=z or 3
 if a:IsA("TextButton") or a:IsA("TextLabel") then
  a.Text="" a.Font=Enum.Font.GothamBold a.TextScaled=true
  a.TextColor3=cream a.TextStrokeTransparency=.48 a.TextStrokeColor3=ink
 end
 a.Parent=parent
 return a
end
local make=UI.make
function UI.edge(a,color,r,width)
 local corner=Instance.new("UICorner") corner.CornerRadius=UDim.new(r or .28,0) corner.Parent=a
 if color then
  local stroke=Instance.new("UIStroke")
  stroke.ApplyStrokeMode=Enum.ApplyStrokeMode.Border stroke.Color=color
  stroke.Thickness=width or 2 stroke.Parent=a
 end
end
function UI.label(parent,name,txt,x,y,w,h,color,z)
 local a=make(parent,"TextLabel",name,x,y,w,h,nil,z)
 a.Text=txt a.TextColor3=color or cream
 return a
end
function UI.button(parent,name,txt,x,y,w,h,col,fn,z)
 local b=make(parent,"TextButton",name,x,y,w,h,col or ink,z or 6)
 UI.edge(b,gold,.34)
 local grad=Instance.new("UIGradient")
 grad.Color=ColorSequence.new(Color3.new(1,1,1),Color3.new(.73,.65,.79)) grad.Rotation=90 grad.Parent=b
 local label=UI.label(b,"Label",txt,.5,.5,.9,.67,cream,(z or 6)+1)
 local sc=Instance.new("UIScale") sc.Parent=b
 b.MouseEnter:Connect(function() TS:Create(sc,TweenInfo.new(.13),{Scale=1.045}):Play() end)
 b.MouseLeave:Connect(function() sc.Scale=1 end)
 b.Activated:Connect(fn)
 return b
end
function UI.icon(parent,m,x,y,w,h,z)
 local vf=make(parent,"ViewportFrame","Icon",x,y,w,h,nil,z)
 local cam=Instance.new("Camera") cam.Parent=vf vf.CurrentCamera=cam
 vf.Ambient=rgb("FDECDD") vf.LightColor=rgb("FFFFEA")
 local center,size=m:GetBoundingBox()
 cam.FieldOfView=38
 cam.CFrame=CFrame.lookAt(center.Position+Vector3.new(.26,.64,1.58)*math.max(size.X,size.Y,size.Z),center.Position)
 m.Parent=vf
 return vf
end
function UI.coin(parent,x,y,d,z)
 local a=make(parent,"Frame","Coin",x,y,d,d,gold,z)
 local ar=Instance.new("UIAspectRatioConstraint") ar.Parent=a
 UI.edge(a,rgb("FFF0A6"),.5,2)
 local b=make(a,"Frame","Rim",.5,.5,.8,.8,rgb("F49818"),z+1) UI.edge(b,nil,.5)
 local diamond=make(b,"Frame","Stamp",.5,.5,.46,.46,rgb("FFF6AF"),z+2) diamond.Rotation=45
 return a
end
function UI.money(gui,anim,delta,from,to,finish)
 for j=1,9 do
  local c=UI.coin(gui,from.X,from.Y,.043,50)
  local dx=(math.random()-.5)*.24
  anim(.58,function(u)
   local k=u*u
   c.Position=S(from.X+(to.X-from.X)*k+dx*math.sin(math.pi*u),from.Y+(to.Y-from.Y)*k-.15*math.sin(math.pi*u))
   c.Rotation=360*u
  end,function() c:Destroy() if j==9 then finish() end end,(j-1)*.04)
 end
end
function UI.burst(gui,anim,x,y)
 for i=1,46 do
  local a=i*2.399
  local c=Color3.fromHSV(i/46,.67,1)
  local b=make(gui,"Frame","Confetti",x,y,.006,.02,c,35)
  local rad=.12+math.random()*.24
  anim(.65+math.random()*.38,function(u,k)
   b.Position=S(x+math.cos(a)*k*rad,y+math.sin(a)*k*rad*1.6-.32*k+u*u*.63)
   b.Rotation=u*670+i*13 b.BackgroundTransparency=u^3
  end,function() b:Destroy() end)
 end
end
return UI
