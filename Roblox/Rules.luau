-- Shared definitions and pure, server-owned transitions.
local R={}
R.names={"Клык","Рубин","Гриб","Лист","Кристалл","Золото","Меч","Щит","Морковь","Окорок","Слизень","Лапа"}
R.cats={"Трофеи","Растения","Руда","Оружие","Еда"}
R.colors={"FA5B5B","80DC42","24C6FF","B27BFD","FFAE29"}
R.npc={"Финн","Повар Том","Мира","Сэр Лев","Борин","Грик"}
R.upgrades={"Починить лавку","Нанять Борина","Нанять Грика","Открыть башню"}
R.cost={30,120,240,1000}
R.start=80
R.price=10
local rewards={40,60,90,110,200,200,360,360,360}
local recipes={{3,9},{5,4,1},{9,10,3},{4,5,2,1},{9,10,10,3},{3,9,10,9,4},{7,8,7,5,6},{7,8,8,7,6},{7,8,7,8,5,6}}
local clients={2,3,2,3,2,2,4,4,4}
function R.cat(id)
 return id>=11 and 1 or math.ceil(id/2)
end
function R.new()
 return {gold=R.start,rank=0,round=1,phase="offer",stock=table.create(12,0),bag={},need={},packed={},seller=1,source=0,hidden=0,found={},serial=0}
end
local function plan(s)
 local r=s.round
 s.reward=rewards[r] or 360
 s.client=clients[r] or 4
 s.need=table.clone(recipes[r] or recipes[7])
 if s.source>0 then
  s.client=s.source==1 and 3 or 2
  s.need=s.source==1 and {11,5,4,2} or {12,3,10,9}
  table.insert(s.need,math.random(1,10))
  s.reward=420
 end
 s.packed={}
 s.bag=table.clone(s.need)
 while #s.bag<8 do table.insert(s.bag,math.random(1,10)) end
 for i=8,2,-1 do
  local j=math.random(i)
  s.bag[i],s.bag[j]=s.bag[j],s.bag[i]
 end
 if r==1 then s.bag={3,9,4,5,10,7,2,1} end
 s.hidden=r>1 and math.random(8) or 0
 if s.source>0 then s.hidden=table.find(s.bag,s.source+10) end
end
local function nextVisit(s)
 s.phase=s.rank==4 and "tower" or "offer"
 s.seller=({1,4,1,3,4})[(s.round-1)%5+1]
end
function R.step(s,act,i)
 if type(i)~="number" or i%1~=0 or i<0 or i>12 then return false end
 local p=s.phase
 if act=="buy" and p=="offer" and s.gold>=R.price then
  s.gold-=R.price
  plan(s)
  s.phase="sack"
 elseif act=="open" and p=="sack" then
  s.phase="sort"
 elseif act=="tap" and p=="sort" and s.bag[i] and s.bag[i]>0 then
  local id=s.bag[i]
  if s.hidden==i then
   s.hidden=0
   if not table.find(s.found,id) then table.insert(s.found,id) end
   s.gold+=7
  else
   s.bag[i]=0
   s.stock[id]+=1
   if not table.find(s.found,id) then table.insert(s.found,id) end
   for _,v in s.bag do if v>0 then return true end end
   s.phase="pack"
  end
 elseif act=="pack" and p=="pack" and table.find(s.need,i) and s.stock[i]>0 then
  table.remove(s.need,table.find(s.need,i))
  table.insert(s.packed,i)
  s.stock[i]-=1
  if #s.need==0 then s.phase="send" end
 elseif act=="send" and p=="send" then
  s.gold+=s.reward
  s.round+=1
  local cost=R.cost[s.rank+1]
  if s.round>=3 and cost and s.gold>=cost+R.price then s.phase="upgrade" else nextVisit(s) end
 elseif act=="upgrade" and p=="upgrade" then
  local cost=R.cost[s.rank+1]
  if not cost or s.gold<cost+R.price then return false end
  s.gold-=cost
  s.rank+=1
  nextVisit(s)
 elseif act=="route" and p=="tower" and (i==1 or i==2) then
  s.source=i
  s.phase="offer"
 else return false end
 return true
end
return R
