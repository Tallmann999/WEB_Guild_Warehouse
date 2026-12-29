import * as steel from './steel.mjs'
import * as cords from './cords.mjs'
import * as shield from './shield.mjs'
import * as armour from './armour.mjs'

const models={18:steel,19:steel,20:steel,21:steel,22:cords,23:cords,25:shield,26:armour,27:armour,28:armour,29:cords}
function model(id){
 if(!Object.hasOwn(models,id))throw Error('Unknown gear '+id)
 return models[id]
}
export const sculpt=(id,api)=>model(id).sculpt(id,api)
export const paint=(id,...args)=>model(id).paint(id,...args)
