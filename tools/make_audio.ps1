param(
    [string]$ScenesFile = "godot\3d\STICK MAN\TEST PROJECT\data\scenes\phone_trap_compiled.json",
    [string]$Video = "godot\3d\STICK MAN\TEST PROJECT\renders\phone-trap-director-20s.mp4",
    [string]$Out = "godot\3d\STICK MAN\TEST PROJECT\renders\phone-trap-final-20s.mp4",
    [string]$Voice = "Microsoft David Desktop",
    [string]$Timing = "",
    [switch]$NoMusic,
    [switch]$KeepTemp
)

# =====================================================
# AUDIO + EDITING ENGINE
# - offline TTS narration (or recorded voice per scene)
# - SFX library per scene
# - background music with fades
# - volume balancing + loudness normalization
# - SRT subtitle export
# =====================================================

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$audioUtils = Join-Path $PSScriptRoot "..\godot\3d\STICK MAN\TEST PROJECT\tools\audio_utils.ps1"
if (Test-Path $audioUtils) { . $audioUtils }
$scenesPath = Join-Path $root $ScenesFile
$videoPath = Join-Path $root $Video
$outPath = Join-Path $root $Out

# Prefer PATH (this PC) and fall back to the WinGet package folder (office PC).
$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $ffmpeg) {
    $ffmpeg = (Get-ChildItem (Join-Path $env:LOCALAPPDATA "Microsoft\WinGet\Packages") -Recurse -Filter "ffmpeg.exe" -ErrorAction SilentlyContinue | Select-Object -First 1).FullName
}
if (-not $ffmpeg) { throw "ffmpeg not found (install Gyan.FFmpeg or add it to PATH)" }

function Invoke-FFmpeg {
    param([string[]]$FFArgs)
    $ErrorActionPreference = "Continue"
    & $ffmpeg @FFArgs 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "ffmpeg failed: $($FFArgs -join ' ')" }
    $ErrorActionPreference = "Stop"
}


Add-Type -AssemblyName System.Web.Extensions
$serializer = New-Object System.Web.Script.Serialization.JavaScriptSerializer
$data = $serializer.DeserializeObject((Get-Content $scenesPath -Raw))
$scenes = @($data["scenes"])

$total = 0.0
foreach ($s in $scenes) { $total += [double]$s["duration"] }

# Optional measured narration timing (from measure_narration.ps1):
# warns when the synthesized voice drifts from the timing used to direct.
$timingMap = @{}
if (-not [string]::IsNullOrWhiteSpace($Timing)) {
    $timingPath = Join-Path $root $Timing
    if (Test-Path $timingPath) {
        $timingData = $serializer.DeserializeObject((Get-Content $timingPath -Raw))
        foreach ($entry in @($timingData["segments"])) {
            $timingMap[[int]$entry["index"]] = [double]$entry["narration_s"]
        }
    } else {
        Write-Warning "Timing file not found: $timingPath"
    }
}

$tmp = Join-Path $env:TEMP "stickman-audio"
if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
New-Item -ItemType Directory -Force $tmp | Out-Null

# --- 1. SFX library (generated once, reused) ---
$sfxDir = Join-Path $root "ASSETS_LIBRARY\audio\sfx"
New-Item -ItemType Directory -Force $sfxDir | Out-Null

$pop = Join-Path $sfxDir "pop.wav"
if (-not (Test-Path $pop)) {
    Invoke-FFmpeg @("-y", "-f", "lavfi", "-i", "sine=frequency=560:duration=0.09", "-af", "afade=t=out:st=0.015:d=0.07,volume=0.35", $pop)
}
$whoosh = Join-Path $sfxDir "whoosh.wav"
if (-not (Test-Path $whoosh)) {
    Invoke-FFmpeg @("-y", "-f", "lavfi", "-i", "anoisesrc=d=0.35:c=pink:a=0.3", "-af", "highpass=f=400,lowpass=f=1800,afade=t=in:d=0.08,afade=t=out:st=0.2:d=0.15", $whoosh)
}
$tick = Join-Path $sfxDir "tick.wav"
if (-not (Test-Path $tick)) {
    Invoke-FFmpeg @("-y", "-f", "lavfi", "-i", "sine=frequency=1200:duration=0.03", "-af", "volume=0.25", $tick)
}
$sfxMap = @{ "pop" = $pop; "whoosh" = $whoosh; "tick" = $tick }

