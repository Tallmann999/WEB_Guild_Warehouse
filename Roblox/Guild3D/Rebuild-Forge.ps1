param(
 [Parameter(Mandatory=$true)][string]$Blender,
 [string]$Python="python"
)
$ErrorActionPreference="Stop"
Set-Location -LiteralPath $PSScriptRoot
$root=(Get-Item -LiteralPath $PSScriptRoot).Parent.Parent.FullName
$cache=Join-Path $root '.codex-cache'
$env:TEMP=Join-Path $cache 'tmp'
$env:TMP=$env:TEMP
$env:TMPDIR=$env:TEMP
$env:NPM_CONFIG_CACHE=Join-Path $cache 'npm'
$env:PNPM_CONFIG_CACHE_DIR=Join-Path $cache 'pnpm'
$env:PIP_CACHE_DIR=Join-Path $cache 'pip'
$env:UV_CACHE_DIR=Join-Path $cache 'uv'
[void][System.IO.Directory]::CreateDirectory($env:TEMP)
[void][System.IO.Directory]::CreateDirectory((Join-Path $PSScriptRoot 'dist'))
$env:GUILD_BLENDER=(Resolve-Path -LiteralPath $Blender).Path
$env:FORCE_FIELDS='1'
$env:PYTHONDONTWRITEBYTECODE='1'
$env:PYTHONPATH=Join-Path $PSScriptRoot '.tools/python'
function Confirm-GuildExit([string]$Step){
 if($LASTEXITCODE -ne 0){throw "Error in $Step (exit $LASTEXITCODE)"}
}
if (!(Test-Path -LiteralPath '.tools/python/mcp')) {
 & $Python -m pip install --target .tools/python --only-binary=:all: mcp==1.30.0
 Confirm-GuildExit 'pip'
}
foreach ($phase in @("pilot","draft","final")) {
 & $Python -B mesh/forge/mcp_forge.py $phase
 Confirm-GuildExit $phase
 if ($phase -ne "final") {
 & node src/boards.cjs $phase
 Confirm-GuildExit 'proof'
 }
}
& $Blender --background dist/Inventory.blend --python-exit-code 1 -P mesh/forge/audit.py
Confirm-GuildExit 'mesh'
& node src/export.mjs Lootkeeper-Forge
Confirm-GuildExit 'export'
& $Python mesh/verify.py
Confirm-GuildExit 'checks'
& $Python mesh/atlas.py
Confirm-GuildExit 'atlas'
& node src/boards.cjs final
Confirm-GuildExit 'turns'
& node src/plates.cjs
Confirm-GuildExit 'catalog'
& node src/check-views.cjs
Confirm-GuildExit 'preview'
& $Python mesh/release.py
Confirm-GuildExit 'package'
