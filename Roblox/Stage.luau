local Stage={}
local V,C,A=Vector3.new,CFrame.new,CFrame.Angles
Stage.mat=C(10,3.04,0)*A(0,-math.pi/2,0)
Stage.front=C(.42,3.11,-9.6)
Stage.orb=C(-10,5.25,0)*A(0,math.pi/2,0)
Stage.seat=C(-2.6,0,-13.6)
function Stage.bin(i) return Stage.mat*C((i-3)*3,0,-3.15) end
function Stage.item(i)
 return Stage.mat*C(((i-1)%4-1.5)*3.1,0,i>4 and 2.67 or -.18)*A(0,math.rad((i*37)%42-21),0)
end
function Stage.cam(view,ratio)
 local x=math.max(1,1.52/ratio)
 if view=="table" then
  return CFrame.lookAt(V(10-10*x,3.35+10.2*x,0),V(10,3.35,0)),50
 elseif view=="tower" then
  return CFrame.lookAt(V(-10+11*x,5+2*x,0),V(-10,4.7,0)),49
 end
 local k=math.max(1,1.4/ratio)
 return CFrame.lookAt(V(0,4.4+2.2*k,-10+10.5*k),V(0,4.4,-10)),48
end
function Stage.tower(parent)
 local m=Instance.new("Model") m.Name="Observatory" m.Parent=parent
 local base=C(-10,0,0)*A(0,math.pi/2,0)
 local function part(cf,size,hex,mat,shape)
  local p=Instance.new("Part") p.Size=size p.Anchored=true p.CanCollide=false
  p.CFrame=base*cf p.Color=Color3.fromHex(hex)
  p.Material=mat or Enum.Material.SmoothPlastic
  if shape then p.Shape=shape end
  p.Parent=m return p
 end
 local function cyl(x,y,z,r,h,c)
  return part(C(x,y,z)*A(0,0,math.pi/2),V(h,r,r),c,Enum.Material.SmoothPlastic,Enum.PartType.Cylinder)
 end
 local g="FFBF42"
 local dark="382659"
 local neon=Enum.Material.Neon
 for i=-1,1,2 do
  for j=0,6 do
   local h=6+j*.94
   local x=(3.9+j*.96)*i
   cyl(x,h/2,-4,1.3,h,j%2==0 and "51397B" or "57478B")
   cyl(x,h,-4,1.46,.22,g)
   part(C(x,h+1,-4)*A(0,0,.785),V(1.05,1.05,1.05),"93EDFF",neon)
  end
 end
 for j=1,3 do
  local r=3+j*.53
  for k=1,32 do
   local a=k*math.pi/16
   part(C(math.sin(a)*r,5.25+math.cos(a)*r,-3.4)*A(0,0,-a),V(r*.199,.13,.18),j==2 and "CA9BFD" or g,j==2 and neon or nil)
  end
 end
 for k=1,12 do
  local a=k*math.pi/6
  part(C(math.sin(a)*3.95,5.25+math.cos(a)*3.95,-3.16)*A(0,0,-a+.785),V(.4,.4,.4),"FFF3A1",neon)
 end
 cyl(0,.35,0,5,.7,dark)
 cyl(0,.78,0,5.1,.18,g)
 cyl(0,1.94,0,3.6,2.2,"483479")
 for i=0,9 do local a=i*math.pi/5 cyl(math.cos(a)*1.8,1.95,math.sin(a)*1.8,.22,2.18,g) end
 cyl(0,3.15,0,4.75,.34,g) cyl(0,3.4,0,4.1,.2,"9661F4",neon)
 local orb=part(C(0,5.25,0),V(2.94,2.94,2.94),"B260FF",Enum.Material.Glass,Enum.PartType.Ball)
 orb.Name="Orb" orb.Transparency=.22
 local core=part(C(0,5.25,0),V(2.35,2.35,2.35),"AB66FF",neon,Enum.PartType.Ball)
 core.Name="Core"
 part(C(-.68,6.06,1.01),V(.49,.49,.49),"FFF5FF",neon,Enum.PartType.Ball)
 local light=Instance.new("PointLight") light.Color=Color3.fromHex("CD91FF") light.Brightness=2 light.Range=15 light.Parent=orb
 return m
end
return Stage
