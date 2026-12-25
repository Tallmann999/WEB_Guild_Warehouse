import {sheet,dims,model} from './base.mjs'
import {hero} from './hero.mjs'
import {writeFileSync as save} from 'node:fs'
const num=i=>String(i).padStart(2,'0')
for(let n of process.argv.slice(2)){
 let i=Number(n),s=sheet(i),size=dims(i,s)
 const m=[6,7,18,19,24,65].includes(i)?hero(i):model(i,s,size)
 save('work/'+num(i)+'.json',JSON.stringify(m))
 console.log(i,size)
}
