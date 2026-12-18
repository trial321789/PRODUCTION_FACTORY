param(
    [string]$ScriptRes = "res://data/scripts/procrastination_49s.json",
    [string]$ScenesRes = "res://data/scenes/procrastination_49s_compiled.json",
    [string]$RenderRes = "res://renders/final-explainer-49s",
    [int]$Frames = 1470,
    [ValidateSet("plan", "render", "audio", "all")] [string]$Stage = "plan",
    [switch]$Approve
)

# =====================================================
# PRODUCTION ORCHESTRATOR
# plan -> (approval) -> render -> audio
# Human review is a hard gate: render/audio need -Approve.
# =====================================================

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$projectRel = "godot\3d\STICK MAN\TEST PROJECT"
$projectDir = Join-Path $root $projectRel

$godot = (Get-ChildItem (Join-Path $env:LOCALAPPDATA "Microsoft\WinGet\Packages") -Recurse -Filter "Godot_v*_console.exe" -ErrorAction SilentlyContinue | Select-Object -First 1).FullName
$ffmpeg = (Get-ChildItem (Join-Path $env:LOCALAPPDATA "Microsoft\WinGet\Packages") -Recurse -Filter "ffmpeg.exe" -ErrorAction SilentlyContinue | Select-Object -First 1).FullName
if (-not $godot) { throw "Godot not found" }
if (-not $ffmpeg) { throw "FFmpeg not found" }

function Invoke-Plan {
    Write-Host "== COMPILE / VALIDATE =="
    & $godot --headless --path $projectDir -s res://tools/compile_script.gd -- --input $ScriptRes --output $ScenesRes
    if ($LASTEXITCODE -ne 0) { throw "compile failed" }
}

function Invoke-Render {
    $base = Join-Path $projectDir ($RenderRes -replace '^res://', '')
    $avi = "$base.avi"
    $mp4 = "$base.mp4"
    New-Item -ItemType Directory -Force (Split-Path $avi) | Out-Null

    Write-Host "== RENDER ($Frames frames) =="
    & $godot --path $projectDir --write-movie $avi --fixed-fps 30 --quit-after $Frames -- --scene $ScenesRes
    if ($LASTEXITCODE -ne 0) { throw "render failed" }

    Write-Host "== ENCODE =="
    & $ffmpeg -y -i $avi -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -movflags +faststart $mp4 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "encode failed" }

    & $ffmpeg -y -i $avi -vf "fps=0.3,scale=180:-1,tile=5x3" -frames:v 1 -q:v 2 "$base-collage.jpg" 2>&1 | Out-Null
}

function Invoke-Audio {
    Write-Host "== AUDIO + SUBTITLES =="
    $scenesRel = Join-Path $projectRel ($ScenesRes -replace '^res://', '')
    $videoRel = (Join-Path $projectRel ($RenderRes -replace '^res://', '')) + ".mp4"
    $outRel = (Join-Path $projectRel ($RenderRes -replace '^res://', '')) + "-final.mp4"
    & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot "make_audio.ps1") -ScenesFile $scenesRel -Video $videoRel -Out $outRel
}

function Assert-Approve {
    if (-not $Approve) {
        Write-Host ""
        Write-Host "REVIEW REQUIRED. Re-run with -Approve after approving the previous stage."
        exit 0
    }
}

switch ($Stage) {
    "plan" {
        Invoke-Plan
    }
    "render" {
        Assert-Approve
        Invoke-Render
    }
    "audio" {
        Assert-Approve
        Invoke-Audio
    }
    "all" {
        Invoke-Plan
        Assert-Approve
        Invoke-Render
        Invoke-Audio
    }
}
