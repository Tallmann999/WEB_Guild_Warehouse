-- Single local preview, with baked rigid-body transforms. No uploaded assets.
local Players = game:GetService("Players")
local Run = game:GetService("RunService")
local Input = game:GetService("UserInputService")
local Asset = game:GetService("AssetService")
local Encoding = game:GetService("EncodingService")
local Http = game:GetService("HttpService")
local Light = game:GetService("Lighting")
local player = Players.LocalPlayer
local rgb, V, CF = Color3.fromRGB, Vector3.new, CFrame.new
local ui = Instance.new("ScreenGui")
ui.Name = "ThornControls"
ui.ResetOnSpawn = false
ui.Parent = player:WaitForChild("PlayerGui")

local message = Instance.new("TextLabel")
message.BackgroundColor3 = rgb(15,35,38)
message.BorderSizePixel = 0
message.AnchorPoint = Vector2.new(.5,.5)
message.Size = UDim2.new(.86,0,0,84)
message.Position = UDim2.fromScale(.5,.5)
message.TextColor3 = rgb(250,229,191)
message.Font = Enum.Font.GothamMedium
message.TextWrapped = true
message.TextSize = 17
message.Text = "Торн   /   Подготовка модели…"
message.Parent = ui
Instance.new("UICorner",message).CornerRadius = UDim.new(0,12)

local function unpackFolder(folder)
    local list = folder:GetChildren()
    table.sort(list,function(a,b) return a.Name < b.Name end)
    local segments = {}
    for i,c in list do segments[i]=c.Value end
    local blob = Encoding:Base64Decode(buffer.fromstring(table.concat(segments)))
    return Encoding:DecompressBuffer(blob,Enum.CompressionAlgorithm.Zstd)
end
local function read(folder)
    return Http:JSONDecode(buffer.tostring(unpackFolder(folder)))
end
local function texture(folder)
    local pixels = unpackFolder(folder)
    local side = math.sqrt(buffer.len(pixels)/4)
    assert(side%1==0 and side<=768, "Некорректная текстура "..folder.Name)
    local image = assert(Asset:CreateEditableImage({Size=Vector2.new(side,side)}),"Не удалось создать EditableImage "..folder.Name)
    image:WritePixelsBuffer(Vector2.zero,image.Size,pixels)
    return Content.fromObject(image)
end

local function meshPart(chunk,textureContent)
    local mesh = assert(Asset:CreateEditableMesh(),"Не удалось создать EditableMesh для "..chunk.group.." / "..chunk.bone)
    local lo,hi = V(1000,1000,1000), V(-1000,-1000,-1000)
    local points,vertex,normal,tc={},{},{},{}
    for i=1,#chunk.verts,3 do
        local p=V(chunk.verts[i],chunk.verts[i+1],chunk.verts[i+2])
        lo=lo:Min(p)
        hi=hi:Max(p)
        table.insert(points,p)
    end
    local mid=(lo+hi)*.5
    for i,p in points do
        vertex[i]=mesh:AddVertex(p-mid)
        normal[i]=mesh:AddNormal()
    end
    local uv=chunk.uv
    local function uvId(i)
        local coord=Vector2.new(uv[i],1-uv[i+1])
        local id=tc[coord]
        if id==nil then
            id=mesh:AddUV(coord)
            tc[coord]=id
        end
        return id
    end
    for j,f in chunk.tri do
        local a,b,c=f[1]+1,f[2]+1,f[3]+1
        local face=mesh:AddTriangle(vertex[a],vertex[b],vertex[c])
        local i=j*6-5
        mesh:SetFaceUVs(face,{uvId(i),uvId(i+2),uvId(i+4)})
        mesh:SetFaceNormals(face,{normal[a],normal[b],normal[c]})
    end
    mesh:RemoveUnused()
    local fixed = assert(Asset:CreateEditableMeshAsync(Content.fromObject(mesh),{FixedSize=true}),"Мало памяти для "..chunk.bone)
    mesh:Destroy()
    local part = Asset:CreateMeshPartAsync(Content.fromObject(fixed),{CollisionFidelity=Enum.CollisionFidelity.Box})
    part.Size = hi-lo
    part.CFrame = CF(mid)
    part.Color = rgb(255,255,255)
    part.TextureContent = textureContent
    part.Material = Enum.Material.SmoothPlastic
    part.CanCollide=false
    part.CanTouch=false
    part.CanQuery=false
    part.Massless=true
    return part
