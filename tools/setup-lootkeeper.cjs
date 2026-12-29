'use strict'
// From a fresh clone, install only the two developer toolchains.
const fs = require('node:fs')
const path = require('node:path')
const {spawnSync} = require('node:child_process')
const root = path.resolve(__dirname, '..')
const cache = path.join(root, '.codex-cache')
const tmp = path.join(cache, 'tmp')
fs.mkdirSync(tmp, {recursive:true})
const env = {
  ...process.env, TEMP:tmp, TMP:tmp, TMPDIR:tmp,
  NPM_CONFIG_CACHE:path.join(cache, 'npm'),
  PNPM_CONFIG_CACHE_DIR:path.join(cache, 'pnpm'),
  PIP_CACHE_DIR:path.join(cache, 'pip'),
  UV_CACHE_DIR:path.join(cache, 'uv')
}
if (Number(process.versions.node.split('.')[0]) < 24) throw Error('Use Node.js 24 or newer')
const exclude = path.join(root, '.git', 'info', 'exclude')
if (fs.existsSync(exclude)) {
  const old = fs.readFileSync(exclude,'utf8').split(/\r?\n/)
  const add = ['/.codex-cache/', '/.codex/config.toml'].filter(rule => !old.includes(rule))
  if (add.length) fs.appendFileSync(exclude, '\n' + add.join('\n') + '\n')
}
for (const project of ['tools/art-to-3d','Roblox/Guild3D']) {
  console.log('Installing', project)
  const result = spawnSync('pnpm', ['install','--frozen-lockfile','--store-dir','../../.codex-cache/pnpm/store'], {
    env, cwd:path.join(root,project), stdio:'inherit', shell:process.platform === 'win32'
  })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}
console.log('Ready. Run pnpm --dir Roblox/Guild3D run verify')
