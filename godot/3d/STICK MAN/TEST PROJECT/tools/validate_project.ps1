param(
    [Parameter(Mandatory = $true)][string]$ScenesFile,
    [string]$ProjectDir = ""
)

# =====================================================
# ASSET DEPENDENCY CHECK
# Every path a compiled scene refers to must exist.
# Exit code 1 = the project is not renderable.
# =====================================================

$ErrorActionPreference = "Continue"
if ([string]::IsNullOrWhiteSpace($ProjectDir)) { $ProjectDir = Split-Path -Parent $PSScriptRoot }
$problems = @()
$notes = @()

if (-not (Test-Path $ScenesFile)) { throw "Scenes file not found: $ScenesFile" }
$data = Get-Content -LiteralPath $ScenesFile -Raw | ConvertFrom-Json

function Resolve-Res([string]$res) {
    if ([string]::IsNullOrWhiteSpace($res)) { return $null }
    if ($res.StartsWith("res://")) { return (Join-Path $ProjectDir ($res.Substring(6) -replace '/', '\')) }
    return (Join-Path (Split-Path $ScenesFile) $res)
}

$character = Resolve-Res ([string]$data.character)
if ($character) {
    if (Test-Path $character) { $notes += "character ok" } else { $problems += "missing character: $character" }
}

$sceneCount = 0
foreach ($scene in @($data.scenes)) {
    $sceneCount++
    if ([double]$scene.duration -le 0) { $problems += "scene $sceneCount has no duration" }
    $voice = Resolve-Res ([string]$scene.voice)
    if ($voice -and -not (Test-Path $voice)) { $problems += "scene $sceneCount missing voice: $voice" }
}

if ($sceneCount -eq 0) { $problems += "no scenes" }
$notes += "$sceneCount scenes"

$total = ($data.scenes | Measure-Object -Property duration -Sum).Sum
$notes += ("{0:N2} s" -f $total)

Write-Host ("PROJECT CHECK: " + ($notes -join " | "))
if ($problems.Count -gt 0) {
    foreach ($p in $problems) { Write-Host "  FAIL: $p" }
    exit 1
}
Write-Host "  PASS"
exit 0
