'use strict'
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const source = path.resolve(__dirname, '..')
const mode = process.argv[2]
if (!['--project', '--codex'].includes(mode)) throw Error('Expected --project or --codex')
const home = process.env.CODEX_HOME || path.join(os.homedir(), '.codex')
const dest = mode === '--codex' ? path.resolve(home, 'skills/art-to-3d') : path.resolve('tools/art-to-3d')
if (fs.existsSync(dest)) throw Error('Already installed. Existing files kept: ' + dest)
if (dest.startsWith(source + path.sep)) throw Error('Run from the root of a different project')
const skip = new Set(['node_modules', '.git', '.codex-cache', '.env', '.npmrc', '.pnpm-store'])
const files = JSON.parse(fs.readFileSync(path.join(source, 'distribution.json'), 'utf8'))
for (const name of files) {
  const full = path.resolve(source, name)
  if (!full.startsWith(source + path.sep) || name.split(/[\\/]/).some(s => skip.has(s)) ||
      !fs.lstatSync(full).isFile() || !fs.realpathSync(full).startsWith(fs.realpathSync(source) + path.sep))
    throw Error('Unexpected distribution file ' + name)
}
fs.mkdirSync(path.dirname(dest), {recursive:true})
fs.mkdirSync(dest)
for (const name of files) {
  const out = path.join(dest, name)
  fs.mkdirSync(path.dirname(out), {recursive:true})
  fs.copyFileSync(path.join(source, name), out, fs.constants.COPYFILE_EXCL)
}
console.log('Art to 3D installed at', dest)
