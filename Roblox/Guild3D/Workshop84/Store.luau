-- The catalogue is a projection of one server snapshot. No optimistic deductions.
local G = script.Parent
local R = require(G:WaitForChild("Rules"))
local Atlas = require(G:WaitForChild("Atlas"))
local Chests = require(G:WaitForChild("Chests"))
local catalog = require(G:WaitForChild("Catalog"))
local sound = require(G:WaitForChild("Foley"))
local Tween = game:GetService("TweenService")
local Input = game:GetService("UserInputService")
local hex, px = Color3.fromHex, UDim2.fromOffset
local V, CF, rotate = Vector3.new, CFrame.new, CFrame.Angles
local ink, dark, jade, seam = hex("102E30"), hex("091F25"), hex("22524E"), hex("47756A")
local gold, brass, cream, mint = hex("FFD477"), hex("CC9554"), hex("FFF5DA"), hex("98FFDB")
local paper, coral = hex("C8E1D9"), hex("FFAB87")
local Store = {}

local function make(parent,kind,key,x,y,w,h,color,edge)
    local a = Instance.new(kind)
    a.Name = key
    a.Position, a.Size = px(x,y),px(w,h)
    a.ZIndex = parent:IsA("GuiObject") and parent.ZIndex+1 or 70
    a.BorderSizePixel = 0
    a.BackgroundTransparency = color and 0 or 1
    if color then
        a.BackgroundColor3 = color
        local corner = Instance.new("UICorner")
        corner.CornerRadius,corner.Parent = UDim.new(0,math.min(12,h/2)),a
    end
    if edge then
        local line = Instance.new("UIStroke")
        line.Color,line.Thickness = edge,1.35
        line.ApplyStrokeMode,line.Parent = Enum.ApplyStrokeMode.Border,a
    end
    if kind=="TextButton" then a.Text = "" end
    a.Parent = parent
    return a
end

local function fade(a,top,bottom)
    local g = Instance.new("UIGradient")
    a.BackgroundColor3 = Color3.new(1,1,1)
    g.Color,g.Rotation,g.Parent = ColorSequence.new(top,bottom),90,a
end

local function label(p,name,value,x,y,w,h,size,color,left)
    local l = make(p,"TextLabel",name,x,y,w,h)
    l.Font,l.TextColor3 = Enum.Font.GothamBold,color
    l.TextScaled,l.TextWrapped,l.Text = true,true,value
    if left then l.TextXAlignment = Enum.TextXAlignment.Left end
    local limit = Instance.new("UITextSizeConstraint")
    limit.MinTextSize,limit.MaxTextSize,limit.Parent = 9,size,l
    return l
end

local function button(p,name,str,x,y,w,h,active,callback)
    local b = make(p,callback and "TextButton" or "Frame",name,x,y,w,h,
        active and mint or dark,active and cream or seam)
    if active then fade(b,mint,hex("48D6A9")) end
    label(b,"Caption",str,4,4,w-8,h-8,17,active and ink or (callback and cream or paper))
    if callback then
        b.Activated:Connect(function()
            if not b.Parent then return end
            sound("latch",1.14)
            callback()
        end)
    end
    return b
end

