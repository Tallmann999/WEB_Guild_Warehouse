-- Local, decorative geometry only. Rules and the server own the inventory.
local Run = game:GetService("RunService")
local Tween = game:GetService("TweenService")
local Rules = require(script.Parent:WaitForChild("Rules"))
local Atlas = require(script.Parent:WaitForChild("Atlas"))
local V, CF, rot, hex = Vector3.new, CFrame.new, CFrame.Angles, Color3.fromHex
local scale = UDim2.fromScale
local Metal, Wood = Enum.Material.Metal, Enum.Material.Wood
local accents = {"F87C6B","FFBF49","A7D956","65B8FE","44D7BB","FFE9BD","FC88BF","B18AFC"}
local brass = {hex("D59B55"), hex("EDB961"), hex("FFD883")}
local timber = {hex("A16442"), hex("AC6340"), hex("834938")}
local deep, shadow = hex("12343B"), hex("39202A")
local Chests = {}
Chests.__index = Chests

function Chests.accent(i) return hex(accents[i]) end

local function make(class, parent, props)
    local o = Instance.new(class)
    for k,v in props do o[k] = v end
    o.Parent = parent
    return o
end

-- The tablet faces up towards the player, with a matching enamel counter.
local function plaque(board, name, tint)
    local gui = make("SurfaceGui", board, {
        Face=Enum.NormalId.Back, SizingMode=Enum.SurfaceGuiSizingMode.PixelsPerStud,
        PixelsPerStud=155, LightInfluence=0, MaxDistance=25,
    })
    local function text(value, x, width, color)
        return make("TextLabel", gui, {
            AnchorPoint=Vector2.new(.5,.5), Position=scale(x,.5), Size=scale(width,.82),
            Font=Enum.Font.GothamBold, TextScaled=true, Text=value, TextColor3=color,
            BackgroundTransparency=1, BorderSizePixel=0,
        })
    end
    text(name,.395,.735,hex("FFF8E0"))
    local count = text("0",.88,.188,deep)
    count.BackgroundColor3, count.BackgroundTransparency = tint, 0
    make("UICorner",count,{CornerRadius=UDim.new(.34,0)})
    return count
end

