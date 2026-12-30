-- The wallet belongs to the ScreenGui. The order and stock panels live only
-- for the current HUD render. All inventory changes come from the server.
local G = script.Parent
local Atlas = require(G:WaitForChild("Atlas"))
local Rules = require(G:WaitForChild("Rules"))
local Chests = require(G:WaitForChild("Chests"))
local catalog = require(G:WaitForChild("Catalog"))
local Run = game:GetService("RunService")
local Tween = game:GetService("TweenService")
local Input = game:GetService("UserInputService")
local Orders = {}
Orders.__index = Orders

local rgb, S = Color3.fromHex, UDim2.fromScale
local center = Vector2.new(.5,.5)
local ink, jade, mint = rgb("102E30"), rgb("165D58"), rgb("98FFDB")
local brass, gold, ivory = rgb("CE9E53"), rgb("FFD477"), rgb("FFF5DA")
local coral = rgb("FFA98D")

local function make(parent, kind, name, z, x,y,w,h, color)
    local a = Instance.new(kind)
    a.Name = name
    a.AnchorPoint = center
    a.Position, a.Size = S(x,y), S(w,h)
    a.BorderSizePixel, a.ZIndex = 0,z
    a.BackgroundTransparency = color and 0 or 1
    if color then a.BackgroundColor3 = color end
    if a:IsA("TextButton") then
        a.Text = ""
        a.AutoButtonColor = false
    end
    a.Parent = parent
    return a
end

local function round(a, radius, border, thickness)
    local c = Instance.new("UICorner")
    c.CornerRadius, c.Parent = UDim.new(radius,0), a
    if border then
        local edge = Instance.new("UIStroke")
        edge.ApplyStrokeMode = Enum.ApplyStrokeMode.Border
        edge.Thickness, edge.Color, edge.Parent = thickness or 1, border, a
    end
end

local function gradient(a, top, bottom)
    a.BackgroundColor3 = Color3.new(1,1,1)
    local g = Instance.new("UIGradient")
    g.Color, g.Rotation, g.Parent = ColorSequence.new(top,bottom), 82, a
end

local function text(parent, name, str, color, max, x,y,w,h)
    local a = make(parent,"TextLabel",name,parent.ZIndex+1,x,y,w,h)
    a.Text, a.Font, a.TextColor3 = str, Enum.Font.GothamBold, color
    a.TextWrapped, a.TextScaled = true, true
    local limit = Instance.new("UITextSizeConstraint")
    limit.MinTextSize, limit.MaxTextSize, limit.Parent = 9, max, a
    return a
end

local function play(a, seconds, props, style)
    Tween:Create(a,TweenInfo.new(seconds,style or Enum.EasingStyle.Quad),props):Play()
end

local function icon(parent, id, order, x,y,w,h)
    local frame = make(parent,"ViewportFrame","Icon",parent.ZIndex+1,x,y,w,h)
    Instance.new("UIAspectRatioConstraint").Parent = frame
    frame.Ambient, frame.LightColor = rgb("DFD8CF"), rgb("FFE4BE")
    frame.LightDirection = Vector3.new(.45,-1,-.65)
    -- Atlas.item can yield. Never parent the result to a closed drawer.
    task.delay((order-1)*.025,function()
        if not frame.Parent then return end
        local ok, item = pcall(Atlas.item,id)
        if not ok then
            warn("Order icon",id,item)
            return
        end
        if not frame.Parent then item:Destroy() return end
        item.CFrame = CFrame.identity
        local size = item.Size
        local largest = math.max(size.X,size.Y,size.Z)
        local eye = Vector3.new(.24,size.Y < largest*.45 and 1.65 or .42,1).Unit
        local camera = Instance.new("Camera")
        camera.FieldOfView = 30
        camera.CFrame = CFrame.lookAt(eye * largest * 2.34,Vector3.zero)
        camera.Parent, frame.CurrentCamera = frame, camera
        item.Parent = frame
    end)
end

