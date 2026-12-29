local service=game:GetService("AssetService")
local enc=game:GetService("EncodingService")
local folder=script.Parent:WaitForChild("Sculpt")
local active={} local busy=false
local M={}
local function dispose(id,item)
 item.part:Destroy() item.geom:Destroy()
 if item.tex then item.tex:Destroy() end
 active[id]=nil
end
local function reclaim(limit)
 local idle={} local live=0
 for id,it in pairs(active) do
  live+=1
  if it.count==0 then table.insert(idle,id) end
 end
 table.sort(idle,function(a,b)return active[a].last<active[b].last end)
 for k=1,math.min(#idle,math.max(0,live-limit)) do dispose(idle[k],active[idle[k]]) end
end
local function build(id)
 local code=require(folder["I"..id])
 local data=enc:DecompressBuffer(enc:Base64Decode(buffer.fromstring(code)),Enum.CompressionAlgorithm.Zstd)
 local index=0
 local function u() index+=2 return buffer.readu16(data,index-2) end
 local function num() index+=2 return buffer.readi16(data,index-2)*.0001 end
 local nv,nf,w,h=u(),u(),u(),u()
 local em=assert(service:CreateEditableMesh(),"Mesh memory")
 local v,uv,col={},{},{}
 for i=0,nv-1 do
  local x,y,z=num(),num(),num()
  v[i]=em:AddVertex(Vector3.new(x,y,z))
  local r,g,b=buffer.readu8(data,index),buffer.readu8(data,index+1),buffer.readu8(data,index+2)
  index+=3
  local tu,tv=u()/65535,u()/65535
  if w>0 then uv[i]=em:AddUV(Vector2.new(tu,tv)) else col[i]=em:AddColor(Color3.fromRGB(r,g,b),1) end
 end
 for i=1,nf do
  local a,b,c=u(),u(),u()
  local face=em:AddTriangle(v[a],v[b],v[c])
  if w>0 then em:SetFaceUVs(face,{uv[a],uv[b],uv[c]}) else em:SetFaceColors(face,{col[a],col[b],col[c]}) end
 end
 -- Stream a single writable buffer. Keep immutable topology after construction.
 local fixed=service:CreateEditableMeshAsync(Content.fromObject(em),{FixedSize=true})
 if fixed then em:Destroy() em=fixed end
 local mesh=service:CreateMeshPartAsync(Content.fromObject(em),{CollisionFidelity=Enum.CollisionFidelity.Box})
 mesh.Anchored=true mesh.CanCollide=false mesh.CanTouch=false mesh.Color=Color3.new(1,1,1) mesh.Name="I"..id
 mesh.Material=Enum.Material.SmoothPlastic
 local tex
 if w>0 then
  tex=assert(service:CreateEditableImage({Size=Vector2.new(w,h)}),"Texture memory")
  local pixels=buffer.create(w*h*4) buffer.copy(pixels,0,data,index,w*h*4)
  tex:WritePixelsBuffer(Vector2.zero,Vector2.new(w,h),pixels)
  mesh.TextureContent=Content.fromObject(tex)
 end
 return {part=mesh,geom=em,tex=tex,count=0,last=time()}
end
function M.get(id)
 while busy and not active[id] do task.wait() end
 if not active[id] then
  reclaim(8) busy=true
  local ok,res=pcall(build,id)
  if not ok then
   reclaim(0) task.wait(.12) ok,res=pcall(build,id)
  end
  busy=false
  if not ok then warn("Guild mesh",id,res) return nil end
  active[id]=res
 end
 local it=active[id]
 it.count+=1 it.last=time()
 local p=it.part:Clone()
 p.Destroying:Once(function() it.count-=1 it.last=time() end)
 return p
end
return M
