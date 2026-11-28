param([switch]$Local)

$ErrorActionPreference = 'Stop'

$url = 'https://nononamix-web.github.io/proposal-forge/app/'
if ($Local) {
  $local = Join-Path $PSScriptRoot 'app\index.html'
  if (-not (Test-Path -LiteralPath $local)) { throw "Not found: $local" }
  $url = 'file:///' + ($local -replace '\\', '/')
}

$candidates = @(
  (Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe'),
  (Join-Path ${env:ProgramFiles(x86)} 'Google\Chrome\Application\chrome.exe'),
  (Join-Path $env:LOCALAPPDATA 'Google\Chrome\Application\chrome.exe'),
  (Join-Path $env:ProgramFiles 'Microsoft\Edge\Application\msedge.exe'),
  (Join-Path ${env:ProgramFiles(x86)} 'Microsoft\Edge\Application\msedge.exe')
)

$browser = $null
foreach ($candidate in $candidates) {
  if ($candidate -and (Test-Path -LiteralPath $candidate)) { $browser = $candidate; break }
}
if (-not $browser) {
  throw 'Chrome or Edge not found. Install one, or use the PWA install button in the browser.'
}

$icon = Join-Path $PSScriptRoot 'assets\icon.ico'
$iconLocation = $browser + ',0'
if (Test-Path -LiteralPath $icon) { $iconLocation = $icon }

$targets = @(
  (Join-Path ([Environment]::GetFolderPath('Desktop')) 'ProposalForge.lnk'),
  (Join-Path (Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs') 'ProposalForge.lnk')
)

$shell = New-Object -ComObject WScript.Shell
foreach ($target in $targets) {
  $shortcut = $shell.CreateShortcut($target)
  $shortcut.TargetPath = $browser
  $shortcut.Arguments = '--app="' + $url + '"'
  $shortcut.IconLocation = $iconLocation
  $shortcut.Description = 'ProposalForge - commercial proposals in 30 seconds'
  $shortcut.WorkingDirectory = Split-Path -Parent $browser
  $shortcut.Save()
  Write-Host ("Created: {0}" -f $target)
}

Write-Host ''
Write-Host ("Opens: {0}" -f $url)
Write-Host 'Done. Launch ProposalForge from the desktop or Start Menu.'
