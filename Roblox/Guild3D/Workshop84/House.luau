-- Origin is the centre of the sill at finished floor level.  The controller
-- supplies the matching collision shell, moves the model and animates At.
local House = {}
local V,CF,R,hex = Vector3.new,CFrame.new,CFrame.Angles,Color3.fromHex
local pi = math.pi
local timber,plaster,stone,glow = Enum.Material.Wood,Enum.Material.Plaster,Enum.Material.Slate,Enum.Material.Neon
local oak,shadow,honey = hex("975033"),hex("572D2F"),hex("C6743E")
local cornice,gold,cream = hex("FFCB63"),hex("DA8733"),hex("FFF0C9")
local patina,deep = hex("217B7C"),hex("174651")
local tiles={hex("2D9996"),hex("349E97"),hex("24858C"),hex("2B9294")}
local rose,ember,granite=hex("DE5541"),hex("FFE396"),hex("6C6870")

function House.new(stage)
    local model = Instance.new("Model")
    model.Name = "Starfall "..stage
    local w,d = ({18,22,26.7})[stage],({21,24,27.7})[stage]
    local cx = stage==3 and -27/13 or 0
    local foundation = stage==3 and 4.84 or 1.66
    local steps = stage==3 and 8 or 3
    local ivory = ({hex("FFE2B4"),hex("FFF0CF"),hex("FFF1D8")})[stage]
    local tris=0
    local function part(name,at,color,x,y,z,sx,sy,sz,material,angle,wedge)
        local p=Instance.new(wedge and "WedgePart" or "Part")
        if not wedge then p.Shape=Enum.PartType.Block end
        p.Name=name
        p.Anchored,p.CanCollide,p.CanTouch,p.CanQuery=true,false,false,false
        p.Material,p.Color=material or Enum.Material.SmoothPlastic,color
        p.Size=V(sx,sy,sz)
        p.CFrame=CF(x,y,z)*(angle or CFrame.identity)
        p:SetAttribute("At",at)
        p.Parent=model
        tris+=wedge and 8 or 12
        return p
    end
    part("Base",0,granite,cx,-foundation/2-.16,-d/2,2*w+.8,foundation+.06,d+.86,stone)
    part("Floor",.09,hex("B97648"),cx,-.105,-d/2,2*w,.21,d,Enum.Material.WoodPlanks)
    for j=1,steps do
        local top=-foundation*(j-1)/steps
        local h=foundation+top+.15
        part("Step",.1,granite,0,top-h/2-.04,(j-.5)*.95,8,h,.95,stone)
        part("Sill",.2,j==1 and honey or hex("CEB192"),0,top-.074,(j-.5)*.95,8.12,.148,1)
    end
    part("North",.46,ivory,cx,5.75,-d,w*2,11.5,.65,plaster)
    part("Wainscot",.57,oak,cx,1.1,-d+.34,2*w,2.2,.19,timber)
    part("Dado",.61,honey,cx,2.14,-d+.44,2*w,.14,.18,timber)
    part("Ceiling",1.82,oak,cx,11.35,-d/2,2*w,.25,d,Enum.Material.WoodPlanks)
    for i=1,3 do
        part("Joist",1.7,shadow,cx,11,-d*i/4,2*w,.49,.5,timber)
    end
    local roofTop=20+stage*.68
    local eave=10.72
    local span=d/2+2.35
    local pitch=math.atan((roofTop-eave)/span)
    for _,s in {-1,1} do
        local edge=cx+w*s
        part("Wall",.62,ivory,edge,5.75,-d/2,.67,11.5,d,plaster)
        part("Panel",.72,oak,edge,1.11,-d/2,.87,2.22,d,timber)
        part("Rail",.76,honey,edge,2.18,-d/2,1.02,.16,d,timber)
        for i=0,4 do
            local z=-d*i/4
            part("Pier",.82,shadow,edge,5.68,z,1.06,11.36,.71,timber)
            part("Shoe",.84,granite,edge,.79,z,1.23,1.58,1.04,stone)
            part("Tie",.9,oak,cx+s*w*i/5,5.74,-d,.58,11.48,.93,timber)
        end
        -- WedgePart has its tall end at local +Z.
        for _,half in {-1,1} do
            part("End",1.98,ivory,edge,15.48+stage*.34,-d/2+half*d/4,
                .56,roofTop-10.96,d/2,plaster,R(0,half>0 and pi or 0,0),true)
        end
        part("Kingpost",2.01,shadow,edge,15.6,-d/2,.78,9.52,.62,timber)
        part("Girt",1.66,shadow,edge,11.18,-d/2,.99,.73,d+1,timber)
        part("Loft",2.08,deep,edge+s*.44,14.67,-d/2,.21,3.8,3.8,nil,R(pi/4,0,0))
        part("Loft light",2.14,ember,edge+s*.57,14.67,-d/2,.09,2.84,2.84,glow,R(pi/4,0,0))
        part("Mullion",2.16,oak,edge+s*.66,14.67,-d/2,.19,4.14,.2,timber)
        part("Transom",2.16,oak,edge+s*.66,14.67,-d/2,.19,.2,4.14,timber)

        -- The inner face extends far enough to take the book ledge in Room.
        local limit=math.abs(edge)
        local window=(limit+9.76)*.5
        local width=math.min(8.35,limit-12)
        local start,finish=window-width/2,window+width/2
        local function wall(a,b,lo,hi)
            part("Plaster",.72,ivory,s*(a+b)/2,(lo+hi)/2,-.12,b-a,hi-lo,.88,plaster)
        end
        wall(3.7,start,0,11.5)
        wall(finish,limit,0,11.5)
        wall(start,finish,0,3.26)
        wall(start,finish,8.38,11.5)
        local mid=s*(limit+3.7)/2
        part("Footing",.77,granite,mid,.56,-.11,limit-3.7,1.12,1.16,stone)
        part("Dado",.8,oak,mid,1.57,-.1,limit-3.7,.98,1.15,timber)
        part("Moulding",.84,honey,mid,2.09,-.1,limit-3.7,.14,1.21,timber)
        part("Girt",1.24,shadow,mid,10.36,.04,limit-3.7,.79,1.39,timber)
        for _,x in {4.19,start-.22,finish+.22} do
            part("Stud",1.12,oak,s*x,5.55,-.035,.52,11.1,1.21,timber)
        end
        local wx=s*window
        local pane=part("Glass",1.14,hex("94D3C9"),wx,5.82,-.1,width,5.12,.1)
        pane.Transparency=.78
        pane.CastShadow=false
        for _,y in {3.23,8.45} do
            part("Casement",1.19,shadow,wx,y,-.02,width+.92,.41,1.43,timber)
        end
        part("Transom",1.23,oak,wx,6.83,.03,width,.23,.47,timber)
        for _,side in {-1,1} do
            part("Mullion",1.23,oak,wx+side*width/6,5.83,.03,.21,5.13,.45,timber)
        end
        part("Awning",1.54,deep,wx,8.84,1.01,width+1.68,.37,2.5,nil,R(.29,0,0))
        for i=-3,3 do
            local strip=(width+1.72)/7
            part("Stripe",1.67,i%2==0 and rose or cream,wx+i*strip,9.03,1.05,strip,.15,2.55,nil,R(.29,0,0))
            part("Valance",1.69,i%2==0 and rose or cream,wx+i*strip,8.34,2.26,strip,.65,.15)
        end
        part("Window box",1.46,patina,wx,2.91,1.01,width+.72,.96,1.29,timber)
        part("Box trim",1.47,cornice,wx,3.27,1.01,width+.94,.13,1.42)
        for j=-3,3 do
            local x=wx+j*width/7
            part("Sage",1.59,j%2==0 and hex("58B582") or hex("298371"),x,3.54,1.04,
                width/6,.88,.93,nil,R(.2,j*.36,j%2==0 and .24 or -.22))
            if j%2==0 then
                part("Bloom",1.61,j==0 and cornice or rose,x,3.99,1.33,.48,.51,.51,nil,R(.29,.38,j*.5))
            end
        end
        -- A clear 7.4 stud opening. The lanterns align to the light anchors.
        local jamb=s*4.32
        part("Post",1.28,shadow,jamb,5.45,.76,1.21,10.9,1.58,timber)
        part("Flute",1.32,honey,jamb,5.23,1.59,.66,9.77,.16,timber)
        for _,y in {1.38,8.52} do
            part("Ferrule",1.37,cornice,jamb,y,.85,1.23,.33,1.88)
        end
        part("Bracket",1.38,shadow,s*5.2,8.2,1.17,1.83,.22,1.18,timber)
        part("Lamp",1.4,ember,s*5.6,7,1.78,.91,1.49,.89,glow,R(0,pi/4,0))
        for _,y in {6.18,7.82} do
            part("Lantern cap",1.42,gold,s*5.6,y,1.78,1.08,.22,1.08,nil,R(0,pi/4,0))
        end
        part("Link",1.46,shadow,s*5.6,8,1.76,.18,.33,.18)
    end
    part("Lintel",1.4,shadow,0,10.24,.39,10.4,1.48,2.04,timber)
    part("Lintel trim",1.42,cornice,0,9.55,1.46,10.56,.21,.23)
    part("Entry",1.47,ivory,0,11.31,0,7.41,.84,.64,plaster)

    -- Overlapping courses with raised lower lips. The ridge runs east-west.
    local length=span/math.cos(pitch)
    for _,side in {-1,1} do
        local slope=R(side*pitch,0,0)
        local z=-d/2+side*span
        part("Fascia",2.32,shadow,cx,eave-.24,z,2*w+4,.91,.66,timber)
        part("Drip edge",2.37,cornice,cx,eave-.27,z+side*.36,2*w+4.1,.19,.14)
        local rows=side>0 and 8 or 5
        for j=1,rows do
            local t=(j-.5)/rows
            local y=eave+(roofTop-eave)*t
            local at=2.3+t*1.1
            part("Slope",at,tiles[1+j%4],cx,y,z-side*t*span,
                2*w+3.97,.56,length/rows+.035,nil,slope)
            part("Lap",at,patina,cx,y+.22-(roofTop-eave)*.46/rows,
                z-side*(t-.46/rows)*span+side*.17,2*w+4,.23,.42,nil,slope)
        end
        for _,sign in {-1,1} do
            part("Bargeboard",3.41,shadow,cx+sign*(w+2.02),(eave+roofTop)/2,z-side*span/2,
                .44,.88,length+.5,timber,slope)
        end
    end
    part("Ridge",3.48,deep,cx,roofTop+.2,-d/2,2*w+4.66,1.26,1.45)
    part("Ridge cap",3.51,cornice,cx,roofTop+.87,-d/2,2*w+4.81,.22,.85)

    -- Projecting central gable and, in later stages, flanking dormers.
    local function gable(x,base,front,rise,half,depth,main)
        local tilt=math.atan(rise/half)
        local len=half/math.cos(tilt)
        local k=main and 1 or .59
        local z=front-depth/2
        for _,s in {-1,1} do
            local turn=R(0,-s*pi/2,0)
            part("Porch",2.56,ivory,x+s*half/2,base+rise/2,z,depth,rise,half,plaster,turn,true)
            local angle=R(0,0,-s*tilt)
            local u,v=x+s*half/2,base+rise/2
            part("Slope wing",3.55,deep,u,v,z,len+2*k,.84*k,depth+1.1*k,nil,angle)
            local rows=main and 6 or 3
            for j=1,rows do
                local f=(j-.5)/rows
                part("Lap wing",3.56,tiles[1+(j+2)%4],x+s*(half*f+.45*k),base+rise*(1-f)+.31*k,z,
                    len/rows+.27*k,.29*k,depth+.91*k,nil,angle)
            end
            part("Fret",3.65,honey,u,v,front+.62*k,len+2.17*k,.79*k,.41*k,timber,angle)
            part("Gilt fret",3.7,cornice,u,v,front+.87*k,len+2.1*k,.19*k,.16*k,nil,angle)
            part("Boss",3.73,cornice,x+s*(half+.52*k),base-.68*k,front+.71*k,
                .94*k,.94*k,.88*k,nil,R(0,0,pi/4))
        end
        part("Eaves",3.72,shadow,x,base,front-.81*k,2*half,.82*k,2.04*k,timber)
        part("Frieze",3.75,gold,x,base+.24*k,front+.25*k,2*half,.19*k,.16*k)
        local cy=base+rise*.396
        local function inlay(name,c,size,offset,mat)
            part(name,3.82,c,x,cy,front+offset*k,size*k,size*k,.22*k,mat,R(0,0,pi/4))
        end
        inlay("Escutcheon",shadow,4.86,.13,timber)
        inlay("Bezel",cornice,4.38,.29)
        inlay("Oculus",deep,3.91,.45)
        inlay("Sun",ember,2.95,.62,glow)
        for i=0,1 do
            part("Star",3.88,cornice,x,cy,front+.81*k,.26*k,5.19*k,.15*k,nil,R(0,0,i*pi/2))
        end
        inlay("Star centre",patina,1.69,.99)
        inlay("Jewel",hex("8EFFE3"),.92,1.17,glow)
        part("Crest",3.91,deep,x,base+rise+.12*k,z,1.18*k,1.24*k,depth+1.93*k)
        part("Finial",3.96,cornice,x,base+rise+1.21*k,front,.54*k,2.13*k,.54*k)
        part("Beacon",4,rose,x,base+rise+2.39*k,front,1.33*k,1.33*k,1.08*k,nil,R(0,0,pi/4))
    end
    gable(0,11.12,3.48,11+stage*.72,7.72,11.5,true)
    if stage>1 then
        for _,s in {-1,1} do
            gable(cx+s*w*.68,13.07,.05,6.91,4.3,9.2,false)
        end
    end
    local chimney=cx-w*.72
    part("Chimney",3.66,rose,chimney,20.44,-d*.61,3.25,8.2,3.26,Enum.Material.Brick)
    part("Pot rim",3.74,shadow,chimney,24.3,-d*.61,3.92,.94,3.88,stone)
    part("Pot lip",3.8,cream,chimney,24.73,-d*.61,4.11,.26,4.07)
    part("Flue",3.84,shadow,chimney,24.9,-d*.61,2.86,.13,2.83)
    if stage==3 then
        for _,side in {-1,1} do
            local x=cx+side*(w+1.45)
            part("Standard",3.92,gold,x,roofTop+3.23,-d/2,.28,5.78,.28)
            part("Pennant",3.97,rose,x-1.79,roofTop+4.53,-d/2,3.65,2.04,.21,Enum.Material.Fabric)
            part("Device",4,cream,x-1.48,roofTop+4.53,-d/2,.95,.95,.29,nil,R(0,0,pi/4))
        end
    end
    assert(tris<=5000,"House triangle budget "..tris)
    model:SetAttribute("Triangles",tris)
    return model
end
return House
