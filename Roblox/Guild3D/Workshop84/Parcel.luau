-- The box lives on the workbench, local +Z faces the player.
local Run=game:GetService("RunService")
local V,CF,rot,hex=Vector3.new,CFrame.new,CFrame.Angles,Color3.fromHex
local Parcel={}
Parcel.__index=Parcel
local function part(parent,name,cf,size,color,material)
 local p=Instance.new("Part")
 p.Anchored=true p.CanCollide=false p.CanTouch=false p.CanQuery=false
 p.CastShadow=false p.Name=name p.Material=material or Enum.Material.Cardboard
 p.Size=size p.CFrame=cf p.Color=hex(color) p.Parent=parent
 return p
end
local pivot=CF(0,.71,-.94)
function Parcel.new(parent,origin,gift,count)
 local base=CF(origin+V(10.26,3.126,-13.5))*rot(0,-math.pi/2,0)
 local box=Instance.new("Model")
 box.Name="OpenParcel"
 local lid=Instance.new("Model")
 lid.Name="Cover" lid.Parent=box
 local fold=Instance.new("Model") fold.Name="Fold" fold.Parent=box
 local function strip(name,x,y,z,w,h,d,color,mat)
  return part(box,name,base*CF(x,y,z),V(w,h,d),color,mat)
 end
 local body,edge,ribbon="CB8751","FFCE88","AF3451"
 if gift then body,edge,ribbon="186466","FFDD97","F3AF3C"
 elseif count==4 then body,edge,ribbon="604277","E7C3FF","E0A24D" end
 strip("Base",0,.065,0,3.34,.13,1.98,body)
 strip("Velvet",0,.146,0,3.22,.048,1.83,"482C34",Enum.Material.Fabric)
 strip("Divider",0,.30,0,.06,.26,1.81,edge)
 if count>2 then strip("Separator",0,.30,0,3.14,.26,.055,edge) end
 for _,sign in {-1,1} do
  strip("End",1.615*sign,.38,0,.11,.64,1.98,body)
  strip("Panel",0,.38,.935*sign,3.18,.64,.105,body)
  strip("Piping",1.615*sign,.69,0,.13,.06,2,edge)
  strip("Rim",0,.69,.938*sign,3.2,.06,.122,edge)
  strip("Band",0,.369,.995*sign,.32,.704,.019,ribbon,Enum.Material.Fabric)
 end
 local plaque=strip("Seal",0,.37,1.022,.32,.32,.058,"F8B849",Enum.Material.Metal)
 plaque.CFrame*=rot(0,0,math.pi/4)
 local function top(name,x,y,z,w,h,d,color,mat)
  return part(lid,name,base*pivot*CF(x,y,z),V(w,h,d),color,mat)
 end
 top("Lid",0,.081,.32,3.43,.152,.79,edge)
 top("Paper",0,-.006,.32,3.18,.023,.55,"FFE3AF")
 for _,sign in {-1,1} do
  top("Border",sign*.95,-.027,.32,1.13,.027,.026,"BA774A")
 end
 top("Silk",0,-.024,.32,.27,.029,.74,ribbon)
 local emblem=top("Mark",0,-.055,.34,.25,.04,.25,"FFD679",Enum.Material.Metal)
 emblem.CFrame*=rot(0,math.pi/4,0)
 top("Ribbon",0,.166,.32,.33,.027,.79,ribbon,Enum.Material.Fabric)
 local function flap(name,x,y,z,w,h,d,color,mat)
  return part(fold,name,base*pivot*CF(x,y,z),V(w,h,d),color,mat)
 end
 flap("Leaf",0,.081,1.34,3.43,.152,1.25,edge)
 flap("Ribbon",0,.166,1.34,.33,.027,1.25,ribbon,Enum.Material.Fabric)
 flap("Ribbon",0,.17,.94,3.44,.029,.21,ribbon,Enum.Material.Fabric)
 flap("Wax",0,.21,.94,.41,.061,.41,"C83946",Enum.Material.SmoothPlastic)
 flap("Stamp",0,.254,.94,.227,.035,.227,"FFCD64",Enum.Material.Metal)
 box.WorldPivot=base lid.WorldPivot=base*pivot fold.WorldPivot=base*pivot*CF(0,0,.715)
 box.Parent=parent
 return setmetatable({base=base,box=box,lid=lid,fold=fold},Parcel)
end
function Parcel:move(open)
 local start=time()
 repeat
  Run.PreRender:Wait()
  local t=math.clamp((time()-start)/.33,0,1)
  local f=t*t*(3-2*t)
  local a=open and f or 1-f
  local pose=self.base+V(0,math.sin(t*math.pi)*.09,0)
  self.box:PivotTo(pose)
  local edge=pose*pivot*rot(-1.67*a,0,0)
  self.lid:PivotTo(edge)
  self.fold:PivotTo(edge*CF(0,0,.715)*rot(-2.51*a,0,0))
 until t>=1
end
function Parcel:spot(j,count)
 local x=count==2 and (j-1.5)*1.4 or ((j-1)%2-.5)*1.39
 local z=count<=2 and 0 or (j<=2 and -.41 or .41)
 return self.base*CF(x,.45,z)*rot(0,(j%2==1 and .18 or -.18),0)
end
function Parcel:destroy() self.box:Destroy() end
return Parcel
