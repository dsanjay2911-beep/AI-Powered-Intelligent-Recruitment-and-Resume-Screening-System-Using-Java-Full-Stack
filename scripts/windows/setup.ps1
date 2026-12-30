# TalentIQ AI — Windows Prerequisite & Setup Check
Write-Host "=== TalentIQ AI Setup Check ===" -ForegroundColor Cyan

foreach ($cmd in @("java", "node", "npm", "python", "mvn")) {
    $found = Get-Command $cmd -ErrorAction SilentlyContinue
    if ($found) {
        Write-Host "[OK] $cmd -> $($found.Source)" -ForegroundColor Green
    } else {
        Write-Host "[MISSING] $cmd is not on PATH" -ForegroundColor Yellow
    }
}

$mongoExe = "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe"
if (Test-Path $mongoExe) {
    Write-Host "[OK] MongoDB binary found: $mongoExe" -ForegroundColor Green
} else {
    Write-Host "[INFO] MongoDB binary not found at default path (or use Docker Compose)" -ForegroundColor Yellow
}

Write-Host "`nInstalling frontend dependencies..." -ForegroundColor Cyan
Set-Location (Join-Path $PSScriptRoot "..\..\frontend")
npm install

Write-Host "`nInstalling AI service dependencies..." -ForegroundColor Cyan
Set-Location (Join-Path $PSScriptRoot "..\..\ai-service")
python -m pip install -r requirements.txt

Write-Host "`nSetup check complete. Run scripts\windows\train-ai.ps1 to train the ML classifier." -ForegroundColor Green
