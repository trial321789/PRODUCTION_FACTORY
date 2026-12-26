param(
    [string]$Queue = "data\queue.csv",
    [string[]]$Queues = @(),
    [string]$Profile = "",
    [switch]$Approve,
    [int]$Retries = 1,
    [string]$ProjectDir = ""
)

# =====================================================
# BATCH PRODUCTION
# Queue CSV: id,script,scenes,render,format,status
# - skips rows already done
# - retries a failed row
# - writes status back and appends to history
# Without -Approve it only plans (no render).
# =====================================================

$ErrorActionPreference = "Stop"
if ([string]::IsNullOrWhiteSpace($ProjectDir)) { $ProjectDir = Split-Path -Parent $PSScriptRoot }

# Multiple queues: run this same script once per queue.
if ($Queues.Count -gt 0) {
    $failures = 0
    foreach ($q in $Queues) {
        $childArgs = @("-NoProfile", "-ExecutionPolicy", "Bypass", "-File", $PSCommandPath, "-Queue", $q)
        if ($Approve) { $childArgs += "-Approve" }
        if ($Profile) { $childArgs += @("-Profile", $Profile) }
        & powershell @childArgs
        if ($LASTEXITCODE -ne 0) { $failures++ }
    }
    exit $failures
}

$queuePath = if ([IO.Path]::IsPathRooted($Queue)) { $Queue } else { Join-Path $ProjectDir $Queue }
if (-not (Test-Path $queuePath)) { throw "Queue not found: $queuePath" }

$repoRoot = Split-Path -Parent (Split-Path -Parent (Split-Path -Parent (Split-Path -Parent $ProjectDir)))
$produce = Join-Path $repoRoot "tools\produce.ps1"
$historyDir = Join-Path $ProjectDir "history"
New-Item -ItemType Directory -Force $historyDir | Out-Null
$history = Join-Path $historyDir "production_history.jsonl"

$rows = @(Import-Csv -LiteralPath $queuePath)
$done = 0
$failed = 0

for ($i = 0; $i -lt $rows.Count; $i++) {
    $row = $rows[$i]
    if ($row.status -eq "done") { Write-Host ("SKIP  " + $row.id); continue }

    $attempt = 0
    $ok = $false
    while ($attempt -le $Retries -and -not $ok) {
        $attempt++
        Write-Host ("== JOB " + $row.id + " (attempt " + $attempt + ") ==")
        $args = @(
            "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", $produce,
            "-ScriptRes", $row.script, "-ScenesRes", $row.scenes, "-RenderRes", $row.render
        )
        if ($row.format) { $args += @("-Format", $row.format) }
        if ($Profile) { $args += @("-Profile", $Profile) }
        if ($Approve) { $args += @("-Stage", "all", "-Approve") } else { $args += @("-Stage", "plan") }

        & powershell @args
        if ($LASTEXITCODE -eq 0) { $ok = $true } else { Start-Sleep -Seconds 2 }
    }

    if ($ok) {
        # Without -Approve the row was only planned, not rendered.
        $rows[$i].status = if ($Approve) { "done" } else { "planned" }
        $done++
        $entry = [ordered]@{ time = (Get-Date).ToString("s"); id = $row.id; status = $rows[$i].status; attempt = $attempt }
    } else {
        $rows[$i].status = "failed"
        $failed++
        $entry = [ordered]@{ time = (Get-Date).ToString("s"); id = $row.id; status = "failed"; attempt = $attempt }
    }
    Add-Content -LiteralPath $history -Value ($entry | ConvertTo-Json -Compress)
}

$rows | Export-Csv -LiteralPath $queuePath -NoTypeInformation
Write-Host ("BATCH DONE: $done completed, $failed failed")
if ($failed -gt 0) { exit 1 }
exit 0
