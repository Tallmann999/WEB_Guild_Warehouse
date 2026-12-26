-- ID 0 is a real item. A used slot is -1. Network arrays use id + 1.
local R={duration=15,count=84,slots=8,price=10}
local sellers={"A01_Finn","Torn","Mirra","Bran","Rowan"}
R.customers={"C01_Tom","C02_Mira","C03_Lev","C04_Tess","C05_Remi","C06_Agnes","C07_Rune","C08_Bee"}
R.names={A01_Finn="Финн",C01_Tom="Повар Том",C02_Mira="Мира",C03_Lev="Сэр Лев",C04_Tess="Тесс",
 C05_Remi="Реми",C06_Agnes="Агнес",C07_Rune="Рун",C08_Bee="Курьер Би"}
R.categories={"Трофеи","Растения","Минералы","Снаряжение","Провизия"}
R.binNames={"Кости и рога","Мех и чешуя","Чудеса","Растения","Минералы","Снаряжение","Мясо","Запасы"}
local types={1,1,1,2,3,4,5,5}
local bins={}
for i,ids in {
 {0,2,4,49,50,51,57,58,59,60,63,65,73},
 {1,3,5,52,53,54,55,56,61,62,64,74,78,82},
 {67,68,70,79,81},
 {6,7,8,9,10,11},
 {12,13,14,15,16,17},
 {18,19,20,21,22,23,24,25,26,27,28,29},
 {30,31,32,33,34,35,36,37,38,39,40,41,43,44},
 {42,45,46,47,48,66,69,71,72,75,76,77,80,83},
} do
 for _,id in ids do assert(not bins[id]) bins[id]=i end
end
for n=0,R.count-1 do assert(bins[n],"Missing bin "..n) end
function R.bin(id) return bins[id] end
function R.category(id) return types[bins[id]] end
local function shuffle(t)
 for i=#t,2,-1 do
  local j=math.random(i)
  t[i],t[j]=t[j],t[i]
 end
 return t
end
local function offer(s)
 s.seller=sellers[s.bought%#sellers+1]
 s.phase="offer" s.need={} s.bag={} s.packed={} s.client="" s.pay=0
 s.sealed=0 s.examined=0
end
function R.new()
 local s={stage=1,gold=80,bought=0,sent=0,stock=table.create(R.count,0),known=table.create(R.count,false),found=0,
  borin=false,grik=false,assist=true,deck={},queue={},last=""}
 offer(s) return s
end
local function deal(s)
 -- Finish each shuffled deck, even across a bag boundary. Skip duplicates
 -- in the next deck only until that bag is full, without discarding them.
 local bag={}
 while #bag<R.slots do
  if #s.deck==0 then
   for n=0,R.count-1 do table.insert(s.deck,n) end
   shuffle(s.deck)
  end
  local i=#s.deck
  while table.find(bag,s.deck[i]) do i-=1 end
  table.insert(bag,table.remove(s.deck,i))
 end
 s.bag=shuffle(bag)
 local fresh={}
 for i,id in bag do if not s.known[id+1] then table.insert(fresh,i) end end
 s.sealed=#fresh>0 and fresh[math.random(#fresh)] or math.random(R.slots)
end
local preferences={
 C01_Tom={5,1},C02_Mira={2,5},C03_Lev={4,3},C04_Tess={1,4},
 C05_Remi={3,4},C06_Agnes={2,3},C07_Rune={1,3},C08_Bee={5,4},
}
local function order(s)
 if #s.queue==0 then
  s.queue=shuffle(table.clone(R.customers))
  if s.sent==0 and s.last=="" then
   local i=table.find(s.queue,"C01_Tom")
   s.queue[i],s.queue[#s.queue]=s.queue[#s.queue],s.queue[i]
  elseif s.queue[#s.queue]==s.last then
   s.queue[1],s.queue[#s.queue]=s.queue[#s.queue],s.queue[1]
  end
 end
 local client=table.remove(s.queue)
 s.client=client s.last=client
 local preferred,other={},{}
 for i,n in s.stock do
  if n>0 then
   local id=i-1
   local target=table.find(preferences[client],R.category(id)) and preferred or other
   table.insert(target,id)
  end
 end
 shuffle(preferred) shuffle(other)
 local count=math.min(4,2+math.floor((s.sent+1)/2))
 s.need={}
 for j=1,count do table.insert(s.need,table.remove(preferred) or table.remove(other)) end
 assert(#s.need==count)
 s.pay=({40,60,110,90})[s.sent+1] or 95+5*count
 s.phase="parcel"
end
function R.next(s)
 for i,id in s.bag do if id>=0 then return i end end
end
function R.step(s,act,i)
 if typeof(i)~="number" or i%1~=0 or i<0 or i>=R.count then return false end
 local p=s.phase
 if act=="buy" and p=="offer" and s.gold>=R.price then
  s.gold-=R.price s.bought+=1 deal(s) s.phase="sack"
 elseif act=="open" and p=="sack" then s.phase="sort"
 elseif act=="study" and p=="sort" and i>0 and s.sealed==i then
  s.examined=i s.sealed=0 s.phase="study"
 elseif act=="tap" and ((p=="sort" and i~=s.sealed) or (p=="study" and i==s.examined)) and s.bag[i] and s.bag[i]>=0 then
  local id=s.bag[i]
  s.bag[i]=-1 s.stock[id+1]+=1
  if not s.known[id+1] then s.known[id+1]=true s.found+=1 end
  s.examined=0 s.phase=R.next(s) and "sort" or "call"
 elseif act=="call" and (p=="call" or p=="parcel") then order(s)
 elseif act=="unfold" and p=="parcel" then s.phase="pack"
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

-- Keep unpublished draw order and the sealed item's ID server-side.
function R.public(s)
 local view=table.clone(s)
 view.deck=nil view.queue=nil view.bag=table.clone(s.bag)
 if s.sealed>0 then view.bag[s.sealed]=R.count end
 return view
end
return R
