param(
    [string]$ProjectDir = ""
)

# =====================================================
# VISUAL BENCHMARK LAB
# Runs the deterministic capability checks and writes
# history/BENCHMARKS.md. Compares against a stored
# baseline and flags regressions.
# =====================================================

$ErrorActionPreference = "Stop"
if ([string]::IsNullOrWhiteSpace($ProjectDir)) { $ProjectDir = Split-Path -Parent $PSScriptRoot }
$godot = (Get-Command godot -ErrorAction SilentlyContinue).Source
if (-not $godot) { throw "Godot not found on PATH" }

$historyDir = Join-Path $ProjectDir "history"
New-Item -ItemType Directory -Force $historyDir | Out-Null
$baselinePath = Join-Path $historyDir "benchmarks_baseline.json"
$reportPath = Join-Path $historyDir "BENCHMARKS.md"

$metrics = [ordered]@{}

# --- 1. unit suites ---
$testOut = & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot "test_all.ps1") -ProjectDir $ProjectDir 2>&1 | Out-String
$suiteCount = ([regex]::Matches($testOut, "PASS  test_")).Count
$metrics["unit_suites"] = $suiteCount
$metrics["unit_suites_pass"] = ($LASTEXITCODE -eq 0)

# --- 2. contact metrics ---
# Godot writes shutdown warnings to stderr; that must not abort the lab.
$prev = $ErrorActionPreference
$ErrorActionPreference = "Continue"
$contactOut = & $godot --headless --path $ProjectDir -s res://tools/measure_contacts.gd 2>&1 | Out-String
$contactCode = $LASTEXITCODE
$ErrorActionPreference = $prev
$contactPass = $contactCode -eq 0
$hip = [regex]::Match($contactOut, "hip_to_seat=([0-9.]+)").Groups[1].Value
$foot = [regex]::Match($contactOut, "foot_height=([0-9.]+)").Groups[1].Value
$hand = [regex]::Match($contactOut, "hand_error=([0-9.]+)").Groups[1].Value
$metrics["hip_to_seat"] = if ($hip) { [double]$hip } else { -1 }
$metrics["foot_height"] = if ($foot) { [double]$foot } else { -1 }
$metrics["hand_error"] = if ($hand) { [double]$hand } else { -1 }
$metrics["contacts_pass"] = $contactPass

# --- 3. audio loudness of the latest production ---
$lufs = -99.0
$historyPath = Join-Path $historyDir "production_history.jsonl"
if (Test-Path $historyPath) {
    $qcLines = Get-Content $historyPath | Where-Object { $_ -match '"qc"' }
    if ($qcLines) {
        $entry = $qcLines | Select-Object -Last 1 | ConvertFrom-Json
        $m = [regex]::Match([string]$entry.qc, "(-?[0-9.]+) LUFS")
        if ($m.Success) { $lufs = [double]$m.Groups[1].Value }
    }
}
$metrics["loudness_lufs"] = $lufs
$metrics["loudness_pass"] = ([math]::Abs($lufs + 14.0) -le 2.0)

# --- 4. baseline comparison ---
$regressions = @()
if (Test-Path $baselinePath) {
    $baseline = Get-Content $baselinePath -Raw | ConvertFrom-Json
    if ($baseline.unit_suites -gt $metrics["unit_suites"]) { $regressions += "fewer unit suites than baseline" }
    if ($baseline.contacts_pass -and -not $metrics["contacts_pass"]) { $regressions += "contacts regressed" }
    if ($baseline.loudness_pass -and -not $metrics["loudness_pass"]) { $regressions += "loudness regressed" }
} else {
    $metrics | ConvertTo-Json | Set-Content -LiteralPath $baselinePath -Encoding UTF8
    Write-Host "Baseline written: $baselinePath"
}

$status = if ($regressions.Count -eq 0) { "PASS" } else { "REGRESSION" }
$lines = @(
    "# VISUAL BENCHMARK LAB",
    "",
    ("- generated: " + (Get-Date).ToString("s")),
    ("- result: " + $status),
    ("- unit suites: {0} ({1})" -f $metrics["unit_suites"], $(if ($metrics["unit_suites_pass"]) { "pass" } else { "fail" })),
    ("- contact test: hip_to_seat={0} foot_height={1} hand_error={2} ({3})" -f $metrics["hip_to_seat"], $metrics["foot_height"], $metrics["hand_error"], $(if ($metrics["contacts_pass"]) { "pass" } else { "fail" })),
    ("- loudness: {0} LUFS ({1})" -f $metrics["loudness_lufs"], $(if ($metrics["loudness_pass"]) { "pass" } else { "fail" })),
    "",
    "## Regressions",
    ""
)
if ($regressions.Count -eq 0) { $lines += "- none" } else { $regressions | ForEach-Object { $lines += "- $_" } }

Set-Content -LiteralPath $reportPath -Value ($lines -join "`n") -Encoding UTF8
Write-Host ("BENCHMARK LAB: " + $status)
Write-Host ("Report: " + $reportPath)
if ($regressions.Count -gt 0) { exit 1 }
exit 0
