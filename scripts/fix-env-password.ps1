# PowerShell script to URL-encode POSTGRES_PASSWORD in .env
# This ensures DATABASE_URL works with special characters

$envFile = ".\.env"

if (-not (Test-Path $envFile)) {
    Write-Host "Error: .env file not found" -ForegroundColor Red
    exit 1
}

# Read .env content
$envContent = Get-Content $envFile -Raw
$lines = Get-Content $envFile

$newLines = @()
$passwordUpdated = $false

foreach ($line in $lines) {
    if ($line -match '^POSTGRES_PASSWORD=(.+)$') {
        $password = $matches[1]
        # URL encode the password
        Add-Type -AssemblyName System.Web
        $encodedPassword = [System.Web.HttpUtility]::UrlEncode($password)
        
        $newLines += "POSTGRES_PASSWORD=$encodedPassword"
        $passwordUpdated = $true
        Write-Host "URL-encoded POSTGRES_PASSWORD" -ForegroundColor Green
    } else {
        $newLines += $line
    }
}

if ($passwordUpdated) {
    # Backup original
    Copy-Item $envFile "$envFile.backup" -Force
    Write-Host "Backed up .env to .env.backup" -ForegroundColor Yellow
    
    # Write updated content
    $newLines | Out-File -FilePath $envFile -Encoding utf8
    Write-Host "Updated .env with URL-encoded password" -ForegroundColor Green
    Write-Host "`nIMPORTANT: Restart containers for changes to take effect:" -ForegroundColor Yellow
    Write-Host "  docker compose down && docker compose up -d" -ForegroundColor Cyan
} else {
    Write-Host "POSTGRES_PASSWORD not found or already encoded" -ForegroundColor Yellow
}

