# ProposalForge: схема работы / How it works

Это простое статическое приложение: HTML + CSS + JS без сборки и без сервера. GitHub хранит файлы, браузер делает всю работу.

It is a plain static app: HTML + CSS + JS, no build step, no backend. GitHub hosts the files; the browser does the work.

## Основная схема / Main flow

```mermaid
flowchart LR
  L["Landing<br/>index.html"] -->|"?lang + ?country"| A["Generator<br/>app/index.html"]
  A <--> LS[("localStorage")]
  A --> WC["Web Crypto<br/>PBKDF2 + salt"]
  WC --> ACC[("pf.accounts.v1")]
  A --> OTP{"PF_MAIL_ENDPOINT?"}
  OTP -->|"configured"| MAIL["POST email + 6-digit code"]
  OTP -->|"demo"| DEMO["Code on screen"]
  A --> HTML["Standalone HTML export"]
  A --> PDF["Print / PDF"]
  A --> SET["pf.settings.v1"]
```

Язык и страна с лендинга попадают в генератор через query-строку и сохраняются в `pf.locale.v1`. Настройки, черновик, аккаунты и история КП лежат в `localStorage`; пароль не покидает браузер.

## Данные в браузере / Browser data

```mermaid
flowchart TD
  UI["app/index.html"] --> DRAFT["proposalforge.v1<br/>current form"]
  UI --> CURRENT["pf.currentProposal"]
  UI --> HISTORY["pf.proposals.v1<br/>saved proposals"]
  UI --> SETTINGS["pf.settings.v1<br/>language, country, currency, theme"]
  UI --> LOCALE["pf.locale.v1<br/>landing choice"]
  UI --> UI_THEME["pf.uiTheme.v1<br/>dark / light"]
  AUTH["assets/auth.js"] --> ACCOUNTS["pf.accounts.v1"]
  AUTH --> SESSION["pf.session.v1"]
  AUTH --> PENDING["pf.pending.v1<br/>OTP TTL 5 min"]
```

Нет базы данных и нет серверной сессии. Для переноса данных между устройствами в плане есть JSON backup/restore — см. [ROADMAP.md](ROADMAP.md).

## Установка на рабочий стол / Desktop install

```mermaid
flowchart LR
  OPEN["Open landing in Chrome/Edge"] --> SW["sw.js caches shell"]
  SW --> CACHE[("Cache Storage<br/>offline files")]
  OPEN --> PWA{"beforeinstallprompt?"}
  PWA -->|"yes"| INSTALL["Install app button"]
  PWA -->|"no"| MENU["Browser menu → Install page as app"]
  PS["install-desktop.ps1"] --> SHORTCUT["Desktop + Start Menu .lnk"]
  SHORTCUT --> APP["chrome.exe --app=..."]
  INSTALL --> APP
  MENU --> APP
  APP --> CACHE
```

Подробности — в [DESKTOP.md](DESKTOP.md).

## Публикация / Publishing

```mermaid
flowchart LR
  FILES["Repository files"] --> SCRIPT["publish-api.ps1"]
  SCRIPT --> BLOBS["Git blobs + tree + commit"]
  BLOBS --> MAIN["branch main"]
  CNAME["CNAME<br/>proposalforgfrilans.com"] --> MAIN
  MAIN --> PAGES["GitHub Pages build"]
  PAGES --> SITE["github.io fallback"]
  PAGES --> DOMAIN["custom .com domain"]
```

`publish-api.ps1` работает через GitHub REST API, потому что локально Git не установлен. Файлы `.github/workflows/*` не загружаются скриптом: токену не хватает scopes `workflow`, поэтому workflow-файлы пока живут только локально и в архиве.

## Ничего лишнего / No runtime dependencies

- No npm, no CDN, no framework.
- PBKDF2 and salt use built-in Web Crypto.
- Offline cache uses the browser Cache API.
- Export is generated as a self-contained HTML string.
- PDF is produced by the browser print dialog.