end

local yaw, pitch, zoom = math.rad(-23.2),math.rad(7),1
local function stage()
    local function hide(char)
        local root=char:WaitForChild("HumanoidRootPart",8)
        if root then
            root.Anchored=true
            char:PivotTo(CF(0,-55,0))
        end
    end
    if player.Character then task.spawn(hide,player.Character) end
    player.CharacterAdded:Connect(hide)
    Light.Ambient=rgb(162,150,144)
    Light.OutdoorAmbient=rgb(177,169,160)
    Light.Brightness=2.2
    Light.ClockTime=13.7
    Light.GlobalShadows=true
    Light.EnvironmentDiffuseScale=.25
    Light.EnvironmentSpecularScale=.35
    local bg=Instance.new("Folder")
    bg.Name="Showroom"
    bg.Parent=workspace
    local function block(name,size,cf,color,cylinder)
        local part=Instance.new("Part")
        part.Name=name
        part.Anchored=true
        part.CanCollide=false
        part.Material=Enum.Material.SmoothPlastic
        part.CastShadow=false
        if cylinder then part.Shape=Enum.PartType.Cylinder end
        part.Size=size
        part.CFrame=cf
        part.Color=color
        part.Parent=bg
        return part
    end
    local dark=rgb(21,46,49)
    for i=0,3 do
        block("Wall",V(92,100,1),CFrame.Angles(0,i*math.pi/2,0)*CF(0,25,-44),dark)
    end
    block("Backdrop",V(94,1,94),CF(0,-28,0),dark)
    local floor=block("Floor",V(94,1,94),CF(0,-.8,0),dark)
    local function disc(n,d,h,y,c)
        return block(n,V(h,d,d),CF(0,y,0)*CFrame.Angles(0,0,math.pi/2),c,true)
    end
    disc("Base",7.5,.22,-.19,rgb(41,36,32))
    disc("Brass",7.52,.07,-.075,rgb(195,141,74))
    disc("Velvet",7.37,.04,-.02,rgb(52,85,81)).Material=Enum.Material.Fabric
    local baseVisible=true
    Run:BindToRenderStep("ThornCamera",Enum.RenderPriority.Camera.Value+10,function()
        local cam=workspace.CurrentCamera
        if cam==nil then return end
        if (pitch>=0)~=baseVisible then
            baseVisible=pitch>=0
            for _,p in bg:GetChildren() do
                if p==floor or p.Shape==Enum.PartType.Cylinder then p.Transparency=if baseVisible then 0 else 1 end
            end
        end
        cam.CameraType=Enum.CameraType.Scriptable
        cam.FieldOfView=30
        local s=cam.ViewportSize
        local range=zoom*math.max(15.8,12.9*s.Y/math.max(1,s.X))
        local focus=V(0,2.60,0)
        local from=focus+V(math.sin(yaw)*math.cos(pitch),math.sin(pitch),math.cos(yaw)*math.cos(pitch))*range
        cam.CFrame=CFrame.lookAt(from,focus)
        cam.Focus=CF(focus)
    end)
    local drag,prev
    local button=Enum.UserInputType.MouseButton1
    local touch=Enum.UserInputType.Touch
    Input.InputBegan:Connect(function(i,used)
        if not used and (i.UserInputType==button or i.UserInputType==touch) then
            drag=i
            prev=i.Position
        end
    end)
    Input.InputChanged:Connect(function(i,used)
        if i.UserInputType==Enum.UserInputType.MouseWheel and not used then
            zoom=math.clamp(zoom*math.exp(-i.Position.Z*.085),.48,1.3)
        elseif drag and (i==drag or (drag.UserInputType==button and i.UserInputType==Enum.UserInputType.MouseMovement)) then
            local delta=i.Position-prev
            prev=i.Position
            yaw-=delta.X*.008
            pitch=math.clamp(pitch+delta.Y*.005,-1.56,1.56)
        end
    end)
    Input.InputEnded:Connect(function(i)
        if i==drag or i.UserInputType==button then drag=nil end
    end)
end

