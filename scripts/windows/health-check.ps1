# TalentIQ AI — Local Health Check
Write-Host "Checking TalentIQ AI service endpoints..." -ForegroundColor Cyan

foreach ($svc in @(
    @{ Name = "FastAPI AI Service"; Url = "http://localhost:8000/api/v1/health" },
    @{ Name = "Spring Boot Backend"; Url = "http://localhost:8080/api/v1/health/details" },
    @{ Name = "React Frontend"; Url = "http://localhost:5173" }
)) {
    try {
        $resp = Invoke-WebRequest -Uri $svc.Url -UseBasicParsing -TimeoutSec 3
        Write-Host "[UP] $($svc.Name) ($($svc.Url)) -> HTTP $($resp.StatusCode)" -ForegroundColor Green
    } catch {
        Write-Host "[DOWN] $($svc.Name) ($($svc.Url)) -> Not reachable" -ForegroundColor Red
    }
}
