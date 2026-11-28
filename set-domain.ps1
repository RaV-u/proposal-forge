param(
    [Parameter(Mandatory = $true)]
    [string]$Domain
)

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $MyInvocation.MyCommand.Path
$domain = $Domain.Trim().ToLower()

if ($domain -notmatch '^[a-z0-9.-]+\.[a-z]{2,}$') {
    throw "Не похоже на домен: $Domain"
}

$cname = Join-Path $repo 'CNAME'
[System.IO.File]::WriteAllText($cname, $domain + "`n", (New-Object System.Text.UTF8Encoding($false)))
Write-Host "CNAME created: $domain" -ForegroundColor Green
Write-Host "Next: GitHub -> Settings -> Pages -> Custom domain -> $domain" -ForegroundColor Cyan
Write-Host "DNS at registrar: A @ -> 185.199.108-111.153, CNAME www -> ЛОГИН.github.io" -ForegroundColor Cyan