-- Local +Z points out of the rack. The lower shelf leaves 2.26 studs
-- vertically, so the lid's front edge must stay within 1.33 of its axle.
local hinge = CF(0,.91,-.595)
local travel = .68
local function build(parent, origin, stage, i, wood)
    local x = 14.37
    local y = i<=4 and 5.85 or 3.35
    local z = -17.4 + (i-1)%4 * 2.6
    local base = CF(origin + V(x,y,z)) * rot(0,-math.pi/2,0)
    local model = make("Model",parent,{Name="Bin"..i})
    local lid = make("Model",model,{Name="Lid"})
    local gold, oak, tint = brass[stage], timber[stage], Chests.accent(i)
    local enamel = tint:Lerp(deep,stage==1 and .39 or .23)
    local function block(group, name, localFrame, size, color, material)
        local part = make("Part",group,{
            Name=name, Size=size, CFrame=base*localFrame, Anchored=true, CanCollide=false,
            CanTouch=false, CanQuery=false, CastShadow=false, Color=color,
            Material=material or Enum.Material.SmoothPlastic,
        })
        if material==Wood and wood then wood(part) end
        return part
    end
    local function fixed(...) return block(model,...) end
    local function top(...) return block(lid,...) end
    local anchor = fixed("Target",CF(0,.7,.27),V(.05,.05,.05),deep)
    anchor.Transparency = 1
    fixed("Lining",CF(0,.085,0),V(2.26,.17,1.18),shadow,Enum.Material.Fabric)
    for _,side in {-1,1} do
        fixed("Stave",CF(0,.45,.54*side),V(2.19,.79,.095),oak,Wood)
        fixed("Side",CF(1.075*side,.45,0),V(.115,.79,1.17),oak,Wood)
        fixed("Lip",CF(0,.862,.55*side),V(2.28,.071,.11),gold,Metal)
        fixed("Return",CF(1.08*side,.862,0),V(.11,.071,1.02),gold,Metal)
        fixed("Binding",CF(.93*side,.455,.6),V(.145,.85,.071),gold,Metal)
        fixed("Foot",CF(.93*side,.088,0),V(.27,.165,1.27),gold,Metal)
        fixed("Stud",CF(.93*side,.675,.645),V(.082,.082,.048),shadow).Shape=Enum.PartType.Ball
        fixed("Hinge",CF(.87*side,.9,-.6),V(.35,.113,.113),gold,Metal).Shape=Enum.PartType.Cylinder
    end
    -- Three bevels share the same hinge. Their straps continue onto the box.
    top("Seal",CF(0,.984,0),V(2.26,.134,1.2),enamel)
    top("Vault",CF(0,1.136,0),V(2.24,.177,.876),oak,Wood)
    for _,side in {-1,1} do
        local bevel = CF(0,1.137,.465*side)*rot(.7*side,0,0)
        top("Bevel",bevel,V(2.26,.141,.405),enamel,Enum.Material.Leather)
        for _,k in {-1,1} do
            top("Band",bevel*CF(.93*k,0,0),V(.151,.178,.421),gold,Metal)
        end
        top("Brow",CF(.93*side,1.101,0),V(.149,.319,.674),gold,Metal)
    end
    top("Crown",CF(0,1.23,0),V(2.26,.051,.664),oak,Wood)
    if stage>=2 then
        for _,side in {-1,1} do
            top("Inlay",CF(0,1.264,.256*side),V(1.73,.022,.035),gold,Metal)
        end
    end
    if stage==3 then
        top("Crest",CF(0,1.276,0)*rot(0,math.pi/4,0),V(.376,.04,.376),gold,Metal)
        top("Opal",CF(0,1.301,0)*rot(0,math.pi/4,0),V(.242,.052,.242),tint,Enum.Material.Neon)
    end
    local medallion=CF(0,.716,.662)*rot(0,0,math.pi/4)
    fixed("Clasp",medallion,V(.442,.442,.105),gold,Metal)
    fixed("Socket",medallion*CF(0,0,.065),V(.348,.348,.052),deep)
    local gem=fixed("Jewel",medallion*CF(0,0,.119),V(.209,.209,.091),tint,Enum.Material.Neon)
    local tablet=CF(0,.202,.7)*rot(-.39,0,0)
    fixed("Frame",tablet,V(2.34,.484,.086),gold,Metal)
    local plate=fixed("Plaque",tablet*CF(0,0,.053),V(2.277,.425,.049),deep)
    local number=plaque(plate, Rules.binNames[i], tint)
    local shine=make("Highlight",model,{
        Adornee=model, Enabled=false, DepthMode=Enum.HighlightDepthMode.Occluded,
        OutlineColor=tint, OutlineTransparency=.06, FillColor=tint, FillTransparency=.86,
    })
    local flare=make("Attachment",anchor,{Position=V(0,.29,-.19)})
    local light=make("PointLight",flare,{Brightness=0,Color=tint,Range=3.1})
    local sparks=make("ParticleEmitter",flare,{
        Texture="rbxasset://textures/particles/sparkles_main.dds", Rate=0,
        Color=ColorSequence.new(tint,hex("FFF4CA")), LightEmission=.9,
        Speed=NumberRange.new(2.5,4.1), SpreadAngle=Vector2.new(57,57),
        Lifetime=NumberRange.new(.21,.46), Acceleration=V(0,-6,0),
        Size=NumberSequence.new(.24,0), RotSpeed=NumberRange.new(-95,95),
    })
    model.WorldPivot=base
    lid.WorldPivot=base*hinge
    return {
        dock=CF(origin+V(10.44,3.126,-11.72))*rot(0,-math.pi/2,0), base=base, model=model, lid=lid, anchor=anchor, gem=gem, number=number, shine=shine,
        light=light, sparks=sparks, amount=0, opened=false,
    }
end

function Chests.new(kit, origin, stage, wood)
    local group=make("Folder",kit,{Name="Chests"})
    local self=setmetatable({group=group,kit=kit},Chests)
    for i=1,8 do self[i]=build(group,origin,stage,i,wood) end
    return self
end
function Chests:enamel()
    for _,p in self.group:GetDescendants() do
        if p:IsA("BasePart") and (p.Name=="Stave" or p.Name=="Side" or p.Name=="Vault" or p.Name=="Crown") then
            p.Material=Enum.Material.SmoothPlastic
            p.Color=hex(p.Name=="Vault" and "4187C9" or "23538B")
        end
    end
end
function Chests:part(i) return self[i].anchor end
function Chests:target(i)
    local b=self[i]
    return b.docked and b.dock*V(0,.73,0) or b.base*V(0,.62,travel+.075)
end

