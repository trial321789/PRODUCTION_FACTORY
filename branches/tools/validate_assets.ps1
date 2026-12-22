param(
    [string]$RepoRoot = ""
)

# =====================================================
# ASSET REGISTRY VALIDATION
# Every registry entry must:
#  - have a unique id
#  - exist in the engine that consumes it
#  - have a license (characters)
#  - point at a real file (characters)
# Exit 1 = the library is inconsistent.
# =====================================================

$ErrorActionPreference = "Stop"
if ([string]::IsNullOrWhiteSpace($RepoRoot)) { $RepoRoot = Split-Path -Parent $PSScriptRoot }
$registryPath = Join-Path $RepoRoot "ASSETS_LIBRARY\registry.json"
$project = Join-Path $RepoRoot "godot\3d\STICK MAN\TEST PROJECT"

if (-not (Test-Path $registryPath)) { throw "registry not found: $registryPath" }
$registry = Get-Content -LiteralPath $registryPath -Raw | ConvertFrom-Json

$problems = @()
$notes = @()

function Get-Section([string]$Name) { return @($registry.$Name) }

# --- unique ids per section ---
foreach ($section in @("characters", "environments", "props")) {
    $ids = @(Get-Section $section | ForEach-Object { $_.id })
    $dupes = $ids | Group-Object | Where-Object { $_.Count -gt 1 } | ForEach-Object { $_.Name }
    if ($dupes) { $problems += "$section has duplicate ids: $($dupes -join ', ')" }
    $notes += "$section $($ids.Count)"
}

# --- characters: file exists, license and compatible present ---
foreach ($c in Get-Section "characters") {
    $file = Join-Path $RepoRoot $c.file
    if (-not (Test-Path $file)) { $problems += "character $($c.id): missing file $($c.file)" }
    if ([string]::IsNullOrWhiteSpace($c.license)) { $problems += "character $($c.id): no license" }
    if (@($c.compatible).Count -eq 0) { $problems += "character $($c.id): no compatible environments" }
    $data = Get-Content -LiteralPath $file -Raw | ConvertFrom-Json
    if ($data.id -ne $c.id) { $problems += "character $($c.id): file id is $($data.id)" }
}

# --- environments/props/actions/vfx/lighting must exist in the engines ---
$stageSrc = Get-Content -LiteralPath (Join-Path $project "scripts\stage.gd") -Raw
$actionSrc = Get-Content -LiteralPath (Join-Path $project "scripts\action_library.gd") -Raw
$vfxSrc = Get-Content -LiteralPath (Join-Path $project "scripts\vfx.gd") -Raw
$lightSrc = Get-Content -LiteralPath (Join-Path $project "scripts\lighting_director.gd") -Raw

foreach ($e in Get-Section "environments") {
    if ($stageSrc -notmatch [regex]::Escape('"' + $e.id + '"')) { $problems += "environment $($e.id) is not in stage.gd" }
    if ($lightSrc -notmatch [regex]::Escape('"' + $e.mood + '"')) { $problems += "environment $($e.id): mood $($e.mood) is not a lighting preset" }
}
foreach ($p in Get-Section "props") {
    if ($stageSrc -notmatch [regex]::Escape('"' + $p.id + '"')) { $problems += "prop $($p.id) is not in stage.gd" }
}
foreach ($a in @($registry.actions)) {
    if ($actionSrc -notmatch [regex]::Escape('"' + $a + '"')) { $problems += "action $a is not in action_library.gd" }
}
foreach ($v in @($registry.vfx)) {
    if ($vfxSrc -notmatch [regex]::Escape('"' + $v + '"')) { $problems += "vfx $v is not in vfx.gd" }
}
foreach ($l in @($registry.lighting)) {
    if ($lightSrc -notmatch [regex]::Escape('"' + $l + '"')) { $problems += "lighting $l is not in lighting_director.gd" }
}

# --- audio assets must be in the license register ---
$audioLibrary = Join-Path $RepoRoot "ASSETS_LIBRARY\audio_library.json"
$licenseRegister = Join-Path $RepoRoot "ASSETS_LIBRARY\AUDIO_LICENSES.md"
if ((Test-Path $audioLibrary) -and (Test-Path $licenseRegister)) {
    $audio = Get-Content -LiteralPath $audioLibrary -Raw | ConvertFrom-Json
    $text = Get-Content -LiteralPath $licenseRegister -Raw
    $assets = @($audio.music) + @($audio.sfx)
    foreach ($asset in $assets) {
        $fileName = Split-Path $asset.file -Leaf
        if ($text -notmatch [regex]::Escape($fileName)) { $problems += "audio asset missing from the license register: $fileName" }
    }
    $notes += "audio licenses $($assets.Count)"
}

Write-Host ("ASSET CHECK: " + ($notes -join " | "))
if ($problems.Count -gt 0) {
    foreach ($p in $problems) { Write-Host "  FAIL: $p" }
    exit 1
}
Write-Host "  PASS"
exit 0
