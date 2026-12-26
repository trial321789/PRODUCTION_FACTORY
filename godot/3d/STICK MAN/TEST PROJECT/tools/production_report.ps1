param(
    [string]$ProjectDir = "",
    [double]$RatePerHour = 0.15
)

# =====================================================
# PRODUCTION REPORT
# Time and cost from history/production_history.jsonl.
# Writes history/PRODUCTION_REPORT.md and prints a table.
# =====================================================

$ErrorActionPreference = "Stop"
if ([string]::IsNullOrWhiteSpace($ProjectDir)) { $ProjectDir = Split-Path -Parent $PSScriptRoot }

$historyPath = Join-Path $ProjectDir "history\production_history.jsonl"
if (-not (Test-Path $historyPath)) { throw "No production history yet: $historyPath" }

$entries = @()
foreach ($line in Get-Content -LiteralPath $historyPath) {
    if ([string]::IsNullOrWhiteSpace($line)) { continue }
    try { $entries += ($line | ConvertFrom-Json) } catch { }
}
$done = @($entries | Where-Object { $_.status -eq "done" })
if ($done.Count -eq 0) { throw "No completed jobs in history" }

$totalVideo = ($done | Where-Object { $_.seconds } | Measure-Object -Property seconds -Sum).Sum
$totalWall = ($done | Where-Object { $_.elapsed_s } | Measure-Object -Property elapsed_s -Sum).Sum
if (-not $totalWall) { $totalWall = 0 }
$cost = ($totalWall / 3600.0) * $RatePerHour

$costText = "~`$" + ("{0:N3}" -f $cost)
Write-Host ("PRODUCTION: {0} jobs | video {1:N1}s | wall {2:N1}s | {3}" -f $done.Count, $totalVideo, $totalWall, $costText)

$lines = @(
    "# PRODUCTION REPORT",
    "",
    ("- generated: " + (Get-Date).ToString("s")),
    ("- completed jobs: " + $done.Count),
    ("- video produced: " + [math]::Round($totalVideo, 1) + " s"),
    ("- wall time: " + [math]::Round($totalWall, 1) + " s"),
    ("- rate: `$" + $RatePerHour + "/h"),
    ("- estimated cost: `$" + [math]::Round($cost, 3)),
    "",
    "## Jobs",
    "",
    "| time | script | format | profile | video s | wall s |",
    "|---|---|---|---|---|---|"
)
foreach ($job in $done) {
    $relative = [string]$job.script -replace '^res://', ''
    $name = [IO.Path]::GetFileNameWithoutExtension($relative)
    $lines += ("| {0} | {1} | {2} | {3} | {4} | {5} |" -f $job.time, $name, $job.format, $job.profile, $job.seconds, $job.elapsed_s)
}
$lines += @("", "## By format", "")
$done | Group-Object format | Sort-Object Name | ForEach-Object {
    $lines += ("- " + ($_.Name -replace '^$', 'none') + ": " + $_.Count)
}

$outPath = Join-Path $ProjectDir "history\PRODUCTION_REPORT.md"
Set-Content -LiteralPath $outPath -Value ($lines -join "`n") -Encoding UTF8
Write-Host ("Report: " + $outPath)
