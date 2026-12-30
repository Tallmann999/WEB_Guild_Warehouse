-- The same textured find stays under the mud and on the inspection turntable.
local Run = game:GetService("RunService")
local Input = game:GetService("UserInputService")
local Tween = game:GetService("TweenService")
local Atlas = require(script.Parent:WaitForChild("Atlas"))
local Clean = {}
Clean.__index = Clean

local V, CF, rot = Vector3.new, CFrame.new, CFrame.Angles
local rgb, px = Color3.fromHex, UDim2.fromOffset
local mint, brass, ink = "83F3CD", "F2C577", "0F2B2C"
local cameraZ, fov = 12, 35
local function make(class, parent, props)
    local node = Instance.new(class)
    for key, value in props do node[key] = value end
    node.Parent = parent
    return node
end
local function panel(parent, name, x, y, w, h, color, radius, z)
    local node = make("Frame", parent, {
        Name=name, Size=px(w,h), Position=px(x,y), BackgroundColor3=rgb(color),
        BorderSizePixel=0, ZIndex=z
    })
    make("UICorner", node, {CornerRadius=UDim.new(0,radius)})
    return node
end
local function caption(parent, name, text, y, size, color)
    return make("TextLabel", parent, {
        Name=name, Size=px(560,38), Position=px(10,y), BackgroundTransparency=1,
        Text=text, TextColor3=rgb(color), TextSize=size, Font=Enum.Font.GothamBold, ZIndex=55
    })
end
local function part(parent, name, color, size, pose, shape)
    return make("Part", parent, {
        Name=name, Color=rgb(color), Size=size, CFrame=pose, Shape=shape or Enum.PartType.Block,
        Material=Enum.Material.SmoothPlastic, Anchored=true, CanCollide=false, CanTouch=false,
        CanQuery=false, CastShadow=false
    })
end

local function display(view,id)
    local item=Atlas.item(id)
    -- With camera Z=12 the bounding sphere projects to <2.32 at the mud
    -- plane (Z=1), safely inside the 2.47 apothem for every orientation.
    local size=item.Size
    local yaw=size.Z>size.X and -1.25 or -.36
    local pitch=size.Y<math.min(size.X,size.Z) and .95 or .27
    item.Size=size*(6.16/size.Magnitude)
    item.CFrame=CF(0,0,-3)*rot(pitch,yaw,-.14)
    item.Transparency=1
    item.Parent=view
    return item
end

local function buildBrush(view)
    local brush = make("Model",view,{Name="Brush"})
    local pivot = part(brush,"Contact",ink,V(.03,.03,.03),CFrame.identity)
    pivot.Transparency=1
    brush.PrimaryPart=pivot
    -- The bristle tips are the cursor hotspot. The grip angles out of the way.
    for j=-4,4 do
        part(brush,"Bristle",j%2==0 and "EECA86" or "D99955",V(.087,.38,.16),
            CF(.087*j,-.015+.012*math.abs(j),0)*rot(0,0,.035*j))
    end
    part(brush,"Grip","733E29",V(.26,1.56,.23),CF(0,-1.06,0))
    part(brush,"Lacquer","276D65",V(.29,.77,.26),CF(0,-1.27,0))
    part(brush,"Cap",brass,V(.32,.14,.29),CF(0,-1.79,0))
    part(brush,"Neck","A86637",V(.48,.16,.22),CF(0,-.47,0))
    local band=part(brush,"Ferrule",brass,V(.78,.28,.23),CF(0,-.28,0))
    part(brush,"Stud",ink,V(.12,.12,.08),CF(0,-.28,.13)*rot(0,0,math.pi/4))
    return brush,band
end

