-- Internal item keys are web ID + 1 in arrays. Values on slots remain original web IDs.
local R={}
local costs={repair=30,borin=120,grik=240,tower=1000}
local people={"Torn","Mirra","Finn","Rowan","Bran"}
local recipes={{6,38},{16,8,2},{0,1,6,0,1,6},{38,38,31,31,32,32},{18,19,24},{7,11,15,12},{30,32,35,39},{24,26,18,19,15}}
local customers={"Gaston","Elmir","Elmir","Gaston","Hald","Lyra","Taven","Bran"}
local function prepare(s)
 s.phase="offer"
 s.seller=people[(s.bought*3)%5+1]
 s.bag={} s.hidden=0 s.packed={}
end
function R.new()
 local s={gold=80,bought=0,sent=0,stage=0,step=0,stock=table.create(89,0),need={},price=10,pay=0,client="",borin=false,grik=false,guild=false,auto=false,assist=true,tower=false,route=0,contract=0,seals=table.create(5,false),relics=table.create(5,0),pending=0,revealed=0,repaired=0,cleaned=table.create(4,false),deliveries=0,visits=0,chosen=false}
 prepare(s) return s
end
local function plan(s)
 s.bought+=1
 local n=s.bought
 s.pay=0
 s.need={}
 local rid=s.sent<4 and s.sent+1 or 5+(s.sent-4)%4
 local order=n<3 or n==5 or n>=8
 if order then
  s.client=customers[rid]
  s.need=table.clone(recipes[rid])
  s.pay=({40,60,110,90,145,160,175,195})[rid]
  if s.contract>0 then
   s.need=table.clone(recipes[4]) s.client="Gaston" s.pay=165
  end
  if s.route>0 then
   s.need=table.clone(({{66,16,8,68,70},{50,6,39,38,31},{69,71,75,82,17}})[s.route])
   s.client=({"Elmir","Gaston","Lyra"})[s.route] s.pay=s.route==3 and 540 or 420
  end
 end
 local batch=table.clone(s.need)
 while #batch<8 do table.insert(batch,math.random(0,83)) end
 for i=8,2,-1 do local j=math.random(i) batch[i],batch[j]=batch[j],batch[i] end
 if n==1 then batch={19,6,16,2,8,38,15,24} end
 s.bag=batch s.phase="sack"
 s.hidden=n>1 and math.random(8) or 0
 if s.route>0 then s.hidden=table.find(batch,s.need[1]) or 1 end
end
function R.seals(s)
 local n=0 for _,v in ipairs(s.seals) do if v then n+=1 end end return n
end
function R.step(s,act,i)
 if type(i)~="number" or i%1~=0 or i<0 or i>100 then return false end
 local p=s.phase
 if act=="buy" and p=="offer" and s.gold>=s.price then
  s.gold-=s.price plan(s)
 elseif act=="open" and p=="sack" then s.phase="sort"
 elseif act=="tap" and p=="sort" and s.bag[i] and s.bag[i]>=0 then
  local id=s.bag[i]
  if s.hidden==i then
   s.hidden=0 s.gold+=7
  else
   s.stock[id+1]+=1 s.bag[i]=-1
   local remain=false for _,v in ipairs(s.bag) do if v>=0 then remain=true end end
   if not remain then
    if s.bought%3==0 then s.pending+=1 end
    if #s.need>0 then s.phase="pack" else prepare(s) end
   end
  end
 elseif act=="pack" and p=="pack" and table.find(s.need,i) and s.stock[i+1]>0 then
  table.remove(s.need,table.find(s.need,i)) table.insert(s.packed,i) s.stock[i+1]-=1
  if #s.need==0 then s.phase="send" end
 elseif act=="send" and p=="send" then
  s.gold+=s.pay s.sent+=1
  if s.contract>0 then s.contract-=1 end
  if s.sent%2==0 then s.visits+=1 end
  if s.sent==2 then s.phase="repair"
  elseif s.sent==3 then s.phase="borin"
  elseif s.grik and not s.guild then s.phase="guild"
  elseif not s.grik and s.stage==2 and s.gold>=250 then s.phase="grik"
  elseif s.guild and not s.tower and s.gold>=1010 then s.phase="tower"
  elseif s.tower then s.phase="map" s.route=0
  else
   if s.sent==4 then s.stage=2 end
   prepare(s)
  end
 elseif act=="upgrade" and costs[p] and s.gold>=costs[p]+10 then
  s.gold-=costs[p]
  if p=="repair" then s.phase="clean"
  elseif p=="borin" then s.borin=true s.phase="contract"
  elseif p=="grik" then s.grik=true prepare(s)
  else s.tower=true s.auto=false s.phase="orb" end
 elseif act=="clean" and p=="clean" then
  if i==0 then i=table.find(s.cleaned,false) end
  if not i or i<1 or i>4 or s.cleaned[i] then return false end
  s.cleaned[i]=true
  s.repaired+=1 if s.repaired>=4 then s.stage=1 prepare(s) end
 elseif act=="sign" and p=="contract" then s.contract=i==1 and 3 or 0 prepare(s)
 elseif act=="found" and p=="guild" then s.guild=true s.auto=i==1 s.assist=true prepare(s)
 elseif act=="auto" and s.guild and not s.tower then s.auto=not s.auto if s.auto then s.assist=true end
 elseif act=="assist" and s.borin then s.assist=not s.assist if not s.assist then s.auto=false end
 elseif act=="wipe" and p=="orb" then s.phase="map"
 elseif act=="route" and p=="map" and (i==1 or i==2 or i==3 and R.seals(s)==5) then s.route=i prepare(s)
 elseif act=="study" and s.pending>0 then
  s.pending-=1 local r=1+s.revealed%5 s.revealed+=1 s.relics[r]+=1
 elseif (act=="sell" or act=="gift") and i>=1 and i<=5 and s.relics[i]>0 then
  if act=="gift" then
   if s.seals[i] then return false end s.seals[i]=true
  else s.gold+=35 end s.relics[i]-=1
 elseif act=="extra" and s.visits>0 and i<=83 and s.stock[i+1]>0 then
  local reserved=0 for _,id in ipairs(s.need) do if id==i then reserved+=1 end end
  if s.stock[i+1]<=reserved then return false end
  s.stock[i+1]-=1 s.visits-=1 s.gold+=4
 elseif act=="comfort" and not s.chosen and p=="offer" and s.stage>0 and s.gold>=90 and (i==1 or i==2) then
  s.chosen=i s.gold-=60
 else return false end
 s.step+=1 return true
end
function R.worker(s)
 if not s.assist then return end
 if s.borin and s.phase=="sort" then
  for i,v in ipairs(s.bag) do if v>=0 and i~=s.hidden then return "tap",i end end
  if s.auto and s.hidden>0 then return "tap",s.hidden end
 elseif s.phase=="pack" and s.grik then return "pack",s.need[1]
 elseif s.auto then
  if s.phase=="offer" then return "buy",0 end
  if s.phase=="sack" then return "open",0 end
  if s.phase=="send" then return "send",0 end
 end
end
return R
