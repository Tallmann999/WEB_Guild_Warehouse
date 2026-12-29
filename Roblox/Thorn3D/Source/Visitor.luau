-- Client-side NPC. All geometry is local to this module, no publishing or asset IDs.
local assets = game:GetService("AssetService")
local encoding = game:GetService("EncodingService")
local http = game:GetService("HttpService")
local run = game:GetService("RunService")
local function unpackData(folder)
 local chunks = folder:GetChildren()
 table.sort(chunks,function(a,b) return a.Name < b.Name end)
 local values={}
 for _,v in chunks do table.insert(values,v.Value) end
 return encoding:DecompressBuffer(encoding:Base64Decode(buffer.fromstring(table.concat(values))),Enum.CompressionAlgorithm.Zstd)
end
local motion=http:JSONDecode(script.Motion.Value)
local Visitor={}
Visitor.__index=Visitor
local texture
local function material()
 if not texture then
  texture=assert(assets:CreateEditableImage({Size=Vector2.new(1024,1024)}),"Cannot allocate NPC image")
  texture:WritePixelsBuffer(Vector2.zero,texture.Size,unpackData(script.Atlas))
 end
 return Content.fromObject(texture)
end
local function buildMesh(self,parts,pos)
 local em=assert(assets:CreateEditableMesh(),"Cannot allocate mesh")
 local lo,hi=Vector3.one*100,Vector3.one*-100
 for _,part in parts do
  local points=part.verts
  for i=1,#points,3 do
   local p=Vector3.new(points[i],points[i+1],points[i+2])*self.scale
   lo=lo:Min(p) hi=hi:Max(p)
  end
 end
 local mid=(lo+hi)*0.5
 local boneIds={}
 local function bind(k)
  if k=="" then return nil end
  if boneIds[k] then return boneIds[k] end
  local parent=bind(motion.bone[k][1])
  boneIds[k]=em:AddBone({Name=k,ParentId=parent,CFrame=CFrame.new(pos(k)-mid),Virtual=false})
  return boneIds[k]
 end
 for k in motion.bone do bind(k) end
 for _,part in parts do
  local v,n={},{}
  local points=part.verts
  for i=1,#points,3 do
   local id=em:AddVertex(Vector3.new(points[i],points[i+1],points[i+2])*self.scale-mid)
   em:SetVertexBones(id,{boneIds[part.bone]})
   em:SetVertexBoneWeights(id,{1})
   table.insert(v,id)
   table.insert(n,em:AddNormal())
  end
 local uv=part.uv
 local ids={}
 local function id(i)
  local key=uv[i]*10000000+uv[i+1]
  if not ids[key] then ids[key]=em:AddUV(Vector2.new(uv[i],1-uv[i+1])) end
  return ids[key]
 end
 for j,face in part.tri do
  local a,b,c=face[1]+1,face[2]+1,face[3]+1
  local f=em:AddTriangle(v[a],v[b],v[c])
  em:SetFaceNormals(f,{n[a],n[b],n[c]})
  local i=6*j-5
  em:SetFaceUVs(f,{id(i),id(i+2),id(i+4)})
 end
 end
 em:RemoveUnused()
 self.source=em
 local obj=assets:CreateMeshPartAsync(Content.fromObject(em),{CollisionFidelity=Enum.CollisionFidelity.Box})
 obj.Size=hi-lo
 obj.TextureContent=material()
 obj.Name="Hunter"
 obj.Anchored=true obj.CanCollide=false obj.CanQuery=false obj.CanTouch=false
 obj.Material=Enum.Material.SmoothPlastic
 obj.Parent=self.model
 self.mesh=obj self.offset=CFrame.new(mid)
 for _,b in obj:GetChildren() do if b:IsA("Bone") then b:Destroy() end end
 self.bones.Root.Parent=obj
 self.bones.Root.CFrame=CFrame.new(-mid)
 self.model:SetAttribute("Faces",#em:GetFaces())
end
local function pose(frame,key,scale)
 local a=frame[key]
 if not a then return CFrame.identity end
 return CFrame.new((a[4] or 0)*scale,(a[5] or 0)*scale,(a[6] or 0)*scale)*CFrame.Angles(a[1],a[2],a[3])
end
function Visitor:updatePose(clock,weight)
 local i,j=(clock%1)*30,(self.elapsed%3)*10
 for name,b in self.bones do
  local function at(sequence,t)
   local k=math.floor(t)+1
   return pose(sequence[k],name,self.scale):Lerp(pose(sequence[k+1],name,self.scale),t%1)
  end
  b.Transform=at(motion.idle,j):Lerp(at(motion.walk,i),weight)
 end
 self.mesh.CFrame=self.root.CFrame*self.offset
end
function Visitor.new(parent,scale)
 local self=setmetatable({parts={},bones={},scale=scale or 1,elapsed=0,phase=0},Visitor)
 local model=Instance.new("Model") model.Name="Thorn"
 local root=Instance.new("Part") root.Name="HumanoidRootPart" root.Anchored=true
 root.Transparency=1 root.CanCollide=false root.CanQuery=false root.CanTouch=false root.Size=Vector3.one*.2
 root.Parent=model model.PrimaryPart=root self.root=root self.model=model
 local function pos(k)
  if k=="" then return Vector3.zero end
  local a=motion.bone[k]
  return Vector3.new(a[2],a[3],a[4])*self.scale
 end
 local function create(name)
  if name=="" then return root end
  if self.bones[name] then return self.bones[name] end
  local p=motion.bone[name][1]
  local b=Instance.new("Bone") b.Name=name b.CFrame=CFrame.new(pos(name)-pos(p)) b.Parent=create(p)
  self.bones[name]=b return b
 end
 for name in motion.bone do create(name) end
 buildMesh(self,http:JSONDecode(buffer.tostring(unpackData(script.Geometry))),pos)
 self.parent=parent
 self:updatePose(0,0)
 model.Parent=parent
 return self
end
function Visitor:approach(door,counter)
 assert(not self.connection,"Already active")
 local diff=counter-door
 assert(diff.Magnitude>0.1 and math.abs(diff.Y)<.01,"Use distinct points at floor level")
 local travel=diff.Magnitude/(2.4*self.scale)
 local turn=.75
 self.elapsed=0 self.phase=0 self.leaving=false self.travel=travel
 local look=CFrame.lookAt(door,door-diff).Rotation
 self.model.Parent=self.parent
 self.model:SetAttribute("State","Approach")
 self.connection=run.PreRender:Connect(function(dt)
  self.elapsed+=dt
  local t=self.elapsed
  local p,yaw,weight=math.min(t/travel,1),0,1
  local state="Approach"
  if t>=travel then
   state="Waiting" weight=0
   if self.leaving then
    local u=t-self.leaving
    yaw=math.pi*math.min(u/turn,1)
    if u<turn then
     state="Turn" weight=.45
    else
     state="Leave" weight=1 p=math.max(0,1-(u-turn)/travel)
     if p<=0 then self.connection:Disconnect() self.connection=nil self.model.Parent=nil return end
    end
   end
  end
  if self.model:GetAttribute("State")~=state then self.model:SetAttribute("State",state) end
  self.phase+=dt*(state=="Turn" and 1.33 or weight)
  if state=="Approach" then weight=math.min(1,(travel-t)/.19,t/.19)
  elseif state=="Turn" then weight*=math.min(1,(t-self.leaving)/.15)
  elseif state=="Leave" then weight=math.min(1,.45+(t-self.leaving-turn)/.25) end
  self.root.CFrame=CFrame.new(door:Lerp(counter,p))*look*CFrame.Angles(0,yaw,0)
  self:updatePose(self.phase,weight)
 end)
end
function Visitor:depart()
 if self.connection and not self.leaving then self.leaving=math.max(self.elapsed,self.travel) end
end
function Visitor:destroy()
 if self.connection then self.connection:Disconnect() self.connection=nil end
 self.model:Destroy()
 self.source:Destroy()
 table.clear(self.parts)
end
return Visitor