local function crust(view, i, random)
    local angle = (1-i)*math.pi/3
    local sector = rot(0,0,angle)*CF(0,0,1)
    local pose = sector*CF(0,1.39,0)
    local zone = {parts={}, progress=0, center=pose.Position}
    local soils={"755039","896247","A37347","604332","BC915D"}
    local function add(color,size,frame)
        local piece = part(view,"Clay"..i,color,size,frame)
        table.insert(zone.parts,{node=piece,size=size})
    end
    -- Paired right triangles form one contiguous sixth of the underlying
    -- clay. Small overlaps cover the centre even at low render resolution.
    for _,side in {-1,1} do
        local size=V(.25,1.54,2.57)
        local frame=CFrame.fromMatrix(V(side*.74,1.19,i*.005),V(0,0,side),V(side,0,0),V(0,1,0))
        local piece=make("WedgePart",view,{
            Name="Mud"..i,Anchored=true,CanCollide=false,CanQuery=false,CanTouch=false,
            Size=size,CFrame=sector*frame,Color=rgb(soils[1+i%2]),Material=Enum.Material.Slate
        })
        table.insert(zone.parts,{node=piece,size=size})
    end
    for row=1,4 do
        local radius=.54*row
        for col=1,row do
            local x=(col-(row+1)*.5)*.62+random:NextNumber(-.11,.11)
            local span=random:NextNumber(.61,.9)
            add(soils[random:NextInteger(1,4)],V(span,span*.95,.36),
                sector*CF(x,radius,.16+random:NextNumber(0,.18))*rot(.23,-.21,random:NextNumber(-.6,.6)))
        end
    end
    -- Twigs, dry leaves and pebbles break up the outer edge.
    add("52362D",V(.13,1.09,.12),pose*CF(.28,.65,.53)*rot(.12,.2,.7+i))
    add(i%2==0 and "B6853D" or "758049",V(.26,.55,.09),pose*CF(.19,.57,.6)*rot(.1,.35,i))
    for j=1,8 do
        local s=random:NextNumber(.09,.24)
        add(soils[random:NextInteger(3,5)],V(s,s*.78,s*.7),
            pose*CF(random:NextNumber(-.52,.52),random:NextNumber(-.85,.94),.51)*rot(.4,.1,j))
    end
    return zone
end

local function crumbs(self, p, count)
    local rng=self.rng
    for j=1,count do
        local s=rng:NextNumber(.07,.16)
        local chip=part(self.view,"Dust",j%3==0 and mint or "D8AC71",V(s,s,s),CF(p.X,p.Y,1.72))
        local dst=chip.CFrame*CF(rng:NextNumber(-.86,.86),rng:NextNumber(-.28,.91),.24)
        Tween:Create(chip,TweenInfo.new(.3,Enum.EasingStyle.Quad,Enum.EasingDirection.Out),
            {CFrame=dst*rot(.5,1.2,.25),Transparency=1,Size=V(.02,.02,.02)}):Play()
        game:GetService("Debris"):AddItem(chip,.32)
    end
end

function Clean:update(mask, brush)
    if self.dead or self.inspecting then return end
    self.upgraded=brush
    self.band.Color=rgb(brush and mint or brass)
    local done=0
    for i,zone in self.zones do
        if bit32.btest(mask,bit32.lshift(1,i-1)) then
            done+=1
            if not zone.clean then
                zone.clean=true
                if self.pending==i then self.pending=nil end
                for _,p in zone.parts do p.node:Destroy() end
                table.clear(zone.parts)
                zone.fill.Size=UDim2.fromScale(1,1)
                zone.fill.BackgroundColor3=rgb(mint)
                self.item.Transparency=0
                if self.started then
                    crumbs(self,zone.center,8)
                    self.sound("glint",.82+done*.066)
                end
            end
        end
    end
    self.title.Text=(brush and "Мягкая щётка" or "Очистка находки").."    ·    "..done.." / 6"
    self.complete=done==6
    self.started=true
end

