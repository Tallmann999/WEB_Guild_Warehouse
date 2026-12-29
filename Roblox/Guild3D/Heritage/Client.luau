local P=game.Players.LocalPlayer
local G=game.ReplicatedStorage:WaitForChild("Guild")
local Run=game:GetService("RunService")
local Tween=game:GetService("TweenService")
local C=workspace.CurrentCamera
local controls=game:GetService("GuiService")
local yardControls=controls.TouchControlsEnabled
script.Destroying:Connect(function() controls.TouchControlsEnabled=yardControls end)
local V,CF,ang=Vector3.new,CFrame.new,CFrame.Angles
local function spawn(kind,parent,t)
 local a=Instance.new(kind)
 for k,v in pairs(t or {}) do a[k]=v end a.Parent=parent return a
end
local worldFX=spawn("Folder",workspace,{Name="Лавка"})
local gui=spawn("ScreenGui",P:WaitForChild("PlayerGui"),{Name="Heritage",ResetOnSpawn=false,DisplayOrder=12,IgnoreGuiInset=true})
local ink,cream,gold,mint,coral=Color3.fromHex("102e30"),Color3.fromHex("FFF3D6"),Color3.fromHex("FFD184"),Color3.fromHex("99FFDD"),Color3.fromHex("FFD0A8")
local ui=spawn("Frame",gui,{Name="HUD",Size=UDim2.fromScale(1,1),BackgroundTransparency=1})
local sound=require(G:WaitForChild("Foley"))
local function label(parent,text,x,y,w,h,size,fg,bg,fn,key)
 local l=spawn(fn and "TextButton" or "TextLabel",parent,{Name=key or "Text",Position=UDim2.fromOffset(math.round(x),math.round(y)),Size=UDim2.fromOffset(math.round(w),math.round(h)),BackgroundTransparency=1,BorderSizePixel=0,Text=text,TextColor3=fg or cream,Font=Enum.Font.GothamBold,TextSize=size,TextWrapped=true})
 if bg then
  spawn("UICorner",l,{CornerRadius=UDim.new(0,10)})
  spawn("UIStroke",l,{Color=gold,Thickness=1,Transparency=.48,ApplyStrokeMode=Enum.ApplyStrokeMode.Border})
  l.BackgroundColor3=bg l.BackgroundTransparency=.04
  if key=="Main" then
   l.BackgroundColor3=Color3.new(1,1,1) l.BackgroundTransparency=0
   spawn("UIGradient",l,{Rotation=90,Color=ColorSequence.new(Color3.fromHex("FFE4A0"),Color3.fromHex("EFA646"))})
   l.UIStroke.Color=Color3.fromHex("FFF0BC") l.UIStroke.Thickness=1.6
  end
 end
 if fn then l.Activated:Connect(fn) end return l
end
local function frac(sec,fn,done)
 local t=time() local conn
 conn=Run.RenderStepped:Connect(function()
  local f=math.clamp((time()-t)/sec,0,1)
  fn(f)
  if f>=1 then conn:Disconnect() if done then done() end end
 end)
end
local function toast(str,col)
 local a=label(gui,str,0,0,260,36,16,col,ink)
 a.AnchorPoint=Vector2.new(.5,.5) a.Position=UDim2.fromScale(.5,.35) a.ZIndex=41
 Tween:Create(a,TweenInfo.new(1.05),{Position=UDim2.fromScale(.5,.21)}):Play()
 game.Debris:AddItem(a,1.1)
end

local function sparkle(pos,col,num)
 local a=spawn("Part",worldFX,{Size=V(.1,.1,.1),Anchored=true,Transparency=1,CanCollide=false,CanQuery=false,Position=pos})
 local e=spawn("ParticleEmitter",a,{Rate=0,Color=ColorSequence.new(col),Texture="rbxasset://textures/particles/sparkles_main.dds",LightEmission=.76,Speed=NumberRange.new(2,7),SpreadAngle=Vector2.new(165,165),Lifetime=NumberRange.new(.28,.65),Size=NumberSequence.new(.35,0)})
 e:Emit(num or 15) task.delay(1,function() a:Destroy() end)
