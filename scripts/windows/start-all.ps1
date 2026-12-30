# TalentIQ AI — Start All Services (Separate Windows)
$root = Resolve-Path (Join-Path $PSScriptRoot "..\..")

Write-Host "Starting TalentIQ AI services from $root..." -ForegroundColor Cyan

# Check MongoDB listener
$mongoUp = Get-NetTCPConnection -LocalPort 27017 -ErrorAction SilentlyContinue
if (-not $mongoUp) {
    Write-Host "[WARNING] MongoDB is not listening on port 27017. Start mongod or run 'docker compose up -d mongodb' first." -ForegroundColor Yellow
}

# Start FastAPI AI Service
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\ai-service'; python -m uvicorn app.main:app --host 127.0.0.1 --port 8000"

# Start Spring Boot Backend
if (Get-Command mvn -ErrorAction SilentlyContinue) {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; mvn spring-boot:run"
} elseif (Test-Path "$root\backend\mvnw.cmd") {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; .\mvnw.cmd spring-boot:run"
} else {
    Write-Host "[WARNING] Maven (mvn) and mvnw.cmd were not found. Install Apache Maven to start the Spring Boot backend." -ForegroundColor Yellow
}

# Start React Frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"

Write-Host "`nService URLs:" -ForegroundColor Green
Write-Host "  Frontend:        http://localhost:5173"
Write-Host "  Backend API:     http://localhost:8080/api/v1"
Write-Host "  Backend Swagger: http://localhost:8080/swagger-ui.html"
Write-Host "  AI Service:      http://localhost:8000/api/v1"
Write-Host "  AI Swagger:      http://localhost:8000/docs"