# --- 2. Background music (gentle original pad, generated once) ---
$musicDir = Join-Path $root "ASSETS_LIBRARY\audio\music"
New-Item -ItemType Directory -Force $musicDir | Out-Null
$music = Join-Path $musicDir "soft-pad.wav"
if (-not $NoMusic -and -not (Test-Path $music)) {
    $fadeOut = [math]::Max(0.0, $total - 1.5)
    Invoke-FFmpeg @(
        "-y",
        "-f", "lavfi", "-i", "sine=frequency=220:duration=$total",
        "-f", "lavfi", "-i", "sine=frequency=277.18:duration=$total",
        "-f", "lavfi", "-i", "sine=frequency=329.63:duration=$total",
        "-filter_complex", "[0:a][1:a][2:a]amix=inputs=3:normalize=1,volume=0.35,tremolo=f=0.15:d=0.4,afade=t=in:d=1.5,afade=t=out:st=$fadeOut`:d=1.5",
        $music
    )
}

# --- 3. Narration per scene (TTS or recorded voice file) ---
Add-Type -AssemblyName System.Speech
$tts = New-Object System.Speech.Synthesis.SpeechSynthesizer
try { $tts.SelectVoice($Voice) } catch { Write-Warning "Voice not found, using default." }
$tts.Rate = 0

$wavs = @()
$starts = @()
$sfxFiles = @()
$sfxStarts = @()
$t = 0.0

for ($i = 0; $i -lt $scenes.Count; $i++) {
    $start = $t
    $voiceFile = [string]$scenes[$i]["voice"]
    $wav = ""

    if (-not [string]::IsNullOrWhiteSpace($voiceFile) -and (Test-Path (Join-Path $root $voiceFile))) {
        $wav = Join-Path $root $voiceFile
    } else {
        $wav = Join-Path $tmp ("scene_{0:D2}.wav" -f $i)
        # Per-scene voice wins; otherwise the global voice.
        $sceneVoice = [string]$scenes[$i]["voice_name"]
        if (-not [string]::IsNullOrWhiteSpace($sceneVoice)) {
            try { $tts.SelectVoice($sceneVoice) } catch { Write-Warning "Voice not found: $sceneVoice" }
        }
        $tts.SetOutputToWaveFile($wav)
        $text = [string]$scenes[$i]["caption"] -replace '\[[^\]]+\]', ''
        $tts.Speak($text)
        $tts.SetOutputToNull()
        # Drift check: the director timed this scene with the measured voice.
        if ($timingMap.ContainsKey($i) -and (Get-Command Get-WavDuration -ErrorAction SilentlyContinue)) {
            $actual = Get-WavDuration $wav
            $expected = [double]$timingMap[$i]
            if ([math]::Abs($actual - $expected) -gt 0.15) {
                Write-Warning ("scene {0}: narration {1:N2}s vs directed timing {2:N2}s" -f $i, $actual, $expected)
            }
        }
    }

    $wavs += $wav
    $starts += $start

    foreach ($name in @($scenes[$i]["sfx"])) {
        if ($sfxMap.ContainsKey([string]$name)) {
            $sfxFiles += $sfxMap[[string]$name]
            $sfxStarts += $start
        }
    }

    $t += [double]$scenes[$i]["duration"]
}
$tts.SetOutputToNull()
$tts.Dispose()

