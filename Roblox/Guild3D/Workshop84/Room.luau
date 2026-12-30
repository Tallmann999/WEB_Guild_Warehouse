-- Local fittings for the three houses. All dimensions below are relative
-- to the floor at the centre of the doorway, not world-space heights.
local Lighting = game:GetService("Lighting")
local Tween = game:GetService("TweenService")
local V, CF, rot, hex = Vector3.new, CFrame.new, CFrame.Angles, Color3.fromHex
local metal, oak, cloth = Enum.Material.Metal, Enum.Material.Wood, Enum.Material.Fabric
local jewel = hex("89F5CF")
local dark = hex("133537")
local Room = {}
Room.__index = Room

local function makePart(self,name,frame,size,color,material)
    local part = Instance.new("Part")
    part.Name = name
    part.Anchored,part.CanTouch,part.CanCollide,part.CanQuery = true,false,false,false
    part.Material = material or Enum.Material.SmoothPlastic
    part.CastShadow = false
    part.Color,part.Size,part.CFrame = color,size,frame+self.origin
    part.Parent = self.group
    return part
end

local function lamp(self,frame,radius,day,night)
    local function fit(name,y,span,h,tint,material)
        return makePart(self,name,frame*CF(0,y,0),V(span,h,span),tint,material)
    end
    fit("Socket",-.48,.74,.15,self.wood,oak)
    fit("Foot",-.36,.59,.12,self.gold,metal)
    fit("Cap",.36,.63,.1,self.gold,metal)
    fit("Finial",.47,.26,.18,self.gold,metal)
    local glass = fit("Honey glass",0,.45,.62,hex("FFDEA2"),Enum.Material.Neon)
    for _,x in {-1,1} do
        for _,z in {-1,1} do
            makePart(self,"Cage",frame*CF(.23*x,0,.23*z),V(.06,.68,.06),self.gold,metal)
        end
    end
    local point = Instance.new("PointLight")
    point.Color,point.Brightness,point.Range = hex("FFCA8D"),day,radius
    point.Parent = glass
    table.insert(self.lights,{point,day,night})
end

-- Measured top of old cloth 3.0955, shadow discs 3.104, loot 3.13.
-- The felt replaces the high-contrast print without clipping the shadows.
local function bench(self)
    local felt = self.stage==1 and hex("205054") or hex("185053")
    local edge = hex("54817A")
    local function line(name,x,z,w,d,c,y)
        return makePart(self,name,CF(x,y or 3.096,z),V(w,.018,d),c)
    end
    makePart(self,"Cut felt",CF(11.25,3.073,-13.5),V(4.12,.055,10.62),felt,cloth)
    for _,sign in {-1,1} do
        line("Piping",11.25+sign*2,-13.5,.04,10.48,self.gold)
        line("Piping",11.25,-13.5+sign*5.24,4.04,.04,self.gold)
    end
    -- Leave the cloth clear for a pile, with small gilt corner ornaments.
    for _,x in {9.54,12.96} do
        for _,z in {-18.4,-8.6} do
            makePart(self,"Inlaid diamond",CF(x,3.105,z)*rot(0,math.pi/4,0),V(.23,.028,.23),self.gold,metal)
        end
    end
    -- A separate lower pad at the till frames the wrapped order. The book,
    -- bell and incoming sack keep their original areas on the oak counter.
    makePart(self,"Parcel mat",CF(4.1,3.084,-9.4),V(2.64,.038,2.24),dark,Enum.Material.Leather)
    for _,sign in {-1,1} do
        line("Gilt edge",4.1+sign*1.25,-9.4,.032,2.08,self.gold,3.1)
        line("Gilt edge",4.1,-9.4+sign*1.04,2.53,.032,self.gold,3.1)
    end
    makePart(self,"Till edge",CF(3,2.945,-11.023),V(10.68,.083,.061),self.gold,metal)
    makePart(self,"Leather apron",CF(3,2.791,-11.017),V(10.68,.205,.048),dark,Enum.Material.Leather)
    for _,x in {-.92,3,6.92} do
        makePart(self,"Apron tack",CF(x,2.796,-11.06)*rot(0,0,math.pi/4),V(.14,.14,.05),self.gold,metal)
    end
