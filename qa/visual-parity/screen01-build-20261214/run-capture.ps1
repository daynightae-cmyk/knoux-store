$ErrorActionPreference = "Continue"
$root = "K:\Knoux Projects\KNOuX Store\Base"
$outDir = "$root\qa\visual-parity\screen01-build-20261214"
$port = 3451
$base = "http://127.0.0.1:$port"

# Start the production server in the background
$logFile = "$outDir\server.log"
$server = Start-Process -FilePath "npx.cmd" -ArgumentList @("next","start","-p",$port) -WorkingDirectory $root -RedirectStandardOutput "$outDir\server.out.log" -RedirectStandardError "$outDir\server.err.log" -PassThru

Write-Host "Server PID: $($server.Id)"

# Wait for server to be ready
$ready = $false
for ($i = 0; $i -lt 30; $i++) {
  Start-Sleep -Seconds 1
  try {
    $resp = Invoke-WebRequest -Uri "$base/build" -TimeoutSec 3 -ErrorAction SilentlyContinue
    if ($resp.StatusCode -eq 200) { $ready = $true; break }
  } catch {}
}
if (-not $ready) {
  Write-Host "ERROR: Server did not become ready"
  Get-Content "$outDir\server.err.log" -Tail 20 -ErrorAction SilentlyContinue
  exit 1
}
Write-Host "Server ready on port $port"

# Run the capture script
node "$outDir/capture3451.mjs" 2>&1

# Stop the server
Stop-Process -Id $server.Id -Force
Write-Host "Server stopped"
