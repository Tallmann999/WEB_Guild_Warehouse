-- Starfall garden. World origin at plaza level, road runs towards +Z.
local Yard={}
local V,F,A,H=Vector3.new,CFrame.new,CFrame.Angles,Color3.fromHex
local mat=Enum.Material
local smooth,metal,grass,rock,light=mat.SmoothPlastic,mat.Metal,mat.Grass,mat.Slate,mat.Neon
local function model(name,parent)
 local m=Instance.new("Model") m.Name=name m.Parent=parent return m
end
local function p(parent,name,cf,x,y,z,c,m,solid)
 local a=Instance.new("Part")
 a.Name=name a.Anchored=true a.CanCollide=solid or false a.CanTouch=false a.CanQuery=a.CanCollide
 a.CFrame=cf a.Size=V(x,y,z) a.Color=H(c) a.Material=m or smooth
 a.CastShadow=y>.22 and a.Material~=light
 a.Parent=parent return a
end
local slate,edge,amber,deep,wood="586175","E4D2AB","EEB857","204052","824635"
local tau=math.pi*2
local function lantern(root,x,z,s)
 local m=model("Firefly lantern",root)
 local function b(y,w,h,d,c,mat,roll)
  return p(m,"Lantern",F(x,y*s,z)*A(0,roll or 0,0),w*s,h*s,d*s,c,mat)
 end
 b(.24,1.34,.48,1.34,slate,rock).CanCollide=true
 b(.58,1.13,.21,1.13,edge)
 b(2.06,.55,2.95,.55,deep)
 for _,y in {.85,2.98,3.38,4.92} do b(y,.75,.14,.75,amber,metal) end
 b(3.52,1.27,.23,1.27,deep)
 local bulb=b(4.14,.91,1.09,.91,"FFDB89",light)
 for _,i in {-1,1} do for _,j in {-1,1} do
  p(m,"Frame",F(x+i*s*.48,4.12*s,z+j*s*.48),.12*s,1.11*s,.12*s,deep)
 end end
 b(4.78,1.45,.22,1.45,deep) b(5.03,.96,.29,.96,"28636A")
 b(5.29,.57,.26,.57,deep) b(5.61,.32,.49,.32,amber,metal,math.pi/4)
 local l=Instance.new("PointLight") l.Color=H("FFD283") l.Range=11*s l.Brightness=1.42 l.Parent=bulb
end
local function waypoint(root,x,z)
 local m=model("Waystone",root)
 for j=0,3 do
  p(m,"Foot",F(x, .25+j*.38,z),4.6-.61*j,.45,4.6-.61*j,j==2 and amber or slate,rock,true)
 end
 for j=0,7 do
  p(m,"Halo",F(x,3.8,z)*A(0,0,tau*j/8)*F(0,1.83,0),1.56,.19,.3,amber,metal)
 end
 for i=-1,1 do
  p(m,"Star",F(x,3.8,z)*A(0,0,i*math.pi/4),.15,i==0 and 3.27 or 2.15,.22,"FFDE8D",light)
 end
 p(m,"Crystal",F(x,3.8,z)*A(0,0,math.pi/4),1.45,1.45,.67,deep)
 p(m,"Crystal",F(x,3.8,z+.07)*A(0,.35,math.pi/4),1.01,1.01,1.02,"72F4DA",light)
