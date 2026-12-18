param(
    [string]$ScenesFile = "godot\3d\STICK MAN\TEST PROJECT\data\scenes\phone_trap_20s.json",
    [string]$Video = "godot\3d\STICK MAN\TEST PROJECT\renders\phone-trap-director-20s.mp4",
    [string]$Out = "godot\3d\STICK MAN\TEST PROJECT\renders\phone-trap-director-20s-voiced.mp4",
    [string]$Voice = "Microsoft Zira Desktop"
)

# =====================================================
# AUDIO PIPELINE
# Offline TTS narration per scene + a soft scene pop,
# mixed and muxed into the rendered video with FFmpeg.
# =====================================================

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$scenesPath = Join-Path $root $ScenesFile
$videoPath = Join-Path $root $Video
$outPath = Join-Path $root $Out

$ffmpeg = (Get-ChildItem (Join-Path $env:LOCALAPPDATA "Microsoft\WinGet\Packages") -Recurse -Filter "ffmpeg.exe" -ErrorAction SilentlyContinue | Select-Object -First 1).FullName
if (-not $ffmpeg) { throw "ffmpeg not found (install Gyan.FFmpeg)" }

function Invoke-FFmpeg {
    param([string[]]$FFArgs)
    $ErrorActionPreference = "Continue"
    & $ffmpeg @FFArgs 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed: $($FFArgs -join ' ')" }
}

# .NET JSON serializer (reliable inside script processes).
Add-Type -AssemblyName System.Web.Extensions
$serializer = New-Object System.Web.Script.Serialization.JavaScriptSerializer
$data = $serializer.DeserializeObject((Get-Content $scenesPath -Raw))
$scenes = @($data["scenes"])

$tmp = Join-Path $env:TEMP "stickman-audio"
if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
New-Item -ItemType Directory -Force $tmp | Out-Null

# --- 1. Narration per scene ---
Add-Type -AssemblyName System.Speech
$tts = New-Object System.Speech.Synthesis.SpeechSynthesizer
try { $tts.SelectVoice($Voice) } catch { Write-Warning "Voice not found, using default." }
$tts.Rate = -1

$wavs = @()
$starts = @()
$t = 0.0
for ($i = 0; $i -lt $scenes.Count; $i++) {
    $wav = Join-Path $tmp ("scene_{0:D2}.wav" -f $i)
    $tts.SetOutputToWaveFile($wav)
    $text = [string]$scenes[$i]["caption"] -replace '\[[^\]]+\]', ''
    $tts.Speak($text)
    $wavs += $wav
    $starts += $t
    $t += [double]$scenes[$i]["duration"]
}
$tts.SetOutputToNull()
$tts.Dispose()

# --- 2. Soft pop at each scene start ---
$pop = Join-Path $tmp "pop.wav"
Invoke-FFmpeg @("-y", "-f", "lavfi", "-i", "sine=frequency=560:duration=0.09", "-af", "afade=t=out:st=0.015:d=0.07,volume=0.35", $pop)

# --- 3. Mix graph ---
$filters = @()
$mix = @()

for ($i = 0; $i -lt $wavs.Count; $i++) {
    $ms = [int][math]::Round($starts[$i] * 1000)
    $filters += "[$i`:a]adelay=$ms|$ms[a$i]"
    $mix += "[a$i]"
}

$popIndex = $wavs.Count
$split = @()
for ($i = 0; $i -lt $wavs.Count; $i++) { $split += "[p$i]" }
$filters += "[$popIndex`:a]asplit=$($wavs.Count)" + ($split -join "")

for ($i = 0; $i -lt $wavs.Count; $i++) {
    $ms = [int][math]::Round($starts[$i] * 1000)
    $filters += "[p$i]adelay=$ms|$ms[pp$i]"
    $mix += "[pp$i]"
}

$filters += ($mix -join "") + "amix=inputs=$($mix.Count):normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[mixout]"

$mixWav = Join-Path $tmp "mix.wav"
$inputs = @()
foreach ($w in $wavs) { $inputs += @("-i", $w) }
$inputs += @("-i", $pop)

Invoke-FFmpeg (@("-y") + $inputs + @("-filter_complex", ($filters -join ";"), "-map", "[mixout]", "-ar", "48000", "-ac", "1", $mixWav))

# --- 4. Mux into the video ---
Invoke-FFmpeg @("-y", "-i", $videoPath, "-i", $mixWav, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", $outPath)

Remove-Item $tmp -Recurse -Force
Write-Host "Voiced video: $outPath"
