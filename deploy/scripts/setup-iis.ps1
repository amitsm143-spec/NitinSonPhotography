#Requires -RunAsAdministrator
<#
.SYNOPSIS
  Creates or updates the IIS site that reverse-proxies Next.js and NestJS.

.DESCRIPTION
  Run once on the web server after installing IIS, URL Rewrite and ARR.
  The site root contains only web.config; both applications are PM2 processes
  bound to loopback ports 3000 and 4000.

.EXAMPLE
  .\setup-iis.ps1 -HostName nitinsonawanephotography.com `
                  -PhysicalPath D:\inetpub\nitin-sonawane\site
#>
[CmdletBinding()]
param(
  [string]$SiteName = "NitinSonawanePhotography",
  [Parameter(Mandatory = $true)]
  [string]$HostName,
  [Parameter(Mandatory = $true)]
  [string]$PhysicalPath,
  [int]$HttpPort = 80,
  [string]$AppPoolName = "NitinSonawanePhotography",
  [switch]$SkipHttpsBinding
)

$ErrorActionPreference = "Stop"

Import-Module WebAdministration

function Assert-Command([string]$Name, [string]$Hint) {
  if (-not (Get-Command $Name -ErrorAction SilentlyContinue)) {
    throw "$Name was not found. $Hint"
  }
}

Assert-Command "appcmd.exe" "Install IIS and the Web Server role first."
Assert-Command "Get-WebConfiguration" "Import-Module WebAdministration failed; install IIS management tools."

# --- ARR proxy -------------------------------------------------------------
$arrKey = "HKLM:\SOFTWARE\Microsoft\IIS Extensions\Application Request Routing"
if (-not (Test-Path $arrKey)) {
  throw "Application Request Routing (ARR) is not installed. Install ARR 3.0 and URL Rewrite 2.1, then re-run."
}

try {
  Set-WebConfigurationProperty -PSPath "MACHINE/WEBROOT/APPHOST" `
    -Filter "system.webServer/proxy" -Name "enabled" -Value $true
  Set-WebConfigurationProperty -PSPath "MACHINE/WEBROOT/APPHOST" `
    -Filter "system.webServer/proxy" -Name "preserveHostHeader" -Value $true
  Set-WebConfigurationProperty -PSPath "MACHINE/WEBROOT/APPHOST" `
    -Filter "system.webServer/proxy" -Name "reverseRewriteHostInResponseHeaders" -Value $false
  Write-Host "ARR proxy enabled with host-header preservation." -ForegroundColor Green
} catch {
  throw "Could not enable the ARR proxy. Run: appcmd set config /section:system.webServer/proxy /enabled:true"
}

# --- Application pool ------------------------------------------------------
if (-not (Test-Path "IIS:\AppPools\$AppPoolName")) {
  New-WebAppPool -Name $AppPoolName | Out-Null
  Write-Host "Created application pool '$AppPoolName'." -ForegroundColor Green
}
Set-ItemProperty "IIS:\AppPools\$AppPoolName" -Name managedRuntimeVersion -Value ""
Set-ItemProperty "IIS:\AppPools\$AppPoolName" -Name startMode -Value "AlwaysRunning"
Set-ItemProperty "IIS:\AppPools\$AppPoolName" -Name processModel.idleTimeout -Value ([TimeSpan]::Zero)
Set-ItemProperty "IIS:\AppPools\$AppPoolName" -Name recycling.periodicRestart.time -Value ([TimeSpan]::Zero)

# --- Site root -------------------------------------------------------------
New-Item -ItemType Directory -Force -Path $PhysicalPath | Out-Null
$webConfigSource = Join-Path (Split-Path -Parent $PSScriptRoot) "web.config"
if (-not (Test-Path $webConfigSource)) {
  throw "Could not find web.config at $webConfigSource"
}
if (Test-Path (Join-Path $PhysicalPath "web.config")) {
  $backup = Join-Path $PhysicalPath ("web.config.bak-" + (Get-Date -Format "yyyyMMddHHmmss"))
  Copy-Item (Join-Path $PhysicalPath "web.config") $backup
  Write-Host "Existing web.config backed up to $backup" -ForegroundColor Yellow
}
Copy-Item $webConfigSource (Join-Path $PhysicalPath "web.config") -Force
Write-Host "web.config deployed to $PhysicalPath." -ForegroundColor Green

# --- Website ---------------------------------------------------------------
if (Test-Path "IIS:\Sites\$SiteName") {
  Set-ItemProperty "IIS:\Sites\$SiteName" -Name physicalPath -Value $PhysicalPath
  Set-ItemProperty "IIS:\Sites\$SiteName" -Name applicationPool -Value $AppPoolName
  Write-Host "Updated existing site '$SiteName'." -ForegroundColor Green
} else {
  New-Website -Name $SiteName -PhysicalPath $PhysicalPath -ApplicationPool $AppPoolName `
    -Port $HttpPort -HostHeader $HostName | Out-Null
  Write-Host "Created site '$SiteName' on port $HttpPort for $HostName." -ForegroundColor Green
}

# Replace the default binding if the site was created previously with another host header.
$httpBinding = Get-WebBinding -Name $SiteName -Protocol http -Port $HttpPort -ErrorAction SilentlyContinue |
  Select-Object -First 1
if (-not $httpBinding) {
  New-WebBinding -Name $SiteName -Protocol http -Port $HttpPort -HostHeader $HostName
} elseif ($httpBinding.bindingInformation -notmatch [regex]::Escape($HostName)) {
  Write-Warning "An HTTP binding already exists. Check IIS Manager and make sure it matches $HostName."
}

if (-not $SkipHttpsBinding) {
  $httpsBinding = Get-WebBinding -Name $SiteName -Protocol https -Port 443 -ErrorAction SilentlyContinue |
    Select-Object -First 1
  if (-not $httpsBinding) {
    New-WebBinding -Name $SiteName -Protocol https -Port 443 -HostHeader $HostName -SslFlags 1
    Write-Warning "HTTPS binding created without a certificate. Bind your TLS certificate in IIS Manager, then run: iisreset"
  }
}

Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Bind the TLS certificate to the HTTPS binding (IIS Manager > Site Bindings)."
Write-Host "  2. Start the apps from the repository root: pm2 startOrReload ecosystem.config.cjs; pm2 save"
Write-Host "  3. Configure the PM2 Windows service (see docs/WINDOWS-DEPLOYMENT.md)."
Write-Host "  4. Verify: https://$HostName/api/health"
