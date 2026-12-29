local Players=game:GetService("Players")
local RS=game:GetService("ReplicatedStorage")
local Run=game:GetService("RunService")
local player=Players.LocalPlayer
local pg=player:WaitForChild("PlayerGui")
local root=RS:WaitForChild("Lootkeeper")
local function get(n) return require(root:WaitForChild(n)) end
local Rules,P,Stage,F,U=get("Rules"),get("Props"),get("Stage"),get("FX"),get("UI")
local event=root:WaitForChild("Action")
local shop=workspace:WaitForChild("GuildShop")
local cam=workspace.CurrentCamera
local V,C,A,S,rgb=Vector3.new,CFrame.new,CFrame.Angles,UDim2.fromScale,Color3.fromHex
local ink,gold,mint,white,rose=rgb("341F38"),rgb("FFCC4D"),rgb("74FFBE"),rgb("FFF7DE"),rgb("FF7E79")
local colors={}
for i,c in Rules.colors do colors[i]=rgb(c) end
local mat=Stage.mat
local gui=Instance.new("ScreenGui")
gui.Name="GuildHUD" gui.ResetOnSpawn=false gui.ScreenInsets=Enum.ScreenInsets.None
gui.DisplayOrder=10 gui.ZIndexBehavior=Enum.ZIndexBehavior.Global gui.Parent=pg
local view="desk"
local moving=false
local function pose(dest)
 local size=cam.ViewportSize
 return Stage.cam(dest,size.X/math.max(1,size.Y))
end
local target,fov=pose(view)
Run:BindToRenderStep("GuildView",Enum.RenderPriority.Camera.Value+5,function()
 if not moving then target,fov=pose(view) end
 cam.CameraType=Enum.CameraType.Scriptable cam.CFrame=target cam.FieldOfView=fov
 cam.Focus=target*C(0,0,-12)
end)
local function turn(dest,time)
 if view==dest then return end
 local from,old=target,fov
 view=dest moving=true
 F.anim(time,function(u)
  local k=u*u*(3-2*u)
  local cf,f=pose(dest)
  target=from:Lerp(cf,k)+V(0,math.sin(math.pi*u)*.85,0)
  fov=old+(f-old)*k+math.sin(math.pi*u)*5
 end,function() moving=false end)
end
local world=Instance.new("Folder") world.Name="PrivateShop" world.Parent=workspace
local function put(m,name,cf,k)
 m.Name=name if k then m:ScaleTo(k) end m:PivotTo(cf) m.Parent=world return m
end
local preview=shop:WaitForChild("Preview",8)
if preview then preview:Destroy() end
local tower=shop:WaitForChild("Observatory")
local function project(point)
 local p=cam:WorldToViewportPoint(point)
 return Vector2.new(p.X/cam.ViewportSize.X,p.Y/cam.ViewportSize.Y)
end
local make,label,button=U.make,U.label,U.button
local hud=make(gui,"Frame","Controls",.5,.5,1,1)
local wallet=make(gui,"Frame","Wallet",.92,.069,.132,.075,ink,18)
U.edge(wallet,gold,.5)
U.coin(wallet,.215,.5,.69,19)
local cash=label(wallet,"Gold","80",.646,.49,.59,.65,white,22)
local stage=make(gui,"Frame","Rank",.5,.068,.36,.078,ink,14)
U.edge(stage,rgb("CD9054"),.42)
local heading=label(stage,"Title","",.5,.5,.92,.6,gold,15)
local function note(txt,color,x,y,w,h)
 local a=label(gui,"Reward",txt,x,y,w or .23,h or .064,color,45)
 if txt:find('Серия') then a.Name='Combo' end
 a.TextStrokeTransparency=.06
 F.anim(1.05,function(u,k)
  a.Position=S(x,y-k*.105)
  a.TextTransparency=u^4 a.TextStrokeTransparency=.06+.94*u^4
 end,function() a:Destroy() end)
end
local function sound(id,pitch,vol)
 local a=Instance.new("Sound")
 a.SoundId="rbxasset://sounds/"..id a.PlaybackSpeed=pitch a.Volume=vol or .3
 a.Parent=gui a:Play() game:GetService("Debris"):AddItem(a,3)