local function coin(parent, z, x,y,w,h)
    local rim = make(parent,"Frame","Coin",z,x,y,w,h,gold)
    round(rim,.5,rgb("FFF0A6"),1.5)
    gradient(rim,rgb("FFFCCA"),rgb("F29E19"))
    local face = make(rim,"Frame","Face",z+1,.5,.5,.8,.8,brass)
    round(face,.5,rgb("C87517"))
    gradient(face,rgb("F6981B"),rgb("FFCB43"))
    local stamp = make(face,"Frame","Stamp",z+2,.5,.5,.45,.45,ivory)
    stamp.Rotation = 45
    round(stamp,.1,rgb("DC8E21"))
    return rim
end

function Orders.new(gui)
    local self = setmetatable({gui=gui},Orders)
    local wallet = make(gui,"Frame","Gold",24,.9,.05,.15,.07,ink)
    round(wallet,.35,gold,2)
    gradient(wallet,rgb("244C46"),rgb("0B292B"))
    self.symbol = coin(wallet,25,.19,.5,.24,.68)
    self.scale = Instance.new("UIScale")
    self.scale.Parent = self.symbol
    self.amount = text(wallet,"Balance","",ivory,32,.635,.48,.61,.7)
    self.amount.Font = Enum.Font.GothamBlack
    self.panel = wallet
    wallet.Visible = false
    return self
end

function Orders:wallet(balance)
    local v = workspace.CurrentCamera.ViewportSize
    local width = math.clamp(v.X*.15, math.min(136,v.X*.4), 208)
    local height = math.min(width*.34,math.clamp(v.Y*.09,40,67))
    local margin = v.X < 800 and 10 or 16
    self.panel.Position = S(1-(margin+width*.5)/v.X,(margin+height*.5)/v.Y)
    self.panel.Size = S(width/v.X,height/v.Y)
    self.symbol.Size = S(.68*height/width,.68)
    self.panel.Visible = true
    if balance ~= self.target then
        if self.target and self.flight then self.flight:Destroy() end
        self.target = nil
        self.amount.Text = tostring(balance)
    end
end

