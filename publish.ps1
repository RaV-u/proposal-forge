# Подготовка репозитория к публикации на GitHub.
# Git не обязателен для работы приложения — только для публикации.

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $repo

function Show-Step($text) { Write-Host "`n==> $text" -ForegroundColor Cyan }

Show-Step 'Проверка git'
$git = Get-Command git -ErrorAction SilentlyContinue
if (-not $git) {
    Write-Host 'Git не найден в PATH. Установите Git for Windows: https://git-scm.com/download/win' -ForegroundColor Yellow
    Write-Host 'После установки перезапустите PowerShell и выполните этот скрипт снова.' -ForegroundColor Yellow
    exit 1
}

Show-Step 'Проверка ссылок на репозиторий'
$hits = Select-String -Path 'README.md', 'index.html' -Pattern 'nononamix-web/proposal-forge' -ErrorAction SilentlyContinue
if (-not $hits) {
    Write-Host 'Ссылки на nononamix-web/proposal-forge не найдены в README.md и index.html.' -ForegroundColor Yellow
    exit 1
}

if (-not (Test-Path '.git')) {
    Show-Step 'Инициализация репозитория'
    git init -b main
}

Show-Step 'Добавление файлов и коммит'
git add -A
git commit -m "Release ProposalForge v1.3.3: English README, repo metadata, extra examples"

Show-Step 'Готово. Привяжите remote и запушите:'
Write-Host '  git remote add origin https://github.com/nononamix-web/proposal-forge.git' -ForegroundColor White
Write-Host '  git branch -M main' -ForegroundColor White
Write-Host '  git push -u origin main' -ForegroundColor White
Write-Host "`nДалее: Settings -> Pages -> Source: Deploy from a branch -> main / root" -ForegroundColor DarkGray