end
local function ping(p) sound("electronicpingshort.wav",p or 1.4,.21) end
local function payout(diff,pt,total)
 local goal=Vector2.new(.882,.069)
 local spot=project(pt)
 local positive=diff>0
 note((positive and "+" or "")..diff,positive and gold or rose,spot.X,spot.Y,.18,.088)
 U.money(gui,F.anim,diff,positive and spot or goal,positive and goal or spot,function()
  cash.Text=tostring(total)
  local sc=Instance.new("UIScale") sc.Parent=wallet
  F.anim(.32,function(u) sc.Scale=1+.17*math.sin(math.pi*u) end,function() sc:Destroy() end)
  ping(positive and 1.97 or .85)
 end)
end
local s,guest,sack,parcel,selected,hover
local bins,lids,loot,goods,workers={},{},{},{},{}
local auto={true,true}
local locked=false
local combo,last=0,0
local render,perform,visit,showBin
local function destroy(x) if x then x:Destroy() end end
local function mask(m,col)
 if hover then hover:Destroy() hover=nil end
 if m then hover=F.glow(m,col or gold) end
end
local function setLid(m,angle,duration)
 local l=m.Lid
 if not lids[m] then lids[m]={orig=l:GetPivot(),a=0} end
 local b=lids[m] local start=b.a
 b.token=(b.token or 0)+1 local token=b.token
 F.anim(duration or .2,function(u,k)
  if b.token~=token or not m.Parent then return end
  b.a=start+(angle-start)*k
  l:PivotTo(b.orig*A(math.rad(-b.a),0,0))
 end)
end
local function chest(i)
 if not bins[i] then bins[i]=put(P.chest(i,colors[i]),"Bin"..i,Stage.bin(i)) end
 return bins[i]
end
for i=1,5 do chest(i) end
local function inspect(i)
 if selected then setLid(bins[selected],0) end
 if selected==i then selected=nil else
  selected=i setLid(bins[i],103) ping(1.2)
  F.spark(Stage.bin(i).Position+V(0,1.55,0),colors[i])
 end
 render()
end
local function close()
 if selected then setLid(bins[selected],0) selected=nil end
end
local function hit(name,m,pt,w,h,fn,c,dy)
 local pos=project(pt)
 if name:match('^Item') or name:match('^Chest') then w=math.min(.16,w*1.6*cam.ViewportSize.Y/cam.ViewportSize.X) end
 local b=make(hud,"TextButton",name,pos.X,pos.Y+(dy or 0),w,h,nil,4)
 b.MouseEnter:Connect(function() if not locked and b.Parent then mask(m,c) end end)
 b.MouseLeave:Connect(function() mask() end)
 b.Activated:Connect(function() if not locked and b.Parent then mask() fn() end end)
 return b
end
local function act(a,i)
 if locked or not s then return end
 event:FireServer(a,i or 0,s.serial)
end
local function cta(txt,fn,x,w,col)
 return button(hud,"Main",txt,x or .5,.917,w or .306,.091,col or rgb("11AB7F"),fn,12)
end
local function hint(txt)
 local p=make(hud,"Frame","Tip",.5,.93,.47,.072,ink,7)
 U.edge(p,rgb("C58B49"),.45)
 label(p,"Info",txt,.5,.5,.94,.62,white,8)
end
local function count(i)
 local n=0 for id,v in s.stock do if Rules.cat(id)==i then n+=v end end return n
end
local function catNeeded(i)
 for _,id in s.need do if Rules.cat(id)==i then return true end end return false
end
local function binUI()
 for i,m in bins do
  local cf=Stage.bin(i)
  local c=colors[i]
  local dest=s.phase=="pack" and catNeeded(i)
  local b=hit("Chest"..i,m,cf.Position+V(0,.92,0),.122,.185,function() inspect(i) end,c)
  local pt=project(cf.Position+V(0,2.38,0))
  local a=button(hud,"Label"..i,Rules.cats[i].."  "..count(i),pt.X,pt.Y-.017,math.min(.14,.189*cam.ViewportSize.Y/cam.ViewportSize.X),.053,ink,function() if not locked then inspect(i) end end,8)
  a.UIStroke.Color=c a.Label.TextColor3=c
  if dest or selected==i then
   local h=F.glow(m,c) h.Name="Need" h.FillTransparency=.85 h.OutlineColor=c
   a.UIStroke.Thickness=3
  end
 end
end
local function choose(id)
 if s.phase~="pack" then return end
 if not table.find(s.need,id) then note("Не в заказе",rose,.51,.58) return end
 act("pack",id)