-- One short render loop per transaction. If a second payment arrives early,
-- the old animation cannot overwrite its authoritative balance.
function Orders:coins(delta, balance, worldPosition, onHit)
    if delta == 0 then return end
    if self.flight then self.flight:Destroy() end
    local stage = make(self.gui,"Frame","Payment",30,.5,.5,1,1)
    self.flight, self.target = stage, balance
    self.amount.Text = tostring(balance-delta)
    local camera = workspace.CurrentCamera
    local v, from = camera.ViewportSize, Vector2.new(.5,.6)
    if worldPosition then
        local p, visible = camera:WorldToViewportPoint(worldPosition)
        if visible then from = Vector2.new(p.X/v.X,p.Y/v.Y) end
    end
    local to = Vector2.new(self.panel.Position.X.Scale - self.panel.Size.X.Scale*.31,self.panel.Position.Y.Scale)
    local count = math.clamp(math.floor(math.abs(delta)/11)+3,3,10)
    local diameter = math.clamp(v.Y*.051,20,40)
    local coins = {}
    for j=1,count do
        local c = coin(stage,31,from.X,from.Y,diameter/v.X,diameter/v.Y)
        c.Visible = false
        local shine = make(c,"Frame","Gleam",35,.23,.22,.21,.095,ivory)
        round(shine,.48)
        shine.Rotation=-33
        local tail=make(stage,"Frame","Glint",30,from.X,from.Y,.002,.002,gold)
        round(tail,.5)
        tail.Visible=false
        coins[j] = {c,tail}
    end
    -- Keep one payment label below the balance and clear of the visitor.
    local cx = math.min(.9,self.panel.Position.X.Scale)
    local cy = self.panel.Position.Y.Scale+self.panel.Size.Y.Scale*.5+.05
    local change = text(stage,"Change",(delta>0 and "+" or "−")..math.abs(delta),
        delta>0 and gold or coral,28,cx,cy+.06,.18,.07)
    change.TextStrokeTransparency, change.TextStrokeColor3 = .12, ink
    play(change,.84,{Position=S(cx,cy)})
    local function hit(j,x,y)
        local at=j==count and 9 or 3
        for n=1,at do
            local angle=math.pi*2*n/at+j
            local start=diameter*.16
            local dist=diameter*(j==count and 1.36 or .8)
            local fleck=make(stage,"Frame","Spark",37,x,y,start/v.X,start/v.Y,n%2==1 and ivory or gold)
            fleck.Rotation=45
            play(fleck,.22,{Position=S(x+dist*math.cos(angle)/v.X,y+dist*math.sin(angle)/v.Y),
              Rotation=135,BackgroundTransparency=1,Size=S(.001,.001)})
        end
    end
    task.spawn(function()
        local started, arrived = time(), 0
        while stage.Parent and arrived < count do
            local elapsed = time()-started
            for j=arrived+1,count do
                local u = math.clamp((elapsed-(j-1)*.046)/.65,0,1)
                if u == 0 then break end
                local c,tail = coins[j][1],coins[j][2]
                if u == 1 then
                    arrived = j
                    c:Destroy() tail:Destroy()
                    if delta>0 then hit(j,to.X,to.Y) end
                    self.amount.Text = tostring(balance-delta+math.round(delta*j/count))
                    self.amount.TextColor3 = delta>0 and gold or coral
                    self.scale.Scale = 1.27
                    play(self.scale,.18,{Scale=1})
                    if onHit then task.spawn(onHit,j,count) end
                else
                    local t = delta>0 and u*u*u or (1-u)^2
                    local arc = math.sin(math.pi*t)
                    local p = from:Lerp(to,t)
                    local burst=delta>0 and math.sin(math.pi*u)^.85*(1-t) or 0
                    local a=j*2.4
                    local dx,dy=math.cos(a)*diameter*2.8/v.X,math.sin(a)*diameter*1.67/v.Y
                    local x=p.X+dx*burst+math.sin(a)*.045*arc
                    local y=p.Y+dy*burst-(.114+j*.005)*arc
                    local size=diameter*(.68+.46*arc+.41*burst)
                    local turn=.26+.74*math.abs(math.cos(u*math.pi*2))
                    c.Visible=true c.Position=S(x,y)
                    c.Size=S(turn*size/v.X,size/v.Y)
                    c.Rotation=u*220+26*j
                    tail.Visible=u>.39
                    tail.Position=S(x-(to.X-from.X)*.028*arc,y+(from.Y-to.Y)*.02*arc)
                    tail.BackgroundTransparency=.24+.6*t
                    tail.Size=S(size*.22/v.X,size*.22/v.Y)
                end
            end
            if arrived < count then Run.PreRender:Wait() end
        end
        if self.flight ~= stage or not stage.Parent then return end
        self.target, self.amount.Text = nil,tostring(balance)
        play(self.amount,.23,{TextColor3=ivory})
        play(change,.2,{TextTransparency=1,TextStrokeTransparency=1})
        task.wait(.21)
        if self.flight == stage then self.flight = nil end
        stage:Destroy()
    end)
end

local function panel(ui, name, side, count)
    local v = workspace.CurrentCamera.ViewportSize
    local margin = v.X<800 and 8 or 14
    local portrait = v.X<v.Y
    if portrait and side=="left" then
        -- Keep the outer chests reachable on tall displays.
        local width, height = math.min(count*122,v.X-2*margin),math.clamp(v.Y*.145,82,132)
        local strip = make(ui,"Frame",name,8,.5,1-(110+height*.5)/v.Y,width/v.X,height/v.Y,ink)
        round(strip,.12,brass,2)
        return strip,nil,nil,width
    end
    -- Leave room for both outer chest buttons when the order and stock are open.
    local width = math.min(280, v.X*.224, v.X*.5-v.Y*.485-margin-3)
    if portrait then
        width = math.min(250,v.X*.55)
    elseif v.X/v.Y<1.7 then
        width = math.min(280,v.X*.198)
    end
    local head = math.clamp(v.Y*.068,33,51)
    local room = portrait and v.Y*.47 or v.Y-146
    local row = math.max(25,math.min(math.clamp(v.Y*.096,42,69),(room-head)/count))
    local height = head+count*row+8
    local x = (margin+width/2)/v.X
    local y = portrait and .39 or .51
    if not portrait and v.X/v.Y<1.7 then
        -- On tablets put both panels below the first row of labels, clear of the controls.
        local top = math.min(v.Y*.425,v.Y-height-78)
        y = math.max(y,(top+height/2)/v.Y)
    end
    if side=="right" then
        -- Leave the parcel in the middle reachable even in portrait.
        width = portrait and math.min(232,v.X*.401) or math.clamp(v.X*.218,126,280)
        head = math.clamp(v.Y*.067,38,51)
        row = math.clamp(v.Y*.094,42,67)
        height = head+count*row+8
        x = (margin+width/2)/v.X
        y = portrait and (64+height*.5)/v.Y or .5
    end
    local a = make(ui,"Frame",name,8,side=="left" and x or 1-x,y,width/v.X,height/v.Y,ink)
    a.Active = true
    round(a,.075,brass,2)
    gradient(a,rgb("204943"),rgb("0C282A"))
    return a, head/height, row/height, width, row
