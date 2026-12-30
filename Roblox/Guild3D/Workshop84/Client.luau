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
local gui=spawn("ScreenGui",P:WaitForChild("PlayerGui"),{Name="Workshop84",ResetOnSpawn=false,DisplayOrder=12,IgnoreGuiInset=true})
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
local activeToast
local function toast(str,col)
 if activeToast and activeToast.Parent then activeToast:Destroy() end
 local a=label(gui,str,0,0,260,36,16,col,ink)
 activeToast=a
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

local function fly(m,to,dur,done,shrink,lift)
 sound("air",1+math.random()*.14)
 glow(m,false)
 local a=spawn("Attachment",m,{Position=V(.13,0,0)})
 local b=spawn("Attachment",m,{Position=V(-.13,0,0)})
 local trail=spawn("Trail",m,{Attachment0=a,Attachment1=b,FaceCamera=true,LightEmission=.88,Color=ColorSequence.new(mint,cream),Lifetime=.19,Transparency=NumberSequence.new(.11,1)})
 local base=m.CFrame local size=m.Size
 frac(dur,function(t)
  if shrink then m.Size=size*(1-(1-shrink)*math.clamp((t-.18)*1.45,0,1)) end
  local arc=math.sin(t*math.pi)
  m.CFrame=(base:Lerp(to,t)+V(0,arc*(lift or (shrink and 1.33 or 1.67)),0))*ang(0,t*math.pi*2,arc*.29)
 end,function()
  sparkle(to.Position,mint,16) trail:Destroy() a:Destroy() b:Destroy()
  if done then done() else m:Destroy() end
 end)
end
local waitMsg=label(gui,"Звёздная лавка   ·   открываем двери",0,0,360,61,19,gold,ink)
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
local House=require(G:WaitForChild("House"))
local Furniture=require(G:WaitForChild("Furniture"))
local Room=require(G:WaitForChild("Room"))
local Store=require(G:WaitForChild("Store"))
local Clean=require(G:WaitForChild("Clean"))
local Dock=require(G:WaitForChild("Dock"))
local Input=game:GetService("UserInputService")
local room,modal,cleaner
local s
local function hour()
 if not s then return 8 end
 local p=s.phase
 if p=="night" then return 22 end
 local offset=({offer=0,sack=1,sort=2,clean=2,study=2,call=3,parcel=3,pack=4,send=5})[p] or 0
 return 8+s.sent%2*6+offset
end
local function coins(delta,at)
 orders:coins(delta,s.gold,at,function(j,total)
  if j==1 or j==total or j%2==0 then sound("coin",.88+.055*j) end
 end)
end
local R=require(G:WaitForChild("Rules"))
local A=require(G:WaitForChild("Atlas"))
local Rig=require(G:WaitForChild("Rig"))
local db=require(G:WaitForChild("Catalog"))
local function who(id) return R.names[id] or db.names[id] end
local remote=G:WaitForChild("Action")
local rev,house,kit,origin,bag,parcel,visitor
local helpers,loose,packed,hit={},{},{},{}
local lobby,walk,lock,movie=true,false,false,false
local request,build,render
local names={"Наследство","После ремонта","Дом гильдии"}
local function pos(x,y,z) return origin+V(x,y,z) end
-- Six objects form an uneven foot. The last two settle onto the central pair.
local offsets={{.38,-2.16},{-.92,-1.47},{.04,-.56},{-.28,.81},{.68,1.89},{-1.11,2.1},{.98,-.84},{1.04,.51}}
local function slot(i)
 local offset=offsets[i]
 return pos(11.13+offset[1],3.126,-13.5+offset[2])
end
local function support(i)
 local under=i>=7 and loose[i-4]
 if not under then return 0 end
 return math.min(.81,under.Size.Y*.72)