end
local function inventory(i)
 local side=i<=3 and .861 or .139
 local ids={}
 for id,v in s.stock do if v>0 and Rules.cat(id)==i then table.insert(ids,id) end end
 local h=.15+math.max(1,#ids)*.101
 local a=make(hud,"Frame","Inventory",side,.553,.226,h,ink,23)
 U.edge(a,colors[i],.09)
 label(a,"Title",Rules.cats[i],.398,.056/h,.68,.054/h,colors[i],24)
 button(a,"Close","×",.876,.054/h,.172,.07/h,rgb("975070"),function() close() render() end,25)
 if #ids==0 then label(a,"Empty","Пока пусто",.5,.65,.88,.25,white,24) end
 for j,id in ids do
  local ok=s.phase=="pack" and table.find(s.need,id)
  local row=button(a,"Stock"..id,"",.5,(.063+.101*j)/h,.9,.087/h,ok and rgb("149370") or rgb("624367"),function() choose(id) end,25)
  row.UIStroke.Color=ok and gold or rgb("936686")
  U.icon(row,P.item(id),.15,.5,.26,.95,27)
  label(row,"Item",Rules.names[id].." ×"..s.stock[id],.62,.49,.7,.56,ok and mint or white,27)
 end
end
local function order()
 local n=#s.need
 local width=.077*n+.017
 local a=make(hud,"Frame","Order",.5,.907,width,.137,ink,9)
 U.edge(a,gold,.23)
 for j,id in s.need do
  local x=(j-.5)/n
  local b=make(a,"TextButton","Need"..j,x,.5,.95/n,.95,nil,10)
  U.icon(b,P.item(id),.5,.365,1,.7,11)
  label(b,"Name",Rules.names[id],.5,.826,.95,.25,colors[Rules.cat(id)],12)
  b.Activated:Connect(function() if not locked then inspect(Rules.cat(id)) end end)
 end
end
local function updateStaff()
 for i=1,2 do
  if s.rank>i and not workers[i] then
   workers[i]=put(P.person(4+i),"Helper"..i,mat*C(i==1 and -6.66 or 6.66,0,-.52)*A(0,i==1 and .57 or -.57,0),.34)
  elseif s.rank<=i and workers[i] then workers[i]:Destroy() workers[i]=nil end
 end
 local decor=shop:FindFirstChild("Renovation")
 if decor then for _,p in decor:GetChildren() do p.LocalTransparencyModifier=s.rank>=1 and 0 or 1 end end
end
local confirm=false
local guild="Гильдия трофеев"
local naming=false

render=function()
 mask()
 hud:ClearAllChildren()
 for _,m in bins do destroy(m:FindFirstChild("Need")) end
 if locked then return end
 local p=s.phase
 gui:SetAttribute("Phase",p) gui:SetAttribute("Order",s.round)
 local function title(t) heading.Text=t end
 if naming then
  title("Основать гильдию")
  local field=make(hud,"TextBox","GuildName",.5,.75,.415,.088,ink,12)
  U.edge(field,gold,.3)
  field.TextColor3=white field.Text=guild field.ClearTextOnFocus=true
  field.PlaceholderText="Название гильдии" field.PlaceholderColor3=gold
  field.Font=Enum.Font.GothamBold field.TextScaled=true
  field:GetPropertyChangedSignal("Text"):Connect(function()
   local at=utf8.offset(field.Text,23)
   if at then field.Text=field.Text:sub(1,at-1) end
  end)
  cta("Поднять флаг!",function()
   local name=field.Text:match("^%s*(.-)%s*$")
   if #name>0 then guild=name end
   naming=false U.burst(gui,F.anim,.5,.5) visit()
  end)
  return
 end
 local status=({"Дедова лавка","Лавка трофеев","Лавка с Борином",guild,guild})[s.rank+1]
 if p=="offer" then
  title(status.."   •   "..s.round)
  local tier=s.rank+1
  if Rules.cost[tier] then
   label(hud,"Milestone",({"Ремонт после 2 заказов","Борин  •  120","Грик  •  240","Башня  •  1 000"})[tier],.5,.145,.32,.045,white,8)
  end
  label(hud,"Speech",(s.source==1 and "Из пещеры слизней!" or s.source==2 and "С охоты на зверей!" or ({"Что в мешке?","Прямо из подземелья!","Для вашей лавки!"})[(s.round-1)%3+1]),.5,.793,.49,.065,white,8)
  hit("Sack",sack,Stage.front.Position+V(0,1.35,0),.19,.39,function() act("buy") end)
  cta("Купить мешок   •   "..Rules.price,function() act("buy") end)
  button(hud,"Stock","Склад  ›",.899,.912,.148,.073,ink,function() perform("stock") end)
 elseif p=="tower" then
  title("Куда отправить героев?")
  for j=1,2 do
   local m=world:FindFirstChild("Route"..j)
   if m then hit("Orb"..j,m,m:GetPivot().Position+V(0,1.31,0),.145,.27,function() act("route",j) end) end
  end
  label(hud,"Routes","Выбери добычу для следующего заказа",.5,.785,.65,.057,white,10)
  cta("Слизни  •  Алхимик",function() act("route",1) end,.326,.313,rgb("149476"))
  cta("Звери  •  Повар",function() act("route",2) end,.674,.313,rgb("C26532"))
 elseif p=="upgrade" then
  title("Доступно улучшение!")
  label(hud,"Speech",({"Новая вывеска и флажки","Гном поможет с сортировкой","Гоблин соберёт посылки","Управляй добычей героев"})[s.rank+1],.5,.78,.62,.06,white,8)
  cta(Rules.upgrades[s.rank+1].."   •   "..Rules.cost[s.rank+1],function() act("upgrade") end,.5,.38,rgb("8953DD"))
 elseif p=="stock" or p=="sort" or p=="pack" or p=="send" or p=="sack" then
  binUI()
  if p=="stock" then
   title("Склад   •   "..#s.found.." / 12 в атласе")
   cta("‹   К прилавку",function() perform("desk") end)
  elseif p=="sack" then
   title("Мешок трофеев   •   8 шт.")
   hit("Open",sack,mat.Position+V(0,1.35,0),.24,.39,function() act("open") end)
   cta("Распахнуть мешок!",function() act("open") end)
  elseif p=="sort" then
   local n=0
   for i,id in s.bag do
    if id==0 then n+=1 else
     local unknown=s.hidden==i
     local pt=Stage.item(i).Position+V(0,.61,0)
     local m=loot[i]
     local b=hit("Item"..i,m,pt,.115,.145,function() act("tap",i) end,colors[Rules.cat(id)])
     b.MouseEnter:Connect(function()
      if b.Parent and not locked then
       local l=label(b,"Tip",unknown and "Изучить!" or Rules.names[id],.5,1.08,1,.29,white,17)
       l.TextStrokeTransparency=.02
      end
     end)
     b.MouseLeave:Connect(function() destroy(b:FindFirstChild("Tip")) end)
     if unknown then label(b,"Mystery","?",.5,.45,.86,.75,gold,9) end
    end
   end
   title("Сортировка   "..n.." / 8")
   hint(s.hidden>0 and "Коснись загадки, чтобы снять чары" or "Нажимай на вещи — они сами найдут сундук")
  elseif p=="pack" then
   title(Rules.npc[s.client].."   •   +"..s.reward)
   order()
   if not selected then
    local h=label(hud,"PackHelp","Открой сундук и выбери товар",.5,.786,.45,.046,white,8)
    h.TextStrokeTransparency=.04
   end
  else
   title("Посылка готова!")
   hit("Package",parcel,(mat*C(0,1,2.22)).Position,.21,.23,function() act("send") end)
   cta("Отдать   •   +"..s.reward,function() act("send") end)
  end
  for i=1,2 do
   if workers[i] and (p=="sort" or p=="pack") then
    local who=i==1 and "Борин" or "Грик"
    button(hud,"Staff"..i,who..(auto[i] and "  ✓" or "  ×"),i==1 and .098 or .902,.92,.15,.07,auto[i] and rgb("168B75") or ink,function() auto[i]=not auto[i] render() end)
   end
  end
  if selected then inventory(selected) end
 end
 if s.phase=="offer" or s.phase=="tower" then
  button(hud,"Restart",confirm and "Сбросить?" or "Заново",.09,.92,.127,.062,confirm and rgb("BA4054") or ink,function()
   if confirm then confirm=false act("reset") else
    confirm=true render()
    task.delay(2.4,function() if confirm then confirm=false render() end end)
   end
  end)
 end
end

local function block(title)
 locked=true mask() close() hud:ClearAllChildren()
 heading.Text=title
end
local function release() locked=false render() end
local resize=0
cam:GetPropertyChangedSignal("ViewportSize"):Connect(function()
 resize+=1 local v=resize
 task.delay(.14,function() if s and not locked and v==resize then render() end end)
end)
local function leave(who)
 if not who or not who.Parent then return end
 local start=who:GetPivot()
 F.anim(.85,function(u)
  if who.Parent then
   local k=math.min(1,u*3)
   who:PivotTo(start:Lerp(C(-.75,0,-22),u*u)*A(0,k*math.pi,0)+V(0,.1*math.abs(math.sin(u*math.pi*6)),0))
  end
 end,function() who:Destroy() end)
end
local function arrive(id)
 destroy(guest)
 local begin=C(-.75,0,-21)
 guest=put(P.person(id),"Visitor",begin)
 local who=guest
 F.anim(.85,function(u,k)
  if who.Parent then
   local a=u*(2-u)
   who:PivotTo(begin:Lerp(Stage.seat,a)*A(0,0,math.sin(u*math.pi*6)*.035)+V(0,.13*math.abs(math.sin(u*math.pi*6)),0))
  end
 end)
end
visit=function()
 if s.phase=="tower" then
  block("Башня мага")
  turn("tower",.81)
  for i=1,2 do
   local t=put(P.item(i+10),"Route"..i,Stage.orb*C((i==1 and -3.72 or 3.72),-1.6,0),1.85)
   F.glow(t,i==1 and mint or gold)
  end
  task.delay(.85,release)
  return
 end
 block("Авантюрист у стойки")
 turn("desk",.7)
 arrive(s.seller)
 sack=put(P.sack(),"Sack",C(-1.4,3.8,-12.5),.05)
 local bag=sack
 task.delay(.47,function()
  F.fly(bag,Stage.front,1.04,.47,gold,1,function() F.pop(bag) ping() end)
 end)
 task.delay(.98,release)
end
local function makeParcel()
 parcel=put(P.parcel(),"Package",mat*C(0,0,2.22))
 setLid(parcel,88,.32)
 F.spark(parcel:GetPivot().Position+V(0,1,0),gold)
 arrive(s.client)
end
local function dropItem(i)
 local id=s.bag[i]
 local unknown=s.hidden==i
 local m=P.item(id)
 if unknown then
  for _,v in m:GetDescendants() do if v:IsA("BasePart") then v.Color=rgb("49216C") v.Material=Enum.Material.SmoothPlastic end end
  F.glow(m,rgb("ED95FF"))
 end
 return m
end
local function carry(m,dest,to,finish)
 local start=target:ToObjectSpace(m:GetPivot())
 local cf=pose(dest)
 local goal=cf:ToObjectSpace(to)
 turn(dest,.86)
 F.anim(.86,function(u)
  local k=u*u*(3-2*u)
  local b=math.sin(math.pi*u)
  m:PivotTo(target*start:Lerp(goal,k)*A(0,.6*b,.12*b)+V(0,1.15*b,0))
 end,function()
  m:PivotTo(to) F.spark(to.Position+V(0,1,0),gold,30)
  finish()
 end)
end
local function changed(nextState,action,i)
 local old=s
 s=nextState
 local p=s.phase
 if old and old.phase=="stock" and action~="reset" then s.phase="stock" end
 if action=="sync" or action=="reset" then
  guild="Гильдия трофеев" naming=false
  close()
  for _,v in world:GetChildren() do if not v.Name:match("^Bin") then v:Destroy() end end
  workers={} goods={} loot={} auto={true,true}
  cash.Text=tostring(s.gold)
  updateStaff()
  if p=="upgrade" then release() else visit() end
 elseif action=="buy" then
  block("К столу   ›")
  payout(-Rules.price,Stage.front.Position+V(0,1,0),s.gold)
  leave(guest) guest=nil
  task.delay(.39,function()
   carry(sack,"table",mat*C(0,0,.8),release)
  end)
 elseif action=="open" then
  block("Что внутри?")
  local from=sack:GetPivot()+V(0,1.5,0)
  destroy(sack) sack=nil
  F.spark(from.Position,gold,54)
  for j=1,8 do
   loot[j]=put(dropItem(j),"Loot"..j,from,.1)
   F.fly(loot[j],Stage.item(j),1.1+j%3*.25,.44,nil,1,nil,(j-1)*.056)
   task.delay(j*.056,function() ping(.9+j*.085) end)
  end
  task.delay(.91,release)
 elseif action=="tap" then
  close()
  local id=old.bag[i]
  local cf=Stage.item(i)
  if old.hidden==i then
   destroy(loot[i])
   loot[i]=put(P.item(id),"Loot"..i,cf)
   F.pop(loot[i],.42) F.spark(cf.Position+V(0,.7,0),gold,50)
   payout(7,cf.Position+V(0,1,0),s.gold)
   note(Rules.names[id].."!",mint,.5,.435)
   render()
   return
  end
  local j=Rules.cat(id)
  local c=colors[j]
  local bin=bins[j]
  local m=loot[i] loot[i]=nil
  local now=os.clock()
  combo=now-last<1.38 and math.min(8,combo+1) or 1 last=now
  ping(1+combo*.102)
  local dest=Stage.bin(j)*C(0,.82,0)
  setLid(bin,90,.18)
  local token=now bin:SetAttribute("Flash",token)
  local flash=F.glow(bin,c) flash.OutlineColor=c
  F.fly(m,dest,2.38,.46,c,.27,function()
   m:Destroy() destroy(flash)
   if bin:GetAttribute("Flash")==token and selected~=j then setLid(bin,0,.24) end
   local pt=project(dest.Position+V(0,1,0))
   note("+1",c,pt.X,pt.Y,.07,.057)
  end)
  if combo==4 or combo==8 then
   F.spark(cf.Position+V(0,.6,0),c,42)
   if combo==8 then U.burst(gui,F.anim,.5,.38) end
  end
  if combo>=2 then destroy(gui:FindFirstChild('Combo')) note("Серия ×"..combo,gold,.859,.36,.158,.061) end
  if p=="pack" then
   block("Отлично!  +"..s.reward.." за заказ")
   task.delay(.62,function() makeParcel() release() end)
  else render() end
 elseif action=="pack" then
  local j=Rules.cat(i)
  local c=colors[j]
  local cf=Stage.bin(j)*C(0,1.08,0)
  local m=put(P.item(i),"Packed",cf)
  local n=#s.packed
  table.insert(goods,m)
  local endCf=mat*C(((n-1)%3-1)*.81,.69+math.floor((n-1)/3)*.52,2.22+(n%2-.5)*.51)
  ping(1.25+n*.09)
  F.fly(m,endCf,2.1,.48,c,.67)
  if not catNeeded(j) then close() end
  if p=="send" then
   block("Упаковываем…")
   task.delay(.55,function()
    for _,v in goods do destroy(v) end goods={}
    setLid(parcel,0,.25) ping(1.79)
    task.delay(.28,release)
   end)
  else render() end
 elseif action=="send" then
  block("Заказ выполнен!")
  local dest=Stage.front
  lids[parcel]=nil
  carry(parcel,"desk",dest,function()
   F.pop(parcel)
   payout(s.reward,dest.Position+V(0,1,0),s.gold)
   U.burst(gui,F.anim,.5,.53)
   ping(1.6)
   task.delay(.64,function()
    F.fly(parcel,C(-2,3.4,-13),.7,.45,nil,.1,function() destroy(parcel) parcel=nil leave(guest) guest=nil end)
   end)
  end)
  task.delay(2.48,function()
   if s.phase=="upgrade" then
    arrive(({1,5,6,3})[s.rank+1])
    task.delay(.7,release)
   else visit() end
  end)
 elseif action=="upgrade" then
  block(({"Лавка обновлена!","Борин в деле!","Гильдия основана!","Башня открыта!"})[s.rank])
  updateStaff()
  payout(s.gold-old.gold,V(0,4,-10),s.gold)
  U.burst(gui,F.anim,.5,.48)
  task.delay(1.18,function()
   if s.rank==3 then naming=true release() else visit() end
  end)
 elseif action=="route" then
  block(i==1 and "Охота на слизней" or "Звериная тропа")
  local c=i==1 and mint or gold
  tower.Core.Color=c
  for j=1,2 do destroy(world:FindFirstChild("Route"..j)) end
  F.spark(Stage.orb.Position,c,80) ping(1.68)
  task.delay(.75,visit)
 end
end
perform=function(cmd)
 if locked then return end
 block(cmd=="desk" and "К прилавку" or "Склад")
 s.phase=cmd=="desk" and "offer" or "stock"
 turn(cmd=="desk" and "desk" or "table",.71)
 task.delay(.75,release)
end
event.OnClientEvent:Connect(changed)
event:FireServer("sync")
task.spawn(function()
 while task.wait(1.22) do
  if s and not locked and not selected then
   if s.phase=="sort" and workers[1] and auto[1] then
    for i,id in s.bag do if id>0 and i~=s.hidden and id<=10 then F.pop(workers[1]) act("tap",i) break end end
   elseif s.phase=="pack" and workers[2] and auto[2] then
    F.pop(workers[2]) act("pack",s.need[1])
   end
  end
 end
end)
