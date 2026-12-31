# Builds both workspaces and reloads the PM2 processes.
# Run from anywhere; paths are resolved from this script.
[CmdletBinding()]
param(
  [switch]$SkipInstall,
  [switch]$SkipBuild,
  [switch]$Seed
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
Set-Location $repoRoot

function Assert-Command([string]$Name, [string]$Hint) {
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
    throw "$Name was not found. $Hint"
  }
}

Assert-Command "node" "Install Node.js 22 LTS or newer."
Assert-Command "npm" "Install Node.js with npm."
Assert-Command "pm2" "Install PM2 globally: npm install -g pm2"

if (-not $SkipInstall) {
  Write-Host "Installing locked dependencies..." -ForegroundColor Cyan
  npm ci --include=dev
  if ($LASTEXITCODE -ne 0) { throw "npm ci failed." }
}

if (-not $SkipBuild) {
  Write-Host "Building backend and frontend..." -ForegroundColor Cyan
  npm run build
  if ($LASTEXITCODE -ne 0) { throw "Build failed. Deploy aborted; the previous build is still running." }
}

if ($Seed) {
  Write-Warning "Seeding deletes and replaces archive content. Use only on a fresh installation."
  $answer = Read-Host "Type SEED to continue"
  if ($answer -ne "SEED") { throw "Seeding cancelled." }
  npm run seed
  if ($LASTEXITCODE -ne 0) { throw "Seeding failed." }
}

Write-Host "Reloading PM2 processes..." -ForegroundColor Cyan
pm2 startOrReload ecosystem.config.cjs --update-env
if ($LASTEXITCODE -ne 0) { throw "PM2 reload failed." }
pm2 save
if ($LASTEXITCODE -ne 0) { throw "pm2 save failed." }

Write-Host ""
Write-Host "Deployment complete. Process status:" -ForegroundColor Green
pm2 status
