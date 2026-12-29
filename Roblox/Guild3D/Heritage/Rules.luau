local R={}
R.duration=15
local people={"Torn","Mirra","Finn","Rowan","Bran"}
local recipes={{30,38},{31,42,37},{43,35,32},{44,37,42,39}}
local customers={"Gaston","Taven","Lyra","Gaston","Bran","Hald","Elmir"}
local pool={30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,66,69,71,72,75,76,77,80,83}
-- Permanent labels also work for empty chests.
R.binNames={"Отрубы","Рёбра","Дичь","Копчёности","Припасы","Кости","Потроха","Алхимия"}
local categories={
 {30,32,38,44},{31,40},{33,34,35,41},{37,39,43},
 {36,42,75,83},{45,76},{46,47,48,71,72},{66,69,77,80},
}
local bins={}
for i,ids in categories do
 for _,id in ids do bins[id]=i end
end
for _,id in pool do assert(bins[id],"No chest for "..id) end
function R.bin(id) return bins[id] end
local function offer(s)
 s.seller=people[s.bought%5+1] s.phase="offer" s.need={} s.bag={} s.packed={} s.client="" s.pay=0
end
function R.new()
 local s={stage=1,gold=80,bought=0,sent=0,stock=table.create(84,0),borin=false,grik=false,assist=true}
 offer(s) return s
end
function R.step(s,act,i)
 if typeof(i)~="number" or i%1~=0 or i<0 or i>83 then return false end
 local p=s.phase
 if act=="buy" and p=="offer" and s.gold>=10 then
  s.gold-=10 s.bought+=1
  local n=s.bought
  if n<=2 or n==5 or n>=8 then
   s.client=customers[s.sent%#customers+1]
   s.need=table.clone(recipes[s.sent+1] or {})
   if s.sent>=4 then
    for j=1,3+(n%2) do table.insert(s.need,pool[(n*5+j*3)%#pool+1]) end
   end
   s.pay=({40,60,110,90})[s.sent+1] or 95+5*#s.need
  end
  s.bag=table.clone(s.need)
  local j=0
  while #s.bag<6 do
   local id=pool[((n-1)*6+j)%#pool+1]
   if not table.find(s.bag,id) then table.insert(s.bag,id) end
   j+=1
  end
  for k=6,2,-1 do local m=math.random(k) s.bag[m],s.bag[k]=s.bag[k],s.bag[m] end
  s.phase="sack"
 elseif act=="open" and p=="sack" then s.phase="sort"
 elseif act=="tap" and p=="sort" and s.bag[i] and s.bag[i]>0 then
  local id=s.bag[i] s.bag[i]=-1 s.stock[id+1]+=1
  if not R.next(s) then
   if #s.need>0 then s.phase="parcel" else offer(s) end
  end
 elseif act=="unfold" and p=="parcel" then
  s.phase="pack"
 elseif act=="pack" and p=="pack" and table.find(s.need,i) and s.stock[i+1]>0 then
  table.remove(s.need,table.find(s.need,i)) table.insert(s.packed,i) s.stock[i+1]-=1
  if #s.need==0 then s.phase="send" end
 elseif act=="send" and p=="send" then
  s.gold+=s.pay s.sent+=1
  if s.sent==2 then s.phase="repair" elseif s.sent==4 then s.phase="guild" else offer(s) end
 elseif act=="upgrade" and ((p=="repair" and s.stage==1 and s.gold>=30) or (p=="guild" and s.stage==2)) then
  if s.stage==1 then s.gold-=30 end
  s.phase="building"
 elseif act=="hire" and p=="offer" then
  if s.sent>=3 and not s.borin and s.gold>=160 then s.gold-=120 s.borin=true
  elseif s.borin and s.stage==3 and not s.grik and s.gold>=250 then s.gold-=240 s.grik=true
  else return false end
 elseif act=="assist" and s.borin and p~="building" then s.assist=not s.assist
 else return false end
 return true
end
function R.finish(s)
 if s.phase~="building" then return false end
 s.stage+=1 offer(s) return true
end
function R.next(s)
 for i,id in s.bag do if id>0 then return i end end
end
return R
