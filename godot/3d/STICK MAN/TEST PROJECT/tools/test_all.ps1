param(
    [string]$ProjectDir = ""
)

# =====================================================
# RUN EVERY SELF-TEST
# Fails if any suite fails or prints no summary.
# =====================================================

$ErrorActionPreference = "Stop"
if ([string]::IsNullOrWhiteSpace($ProjectDir)) { $ProjectDir = Split-Path -Parent $PSScriptRoot }
$godot = (Get-Command godot -ErrorAction SilentlyContinue).Source
if (-not $godot) { throw "Godot not found on PATH" }

$failed = 0
$tests = Get-ChildItem (Join-Path $ProjectDir "tools") -Filter "test_*.gd" | Sort-Object Name

foreach ($test in $tests) {
    # cmd /c keeps Godot's stderr from becoming a PowerShell error record.
    $out = cmd /c "`"$godot`" --headless --path `"$ProjectDir`" -s res://tools/$($test.Name) 2>&1" | Out-String
    $code = $LASTEXITCODE
    $summary = ($out -split "`n" | Where-Object { $_ -match "TESTS:" } | Select-Object -First 1)
    if ($code -ne 0 -or -not $summary) {
        $failed++
        Write-Host ("FAIL  " + $test.Name)
        ($out -split "`n" | Where-Object { $_ -match "FAIL|ERROR" } | Select-Object -First 5) | ForEach-Object { Write-Host ("      " + $_.Trim()) }
    } else {
        Write-Host ("PASS  " + $test.Name + "  " + $summary.Trim())
    }
}

if ($failed -gt 0) {
    Write-Host "$failed suite(s) failed"
    exit 1
}
Write-Host "ALL SUITES PASS"
exit 0