end

-- The old diagonal brace passed in front of the bottom-right chest.
-- The rebuilt posts sit outside the swept range of all eight lids.
local function rack(self)
    local function rail(name,x,y,width,h,d,color,material)
        return makePart(self,name,CF(x,y,-13.5),V(d,h,width),color,material)
    end
    rail("Recess",15.74,5.75,11,5.25,.19,hex("422B2B"),oak)
    for _,y in {3.23,5.73,8.52} do
        rail("Walnut shelf",14.7,y,11.12,.24,2.31,self.wood,oak)
        rail("Shelf shadow",13.52,y,11.12,.186,.06,dark)
        rail("Shelf fillet",13.472,y+.06,11.12,.038,.045,self.gold,metal)
    end
    for _,sign in {-1,1} do
        local z = -13.5+sign*5.35
        makePart(self,"Jamb",CF(14.69,5.86,z),V(2.4,5.5,.232),self.wood,oak)
        makePart(self,"Flute",CF(13.46,5.83,z),V(.076,5.48,.085),self.gold,metal)
        for _,y in {3.36,5.73,8.46} do
            makePart(self,"Collar",CF(13.49,y,z),V(.25,.283,.3),self.gold,metal)
        end
        local endZ = -13.5+sign*5.97
        makePart(self,"Bracket",CF(14.08,5.24,endZ-sign*.14),V(.94,.15,1.05),self.wood,oak)
        lamp(self,CF(14.08,5.867,endZ)*rot(0,math.pi/4,0),6.4,.34,.92)
    end
    rail("Cornice",14.65,8.72,11.42,.16,2.67,self.wood,oak)
    if self.stage>=2 then
        rail("Crown inlay",13.29,8.72,11.31,.064,.08,self.gold,metal)
        for _,z in {-17.4,-14.8,-12.2,-9.6} do
            makePart(self,"Crest",CF(13.225,8.71,z)*rot(math.pi/4,0,0),V(.08,.255,.255),self.gold,metal)
            if self.stage==3 then
                makePart(self,"Moonstone",CF(13.17,8.71,z)*rot(math.pi/4,0,0),V(.05,.155,.155),jewel,Enum.Material.Neon)
            end
        end
    end
end

-- Wall-mounted shelf to the side of the door. The entrance, visitor line
-- and the centre of the portrait all remain unobstructed.
local function doorway(self)
    local x = self.stage==3 and 6.43 or 8.67
    local function piece(name,dx,y,z,w,h,d,col,mat,roll)
        return makePart(self,name,CF(x+dx,y,z)*rot(0,0,roll or 0),V(w,h,d),col,mat)
    end
    -- Both lime walls sit in front of z=-.52. Recess each fixture into
    -- its backboard, including the rear of the compass above the books.
    for i=-3,3 do
        local tint = i%2==0 and hex("295255") or hex("244D51")
        piece("Wainscot",i*.4,1.8,-.726,.385,3.21,.42,tint,oak)
    end
    piece("Skirting",0,.224,-.754,2.95,.31,.52,self.wood,oak)
    piece("Ledger shelf",0,3.49,-1.19,3.06,.18,1.34,self.wood,oak)
    piece("Beading",0,3.51,-1.865,2.92,.057,.048,self.gold,metal)
    for _,s in {-1,1} do
        piece("Corbel",s,3.1,-1.14,.203,.66,.54,self.wood,oak)
        piece("Brass end",s*1.405,3.49,-1.19,.162,.22,1.377,self.gold,metal)
    end
    lamp(self,CF(x+.882,4.135,-1.275),7.8,.26,1.38)
    for j,c in {hex("A84445"),hex("235B60"),hex("5D4269")} do
        local dx,y = -1.05+(j-1)*.39,.69+j*.196
        piece("Journal",dx,3.58+y/2,-1.2,.36,y,.746,c,Enum.Material.Leather)
        for _,gap in {.146,y-.146} do
            piece("Gilt binding",dx,3.58+gap,-1.586,.36,.065,.037,self.gold,metal)
        end
    end
    local a = math.pi/4
    piece("Guild plaque",0,6.71,-.774,1.73,1.73,.54,self.wood,oak,a)
    piece("Brass bezel",0,6.71,-1.05,1.47,1.47,.083,self.gold,metal,a)
    piece("Inlaid jade",0,6.71,-1.108,1.32,1.32,.058,dark,nil,a)
    piece("Compass",0,6.71,-1.172,.153,1.56,.089,self.gold,metal)
    piece("Compass",0,6.71,-1.176,1.26,.153,.089,self.gold,metal)
    piece("Stone",0,6.71,-1.229,.526,.526,.088,jewel,Enum.Material.Neon,a)
