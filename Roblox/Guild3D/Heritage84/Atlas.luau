local A=game:GetService("AssetService")
local E=game:GetService("EncodingService")
local G=script.Parent
local db=require(G:WaitForChild("Layout"))
local data=G:WaitForChild("Library")
local M={}
local function unpacked(key)
 local t={}
 for _,s in data:WaitForChild(key):GetChildren() do t[tonumber(s.Name)]=s.Value end
 return E:DecompressBuffer(E:Base64Decode(buffer.fromstring(table.concat(t))),Enum.CompressionAlgorithm.Zstd)
end
-- One texture set per material shared by every stage and every mesh.
local maps,images={},{}
local surfaces=require(G:WaitForChild("SurfaceMaps"))
local bases={Oak=Enum.Material.Wood,Floor=Enum.Material.WoodPlanks,Lime=Enum.Material.Plaster,
 Slate=Enum.Material.Slate,Roof=Enum.Material.RoofShingles,Cloth=Enum.Material.Fabric,Details=Enum.Material.SmoothPlastic}
local function getMaps(name)
 if not maps[name] then
  local layer={}
  local contents={}
  for _,kind in {"ColorMap","NormalMap","RoughnessMap","MetalnessMap"} do
   local spec=surfaces[name][kind]
   if not spec then continue end
   local size=Vector2.new(spec.width,spec.width*9/16)
   local img=A:CreateEditableImage({Size=size})
   if img then
    img:WritePixelsBuffer(Vector2.zero,size,unpacked(spec.block))
    table.insert(images,img)
    contents[kind]=Content.fromObject(img)
   end
  end
  layer.color=contents.ColorMap
  if layer.color then
   local ok,surface=pcall(A.CreateSurfaceAppearanceAsync,A,contents)
   if ok then layer.appearance=surface
   else warn("SurfaceAppearance",name,surface) end
  end
  maps[name]=layer
 end
 return maps[name]
end
function M.wood(p)
 local oak=getMaps("Oak")
 if not oak.color then return end
 local faces=p.Name=="Side" and {Enum.NormalId.Right,Enum.NormalId.Left}
  or p.Name=="Crown" and {Enum.NormalId.Top}
  or {Enum.NormalId.Back,Enum.NormalId.Front,Enum.NormalId.Top}
 for _,face in faces do
  local t=Instance.new("Texture")
  t.Face=face t.ColorMapContent=oak.color
  t.StudsPerTileU=3.12 t.StudsPerTileV=1.755
  t.OffsetStudsV=p.Position.Y%1.755
  t.Transparency=.18 t.Parent=p
 end
end
-- Keep static geometry out of the device editable-memory pool. The handles
-- are local to this DataModel. No uploads or asset IDs are involved.
local function commit(obj)
 local content=Content.fromObject(obj)
 local ok,result,saved=pcall(A.CreateDataModelContentAsync,A,content)
 if ok and result==Enum.CreateContentResult.Success then
  obj:Destroy()
  return saved,nil
 end
 return content,obj
end
local function part(spec,tex)
 local data=unpacked(spec.key)
 local e=assert(A:CreateEditableMesh(),"Mesh memory")
 local nv,nf=buffer.readu16(data,0),buffer.readu16(data,2)
 local v,uv,norm={},{},{}
 local o=4
 for i=0,nv-1 do
  if i%2000==1999 then task.wait() end
  v[i]=e:AddVertex(Vector3.new(buffer.readf32(data,o),buffer.readf32(data,o+4),buffer.readf32(data,o+8)))
  norm[i]=e:AddNormal(Vector3.new(buffer.readi8(data,o+12),buffer.readi8(data,o+13),buffer.readi8(data,o+14)).Unit)
  uv[i]=e:AddUV(Vector2.new(buffer.readf32(data,o+16),buffer.readf32(data,o+20)))
  o+=24
 end
 for i=1,nf do
  if i%1000==0 then task.wait() end
  local a,b,c=buffer.readu16(data,o),buffer.readu16(data,o+2),buffer.readu16(data,o+4)
  o+=6
  local f=e:AddTriangle(v[a],v[b],v[c])
  e:SetFaceUVs(f,{uv[a],uv[b],uv[c]})
  e:SetFaceNormals(f,{norm[a],norm[b],norm[c]})
 end
 local source,editable=commit(e)
 local p=A:CreateMeshPartAsync(source,{CollisionFidelity=Enum.CollisionFidelity.Box})
 p.Color=Color3.new(1,1,1)
 if spec.mat then
  p.Material=bases[spec.mat]
  local texSet=getMaps(spec.mat)
  local tint=Color3.fromHex(spec.tint or "ffffff")
  if texSet.appearance then
   local sa=texSet.appearance:Clone()
   sa.Color=tint sa.Name=spec.mat sa.Parent=p
  elseif texSet.color then
   p.TextureContent=texSet.color p.Color=tint
  else
   p.Color=tint
  end
 else
  p.Material=Enum.Material.SmoothPlastic
  p.TextureContent=tex
 end
 p.Anchored=true p.CanCollide=false p.CanTouch=false p.CanQuery=false p.DoubleSided=true
 p.Name=spec.name p.Position=Vector3.new(table.unpack(spec.center))
 p:SetAttribute("At",spec.t)
 if spec.name=="Glass" then p.Transparency=.65 p.CastShadow=false end
 return p,editable
end
function M.load(key,progress)
 local model=Instance.new("Model") model.Name=key
 local d=db[key] local size=Vector2.new(d.size,d.size)
 local tex=assert(A:CreateEditableImage({Size=size}),"Texture memory")
 tex:WritePixelsBuffer(Vector2.zero,size,unpacked(key.."Tex"))
 local source,editable=commit(tex)
 local bundle={model=model,texture=editable,meshes={}}
 local function layer(name)
  local dim=Vector2.new(d.detail,d.detail)
  local map=A:CreateEditableImage({Size=dim})
  if not map then return nil end
  map:WritePixelsBuffer(Vector2.zero,dim,unpacked(key..name))
  local content,keep=commit(map)
  if keep then table.insert(bundle.meshes,keep) end
  return content
 end
 local ok,msg=pcall(function()
  for i,spec in d.parts do
   local p,e=part(spec,source)
   if d.detail then
    local built,appearance=pcall(function()
     return A:CreateSurfaceAppearanceAsync({ColorMap=source,NormalMap=layer("Normal"),RoughnessMap=layer("Rough")})
    end)
    if built and appearance then appearance.Name="Material" appearance.Parent=p end
   end
   p.Parent=model
   if e then table.insert(bundle.meshes,e) end
   if progress then progress(i/#d.parts) end
  end
 end)
 if not ok then M.release(bundle) error(msg) end
 return bundle
end
function M.release(bundle)
 bundle.model:Destroy()
 for _,e in bundle.meshes do e:Destroy() end
 if bundle.texture then bundle.texture:Destroy() end
end
local stock={} local active=0 local loading={}
local function cached(key)
 while not stock[key] and (loading[key] or active>=2) do task.wait() end
 if not stock[key] then
  loading[key]=true active+=1
  local ok,value=pcall(M.load,key)
  loading[key]=nil active-=1
  if not ok then error(value) end
  stock[key]=value
 end
 return stock[key].model
end
function M.item(id)
 return cached("I"..id):FindFirstChildWhichIsA("BasePart"):Clone()
end
function M.actor(id)
 if not db[id] or not db[id].height then return nil end
 return cached(id):Clone(),db[id]
end
return M