end
local function glow(m,on)
 if not m then return end
 local h=m:FindFirstChild("Shine")
 if on and not h then spawn("Highlight",m,{Name="Shine",Adornee=m,OutlineColor=mint,OutlineTransparency=.07,FillColor=mint,FillTransparency=.83,DepthMode=Enum.HighlightDepthMode.Occluded})
 elseif not on and h then h:Destroy() end
end

local function fly(m,to,dur,done,shrink)
 sound("air",1+math.random()*.14)
 glow(m,false)
 local a=spawn("Attachment",m,{Position=V(.13,0,0)})
 local b=spawn("Attachment",m,{Position=V(-.13,0,0)})
 local trail=spawn("Trail",m,{Attachment0=a,Attachment1=b,FaceCamera=true,LightEmission=.88,Color=ColorSequence.new(mint,cream),Lifetime=.19,Transparency=NumberSequence.new(.11,1)})
 local base=m.CFrame local size=m.Size
 frac(dur,function(t)
  if shrink then m.Size=size*(1-(1-shrink)*math.clamp((t-.18)*1.45,0,1)) end
  local arc=math.sin(t*math.pi)
  m.CFrame=(base:Lerp(to,t)+V(0,arc*(shrink and 1.33 or 1.67),0))*ang(0,t*math.pi*2,arc*.29)
 end,function()
  sparkle(to.Position,mint,16) trail:Destroy() a:Destroy() b:Destroy()
  if done then done() else m:Destroy() end
 end)
end
local waitMsg=label(gui,"Наследство   ·   открываем лавку",0,0,360,61,19,gold,ink)
waitMsg.AnchorPoint=Vector2.new(.5,.5) waitMsg.Position=UDim2.fromScale(.5,.5)
local function init()
controls.TouchControlsEnabled=false
local light=game:GetService("Lighting")
light.ExposureCompensation=-.32
light.Brightness=1.65 light.EnvironmentDiffuseScale=.39 light.EnvironmentSpecularScale=.46
light.Ambient=Color3.fromRGB(90,91,112)
light.OutdoorAmbient=Color3.fromRGB(132,137,156)
spawn("BloomEffect",light,{Intensity=.13,Size=15,Threshold=1.75})
local orders=require(G:WaitForChild("Orders")).new(gui)
local Chests=require(G:WaitForChild("Chests"))
local Parcel=require(G:WaitForChild("Parcel"))
local chests,box,selected
local s
local function coins(delta,at)
 orders:coins(delta,s.gold,at,function(j,total)
  if j==1 or j==total or j%2==0 then sound("coin",.88+.055*j) end
 end)
 toast((delta>0 and "+" or "−")..math.abs(delta).."  монет",delta>0 and gold or coral)
end
local R=require(G:WaitForChild("Rules"))
local A=require(G:WaitForChild("Atlas"))
local Rig=require(G:WaitForChild("Rig"))
local db=require(G:WaitForChild("Catalog"))
local remote=G:WaitForChild("Action")
local rev,house,kit,origin,bag,parcel,visitor
local helpers,loose,packed,hit={},{},{},{}
local lobby,walk,lock,movie=true,false,false,false
local request,build,render
local names={"Наследство","После ремонта","Дом гильдии"}
local function pos(x,y,z) return origin+V(x,y,z) end
local function slot(i) return pos(i<=3 and 9.96 or 11.88,3.13,-16.98+(i-1)%3*3.47) end
local function product(id,p,scale)
 local a=A.item(id) a.Size*=scale
 a.CFrame=CF(p+V(0,a.Size.Y*.5,0))*ang(0,-1.23+.14*(id%4),0) a.Parent=worldFX return a
end
local function clean(t)
 for k,o in pairs(t) do o:Destroy() t[k]=nil end
