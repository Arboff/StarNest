# PowerShell script to view logs without DNS warnings
# Usage: .\scripts\view-logs.ps1 [service-name]

param(
    [string]$Service = "all"
)

function Show-Logs {
    param([string]$ContainerName, [string]$Description)
    
    Write-Host "`n=== $Description ===" -ForegroundColor Cyan
    docker logs $ContainerName --tail 50 2>&1 | 
        Select-String -NotMatch 'dns polling|libcluster.*fly6pn' |
        Select-Object -Last 30
}

if ($Service -eq "all" -or $Service -eq "realtime") {
    Show-Logs "starnest-realtime" "Realtime (filtered)"
}

if ($Service -eq "all" -or $Service -eq "nextjs") {
    Show-Logs "starnest-nextjs" "Next.js"
}

if ($Service -eq "all" -or $Service -eq "auth") {
    Show-Logs "starnest-auth" "Auth"
}

if ($Service -eq "all" -or $Service -eq "kong") {
    Show-Logs "starnest-kong" "Kong"
}

Write-Host "`nTip: Use '.\scripts\view-logs.ps1 realtime' to see only Realtime logs" -ForegroundColor Yellow