function Clean:_frame(dt)
    if self.inspecting or self.dead then return end
    local now=time()
    local size=self.view.AbsoluteSize
    if size.Y<=0 then return end
    local point=self.point
    local pos=V(2,-1.55,0)
    if point then
        local xy=(point-self.view.AbsolutePosition-size*.5)/size.Y
        pos=V(xy.X,-xy.Y,0)*(2*(cameraZ-1)*math.tan(math.rad(fov*.5)))
    end
    local speed=(pos-self.previous).Magnitude
    self.previous=pos
    local nearest,dist=nil,1.65
    for i,zone in self.zones do
        local d=(pos+V(0,0,1)-zone.center).Magnitude
        if d<dist then nearest=i dist=d end
    end
    -- Clean sectors still own their space. A stationary finger only scrubs one patch.
    if nearest and (self.zones[nearest].clean or self.zones[nearest].progress>=1) then nearest=nil end
    local rubbing=self.held and nearest
    local wiggle=rubbing and math.sin(now*33) or 0
    self.brush:PivotTo(CF(pos.X*.92+wiggle*.11,pos.Y*.92,1.85)*rot(0,0,.74+wiggle*.12))
    if rubbing then
        local zone=self.zones[nearest]
        self.item.Transparency=0
        -- Motion is faster; holding still also works for small touch targets.
        local delta=math.min(dt,.07)*1.62+math.min(speed,dt*11)*.19
        zone.progress=math.min(1,zone.progress+delta*(self.upgraded and 1.85 or 1))
        local t=zone.progress
        zone.fill.Size=UDim2.fromScale(t,1)
        for j,p in zone.parts do
            local f=math.clamp(1-t*(j<=2 and .85 or 1.4),.15,1)
            p.node.Size=p.size*f
            p.node.Transparency=.65*t*t
        end
        if now>=self.puff then
            self.puff=now+.088
            crumbs(self,pos,2)
        end
        if now>=self.foley then
            self.foley=now+.39
            self.sound("paper",self.upgraded and 1.24 or .97)
        end
    end
    if now<self.nextSend then return end
    if self.pending and now-self.sentAt<1.6 then return end
    for i,zone in self.zones do
        if not zone.clean and zone.progress>=1 and (not self.pending or self.pending==i) then
            self.pending=i
            self.sentAt=now
            self.nextSend=now+.14
            if self.onStroke(i)==false then self.pending=nil end
            break
        end
    end
end

function Clean.new(gui,onStroke,sound,id)
    local self=setmetatable({
        onStroke=onStroke,sound=sound,rng=Random.new(713+id),zones={},connections={},
        previous=V(0,0,0),nextSend=0,puff=0,foley=0
    },Clean)
    local root=make("Frame",gui,{
        Name="Restoration",Size=UDim2.fromScale(1,1),ZIndex=50,Active=true,
        BackgroundColor3=rgb("050F15"),BackgroundTransparency=.34,BorderSizePixel=0
    })
    self.root=root
    local card=panel(root,"WorkMat",0,0,580,528,ink,28,51)
    self.card=card
    card.AnchorPoint=Vector2.new(.5,.5)
    card.Position=UDim2.fromScale(.5,.5)
    local scale=make("UIScale",card,{})
    local function resize()
        local size=root.AbsoluteSize
        scale.Scale=math.clamp(math.min((size.X-18)/580,(size.Y-16)/528),.2,1.5)
    end
    resize()
    root:GetPropertyChangedSignal("AbsoluteSize"):Connect(resize)
    make("UIStroke",card,{Thickness=2,Color=rgb(brass)})
    make("UIGradient",card,{Rotation=90,Color=ColorSequence.new(rgb("FFFFFF"),rgb("97B9B7"))})
    self.title=caption(card,"Progress","",8,26,brass)
    self.hint=caption(card,"Hint","Трите грязь или удерживайте щётку на пятне",477,21,"FFF3D6")
    local back=panel(card,"Velvet",10,46,560,404,"FFFFFF",21,52)
    make("UIGradient",back,{Rotation=80,Color=ColorSequence.new({
        ColorSequenceKeypoint.new(0,rgb("132337")),ColorSequenceKeypoint.new(.55,rgb("326861")),
        ColorSequenceKeypoint.new(1,rgb("0D2532"))
    })})
    local view=make("ViewportFrame",card,{
        Name="Find",Position=px(10,46),Size=px(560,404),BackgroundTransparency=1,
        Ambient=rgb("A19EAA"),LightColor=rgb("FFE2B8"),LightDirection=V(.5,-.74,-.62),
        Active=true,ZIndex=53
    })
    view.CurrentCamera=make("Camera",view,{CFrame=CF(0,0,cameraZ),FieldOfView=fov})
    self.view=view
    self.item=display(view,id)
    self.brush,self.band=buildBrush(view)
    for i=1,6 do
        local zone=crust(view,i,self.rng)
        local track=panel(card,"Area"..i,66+(i-1)*76,456,68,10,"375859",5,54)
        zone.fill=panel(track,"Polish",0,0,0,10,brass,5,55)
        self.zones[i]=zone
    end
    local function aim(input)
        -- InputObject.Position and AbsolutePosition share the top-bar inset.
        -- Using GetMouseLocation here would shift the brush below the pointer.
        local point=Vector2.new(input.Position.X,input.Position.Y)
        if self.inspecting and self.held and self.point then
            local delta=(point-self.point)*(2*math.pi/math.max(1,view.AbsoluteSize.Y))
            local cf=self.item.CFrame
            self.item.CFrame=CF(cf.Position)*rot(delta.Y,delta.X,0)*cf.Rotation
        end
        self.point=point
    end
    local touch,mouse=Enum.UserInputType.Touch,Enum.UserInputType.MouseButton1
    view.InputBegan:Connect(function(input)
        if not self.held and (input.UserInputType==touch or input.UserInputType==mouse) then
            self.held=input
            self.point=nil
            aim(input)
        end
    end)
    local function watch(signal,fn)
        table.insert(self.connections,signal:Connect(fn))
    end
    watch(Input.InputChanged,function(input)
        if input==self.held or (input.UserInputType==Enum.UserInputType.MouseMovement
            and (not self.held or self.held.UserInputType==mouse)) then aim(input) end
    end)
    local function release()
        self.held=nil
        self.point=nil
    end
    watch(Input.InputEnded,function(input)
        if input==self.held or (self.held and self.held.UserInputType==mouse and input.UserInputType==mouse) then release() end
    end)
    watch(Input.WindowFocusReleased,release)
    watch(Run.RenderStepped,function(dt) self:_frame(dt) end)
    root.Destroying:Connect(function() self:destroy(true) end)
    return self