end
-- Soft contact shade under loose objects so they read as resting on the cloth.
local shadows={}
local function shade(i)
 local disk=spawn("Part",worldFX,{Name="Contact",Anchored=true,CanCollide=false,CanQuery=false,CanTouch=false,CastShadow=false,
    Color=Color3.fromHex("101625"),Transparency=.58,Shape=Enum.PartType.Cylinder,Material=Enum.Material.SmoothPlastic,
    Size=V(.016,1.12,.8),CFrame=CF(slot(i)-V(0,.026,0))*ang(0,.2,math.pi/2)})
 shadows[i]=disk
end
local function showStock() chests:stock(s.stock,s.need) end
local function camera(from,to,fov,duration)
 C.CameraType=Enum.CameraType.Scriptable
 local t={CFrame=CFrame.lookAt(from,to),Focus=CF(to),FieldOfView=math.clamp(fov+math.max(0,1.44-C.ViewportSize.X/C.ViewportSize.Y)*36,38,92)}
 if duration then Tween:Create(C,TweenInfo.new(duration,Enum.EasingStyle.Sine,Enum.EasingDirection.InOut),t):Play()
 else C.CFrame=t.CFrame C.Focus=t.Focus C.FieldOfView=t.FieldOfView end
end
local function outside(n)
 local d=({53,64,89})[n]
 camera(pos(d*.31,d*.36,d*.79),pos(0,n==3 and 11 or 8,-7),44)
end
local function counter(d) camera(pos(3.18,6.45,-16.3),pos(3.55,3.94,-8),51,d) end
local function view(d)
 if walk or movie or not s then return end
 local p=s.phase
 if lobby then outside(s.stage)
 elseif p=="sort" or p=="pack" or p=="send" then
  local a=C.ViewportSize.X/C.ViewportSize.Y
  local zoom=math.clamp(1.62-a,0,1.3)
  camera(pos(5.36-zoom*3.1,9.61,-13.5),pos(11.78,4.79,-13.5),61+zoom*7,d)
 else counter(d) end
end
local function load(n,report)
 local a=A.load("H"..n,function(f) report(f*.68) end)
 local ok,b=pcall(A.load,"K"..n,function(f) report(.68+f*.32) end)
 if not ok then A.release(a) error(b) end
 return a,b,V(0,n==3 and 4.84 or 1.66,17)
end
local barriers=spawn("Folder",worldFX,{Name="Collision"})
local function setup(a,b,o,n)
 house,kit,origin=a,b,o
 for _,bundle in {house,kit} do
  for _,p in bundle.model:GetChildren() do p.Position+=origin end
  bundle.model.Parent=worldFX
 end
 bag=kit.model.Bag parcel=kit.model.Parcel
 if chests then chests:destroy() end
 chests=Chests.new(kit.model,origin,n,A.wood)
 bag.Transparency=1 parcel.Transparency=1
 barriers:ClearAllChildren()
 local w=({18,22,26.7})[n] local d=({21,24,27.7})[n]
 local function box(x,y,z,a,b,c) return spawn("Part",barriers,{Anchored=true,CanCollide=true,CanQuery=false,Transparency=1,Size=V(a,b,c),Position=pos(x,y,z)}) end
 local cx=n==3 and -27/13 or 0
 box(cx,-.35,-d/2,w*2,.7,d)
 for _,sign in {-1,1} do
  box((w+3.7)*.5*sign+cx*.5,5,0,w-3.7+cx*sign,10,.64) box(cx+sign*w,5,-d/2,.7,10,d)
 end
 box(cx,5,-d,w*2,10,.7)
 box(3,1.55,-9.5,12,3,3) box(12.5,1.55,-13.5,7,3,11)
 local steps=n==3 and 8 or 3
 for j=1,steps do box(0,-origin.Y*(j-1)/steps-.38,(j-.5)*.95,8,.76,1) end
 for _,x in {-5.6,5.6} do
  local bulb=box(x,7,1.8,.1,.1,.1) bulb.CanCollide=false
  spawn("PointLight",bulb,{Color=gold,Brightness=.57,Range=9})
 end
 local light=box(6,9,-12,.1,.1,.1) light.CanCollide=false
 spawn("PointLight",light,{Color=Color3.fromRGB(255,233,200),Brightness=.43,Range=15})
 local fill=box(3.2,6.35,-9.4,.15,.15,.15) fill.CanCollide=false
 spawn("PointLight",fill,{Color=Color3.fromRGB(255,235,205),Brightness=.94,Range=6.9})
