$root = Split-Path -Parent $MyInvocation.MyCommand.Path

$services = @(
  @{ Name = "Identity (4001)";       Path = "services\identity" },
  @{ Name = "Habit (4002)";          Path = "services\habit" },
  @{ Name = "Challenge (4003)";      Path = "services\challenge" },
  @{ Name = "Event Tracking (4004)"; Path = "services\event-tracking" },
  @{ Name = "Insight (4005)";        Path = "services\insight" },
  @{ Name = "Notification (4006)";   Path = "services\notification" },
  @{ Name = "Recommendation (4007)"; Path = "services\recommendation" },
  @{ Name = "Frontend (5173)";       Path = "frontend" }
)

foreach ($svc in $services) {
  $dir = Join-Path $root $svc.Path
  $cmd = "`$Host.UI.RawUI.WindowTitle = '$($svc.Name)'; Set-Location '$dir'; npm run dev"
  Start-Process powershell -ArgumentList "-NoExit", "-Command", $cmd
}

Write-Host "Launched all 8 terminals:" -ForegroundColor Green
Write-Host "  Identity:       http://localhost:4001/docs"
Write-Host "  Habit:          http://localhost:4002/docs"
Write-Host "  Challenge:      http://localhost:4003/docs"
Write-Host "  Event Tracking: http://localhost:4004/docs"
Write-Host "  Insight:        http://localhost:4005/docs"
Write-Host "  Notification:   http://localhost:4006/docs"
Write-Host "  Recommendation: http://localhost:4007/docs"
Write-Host "  Frontend:       http://localhost:5173"
