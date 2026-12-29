-- Client-only motion. The inventory and clickable slot numbers stay server-owned.
local Run = game:GetService("RunService")
local Spill = {duration = 1.5}
local CF, rot, V = CFrame.new, CFrame.Angles, Vector3.new

-- x, z, yaw, release order. Scatter the outer pieces first, then fill the centre.
local places = {
 {-2.08,   .32, -26, 4},
 {  .03,   .02,  14, 7},
 {  .13, -1.95, -19, 1},
 {  .98,  1.81,  37, 5},
 {-1.53, -1.43,  21, 2},
 { 2.12,   .47, -13, 0},
 { -.89,  1.71, -31, 6},
 { 1.84, -1.28,   9, 3},
}
function Spill.slot(center, i)
 local p = places[i]
 return center * CF(p[1], 0, p[2]) * rot(0, math.rad(p[3]), 0)
end

local function smooth(t)
 t = math.clamp(t, 0, 1)
 return t*t*(3-2*t)
end

-- One writer per model. Selecting a falling object takes over its current pose.
local active = {}
local function animate(model, start, duration, frame, finish)
 if active[model] then active[model].connection:Disconnect() end
 local motion = {size = model:GetScale()}
 active[model] = motion
 local function update()
  if active[model] ~= motion then return end
  local t = time() - start
  local live = model:IsDescendantOf(workspace)
  if live then frame(math.clamp(t, 0, duration)) end
  if not live or t >= duration then
   motion.connection:Disconnect()
   active[model] = nil
   if live and finish then finish() end
  end
 end
 motion.connection = Run.PreRender:Connect(update)
 update()
end

local release, interval = .29, .085
local lastDrop = release + (#places-1)*interval
local mouth = CF(-.67, 2.46, -.39)

function Spill.pour(bag, center, start)
 local origin = bag.Origin.CFrame
 local scale = bag:GetScale()
 local pivot = origin:ToObjectSpace(bag:GetPivot())
 local lip = CF(0, 2.04*scale, 0)
 local initial = origin*lip
 local tipped = center*mouth*rot(0, 0, math.rad(-119))
 animate(bag, start or time(), lastDrop+.32, function(t)
  local lift = smooth(t/release)
  local away = smooth((t-lastDrop)/.32)
  local shake = math.sin((t-release)*36)*lift*(1-away)
  local tip = initial:Lerp(tipped, lift)*rot(0, 0, .055*shake)
  tip += V(-.4*away, .63*math.sin(math.pi*lift) + .09*shake + 1.34*away, 0)
  local pose = tip*lip:Inverse()*pivot
  if away > 0 then bag:ScaleTo(scale*(1-.95*away)) end
  bag:PivotTo(pose)
 end, function() bag:Destroy() end)
end

-- Called immediately after a mesh is placed. A late mesh joins the same timeline
-- as its neighbours, so loading a new item cannot replay the whole shower.
function Spill.drop(model, center, i, start)
 local rest = model:GetPivot()
 local scale = model:GetScale()
 local order = places[i][4]
 local delay = release + order*interval
 local fall, bounce = (Spill.duration-lastDrop)*.8, (Spill.duration-lastDrop)*.2
 local source = (center*mouth).Position
 local spin = order%2 == 0 and 1 or -1
 animate(model, start or time(), delay+fall+bounce, function(t)
  local elapsed = t-delay
  local u = math.clamp(elapsed/fall, 0, 1)
  local v = math.clamp((elapsed-fall)/bounce, 0, 1)
  local pos = source:Lerp(rest.Position, .91*u + .09*v)
  local y = source.Y + (rest.Y-source.Y)*u*u + .15*4*v*(1-v)
  local lean = (1-u) - .12*4*v*(1-v)
  local size = .05 + .95*smooth(u/.48)
  if elapsed < 0 then
   -- Wait inside the sack, behind the fabric.
   model:PivotTo(center*CF(-1.35*smooth(t/release), 1.2+1.79*smooth(t/release), -.35))
  else
   model:PivotTo(CF(pos.X,y,pos.Z)*rest.Rotation*rot(.53*lean,spin*math.rad(47)*lean,-spin*lean*.29))
  end
  if model:GetScale() ~= scale*size then model:ScaleTo(scale*size) end
 end)
end

local function ribbon(part)
 local left, right = Instance.new("Attachment"), Instance.new("Attachment")
 left.Position, right.Position = V(-.09,0,0), V(.09,0,0)
 left.Parent, right.Parent = part, part
 local tail = Instance.new("Trail")
 tail.Attachment0, tail.Attachment1 = left, right
 tail.FaceCamera, tail.Lifetime, tail.LightEmission = true, .12, .65
 tail.Color = ColorSequence.new(Color3.fromRGB(255,221,157), Color3.fromRGB(138,241,207))
 tail.Transparency = NumberSequence.new(.32,1)
 tail.Parent = part
end

function Spill.fly(model, goal, done)
 local initial = model:GetPivot()
 local initialSize = model:GetScale()
 local scale = active[model] and active[model].size or initialSize
 -- Attach at normal size even when selected just as the item leaves the sack.
 if scale ~= initialSize then model:ScaleTo(scale) end
 local part = model:FindFirstChildWhichIsA("BasePart", true)
 if part then ribbon(part) end
 local height = math.clamp((goal.Position-initial.Position).Magnitude*.22, 1.7, 3.2)
 local duration = .53
 animate(model, time(), duration, function(t)
  local u = t/duration
  local arc = 4*u*(1-u)
  local pose = initial:Lerp(goal, smooth(u)) + V(0,height*arc,0)
  model:PivotTo(pose*rot(-.23*arc,.36*arc,0))
  local size = initialSize + (scale-initialSize)*smooth(u/.24)
  model:ScaleTo(size*(1-.8*smooth((u-.24)/.76)))
 end, function()
  model:Destroy()
  if done then done() end
 end)
end

return Spill
