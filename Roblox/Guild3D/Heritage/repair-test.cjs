// Local Studio stress check. Run from Heritage, keep the test place out of the game export.
const fs=require('node:fs'),path=require('node:path')
const source=fs.readFileSync('Lootkeeper-Heritage-HD.rbxlx','utf8')
const script=fs.readFileSync('Client.luau','utf8')
const test=`
local function exercise()
 local t=time()
 repeat task.wait(.1) until s and not lock
 local loaded=0
 for id=0,83 do
  if R.bin(id) then
   A.item(id):Destroy() loaded+=1
  end
 end
 gui:SetAttribute("StressProducts",loaded)
 begin()
 local function step(a,i)
  local r=rev
  request(a,i)
  repeat task.wait(.1) until rev>r and not lock
 end
 for k=1,8 do
  step("buy") step("open")
  for i=1,6 do step("tap",i) end
  if s.phase=="parcel" then
   step("unfold")
   while s.phase=="pack" do step("pack",s.need[1]) end
   step("send")
  end
  if k==2 or k==8 then
   gui:SetAttribute("BeforeRepair",k)
   prepareUpgrade()
   repeat task.wait(.1) until s.phase=="offer" and not lock
   gui:SetAttribute("AfterRepair",k)
   task.wait(4)
  end
 end
 gui:SetAttribute("Finished",time()-t)
end
task.spawn(function()
 local ok,msg=pcall(exercise)
 if not ok then gui:SetAttribute("TestError",tostring(msg)) warn("TestError",msg) end
end)
`
const first=script.replace('remote:FireServer("ready",0,0)',test+'\nremote:FireServer("ready",0,0)')
// Shorten animation waits between steps for QA only. Keep repair animation and load path intact.
let fast=first
let start=fast.indexOf('local function change(prev,act,i)'),end=fast.indexOf('request=function(act,i)')
fast=fast.slice(0,start)+fast.slice(start,end).replaceAll('task.wait(1.51)','task.wait(.12)').replaceAll('task.wait(1.55)','task.wait(.12)')+fast.slice(end)
if(!source.includes(script)||first===script)throw Error('Missing client')
const dest=path.resolve('../../../.codex-cache/tmp/Heritage-Repair-QA.rbxlx')
fs.writeFileSync(dest,source.replace(script,fast))
console.log(dest)