end

function Room.new(parent,origin,house,kit,stage)
    local self = setmetatable({
        origin=origin, stage=stage, lights={}, effects={},
        group=Instance.new("Model"), gold=hex(({"D49856","EBB65F","FFD37E"})[stage]),
        wood=hex(({"814530","874B32","653A32"})[stage]),
    },Room)
    self.group.Name="Guild fittings"
    -- The stage architecture is already built from coloured timber and plaster.
    bench(self)
    rack(self)
    doorway(self)
    -- Low-key reading lamp above the coverlet.
    lamp(self,CF(-9.24,2.97,-3.75),8,.72,2.18)
    makePart(self,"Lamp post",CF(-9.24,1.25,-3.75),V(.18,2.5,.18),self.gold,metal)
    makePart(self,"Lamp base",CF(-9.24,.13,-3.75),V(1.03,.26,1.03),self.wood,oak)
    for _,center in {V(10,7.1,-13.5),V(3.6,6.9,-9.6)} do
        local anchor=makePart(self,"Bounce light",CF(center),V(.1,.1,.1),dark)
        anchor.Transparency=1
        local fill=Instance.new("PointLight")
        fill.Color=hex("FFE5CA") fill.Range=10 fill.Brightness=.8 fill.Parent=anchor
        table.insert(self.lights,{fill,.82,1.04})
    end
    self.group.Parent=parent
    return self
end

function Room:time(hour,instant)
    if self.hour==hour and not instant then return end
    self.hour=hour
    for _,animation in self.effects do animation:Cancel() end
    table.clear(self.effects)
    local function fade(target,props)
        if instant then
            for key,value in props do target[key]=value end
        else
            local anim=Tween:Create(target,TweenInfo.new(1.25,Enum.EasingStyle.Sine,Enum.EasingDirection.InOut),props)
            table.insert(self.effects,anim)
            anim:Play()
        end
    end
    local night=math.clamp((hour-16.5)/3.5,0,1)
    local dusk=math.max(0,1-math.abs(hour-17.5)/2.5)
    -- On waking, skip over midnight instead of playing the sunset backwards.
    if hour<10 and Lighting.ClockTime>17 then Lighting.ClockTime=5.8 end
    fade(Lighting,{
        ClockTime=hour, Brightness=2.04-1.18*night,
        Ambient=hex("716670"):Lerp(hex("525373"),night),
        OutdoorAmbient=hex("A9B6C7"):Lerp(hex("464C72"),night),
        ColorShift_Top=hex("141107"):Lerp(hex("64311D"),dusk),
        EnvironmentDiffuseScale=.45-.16*night,
        EnvironmentSpecularScale=.46,
        ExposureCompensation=-.21-.11*night,
    })
    for _,lampData in self.lights do
        local light,dayLevel,nightLevel=table.unpack(lampData)
        fade(light,{Brightness=dayLevel+(nightLevel-dayLevel)*night})
    end
end

function Room:destroy()
    for _,animation in self.effects do animation:Cancel() end
    self.group:Destroy()
end

return Room