# --- 4. Mix graph ---
# Narration + SFX form the voice bus; the music is ducked under it
# with a sidechain compressor, then everything is normalized.
$inputs = @()
$filters = @()
$voiceMix = @()
$idx = 0

for ($i = 0; $i -lt $wavs.Count; $i++) {
    $ms = [int][math]::Round($starts[$i] * 1000)
    $inputs += @("-i", $wavs[$i])
    $filters += "[$idx`:a]adelay=$ms|$ms,volume=1.0[a$idx]"
    $voiceMix += "[a$idx]"
    $idx++
}

for ($i = 0; $i -lt $sfxFiles.Count; $i++) {
    $ms = [int][math]::Round($sfxStarts[$i] * 1000)
    $inputs += @("-i", $sfxFiles[$i])
    $filters += "[$idx`:a]adelay=$ms|$ms,volume=0.45[x$idx]"
    $voiceMix += "[x$idx]"
    $idx++
}

if ($voiceMix.Count -eq 0) {
    $filters += "anullsrc=r=48000:cl=mono,atrim=0:$total[voice]"
} elseif ($voiceMix.Count -eq 1) {
    $filters += ($voiceMix[0] + "anull[voice]")
} else {
    $filters += (($voiceMix -join "") + "amix=inputs=$($voiceMix.Count):normalize=0[voice]")
}


if (-not $NoMusic -and (Test-Path $music)) {
    $inputs += @("-i", $music)
    $filters += "[$idx`:a]atrim=0:$total,volume=0.35,afade=t=in:d=1.5[m]"
    $filters += "[m][voice]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=350[duck]"
    # The program has a huge peak-to-loudness ratio; two dynaudnorm passes
    # even it out before the final loudness target is applied.
    $filters += "[duck][voice]amix=inputs=2:normalize=0,dynaudnorm=f=300:g=15,dynaudnorm=f=300:g=15,loudnorm=I=-14:TP=-1.5:LRA=11[mixout]"
    $idx++
} else {
    $filters += "[voice]dynaudnorm=f=300:g=15,dynaudnorm=f=300:g=15,loudnorm=I=-14:TP=-1.5:LRA=11[mixout]"
}

$mixWav = Join-Path $tmp "mix.wav"
Invoke-FFmpeg (@("-y") + $inputs + @("-filter_complex", ($filters -join ";"), "-map", "[mixout]", "-ar", "48000", "-ac", "1", $mixWav))

# --- 5. Mux into the video ---
Invoke-FFmpeg @("-y", "-i", $videoPath, "-i", $mixWav, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", $outPath)

# --- 6. SRT subtitles ---
function Format-Timecode([double]$seconds) {
    $ts = [TimeSpan]::FromSeconds($seconds)
    return "{0:00}:{1:00}:{2:00},{3:000}" -f [int][math]::Floor($ts.TotalHours), $ts.Minutes, $ts.Seconds, $ts.Milliseconds
}

$srt = New-Object System.Text.StringBuilder
$t = 0.0
for ($i = 0; $i -lt $scenes.Count; $i++) {
    $start = $t
    $end = $t + [double]$scenes[$i]["duration"]
    $text = [string]$scenes[$i]["caption"] -replace '\[[^\]]+\]', ''
    [void]$srt.AppendLine($i + 1)
    [void]$srt.AppendLine("$(Format-Timecode $start) --> $(Format-Timecode $end)")
    [void]$srt.AppendLine($text)
    [void]$srt.AppendLine("")
    $t = $end
}
$srtPath = [IO.Path]::ChangeExtension($outPath, ".srt")
Set-Content -Path $srtPath -Value $srt.ToString() -Encoding UTF8

if ($KeepTemp) {
    Write-Host "Temp kept: $tmp"
} else {
    Remove-Item $tmp -Recurse -Force
}
Write-Host "Final video: $outPath"
Write-Host "Subtitles:   $srtPath"
Write-Host "Licenses:    ASSETS_LIBRARY\AUDIO_LICENSES.md (every asset must be registered)"
