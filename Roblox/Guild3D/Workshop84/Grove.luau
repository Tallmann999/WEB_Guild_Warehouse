-- Unparented, grounded props. A seed fixes the silhouette and crown colours.
local Grove = {}
local V, CF, A = Vector3.new, CFrame.new, CFrame.Angles
local pi = math.pi
local colours = {
    {"165458","1E7567","319479","46AE80","71C984","A2DF86"},
    {"993E42","CC5943","E87742","F79F43","FFBF54","FFDA79"},
    {"143E42","1D5753","276C60","37836D","4B9B77","7DBF88"}
}
local counts = {Part=12, WedgePart=8, CornerWedgePart=6}

function Grove.tree(kind, scale, seed)
    scale=scale or 1
    local rand=Random.new(seed or 1)
    local function jitter(a,b) return rand:NextNumber(a,b) end
    local shades=colours[kind]
    local fir=kind==3
    local model=Instance.new("Model")
    model.Name=({"JadeBower","AmberBower","SpireFir"})[kind]
    local triangles=0
    local function put(class,name,cf,size,hex,bark)
        local p=Instance.new(class)
        p.Name=name
        p.Anchored=true
        p.CanCollide=name=="Trunk"
        p.CanQuery=p.CanCollide
        p.CanTouch=false
        p.Size=size*scale
        p.CFrame=CF(cf.Position*scale)*cf.Rotation
        p.Color=Color3.fromHex(hex)
        p.Material=bark and Enum.Material.Wood or Enum.Material.SmoothPlastic
        p.Parent=model
        triangles+=counts[class]
    end
    local function branch(a,b,w,color)
        local cf= CFrame.lookAt((a+b)*.5,b)*A(pi/2,0,0)
        put("Part","Branch",cf,V(w,(a-b).Magnitude+.14,w*.89),color,true)
    end
    -- Four corner wedges share an apex; reversing the y axis makes the shaded underside.
    local function facets(frame,rise,radius,tone)
        if rise<0 then frame=frame*A(pi,0,0) rise=-rise end
        for i=0,3 do
            local f=frame*A(0,pi*.5*i,0)*CF(-radius*.5,rise*.5,radius*.5)
            local shade=math.min(6,tone+((i==1 or i==2) and 1 or 0))
            put("CornerWedgePart","Canopy",f,V(radius,rise,radius),shades[shade])
        end
    end
    local turn=jitter(0,2*pi)
    local trunkWidth=fir and .88 or 1.26
    local trunkHeight=fir and 15 or 5.35
    put("Part","Trunk",CF(0,trunkHeight*.5,0)*A(0,turn,0),
        V(trunkWidth,trunkHeight,trunkWidth),"634032",true)
    for i=1,5 do
        local frame=A(0,turn+i*2*pi/5,0)
        local reach=jitter(1.33,1.94)*trunkWidth
        local lift=jitter(1.25,2.4)*trunkWidth
        put("WedgePart","Root",frame*CF(0,lift*.5,-reach*.5),
            V(trunkWidth*.51,lift,reach),i%2==1 and "794D37" or "56382F",true)
    end

    if fir then
        -- Staggered tips over dark eaves to keep a serrated profile from all sides.
        for i=0,5 do
            local y=4.5+2.55*i
            local radius=2.57-i*.254
            local level=CF(0,y,0)*A(jitter(-.045,.045),turn+i*.68,jitter(-.04,.04))
            local tone=2+math.floor(i/2)
            facets(level,-radius*.34,radius,1)
            facets(level,4.72,radius,tone)
            facets(level*CF(0,.29,0)*A(0,pi/4,0),4.09,radius*.93,tone+1)
            if i<4 then
                for j=0,2 do
                    local arm=level*A(0,j*2*pi/3+i,0)
                    local endPoint=(arm*CF(0,-.36,radius*.91)).Position
                    branch(V(0,y-.98,0),endPoint,.19,"674132")
                    put("WedgePart","Bough",arm*CF(0,.07,radius*.63)*A(0,pi,0),
                        V(radius*.46,.91,radius*.8),shades[tone])
                end
            end
        end
    else
        local h=kind==1 and 1 or .875
        local w=kind==1 and 1 or .9
        local shoulder=V(math.cos(turn)*.48,7.35*h,math.sin(turn)*.48)
        local fork=V(0,4.55,0)
        branch(fork,shoulder,.98,"704531")
        branch(shoulder,V(0,13*h,0),.67,"825638")
        local function tuft(point,r,depth,tone)
            local frame=CF(point)*A(jitter(-.16,.16),jitter(-pi,pi),jitter(-.12,.12))
            -- A broad middle band separates the sloping facets. The lighter offset
            -- cluster breaks up the square outline of each individual tuft.
            put("Part","Foliage",frame,V(2*r,depth*.34,2*r),shades[tone])
            facets(frame*CF(0,-depth*.17,0),-depth*.36,r,tone-1)
            facets(frame*CF(0,depth*.17,0),depth*.44,r,tone+1)
            facets(frame*CF(.09*r,depth*.24,-.08*r)*A(0,.66,0),depth*.27,r*.78,tone+2)
        end
        for i=0,5 do
            local angle=turn+i*pi/3+jitter(-.14,.14)
            local dir=V(math.cos(angle),0,math.sin(angle))
            local high=i%2==1
            local center=dir*((high and 2.67 or 3.14)*w)+V(0,((high and 11.84 or 9.16)+jitter(-.44,.44))*h,0)
            local knee=dir*(2.15*w)+V(0,center.Y-2.57*h,0)
            branch(high and shoulder or fork,knee,.55,high and "69402F" or "815037")
            branch(knee,center,.39,"83583C")
            tuft(center,jitter(1.79,2.03)*w,jitter(3.35,3.98)*h,high and 3 or 2)
        end
        tuft(V(0,13.43*h,0),2.42*w,4.2*h,4)
    end
    model.WorldPivot=CFrame.identity
    model:SetAttribute("Triangles",triangles)
    return model
end

return Grove