end
local function sealed(p)
 local seal=spawn("Part",worldFX,{Name="Mystery",Shape=Enum.PartType.Ball,Anchored=true,CanCollide=false,CanQuery=false,CanTouch=false,
  Color=Color3.fromHex("79503B"),Material=Enum.Material.Slate,Size=V(1.02,1.02,1.02),
  CFrame=CF(p+V(0,.58,0))*ang(0,-math.pi/2,math.pi/4)})
 spawn("Highlight",seal,{Adornee=seal,OutlineColor=gold,FillColor=Color3.fromHex("D99A57"),FillTransparency=.87})
 spawn("PointLight",seal,{Color=Color3.fromHex("E8ACFF"),Brightness=1.6,Range=2.8})
 return seal
end
local function product(id,p,scale)
 if id==R.count then return sealed(p) end
 local a=A.item(id) a.Size*=scale
 a.CFrame=CF(p+V(0,a.Size.Y*.5,0))*ang(0,-1.51+.07*(id%4),0) a.Parent=worldFX return a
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
 local d=({64,70,78})[n]
 camera(V(d*.21,d*.277,d),V(0,({12,12,14})[n],8),48)
end
local function counter(d) camera(pos(3.36,6.77,-15.98),pos(3.43,3.98,-8),54,d) end
local function view(d)
 if walk or movie or not s then return end
 local p=s.phase
 if lobby then outside(s.stage)
 elseif p=="night" then camera(pos(-6.9,5.25,-11.65),pos(-12,1.65,-6),56,d)
 elseif p=="sort" or p=="clean" or p=="study" or p=="pack" or p=="send" then
  local a=C.ViewportSize.X/C.ViewportSize.Y
  local back=math.clamp(1.42-a,0,1.15)*3.3
  camera(pos(5.36-back,math.min(10.49,9.64+back*.42),-13.5),pos(11.58,4.47,-13.5),60,d)
 else counter(d) end
end
local function load(n,report)
 local a={model=House.new(n),meshes={}}
 report(.36)
 local ok,b=pcall(A.load,"K1",function(f) report(.36+f*.42) end)
 if not ok then A.release(a) error(b) end
 local furniture=Furniture.new(n)
 for _,p in furniture:GetChildren() do p.Parent=b.model end
 furniture:Destroy()
 report(1)
 return a,b,V(0,n==3 and 4.84 or 1.66,17)
end
local barriers=spawn("Folder",worldFX,{Name="Collision"})
local function setup(a,b,o,n)
 if room then room:destroy() room=nil end
 house,kit,origin=a,b,o
 for _,bundle in {house,kit} do
  for _,p in bundle.model:GetChildren() do p.Position+=origin end
  bundle.model.Parent=worldFX
 end
 bag=kit.model.Bag parcel=kit.model.Parcel
 if chests then chests:destroy() end
 chests=Chests.new(kit.model,origin,n,A.wood)
 if s and s.owned[4] then chests:enamel() end
 if not movie then room=Room.new(worldFX,origin,house,kit,n) room:time(hour(),true) end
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
 box(-12,.76,-6,5.1,1.52,7.15)
 box(n==3 and -26 or (n==2 and -20 or -16),4,-14.8,2,8,7.1)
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
-- New Year lanterns around the path, outside the queue and stairs.
local function lanterns()
 local month=os.date("!*t").month
 if month~=12 and month~=1 then return end
 local group=spawn("Model",worldFX,{Name="Winter lights"})
 local function piece(at,size,color,material)
  return spawn("Part",group,{CFrame=at,Size=size,Color=color,Material=material,Anchored=true,CanCollide=false,CanQuery=false,CanTouch=false})
 end
 for _,side in {-1,1} do
  for _,z in {25,36} do
   piece(CF(side*4.52,2,z),V(.16,4,.16),ink,Enum.Material.Wood)
   piece(CF(side*4.52,4.2,z)*ang(0,0,.785),V(.55,.55,.55),gold,Enum.Material.Neon)
  end
  local last
  for j=0,12 do
   local p=V(side*4.52,3.8-.89*math.sin(math.pi*j/12),25+11*j/12)
   if last then piece(CFrame.lookAt((last+p)/2,p),V(.05,.05,(last-p).Magnitude),ink,Enum.Material.Wood) end
   piece(CF(p-V(0,.15,0))*ang(0,0,.785),V(.22,.22,.21),({mint,gold,Color3.fromHex("FF8875")})[1+j%3],Enum.Material.Neon)
   last=p
  end
 end