-- The head has its own UV layout. Arms, trousers and torso use different flat colours.
local function baseFace()
    local image=assert(Asset:CreateEditableImage({Size=Vector2.new(256,256)}))
    local pt,dark=Vector2.new,rgb(28,20,15)
    image:DrawRectangle(Vector2.zero,image.Size,rgb(247,205,49))
    for _,x in {111,145} do
        for y=42,51 do image:DrawCircle(pt(x,y),4,dark) end
    end
    for i=-24,24 do
        image:DrawCircle(pt(128+i,84-i*i*.032),2,dark)
    end
    return Content.fromObject(image)
end

local function start()
    stage()
    local model=Instance.new("Model")
    model.Name="Thorn_R6_v2"
    local anchor=Instance.new("Part")
    anchor.Name="HumanoidRootPart"
    anchor.Size=V(2,2,1)
    anchor.CFrame=CF(0,3,0)
    anchor.Anchored=true
    anchor.Transparency=1
    anchor.CanCollide=false
    anchor.Parent=model
    model.PrimaryPart=anchor
    local textures,original={},{}
    local body,props,parts={},{},read(script.Geometry)
    for i,chunk in parts do
        message.Text="Торн   /   Сборка модели    "..i.." из "..#parts
        local base=chunk.group=="Body"
        local name=chunk.tex
        if textures[name]==nil then textures[name]=texture(script:WaitForChild(name)) end
        local obj=meshPart(chunk,textures[name])
        obj.Name=base and chunk.bone or chunk.group.." · "..chunk.bone
        obj.Parent=model
        if base then
            body[chunk.bone]=obj
            original[obj]=textures[name]
        else
            local weld=Instance.new("WeldConstraint")
            weld.Part0=assert(body[chunk.bone])
            weld.Part1=obj
            weld.Parent=obj
            props[obj]=chunk.group
        end
    end

    local joints={}
    local function connect(name,bodyName,x,y,z)
        local parent=if bodyName=="Torso" then anchor else body.Torso
        local pivot=CF(x,y,z)
        local motor=Instance.new("Motor6D")
        motor.Name=name
        motor.Part0=parent
        motor.Part1=body[bodyName]
        motor.C0=parent.CFrame:ToObjectSpace(pivot)
        motor.C1=body[bodyName].CFrame:ToObjectSpace(pivot)
        motor.Parent=parent
        joints[bodyName]={motor=motor,pivot=pivot}
    end
    connect("RootJoint","Torso",0,3,0)
    connect("Neck","Head",0,4,0)
    connect("Right Shoulder","Right Arm",-1.52,3.54,0)
    connect("Left Shoulder","Left Arm",1.52,3.54,0)
    connect("Right Hip","Right Leg",-.50,2.10,0)
    connect("Left Hip","Left Leg",.50,2.10,0)

    local humanoid=Instance.new("Humanoid")
    humanoid.RigType=Enum.HumanoidRigType.R6
    humanoid.EvaluateStateMachine=false
    humanoid.AutoRotate=false
    humanoid.DisplayDistanceType=Enum.HumanoidDisplayDistanceType.None
    humanoid.Parent=model

    local motion=read(script.Motion)
    local idle=read(script.Idle)
    for _,sequence in {motion,idle} do
    for _,frame in sequence do
        local inv=CF(table.unpack(frame.Torso)):Inverse()
        for bone,joint in joints do
            local delta=CF(table.unpack(frame[bone]))
            if bone~="Torso" then delta=inv*delta end
            frame[bone]=joint.pivot:Inverse()*delta*joint.pivot
        end
    end

    end
    local yellowFace=baseFace()
    local baseColors={Torso=rgb(16,105,171),["Left Leg"]=rgb(168,193,71),["Right Leg"]=rgb(168,193,71)}
    local state={Walk=true,Base=false,Wolf=true,Bag=true,Belt=true,Cape=true,Hair=true,Play=true}
    local layers={"Wolf","Bag","Belt","Cape","Hair"}
    local time=0
    local function animate(dt)
        local seq=if state.Walk then motion else idle
        time=(time+(if state.Play then dt*30 else 0))%(#seq-1)
        local startIndex=math.floor(time)+1
        local alpha=time%1
        local first,last=seq[startIndex],seq[startIndex+1]
        for name,joint in joints do
            local transform=first[name]:Lerp(last[name],alpha)
            if name=="Right Arm" and not state.Bag and not string.find(model.Name,'Gaston') then
                transform=CFrame.Angles(math.rad(4),0,math.rad(-5))
            elseif name=="Left Arm" and not state.Bag and string.find(model.Name,'Bran') then
                transform=CFrame.identity
            end
            joint.motor.Transform=transform
        end
    end
    animate(0)
    model.Parent=workspace
    Run.PreSimulation:Connect(animate)

    local row=Instance.new("Frame")
    row.BackgroundTransparency=1
    row.AnchorPoint=Vector2.new(.5,1)
    row.Position=UDim2.new(.5,0,1,-14)
    local maximum=Instance.new("UISizeConstraint")
    maximum.MaxSize=Vector2.new(1010,126)
    maximum.Parent=row
    local buttons={}
    local function anyLayer()
        for _,k in layers do if state[k] then return true end end
        return false
    end
    local function refresh()
        for name,part in body do
            if state.Base then
                part.TextureContent=if name=="Head" then yellowFace else Content.none
                part.Color=if name=="Head" then rgb(255,255,255) else (baseColors[name] or rgb(247,205,49))
            else
                part.TextureContent=original[part]
                part.Color=rgb(255,255,255)
            end
        end
        for part,group in props do
            part.Transparency=if state[group] then 0 else 1
        end
        for key,b in buttons do
            local on=if key=="Details" then anyLayer() else state[key]
            if key=="Base" then b.Text=if on then "Торн" else "Жёлтый" end
            if key=="Play" then b.Text=if on then "Пауза" else "Движение" end
            if key=="Details" then b.Text=if on then "Снять всё" else "Надеть всё" end
            b.BackgroundColor3=if on and key~="Details" then rgb(246,207,138) else rgb(17,43,47)
            b.TextColor3=if on and key~="Details" then rgb(39,29,25) else rgb(247,227,191)
        end
    end
    local options={{"Base","Жёлтый"},{"Wolf","@@Wolf@@"},{"Bag","@@Bag@@"},{"Cape","@@Cape@@"},{"Belt","@@Belt@@"},{"Hair","@@Hair@@"},{"Details","Снять всё"},{"Play","Пауза"},{"Walk","Ходьба"}}
    for _,entry in options do
        local key=entry[1]
        local b=Instance.new("TextButton")
        b.Name=key
        b.Text=entry[2]
        b.Font=Enum.Font.GothamMedium
        b.TextScaled=true
        b.BorderSizePixel=0
        local fontSize=Instance.new("UITextSizeConstraint")
        fontSize.MaxTextSize=15
        fontSize.Parent=b
        local pad=Instance.new("UIPadding")
        pad.PaddingLeft=UDim.new(.055,0)
        pad.PaddingRight=UDim.new(.055,0)
        pad.Parent=b
        Instance.new("UICorner",b).CornerRadius=UDim.new(0,9)
        local line=Instance.new("UIStroke")
        line.Color=rgb(162,134,92)
        line.ApplyStrokeMode=Enum.ApplyStrokeMode.Border
        line.Parent=b
        buttons[key]=b
        b.Parent=row
        b.Activated:Connect(function()
            if key=="Details" then
                local value=not anyLayer()
                for _,k in layers do state[k]=value end
            else
                state[key]=not state[key]
            end
            refresh()
        end)
    end
    local function layout()
        local cols=if ui.AbsoluteSize.X<735 then 3 else 9
        local rows=#options/cols
        row.Size=UDim2.new(.96,0,0,rows*42)
        for i,entry in options do
            local b=buttons[entry[1]]
            b.Size=UDim2.new(1/cols,-6,0,36)
            b.Position=UDim2.new((i-1)%cols/cols,3,0,math.floor((i-1)/cols)*42+3)
        end
    end
    ui:GetPropertyChangedSignal("AbsoluteSize"):Connect(layout)
    layout()
    refresh()
    message:Destroy()
    print("Thorn R6 ready",#parts,#motion-1)
end

local ok,why=xpcall(start,debug.traceback)
if not ok then
    warn(why)
    message.Text="Не удалось собрать модель. Подробности в окне Output.\n"..string.sub(tostring(why),1,145)
end
