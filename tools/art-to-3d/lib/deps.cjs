'use strict'
const path = require('node:path')
const {root} = require('../plan.cjs')
// Prefer package-local installs. The shared per-project QA cache can also supply the exact dependencies.
function resolve(name) {
  try { return require.resolve(name) }
  catch { return require.resolve(name, {paths:[path.join(root,'.codex-cache/rocket-qa')]}) }
}
const dep = name => require(resolve(name))
module.exports = {dep, resolve}