function Chests:contents(i,stock,need)
    local b=self[i]
    local old=b.model:FindFirstChild("Contents")
    if old then old:Destroy() end
    if not stock then return end
    local group=make("Folder",b.model,{Name="Contents"})
    local ids={}
    for k,n in stock do
        if n>0 and Rules.bin(k-1)==i then
            table.insert(ids,table.find(need,k-1) and 1 or #ids+1,k-1)
        end
    end
    for j=1,math.min(3,#ids) do
        task.spawn(function()
            local item=Atlas.item(ids[j])
            if not group.Parent then item:Destroy() return end
            item.Size*=.63/math.max(item.Size.X,item.Size.Y,item.Size.Z)
            item.CFrame=b.model:GetPivot()*CF((j-(math.min(3,#ids)+1)/2)*.65,.71,0)*rot(-.36,.27*(j-2),.12)
            item.Name="Item"..ids[j]
            item.Parent=group
        end)
    end
end
function Chests:glow(i,on) self[i].shine.Enabled=on end
function Chests:visible(on) self.group.Parent=on and self.kit or nil end

function Chests:open(i,on,dock)
    local b=self[i]
    dock=on and dock==true
    if b.opened==on and b.docked==dock then return end
    local moving=b.docked or dock
    local src=b.model:GetPivot()
    b.opened=on
    b.docked=dock
    if not on then self:contents(i) end
    if b.animation then b.animation:Disconnect() end
    local start, from, goal=time(),b.amount,on and 1 or 0
    if on then b.sparks:Emit(5) end
    b.animation=Run.PreRender:Connect(function()
        local t=math.clamp((time()-start)/(moving and (on and .43 or .32) or on and .28 or .25),0,1)
        if b.model.Parent then
            local f=Tween:GetValue(t,Enum.EasingStyle.Sine,Enum.EasingDirection.InOut)
            local a=from+(goal-from)*f
            b.amount=a
            local pose=b.base*CF(0,0,travel*(1-(1-a)^2))
            if moving then
                local dst=dock and b.dock or b.base
                pose=src:Lerp(dst,f)+V(-.34,.34,dock and .26 or -.26)*math.sin(f*math.pi)
            end
            local angle=math.rad(a*89+math.sin(a*math.pi)*7)
            b.model:PivotTo(pose)
            b.lid:PivotTo(pose*hinge*rot(-angle,0,0))
            b.light.Brightness=.57*a
        end
        if t>=1 or not b.model.Parent then
            b.animation:Disconnect()
            b.animation=nil
        end
    end)
end

function Chests:burst(i)
    local b=self[i]
    b.sparks:Emit(15)
    b.number.Rotation=-12
    Tween:Create(b.number,TweenInfo.new(.3,Enum.EasingStyle.Back),{Rotation=0}):Play()
end

-- Use the real mesh as a tiny sample in the lock. A load can yield across
-- a restock or a complete shop change, so never attach an obsolete clone.
local function sample(b,id)
    if b.itemId==id then return end
    b.itemId=id
    if b.icon then b.icon:Destroy() b.icon=nil end
    b.gem.Transparency=0
    if not id then return end
    task.spawn(function()
        local ok,icon=pcall(Atlas.item,id)
        if not ok then
            if b.itemId==id then b.itemId=nil end
            warn("Chest sample",id,icon)
            return
        end
        if b.itemId~=id or b.icon or not b.model.Parent then icon:Destroy() return end
        icon.Size*=.425/math.max(icon.Size.X,icon.Size.Y,icon.Size.Z)
        icon.CFrame=b.anchor.CFrame*CF(0,.055,.601)*rot(-.47,.15,0)
        icon.CastShadow=false
        icon.Name="Sample"
        icon.Parent=b.model
        b.icon=icon
        b.gem.Transparency=1
    end)
end
function Chests:stock(stock, need)
    local counts,items=table.create(8,0),{}
    for idx,n in stock do
        if n>0 then
            local id=idx-1
            local bin=Rules.bin(id)
            counts[bin]+=n
            if not items[bin] or (need and table.find(need,id)) then items[bin]=id end
        end
    end
    for i=1,8 do
        self[i].number.Text=tostring(counts[i])
        sample(self[i],items[i])
    end
end
function Chests:destroy()
    for i=1,8 do
        local b=self[i]
        if b.animation then b.animation:Disconnect() b.animation=nil end
    end
    self.group:Destroy()
end
return Chests
