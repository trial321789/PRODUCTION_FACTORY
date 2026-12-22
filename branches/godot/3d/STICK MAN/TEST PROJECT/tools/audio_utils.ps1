# Shared audio helpers (dot-source this file).

# PCM WAV duration from the RIFF header - no external tools needed.
function Get-WavDuration([string]$Path) {
    $bytes = [IO.File]::ReadAllBytes($Path)
    if ($bytes.Length -lt 44 -or [Text.Encoding]::ASCII.GetString($bytes, 0, 4) -ne "RIFF") { return 0.0 }
    $byteRate = [BitConverter]::ToInt32($bytes, 28)
    $pos = 12
    while ($pos + 8 -le $bytes.Length) {
        $id = [Text.Encoding]::ASCII.GetString($bytes, $pos, 4)
        $size = [BitConverter]::ToInt32($bytes, $pos + 4)
        if ($id -eq "data") {
            if ($byteRate -gt 0) { return [double]$size / $byteRate }
            return 0.0
        }
        $pos += 8 + $size + ($size % 2)
    }
    return 0.0
}