-- Self-contained, lit models used in the shelf and the purchase preview.
local function tool(index)
    local m = Instance.new("Model")
    m.Name = "Sample"
    local function part(x,y,z,w,h,d,c,turn)
        local p = Instance.new("Part")
        p.Anchored,p.CanCollide,p.CastShadow = true,false,false
        p.Material,p.Color = Enum.Material.SmoothPlastic,c
        p.Size,p.CFrame = V(w,h,d), CF(x,y,z)*rotate(0,0,turn or 0)
        p.Parent = m
    end
    if index==1 then
        part(0,.39,0,.32,1.24,.32,hex("A84928"))
        part(0,.87,0,.39,.2,.39,gold)
        part(0,-.17,0,1.45,.37,.67,hex("207780"))
        part(0,-.3,0,1.48,.13,.69,gold)
        for i=-3,3 do
            part(i*.2,-.63,0,.18,i%2==0 and .59 or .52,.57,i%2==0 and cream or hex("FFCB83"),i*.03)
        end
        m:PivotTo(rotate(0,0,-.55))
    elseif index==2 then
        part(0,-.04,0,1.08,1.2,1.08,hex("FFF384"))
        for _,sign in {-1,1} do
            part(0,sign*.66,0,1.42,.22,1.42,brass)
            part(0,sign*.83,0,1.07,.15,1.07,jade)
            part(sign*.25,1.09,0,.11,.44,.12,gold)
            for _,side in {-1,1} do
                part(.56*sign,0,.56*side,.15,1.25,.15,jade)
            end
        end
        part(0,1.31,0,.61,.12,.12,gold)
        part(0,0,.57,.53,.53,.12,cream,.7854)
    elseif index==3 then
        part(0,-.15,0,1.76,1.32,1.76,hex("CB3546"))
        part(0,.46,0,1.89,.32,1.89,hex("FF6059"))
        part(0,-.05,0,.35,1.54,1.92,gold)
        part(0,-.05,0,1.92,1.54,.35,gold)
        for _,side in {-1,1} do part(side*.34,.86,0,.78,.26,.45,gold,side*.4) end
    elseif index==4 then
        part(0,-.21,0,2,.92,1.5,hex("2660BC"))
        part(0,.52,0,2.1,.42,1.54,hex("54B6F3"))
        part(0,.24,0,2.1,.12,1.58,dark)
        for _,side in {-1,1} do part(side*.74,.04,0,.19,1.47,1.61,brass) end
        part(0,.22,.82,.46,.46,.09,gold,.7854)
        part(0,.22,.89,.16,.16,.09,mint,.7854)
    else
        local hair = index==5 and hex("833D33") or hex("48385A")
        part(0,0,0,1.31,1.22,1.19,hex("F2BD82"))
        part(0,.63,0,1.6,.24,1.47,hair)
        part(0,.85,0,1.16,.27,1.12,index==5 and coral or mint)
        part(0,-.78,0,1.9,.45,1.17,index==5 and hex("27768A") or hex("9663CE"))
        part(0,-.74,.61,.36,.36,.1,gold,.7854)
        for _,side in {-1,1} do
            part(side*.29,.07,.61,.11,.2,.09,dark)
            part(side*.15,-.26,.62,.35,.13,.12,hair,-side*.25)
        end
    end
    return m
end

