import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import * as T from '../vendor/three.module.min.js'
import {defs} from '../InteriorKit/geometry.mjs'
import '../InteriorKit/objects.mjs'

// The GLBs contain a single baked atlas. Recover the exact, pre-packing face
// order from the project's original modelling code. Only run geometry creation,
// never its texture generation or export steps. Check against the GLB below.
function houseFaces(stage) {
 const lodge = stage === 3
 const filename = lodge ? '../LodgeStudy/make.mjs' : '../ModularHouse/build.mjs'
 const src = readFileSync(filename, 'utf8')
 const start = src.indexOf(lodge ? 'const V=T.Vector3' : 'const stage=+process.argv')
 const end = src.indexOf(lodge ? '// Bake a non-overlapping' : 'const atlas=2048')
 if (start < 0 || end <= start) throw Error('Geometry section missing in ' + filename)
 const {patches, vtx} = runInNewContext(src.slice(start, end) + '\n;({patches,vtx})',
  {T, process:{argv:[null,null,stage]}}, {filename, timeout:15000})
 const groups = new Map()
 for (const patch of patches) {
  const key = lodge ? 'Lodge' : patch.section
  if (!groups.has(key)) groups.set(key, [])
  groups.get(key).push(patch)
 }
 return {groups,vtx}
}

// Horizontal tile widths in studs. All materials have 16:9 master maps.
const width = {Oak:6, Floor:8, Slate:8, Lime:8, Roof:8, Cloth:4}
const wood = new Set(['oak','wood','walnut','worn','stain','grain','end','rim','oldFace',
 'plainFace','darkwood','plank','plank2','rafter','ceiling','beam','stave'])
const stone = new Set(['stone','steps','blocks','ashlar','rock'])
const fabrics = new Set(['oldPad','pad','ripped','runner','rug','felt'])
function material(k, f, node) {
 let m = f.m
 const old = k.endsWith('1')
 if (/^(brass|gold|copper|tack|bronze|leather|pages|journal|paper|sack|woven|parcel|twine|seal|trim)$/.test(m) && !k.startsWith('H')) return ['Details']
 if (m.row !== undefined || m.tile || m === 'ridge') return ['Roof',old?'a0a9a0':undefined]
 // Alternate swatches in the house kit are identified by their source sheet.
 if (m.src === 24 && [873,1015].includes(m.x)) m='plaster'
 if (m.src === 43 && m.x === 90 || m.src === 25 && m.x === 586) m='stone'
 if (m.src === 44) m='plank'
 if (k === 'H3' && f.section === 'hall' && m === 'wood' ||
     k === 'H3' && f.section === 'interior' && (m === 'plank' || m === 'plank2') ||
     m === 'floor') return ['Floor',old?'b9b1a2':undefined]
 if (m === 'plaster') return ['Lime',old?'d2c8b9':undefined]
 if (stone.has(m)) return ['Slate',old?'c5beb4':undefined]
 if (fabrics.has(m)) return ['Cloth',old?'aab6ab':undefined]
 if (wood.has(m) || m === 'dark' && /^(Bench|Counter\.Body|Rack|West)/.test(node.name) ||
     m === 'trim' && k !== 'H3' && k.startsWith('H')) {
  const deep = ['dark','darkwood','rafter','walnut','stain','ceiling','end'].includes(m)
  return ['Oak',deep ? (old?'93857d':'b1968d') : (old?'d8cec0':undefined)]
 }
 // Keep special motifs, lettering, light, glass, gilding and metal on the atlas.
 return []
}

function project(mat, f, point, uv, w, h, phase) {
 if(mat==='Details'){
  const m=f.m,[u,v]=uv
  // Keep the moving bag and parcel a single mesh each, including their ties.
  if(m==='journal'||m==='paper')return [.25-.164*point.x,.247-.272*point.z]
  if(m==='pages')return [.175+.11*u,.106+.012*v]
  if(m==='sack'||m==='woven'||m==='parcel')return [.008+u*.48,.509+v*.48]
  if(m==='leather'||m==='seal'||m==='twine'||m==='dark')return [.508+u*.48,.509+v*.48]
  return [.51+u*.48,.01+v*.48]
 }
 const uPeriod = width[mat], vPeriod = uPeriod * 9/16
 if (mat === 'Floor' && Math.abs(f.n.y) > .95) return [point.x/uPeriod, point.z/vPeriod]
 if ((mat === 'Lime' || mat === 'Slate') && f.n) {
  // Keep the same mortar lines and relief across adjacent wall segments.
  if (Math.abs(f.n.y) > .95) return [point.x/uPeriod,point.z/vPeriod]
  if (Math.abs(f.n.y) < .02) {
   const across = Math.abs(f.n.z) > Math.abs(f.n.x) ? point.x*f.n.z : -point.z*f.n.x
   return [across/uPeriod,-point.y/vPeriod]
  }
 }
 let [u,v] = uv
 let x=u*w, y=v*h
 // Grain follows the long edge of furniture, rails, doors and diagonal braces.
 if (mat === 'Oak') {
  if (h > w) [x,y]=[y,-x]
  return [x/uPeriod+phase, y/vPeriod+phase*1.73]
 }
 if (mat === 'Cloth') {
  // Center the weave on the work surface and rugs.
  return [(x-w/2)/uPeriod+.5, (y-h/2)/vPeriod+.5]
 }
 return [x/uPeriod, y/vPeriod]
}

export function surfaces(k) {
 const house=k.startsWith('H'), lodge=k==='H3'
 const source=house ? houseFaces(Number(k[1])) : null
 return (node, mesh, positions) => {
  if (!house && !k.startsWith('K')) return null
  const faces=house ? source.groups.get(lodge?'Lodge':node.name) : defs[mesh.extras.sheet]?.parts
  if (!faces) throw Error('No surface definition for '+k+' '+node.name)
  const out=[], scale=lodge?1/13:1
  const offset=new T.Vector3(...(node.translation || [0,0,0]))
  const motion=/^(Counter\.Bag|Bench\.Pack|Pack\.Seal)$/.test(node.name)
  for (const f of faces) {
   const [mat,tint]=motion ? ['Details'] : material(k,f,node)
   const coords=house ? f.coords : f.uv, phase=f.seed ?? (out.length*.381966)%1
   for (let j=0;j<coords.length;j++) {
    const point=new T.Vector3().fromArray(positions,out.length*3)
    if (house && !lodge) point.add(offset)
    const expected=house ? new T.Vector3().fromArray(source.vtx,(f.base+j)*3).multiplyScalar(scale) : f.xyz[j]
    if (point.distanceTo(expected)>1e-4) throw Error('Geometry changed at '+k+' '+node.name+' vertex '+out.length)
    const [a,b]=coords[j]
    const uv=mat && project(mat,f,point,[a,house?1-b:b],f.w*scale,f.h*scale,phase)
    out.push({mat,tint,uv})
   }
  }
  if (out.length*3 !== positions.length) throw Error('Unexpected vertex count at '+k+' '+node.name)
  return out
 }
}