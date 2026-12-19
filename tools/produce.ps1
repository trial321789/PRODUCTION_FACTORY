param(
    [string]$ScriptRes = "res://data/scripts/procrastination_49s.json",
    [string]$ScenesRes = "res://data/scenes/procrastination_49s_compiled.json",
    [string]$RenderRes = "res://renders/final-explainer-49s",
    [string]$Format = "",
    [string]$Profile = "",
    [int]$Frames = 0,   # 0 = derive from the compiled scene length
    [ValidateSet("plan", "render", "audio", "all")] [string]$Stage = "plan",
    [switch]$Approve
)

# =====================================================
# PRODUCTION ORCHESTRATOR
# plan -> (approval) -> render -> audio
# Human review is a hard gate: render/audio need -Approve.
# =====================================================

$ErrorActionPreference = "Stop"
$stopwatch = [Diagnostics.Stopwatch]::StartNew()
$root = Split-Path -Parent $PSScriptRoot

# Reusable export profile: encode settings and output suffix.
$profileData = @{}
if (-not [string]::IsNullOrWhiteSpace($Profile)) {
    $profilePath = Join-Path $root "profiles\$Profile.json"
    if (-not (Test-Path $profilePath)) { throw "export profile not found: $Profile" }
    $profileData = Get-Content -LiteralPath $profilePath -Raw | ConvertFrom-Json
}
$crf = if ($profileData.crf) { [int]$profileData.crf } else { 18 }
$preset = if ($profileData.preset) { [string]$profileData.preset } else { "medium" }
$profileSuffix = if ($profileData.suffix) { [string]$profileData.suffix } else { "" }
$projectRel = "godot\3d\STICK MAN\TEST PROJECT"
$projectDir = Join-Path $root $projectRel

# Prefer PATH (this PC has Godot in Downloads and FFmpeg in Program Files);
# fall back to the WinGet package folder used by the office PC.
$godot = (Get-Command godot -ErrorAction SilentlyContinue).Source
if (-not $godot) {
    $godot = (Get-ChildItem (Join-Path $env:LOCALAPPDATA "Microsoft\WinGet\Packages") -Recurse -Filter "Godot_v*_console.exe" -ErrorAction SilentlyContinue | Select-Object -First 1).FullName
}
$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $ffmpeg) {
    $ffmpeg = (Get-ChildItem (Join-Path $env:LOCALAPPDATA "Microsoft\WinGet\Packages") -Recurse -Filter "ffmpeg.exe" -ErrorAction SilentlyContinue | Select-Object -First 1).FullName
}
if (-not $godot) { throw "Godot not found (install it or add it to PATH)" }
if (-not $ffmpeg) { throw "FFmpeg not found (install it or add it to PATH)" }

# ffmpeg always writes to stderr; keep that from aborting the script.
function Invoke-FFmpeg {
    param([string[]]$FFArgs)
    $prev = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    & $ffmpeg @FFArgs 2>&1 | Out-Null
    $code = $LASTEXITCODE
    $ErrorActionPreference = $prev
    if ($code -ne 0) { throw "ffmpeg failed: $($FFArgs -join ' ')" }
}

function Invoke-Plan {
    $scriptAbs = Join-Path $projectDir ($ScriptRes -replace '^res://', '')
    $timingRel = "data/timing/" + [IO.Path]::GetFileNameWithoutExtension($scriptAbs) + ".timing.json"
    $timingAbs = Join-Path $projectDir $timingRel

    # Narrator first: scene timing depends on the spoken length.
    if (-not (Test-Path $timingAbs) -or (Get-Item $scriptAbs).LastWriteTimeUtc -gt (Get-Item $timingAbs).LastWriteTimeUtc) {
        Write-Host "== NARRATION TIMING =="
        & powershell -NoProfile -ExecutionPolicy Bypass -File (Join-Path $projectDir "tools\measure_narration.ps1") -ScriptFile $scriptAbs -OutFile $timingAbs
        if ($LASTEXITCODE -ne 0) { throw "narration timing failed" }
    }

    Write-Host "== COMPILE / VALIDATE =="
    $timingRes = "res://" + ($timingRel -replace '\\', '/')
    $compileArgs = @(
        "--headless", "--path", $projectDir,
        "-s", "res://tools/compile_script.gd", "--",
        "--input", $ScriptRes, "--output", $ScenesRes, "--timing", $timingRes
    )
    if (-not [string]::IsNullOrWhiteSpace($Format)) { $compileArgs += @("--format", $Format) }
    # Originality: compare against every script produced so far.
    $historyFile = Join-Path $projectDir "history\script_fingerprints.jsonl"
    if (Test-Path $historyFile) { $compileArgs += @("--history", "res://history/script_fingerprints.jsonl") }
    & $godot @compileArgs
    if ($LASTEXITCODE -ne 0) { throw "compile failed" }
}

