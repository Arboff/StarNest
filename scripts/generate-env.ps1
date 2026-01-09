# PowerShell script to generate .env file with secure random values
# Run this before docker compose up

param(
    [switch]$Force = $false
)

$envFile = ".\.env"
$envExample = ".\.env.example"

Write-Host "`nGenerating .env file...`n" -ForegroundColor Cyan

# Check if .env already exists
if (Test-Path $envFile) {
    if (-not $Force) {
        Write-Host "WARNING: .env file already exists!" -ForegroundColor Yellow
        Write-Host "Use -Force to overwrite, or manually edit .env file.`n" -ForegroundColor Yellow
        return
    } else {
        Write-Host "WARNING: Overwriting existing .env file...`n" -ForegroundColor Yellow
    }
}

# Check if .env.example exists
if (-not (Test-Path $envExample)) {
    Write-Host "ERROR: .env.example not found!" -ForegroundColor Red
    exit 1
}

# Function to generate base64 random string
function Generate-Base64String {
    param([int]$Length = 32)
    $bytes = New-Object byte[] $Length
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($bytes)
    return [Convert]::ToBase64String($bytes)
}

# Read .env.example
$lines = Get-Content $envExample
$newLines = @()

foreach ($line in $lines) {
    # Skip comments and empty lines
    if ($line -match '^\s*#' -or $line -match '^\s*$') {
        $newLines += $line
        continue
    }
    
    # Parse key=value
    if ($line -match '^([^=]+)=(.*)$') {
        $key = $matches[1].Trim()
        $value = $matches[2].Trim()
        
        # Generate secure values for secrets
        switch ($key) {
            "POSTGRES_PASSWORD" {
                # Generate password without problematic URL characters (=, /, +, %, @, :, ?, #)
                # Use alphanumeric + safe special chars that don't break URL parsing
                $safeChars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!_-"
                $random = New-Object System.Random
                $newValue = -join (1..32 | ForEach-Object { $safeChars[$random.Next(0, $safeChars.Length)] })
                $newLines += "$key=$newValue"
                Write-Host "Generated $key (URL-safe)" -ForegroundColor Green
            }
            "SUPABASE_JWT_SECRET" {
                $newValue = Generate-Base64String -Length 32
                $newLines += "$key=$newValue"
                Write-Host "Generated $key" -ForegroundColor Green
            }
            "VIDEO_SIGNING_SECRET" {
                $newValue = Generate-Base64String -Length 32
                $newLines += "$key=$newValue"
                Write-Host "Generated $key" -ForegroundColor Green
            }
            "SUPABASE_ANON_KEY" {
                # Use demo key for local dev
                $newValue = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjN43kdQwgnWNReilDMblYTn_I0"
                $newLines += "$key=$newValue"
                Write-Host "Set $key (demo key for local dev)" -ForegroundColor Green
            }
            "SUPABASE_SERVICE_ROLE_KEY" {
                # Use demo key for local dev
                $newValue = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImV4cCI6MTk4MzgxMjk5Nn0.EGIM96RAZx35lJzdJsyH-qQwv8Hdp7fsn3W0YpN81IU"
                $newLines += "$key=$newValue"
                Write-Host "Set $key (demo key for local dev)" -ForegroundColor Green
            }
            "NEXT_PUBLIC_SUPABASE_ANON_KEY" {
                # Use demo key for local dev (same as SUPABASE_ANON_KEY)
                $newValue = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjN43kdQwgnWNReilDMblYTn_I0"
                $newLines += "$key=$newValue"
                Write-Host "Set $key (demo key for local dev)" -ForegroundColor Green
            }
            { $_ -match "STRIPE" } {
                # Keep Stripe values as placeholders
                $newLines += $line
                Write-Host "Skipped $key (configure Stripe manually)" -ForegroundColor Yellow
            }
            default {
                # Keep other values as-is (or use defaults)
                if ($value -match '^your-|^sk_test_|^pk_test_|^whsec_|^price_') {
                    # Keep placeholder
                    $newLines += $line
                } else {
                    # Use the value from example
                    $newLines += $line
                }
            }
        }
    } else {
        $newLines += $line
    }
}

# Write .env file with proper line endings
$newLines | Out-File -FilePath $envFile -Encoding utf8

Write-Host "`.env file generated successfully!`n" -ForegroundColor Green
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Configure Stripe keys in .env (if needed)" -ForegroundColor White
Write-Host "  2. Review other settings in .env" -ForegroundColor White
Write-Host "  3. Run: docker compose up -d`n" -ForegroundColor White

Write-Host "Default Admin Credentials:" -ForegroundColor Yellow
Write-Host "  Email: admin@starnest.local" -ForegroundColor White
Write-Host "  Password: ChangeMe123!`n" -ForegroundColor White