end
local function depart()
 local old=visitor visitor=nil
 if old then
  Rig.walk(old,CF(pos(-1.85,.27,1.2))*ang(0,math.pi,0),1.05)
  game.Debris:AddItem(old,1.12)
 end
end
local line={}
local function queueSpot(j)
 local z=({-3.1,1.42,5.78,10.36,15})[j]
 local steps=s.stage==3 and 8 or 3
 local y=.27-origin.Y*math.clamp(math.floor(z/.95)/steps,0,1)
 return CF(pos(({.12,.73,-.37,.59,-.34})[j],y,z))*ang(0,j%2==1 and -.22 or .12,0)
end
local function queueGuest()
 if s.phase=="night" or s.phase=="building" then
  for _,row in line do row.actor:Destroy() end
  table.clear(line)
  return
 end
 for j,id in s.line do
  local row=line[j]
  if not row or row.id~=id then
   if row then row.actor:Destroy() end
   row={id=id,actor=Rig.create(id,worldFX,queueSpot(lobby and j or j+1))}
   line[j]=row
  end
  if row.rank~=j then
   Rig.walk(row.actor,queueSpot(j),1.18)
   row.rank=j
  end
 end
end
local function arrive(id)
 depart()
 if line[1] and line[1].id==id then
  visitor=table.remove(line,1).actor
 else
  visitor=Rig.create(id,worldFX,CF(pos(1.7,.27,.4)))
 end
 if not R.names[id] then visitor:ScaleTo(1.105) end
 Rig.walk(visitor,CF(pos(3.55,.27,-6.87)),1.18)
 queueGuest()
end
local function crew()
 clean(helpers)
 if s.borin then helpers.b=Rig.create("Borin",worldFX,CF(pos(-5.4,0,-12.5))*ang(0,-1.7,0)) end
 if s.grik then helpers.g=Rig.create("Grik",worldFX,CF(pos(-2.35,0,-12.2))*ang(0,math.pi,0)) end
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
  local angle=-.22+.43*u
  local d=(nextN==3 and 75 or 67)+5*math.sin(math.pi*u)
  local focusPos=V(0,11+(nextN==3 and 4 or 1)*u,6)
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
 room=Room.new(worldFX,origin,house,kit,nextN)
 room:time(8,true)
 movie=false
end
-- Staggered drop and short rebound, without relying on client physics.
local function spill(a,goal,j,id)
 local start=CF(pos(10.98,5.48,-13.5))
 local spin=(j%2==0 and 1 or -1)*(.46+.09*j)
 local landed=false
 frac(.53,function(t)
  local u=math.min(1,t/.75)
  local bounce=t>.75 and .11*math.sin(math.pi*(t-.75)*4) or 0
  local p=start.Position:Lerp(goal.Position,u)
  local y=start.Y+(goal.Y-start.Y)*u*u+.34*math.sin(u*math.pi)+bounce
  a.CFrame=CF(p.X,y,p.Z)*goal.Rotation*ang(.42*(1-u),spin*(1-u),-.4*(1-u))
  if u==1 and not landed then
   landed=true shade(j) sound("wood",.93+.055*j)
   if id==R.count then sparkle(goal.Position,gold,16) end
  end
 end,function() a.CFrame=goal end)
