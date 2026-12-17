# Rewrites data/languages.json: bytes of code per language, summed over the public, non-fork repos
# of the account. Needs the GitHub CLI (gh) signed in. Run from anywhere:  .\tools\update-languages.ps1
param([string]$Owner = 'hernanrodeblas-tech', [int]$Top = 5)
$ErrorActionPreference = 'Stop'
$repos = gh repo list $Owner --visibility public --source --limit 200 --json name | ConvertFrom-Json
$sum = @{}
foreach ($r in $repos) {
  $langs = gh api "repos/$Owner/$($r.name)/languages" | ConvertFrom-Json
  foreach ($p in $langs.PSObject.Properties) {
    if (-not $sum.ContainsKey($p.Name)) { $sum[$p.Name] = 0 }
    $sum[$p.Name] += [long]$p.Value
  }
}
$sorted = $sum.GetEnumerator() | Sort-Object Value -Descending
$main = @($sorted | Select-Object -First $Top | ForEach-Object { [ordered]@{ name = $_.Key; bytes = $_.Value } })
$rest = ($sorted | Select-Object -Skip $Top | Measure-Object -Property Value -Sum).Sum
$restNames = @($sorted | Select-Object -Skip $Top | ForEach-Object { $_.Key })
if ($rest) { $main += [ordered]@{ name = 'other'; bytes = [long]$rest; includes = $restNames } }
$out = [ordered]@{
  source = "GitHub languages API, public repositories of $Owner"
  repos = $repos.Count
  updated = (Get-Date -Format 'yyyy-MM-dd')
  languages = $main
}
$path = Join-Path $PSScriptRoot '..\data\languages.json'
$json = $out | ConvertTo-Json -Depth 5
[System.IO.File]::WriteAllText([System.IO.Path]::GetFullPath($path), $json + "`n", (New-Object System.Text.UTF8Encoding $false))
"Wrote $path ($($repos.Count) repos)"
