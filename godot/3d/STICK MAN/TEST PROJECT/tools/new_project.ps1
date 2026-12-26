param(
    [Parameter(Mandatory = $true)][string]$Title,
    [string]$Slug = "",
    [string]$ProjectDir = ""
)

# =====================================================
# NEW PROJECT FROM TEMPLATE
# Stamps a script from data/templates/script_template.json
# and prints the exact commands to produce it.
# =====================================================

$ErrorActionPreference = "Stop"
if ([string]::IsNullOrWhiteSpace($ProjectDir)) { $ProjectDir = Split-Path -Parent $PSScriptRoot }

if ([string]::IsNullOrWhiteSpace($Slug)) {
    $Slug = ($Title.ToLower() -replace "[^a-z0-9]+", "-").Trim("-")
}

$template = Join-Path $ProjectDir "data\templates\script_template.json"
$out = Join-Path $ProjectDir ("data\scripts\" + $Slug + ".json")
New-Item -ItemType Directory -Force (Split-Path $out) | Out-Null

$data = Get-Content -LiteralPath $template -Raw | ConvertFrom-Json
$data.title = $Title
($data | ConvertTo-Json -Depth 8) | Set-Content -LiteralPath $out -Encoding UTF8

Write-Host "Created: $out"
Write-Host ""
Write-Host "Next:"
Write-Host ("  tools\produce.ps1 -ScriptRes res://data/scripts/" + $Slug + ".json -ScenesRes res://data/scenes/" + $Slug + "_compiled.json -RenderRes res://renders/" + $Slug + " -Stage plan")
Write-Host ("  tools\produce.ps1 ... -Stage all -Approve")
Write-Host ("  tools\validate_project.ps1 -ScenesFile data\scenes\" + $Slug + "_compiled.json")
