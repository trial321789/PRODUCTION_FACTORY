param(
    [string]$Queue = "data\queue_formats.csv",
    [string]$Out = "renders\v30-showreel.mp4",
    [string]$ProjectDir = ""
)

# =====================================================
# MULTI-FORMAT SHOWREEL
# One script -> every format in the queue -> one reel.
# The batch controller renders each format; FFmpeg
# concatenates the approved finals in queue order.
# =====================================================

$ErrorActionPreference = "Stop"
if ([string]::IsNullOrWhiteSpace($ProjectDir)) { $ProjectDir = Split-Path -Parent $PSScriptRoot }
$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $ffmpeg) { throw "ffmpeg not found on PATH" }

Write-Host "== BATCH: $Queue =="
& powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot "produce_batch.ps1") -Queue $Queue -Approve
if ($LASTEXITCODE -ne 0) { throw "batch failed - not concatenating" }

$rows = @(Import-Csv -LiteralPath (Join-Path $ProjectDir $Queue))
$lines = @()
foreach ($row in $rows) {
    if ($row.status -ne "done") { continue }
    $mp4 = Join-Path $ProjectDir (($row.render -replace '^res://', '') + "-final.mp4")
    if (Test-Path $mp4) { $lines += ("file '" + ($mp4 -replace '\\', '/') + "'") }
}
if ($lines.Count -lt 2) { throw "not enough finished renders to build a showreel" }

$list = Join-Path $env:TEMP "v30-concat.txt"
Set-Content -LiteralPath $list -Value $lines -Encoding ASCII

$outPath = Join-Path $ProjectDir $Out
Write-Host "== CONCAT: $($lines.Count) clips =="
# ffmpeg writes to stderr; keep that from aborting under ErrorActionPreference=Stop.
$prev = $ErrorActionPreference
$ErrorActionPreference = "Continue"
& $ffmpeg -y -f concat -safe 0 -i $list -c copy $outPath 2>&1 | Out-Null
$code = $LASTEXITCODE
$ErrorActionPreference = $prev
if ($code -ne 0) { throw "concat failed" }
Write-Host "Showreel: $outPath"