end

-- Merge repeated components without moving an entry as it gets packed.
function Orders:list(ui,s,choose)
    local ids, total, packed = {},{},{}
    for _,items in {s.need,s.packed} do
        for _,id in items do
            if not total[id] then table.insert(ids,id) end
            total[id] = (total[id] or 0)+1
        end
    end
    if #ids == 0 then return end
    table.sort(ids)
    for _,id in s.packed do packed[id] = (packed[id] or 0)+1 end
    local a,head,row,width = panel(ui,"Order","left",#ids)
    if head then
        text(a,"Heading","Посылка",gold,21,.36,head*.5,.60,.59*head).TextXAlignment = Enum.TextXAlignment.Left
        text(a,"Progress",#s.packed.." / "..(#s.packed+#s.need),mint,18,.81,head*.5,.28,.52*head)
    end
    for k,id in ids do
        local done = (packed[id] or 0)==total[id]
        local title = catalog.items[id][1]
        local bin = Rules.bin(id)
        local accent = Chests.accent(bin)
        local n = (packed[id] or 0).."/"..total[id]
        local function shortcut(parent)
            if choose and not done then
                local b=make(parent,"TextButton","Find",13,.5,.5,1,1)
                b.Activated:Connect(function()choose(bin)end)
            end
        end
        if not head then
            local tile = make(a,"Frame","Item"..id,9,(k-.5)/#ids,.5,.92/#ids,.89,done and jade or ink)
            round(tile,.12,done and mint or accent)
            icon(tile,id,k,.5,.23,.85,.46)
            shortcut(tile)
            text(tile,"Name",title,done and mint or ivory,15,.5,.62,.94,.33)
            text(tile,"Count",done and "✓" or n,done and mint or gold,17,.5,.884,.82,.21)
            continue
        end
        local r = make(a,"Frame","Item"..id,9,.5,head+(k-.5)*row,.937,.92*row,done and jade or ink)
        round(r,.18,done and mint or rgb("35605A"))
        local mark = make(r,"Frame","Enamel",10,.019,.5,.018,.54,done and mint or accent)
        round(mark,.5)
        icon(r,id,k,.14,.5,.26,.95)
        shortcut(r)
        if width>=205 and workspace.CurrentCamera.ViewportSize.Y>=550 then
            text(r,"Name",title,done and mint or ivory,16,.55,.34,.54,.58).TextXAlignment = Enum.TextXAlignment.Left
            text(r,"Chest",Rules.binNames[bin],accent,13,.55,.788,.54,.277).TextXAlignment = Enum.TextXAlignment.Left
        else
            text(r,"Name",title,done and mint or ivory,14,.55,.5,.54,.88).TextXAlignment = Enum.TextXAlignment.Left
        end
        text(r,"Count",done and "✓" or n,done and mint or gold,done and 24 or 16,.904,.5,.16,.7)
    end
end

function Orders:close()
    local popup = self.open
    self.open = nil
    if popup then
        popup.detach()
        if popup.frame.Parent then popup.frame:Destroy() end
        if popup.close then popup.close() end
    end
end

local function pointer(input)
    return Vector2.new(input.Position.X,input.Position.Y)
end

-- One capture at a time, independent of which GUI object the pointer crosses.
-- The drop test uses physical viewport coordinates. Only the dragged card is
-- positioned in HUD coordinates.
local function bindRows(ui,popup,scroller,pick,overParcel,packing)
    local links = {}
    local current, notice
    local submitted = false
    local function listen(signal,handler)
        table.insert(links,signal:Connect(handler))
    end
    local function message(str)
        if notice then notice:Destroy() end
        local v = ui.AbsoluteSize
        local a = make(ui,"Frame","StockFeedback",57,.5,.26,math.min(370/v.X,.93),46/v.Y,rgb("712E29"))
        notice = a
        round(a,.22,coral,2)
        text(a,"Reason",str,ivory,18,.5,.5,.94,.86)
        task.delay(1.38,function()
            if a.Parent then
                play(a,.18,{Position=S(.5,.22),BackgroundTransparency=1})
                play(a.Reason,.18,{TextTransparency=1})
                game.Debris:AddItem(a,.2)
            end
        end)
    end
    local function reject(d,miss)
        local row=d.row
        row.BackgroundColor3=rgb("AE4937")
        play(row,.46,{BackgroundColor3=d.color})
        if not packing then message("На складе")
        elseif not d.needed then message("Не тот предмет • его нет в заказе")
        elseif miss then message("Перенесите предмет в коробку") end
    end
    local function submit(d)
        if submitted or not popup.frame.Parent then return end
        if not d.needed then reject(d,false) return end
        submitted = true
        if notice then notice:Destroy() notice=nil end
        -- The server response redraws this drawer. Keep it open meanwhile.
        if pick(d.id)==false then submitted=false end
    end
    local function place(d,point)
        local card=d.card
        if not card then
            scroller.ScrollingEnabled=false
            local span=math.clamp(ui.AbsoluteSize.Y*.134,65,108)
            card=make(ui,"Frame","DraggedStock",54,.5,.5,0,0,ink)
            card.Size=UDim2.fromOffset(span,span)
            round(card,.22,gold,2)
            icon(card,d.id,1,.5,.5,.96,.96)
            d.card=card
            d.row.BackgroundColor3=jade
        end
        local p=point-ui.AbsolutePosition
        card.Position=UDim2.fromOffset(p.X,p.Y)
        local inside=overParcel(point)
        card.UIStroke.Color=inside and mint or gold
        card.BackgroundColor3=inside and jade or ink
    end
    local function move(point)
        local d=current
        if not d or not d.row.Parent then return end
        local delta=point-d.down
        if not d.card then
            if delta.Magnitude<(d.mouse and 6 or 10) then return end
            -- A vertical swipe belongs to ScrollingFrame, not to the goods.
            if not packing or not overParcel or (not d.mouse and
                scroller.AbsoluteCanvasSize.Y>scroller.AbsoluteSize.Y+1 and
                math.abs(delta.Y)>math.abs(delta.X)*1.25) then
                current=nil
                return
            end
        end
        place(d,point)
    end
    local function stop(point)
        local d=current
        current=nil
        if not d then return end
        local card=d.card
        if card then
            scroller.ScrollingEnabled=true
            if d.row.Parent then d.row.BackgroundColor3=d.color end
        end
        if not point or not d.row.Parent then
            if card then card:Destroy() end
            return
        end
        if not card then
            if math.abs(scroller.CanvasPosition.Y-d.offset)<4 then submit(d) end
            return
        end
        if overParcel(point) and d.needed then
            card:Destroy()
            submit(d)
        else
            reject(d,true)
            local dest=d.row.AbsolutePosition+d.row.AbsoluteSize*.5-ui.AbsolutePosition
            play(card,.26,{Position=UDim2.fromOffset(dest.X,dest.Y),Size=UDim2.fromOffset(29,29),
                Rotation=-10,BackgroundTransparency=.62},Enum.EasingStyle.Quart)
            game.Debris:AddItem(card,.27)
        end
    end
    listen(Input.InputChanged,function(input)
        local d=current
        if d and (input==d.input or d.mouse and input.UserInputType==Enum.UserInputType.MouseMovement) then
            move(pointer(input))
        end
    end)
    listen(Input.InputEnded,function(input)
        local d=current
        if not d or not (input==d.input or d.mouse and input.UserInputType==Enum.UserInputType.MouseButton1) then return end
        if input.UserInputState==Enum.UserInputState.Cancel then stop(nil) return end
        local at=pointer(input)
        move(at)
        stop(at)
    end)
    listen(Input.WindowFocusReleased,function() stop(nil) end)
    popup.detach=function()
        for _,link in links do link:Disconnect() end
        table.clear(links)
        stop(nil)
        if notice then notice:Destroy() notice=nil end
    end
    listen(popup.frame.Destroying,popup.detach)
    return function(b,id,needed,color)
        b.InputBegan:Connect(function(input)
            local mouse=input.UserInputType==Enum.UserInputType.MouseButton1
            if submitted or current or not (mouse or input.UserInputType==Enum.UserInputType.Touch) then return end
            current={mouse=mouse,input=input,down=pointer(input),row=b,id=id,needed=needed,
                offset=scroller.CanvasPosition.Y,color=color}
        end)
        -- Mouse and touch are handled exclusively by the capture above.
        b.Activated:Connect(function(input)
            if input and input.KeyCode==Enum.KeyCode.ButtonA then
                submit({row=b,id=id,needed=needed,color=color})
            end
        end)
    end
end

function Orders:chest(ui,s,index,pick,onClose,title,overParcel)
    self:close()
    local ids = {}
    for slot,n in s.stock do
        if n>0 and Rules.bin(slot-1)==index then table.insert(ids,slot-1) end
    end
    table.sort(ids,function(a,b)
        local rankA=table.find(s.need,a) or 99
        local rankB=table.find(s.need,b) or 99
        if rankA~=rankB then return rankA<rankB end
        return a<b
    end)
    local v=workspace.CurrentCamera.ViewportSize
    local maxRows=math.clamp(math.floor((v.Y-184)/42),1,5)
    local limit=math.clamp(#ids,1,v.X<v.Y and math.min(3,maxRows) or maxRows)
    local a,head,row,width,step = panel(ui,"Contents","right",limit)
    local scroller=make(a,"ScrollingFrame","Scroll",9,.5,head+limit*row*.5,1,limit*row)
    scroller.Active=true scroller.ScrollingDirection=Enum.ScrollingDirection.Y
    scroller.ScrollBarThickness=4 scroller.ScrollBarImageColor3=brass
    scroller.CanvasSize=UDim2.fromOffset(0,step*#ids)
    self.scroll=self.scroll or {}
    scroller.CanvasPosition=Vector2.new(0,math.clamp(self.scroll[index] or 0,0,math.max(0,#ids-limit)*step))
    local popup = {frame=a,close=onClose}
    self.open = popup
    scroller:GetPropertyChangedSignal("CanvasPosition"):Connect(function()
        if self.open==popup then self.scroll[index]=math.max(0,scroller.CanvasPosition.Y) end
    end)
    local bind=bindRows(ui,popup,scroller,pick,overParcel,s.phase=="pack")
    local heading = title or (Rules.binNames and Rules.binNames[index]) or "Сундук "..index
    local closeWidth=math.max(.174,36/width)
    local labelWidth=1-closeWidth-.104
    text(a,"Heading",heading,Chests.accent(index),21,.052+labelWidth*.5,head*.5,labelWidth,.76*head).TextXAlignment = Enum.TextXAlignment.Left
    local close = make(a,"TextButton","Close",10,.971-closeWidth*.5,head*.5,closeWidth,.89*head,jade)
    round(close,.32,brass)
    text(close,"Mark","×",ivory,27,.5,.46,.95,.9)
    close.Activated:Connect(function() if self.open==popup then self:close() end end)
    if #ids == 0 then text(a,"Empty","Сундук пуст",ivory,16,.5,head+.5*row,.9,.57*row) end
    for k,id in ids do
        local needed = s.phase=="pack" and table.find(s.need,id)~=nil
        local bg = needed and rgb("14715F") or ink
        local b = make(scroller,"TextButton","Take"..id,10,.5,.5,.937,.91/limit,bg)
        b.Size=UDim2.new(.937,0,0,step*.91)
        b.Position=UDim2.new(.5,0,0,(k-.5)*step)
        round(b,.18,needed and gold or rgb("43716A"),needed and 1.6 or 1)
        icon(b,id,k,.14,.5,.26,.95)
        local name = text(b,"Name",catalog.items[id][1],needed and mint or ivory,width<185 and 14 or 17,.546,.5,.54,.88)
        name.TextXAlignment = Enum.TextXAlignment.Left
        text(b,"Stock","×"..s.stock[id+1],gold,17,.895,.5,.175,.65)
        b.MouseEnter:Connect(function() play(b,.1,{BackgroundColor3=bg:Lerp(mint,.12)}) end)
        b.MouseLeave:Connect(function() play(b,.1,{BackgroundColor3=bg}) end)
        bind(b,id,needed,bg)
    end
end

Orders.icon=icon
return Orders
