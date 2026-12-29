local Players=game:GetService("Players")
local RS=game:GetService("ReplicatedStorage")
local Run=game:GetService("RunService")
local Tween=game:GetService("TweenService")
local UIS=game:GetService("UserInputService")
local P=Players.LocalPlayer
local PlayerGui=P:WaitForChild("PlayerGui")
local G=RS:WaitForChild("Guild")
local D=require(G.Catalog)
local Rules=require(G.Rules)
local Mesh=require(G.Mesh)
local Rig=require(G.Rig)
local action=G.Action
local W=workspace:WaitForChild("GuildWorld")
local hall=W:WaitForChild("Interior")
local archive=hall.Archive
local rack=hall.Rack
local Spill=require(G.Spill)
local bins,rests={},{}
for i=0,3 do
 bins[i]=rack["Bin"..i]
 rests[i]=bins[i].Origin.CFrame
end
local C=workspace.CurrentCamera
local V=Vector3.new
local CF=CFrame.new
local RGB=Color3.fromRGB
local teal=RGB(17,54,60)
local ink=RGB(17,37,43)
local cream=RGB(255,244,218)
local gold=RGB(246,192,103)
local mint=RGB(138,241,207)
local coral=RGB(251,156,111)
local textColor=cream
local function spawn(class,parent,fields)
 local obj=Instance.new(class)
 for k,v in pairs(fields) do obj[k]=v end obj.Parent=parent return obj
end
local worldFX=spawn("Folder",workspace,{Name="GuildActors"})
local tableItems=spawn("Folder",worldFX,{Name="Goods"})
local gui=spawn("ScreenGui",PlayerGui,{Name="GuildHUD",ResetOnSpawn=false,IgnoreGuiInset=true,DisplayOrder=12,ScreenInsets=Enum.ScreenInsets.DeviceSafeInsets})
local ui=spawn("Frame",gui,{Name="View",Size=UDim2.fromScale(1,1),BackgroundTransparency=1})
local effects=spawn("Frame",gui,{Name="Effects",Size=UDim2.fromScale(1,1),BackgroundTransparency=1,ZIndex=30})
local state,mode,visitor,guestId,boxFilter,selected,sealId,lastTap,combo,restart= nil,"walk",nil,nil,nil,1,1,0,0,false
local crew={} local page=1 local title="Гильдия трофеев"
local targets={} local supply={} local active=false local loadKey=0
local angles={} local opened=0 local inspected=nil
local pageSize=6 local tab=nil
local sortingReady=0
local function send(a,i)
 if a=="tap" and time()<sortingReady then return end
 action:FireServer(a,i or 0,state and state.bought or 0) end
local function tw(o,sec,props,style)
 local anim=Tween:Create(o,TweenInfo.new(sec,style or Enum.EasingStyle.Quad,Enum.EasingDirection.Out),props)
 anim:Play() return anim
end
local function frac(sec,fn,done)
 local init=time() local con
 con=Run.RenderStepped:Connect(function()
  local t=math.clamp((time()-init)/sec,0,1)
  fn(t)
  if t>=1 then con:Disconnect() if done then done() end end
 end)
end
local function pose(m,cf) m:PivotTo(cf*m.Origin.CFrame:ToObjectSpace(m:GetPivot())) end
local function hinge(m,to)
 local orig=m.Origin.CFrame local rel=orig:ToObjectSpace(m:GetPivot())
 local old=orig angles[m]=to
 frac(.37,function(t)if angles[m]==to then m:PivotTo(old:Lerp(to,1-(1-t)^3)*rel) end end)
end
local draws={} for i=1,5 do draws[i]=archive["Drawer"..i].Origin.CFrame end
local function lids()
 local chosen=mode=="boxes" and boxFilter or nil
 if inspected~=chosen then
  if inspected then hinge(bins[inspected],rests[inspected]) end
  inspected=chosen
  if inspected then hinge(bins[inspected],rests[inspected]*CF(0,0,2.95)) end
 end
 if opened~=0 and (mode~="archive" or opened~=selected) then
  hinge(archive["Drawer"..opened],draws[opened]) opened=0
 end
 if mode=="archive" and opened~=selected then
  opened=selected hinge(archive["Drawer"..opened],draws[opened]*CF(0,0,1.31))
 end
end
local function badge(obj,bg)
 obj.BackgroundColor3=bg obj.BackgroundTransparency=.04
 spawn("UICorner",obj,{CornerRadius=UDim.new(0,9)})
 spawn("UIStroke",obj,{Color=gold,Thickness=1,Transparency=.48,ApplyStrokeMode=Enum.ApplyStrokeMode.Border})
 return obj
end
local function label(parent,text,x,y,w,h,size,fg,bg,callback)
 local a=spawn(callback and "TextButton" or "TextLabel",parent,{Text=text,TextColor3=fg or cream,Font=Enum.Font.GothamBold,TextSize=size,BackgroundTransparency=1,AnchorPoint=Vector2.new(.5,.5),Position=UDim2.fromOffset(x,y),Size=UDim2.fromOffset(w,h),TextWrapped=true,TextScaled=true,BorderSizePixel=0})
 spawn("UITextSizeConstraint",a,{MaxTextSize=size,MinTextSize=9})
 if bg then badge(a,bg) end
 if callback then a.Activated:Connect(callback) end
 return a
