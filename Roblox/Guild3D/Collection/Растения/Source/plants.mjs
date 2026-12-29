import * as mushrooms from './mushrooms.mjs'
import * as rosettes from './rosettes.mjs'
import * as dryRoot from './dry-root.mjs'

import * as flowers from './sun.mjs'
const models={11:flowers,6:mushrooms,7:mushrooms,8:rosettes,9:rosettes,10:dryRoot}
export function sculpt(id,api){
 if(!Object.hasOwn(models,id))throw Error('Unknown plant '+id)
 return models[id].sculpt(id,api)
}
export function paint(id,part,x,y,z,nx,ny,nz,color,local){
 return models[id].paint(id,part,x,y,z,nx,ny,nz,color,local)
}
