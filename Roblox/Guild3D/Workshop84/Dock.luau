-- Fixed slots keep tool locations stable as the job changes.
local Dock={}
local hex=Color3.fromHex
local cream,ink,gold,mint=hex("FFF3D6"),hex("102E30"),hex("FFCC71"),hex("99FFDD")
local function shape(parent,x,y,w,h,tint,angle,radius)
 local p=Instance.new("Frame")
 p.AnchorPoint=Vector2.new(.5,.5)
 p.BackgroundColor3=tint p.BorderSizePixel=0 p.Rotation=angle or 0
 p.Size=UDim2.fromScale(w,h) p.Position=UDim2.fromScale(x,y)
 p.ZIndex=parent.ZIndex+1 p.Parent=parent
 local c=Instance.new("UICorner") c.CornerRadius=UDim.new(radius or .12,0) c.Parent=p
 return p
end
local function pictogram(b,kind)
 local a=shape(b,.5,.36,.62,.56,ink)
 a.BackgroundTransparency=1
 local coral,teal=hex("E17252"),hex("4EA99C")
 local function d(...) return shape(a,...) end
 if kind=="Stock" then
  d(.5,.55,.88,.72,hex("AE6938")) d(.5,.28,.88,.31,gold)
  d(.5,.5,.93,.1,ink) d(.5,.56,.27,.34,cream) d(.5,.55,.09,.13,ink)
 elseif kind=="Store" then
  d(.5,.61,.8,.63,cream) d(.5,.71,.34,.45,teal)
  for i=0,4 do d(.10+i*.2,.27,.203,.39,i%2==0 and coral or gold,0,.26) end
 elseif kind=="Yard" then
  d(.5,.72,.72,.5,teal) d(.5,.42,.65,.65,teal,45)
  d(.31,.28,.61,.16,gold,-43) d(.69,.28,.61,.16,gold,43) d(.5,.76,.26,.41,cream)
 elseif kind=="Assist" then
  d(.5,.47,.77,.79,gold,0,.5) d(.5,.44,.53,.44,ink,0,.5)
  for _,x in {.39,.61} do d(x,.43,.09,.18,mint) end
  d(.5,.87,.51,.19,teal)
 end
end
function Dock.mount(ui,v,entries)
 local size=math.clamp(math.floor(v.Y*.083),45,68)
 local x=math.max(8,math.floor(v.X*.012))
 local y=math.max(54,(v.Y-(size+6)*#entries)*.5)
 if v.X<v.Y then y=v.Y-size-11 end
 for _,data in entries do
  local b=Instance.new("TextButton")
  b.Name=data[1] b.Text="" b.BackgroundColor3=ink b.BackgroundTransparency=.04
  b.Size=UDim2.fromOffset(size,size) b.Position=UDim2.fromOffset(x,y)
  b.BorderSizePixel=0 b.ZIndex=12 b.Parent=ui
  local edge=Instance.new("UIStroke") edge.ApplyStrokeMode=Enum.ApplyStrokeMode.Border
  edge.Thickness=1.6 edge.Color=data[4] and mint or hex("BA9459") edge.Parent=b
  local c=Instance.new("UICorner") c.CornerRadius=UDim.new(.22,0) c.Parent=b
  pictogram(b,b.Name)
  local t=Instance.new("TextLabel")
  t.Size=UDim2.fromScale(.94,.28) t.Position=UDim2.fromScale(.03,.675)
  t.BackgroundTransparency=1 t.Text=data[2] t.TextScaled=true t.TextColor3=data[4] and mint or cream
  t.Font=Enum.Font.GothamBold t.ZIndex=16 t.Parent=b
  b.Activated:Connect(data[3])
  if v.X<v.Y then x+=size+6 else y+=size+6 end
 end
end
return Dock
