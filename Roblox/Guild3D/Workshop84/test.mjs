import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const {LuauState}=await import(process.env.LUAU_WEB_PATH?pathToFileURL(process.env.LUAU_WEB_PATH):'luau-web')
const L=await LuauState.createAsync()
const read=p=>fs.readFileSync(p,'utf8')
try{
 for(const f of fs.readdirSync('.').filter(p=>p.endsWith('.luau')))L.loadstring(read(f),f,true)
 const spec=read('Rules.spec.luau').replace('require(game.ReplicatedStorage.Guild.Rules)','(function()\n'+read('Rules.luau')+'\nend)()')
 const [runs,calls,sorts,studies,payments,openings]=await L.loadstring(spec,'Rules.spec',true)()
 const server=read('Server.spec.luau')
  .replace('require(game.ReplicatedStorage.Guild.Rules)','(function()\n'+read('Rules.luau')+'\nend)()')
  .replace('--INJECT_HANDLERS--','do\n'+read('Server.luau')+'\nend')
 const [serverRevisions]=await L.loadstring(server,'Server.spec',true)()
 const results={runs,calls,sorts,studies,payments,openings,serverRevisions}
 console.log(results)
 fs.writeFileSync('tests.json',JSON.stringify(results,null,2))
}finally{L.destroy()}