end

function Clean:inspect(name,isNew,onDone)
    if self.dead or self.inspecting or not self.complete then return end
    self.inspecting=true
    self.held=nil
    self.point=nil
    self.brush:Destroy()
    for _,zone in self.zones do zone.fill.Parent:Destroy() end
    self.title.Text=name
    self.title.TextScaled=true
    make("UITextSizeConstraint",self.title,{MaxTextSize=28,MinTextSize=13})
    self.hint.Text=isNew and "Новая находка  ·  +1 в коллекцию  ·  +12 ◆" or "Находка очищена"
    self.hint.TextColor3=rgb(isNew and mint or brass)
    self.view.Size=px(560,369)
    self.hint.Position=px(10,411)
    self.hint.ZIndex=56
    -- Keep the whole bounding sphere in frame through unrestricted rotations.
    local zoom=8.05/self.item.Size.Magnitude
    Tween:Create(self.item,TweenInfo.new(.3,Enum.EasingStyle.Quad,Enum.EasingDirection.Out),
        {Size=self.item.Size*zoom}):Play()
    local tip=caption(self.card,"Rotate","Вращайте предмет\nмышью или пальцем",453,20,"FFF3D6")
    tip.Size=px(285,64)
    local button=make("TextButton",self.card,{
        Name="Store",Size=px(264,64),Position=px(300,455),BackgroundColor3=rgb(brass),
        Text="В сундук",Font=Enum.Font.GothamBold,TextColor3=rgb(ink),TextSize=26,
        BorderSizePixel=0,ZIndex=56
    })
    make("UICorner",button,{CornerRadius=UDim.new(0,16)})
    button.Activated:Connect(function()
        if self.dead or self.sending then return end
        self.sending=true
        if onDone()==false then self.sending=false end
    end)
end

function Clean:destroy(fromRoot)
    if self.dead then return end
    self.dead=true
    for _,conn in self.connections do conn:Disconnect() end
    table.clear(self.connections)
    if not fromRoot then self.root:Destroy() end
end

return Clean
