$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) { throw "Node.js 20 LTS atau 22 LTS harus dipasang terlebih dahulu." }
$major = [int]((node -p "process.versions.node").Split('.')[0])
if ($major -lt 20) { throw "Versi Node.js minimal 20." }
Write-Host "[1/4] Install dependencies"
npm install
if ($LASTEXITCODE -ne 0) { throw "npm install gagal" }
Write-Host "[2/4] Syntax check"
npm run check
if ($LASTEXITCODE -ne 0) { throw "Syntax check gagal" }
Write-Host "[3/4] Bersihkan release"
if (Test-Path .\release) { Remove-Item .\release -Recurse -Force }
New-Item .\release -ItemType Directory | Out-Null
Write-Host "[4/4] Build NSIS x64"
npm run dist:win
if ($LASTEXITCODE -ne 0) { throw "Build installer gagal" }
Write-Host "Installer berhasil dibuat di $PSScriptRoot\release"
Get-ChildItem .\release