end
local function depart()
 local old=visitor visitor=nil
 if old then
  Rig.walk(old,CF(pos(-1,.27,1.2))*ang(0,math.pi,0),1.25)
  game.Debris:AddItem(old,1.35)
 end
end
local function arrive(id)
 depart()
 visitor=Rig.create(id,worldFX,CF(pos(0,.27,.4)))
 visitor:ScaleTo(1.105)
 Rig.walk(visitor,CF(pos(3.55,.27,-6.87)),1.44)
end
local function crew()
 clean(helpers)
 if s.borin then helpers.b=Rig.create("Borin",worldFX,CF(pos(-5.4,0,-12.5))*ang(0,-1.7,0)) end
 if s.grik then helpers.g=Rig.create("Grik",worldFX,CF(pos(.1,0,-12.2))*ang(0,math.pi,0)) end
end
local function progress(title)
 ui:ClearAllChildren()
 local v=C.ViewportSize
 return label(ui,title,v.X*.5-154,v.Y-68,308,46,16,gold,ink,nil,"Loading")
end
local function prepareUpgrade()
 if lock then return end
 lock=true
 local bar=progress("Подготовка материалов…")
 local ok,a,b,o=pcall(load,s.stage+1,function(k)bar.Text="Готовим материалы  ·  "..math.floor(k*100).."%" end)
 lock=false
 if not ok then render() toast("Ошибка загрузки. Повторите",coral) warn(a) return end
 build={a,b,o} request("upgrade")
end
local function cutscene()
 movie=true
 clean(packed) clean(loose) clean(helpers) depart()
 local nextN=s.stage+1
 local oldH,oldK=house,kit
 local list={}
 for _,p in oldH.model:GetChildren() do
  local t=p:GetAttribute("At")
  local start=math.max(.15,(t-.4)*1.45)
  if p.Name:find("Slope") or p.Name:find("Porch") or p.Name=="roof" or p.Name=="Ceiling" or p.Name=="Chimney" or p.Name=="End" then start=.3+t*.48
  elseif p.Name=="Base" or p.Name=="Step" or p.Name=="Sill" then start=4.4
  elseif p.Name=="Garden" or p.Name=="Boards" or p.Name=="Freight" then start=.14 end
  table.insert(list,{p,start,p.CFrame,p.Transparency,false})
 end
 setup(build[1],build[2],build[3],nextN) build=nil chests:visible(false)
 for _,p in house.model:GetChildren() do
  local start=3.12+p:GetAttribute("At")*2.15
  if p.Name=="Base" or p.Name=="base" then start=4.18 end
  if p.Name=="Freight" or p.Name=="Pennant" or p.Name=="props" then start=11.4 end
  table.insert(list,{p,start,p.CFrame,p.Transparency,true}) p.Transparency=1
 end
local function addInterior(bundle, incoming)
    for _,part in bundle.model:GetChildren() do
        if not part:IsA("BasePart") then continue end
        local name = part.Name
        if name == "Bag" or name == "Parcel" then
            part.Transparency = 1
            continue
        end
        local at
        if name == "Counter" then
            at = incoming and 8.86 or 2.45
        elseif name == "Bench" then
            at = incoming and 9.16 or 2.10
        elseif name == "Rack" then
            at = incoming and 9.52 or 1.65
        elseif name:match("^Bin%d+$") then
            local number = tonumber(name:sub(4)) or 1
            at = incoming and (9.94 + number * 0.045) or (0.75 + number * 0.045)
        elseif name == "West" or name == "Entry" then
            at = incoming and 10.36 or 1.26
        elseif name == "Wear" then
            at = 0.12
        elseif name == "Ceiling" or name == "Light" then
            at = incoming and 11.84 or 0.40
        else
            at = incoming and 11.02 or 0.61
        end
        table.insert(list, {part,at,part.CFrame,part.Transparency,incoming})
        if incoming then part.Transparency = 1 end
    end
