# Complete setup script - generates .env and starts containers
# Usage: .\scripts\setup.ps1

Write-Host "`n🚀 StarNest Setup Script`n" -ForegroundColor Cyan

# Step 1: Generate .env file
Write-Host "Step 1: Generating .env file..." -ForegroundColor Yellow
& ".\scripts\generate-env.ps1" -Force

if (-not $?) {
    Write-Host "❌ Failed to generate .env file" -ForegroundColor Red
    exit 1
}

# Step 2: Start containers
Write-Host "`nStep 2: Starting Docker containers..." -ForegroundColor Yellow
docker compose up -d --build

if (-not $?) {
    Write-Host "❌ Failed to start containers" -ForegroundColor Red
    exit 1
}

# Step 3: Wait for services
Write-Host "`nStep 3: Waiting for services to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

# Step 4: Check status
Write-Host "`nStep 4: Checking service status..." -ForegroundColor Yellow
docker compose ps

Write-Host "`n✅ Setup complete!`n" -ForegroundColor Green
Write-Host "🌐 Access the application:" -ForegroundColor Cyan
Write-Host "  http://localhost:3000" -ForegroundColor White
Write-Host "`n🔑 Login credentials:" -ForegroundColor Cyan
Write-Host "  Email: admin@starnest.local" -ForegroundColor White
Write-Host "  Password: ChangeMe123!`n" -ForegroundColor White

Write-Host "📊 View logs:" -ForegroundColor Cyan
Write-Host "  docker compose logs -f" -ForegroundColor White
Write-Host "`n"

