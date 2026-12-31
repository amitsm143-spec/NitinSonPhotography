# Generates deployment secrets for backend/.env and frontend/.env.local.
# Copy the output into the corresponding files; nothing is written automatically.
[CmdletBinding()]
param(
  [int]$JwtLengthBytes = 48
)

function New-RandomHex([int]$ByteCount) {
  $bytes = New-Object byte[] $ByteCount
  $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
  try {
    $rng.GetBytes($bytes)
  } finally {
    $rng.Dispose()
  }
  return ([System.BitConverter]::ToString($bytes)).Replace("-", "").ToLowerInvariant()
}

$access = New-RandomHex $JwtLengthBytes
$refresh = New-RandomHex $JwtLengthBytes
$revalidate = New-RandomHex 32
$encryption = New-RandomHex 32

Write-Host ""
Write-Host "backend/.env" -ForegroundColor Cyan
Write-Host "JWT_ACCESS_SECRET=$access"
Write-Host "JWT_REFRESH_SECRET=$refresh"
Write-Host "REVALIDATE_SECRET=$revalidate"
Write-Host "SETTINGS_ENCRYPTION_KEY=$encryption"
Write-Host ""
Write-Host "frontend/.env.local" -ForegroundColor Cyan
Write-Host "REVALIDATE_SECRET=$revalidate  # must match the backend value"
Write-Host ""
Write-Host "Generate a new administrator password with:" -ForegroundColor Yellow
Write-Host '  cd backend; npm run reset-admin -- admin@example.com "YourNewPassword"'
Write-Host ""