end
local function paths(root)
 local ground=model("Orchard",root)
 p(ground,"Lawn",F(0,-2,-18),174,4,126,"6FAD76",grass,true)
 p(ground,"Far shore",F(0,-2,83),174,4,48,"649B76",grass,true)
 local road=model("Procession",root)
 for i=0,6 do
  for j=-1,1 do
   p(road,"Flagstone",F(j*3.13,.026,19+4*i),3.10,.15,3.98,({"D6BF9F","DDC9A6","E2CFB1"})[(j+i)%3+1],mat.Sandstone,true)
  end
  for _,sign in {-1,1} do
   p(road,"Curb",F(sign*5.04,.125,19+4*i),.66,.35,3.94,"998D83",mat.Concrete,true)
   p(road,"Inlay",F(sign*4.44,.107,19+4*i),.09,.018,4,"AF8351")
  end
 end
 for _,sign in {-1,1} do
  for i=1,7 do
   local x=sign*(3.46+3.78*i)
   p(road,"Side walk",F(x,.02,30),3.755,.14,6.32,i%3==0 and "D1B997" or "DCC5A1",mat.Sandstone,true)
   for _,z in {26.62,33.38} do p(road,"Curb",F(x,.13,z),3.72,.31,.48,"A19487",mat.Concrete,true) end
  end
  for _,z in {23.6,36,43.4,60.8} do lantern(root,sign*6.43,z,z==23.6 and .97 or .85) end
 end
 for i=0,5 do
  p(road,"Far path",F(0,.02,62+i*6),9.35,.17,5.97,"CFBDA1",mat.Sandstone,true)
 end
 local bridge=model("Brass bridge",root)
 for j=0,10 do
  p(bridge,"Timber",F(0,.014,45.55+1.29*j),10.75,.24,1.26,j%2==0 and "9F6750" or "AC7352",mat.Wood,true)
 end
 for _,d in {-1,1} do
  local x=d*5.08
  p(bridge,"Beam",F(x,-.38,52),.72,.8,15.2,wood,mat.Wood)
  for j=0,4 do
   local z=45+j*3.5
   p(bridge,"Post",F(x,1.19,z),.61,2.68,.61,deep,nil,true)
   p(bridge,"Cap",F(x,2.63,z),.74,.22,.74,amber,metal)
  end
  for _,y in {.77,2.15} do p(bridge,"Rail",F(x,y,52),.39,.33,14.4,wood,mat.Wood,true) end
 end
 local brook=model("Glasswater",root)
 p(brook,"Stream",F(0,-1.23,52),174,1,14.1,"389B9C",smooth,true)
 for i=1,66 do
  local x=(i*41)%167-83
  p(brook,"Reflection",F(x,-.716,45.7+i*19%13),1+i%4,.02,.08+i%3*.045,i%3==0 and "A9EBCC" or "60C6BC")
 end
 for _,z in {44.98,59.02} do
  for j=-10,10 do
   if j~=0 then p(brook,"Embankment",F(j*8.15,-.29,z),8.09,1.23,1.1,"858D8D",rock,true) end
  end
 end
 for _,d in {-1,1} do
  local x=d*29
  waypoint(root,x,30)
  for _,z in {20.8,37.1} do
   local m=model("Fence",root)
   for i=0,5 do
    local xx=d*(10+i*3)
    p(m,"Post",F(xx,1.04,z),.49,2.24,.49,wood,mat.Wood,true)
    p(m,"Cap",F(xx,2.21,z),.61,.21,.61,edge)
   end
   for _,y in {.68,1.7} do p(m,"Rail",F(d*17.5,y,z),15,.32,.27,"A16844",mat.Wood,true) end
  end
 end
end

-- The old mountain road ends at the closed doors of the archive.
local function gate(root)
 local m=model("Archivist gate",root)
 local function b(x,y,z,w,h,d,c,mat,roll)
  return p(m,"Archive",F(x,y,z)*A(0,0,roll or 0),w,h,d,c,mat,true)
 end
 b(0,5.75,73.75,17,11.5,2,"536779",rock)
 for _,s in {-1,1} do
  b(6*s,6,72,2.1,12,2.7,"77879A",rock)
  for _,y in {.72,8.74,11.77} do
   b(6*s,y,72,2.7,1.06,3.3,slate,rock)
   b(6*s,y+.57,72,2.76,.14,3.33,amber)
  end
  for i=0,4 do b(s*(.55+i*.975),4.6,72.55,.944,9,.78,i%2==0 and "30535B" or "214555",smooth) end
  for _,y in {1.8,6.6} do b(2.68*s,y,72,4.4,.36,.25,amber) end
  b(3.1*s,11.57,72,7.61,1.16,4.96,"1F6C76",nil,-s*.44)
  b(3.1*s,10.89,71.9,7.75,.22,5.01,amber,nil,-s*.44)
  b(10.2*s,2.16,72,5.83,4.38,4.93,"627981",rock)
  b(10.2*s,4.34,72,5.98,.54,5.08,"65A06C",grass)
  lantern(root,s*6.38,68,.93)
 end
 b(0,9.34,72,12,.69,2.35,deep)
 b(0,11.37,69.37,2.37,2.37,.38,amber,nil,.7854)
 b(0,11.37,69.14,1.9,1.9,.18,deep,nil,.7854)
 b(0,11.37,69,.96,.96,.15,"99FFEA",light,.7854)
 for i=0,7 do
  local t=tau*i/8
  b(1.72*math.sin(t),4.4+1.72*math.cos(t),71.82,1.52,.23,.47,amber,metal,-t)
 end
 b(0,4.4,71.62,1.54,1.54,.46,amber,metal,.7854)
 b(0,4.4,71.31,1.07,1.07,.23,"A4EFD9",light,.7854)