end
local lastToast
local function toast(str,col)
 if lastToast then lastToast:Destroy() end
 local v=C.ViewportSize
 local b=label(effects,str,v.X*.5,v.Y*.44,math.min(315,v.X-20),42,19,col or mint,ink)
 lastToast=b b.ZIndex=33
 tw(b,.83,{Position=UDim2.fromOffset(v.X*.5,v.Y*.37)})
 task.delay(.98,function() b:Destroy() end)
end
local function coins(delta)
 local v=C.ViewportSize local total=math.clamp(math.floor(math.abs(delta)/10)+2,3,10)
 for i=1,total do task.delay(.042*i,function()
  local a=label(effects,"●",0,0,23,23,16,ink,gold)
  a.ZIndex=31
  frac(.55,function(t)
   local f=delta>0 and t or 1-t
   a.Position=UDim2.fromOffset(v.X*(.49+.015*math.sin(3*i))*(1-f)+(v.X-68)*f,v.Y*.6*(1-f)+27*f-math.sin(math.pi*f)*(48+i*4))
  end,function()a:Destroy()end)
 end) end
 toast((delta>0 and "+" or "−")..math.abs(delta).."  монет",delta>0 and gold or coral)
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
local function trail(m,goal,done)
 if not m or not m.Parent then return end
 m.Parent=worldFX
 local part=m:IsA("BasePart") and m or m:FindFirstChildWhichIsA("BasePart",true)
 local a=spawn("Attachment",part,{Position=V(.09,0,0)})
 local b=spawn("Attachment",part,{Position=V(-.09,0,0)})
 spawn("Trail",part,{Attachment0=a,Attachment1=b,FaceCamera=true,LightEmission=.88,Color=ColorSequence.new(mint,cream),Lifetime=.17,Transparency=NumberSequence.new(.11,1)})
 local base=m:GetPivot()
 frac(.4,function(t)
  m:PivotTo((base:Lerp(goal,t)+V(0,math.sin(t*math.pi)*2.1,0))*CFrame.Angles(t*math.pi*1.7,t*math.pi,0))
 end,function()
  sparkle(goal.Position,mint,16) m:Destroy() if done then done() end
 end)
end
local sortCF=hall.Workbench.Cloth.CFrame*CF(0,.07,0)
local packCF=sortCF
local function slot(i) return Spill.slot(sortCF,i) end
local function binPos(i) return rests[i].Position+V(0,.92,0) end
local function pivot(a) return CF(a.X,a.Y,a.Z) end
local function goods(parent,id,base,scale,key,dropIndex,startTime)
 parent:SetAttribute("Item",id)
 task.spawn(function()
  local p=Mesh.get(id)
  if not p then toast("Нет памяти под модель",coral) return end
  if key~=loadKey or not parent.Parent then p:Destroy() return end
  p.Size*=scale
  local flat=(id<=3 or id==5 or id==8 or id==9 or id==11 or (id>=18 and id<=23) or id==25 or id==33 or id==34 or id==37 or id==46 or (id>=49 and id<=56) or id==61 or id==65 or id==73 or id==78 or id==81 or id==82)
  local angle=flat and -math.pi*.5 or 0
  local h=flat and p.Size.Z or p.Size.Y
  p.CFrame=base*CF(0,h*.5,0)*CFrame.Angles(angle,0,0) p.Parent=parent
  if startTime then Spill.drop(parent,sortCF,dropIndex,startTime) end
 end)
end
local function setupGuest()
 local selling=state.phase=="pack" or state.phase=="send"
 local id=selling and state.client or state.seller
 if guestId~=id then
  if visitor then
   local prior=visitor
   Rig.walk(prior,CF(3,2,14.6)*CFrame.Angles(0,-2.83,0),1.42)
   task.delay(1.48,function()prior:Destroy()end)
  end
  guestId=id
  visitor=Rig.create(id,worldFX,CF(2,2,15))
  Rig.walk(visitor,CF(-1.68,2,7.65),1.57)
 end
 local function npc(key,show,cf)
  if show and not crew[key] then crew[key]=Rig.create(key,worldFX,cf)
  elseif not show and crew[key] then crew[key]:Destroy() crew[key]=nil end
 end
 npc("Borin",state.borin,CF(4.5,2,-9.6)*CFrame.Angles(0,-1.57,0))
 npc("Grik",state.grik,CF(4.5,2,-.25)*CFrame.Angles(0,-1.57,0))
 npc("Elf",state.visits>0,CF(16,.86,23.36))
 npc("Mage",state.tower,CF(-65,32,121)*CFrame.Angles(0,-2,0))
end
local originalCollisions=setmetatable({},{__mode="k"})
local function visible(group,ok)
 for _,v in group:GetDescendants() do
  if v:IsA("BasePart") then
   v.LocalTransparencyModifier=ok and 0 or 1
   if group~=P.Character then
    if originalCollisions[v]==nil then originalCollisions[v]=v.CanCollide end
    v.CanCollide=ok and originalCollisions[v] or false
   end
  end
 end