local function icon(parent,x,y,d,index,id,large)
    local vp = make(parent,"ViewportFrame","Preview",x,y,d,d)
    vp.Ambient,vp.LightColor,vp.LightDirection = hex("D8D1C9"),hex("FFF1C9"),V(.45,-1,-.65)
    task.defer(function()
        if not vp:IsDescendantOf(game) then return end
        local model
        if id~=nil then
            local loading = label(vp,"Loading","…",0,0,d,d,17,gold)
            local ok,item = pcall(Atlas.item,id)
            loading:Destroy()
            if not ok then
                if vp.Parent then label(vp,"Fallback","#"..(id+1),0,0,d,d,17,gold) end
                return
            end
            if not vp.Parent then item:Destroy() return end
            item.CFrame = CFrame.identity
            model = Instance.new("Model")
            item.Parent = model
        else
            model = tool(index)
        end
        local frame,size = model:GetBoundingBox()
        local extent = math.max(size.X,size.Y,size.Z)
        local camera = Instance.new("Camera")
        camera.FieldOfView = 30
        local function look(t)
            local eye = V(math.sin(t),size.Y<extent*.42 and 1.65 or .42,math.cos(t)).Unit
            camera.CFrame = CFrame.lookAt(frame.Position+eye*extent*2.52,frame.Position)
        end
        look(.36)
        camera.Parent, vp.CurrentCamera, model.Parent = vp,camera,vp
        if large then
            vp.Active=true
            local held,previous
            local mouse,touch=Enum.UserInputType.MouseButton1,Enum.UserInputType.Touch
            local distance=math.max(extent*2.52,size.Magnitude*2.04)
            local orbit=camera.CFrame.Rotation
            local function aim()
                camera.CFrame=CF(frame.Position)*orbit*CF(0,0,distance)
            end
            aim()
            vp.InputBegan:Connect(function(input)
                if not held and (input.UserInputType==mouse or input.UserInputType==touch) then
                    held,previous=input,input.Position
                end
            end)
            local changed=Input.InputChanged:Connect(function(input)
                if not held or (input~=held and not (held.UserInputType==mouse and input.UserInputType==Enum.UserInputType.MouseMovement)) then return end
                local delta=(input.Position-previous)*(2*math.pi/math.max(1,vp.AbsoluteSize.Y))
                previous=input.Position
                orbit=orbit*rotate(-delta.Y,-delta.X,0)
                aim()
            end)
            local ended=Input.InputEnded:Connect(function(input)
                if input==held or (held and held.UserInputType==mouse and input.UserInputType==mouse) then held=nil end
            end)
            local blur=Input.WindowFocusReleased:Connect(function() held=nil end)
            vp.Destroying:Connect(function()
                changed:Disconnect()
                ended:Disconnect()
                blur:Disconnect()
            end)
        end
    end)
    return vp
end