end
addInterior(oldK,false)
addInterior(kit,true)

 local bar=progress("Начинаем ремонт")
 local line=spawn("Frame",bar,{Position=UDim2.new(0,6,1,-4),BackgroundColor3=gold,BorderSizePixel=0})
 local t0=time()
 local function smooth(t) local v=math.clamp(t,0,1) return v*v*(3-2*v) end
 repeat
  Run.RenderStepped:Wait()
  local t=math.min(15,time()-t0)
  local phase=t<2.1 and "Снимаем кровлю" or t<4.7 and "Разбираем стены" or t<7 and "Расширяем основание" or t<9.5 and "Возводим стены" or t<11.7 and "Укладываем черепицу" or t<13.4 and "Обновляем вывеску" or names[nextN]
  bar.Text=phase.."   ·   "..math.ceil(15-t).." с"
  line.Size=UDim2.fromOffset(296*t/15,3)
  local u=smooth(t/15)
  local angle=-.23+u*(2*math.pi+.52)
  local d=(nextN==3 and 69 or 54)+7*math.sin(math.pi*u)
  local focusPos=V(0,9+(nextN==3 and 5 or 1)*u,6)
  camera(focusPos+V(d*math.sin(angle),11+22*math.sin(math.pi*u)^2,d*math.cos(angle)),focusPos,48)


  for _,row in list do
   local p,start,cf,alpha,up=table.unpack(row)
   local f=smooth((t-start)/1.16)
   local amt=up and 1-f or f
   if t>=start and not row.done then
    if not row.spark then sparkle(cf.Position,gold,32) row.spark=true end
    p.Transparency=alpha+(1-alpha)*amt
    p.CFrame=(cf+V(0,amt*(up and 5.3 or 3.2),0))*ang(0,amt*(up and .07 or -.09),0)
    if f==1 then row.done=true end
   end
  end
  if t>13 and not line:GetAttribute("Fest") then
   line:SetAttribute("Fest",true)
   for i=-3,3 do sparkle(pos(i*5,12,2),i%2==0 and gold or mint,60) end
  end
 until time()-t0>=15
 A.release(oldK) A.release(oldH) chests:visible(true)
 movie=false