end
local function skyline(root)
 local rng=Random.new(158)
 for i=0,29 do
  local a=i*tau/30
  local m=model("Sky cliffs",root)
  local base=A(0,a,0)*F(0,0,rng:NextNumber(113,136))
  for j=-1,1 do
   local y=rng:NextNumber(9,33)
   local frame=base*F(j*10,0,rng:NextNumber(-7,6))*A(0,j*.32,rng:NextNumber(-.16,.16))
   p(m,"Pillar",frame*F(0,y/2-9,0),24,y+18,24,({"7B95AD","8EA1AE","839DAF"})[2+j],rock,true)
   p(m,"Summit",frame*F(0,y,0),24.38,3.8,24.38,"65978C",grass)
  end
 end
 for i=0,13 do
  local a=i*tau/14
  local m=model("Floating isle",root)
  local base=A(0,a,0)*F(0,rng:NextNumber(31,59),rng:NextNumber(60,106))
  local d=rng:NextNumber(5,14)
  for j=0,3 do
   p(m,"Basalt",base*F(0,-d*.24*j,0)*A(0,.15*j,.05*j),d*(1-.19*j),d*.32,d*(1-.19*j),"526880",rock)
  end
  p(m,"Moss",base*F(0,d*.19,0),d*1.03,d*.11,d*1.03,"76B98C",grass)
  for side=-1,1,2 do
   p(m,"Hanging vine",base*F(d*.52*side,-.13*d,.1*d)*A(0,0,.033*side),.068*d,.65*d,.12*d,"39836E")
   p(m,"Glimmer",base*F(d*.52*side,-.49*d,.1*d)*A(.14,0,.7854),.088*d,.088*d,.088*d,"FFE095",light)
  end
  for j=-1,1 do
   p(m,"Shard",base*F(d*.23*j,d*.38,0)*A(.21,j,math.pi*.05*j),d*.12,d*(j==0 and .74 or .46),d*.12,j==0 and "AAFFEB" or "74BDC7",j==0 and light or smooth)
  end
 end
end

function Yard.new()
 local Grove=require(script.Parent.Grove)
 local root=model("StarfallGarden")
 paths(root)
 gate(root)
 skyline(root)
 local rng=Random.new(1190)
 local seed=0
 local function tree(x,z,kind,scale,base)
  seed+=1
  local t=Grove.tree(kind,scale,seed+291)
  t:PivotTo(F(x,(base or 0)-.1,z)*A(0,rng:NextNumber(-3,3),0))
  t.Parent=root
 end
 for _,d in {-1,1} do
  tree(d*32,23,d==-1 and 2 or 1,.88)
  tree(d*37,9,3,1.3)
  tree(d*28,41,d==1 and 2 or 1,.82)
  tree(d*34,38,1,1.18)
  tree(d*38,61,3,1.13)
  tree(d*21,63,2,.92)
  for j=0,7 do
   tree(d*rng:NextNumber(40,58),-39+j*11,j%4==0 and 1 or 3,rng:NextNumber(.9,1.65))
  end
 end
 for j=-4,4 do
  tree(j*9,-24-rng:NextNumber(0,11),j%4==1 and 2 or 3,rng:NextNumber(1.05,1.45))
 end
 for j=0,19 do
  local a=j*tau/20
  local cf=A(0,a,0)*F(0,0,85)
  local m=model("Hills",root)
  p(m,"Bank",cf*F(0,-2,0),32,18,23,"547085",rock,true)
  p(m,"Turf",cf*F(0,8,0),32.3,2,23.2,"5A956F",grass,true)
  if math.abs(cf.Z-52)>10 then tree(cf.X,cf.Z,3,rng:NextNumber(1.05,1.65),9) end
 end
 for _,sign in {-1,1} do
  for i=1,19 do
   local x=sign*rng:NextNumber(8.7,24)
   local z=(i<=8 and 24 or (i>13 and 62 or 35))+rng:NextNumber(-1,1)
   local m=model("Moon garden",root)
   for j=1,4 do
    local h=rng:NextNumber(.53,1.47)
    p(m,"Leaves",F(x+rng:NextNumber(-1.3,1.3),h*.28,z+rng:NextNumber(-.63,.63))*A(.19,j,.37),h*1.25,h,h,j%2==1 and "478C61" or "367762")
   end
   for j=-1,1 do
    local c=({"FFAC62","FFF0AD","F27B6D","9DEBD4"})[i%4+1]
    local f=F(x+j*.57,rng:NextNumber(1,1.42),z+.6)
    p(m,"Bloom",f*A(.27,j,.42),.46,.46,.46,c)
    p(m,"Pollen",f*F(0,.25,0),.21,.14,.21,"FFDA83",light)
   end
  end
 end
 return root
end
return Yard
