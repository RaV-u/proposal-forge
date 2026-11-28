# ProposalForge на рабочем столе / On the desktop

ProposalForge — веб-приложение, но его можно поставить как полноценную программу: отдельное окно без адресной строки, иконка на рабочем столе и работа офлайн. Сборки и зависимостей нет.

ProposalForge is a web app, but it installs like a normal desktop program: its own window without the address bar, a desktop icon and offline support. No build step, no dependencies.

## Способ 1 — установить из браузера / Install from the browser

1. Откройте <https://nononamix-web.github.io/proposal-forge/> в Chrome или Edge.
2. В начале страницы нажмите **Установить** (кнопка появится, если браузер поддерживает установку).
3. Если кнопки нет: меню браузера → **Установить страницу как приложение** / **Install page as app**.

Приложение появится в меню Пуск и на рабочем столе. Данные остаются в браузере, сервер не нужен.

1. Open <https://nononamix-web.github.io/proposal-forge/> in Chrome or Edge.
2. Press **Install** at the top of the page (shown when the browser supports it).
3. Otherwise use the browser menu → **Install page as app**.

The app appears in Start Menu / Applications and on the desktop. Data stays in the browser; no server involved.

## Способ 2 — ярлык на Windows / Windows shortcut

Из корня репозитория:

```powershell
powershell -ExecutionPolicy Bypass -File .\install-desktop.ps1
```

Скрипт находит Chrome или Edge и создаёт ярлык `ProposalForge` на рабочем столе и в меню Пуск. Ярлык открывает генератор в отдельном окне (`--app`).

Для работы с локальными файлами без интернета:

```powershell
powershell -ExecutionPolicy Bypass -File .\install-desktop.ps1 -Local
```

В этом случае ярлык указывает на `app/index.html` рядом со скриптом. Обновления нужно скачивать вручную.

The script finds Chrome or Edge and creates a `ProposalForge` shortcut on the desktop and in Start Menu, opening the generator in a standalone `--app` window. Use `-Local` to point it at the local `app/index.html` instead of the hosted version; local copies must be updated manually.

## Офлайн / Offline

После первого открытия сервис-воркер кэширует лендинг, генератор, скрипты и иконки. Дальше приложение открывается без сети; черновики и аккаунты лежат в `localStorage`.

After the first visit the service worker caches the landing page, generator, scripts and icons. It then opens without a network connection; drafts and accounts live in `localStorage`.