end
local function change(prev,act,i)
 local phase=s.phase
 if act=="upgrade" then cutscene() return end
 if act=="built" then
  showStock() crew() outside(s.stage)
  toast(s.stage==3 and "Дом гильдии открыт!" or "Лавка отремонтирована!",gold) task.wait(1.55)
 elseif act=="buy" then
  sound("paper") bag.Transparency=0 glow(bag,true) sparkle(bag.Position,mint,24) depart()
  task.spawn(function()
   for _,id in s.bag do A.item(id):Destroy() end
  end)
 elseif act=="open" then
  local start=bag.CFrame
  fly(bag,CF(pos(11,4.7,-13.5)),.46,function() bag.Transparency=1 bag.CFrame=start end)
  view(.52) task.wait(.38)
  for j,id in s.bag do
   local a=product(id,slot(j),.61) loose[j]=a
   local goal=a.CFrame a.Position=pos(11,4.65,-13.5)
   fly(a,goal,.37,function() shade(j) end) task.wait(.055)
  end
  task.wait(.41)
 elseif act=="tap" then
  local a=loose[i] loose[i]=nil
  if shadows[i] then shadows[i]:Destroy() shadows[i]=nil end
  local b=R.bin(prev.bag[i])
  chests:glow(b,true) chests:open(b,true) sound("latch")
  fly(a,CF(chests:target(b)),.47,nil,.37)
  task.wait(.47) chests:burst(b) sound("wood",1.17) showStock()
  task.wait(.085) chests:open(b,false) chests:glow(b,false)
  if phase~="sort" then
   if phase=="parcel" then
    local waitBar=progress("Покупатель идёт к прилавку")
    counter(.54) arrive(s.client) task.wait(1.51)
    waitBar.Text=db.names[s.client].."  ·  заказ на "..s.pay.." монет"
    parcel.CFrame=CF(pos(3.59,3.81,-7.41))
    parcel.Transparency=0
    local target=CF(pos(4.01,3.57,-9.31))
    fly(parcel,target,.37,function() glow(parcel,true) sound("paper") end)
    task.wait(.4)
   else toast("Припас принят",mint) end
  end
 elseif act=="unfold" then
  view(.51)
  fly(parcel,CF(pos(10.26,3.6,-13.5))*ang(0,-math.pi/2,0),.55,function()parcel.Transparency=1 end)
  task.wait(.58)
  box=Parcel.new(worldFX,origin)
  sound("paper") box:move(true) sound("glint")
  sparkle(pos(10.26,3.92,-13.5),gold,18)
 elseif act=="pack" then
  local b=R.bin(i)
  if selected~=b then chests:open(b,true) sound("latch") task.wait(.28) end
  selected=nil
  local a=product(i,chests:target(b),.47)
  local j=#s.packed
  packed[j]=a
  fly(a,box:spot(j,j+#s.need),.48,function() sound("paper",1.15) end,.79)
  task.wait(.19) chests:open(b,false) chests:glow(b,false)
  showStock() task.wait(.32)
  if phase=="send" then
   box:move(false) sound("latch",1.16)
   clean(packed) box:destroy() box=nil
   parcel.CFrame=CF(pos(10.26,3.74,-13.5))*ang(0,-math.pi/2,0)
   parcel.Size=Vector3.new(2.96,1.22,1.95) parcel.Transparency=0 glow(parcel,true)
   sparkle(parcel.Position,gold,37) sound("glint",1.12)
  end
 elseif act=="send" then
  counter(.56)
  local dest=pos(3.62,3.85,-8.15)
  fly(parcel,CF(dest),.67,function() sound("paper") end,.71)
  task.wait(.7) coins(prev.pay,dest)
  task.wait(.28)
  parcel.Transparency=1 parcel.Size=Vector3.new(2.01,.93,1.5)
  depart() task.wait(.41)
 elseif act=="hire" then crew()
 end
 if phase=="offer" and (not lobby) and act~="hire" and act~="assist" and act~="sync" then arrive(s.seller) end
 if phase~=prev.phase and act~="open" and act~="unfold" and act~="send" then view(.52) end
end
request=function(act,i)
 if lock or movie then return end
 if act~="pack" then orders:close() end
 lock=true remote:FireServer(act,i or 0,rev)
end
local function selectBin(i)
 if lock or movie then return end
 if selected==i then orders:close() return end
 orders:close() selected=i
 chests:open(i,true) chests:glow(i,true) sound("latch",1.06)
 orders:chest(ui,s,i,function(id) request("pack",id) end,function()
  selected=nil chests:open(i,false) chests:glow(i,false) sound("wood")
 end,R.binNames[i])
end
local function pin(obj,w,h,fn)
 local l=label(ui,"",0,0,w,h,14,ink,nil,fn,"Touch")
 l.AnchorPoint=Vector2.new(.5,.5) l.AutoButtonColor=false
 table.insert(hit,{l,obj})
 return l
end
Run.RenderStepped:Connect(function()
 for _,v in hit do
  local l,m=v[1],v[2]
  if l.Parent and m.Parent then
   local p,ok=C:WorldToViewportPoint(m.Position)
   l.Visible=ok l.Position=UDim2.fromOffset(p.X,p.Y)
  end
 end
end)
-- Hide the local avatar in the shop camera only. Yard mode restores it.
local function visibility(character)
 for _,p in character:GetDescendants() do
  if p:IsA("BasePart") then p.LocalTransparencyModifier=walk and 0 or 1 end
 end
end
P.CharacterAdded:Connect(function(char)
 char:WaitForChild("Head",8)
 visibility(char)
end)
P.CharacterAppearanceLoaded:Connect(visibility)
if P.Character then visibility(P.Character) end
local function begin()
 if lock then return end
 lobby=false walk=false
 if P.Character then visibility(P.Character) end
 if not visitor and s.phase=="offer" then arrive(s.seller) end
 view() render()
end
local function yard()
 if movie or lock then return end
 walk=true lobby=false C.CameraType=Enum.CameraType.Custom C.FieldOfView=70
 local char=P.Character
 if char then visibility(char) C.CameraSubject=char:FindFirstChildWhichIsA("Humanoid") end
 render()
end
render=function()
 if not s or movie or lock then return end
 controls.TouchControlsEnabled=walk and yardControls
 orders:close() ui:ClearAllChildren() table.clear(hit)
 local w,h=C.ViewportSize.X,C.ViewportSize.Y
 local small=h<540 or w<760
 local sw=math.min(w-32,small and 238 or 308)
 local z=small and 14 or 17
 local hh=small and 40 or 48
 local p=s.phase
 local function primary(text,fn)
  return label(ui,text,(w-sw)/2,h-hh-14,sw,hh,z,ink,gold,fn,"Main")
 end
 local function title(text)
  local portrait=w<h
  local width=math.min(372,portrait and w-20 or w*.45)
  label(ui,text,(w-width)/2,portrait and 59 or (small and 7 or 14),width,small and 35 or 42,z,cream,ink,nil,"Task")
 end
 local sideWidth=small and 125 or 164
 local sideY=h-hh-14-((w-sw)/2<sideWidth+22 and hh+6 or 0)
 local function button(text,y,fn,key)
  label(ui,text,14,y,sideWidth,hh,small and 12 or 15,cream,ink,fn,key)
 end
 orders:wallet(s.gold)
 if walk then primary("За прилавок",begin) return end
 if lobby then
  title("Наследство   ·   лавка деда")
  primary("Открыть лавку",begin)
  button("Пройтись",sideY,yard,"Yard")
  return
 end
 button("Во двор",sideY,yard,"Yard")
 if w>780 and p~="pack" and p~="send" then label(ui,names[s.stage].."  ·  Посылки "..s.sent,w-201,sideY-(s.borin and hh+7 or 0),187,hh,14,cream,ink) end
 if p=="offer" then
  local hint=s.stage==2 and "   ·   поставка "..(s.bought-1).." / 6" or "   ·   припасы"
  title(db.names[s.seller]..hint)
  primary("Купить мешок   ·   10 ◆",function()request("buy")end)
  if visitor then pin(visitor.PrimaryPart,88,102,function()request("buy")end) end
  if s.sent>=3 and not s.borin and s.gold>=160 then button("Борин   ·   120 ◆",sideY-hh-7,function()request("hire")end,"Hire")
  elseif s.borin and not s.grik and s.stage==3 and s.gold>=250 then button("Грик   ·   240 ◆",sideY-hh-7,function()request("hire")end,"Hire") end
 elseif p=="sack" then
  title("Перенесите мешок на стол")
  local function openBag() request("open") end
  primary("Развязать мешок",openBag) pin(bag,105,98,openBag)
 elseif p=="parcel" then
  title(db.names[s.client].."   ·   заказ на "..s.pay.." ◆")
  local function unfold() request("unfold") end
  primary("Открыть посылку",unfold) pin(parcel,146,109,unfold).Name="Parcel"
 elseif p=="sort" or p=="pack" then
  for j=1,8 do
   local o=chests:part(j)
   chests:glow(j,false)
   pin(o,math.min(w*.22,math.clamp(h*.17,40,154)),math.clamp(h*.127,34,106),function() selectBin(j) end).Name="Chest"..j
  end
  if p=="sort" then
   local num=0
   for j,id in s.bag do
    if id>0 then
     num+=1
     local sz=math.clamp(h*.15,48,140)
     local m=loose[j]
     if m then
      local b=pin(m,sz,sz*.82,function()request("tap",j) end)
      b.Name="Sort"..j
      local bin=R.bin(id)
      b.MouseEnter:Connect(function() if not lock then glow(m,true) chests:glow(bin,true) end end)
      b.MouseLeave:Connect(function() if m.Parent then glow(m,false) end if selected~=bin and not lock then chests:glow(bin,false) end end)
     end
    end
   end
   title("Коснитесь припасов   ·   осталось "..num)
   primary("Убрать в ящик",function()request("tap",R.next(s))end)
  else
   title(db.names[s.client].."   ·   выберите сундук   ·   +"..s.pay.." ◆")
   orders:list(ui,s)
  end
 elseif p=="send" then
  title(db.names[s.client].."   ·   посылка собрана")
  orders:list(ui,s)
  local function submit() request("send") end
  primary("Выдать   ·   +"..s.pay.." ◆",submit) pin(parcel,118,92,submit)
 elseif p=="repair" or p=="guild" then
  title(p=="repair" and "Первая смена завершена" or "Пора открыть гильдию")
  primary(p=="repair" and "Ремонт   ·   30 ◆" or "Открыть дом гильдии",prepareUpgrade)
 end
 if s.borin then
  label(ui,s.assist and "Помощь вкл." or "Помощь выкл.",w-sideWidth-14,sideY,sideWidth,hh,small and 12 or 15,cream,ink,function()request("assist")end,"Assist")
 end
end
local function handle(nextState,act,i,r)
 local prev=s s=nextState rev=r
 if not prev then
  waitMsg:Destroy()
  outside(s.stage)
 else
  if s.gold~=prev.gold and act~="send" then coins(s.gold-prev.gold) end
  orders:close() ui:ClearAllChildren() table.clear(hit)
  change(prev,act,i)
 end
 gui:SetAttribute("Step",s.phase) gui:SetAttribute("Stage",s.stage)
 gui:SetAttribute("Gold",s.gold) gui:SetAttribute("Rev",r)
end
C.CameraType=Enum.CameraType.Scriptable
C.CFrame=CFrame.lookAt(V(13,15,54),V(0,7,9))
for _,tree in workspace.GuildWorld.Woods:GetChildren() do
 if tree.Name=="AppleTree" and math.abs(tree:GetPivot().Position.Z-41)<6 then
  tree:PivotTo(tree:GetPivot()+V(tree:GetPivot().Position.X>0 and 24 or -16,0,9))
 end
end
local a,b,o=load(1,function(f) waitMsg.Text="Наследство    ·    "..math.floor(f*100).."%" end)
setup(a,b,o,1)
local pending={}
local processing=false
remote.OnClientEvent:Connect(function(...)
 table.insert(pending,table.pack(...))
 if processing then return end
 processing=true
 while #pending>0 do
  lock=true
  local args=table.remove(pending,1)
  local ok,msg=pcall(handle,table.unpack(args))
  if not ok then warn("Heritage",msg) toast("Ошибка действия",coral) end
  lock=false render()
 end
 processing=false
end)
remote:FireServer("ready",0,0)
C:GetPropertyChangedSignal("ViewportSize"):Connect(function() if s and not movie and not lock then view() render() end end)
task.spawn(function()
 while task.wait(.88) do
  if s and s.assist and not selected and not lobby and not walk and not movie and not lock then
   if s.borin and s.phase=="sort" then request("tap",R.next(s))
   elseif s.grik and s.phase=="parcel" then request("unfold")
   elseif s.grik and s.phase=="pack" then request("pack",s.need[1])
   elseif s.grik and s.phase=="send" then request("send") end
  end
 end
end)
end
local ok,msg=pcall(init)
if not ok then controls.TouchControlsEnabled=yardControls warn("Heritage startup",msg) waitMsg.Text="Ошибка запуска  ·  "..tostring(msg) end