end
local function change(prev,act,i)
 if cleaner and s.phase~="clean" and s.phase~="study" then
  cleaner:destroy() cleaner=nil
 end
 if room then room:time(hour()) end
 local phase=s.phase
 if act=="upgrade" then cutscene() return end
 if act=="sync" and build then
  A.release(build[1]) A.release(build[2]) build=nil
 end
 if act=="built" then
  showStock() crew() outside(s.stage)
  toast(s.stage==3 and "Дом гильдии открыт!" or "Лавка отремонтирована!",gold) task.wait(1.55)
 elseif act=="buy" then
  sound("paper") bag.Transparency=0 glow(bag,true) sparkle(bag.Position,mint,24)
  task.spawn(function()
   for _,id in s.bag do if id<R.count then A.item(id):Destroy() end end
  end)
 elseif act=="open" then
  local start=bag.CFrame
  local pour=CF(pos(11.46,6.37,-13.5))*ang(0,0,math.pi-.34)
  view(.55) glow(bag,false)
  sound("air")
  frac(.55,function(t)
   bag.CFrame=start:Lerp(pour,t)+V(0,.71*math.sin(math.pi*t),0)
  end)
  task.wait(.58) depart()
  for j,id in s.bag do
   local a=product(id,slot(j),.69) loose[j]=a
   local rise=support(j)
   local goal=(a.CFrame+V(rise>0 and -.42 or 0,rise,0))*ang(0,math.sin(j*8)*.49,0)
   a.Position=pos(11,5.48,-13.5)
   bag.CFrame=pour*ang(.1*math.sin(j*2.7),0,.13*math.cos(j*2.7))
   spill(a,goal,j,id) task.wait(.076)
  end
  local from=bag.CFrame
  frac(.3,function(t)
   bag.CFrame=from+V(.74*t,.94*t,0)
   bag.Transparency=t
  end,function() bag.CFrame=start end)
  task.wait(.54)
 elseif act=="rub" and phase=="study" then
  cleaner:update(s.mask,s.owned[1])
  sound("glint",1.24)
  local index=s.examined
  local id=s.bag[index]
  cleaner:inspect(db.items[id][1],not s.known[id+1],function()
   return request("place",(index-1)*8+R.bin(id))
  end)
 elseif act=="place" then
  i=math.ceil(i/8)
  local a=loose[i] loose[i]=nil
  if shadows[i] then shadows[i]:Destroy() shadows[i]=nil end
  local id=prev.bag[i]
  if prev.phase=="study" then
   a:Destroy()
   a=product(id,slot(i),.84)
   a.CFrame=C.CFrame*CF(0,0,-4.1)*ang(0,math.pi,0)
  end
  if (i==3 or i==4) and loose[i+4] then
   local top=loose[i+4]
   local rest=slot(i+4)+V(0,top.Size.Y*.5,0)
   Tween:Create(top,TweenInfo.new(.3,Enum.EasingStyle.Bounce,Enum.EasingDirection.Out),{Position=rest}):Play()
  end
  local b=R.bin(id)
  if not prev.known[id+1] and prev.phase~="study" then
   sparkle(a.Position,gold,18)
   toast("Открыто  ·  "..db.items[id][1],gold)
   sound("glint",.89+.035*(s.found%8))
  end
  chests:glow(b,true) chests:open(b,true) sound("latch")
  local endPos=chests:target(b)
  task.wait(.14)
  fly(a,CF(endPos+V(0,.52,0)),.34,function()
   Tween:Create(a,TweenInfo.new(.13,Enum.EasingStyle.Quad,Enum.EasingDirection.In),{Position=endPos-V(0,.24,0)}):Play()
   game.Debris:AddItem(a,.14)
  end,.37,.83)
  task.wait(.49) chests:burst(b) sound("wood",1.17) showStock()
  task.wait(.085) chests:open(b,false) chests:glow(b,false)
  if s.found==84 and prev.found<84 then
   sparkle(pos(11,5.1,-13.5),gold,52) toast("Все 84 находки открыты!",mint)
  end
 elseif act=="call" then
  glow(parcel,false) parcel.Transparency=1
  local waitBar=progress("Покупатель идёт к прилавку")
  counter(.45)
  if visitor then depart() task.wait(.9) end
  arrive(s.client) task.wait(1.52)
  waitBar.Text=who(s.client).."  ·  заказ на "..s.pay.." монет"
  parcel.CFrame=CF(pos(3.59,3.81,-7.41))
  parcel.Transparency=0
  local target=CF(pos(4.01,3.57,-9.31))
  fly(parcel,target,.37,function() glow(parcel,true) sound("paper") end,nil,.32)
  task.wait(.4)
 elseif act=="unfold" then
  showStock()
  view(.51)
  fly(parcel,CF(pos(10.26,3.6,-14.96))*ang(0,-math.pi/2,0),.55,function()parcel.Transparency=1 end)
  task.wait(.58)
  box=Parcel.new(worldFX,origin-V(0,0,1.46),s.owned[3],#s.need)
  sound("paper") box:move(true) sound("glint")
  sparkle(pos(10.26,3.92,-14.96),gold,18)
 elseif act=="pack" then
  local b=R.bin(i)
  if selected~=b then
   chests:open(b,true,true) sound("latch") task.wait(.44)
  else
   local started=time()
   while chests[b].animation and time()-started<.5 do Run.PreRender:Wait() end
   chests:contents(b,s.stock,s.need)
  end
  local a=product(i,chests:target(b),.47)
  local j=#s.packed
  packed[j]=a
  local goal=box:spot(j,j+#s.need)
  local factor=math.min(.82,.66/math.max(a.Size.X,a.Size.Y,a.Size.Z))
  goal+=V(0,.17+a.Size.Y*factor*.5-.45,0)
  fly(a,goal,.48,function() sound("paper",1.15) end,factor,.83)
  task.wait(.51)
  if selected~=b or phase=="send" then
   selected=nil
   chests:open(b,false)
   for j=1,8 do chests:glow(j,false) end
  end
  showStock()
  if phase=="send" then
   task.wait(.32) box:move(false) sound("latch",1.16)
   clean(packed) box:destroy() box=nil
   parcel.CFrame=CF(pos(10.26,3.74,-14.96))*ang(0,-math.pi/2,0)
   parcel.Size=Vector3.new(2.96,1.22,1.95) parcel.Transparency=0 glow(parcel,true)
   sparkle(parcel.Position,gold,37) sound("glint",1.12)
  end
 elseif act=="send" then
  counter(.56)
  local dest=pos(3.62,3.85,-8.15)
  fly(parcel,CF(dest),.67,function() sound("paper") end,.71,.46)
  task.wait(.7) coins(prev.pay,dest)
  task.wait(.72)
  parcel.Transparency=1 parcel.Size=Vector3.new(2.01,.93,1.5)
  depart() task.wait(.9)
  if phase=="night" then queueGuest() view(.84) task.wait(.86) end
 elseif act=="sleep" then
  outside(s.stage)
  local dawn=progress("День "..s.day.."   ·   Рассвет")
  task.wait(1.35) dawn:Destroy()
 elseif act=="shop" then
  if i==4 then chests:enamel() end
  sound("glint")
 elseif act=="hire" then crew()
 end
 if phase=="offer" and not lobby and not visitor then arrive(s.seller) end
 if phase~=prev.phase and act~="open" and act~="unfold" and act~="send" and act~="call" then view(.52) end
end
local lastAssist=-1
request=function(act,i)
 if lock or movie or (modal and act~="shop" and act~="hire") then return false end
 if act=="assist" then
  if time()-lastAssist<.18 then return end
  lastAssist=time()
 end
 if act~="pack" then orders:close() end
 lock=true remote:FireServer(act,i or 0,rev) return true
end
local function overParcel(point)
 if not box then return false end
 point-=ui.AbsolutePosition
 local ray=C:ViewportPointToRay(point.X,point.Y)
 if ray.Direction.Y>=-.001 then return false end
 local t=(box.base.Y+.51-ray.Origin.Y)/ray.Direction.Y
 local localPoint=box.base:PointToObjectSpace(ray.Origin+ray.Direction*t)
 return t>0 and math.abs(localPoint.X)<1.98 and math.abs(localPoint.Z)<1.6
end
local refreshing=false
local function refreshUI()
 refreshing=true orders:close() refreshing=false
 ui:ClearAllChildren() table.clear(hit)
end
local function drawer(i)
 orders:chest(ui,s,i,function(id)
  if selected~=i or s.phase~="pack" then return false end
  return request("pack",id)
 end,function()
  if refreshing then return end
  selected=nil chests:open(i,false) chests:glow(i,false) sound("wood")
 end,R.binNames[i],overParcel)
end
local function selectBin(i)
 if lock or movie or modal or s.phase~="pack" or selected==i then return end
 orders:close() selected=i
 chests:open(i,true,true) chests:contents(i,s.stock,s.need)
 chests:glow(i,true) sound("latch",1.06)
 drawer(i)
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
 if not visitor and s.phase=="offer" then
  lock=true
  local bar=progress(who(s.seller).." идёт в лавку…")
  local ok,msg=pcall(arrive,s.seller)
  lock=false bar:Destroy()
  if not ok then warn("GuildCast",msg) toast("Ошибка загрузки гостя",coral) end
 end
 view() render()
end
local function yard()
 if movie or lock then return end
 walk=true lobby=false C.CameraType=Enum.CameraType.Custom C.FieldOfView=70
 local char=P.Character
 if char then visibility(char) C.CameraSubject=char:FindFirstChildWhichIsA("Humanoid") end
 render()
end
local function closeStore()
 if modal then modal:destroy() modal=nil end
end
local function openStore(tab)
 if lock or movie or cleaner then return end
 orders:close() closeStore()
 modal=Store.open(gui,s,tab,request,closeStore)
end
local function pick(j)
 if lock or movie or modal or walk or not loose[j] or s.phase~="sort" then return end
 if j==s.sealed then request("wash",j) return end
 request("place",(j-1)*8+R.bin(s.bag[j]))
end
Input.InputBegan:Connect(function(input,used)
 if used or not s or lock or movie or walk or lobby or modal or cleaner then return end
 if input.KeyCode==Enum.KeyCode.I then openStore("stock")
 elseif input.KeyCode==Enum.KeyCode.B and (s.phase=="offer" or s.phase=="night") then openStore("shop")
 elseif s.phase=="pack" then
  local digit=input.KeyCode.Value-Enum.KeyCode.One.Value+1
  if digit>=1 and digit<=8 then selectBin(digit) end
 end
end)
render=function()
 if not s or movie or lock then return end
 controls.TouchControlsEnabled=walk and yardControls
 refreshUI()
 local w,h=C.ViewportSize.X,C.ViewportSize.Y
 local portrait=w<h
 local small=h<540 or w<760
 local sw=math.min(w-24,small and 238 or 308)
 local z=small and 14 or 17
 local hh=small and 42 or 49
 local p=s.phase
 local baseY=h-hh-(portrait and 92 or 12)
 local function primary(text,fn)
  local b=label(ui,text,(w-sw)/2,baseY,sw,hh,z,ink,gold,fn,"Main")
  b.ZIndex=7 return b
 end
 local function title(text)
  local width=math.min(430,w-24,portrait and w or math.min(w*.51,math.max(w-332,142)))
  local top=(portrait or w<470) and 56 or 9
  local a=label(ui,text,(w-width)/2,top,width,small and 33 or 42,z,cream,ink,nil,"Task")
  if small then a.TextScaled=true spawn("UITextSizeConstraint",a,{MaxTextSize=14}) end
  a.ZIndex=6
 end
 local function note(str,offset)
  local width=math.min(w-24,394)
  local t=label(ui,str,(w-width)/2,baseY-(offset or 1)*(hh+7),width,hh,z-1,cream,ink,nil,"Note")
  t.ZIndex=6 return t
 end
 local function secondary(str,fn)
  local b=label(ui,str,(w-sw)/2,baseY-hh-7,sw,hh,z-1,mint,ink,fn,"Extra")
  b.ZIndex=7
 end
 orders:wallet(s.gold)
 if walk then primary("За прилавок",begin) return end
 if lobby then
  title("Звёздная лавка   ·   84 находки")
  primary("Открыть лавку",begin)
  secondary("Пройтись по двору",yard)
  return
 end
 if p=="clean" then
  if not cleaner then
   cleaner=Clean.new(gui,function(i) return request("rub",i) end,sound,s.cleanId)
  end
  cleaner:update(s.mask,s.owned[1])
  return
 end
 if p=="study" then return end
 local shopping=p=="offer" or p=="night"
 local clock=string.format("День %d   ·   %02d:00",s.day,hour())
 if w>=900 and h>=510 then
  label(ui,clock,14,61,154,33,15,gold,ink,nil,"Clock")
 elseif portrait then
  label(ui,clock,(w-174)/2,99,174,33,14,gold,ink,nil,"Clock")
 elseif p~="pack" and p~="send" then
  label(ui,clock,w-128,54,118,26,12,gold,ink,nil,"Clock")
 end
 local entries={{"Stock","Склад",function() openStore("stock") end}}
 if shopping then
  table.insert(entries,{"Store","Лавка",function() openStore("shop") end})
  table.insert(entries,{"Yard","Двор",yard})
 end
 if s.borin then table.insert(entries,{"Assist",s.assist and "Вкл" or "Выкл",function()request("assist")end,s.assist}) end
 if p~="pack" and p~="send" then Dock.mount(ui,C.ViewportSize,entries)
 elseif s.grik then
  label(ui,s.assist and "Грик · вкл" or "Грик · выкл",w-112,h-55,104,44,13,mint,ink,function()request("assist")end,"Assist").ZIndex=14
 end
 if p=="offer" then
  bag.Transparency=0
  local function buy() request("buy") end
  pin(bag,105,98,buy)
  title("Авантюрист "..who(s.seller).."   ·   Продаёт мешок")
  primary("Купить мешок   ·   10 ◆",buy)
  if visitor then pin(visitor.PrimaryPart,88,102,buy) end
  if not small or portrait then note("В очереди   ·   "..who(s.nextGuest)) end
 elseif p=="sack" then
  title(who(s.seller).."   ·   «Все восемь находок ваши!»")
  local function openBag() request("open") end
  primary("Высыпать на стол",openBag) pin(bag,105,98,openBag)
 elseif p=="call" then
  title("На складе   ·   открыто "..s.found.." из 84")
  primary("Позвать   ·   "..who(s.nextGuest),function()request("call")end)
  if s.day>=2 and s.batches<3 and s.gold>=10 then
   secondary("Ещё поставка   ·   +20 ◆ к заказу",function()request("more")end)
  end
 elseif p=="parcel" then
  title(who(s.client).."   ·   "..s.pay.." ◆"..(s.tip>0 and "  (бонус "..s.tip..")" or ""))
  local function unfold() request("unfold") end
  primary("Принять заказ",unfold) pin(parcel,146,109,unfold).Name="Parcel"
  secondary("Дальше   ·   "..who(s.nextGuest),function()request("call")end)
  local wants={}
  for _,id in s.need do table.insert(wants,db.items[id][1]) end
  if h>=440 then note("Нужно — "..table.concat(wants,", "),2) end
  if h>=690 then note(R.lines[s.client],3) end
 elseif p=="sort" then
  local num=0
  for j,id in s.bag do
   local m=loose[j]
   if id<0 or not m then continue end
   num+=1
   local sz=math.clamp(math.min(w*.168,h*.119),41,152)
   local b=pin(m,sz,sz,function(input)
    local best,distance=j,math.huge
    if input and (input.UserInputType==Enum.UserInputType.MouseButton1 or input.UserInputType==Enum.UserInputType.Touch) then
     local point=Vector2.new(input.Position.X,input.Position.Y)-ui.AbsolutePosition
     for k,obj in loose do
      local at=C:WorldToViewportPoint(obj.Position)
      local d=(Vector2.new(at.X,at.Y)-point).Magnitude
      if d<distance then best,distance=k,d end
     end
    end
    pick(best)
   end)
   b.Name="Sort"..j
   glow(m,false)
   if j==s.sealed then
    b.Text="?" b.TextSize=math.clamp(math.floor(sz*.48),18,38) b.TextColor3=gold
    b.TextStrokeTransparency=.1 b.TextStrokeColor3=ink
   end
   b.MouseEnter:Connect(function() if not lock and not modal and m.Parent then glow(m,true) end end)
   b.MouseLeave:Connect(function() if m.Parent then glow(m,false) end end)
  end
  title("На столе  "..num.."   ·   Открыто  "..s.found.."/84")
  if s.sealed>0 then primary("Очистить находку  ?",function() pick(s.sealed) end)
  else note("Нажмите на вещь, чтобы убрать её в сундук",0) end
 elseif p=="pack" then
  for j=1,8 do
   local lit=false
   if s.owned[2] then
    for _,id in s.need do if R.bin(id)==j then lit=true break end end
   end
   chests:glow(j,lit or j==selected)
   local zW=math.min(w*.171,math.clamp(h*.17,40,154))
   local zH=math.max(40,math.min(w*.104,math.clamp(h*.14,40,114)))
   local b=pin(chests:part(j),zW,zH,function() selectBin(j) end)
   b.Name="Chest"..j
  end
  title(who(s.client).."   ·   Соберите посылку")
  orders:list(ui,s,selectBin)
  if selected then drawer(selected) end
 elseif p=="send" then
  title(who(s.client).."   ·   Посылка собрана")
  orders:list(ui,s)
  local function submit() request("send") end
  primary("Выдать   ·   +"..s.pay.." ◆",submit) pin(parcel,118,92,submit)
 elseif p=="night" then
  title("Ночь   ·   Итоги дня "..s.day)
  note("2 заказа   ·   Новых реликвий  "..s.discoveries.."\nДоход  +"..s.earned.." ◆     Расход  −"..s.spent.." ◆",2)
  secondary("Зайти в лавку",function() openStore("shop") end)
  primary("Спать до утра",function()request("sleep")end)
 elseif p=="repair" or p=="guild" then
  title(p=="repair" and "Обновим мастерскую" or "Пора открыть гильдию")
  primary(p=="repair" and "Ремонт   ·   30 ◆" or "Открыть дом гильдии",prepareUpgrade)
 end
end
local function handle(nextState,act,i,r)
 local prev=s s=nextState rev=r
 if modal and (act=="shop" or act=="hire" or act=="sync") then
  closeStore()
  task.defer(function() if not lock then openStore("shop") end end)
 end
 if not prev then
  waitMsg:Destroy()
  outside(s.stage) queueGuest()
 else
  if s.gold~=prev.gold and act~="send" then coins(s.gold-prev.gold) end
  if act~="pack" then refreshUI() end
  change(prev,act,i)
  if act=="pack" and s.phase=="send" then orders:close() end
 end
 gui:SetAttribute("Found",s.found) gui:SetAttribute("Step",s.phase) gui:SetAttribute("Stage",s.stage)
 gui:SetAttribute("Gold",s.gold) gui:SetAttribute("Rev",r)
end
C.CameraType=Enum.CameraType.Scriptable
C.CFrame=CFrame.lookAt(V(13,15,54),V(0,7,9))
local preview=workspace:FindFirstChild("WorkshopPreview")
if preview then preview:Destroy() end
if not workspace:FindFirstChild("StarfallGarden") then
 require(G:WaitForChild("Yard")).new().Parent=workspace
end
local a,b,o=load(1,function(f) waitMsg.Text="Звёздная лавка    ·    "..math.floor(f*100).."%" end)
setup(a,b,o,1)
lanterns()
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
  if s and s.assist and not modal and not selected and not lobby and not walk and not movie and not lock then
   if s.borin and s.phase=="sort" then
    for i,id in s.bag do if id>=0 and i~=s.sealed then request("place",(i-1)*8+R.bin(id)) break end end
   elseif s.grik and s.phase=="pack" then request("pack",s.need[1])
   elseif s.grik and s.phase=="send" then request("send") end
  end
 end
end)
end
local ok,msg=pcall(init)
if not ok then controls.TouchControlsEnabled=yardControls warn("Heritage startup",msg) waitMsg.Text="Ошибка запуска  ·  "..tostring(msg) end
