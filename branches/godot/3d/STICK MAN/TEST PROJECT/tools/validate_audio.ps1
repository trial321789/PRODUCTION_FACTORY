param(
    [Parameter(Mandatory = $true)][string]$InputFile,
    [double]$TargetLufs = -14.0,
    [double]$Tolerance = 2.0,
    [double]$MaxPeakDb = -0.5,
    [double]$MaxSilenceSeconds = 2.0
)

# =====================================================
# AUDIO VALIDATION
# Checks a rendered mix for clipping, loudness and dead air.
# Exit code 1 = the mix is not shippable.
# =====================================================

$ErrorActionPreference = "Continue"

$ffmpeg = (Get-Command ffmpeg -ErrorAction SilentlyContinue).Source
if (-not $ffmpeg) { throw "ffmpeg not found" }

$problems = @()
$notes = @()

# --- peak / mean level ---
$vol = & $ffmpeg -hide_banner -nostats -i $InputFile -af volumedetect -f null - 2>&1 | Out-String
$maxMatch = [regex]::Match($vol, "max_volume:\s*(-?[0-9.]+) dB")
$meanMatch = [regex]::Match($vol, "mean_volume:\s*(-?[0-9.]+) dB")
if ($maxMatch.Success) {
    $peak = [double]$maxMatch.Groups[1].Value
    if ($peak -gt $MaxPeakDb) { $problems += "clipping risk: peak $peak dB (limit $MaxPeakDb)" }
    else { $notes += "peak $peak dB" }
} else { $problems += "could not measure peak" }
if ($meanMatch.Success) { $notes += "mean $([double]$meanMatch.Groups[1].Value) dB" }

# --- integrated loudness ---
$ln = & $ffmpeg -hide_banner -nostats -i $InputFile -af loudnorm=print_format=json -f null - 2>&1 | Out-String
$lufsMatch = [regex]::Match($ln, '"input_i"\s*:\s*"?(-?[0-9.]+)')
if ($lufsMatch.Success) {
    $lufs = [double]$lufsMatch.Groups[1].Value
    if ([math]::Abs($lufs - $TargetLufs) -gt $Tolerance) {
        $problems += "loudness $lufs LUFS is outside $TargetLufs +/- $Tolerance"
    } else { $notes += "$lufs LUFS" }
} else { $problems += "could not measure loudness" }

# --- dead air ---
# -50 dB = true dead air; a soft music bed sits above it.
$sil = & $ffmpeg -hide_banner -nostats -i $InputFile -af "silencedetect=noise=-50dB:d=$MaxSilenceSeconds" -f null - 2>&1 | Out-String
$silences = ([regex]::Matches($sil, "silence_start")).Count
if ($silences -gt 0) { $problems += "$silences silent stretch(es) longer than $MaxSilenceSeconds s" }
else { $notes += "no dead air" }

# --- duration present ---
$ffprobe = Join-Path (Split-Path $ffmpeg) "ffprobe.exe"
if (Test-Path $ffprobe) {
    $dur = & $ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 $InputFile
    if ([double]$dur -le 0.0) { $problems += "zero duration" } else { $notes += "$dur s" }
}

Write-Host ("AUDIO CHECK: " + ($notes -join " | "))
if ($problems.Count -gt 0) {
    foreach ($p in $problems) { Write-Host "  FAIL: $p" }
    exit 1
}
Write-Host "  PASS"
exit 0