end
local function appearance()
 for i=1,4 do visible(W.Disrepair["Section"..i],state.stage==0 and not state.cleaned[i]) end
 visible(hall.Repaired,state.stage>=1)
 visible(hall.Renowned,state.stage>=2)
 visible(hall.PairRune,state.chosen==2)
 for _,m in {hall.Books0,hall.Books1,hall.Perch,hall.Stock0,hall.Stock1} do visible(m,state.stage==2) end
 for i=1,5 do
  for _,o in {W.Lodge.WestOwl,W.Lodge.EastOwl} do
   local p=o["Gem"..i] p.Color=state.seals[i] and mint or ink p.Material=state.seals[i] and Enum.Material.Neon or Enum.Material.Slate
  end
 end
end
local function prop(key,cf,scale)
 local o=G.Props[key]:Clone() o:ScaleTo(scale or 1) pose(o,cf) o.Parent=tableItems return o
end
local function putStock(i,id,cf,scale,startTime)
 local m=spawn("Model",tableItems,{Name="Pile"..i})
 goods(m,id,cf,scale,loadKey,i,startTime) return m
end
local bag=nil local gift=nil
local pourStart,delivery
local function setProps()
 local startTime=pourStart
 pourStart=nil
 local p=state.phase
 if p=="offer" or p=="sack" then
  bag=prop("Sack",p=="offer" and CF(0,5.12,4.14)*CFrame.Angles(0,math.pi,0) or sortCF,p=="offer" and 1 or 1.36)
  if p=="sack" then
   if delivery then visible(bag,false) end
   -- Warm the meshes during the handoff so all drops use one clock.
   local batch=state.bag
   task.spawn(function()
    for _,id in batch do
     if state.bag~=batch or state.phase~="sack" then break end
     local sample=Mesh.get(id)
     if sample then sample:Destroy() end
    end
   end)
  end
 elseif p=="sort" then
  for i,id in state.bag do
   if id>=0 then
    local loc=slot(i)
    if i==state.hidden then
     local m=prop("Sack",loc,.58) m.Name="Pile"..i glow(m,true)
     if startTime then Spill.drop(m,sortCF,i,startTime) end
    else putStock(i,id,loc,1.13,startTime) end
   end
  end
 elseif p=="pack" or p=="send" then
  gift=prop("Parcel",packCF*CF(0,0,-.55),1.28)
  for i,id in state.packed do putStock(10+i,id,packCF*CF((i-(#state.packed+1)/2)*1.04,0,1.65),.62) end
 end
end
local cameraMove
local views={
 offer={V(.4,7.65,-1.7),V(0,6.28,5.92),52},
 desk={V(3.1,15.8,-3.85),V(10.96,5.5,-3.85),50},
 rack={V(3.58,9.62,-3.85),V(15.08,6.27,-3.85),49},
 upgrade={V(-3.2,10.8,15.75),V(3.75,6.35,-4.5),57},
 archive={V(-16.7,6.9,.75),V(-16.7,5.64,-15.58),49},
 study={V(-14.35,7.94,-9),V(-22,6.48,-9),50},
 map={V(-58,41.55,133.41),V(-58,36.16,123),56},
 fix={V(-17.7,7.86,7),V(-17.7,7.22,18),54},
 guild={V(9.2,8.35,.72),V(4.5,5.7,-.25),55},
 street={V(13,5.8,31),V(17.2,5.51,20.2),50},
 owl={V(-1.3,6.8,27),V(-6.86,5,20.5),48}
}
for i=0,3 do
 local center=rests[i]*CF(0,.38,2.95)
 views["box"..i]={(center*CF(0,4.25,.78)).Position,center.Position,46}
end
local function focus()
 if mode=="boxes" then return boxFilter and "box"..boxFilter or "rack" end
 if mode=="walk" then return nil end
 if mode~="work" then return mode end
 local p=state.phase
 if p=="repair" or p=="clean" then return "fix" end
 if p=="map" or p=="orb" then return "map" end
 if p=="guild" or p=="grik" or p=="contract" then return "guild" end
 if p=="offer" or p=="borin" or p=="tower" then return "offer" end
 return "desk"
end
local focusId="walk"
local controls
local function camera(view)
 local chr=P.Character
 if visitor then visible(visitor,mode~="upgrade") end
 if not controls then
  local m=P:FindFirstChild("PlayerScripts")
  local pm=m and m:FindFirstChild("PlayerModule")
  if pm then
   local ok,c=pcall(function()return require(pm):GetControls()end)
   if ok then controls=c end
  end
 end
 if controls then
  if view then controls:Disable() else controls:Enable() end
 end
 if not view then
  if cameraMove then cameraMove:Cancel() end
  C.CameraType=Enum.CameraType.Custom C.FieldOfView=70 focusId="walk"
  if chr then visible(chr,true) C.CameraSubject=chr:FindFirstChildOfClass("Humanoid") end
  return
 end
 local k=views[view] if not k then return end
 local ratio=C.ViewportSize.X/math.max(1,C.ViewportSize.Y)
 local factor=math.max(1,(view:sub(1,3)=="box" and 1.08 or 1.58)/ratio)
 if view=="desk" then factor=math.min(factor,1.29) end
 local eye=k[2]+(k[1]-k[2])*factor
 if chr then visible(chr,false) end
 C.CameraType=Enum.CameraType.Scriptable
 if cameraMove then cameraMove:Cancel() end
 local goal=CFrame.lookAt(eye,k[2])
 if (C.CFrame.Position-eye).Magnitude>24 or focusId=="walk" then C.CFrame=goal C.FieldOfView=k[3]
 else cameraMove=tw(C,.4,{CFrame=goal,FieldOfView=k[3]},Enum.EasingStyle.Sine) end
 focusId=view
end
local function pin(pos,w,h,fn,word,obj,bin)
 local b=label(ui,word or "",0,0,w,h,15,cream,word and teal or nil,fn)
 b.Name="Hit"..(#targets+1);b.ZIndex=2
 if obj then
  b.MouseEnter:Connect(function()glow(obj,true) if bin then glow(bin,true) end end)
  b.MouseLeave:Connect(function()glow(obj,false) if bin then glow(bin,false) end end)
 end
 table.insert(targets,{pos,b})
 return b
end
local categories={[0]="Трофеи и еда","Растения","Минералы","Снаряжение"}
local function n(id) return D.items[id][1] end
local function cat(id)
 local c=D.items[id][2]
 return c==4 and 0 or c
end
-- Keep a small, live sample in each filled box while the rack is in view.
local samples={}
local function stockPreviews()
 local shown={}
 if mode~="boxes" or not boxFilter then
  for i,count in state.stock do
   if count>0 then
    local id=i-1
    local index=cat(id)
    if not shown[index] or table.find(state.need,id) then shown[index]=id end
   end
  end
 end
 for i=0,3 do
  local id=shown[i]
  local sample=samples[i]
  if sample and sample.id~=id then
   if sample.item then sample.item:Destroy() end
   samples[i]=nil
  end
  if id and not samples[i] then
   local entry={id=id}
   samples[i]=entry
   task.spawn(function()
    local mesh=Mesh.get(id)
    if not mesh then if samples[i]==entry then samples[i]=nil end return end
    if samples[i]~=entry then mesh:Destroy() return end
    entry.item=mesh
    mesh.Size*=.89
    mesh.CanQuery=false
    mesh.CFrame=rests[i]*CF(0,1.04,-.19)*CFrame.Angles(math.rad(33),0,.08)
    mesh.Parent=worldFX
   end)
  end
 end
end
local function order()
 local parts={}
 for _,v in state.need do table.insert(parts,n(v)) end
 return table.concat(parts,"   ·   ")
end
local function available(s,id)
 local keep=0 for _,v in s.need do if v==id then keep+=1 end end
 return s.stock[id+1]-keep
end
local draw,change
local returning="walk" local menuFocus=nil
local function home()
 if mode=="work" then change("walk") else change(returning) end
end
local function start()
 restart=false
 send("travel",(state.phase=="map" or state.phase=="orb") and "top" or "shop")
 change("work")
end
local function showStock(filter)
 if mode=="work" or mode=="walk" then returning=mode end
 boxFilter=filter page=1 change("boxes")
end
local function chooseTab(nextMode)
 if mode=="work" or mode=="walk" then returning=mode end
 change(nextMode)
end
local function bindBins(h,full)
 local counts={[0]=0,0,0,0}
 for i,count in state.stock do
  if count>0 then counts[cat(i-1)]+=count end
 end
 local wanted=state.phase=="pack" and cat(state.need[1])
 for i=0,3 do
  local target=bins[i]
  local hot=wanted==i
  local width=full and math.min(C.ViewportSize.X*.207,h*.28) or math.min(C.ViewportSize.X*.157,h*.203)
  local function inspect() showStock(i) end
  local b=pin(binPos(i),width,width*.64,inspect,nil,target)
  b.Name="Box"..i
  if hot then
   glow(target,true)
   b.MouseLeave:Connect(function() if state.phase=="pack" and cat(state.need[1])==i then glow(target,true) end end)
  end
  if full then
   local tag=pin(binPos(i)-V(0,1.9,0),width,38,inspect,categories[i].."  ·  "..counts[i],target)
   tag.BackgroundColor3=hot and gold or teal tag.TextColor3=hot and ink or cream
  end
 end
end
local function bindStock(vw,vh,w,small,buttons)
 if not boxFilter then
  bindBins(vh,true)
  buttons("Назад",home)
  return state.phase=="pack" and "Выберите коробку  ·  "..n(state.need[1]) or "Выберите коробку на стеллаже"
 end
 local contents={}
 for i,count in state.stock do
  local id=i-1
  if cat(id)==boxFilter then for _=1,count do table.insert(contents,id) end end
 end
 table.sort(contents,function(a,b)
  return (table.find(state.need,a) or 100+a)<(table.find(state.need,b) or 100+b)
 end)
 local pages=math.max(1,math.ceil(#contents/pageSize))
 page=math.clamp(page,1,pages)
 local size=math.min(vh*.225,w*.206)
 for j=1,pageSize do
  local id=contents[(page-1)*pageSize+j] if not id then break end
  local loc=rests[boxFilter]*CF(((j-1)%3-1)*.86,.22,2.95+(j<=3 and -.52 or .46))
  local obj=tableItems:FindFirstChild("Pile"..(30+j)) or putStock(30+j,id,loc,.54)
  local needed=state.phase=="pack" and table.find(state.need,id)
  if needed then glow(obj,true) end
  local item=pin(loc.Position+V(0,.17,0),size,size,function()
   if needed then send("pack",id) else toast(n(id).."  ·  "..state.stock[id+1],gold) end
  end,nil,obj)
  item.Name="Stored"..j
 end
 if pages>1 then
  buttons("‹  "..page.."/"..pages,function()page=(page-2)%pages+1 draw(true) end)
  buttons("Далее  ›",function()page=page%pages+1 draw(true) end)
 end
 buttons("К коробкам",function()showStock(nil)end)
 buttons("Закрыть",home)
 local note=#contents==0 and "Пока пусто" or state.phase=="pack" and "Нужно  "..n(state.need[1]) or "Нажмите на вещь"
 return categories[boxFilter].."   ·   "..#contents.." шт.    "..note
end
local function addCrew()
 setupGuest()
 appearance()
end
local function hitBag()
 if state.phase=="offer" then send("buy") elseif state.phase=="sack" then send("open") end
end
local function work(buttons,w,h)
 local s=state local p=s.phase
 if p=="offer" then
  pin(V(0,6,4.14),w*.22,h*.31,hitBag,nil,bag)
  buttons("Купить за 10",hitBag,true)
  return D.names[s.seller].."   ·   "..(s.bought>=2 and s.bought<8 and "Поставка "..((s.bought-2)%3+1).." из 3" or "Мешок из похода")
 elseif p=="sack" then
  pin(sortCF.Position+V(0,1.23,0),w*.29,h*.43,hitBag,nil,bag)
  buttons("Раскрыть мешок",hitBag,true)
  return "Потяните за узел"
 elseif p=="sort" or p=="pack" or p=="send" then
  local first
  if p=="sort" then
   for i,id in s.bag do
    if id>=0 then
     first=first or i
     local where=slot(i).Position
     local side=math.clamp(h*.105,28,125)
     local obj=tableItems:FindFirstChild("Pile"..i)
     local hit=pin(where+V(0,.38,0),side,side,function()send("tap",i)end,i==s.hidden and "?" or nil,obj,i~=s.hidden and bins[cat(id)] or nil)
     hit.Name="Loot"..i
    end
   end
  end
  bindBins(h,false)
  if p=="sort" then
   if first then buttons( "Разобрать  ·  "..(s.hidden==first and "?" or n(s.bag[first])),function()send("tap",first)end,true) end
   return s.hidden>0 and "Найдите тайник «?» и разберите вещи" or "Коснитесь добычи  ·  каждый предмет найдёт свой ящик"
  elseif p=="pack" then
   buttons("Открыть  ·  "..categories[cat(s.need[1])],function()showStock(cat(s.need[1])) end,true)
   return D.names[s.client].."   ·   "..n(s.need[1]).."   ·   осталось "..#s.need
  else
   local function finish()send("send")end
   pin(packCF.Position+V(0,.8,-.55),w*.23,h*.3,finish,nil,gift)
   buttons("Отправить   +"..s.pay,finish,true)
   return "Посылка готова   ·   "..D.names[s.client]
  end
 elseif p=="clean" then
  for i=1,4 do
   if not s.cleaned[i] then
    pin(V(-23.93+4.035*(i-1),7,17.3),48,48,function()send("clean",i)end,tostring(i))
   end
  end
  buttons("Протереть   "..s.repaired.."/4",function()send("clean")end,true)
  return "Очистите стекло. Пусть в лавку вернётся свет"
 elseif p=="contract" then
  buttons("Подписать",function()send("sign",1)end,true)
  buttons("Пропустить",function()send("sign",0)end)
  return "Гастон предлагает договор на три поставки продуктов"
 elseif p=="guild" then
  local box=badge(spawn("TextBox",ui,{Name="GuildName",PlaceholderText="Имя гильдии",Text=title,TextSize=19,TextColor3=cream,ClearTextOnFocus=true,AnchorPoint=Vector2.new(.5,.5),Position=UDim2.fromScale(.5,.62),Size=UDim2.fromOffset(math.min(305,w*.67),51),Font=Enum.Font.GothamBold}),ink)
  local function submit(auto)
   if #box.Text>0 and utf8.len(box.Text) and utf8.len(box.Text)<=24 then title=box.Text end
   send("found",auto)
  end
  buttons("Автоторговля",function()submit(1)end,true)
  buttons("Вручную",function()submit(0)end)
  return "Первая выдача Грика  ·  назовите свою гильдию"
 elseif p=="orb" then
  pin(V(-58,39.46,121.9),112,96,function()send("wipe")end)
  buttons("Разбудить шар",function()send("wipe")end,true)
  return "Маг ждёт у карты. Сотрите пыль с шара"
 elseif p=="map" then
  for j,id in {94,95} do
   pin(V(-58+(j==1 and -2.53 or 2.53),36.5,124.7),102,94,function()send("route",j) end)
   buttons(n(id),function()send("route",j)end,true)
  end
  if Rules.seals(s)==5 then buttons("Руины",function()send("route",3) end,true) end
  return "Болото для алхимика   ·   лес для повара"
 else
  local msg=({repair="Починить лавку   −30",borin="Нанять Борина   −120",grik="Нанять Грика   −240",tower="Купить башню   −1 000"})[p]
  buttons(msg,function()send("upgrade")end,true)
  return ({repair="Закончился первый день",borin="Гном разберёт обычные находки",grik="Грик будет собирать посылки",tower="Выберите источник добычи"})[p]
 end
end
draw=function(rebuild)
 if not state then return end
 if rebuild then
  loadKey+=1 tableItems:ClearAllChildren() bag=nil gift=nil
  if mode=="work" or mode=="walk" then setProps() end
 end
 targets={}
 ui:ClearAllChildren()
 for i=0,3 do glow(bins[i],false) end
 local s=state local w,h=C.ViewportSize.X,C.ViewportSize.Y
 local small=h<570 or w<760 local compact=w<600
 local unit=small and 40 or 48 local y=h-unit*.5-13
 local buttons={}
 local function add(name,callback,hot)
  table.insert(buttons,{name,callback,hot})
 end
 local function sub(txt,callback)
  local z=#supply
  table.insert(supply,label(ui,txt,0,0,1,1,14,cream,teal,callback))
 end
 local caption=""
 local headH=small and 34 or 43
 local x0=compact and 88 or 139
 local cash=label(ui,"●  "..s.gold,w-(compact and 49 or 72),29,compact and 88 or 124,headH,small and 16 or 21,gold,ink)
 cash.Name="Gold"
 if mode=="walk" then
  caption=(s.guild and title or ({"Дедова лавка","После ремонта","Дом гильдии"})[s.stage+1]).."   ·   "..string.format("%02d:%02d",math.floor(game.Lighting.ClockTime),math.floor(game.Lighting.ClockTime*60%60))
  add((s.phase=="orb" or s.phase=="map") and "В башню" or "За прилавок",start,true)
  add("Лавка",function()chooseTab("menu")end)
  add("Коробки",function()showStock(nil)end)
 elseif mode=="menu" then
  caption=({"Дедова лавка","После ремонта","Дом гильдии"})[s.stage+1].."  ·  "..(s.stage+1).."/3"
  local options={
   {"Шкаф  ·  "..Rules.seals(s).."/5",function()change("archive")end},
   {"Оценить  ·  "..s.pending,function()change("study")end},
   {"Окно  ·  "..s.visits,function()change("street")end},
   {"Стражи",function()change("owl")end},
   {"Во двор",function()send("travel","court") change("walk")end},
   {s.tower and "К карте" or "К башне",function()send("travel",s.tower and "top" or "door") change("walk")end},
   {s.borin and (s.assist and "Помощь  ✓" or "Помощь  —") or "Борин за 120",function()if s.borin then send("assist") else toast("После третьей выдачи") end end},
   {s.guild and (s.auto and "Автоторговля  ✓" or "Автоторговля  —") or "Гильдия",function()if s.guild and not s.tower then send("auto") else toast(s.tower and "После охоты выберите новый путь" or "После первой выдачи Грика")end end},
   {s.chosen and "Улучшено" or "Парная руна  ·  60",function()if not s.chosen and s.stage>0 and s.phase=="offer" and s.gold>=90 then send("comfort",2) else toast("После ремонта, до покупки мешка. Нужно 90 монет") end end},
   {restart and "Сбросить?" or "Начать заново",function()if restart then send("reset") restart=false else restart=true draw(false)end end}
  }
  local cw=math.min(w*.44,237) local step=math.clamp((h-138)/5,35,57)
  badge(spawn("Frame",ui,{Size=UDim2.fromOffset(cw*2+32,step*5+19),AnchorPoint=Vector2.new(.5,.5),Position=UDim2.fromOffset(w*.5,h*.5+4)}),ink)
  for i,q in options do
   label(ui,q[1],w/2+((i-1)%2-.5)*(cw+7),h/2+(math.floor((i-1)/2)-2)*step+4,cw,step-5,small and 14 or 17,cream,teal,q[2])
  end
  add("Обзор лавки",function()change("upgrade")end)
  add("Назад",home)
 elseif mode=="work" then
  caption=work(add,w,h)
  add("Коробки",function()showStock(nil)end)
  add("Лавка",function()chooseTab("menu")end)
  add("Встать",home)
 elseif mode=="upgrade" then
  caption=({"Дедова лавка  ·  пора отмыть окна","После ремонта  ·  дорожка, знамёна и латунь","Дом гильдии  ·  гербы, свечи, книги и канарейка"})[s.stage+1]
  add("Продолжить",home,true)
 elseif mode=="boxes" then
  caption=bindStock(w,h,w,small,add)
 elseif mode=="archive" or mode=="owl" then
  local id=selected
  for i=1,5 do
   local where=mode=="archive" and V(-16.7+(i-3)*3,5.51,-14.5) or V(-7+(i-3)*.66,2.7,22.51)
   pin(where,math.clamp(h*.13,40,82),math.clamp(h*.24,45,138),function()selected=i draw(true)end)
  end
  if mode=="archive" and s.relics[id]>0 then putStock(50,88+id,CF(-16.7+(id-3)*3,2.67,-13.6),.57) end
  caption=n(88+id).."   ×"..s.relics[id].."   ·   "..(s.seals[id] and "У стража" or "Гнёзда "..Rules.seals(s).."/5")
  add("‹",function()selected=(id+3)%5+1 draw(true)end)
  add("›",function()selected=id%5+1 draw(true)end)
  if s.relics[id]>0 then
   add("Продать  +35",function()send("sell",id)end,true)
   if not s.seals[id] then add("Отдать сове",function()send("gift",id)end) end
  else add("Оценка",function()change("study")end,true) end
  add("Назад",home)
 elseif mode=="study" then
  caption=s.pending>0 and "Под лупой скрыта реликвия  ·  "..s.pending or "Каждый третий мешок приносит реликвию"
  if s.pending>0 then
   pin(V(-22,6.53,-9),w*.27,h*.42,function()send("study")end)
   add("Изучить",function()send("study")end,true)
  end
  add("Шкаф",function()change("archive")end)
  add("Назад",home)
 elseif mode=="street" then
  local id=nil
  for i,q in s.stock do if q>0 and available(s,i-1)>0 then id=i-1 break end end
  if id and s.visits>0 then
   caption="Курьер заберёт со склада  ·  "..n(id)
   add("Передать  +4",function()send("extra",id)end,true)
  else caption="Курьер приходит после каждых двух посылок" end
  add("Назад",home)
 end
 if mode~="walk" and mode~="menu" and mode~="work" and mode~="boxes" and mode~="upgrade" then add("Меню",function()change("menu")end) end
 local ht=compact and 77 or 29
 local length=compact and w-18 or math.min(w-288,650)
 if length>20 then local b=label(ui,caption,w/2,ht,length,headH,small and 14 or 19,cream,ink) b.Name="Task" end
 local N=#buttons
 local total=math.min(w-(compact and 16 or 44),N*178+(N>1 and 44 or 5))
 local left=(w-total)*.5
 for i,b in buttons do
  local width=(total-(N-1)*7)/N
  if N>1 and mode=="work" then
   local factor=math.min(80,width*.44)
   width=i==1 and width+factor or width-factor/(N-1)
  end
  local button=label(ui,b[1],left+width/2,y,width,unit,small and 14 or 17,b[3] and ink or cream,b[3] and gold or teal,b[2])
  button.Name="Action"..i button.ZIndex=4
  left+=width+7
 end
 if mode=="work" and s.phase=="pack" and not compact then
  label(ui,order(),w/2,y-unit-3,math.min(w*.74,760),30,15,mint,ink)
 end
end
change=function(nextMode)
 mode=nextMode
 if mode=="walk" then returning="walk" end
 local pause=mode=="boxes" or mode=="upgrade" or mode~="walk" and mode~="work" and not state.auto
 send("pause",pause and 1 or 0)
 lids() stockPreviews() camera(focus()) draw(true)
end
local worldPrompts={}
local function prompt(name,where,callback)
 local v=spawn("Part",worldFX,{Position=where,Name="Trigger",Size=V(.25,.25,.25),Transparency=1,Anchored=true,CanCollide=false,CanQuery=false,CanTouch=false})
 local p=spawn("ProximityPrompt",v,{ObjectText="",ActionText=name,RequiresLineOfSight=false,MaxActivationDistance=7,HoldDuration=0,KeyboardKeyCode=Enum.KeyCode.E})
 p.Triggered:Connect(function() if mode=="walk" and state then callback() end end)
 table.insert(worldPrompts,p)
end
prompt("За прилавок",V(0,5.41,4.4),start)
prompt("Сортировка и сборка",sortCF.Position+V(-2.8,0,0),start)
for i=0,3 do
 prompt(categories[i],binPos(i),function()showStock(i)end)
 local click=spawn("ClickDetector",bins[i],{MaxActivationDistance=18})
 click.MouseClick:Connect(function(player)
  if player==P and mode=="walk" and state then showStock(i) end
 end)
end
prompt("Шкаф реликвий",V(-16.7,5.2,-14),function()chooseTab("archive")end)
prompt("Изучить",V(-20,6,-9),function()chooseTab("study")end)
prompt("Стражи",V(-6.8,4,22),function()chooseTab("owl")end)
prompt("Заказы",V(17,4,20),function()chooseTab("street")end)
prompt("Башня",V(-58,13,111),function()if state.tower then send("travel","top") else toast("Нужны гильдия и 1 000 монет")end end)
prompt("Карта",V(-58,36,128),function()if state.phase=="map" or state.phase=="orb" then change("work") else toast("Сначала завершите поставку") end end)
prompt("Во двор",V(-58,35,133.7),function()send("travel","court")end)
local function handle(s,act,i)
 local old=state state=s
 local prev=old and old.phase or ""
 local advance=act=="tap" and old and old.hidden~=i
 if old and act~="reset" and s.gold~=old.gold then coins(s.gold-old.gold) end
 if act=="reset" then sortingReady=0 title="Гильдия трофеев" mode="walk" returning="walk" end
 if advance then
  local id=old.bag[i]
  local dest=bins[cat(id)]
  glow(dest,true)
  local obj=tableItems:FindFirstChild("Pile"..i)
  if obj and not obj:FindFirstChildWhichIsA("BasePart") then obj:Destroy() obj=nil end
  if obj then
   obj.Parent=worldFX
   glow(obj,false)
   Spill.fly(obj,pivot(binPos(cat(id))),function()sparkle(binPos(cat(id)),mint,7)end)
  end
  if time()-lastTap<1.34 then combo+=1 else combo=1 end lastTap=time()
  if combo>=3 and mode=="work" then toast("Серия  ×"..combo,mint) end
  if s.chosen==2 and mode=="work" and s.phase=="sort" then
   local same=table.find(s.bag,id)
   if same and same~=s.hidden then task.delay(.06,function()if state==s then send("tap",same) end end)end
  end
 elseif act=="tap" then
  local m=tableItems:FindFirstChild("Pile"..i)
  if m then m:Destroy() end
  putStock(i,s.bag[i],slot(i),1.13) sparkle(slot(i).Position,gold)
 elseif act=="buy" and bag and bag.Parent then
  bag.Parent=worldFX
  delivery=bag
  local transit=delivery
  Spill.fly(transit,sortCF*CF(0,1,0),function()
   if delivery~=transit then return end
   delivery=nil
   if bag and bag.Parent and state.phase=="sack" then visible(bag,true) end
  end)
 elseif act=="open" and bag and bag.Parent then
  bag.Parent=worldFX
  if delivery then delivery:Destroy() delivery=nil visible(bag,true) end
  pourStart=time()
  sortingReady=pourStart+Spill.duration-.2
  Spill.pour(bag,sortCF,pourStart)
 elseif act=="pack" then
  local goal=packCF*CF(0,1,-.55)
  local picked
  if mode=="boxes" then
   for _,p in tableItems:GetChildren() do
    if p:GetAttribute("Item")==i and p:FindFirstChildWhichIsA("BasePart") then picked=p break end
   end
   mode="work" send("pause",0)
  end
  if picked then
   picked.Parent=worldFX glow(picked,false)
   Spill.fly(picked,goal,function()sparkle(goal.Position,gold,9)end)
  else sparkle(goal.Position,mint,9) end
 elseif act=="send" then
  if gift and gift.Parent then trail(gift,CF(0,5.83,4.12)) end
  sparkle(V(0,6,5),gold,50)
 elseif act=="found" then
  for index=1,5 do task.delay(index*.18,function()sparkle(V(4.5+math.sin(index)*2,7,-.25+math.cos(index)*2),gold,56)end)end
 elseif act=="study" then
  selected=1+(s.revealed-1)%5 toast(n(88+selected),gold) sparkle(V(-22,7,-9),mint,52)
  mode="archive"
 elseif act=="gift" then toast("Зажжено гнёзд  "..Rules.seals(s).."/5") sparkle(V(-7,4.5,22),mint,42)
 elseif act=="route" then send("travel","shop") end
 if old and s.stage>old.stage then
  returning=mode=="walk" and "walk" or "work"
  mode="upgrade" send("pause",1)
  for _,x in {-4,0,4} do sparkle(V(x,6,4),gold,26) end
 elseif act=="comfort" then
  appearance() toast("Парная руна  ·  разбирает две одинаковые вещи",gold)
 end
 if s.phase=="orb" and prev~="orb" and mode=="work" then send("travel","top") end
 if s.phase=="map" and prev=="send" and mode=="work" then send("travel","top") end
 if not old or act=="reset" or prev~=s.phase or act=="gift" or act=="extra" or act=="clean" then addCrew() end
 lids()
 if advance then task.delay(.5,stockPreviews) else stockPreviews() end
 if focus()~=focusId and not (mode=="walk" and focusId=="walk") then camera(focus()) end
 if mode=="work" or mode=="walk" then
  if prev~=s.phase or act=="reset" or not old or act=="pack" then draw(true) else draw(false) end
 else draw(not s.auto or act=="study" or act=="sell" or act=="gift") end
end
action.OnClientEvent:Connect(handle)
local lastMode=""
local stamp=0
Run.RenderStepped:Connect(function()
 if not state then return end
 if mode~=lastMode then for _,p in worldPrompts do p.Enabled=mode=="walk" end lastMode=mode end
 for _,a in targets do
  local v,ok=C:WorldToViewportPoint(a[1])
  a[2].Visible=ok a[2].Position=UDim2.fromOffset(v.X,v.Y)
 end
 if mode=="walk" and time()-stamp>2 then
  stamp=time() local l=ui:FindFirstChild("Task")
  if l then l.Text=string.gsub(l.Text,"%d%d:%d%d",string.format("%02d:%02d",math.floor(game.Lighting.ClockTime),math.floor(game.Lighting.ClockTime*60%60))) end
 end
end)
C:GetPropertyChangedSignal("ViewportSize"):Connect(function() if state then camera(focus()) draw(false) end end)
P.CharacterAdded:Connect(function() if state then task.wait(.36) change("walk") end end)
send("ready")
