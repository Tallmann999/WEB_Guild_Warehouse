-- Direct children are grouped by name for the renovation sequence.
-- Origins, shelf heights and the two pieces of felt are shared with Room.
local Furniture = {}
local V, CF, rot, hex = Vector3.new, CFrame.new, CFrame.Angles, Color3.fromHex
local wood,metal,cloth = Enum.Material.Wood,Enum.Material.Metal,Enum.Material.Fabric
local walnut,oak,edge = hex("76412E"),hex("AD6540"),hex("4C2B28")
local jade,sea,mint = hex("174244"),hex("287E79"),hex("81E6C1")
local ivory,page,coral,wine = hex("FFF0C9"),hex("E3B375"),hex("EC654C"),hex("933943")
local gold,honey,ink = hex("F6C461"),hex("CC893C"),hex("313037")
local Q = math.pi/4

function Furniture.new(stage)
    local model = Instance.new("Model")
    model.Name = "K"..stage
    local body = ({walnut,hex("844B33"),hex("5D3530")})[stage]
    local group = "Counter"
    local function part(x,y,z,w,h,d,c,mat,angle)
        local p = Instance.new("Part")
        p.Anchored,p.CanCollide,p.CanQuery,p.CanTouch = true,false,false,false
        p.Name,p.Size,p.Color,p.Material = group,V(w,h,d),c,mat or Enum.Material.SmoothPlastic
        p.CFrame = CF(x,y,z)*(angle or CFrame.identity)
        p.Parent = model
    end
    -- Join the two counters in an L. The clerk stands on the -Z side.
    -- Worktop y=3.075, with inset mats supplied by Room.
    local function tableBase(x,z,w,d)
        part(x,1.42,z,w-.55,2.77,d-.5,body,wood)
        part(x,.19,z,w-.24,.34,d-.21,edge,wood)
        part(x,.4,z,w-.21,.085,d-.18,honey,metal)
        part(x,2.775,z,w-.15,.23,d-.15,edge,wood)
        part(x,2.93,z,w,.29,d,oak,wood)
        for _,sign in {-1,1} do
            for _,side in {-1,1} do
                local a,b = x+sign*(w/2-.34),z+side*(d/2-.34)
                part(a,1.55,b,.48,2.46,.48,walnut,wood)
                part(a,.57,b,.55,.18,.55,honey,metal)
                part(a,2.885,b,.69,.41,.69,honey,metal)
                part(a,3.102,b,.23,.03,.23,gold,metal,rot(0,Q,0))
            end
        end
    end
    tableBase(3,-9.5,11.98,3)
    for i=-1,1 do
        local x=3+i*3.56
        part(x,1.55,-8.22,3.27,1.91,.13,edge,wood)
        part(x,1.55,-8.14,3.05,1.69,.06,stage==1 and oak or jade,wood)
        part(x,1.55,-8.08,.87,.87,.08,honey,metal,rot(0,0,Q))
        part(x,1.55,-8.02,.68,.68,.06,jade,nil,rot(0,0,Q))
        part(x,1.55,-7.97,.44,.44,.05,stage==3 and mint or gold,nil,rot(0,0,Q))
        for row=1,2 do
            local y=row*.99
            part(x,y,-10.78,3.33,.86,.14,walnut,wood)
            part(x,y,-10.88,.8,.15,.13,honey,metal)
        end
    end
    group="Bench"
    tableBase(11.25,-13.5,4.48,11)
    -- Plinth supports the two-level chest cabinet.
    part(14.66,1.55,-13.5,2.33,3.1,10.85,body,wood)
    part(14.66,.25,-13.5,2.39,.5,10.98,edge,wood)
    for i=0,3 do
        local z=-17.4+i*2.6
        part(9.24,1.54,z,.15,1.88,2.34,edge,wood)
        part(9.14,1.54,z,.1,1.68,2.13,stage==1 and walnut or jade,wood)
        part(9.05,2,z,.2,.13,.62,honey,metal)
    end

    -- Open ledger, ruled on both leaves, with a seal and trailing ribbon.
    group="Ledger"
    part(.42,3.124,-9.52,2.38,.098,1.89,wine,Enum.Material.Leather)
    part(.42,3.2,-9.52,.092,.116,1.9,edge,wood)
    for _,side in {-1,1} do
        local x=.42+side*.56
        local tilt=rot(0,0,.065*side)
        part(x,3.238,-9.52,1.08,.136,1.78,page,nil,tilt)
        part(x,3.316,-9.52,1.08,.03,1.78,ivory,nil,tilt)
        for row=0,5 do
            local width = row==0 and .56 or .77-.09*(row%3)
            part(x,3.338,-8.89-row*.213,width,.018,row==0 and .074 or .032,
                row==0 and wine or walnut,nil,tilt)
        end
    end
    part(.26,3.339,-10.34,.116,.034,.64,coral,cloth)
    part(-.32,3.369,-10.16,.259,.042,.259,wine,nil,rot(0,Q,0))
    part(-.32,3.395,-10.16,.17,.025,.17,coral,nil,rot(0,Q,0))

    -- Square-faced till with a brass drawer pull, mint crest and ivory keys.
    group="Till"
    local function till(dx,y,dz,w,h,d,c,mat,r)
        part(-1.605+dx,3.075+y,-9.39+dz,w,h,d,c,mat,r)
    end
    till(0,.188,0,1.48,.376,1.42,edge,wood)
    till(0,.19,-.723,1.32,.259,.066,oak,wood)
    till(0,.19,-.81,.59,.09,.13,gold,metal)
    till(0,.403,0,1.53,.084,1.45,honey,metal)
    till(0,.688,.31,1.4,.51,.74,jade)
    till(0,.96,.31,1.48,.115,.81,honey,metal)
    till(0,1.16,.31,.89,.34,.28,edge,wood)
    till(0,1.18,.16,.74,.24,.052,mint)
    till(0,1.361,.31,1.01,.082,.36,gold,metal)
    till(0,.692,-.075,.353,.353,.059,gold,metal,rot(0,0,Q))
    till(0,.692,-.113,.201,.201,.04,sea,nil,rot(0,0,Q))
    for row=1,2 do
        for i=-2,2 do
            till(i*.254,.484,-.83+row*.256,.19,.087,.17,i==2 and coral or ivory)
        end
    end
    -- Octagonal brass service bell, made entirely of intersecting blocks.
    group="Bell"
    local base=3.075
    for _,band in {
        {.768,.131,edge},{.794,.058,honey},{.717,.108,gold},
        {.622,.145,honey},{.494,.09,gold},{.273,.058,gold},
        {.098,.103,edge},{.207,.099,gold},
    } do
        local w,h,c=table.unpack(band)
        part(2.23,base+h/2,-9.45,w,h,w*.4142,c,metal)
        part(2.23,base+h/2,-9.45,w*.4142,h-.006,w,c,metal)
        for _,a in {-Q,Q} do
            part(2.23,base+h/2,-9.45,w,h-.012,w*.4142,c,metal,rot(0,a,0))
        end
        base+=h
    end

    -- Sleeping alcove. Keep the sight line from (-7,5,-11) clear.
    group="Bed"
    part(-12,.69,-6,4.4,.51,7.23,body,wood)
    part(-12,1.124,-6,4.17,.392,6.99,ivory,cloth)
    part(-12,1.371,-7,4.25,.285,4.98,stage==1 and sea or jade,cloth)
    part(-12,1.533,-4.89,4.33,.16,.7,mint,cloth)
    part(-12,1.516,-3.62,3.32,.392,1.34,ivory,cloth,rot(.073,0,0))
    part(-12,1.96,-2.445,4.5,2.53,.29,body,wood)
    part(-12,2.27,-2.64,4,1.36,.21,jade,cloth)
    part(-12,2.36,-2.775,.8,.8,.109,gold,metal,rot(0,0,Q))
    part(-12,2.36,-2.85,.56,.56,.09,mint,nil,rot(0,0,Q))
    for _,s in {-1,1} do
        local x=-12+s*2.05
        part(x,1.715,-2.46,.427,3.43,.44,walnut,wood)
        part(x,3.494,-2.46,.51,.16,.52,gold,metal)
        part(x,.625,-9.325,.43,1.25,.43,body,wood)
        part(x,1.28,-9.325,.495,.14,.495,honey,metal)
        part(-12,1.519,-8.82+s*.165,4.22,.032,.123,gold,cloth)
    end
    if stage>=2 then
        part(-12,1.53,-6.84,1.7,.056,1.7,honey,cloth,rot(0,Q,0))
        part(-12,1.57,-6.84,1.54,.043,1.54,sea,cloth,rot(0,Q,0))
        part(-12,1.61,-6.84,.68,.048,.68,gold,cloth,rot(0,Q,0))
        for _,s in {-1,1} do
            part(-12+s*1.98,4.62,-2.41,.2,2.17,.21,honey,metal)
        end
        part(-12,5.75,-2.94,4.76,.18,1.51,walnut,wood)
        part(-12,5.49,-3.6,4.71,.433,.15,coral,cloth)
        part(-12,5.246,-3.61,4.77,.075,.16,gold,cloth)
    end
    group="West"
    local function fern(x,z)
        part(x,.555,z,1.27,1.11,1.27,coral)
        part(x,1.157,z,1.47,.229,1.47,walnut)
        part(x,.87,z,1.307,.09,1.307,page)
        for i=1,7 do
            local t=i*2.4
            part(x+.484*math.cos(t),1.85+i%3*.204,z-.484*math.sin(t),.27,2.04,.55,
                i%2==0 and mint or sea,nil,rot(0,t,0)*rot(0,0,-.389-i%3*.198))
        end
    end
    fern(-15.65,-4.18)
    local function archive(x,z)
        local colors={coral,jade,page,wine,sea,ink}
        part(x-.79,3.82,z,.198,7.59,6.7,edge,wood)
        for _,side in {-1,1} do
            part(x,3.82,z+side*3.28,1.85,7.63,.25,body,wood)
            part(x+.928,3.82,z+side*3.28,.074,7.59,.094,honey,metal)
        end
        for row=0,3 do
            local y=.302+2.42*row
            part(x,y,z,1.96,.237,6.98,body,wood)
            part(x+.981,y,z,.046,.069,6.895,honey,metal)
            if row==3 then break end
            for i=1,8 do
                local h=1.21+((i*3+row)%5)*.212
                local dz=z+(i-4.5)*.739
                part(x+.092,y+.119+h/2,dz,1.19,h,.673,colors[(i+2*row)%6+1],Enum.Material.Leather)
                part(x+.704,y+h-.193,dz,.056,.104,.654,gold,metal)
            end
        end
    end
    archive(({-16,-20,-26})[stage],-14.8)
    if stage>=2 then
        fern(-17.7,-20.47)
        fern(17,-4)
    end
    if stage==3 then
        archive(-26,-7.48)
        fern(-24,-21.45)
    end
    return model
end
return Furniture