function Store.open(gui,s,tab,request,close)
    local canShop = s.phase=="offer" or s.phase=="night"
    if not canShop then tab="stock" end
    local root = make(gui,"Frame","GuildStore",0,0,0,0)
    root.Size,root.Active,root.ZIndex = UDim2.fromScale(1,1),true,70
    root.BackgroundColor3,root.BackgroundTransparency = hex("04141D"),.25
    local pending,all,bin = false,false,0
    local draw,popup
    local function back()
        if pending then return end
        if popup then popup:Destroy() popup=nil else close() end
    end
    local function detail(name,desc,index,id,price)
        if popup or pending then return end
        local width,height = root.AbsoluteSize.X,root.AbsoluteSize.Y
        local w,h = math.min(380,width-24),math.min(415,height-58)
        local d = math.min(w-24,h-158)
        popup = make(root,"Frame","Inspect",0,0,width,height)
        popup.Active,popup.ZIndex = true,90
        popup.BackgroundTransparency,popup.BackgroundColor3 = .12,dark
        local body = make(popup,"Frame","Card",(width-w)/2,(height-h+36)/2,w,h,ink,brass)
        fade(body,jade,dark)
        label(body,"Name",name,10,5,w-20,39,23,gold)
        icon(body,(w-d)/2,45,d,index,id,true)
        label(body,"Rotate","Потяните, чтобы повернуть",8,h-127,w-16,19,13,mint)
        label(body,"Effect",desc,9,h-110,w-18,49,16,cream)
        if price then
            button(body,"Cancel","Назад",10,h-55,w*.32,44,false,back)
            local verb = index>4 and "Нанять" or "Купить"
            local submit
            submit = button(body,"Buy",verb.." за "..price.." ◆",w*.32+19,h-55,w*.68-29,44,true,function()
                if pending then return end
                pending = true
                submit.Caption.Text = "Проверяем…"
                request(index>4 and "hire" or "shop",index>4 and 0 or index)
                task.delay(5,function()
                    if not root.Parent then return end
                    pending = false
                    if submit.Parent then submit.Caption.Text = "Повторить" end
                end)
            end)
        else
            button(body,"Back","К складу",11,h-55,w-22,44,true,back)
        end
    end
    local function shelf(list,w)
        local products = table.clone(R.shop)
        products[5] = {name="Борин",desc="Разбирает обычные находки, оставляя очистку вам.",price=120,unlock=3}
        products[6] = {name="Грик",desc="Собирает и выдаёт принятые заказы.",price=240,unlock=4}
        local cols = w>=730 and 2 or 1
        local cw,ch = math.floor(w/cols)-10,144
        list.CanvasSize = px(0,math.ceil(#products/cols)*ch+6)
        for i,product in products do
            local owned = s.owned[i] or (i==5 and s.borin) or (i==6 and s.grik)
            local price = product.price
            local shortage = price+40-s.gold
            local card = make(list,"Frame","Offer"..i,4+(i-1)%cols*(cw+10),
                3+math.floor((i-1)/cols)*ch,cw,ch-9,ink,owned and mint or seam)
            fade(card,hex("214845"),ink)
            local d = math.clamp(cw*.22,62,81)
            local sample = make(card,"Frame","Tray",8,8,d,d,dark,owned and mint or brass)
            fade(sample,hex("467C74"),dark)
            icon(sample,0,0,d,i)
            label(card,"Name",product.name,d+18,5,cw-d-25,30,18,cream,true)
            label(card,"Effect",product.desc,d+18,35,cw-d-26,45,14,paper,true)
            local reason
            if owned then reason = i>4 and "В команде" or "Куплено"
            elseif i==6 and not s.borin then reason = "Нужен Борин"
            elseif i==6 and s.stage<3 then reason = "Нужен дом гильдии"
            elseif s.sent<product.unlock then reason = "Заказы   "..s.sent.." / "..product.unlock
            elseif shortage>0 then reason = "Не хватает "..shortage.." ◆" end
            local left = cw*.38
            label(card,"Price",owned and "✓" or price.." ◆",5,89,left-11,37,19,owned and mint or gold)
            local buy = button(card,"Purchase",reason or (i>4 and "Нанять" or "Купить"),
                left,83,cw-left-8,44,not reason,not reason and function()
                    detail(product.name,product.desc.."   В кассе останется "..(s.gold-price).." ◆.",i,nil,price)
                end or nil)
            if owned then buy.Caption.TextColor3 = mint end
        end
    end
    local function stock(list,w,h)
        local ids = {}
        for i,n in s.stock do
            local id = i-1
            if (bin==0 or R.bin(id)==bin) and (all or n>0) then table.insert(ids,id) end
        end
        if #ids==0 then
            label(list,"Empty",bin==0 and "Разберите первую поставку" or "Сундук пуст",0,0,w,h,18,paper)
            return
        end
        local cols = math.max(2,math.floor(w/135))
        local step,ch = math.floor(w/cols),138
        list.CanvasSize = px(0,math.ceil(#ids/cols)*ch+5)
        local icons = {}
        for k,id in ids do
            local b,known,n = R.bin(id),s.known[id+1],s.stock[id+1]
            local accent = Chests.accent(b)
            local cw,y = step-9,math.floor((k-1)/cols)*ch+3
            local card = make(list,known and "TextButton" or "Frame","Find"..id,
                (k-1)%cols*step+3,y,cw,ch-8,known and ink or dark,known and seam or jade)
            if known then
                local name = catalog.items[id][1]
                local count = make(card,"Frame","Count",cw-49,4,45,22,dark)
                count.ZIndex += 3
                label(count,"Stock","×"..n,1,0,43,22,15,n>0 and gold or paper)
                label(card,"Name",name,5,72,cw-10,32,14,cream)
                label(card,"Chest",R.binNames[b],3,106,cw-6,19,13,accent)
                table.insert(icons,{tile=card,y=y,id=id})
                card.Activated:Connect(function()
                    if card.Parent then
                        sound("paper")
                        detail(name,"Сундук "..b.."  ·  "..R.binNames[b].."\nВ наличии  ×"..n,nil,id)
                    end
                end)
            else
                label(card,"Mystery","?",0,17,cw,65,41,seam)
                label(card,"Number","#"..(id+1),0,87,cw,24,16,paper)
            end
        end
        -- Only visible rows and one neighbouring row need live 3D views.
        local function refresh()
            local top = list.CanvasPosition.Y
            for _,entry in icons do
                if entry.y>=top-ch*2 and entry.y<top+h+ch then
                    if not entry.vp then entry.vp=icon(entry.tile,(step-79)/2,4,70,nil,entry.id) end
                elseif entry.vp then entry.vp:Destroy() entry.vp=nil end
            end
        end
        list:GetPropertyChangedSignal("CanvasPosition"):Connect(refresh)
        refresh()
    end
    draw = function()
        if not root.Parent then return end
        root:ClearAllChildren()
        popup = nil
        local width,height = root.AbsoluteSize.X,root.AbsoluteSize.Y
        if width<250 or height<234 then
            button(root,"Close","Закрыть",8,48,120,44,true,back)
            return
        end
        local w,h = math.min(width-16,900),math.min(height-60,588)
        local body = make(root,"Frame","Panel",(width-w)/2,(height-h+40)/2,w,h,dark,brass)
        fade(body,hex("193E3D"),dark)
        local tw = math.min(149,(w-144)/2)
        local function switch(value) return function() tab=value draw() end end
        button(body,"Shop","Лавка",8,7,tw,44,tab=="shop",canShop and switch("shop") or nil)
        button(body,"Stock","Склад",14+tw,7,tw,44,tab=="stock",switch("stock"))
        label(body,"Balance",s.gold.." ◆",20+tw*2,8,w-80-tw*2,42,21,gold)
        local x = button(body,"Close","×",w-52,7,44,44,false,back)
        x.Caption.TextColor3 = coral
        x.Caption:FindFirstChildOfClass("UITextSizeConstraint").MaxTextSize = 30
        local top = 88
        if tab=="shop" then
            label(body,"Reserve","40 ◆ остаются на закупку и ремонт",6,54,w-12,31,15,paper)
        else
            local tw2 = math.clamp(w*.34,92,180)
            button(body,"Album",all and "К запасам" or "Альбом "..s.found.."/"..R.count,
                8,58,tw2,44,true,function() all=not all draw() end)
            local function cycle(delta) return function() bin=(bin+delta)%(#R.binNames+1) draw() end end
            button(body,"Previous","‹",tw2+14,58,44,44,false,cycle(-1))
            label(body,"Bin",R.binNames[bin] or "Все сундуки",tw2+60,58,w-tw2-114,44,16,
                bin==0 and cream or Chests.accent(bin))
            button(body,"Next","›",w-52,58,44,44,false,cycle(1))
            top = 107
        end
        local list = make(body,"ScrollingFrame","Shelves",6,top,w-12,h-top-6)
        list.Active,list.CanvasSize,list.ScrollingDirection = true,px(0,0),Enum.ScrollingDirection.Y
        list.ScrollBarThickness,list.ScrollBarImageColor3 = 4,brass
        if tab=="shop" then shelf(list,w-16) else stock(list,w-16,h-top-6) end
    end
    local scheduled=false
    local function redraw()
        if scheduled then return end
        scheduled=true
        task.defer(function()
            draw()
            scheduled=false
        end)
    end
    root:GetPropertyChangedSignal("AbsoluteSize"):Connect(redraw)
    redraw()
    Tween:Create(root,TweenInfo.new(.16),{BackgroundTransparency=.18}):Play()
    local connection = Input.InputBegan:Connect(function(input,used)
        if not used and (input.KeyCode==Enum.KeyCode.ButtonB or input.KeyCode==Enum.KeyCode.Backspace) then back() end
    end)
    root.Destroying:Connect(function() connection:Disconnect() end)
    return {destroy=function()
        connection:Disconnect()
        root:Destroy()
    end}
end
return Store
