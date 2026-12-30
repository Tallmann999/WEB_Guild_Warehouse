-- Drive the unchanged Server.luau handler with two independent local clients.
local R=require(game.ReplicatedStorage.Guild.Rules)
local handler,cleanup,clock=nil,nil,100
local seen,delayed={},{}
local event={OnServerEvent={Connect=function(_,cb) handler=cb end}}
function event:FireClient(pl,state,act,id,rev)
 assert(state.deck==nil and state.queue==nil)
 if state.sealed>0 then assert(state.bag[state.sealed]==84) end
 seen[pl]={s=state,act=act,id=id,rev=rev}
end
local Players={PlayerRemoving={Connect=function(_,cb) cleanup=cb end}}
local game={ReplicatedStorage={Guild={Rules=R,Action=event}},GetService=function(_,kind) assert(kind=="Players") return Players end}
local function require(x) return x end
local function time() return clock end
local task={delay=function(duration,fn) assert(duration==R.duration) table.insert(delayed,fn) end}
--INJECT_HANDLERS--
local function request(pl,a,i,rev)
 clock+=.17
 handler(pl,a,i or 0,rev or (seen[pl] and seen[pl].rev) or 0)
 local rec=seen[pl]
 if rev==nil then assert(rec.act==a,a.." not acknowledged") end
 return rec
end
request(1,"ready") request(2,"ready")
for k=1,12 do
 local buy=request(1,"buy")
 local open=request(1,"open")
 local index=open.s.sealed
 local before=seen[1].rev
 assert(request(1,"tap",index,before).act=="sync")
 assert(seen[1].rev==before)
 request(1,"wash",index)
 for j=1,6 do request(1,"rub",j) end
 local function place(i)
  request(1,"place",(i-1)*8+R.bin(seen[1].s.bag[i]))
 end
 place(index)
 while seen[1].s.phase=="sort" do place(R.next(seen[1].s)) end
 request(1,"call") request(1,"call") request(1,"unfold")
 while seen[1].s.phase=="pack" do request(1,"pack",seen[1].s.need[1]) end
 local send=seen[1]
 local balance=send.s.gold+send.s.pay
 request(1,"send")
 assert(seen[1].s.gold==balance)
 local retry=request(1,"send",0,send.rev)
 assert(retry.act=="sync" and retry.s.gold==balance and retry.rev==send.rev+1)
 assert(request(1,"send",0,retry.rev).act=="sync" and seen[1].s.gold==balance)
 if k%2==0 then request(1,"sleep") end
 if k==2 or k==4 then
  request(1,"upgrade") table.remove(delayed,1)()
  assert(seen[1].act=="built")
 end
 assert(seen[2].rev==0 and seen[2].s.gold==80 and seen[2].s.found==0)
end
assert(seen[1].s.found==84)
local changes=seen[1].rev
cleanup(1) request(1,"ready")
assert(seen[1].s.sent==0 and seen[1].rev==0 and seen[1].s.gold==80)
return changes
