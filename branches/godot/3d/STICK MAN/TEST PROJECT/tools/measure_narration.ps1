param(
    [Parameter(Mandatory = $true)][string]$ScriptFile,
    [Parameter(Mandatory = $true)][string]$OutFile,
    [string]$Voice = "Microsoft David Desktop",
    [int]$Rate = 0
)

# =====================================================
# NARRATION TIMING
# Synthesizes each segment's narration with Windows SAPI
# and measures its real duration, so the pacing brain
# knows how long a scene must stay on screen.
#
# Output (read by compile_script.gd --timing):
# { "segments": [ { "index": 0, "narration_s": 2.71, "text": "..." } ] }
# =====================================================

$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Speech
Add-Type -AssemblyName System.Web.Extensions

$serializer = New-Object System.Web.Script.Serialization.JavaScriptSerializer
$data = $serializer.DeserializeObject((Get-Content -LiteralPath $ScriptFile -Raw))
$segments = @($data["segments"])

$tts = New-Object System.Speech.Synthesis.SpeechSynthesizer
try { $tts.SelectVoice($Voice) } catch { Write-Warning "Voice '$Voice' not found - using default." }
$tts.Rate = $Rate

$tmp = Join-Path $env:TEMP ("narration-timing-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Force $tmp | Out-Null

. (Join-Path $PSScriptRoot "audio_utils.ps1")

$entries = @()
for ($i = 0; $i -lt $segments.Count; $i++) {
    $text = [string]$segments[$i]["narration"]
    $text = ($text -replace "\[[^\]]+\]", "").Trim()

    if ([string]::IsNullOrWhiteSpace($text)) {
        $entries += @{ index = $i; narration_s = 0.0; text = "" }
        continue
    }

    $wav = Join-Path $tmp ("seg_{0:D3}.wav" -f $i)
    $tts.SetOutputToWaveFile($wav)
    $tts.Speak($text)
    $tts.SetOutputToNull()

    $entries += @{
        index       = $i
        narration_s = [math]::Round((Get-WavDuration $wav), 3)
        text        = $text
    }
}

$tts.Dispose()
Remove-Item $tmp -Recurse -Force

$out = [ordered]@{
    voice     = $Voice
    rate      = $Rate
    source    = (Split-Path $ScriptFile -Leaf)
    generated = (Get-Date).ToString("s")
    segments  = $entries
}

New-Item -ItemType Directory -Force (Split-Path $OutFile) | Out-Null
[IO.File]::WriteAllText($OutFile, ($out | ConvertTo-Json -Depth 6), (New-Object Text.UTF8Encoding($false)))
Write-Host ("Timing written: $OutFile (" + $entries.Count + " segments)")