# Keep the inputs of this run so a bad render can be reproduced.
function Invoke-Backup {
    $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
    $scriptRel = $ScriptRes -replace '^res://', ''
    $name = [IO.Path]::GetFileNameWithoutExtension($scriptRel)
    $dir = Join-Path $projectDir ("backups\" + $name + "_" + $stamp)
    New-Item -ItemType Directory -Force $dir | Out-Null
    foreach ($res in @($ScriptRes, $ScenesRes)) {
        $path = Join-Path $projectDir ($res -replace '^res://', '')
        if (Test-Path $path) { Copy-Item $path $dir }
    }
    Write-Host ("== BACKUP -> " + $dir)
}

function Add-ScriptHistory {
    $scriptAbs = Join-Path $projectDir ($ScriptRes -replace '^res://', '')
    $historyDir = Join-Path $projectDir "history"
    New-Item -ItemType Directory -Force $historyDir | Out-Null
    $data = Get-Content -LiteralPath $scriptAbs -Raw | ConvertFrom-Json
    $texts = @($data.segments | ForEach-Object { [string]$_.narration })
    $line = ConvertTo-Json -InputObject ([object[]]$texts) -Compress
    Add-Content -LiteralPath (Join-Path $historyDir "script_fingerprints.jsonl") -Value $line
}

function Add-History([string]$Status, [double]$Seconds, [string]$Qc = "") {
    $historyDir = Join-Path $projectDir "history"
    New-Item -ItemType Directory -Force $historyDir | Out-Null
    $entry = [ordered]@{
        time = (Get-Date).ToString("s"); script = $ScriptRes; scenes = $ScenesRes
        render = $RenderRes; format = $Format; profile = $Profile; status = $Status
        seconds = [math]::Round($Seconds, 3); elapsed_s = [math]::Round($stopwatch.Elapsed.TotalSeconds, 1)
        qc = $Qc
    }
    Add-Content -LiteralPath (Join-Path $historyDir "production_history.jsonl") -Value ($entry | ConvertTo-Json -Compress)
}

function Invoke-Render {
    if ($Frames -le 0) {
        $scenesAbs = Join-Path $projectDir ($ScenesRes -replace '^res://', '')
        $compiled = Get-Content -LiteralPath $scenesAbs -Raw | ConvertFrom-Json
        $fps = 30
        if ($compiled.fps) { $fps = [int]$compiled.fps }
        $totalS = ($compiled.scenes | Measure-Object -Property duration -Sum).Sum
        $Frames = [int][math]::Ceiling($totalS * $fps)
    }

    $base = Join-Path $projectDir (($RenderRes -replace '^res://', '') + $profileSuffix)
    $avi = "$base.avi"
    $mp4 = "$base.mp4"
    New-Item -ItemType Directory -Force (Split-Path $avi) | Out-Null

    Write-Host "== RENDER ($Frames frames) =="
    & $godot --path $projectDir --write-movie $avi --fixed-fps 30 --quit-after $Frames -- --scene $ScenesRes
    # Godot can exit non-zero after a good render (RID leak reports at shutdown),
    # so judge by the produced file, not the exit code.
    if (-not (Test-Path $avi) -or (Get-Item $avi).Length -lt 1024) { throw "render failed: no AVI produced" }
    $ffprobe = Join-Path (Split-Path $ffmpeg) "ffprobe.exe"
    if (Test-Path $ffprobe) {
        $prev = $ErrorActionPreference
        $ErrorActionPreference = "Continue"
        $actual = & $ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 $avi
        $ErrorActionPreference = $prev
        if ($actual -and [double]$actual -lt (($Frames / 30.0) - 0.5)) { throw "render incomplete: $actual s of $($Frames / 30.0) s" }
    }

    Write-Host "== ENCODE (profile: $Profile crf $crf $preset) =="
    Invoke-FFmpeg @("-y", "-i", $avi, "-c:v", "libx264", "-crf", "$crf", "-preset", $preset, "-pix_fmt", "yuv420p", "-movflags", "+faststart", $mp4)
    Invoke-FFmpeg @("-y", "-i", $avi, "-vf", "fps=0.3,scale=180:-1,tile=5x3", "-frames:v", "1", "-q:v", "2", "$base-collage.jpg")
}

function Invoke-Audio {
    Write-Host "== AUDIO + SUBTITLES =="
    $scenesRel = Join-Path $projectRel ($ScenesRes -replace '^res://', '')
    $videoRel = (Join-Path $projectRel (($RenderRes -replace '^res://', '') + $profileSuffix)) + ".mp4"
    $outRel = (Join-Path $projectRel (($RenderRes -replace '^res://', '') + $profileSuffix)) + "-final.mp4"
    $scriptAbs = Join-Path $projectDir ($ScriptRes -replace '^res://', '')
    $timingRel = Join-Path $projectRel ("data/timing/" + [IO.Path]::GetFileNameWithoutExtension($scriptAbs) + ".timing.json")

    $audioArgs = @(
        "-NoProfile", "-ExecutionPolicy", "Bypass",
        "-File", (Join-Path $PSScriptRoot "make_audio.ps1"),
        "-ScenesFile", $scenesRel, "-Video", $videoRel, "-Out", $outRel
    )
    if (Test-Path (Join-Path $root $timingRel)) { $audioArgs += @("-Timing", $timingRel) }
    & powershell @audioArgs
    if ($LASTEXITCODE -ne 0) { throw "audio failed" }

    # Output validation: the final file must exist and match the directed length.
    $final = Join-Path $projectDir (($RenderRes -replace '^res://', '') + $profileSuffix + "-final.mp4")
    if (-not (Test-Path $final)) { throw "final video missing: $final" }
    $compiled = Get-Content -LiteralPath (Join-Path $projectDir ($ScenesRes -replace '^res://', '')) -Raw | ConvertFrom-Json
    $expected = ($compiled.scenes | Measure-Object -Property duration -Sum).Sum
    $ffprobe = Join-Path (Split-Path $ffmpeg) "ffprobe.exe"
    if (Test-Path $ffprobe) {
        $prev = $ErrorActionPreference
        $ErrorActionPreference = "Continue"
        $actual = & $ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 $final
        $ErrorActionPreference = $prev
        if ($actual -and [math]::Abs([double]$actual - [double]$expected) -gt 0.6) {
            throw ("final duration {0:N2}s does not match directed {1:N2}s" -f [double]$actual, [double]$expected)
        }
        # Audio QC is part of production, not an afterthought.
        $qcLine = ""
        $validator = Join-Path $projectDir "tools\validate_audio.ps1"
        if (Test-Path $validator) {
            $qcOut = & powershell -NoProfile -ExecutionPolicy Bypass -File $validator -InputFile $final 2>&1 | Out-String
            Write-Host $qcOut.Trim()
            $qcLine = (($qcOut -split "`n") | Where-Object { $_ -match "AUDIO CHECK" } | Select-Object -First 1).Trim()
            if ($LASTEXITCODE -ne 0) { Write-Warning "audio validation failed - review before publishing" }
        }

        Add-History "done" ([double]$actual) $qcLine
        Add-ScriptHistory

        # Automatic quality report next to the video.
        $qcPath = $final -replace '\.mp4$', '-qc.md'
        @(
            "# QC - $RenderRes$profileSuffix",
            "",
            ("- date: " + (Get-Date).ToString("s")),
            ("- profile: " + $Profile),
            "- duration: $actual s",
            "- wall time: $([math]::Round($stopwatch.Elapsed.TotalSeconds, 1)) s",
            ("- audio: " + $qcLine)
        ) | Set-Content -LiteralPath $qcPath -Encoding UTF8
        Write-Host ("== QC -> " + $qcPath)
        Write-Host ("== DONE: {0:N2}s -> {1}" -f [double]$actual, $final)
    }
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
        Invoke-Backup
        Invoke-Plan
        Assert-Approve
        Invoke-Render
        Invoke-Audio
    }
}
