'use strict'
// Usage: node tools/art-to-3d/plan.cjs <project-relative manifest> [asset-id]
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '../..')
function input(file) {
  const full = path.resolve(root, file)
  const relative = path.relative(root, full)
  if (relative.split(path.sep)[0] === '..' || path.isAbsolute(relative) || !fs.statSync(full).isFile()) {
    throw new Error('Expected a file inside the project: ' + file)
  }
  return full
}
const defaultManifest = fs.existsSync(path.join(__dirname, 'lootkeeper-claw.json'))
  ? 'tools/art-to-3d/lootkeeper-claw.json' : 'tools/art-to-3d/orbit-garden.json'
function plan(manifest = defaultManifest, selected) {
  const batch = JSON.parse(fs.readFileSync(input(manifest), 'utf8'))
  if (typeof batch.id!=='string'|| !/^[a-z][a-z0-9-]*$/.test(batch.id)) throw new Error('Bad batch id')
  if(!batch.assets?.length) throw Error('Empty batch')
  const seen = new Set()
  const views = ['спереди', 'сзади', 'слева', 'справа', 'сверху', 'снизу']
  const jobs = batch.assets.map(asset => {
    const {id, name, subject, clips = []} = asset
    if (typeof id!=='string'|| !/^[a-z][a-z0-9-]*$/.test(id) || seen.has(id) || !name || !subject) {
      throw new Error('Missing or duplicate asset data: ' + id)
    }
    seen.add(id)
    const {triangleLimit, sheetSize} = {...batch.defaults, ...asset}
    if (![triangleLimit, sheetSize].every(n => Number.isInteger(n) && n > 0)) {
      throw new Error('Invalid budget or sheet size: ' + id)
    }
    const references = [...new Set([...(batch.references || []), ...(asset.references || [])])]
    if (!references.length) throw new Error('No art references: ' + id)
    references.forEach(input)
    const prompt = [
      'Создай отдельный квадратный лист модели «' + name + '» размером ' + sheetSize + ' × ' + sheetSize + '.',
      subject,
      'Сохрани материалы, пластику и палитру приложенных арт-мокапов. Покажи только указанный объект.',
      'Шесть ортографических проекций одной и той же модели в неизменной позе в сетке 3 × 2.',
      'По строкам слева направо — ' + views.join(', ') + '.',
      'Сохрани расположение всех деталей, силуэт и масштаб. Без обрезки, надписей, лишних объектов и перспективы. Ровный тёмно-синий фон.'
    ].join(' ') + (asset.direction ? '\n' + asset.direction : '')
    return {id, name, references, prompt, triangleLimit, sheetSize, clips, views,region:asset.region}
  })
  for (const state of batch.plotStates || []) {
    for (const id of state.layers) if (!seen.has(id)) throw new Error('Unknown layer: ' + id)
    if (state.existingModel) input(state.existingModel)
  }
  if (selected && !seen.has(selected)) throw new Error('Unknown asset: ' + selected)
  const result = {id:batch.id, camera:batch.camera, jobs:jobs.filter(job => !selected || job.id === selected)}
  return result
}
module.exports = {plan, root, input, defaultManifest}
if (require.main === module) console.log(JSON.stringify(plan(...process.argv.slice(2)),null,2))
